/**
 * Bounded runtime store providing:
 *   1. Short-lived LRU response caching (hashed by baseUrl + apiKey scope)
 *   2. Singleflight deduplication with multi-waiter-safe AbortSignal tracking
 *   3. Bounded LRU `entid -> { name, status }` directory shared across tool cards
 */

import { createHash } from 'node:crypto';
import { MAX_CACHE_ENTRIES, MAX_ENTITY_ENTRIES } from '../shared/constants.js';

/** Derive a non-reversible key scope so raw API keys never sit in map keys. */
export function hashKeyScope(baseUrl, apiKey) {
  return createHash('sha256').update(`${baseUrl}\0${apiKey}`).digest('hex').slice(0, 16);
}

/** Deterministic cache key for an upstream GET request. */
export function buildCacheKey({ baseUrl, apiKey, endpoint, params }) {
  const entries = Object.entries(params ?? {})
    .filter(([, value]) => value !== null && value !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  return `${hashKeyScope(baseUrl, apiKey)}|${endpoint}|${entries.join('&')}`;
}

/** Create an isolated per-plugin-activation runtime store. */
export function createRuntimeStore({
  cacheTtlMs = 0,
  maxCacheEntries = MAX_CACHE_ENTRIES,
  maxEntities = MAX_ENTITY_ENTRIES,
  now = () => Date.now(),
} = {}) {
  const cacheMap = new Map();
  const inflightMap = new Map();
  const entityMap = new Map();

  function touchLru(map, key, value, maxSize) {
    if (maxSize <= 0) return;
    if (map.has(key)) map.delete(key);
    while (map.size >= maxSize) {
      const oldest = map.keys().next().value;
      if (oldest === undefined) break;
      map.delete(oldest);
    }
    map.set(key, value);
  }

  function getCached(key) {
    if (cacheTtlMs <= 0) return null;
    const entry = cacheMap.get(key);
    if (entry === undefined) return null;
    if (now() > entry.expiresAt) {
      cacheMap.delete(key);
      return null;
    }
    touchLru(cacheMap, key, entry, maxCacheEntries);
    return entry.value;
  }

  function setCached(key, value) {
    if (cacheTtlMs <= 0 || maxCacheEntries <= 0) return;
    touchLru(cacheMap, key, { value, expiresAt: now() + cacheTtlMs }, maxCacheEntries);
  }

  function clearCache() {
    cacheMap.clear();
  }

  /**
   * Coalesce concurrent requests for the same `key`. Aborting one caller
   * rejects only that caller; the shared upstream AbortController is only
   * aborted once every waiting caller has aborted.
   */
  function runSingleflight(key, loader, signal) {
    if (signal?.aborted) {
      const reason = signal.reason instanceof Error ? signal.reason : new Error('风鸟接口请求已取消');
      return Promise.reject(reason);
    }

    let entry = inflightMap.get(key);
    if (entry === undefined) {
      const controller = new AbortController();
      const promise = (async () => loader(controller.signal))().finally(() => {
        if (inflightMap.get(key) === entry) {
          inflightMap.delete(key);
        }
      });
      // Prevent unhandled rejection warnings when all waiters already aborted.
      promise.catch(() => {});
      entry = { controller, waiters: 0, promise };
      inflightMap.set(key, entry);
    }

    entry.waiters += 1;
    return new Promise((resolve, reject) => {
      let settled = false;
      const cleanup = () => {
        if (signal !== undefined) signal.removeEventListener('abort', onAbort);
      };
      const releaseWaiter = (abortReason) => {
        entry.waiters = Math.max(0, entry.waiters - 1);
        if (entry.waiters === 0 && !entry.controller.signal.aborted) {
          if (inflightMap.get(key) === entry) {
            inflightMap.delete(key);
          }
          entry.controller.abort(abortReason);
        }
      };
      const onAbort = () => {
        if (settled) return;
        settled = true;
        cleanup();
        releaseWaiter(signal?.reason);
        reject(signal?.reason instanceof Error ? signal.reason : new Error('风鸟接口请求已取消'));
      };
      if (signal !== undefined) {
        signal.addEventListener('abort', onAbort, { once: true });
      }
      entry.promise.then(
        (value) => {
          if (settled) return;
          settled = true;
          cleanup();
          entry.waiters = Math.max(0, entry.waiters - 1);
          resolve(value);
        },
        (error) => {
          if (settled) return;
          settled = true;
          cleanup();
          entry.waiters = Math.max(0, entry.waiters - 1);
          reject(error);
        },
      );
    });
  }

  function rememberCompany(entid, info) {
    if (typeof entid !== 'string' || entid.trim() === '' || maxEntities <= 0) return;
    const key = entid.trim();
    const existing = entityMap.get(key) ?? {};
    const name = typeof info?.name === 'string' && info.name.trim() !== '' ? info.name.trim() : existing.name;
    const status =
      typeof info?.status === 'string' && info.status.trim() !== '' ? info.status.trim() : existing.status;
    if (name === undefined && status === undefined) return;
    touchLru(
      entityMap,
      key,
      {
        ...(name !== undefined ? { name } : {}),
        ...(status !== undefined ? { status } : {}),
      },
      maxEntities,
    );
  }

  function lookupCompany(entid) {
    if (typeof entid !== 'string' || entid.trim() === '') return null;
    const key = entid.trim();
    const entry = entityMap.get(key);
    if (entry === undefined) return null;
    touchLru(entityMap, key, entry, maxEntities);
    return entry;
  }

  return {
    getCached,
    setCached,
    clearCache,
    runSingleflight,
    rememberCompany,
    lookupCompany,
    get cacheSize() {
      return cacheMap.size;
    },
    get entityCount() {
      return entityMap.size;
    },
  };
}
