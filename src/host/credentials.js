/**
 * Harness credential resolution, masking, redaction, and safe mutation helpers.
 * Legacy process/registry environment fallbacks were removed in v2.0.0.
 */

export const API_KEY_MISSING_MESSAGE = [
  '尚未配置风鸟 API Key。',
  '登录风鸟 Web 端，在「账户设置 → API Key」生成个人 API Key。',
  '打开 DSH「插件 → 风鸟企业查询」，粘贴并保存到 Harness 凭据库。也可以在 profile 的 cordis.patch.yml 中为 fengniao-company-search 设置 config.apiKey。',
].join('\n');

function nonEmptyText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&');
}

/** Last four characters only — a UI hint that cannot reconstruct the key. */
export function maskKey(key) {
  if (typeof key !== 'string' || key === '') return '';
  return key.length <= 4 ? '••••' : `••••${key.slice(-4)}`;
}

/**
 * Strip `secret` (raw, URL-encoded) and any `apikey=...` query value from text
 * so upstream errors can never leak credentials into logs, UI, or model context.
 */
export function redactSecret(text, secret) {
  let result = typeof text === 'string' ? text : String(text ?? '');
  result = result.replace(/([?&]apikey=)[^&#\s"'<>]+/giu, '$1[REDACTED]');
  if (typeof secret !== 'string' || secret === '') return result;
  const variants = new Set([
    secret,
    encodeURIComponent(secret),
    new URLSearchParams([['k', secret]]).toString().slice(2),
  ]);
  for (const token of variants) {
    if (token === '') continue;
    result = result.replace(new RegExp(escapeRegExp(token), 'gu'), '[REDACTED]');
  }
  return result;
}

/** Resolve an API key strictly from `config.apiKey` or the Harness credential store. */
export async function resolveApiKey(ctx, config) {
  if (config.apiKey !== '') {
    return { key: config.apiKey, source: 'config' };
  }
  const credentials = ctx.get('credentials');
  if (typeof credentials?.resolve === 'function') {
    try {
      const resolved = await credentials.resolve(config.credentialRef);
      const key = nonEmptyText(typeof resolved === 'string' ? resolved : resolved?.value);
      if (key !== '') {
        const fromEnvironment = typeof resolved?.source === 'string' && resolved.source !== 'file';
        return { key, source: fromEnvironment ? 'credentialEnv' : 'credential' };
      }
    } catch {
      // Unresolvable reference leaves the key unconfigured.
    }
  }
  return { key: '', source: 'none' };
}

/** Whether a file-backed key currently exists in the Harness credential store. */
export async function hasFileCredential(ctx, config) {
  const credentials = ctx.get('credentials');
  if (typeof credentials?.resolve !== 'function') return false;
  try {
    const resolved = await credentials.resolve(config.credentialRef);
    const key = nonEmptyText(typeof resolved === 'string' ? resolved : resolved?.value);
    if (key === '') return false;
    return typeof resolved === 'string' || resolved?.source === undefined || resolved?.source === 'file';
  } catch {
    return false;
  }
}

/** Non-secret configuration snapshot consumed by the Plugins page settings card. */
export async function keyStatus(ctx, config) {
  const [{ key, source }, storedInFile] = await Promise.all([
    resolveApiKey(ctx, config),
    hasFileCredential(ctx, config),
  ]);
  return {
    ok: true,
    configured: key !== '',
    source,
    hint: maskKey(key),
    hasStoredCredential: storedInFile,
    baseUrl: config.baseUrl,
    credentialRef: config.credentialRef,
    timeoutMs: config.timeoutMs,
    cacheTtlMs: config.cacheTtlMs,
  };
}

/** Persist or remove the API key in the Harness credential store. */
export async function writeApiKey(ctx, config, apiKey) {
  const credentials = ctx.get('credentials');
  if (credentials === undefined || typeof credentials.set !== 'function') {
    const error = new Error(
      'Harness 凭据服务不可用，无法保存 API Key；请在本 profile 的 cordis.patch.yml 里设置 config.apiKey（临时兜底）。',
    );
    error.statusCode = 503;
    throw error;
  }
  if (apiKey === '') {
    if (typeof credentials.unset !== 'function') {
      const error = new Error('Harness 凭据服务不支持删除 Key，无法清除已保存的 API Key。');
      error.statusCode = 503;
      throw error;
    }
    await credentials.unset(config.credentialRef);
    return;
  }
  if (/[\u0000-\u001F\u007F]/u.test(apiKey)) {
    const error = new Error('API Key 不能包含换行或控制字符，请检查是否复制完整。');
    error.statusCode = 400;
    throw error;
  }
  if (apiKey.length < 6 || apiKey.length > 512) {
    const error = new Error('API Key 长度应在 6–512 字符之间，请检查是否复制完整。');
    error.statusCode = 400;
    throw error;
  }
  await credentials.set(config.credentialRef, apiKey);
}
