/**
 * Same-origin JSON routes consumed by the Plugins page settings card.
 */

import { isPlainObject } from '../shared/company.js';
import {
  CSRF_HEADER,
  CSRF_HEADER_VALUE,
  MAX_BODY_BYTES,
  ROUTE_PREFIX,
} from '../shared/constants.js';
import { keyStatus, redactSecret, resolveApiKey, writeApiKey } from './credentials.js';
import { FengniaoApiError } from './fengniao-client.js';
import { extractApiCode, isApiFailure } from '../shared/company.js';

function sendJson(res, status, value) {
  const body = JSON.stringify(value);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(body),
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let rejected = false;
    req.on('data', (chunk) => {
      if (rejected) return;
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        rejected = true;
        const error = new Error('请求体过大');
        error.statusCode = 413;
        reject(error);
        if (typeof req.destroy === 'function') req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (rejected) return;
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (raw === '') {
        resolve({});
        return;
      }
      try {
        const parsed = JSON.parse(raw);
        if (!isPlainObject(parsed)) {
          const error = new Error('请求体必须是 JSON 对象');
          error.statusCode = 400;
          reject(error);
          return;
        }
        resolve(parsed);
      } catch {
        const error = new Error('请求体不是合法 JSON');
        error.statusCode = 400;
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

function isAllowedOrigin(req) {
  const origin = req.headers?.origin;
  if (typeof origin !== 'string' || origin.trim() === '') return true;
  try {
    const parsed = new URL(origin);
    if (/^(?:localhost|127\.0\.0\.1|\[::1\]|::1)$/iu.test(parsed.hostname)) {
      return true;
    }
    const host = req.headers?.host;
    if (typeof host === 'string' && host.trim() !== '') {
      return parsed.host.toLowerCase() === host.trim().toLowerCase();
    }
    return false;
  } catch {
    return false;
  }
}

function normalizeSubpath(rawUrl) {
  const parsed = new URL(rawUrl ?? '/', 'http://localhost');
  if (!parsed.pathname.startsWith(ROUTE_PREFIX)) return null;
  const sub = parsed.pathname.slice(ROUTE_PREFIX.length).replace(/\/+$/u, '');
  return sub === '' ? '/' : sub;
}

/** Register the `/plugins/fengniao-company-search/{settings,test}` routes. */
export function registerRoutes({ ctx, webServer, config, client, store }) {
  const handler = async (req, res) => {
    if (req.headers?.[CSRF_HEADER] !== CSRF_HEADER_VALUE || !isAllowedOrigin(req)) {
      sendJson(res, 403, { ok: false, error: 'forbidden' });
      return;
    }

    let sub;
    try {
      sub = normalizeSubpath(req.url);
    } catch {
      sendJson(res, 400, { ok: false, error: 'invalid url' });
      return;
    }

    if (sub === null) {
      sendJson(res, 404, { ok: false, error: 'not found' });
      return;
    }

    try {
      if (req.method === 'GET' && sub === '/settings') {
        sendJson(res, 200, await keyStatus(ctx, config));
        return;
      }

      if (req.method === 'POST' && sub === '/settings') {
        const body = await readJsonBody(req);
        if (body.clear === true) {
          await writeApiKey(ctx, config, '');
        } else if (typeof body.apiKey === 'string') {
          const apiKey = body.apiKey.trim();
          if (apiKey === '') {
            sendJson(res, 400, {
              ok: false,
              error: 'API Key 不能为空；要清除已保存的 Key 请传 clear: true。',
            });
            return;
          }
          await writeApiKey(ctx, config, apiKey);
        } else {
          sendJson(res, 400, { ok: false, error: '缺少 apiKey 或 clear 字段' });
          return;
        }
        store.clearCache();
        sendJson(res, 200, { ...(await keyStatus(ctx, config)), saved: true });
        return;
      }

      if (req.method === 'POST' && sub === '/test') {
        const body = await readJsonBody(req);
        const override = typeof body.apiKey === 'string' ? body.apiKey.trim() : '';
        const resolved = override !== '' ? { key: override, source: 'input' } : await resolveApiKey(ctx, config);

        if (resolved.key === '') {
          sendJson(res, 200, {
            ok: false,
            httpStatus: 0,
            apiCode: null,
            msg: '尚未配置 API Key，无法测试。',
            latencyMs: 0,
            source: resolved.source,
          });
          return;
        }

        const startedAt = Date.now();
        try {
          const { payload, httpStatus } = await client.request({
            apiKey: resolved.key,
            endpoint: '/skills/searchHint',
            params: { key: '腾讯' },
            bypassCache: true,
            throwOnApiFailure: false,
          });
          const apiCode = extractApiCode(payload);
          const ok = !isApiFailure(payload);
          const rawMsg =
            typeof payload?.msg === 'string' && payload.msg.trim() !== ''
              ? redactSecret(payload.msg.trim(), resolved.key)
              : ok
                ? '连接成功'
                : '风鸟接口返回失败';
          sendJson(res, 200, {
            ok,
            httpStatus,
            apiCode,
            msg: rawMsg,
            latencyMs: Date.now() - startedAt,
            source: resolved.source,
          });
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          sendJson(res, 200, {
            ok: false,
            httpStatus: error instanceof FengniaoApiError ? error.httpStatus : 0,
            apiCode: error instanceof FengniaoApiError ? error.apiCode : null,
            msg: redactSecret(message, resolved.key),
            latencyMs: Date.now() - startedAt,
            source: resolved.source,
          });
        }
        return;
      }

      sendJson(res, 404, { ok: false, error: 'not found' });
    } catch (error) {
      const status = typeof error?.statusCode === 'number' ? error.statusCode : 500;
      const message = error instanceof Error ? error.message : String(error);
      sendJson(res, status, { ok: false, error: redactSecret(message) });
    }
  };

  return webServer.register({ kind: 'prefix', path: ROUTE_PREFIX, handler });
}
