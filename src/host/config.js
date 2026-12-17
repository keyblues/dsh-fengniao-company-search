/**
 * Configuration normalization and package metadata for the Host plugin.
 */

import { readFileSync } from 'node:fs';
import { toFiniteNumber } from '../shared/company.js';
import {
  DEFAULT_BASE_URL,
  DEFAULT_CACHE_TTL_MS,
  DEFAULT_CREDENTIAL_REF,
  DEFAULT_TIMEOUT_MS,
  MAX_CACHE_TTL_MS,
  MAX_TIMEOUT_MS,
  MIN_TIMEOUT_MS,
  PLUGIN_ID,
} from '../shared/constants.js';

function readPackageVersion() {
  try {
    const raw = readFileSync(new URL('../../package.json', import.meta.url), 'utf8');
    const parsed = JSON.parse(raw);
    return typeof parsed?.version === 'string' && parsed.version.trim() !== ''
      ? parsed.version.trim()
      : '0.0.0';
  } catch {
    return '0.0.0';
  }
}

export const PACKAGE_VERSION = readPackageVersion();
export const USER_AGENT = `${PLUGIN_ID}/${PACKAGE_VERSION}`;

function nonEmptyText(value, fallback) {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  return trimmed === '' ? fallback : trimmed;
}

function clampInt(value, fallback, min, max) {
  const num = toFiniteNumber(value);
  if (num === null) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

/**
 * Validate and normalize `baseUrl`. Plain HTTP is only allowed for loopback
 * hosts because the Fengniao API requires `apikey` in the query string.
 */
export function normalizeBaseUrl(rawUrl) {
  const candidate = nonEmptyText(rawUrl, DEFAULT_BASE_URL).replace(/\/+$/u, '');
  try {
    const parsed = new URL(candidate);
    const loopback = /^(?:localhost|127\.0\.0\.1|\[::1\]|::1)$/u.test(parsed.hostname);
    if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && loopback)) {
      return DEFAULT_BASE_URL;
    }
    const cleanPath = parsed.pathname.replace(/\/+$/u, '');
    return `${parsed.origin}${cleanPath}`;
  } catch {
    return DEFAULT_BASE_URL;
  }
}

/** Normalize raw Cordis plugin config into validated runtime options. */
export function normalizeConfig(raw) {
  const config = raw !== null && typeof raw === 'object' ? raw : {};
  return {
    apiKey: nonEmptyText(config.apiKey, ''),
    credentialRef: nonEmptyText(config.credentialRef, DEFAULT_CREDENTIAL_REF),
    baseUrl: normalizeBaseUrl(config.baseUrl),
    timeoutMs: clampInt(config.timeoutMs, DEFAULT_TIMEOUT_MS, MIN_TIMEOUT_MS, MAX_TIMEOUT_MS),
    cacheTtlMs: clampInt(config.cacheTtlMs, DEFAULT_CACHE_TTL_MS, 0, MAX_CACHE_TTL_MS),
  };
}
