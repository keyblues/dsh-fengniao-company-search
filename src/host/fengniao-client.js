/**
 * HTTP client for the Fengniao (Riskbird) API with secret redaction, timeout
 * control, singleflight deduplication, and TTL response caching.
 */

import { extractApiCode, isApiFailure, isPlainObject } from '../shared/company.js';
import { USER_AGENT } from './config.js';
import { redactSecret } from './credentials.js';
import { buildCacheKey } from './cache.js';

/** Machine-readable upstream or transport error. */
export class FengniaoApiError extends Error {
  constructor(message, options = {}) {
    super(message);
    this.name = 'FengniaoApiError';
    this.httpStatus = typeof options.httpStatus === 'number' ? options.httpStatus : 0;
    this.apiCode = typeof options.apiCode === 'number' && Number.isFinite(options.apiCode) ? options.apiCode : null;
    this.retryable = false;
  }
}

/** Translate an upstream failure envelope into actionable model guidance. */
export function describeApiFailure(payload) {
  const code = extractApiCode(payload);
  const message =
    typeof payload?.msg === 'string' && payload.msg.trim() !== '' ? payload.msg.trim() : '风鸟接口返回失败';
  if (code === 9999) {
    if (/上限|额度|次数/u.test(message)) {
      return `${message}。当前账号当日接口额度已用完；额度以风鸟 Web 端 API Key 页面展示为准，不要重试。`;
    }
    return `${message}。请在风鸟 Web 端的「账户设置 → API Key」确认 Key 和当日额度，再到 DSH「插件 → 风鸟企业查询」检查已配置的 Key。`;
  }
  if (code === 8888) {
    return `${message}。entid 或参数错误：请先调用 fengniao_search_company 重新获取 entid，再重试本维度查询。`;
  }
  return `${message}（code=${code === null ? 'unknown' : String(code)}）。`;
}

function formatCauseDetail(cause) {
  if (cause instanceof Error) {
    if (cause.message.trim() !== '') return cause.message.trim();
    if (Array.isArray(cause.errors)) {
      for (const item of cause.errors) {
        const nested = formatCauseDetail(item);
        if (nested !== '') return nested;
      }
    }
    if (typeof cause.code === 'string' && cause.code.trim() !== '') return cause.code.trim();
    return '';
  }
  if (typeof cause === 'string') return cause.trim();
  return '';
}

function formatCaughtMessage(error, apiKey) {
  if (!(error instanceof Error)) return redactSecret(String(error), apiKey);
  const base = redactSecret(error.message, apiKey);
  const causeMsg = redactSecret(formatCauseDetail(error.cause), apiKey);
  return causeMsg !== '' && !base.includes(causeMsg) ? `${base} (${causeMsg})` : base;
}

/** Build a Fengniao HTTP client bound to plugin config and runtime cache. */
export function createFengniaoClient({ config, store, fetchImpl }) {
  const doFetch = (...args) => (fetchImpl ?? globalThis.fetch)(...args);

  async function executeUpstream({ apiKey, endpoint, params, signal }) {
    if (signal?.aborted) {
      const reason = signal.reason;
      const msg = reason instanceof Error ? formatCaughtMessage(reason, apiKey) : '风鸟接口请求已取消';
      throw new FengniaoApiError(msg);
    }

    const url = new URL(`${config.baseUrl}${endpoint}`);
    url.searchParams.set('apikey', apiKey);
    for (const [name, value] of Object.entries(params ?? {})) {
      if (value !== null && value !== undefined) url.searchParams.set(name, String(value));
    }

    const controller = new AbortController();
    const timer = setTimeout(() => {
      controller.abort(new Error(`风鸟接口请求超时（${config.timeoutMs}ms）`));
    }, config.timeoutMs);
    const onAbort = () => {
      controller.abort(signal?.reason);
    };
    if (signal !== undefined) {
      signal.addEventListener('abort', onAbort, { once: true });
    }

    try {
      const response = await doFetch(url, {
        method: 'GET',
        headers: { accept: 'application/json', 'user-agent': USER_AGENT },
        signal: controller.signal,
      });
      const raw = await response.text();
      let payload;
      try {
        payload = raw === '' ? undefined : JSON.parse(raw);
      } catch {
        payload = undefined;
      }

      if (!response.ok) {
        const detail = typeof payload?.msg === 'string' && payload.msg.trim() !== '' ? payload.msg.trim() : '';
        const message =
          detail === '' ? `风鸟接口 HTTP ${response.status}` : `风鸟接口 HTTP ${response.status}：${detail}`;
        throw new FengniaoApiError(redactSecret(message, apiKey), {
          httpStatus: response.status,
          apiCode: extractApiCode(payload),
        });
      }

      if (!isPlainObject(payload)) {
        throw new FengniaoApiError('风鸟接口返回了无法解析的响应（非 JSON）', {
          httpStatus: response.status,
        });
      }

      return { payload, httpStatus: response.status };
    } catch (error) {
      if (error instanceof FengniaoApiError) throw error;
      if (controller.signal.aborted) {
        const reason = controller.signal.reason;
        const msg = reason instanceof Error ? formatCaughtMessage(reason, apiKey) : '风鸟接口请求已取消';
        throw new FengniaoApiError(msg);
      }
      throw new FengniaoApiError(`风鸟接口请求失败：${formatCaughtMessage(error, apiKey)}`);
    } finally {
      clearTimeout(timer);
      if (signal !== undefined) signal.removeEventListener('abort', onAbort);
    }
  }

  /**
   * Call one Fengniao endpoint. Note: we never retry failed upstream calls
   * automatically to avoid double-charging the user's daily API quota.
   */
  async function request({
    apiKey,
    endpoint,
    params,
    signal,
    bypassCache = false,
    writeCache = true,
    throwOnApiFailure = true,
  }) {
    const cacheKey = buildCacheKey({ baseUrl: config.baseUrl, apiKey, endpoint, params });
    if (!bypassCache) {
      const hit = store.getCached(cacheKey);
      if (hit !== null) {
        return { payload: hit.payload, httpStatus: hit.httpStatus, cached: true };
      }
    }

    const load = async (upstreamSignal) => {
      const result = await executeUpstream({ apiKey, endpoint, params, signal: upstreamSignal });
      if (writeCache && !isApiFailure(result.payload) && config.cacheTtlMs > 0) {
        store.setCached(cacheKey, result);
      }
      return result;
    };

    const result = bypassCache
      ? await load(signal)
      : await store.runSingleflight(cacheKey, load, signal);

    if (throwOnApiFailure && isApiFailure(result.payload)) {
      throw new FengniaoApiError(redactSecret(describeApiFailure(result.payload), apiKey), {
        httpStatus: result.httpStatus,
        apiCode: extractApiCode(result.payload),
      });
    }

    return { payload: result.payload, httpStatus: result.httpStatus, cached: false };
  }

  return { request };
}
