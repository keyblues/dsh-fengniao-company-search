import assert from 'node:assert/strict';
import { test } from 'node:test';

import { buildCacheKey, createRuntimeStore, hashKeyScope } from '../src/host/cache.js';

test('cache scopes keys via hash without leaking raw API key', () => {
  const scope = hashKeyScope('https://m.riskbird.com/prod-qbb-api', 'super-secret-key');
  assert.equal(scope.includes('super-secret-key'), false);
  assert.equal(scope.length, 16);

  const k1 = buildCacheKey({
    baseUrl: 'https://m.riskbird.com/prod-qbb-api',
    apiKey: 'key-a',
    endpoint: '/skills/dataDimension',
    params: { entid: 'e1', version: 'B1' },
  });
  const k2 = buildCacheKey({
    baseUrl: 'https://m.riskbird.com/prod-qbb-api',
    apiKey: 'key-a',
    endpoint: '/skills/dataDimension',
    params: { version: 'B1', entid: 'e1' },
  });
  const k3 = buildCacheKey({
    baseUrl: 'https://m.riskbird.com/prod-qbb-api',
    apiKey: 'key-b',
    endpoint: '/skills/dataDimension',
    params: { entid: 'e1', version: 'B1' },
  });
  assert.equal(k1, k2);
  assert.notEqual(k1, k3);
});

test('runtime cache enforces TTL, LRU eviction, and clearCache without wiping entities', () => {
  let clock = 1000;
  const store = createRuntimeStore({
    cacheTtlMs: 500,
    maxCacheEntries: 2,
    maxEntities: 2,
    now: () => clock,
  });

  store.setCached('a', 1);
  store.setCached('b', 2);
  assert.equal(store.getCached('a'), 1); // touches 'a', making 'b' oldest
  store.setCached('c', 3); // evicts 'b'
  assert.equal(store.getCached('b'), null);
  assert.equal(store.getCached('a'), 1);
  assert.equal(store.getCached('c'), 3);

  clock += 600;
  assert.equal(store.getCached('a'), null);

  store.setCached('d', 4);
  store.rememberCompany('e1', { name: '公司一', status: '在营' });
  store.rememberCompany('e2', { name: '公司二' });
  store.rememberCompany('e3', { name: '公司三' });
  assert.equal(store.lookupCompany('e1'), null);
  assert.equal(store.lookupCompany('e2').name, '公司二');

  store.clearCache();
  assert.equal(store.cacheSize, 0);
  assert.equal(store.lookupCompany('e2').name, '公司二');
});

test('singleflight coalesces concurrent calls and aborts upstream only when all waiters abort', async () => {
  const store = createRuntimeStore({ cacheTtlMs: 60000 });
  let loaderCalls = 0;
  let upstreamAborted = false;
  let resolveLoader;

  const loader = (upstreamSignal) => {
    loaderCalls += 1;
    upstreamSignal.addEventListener('abort', () => {
      upstreamAborted = true;
    });
    return new Promise((resolve) => {
      resolveLoader = resolve;
    });
  };

  const c1 = new AbortController();
  const c2 = new AbortController();
  const p1 = store.runSingleflight('k1', loader, c1.signal);
  const p2 = store.runSingleflight('k1', loader, c2.signal);
  assert.equal(loaderCalls, 1);

  // Aborting only caller 1 must NOT abort the shared upstream signal.
  c1.abort(new Error('caller 1 cancelled'));
  await assert.rejects(p1, /caller 1 cancelled/u);
  assert.equal(upstreamAborted, false);

  resolveLoader('ok-value');
  assert.equal(await p2, 'ok-value');

  // Now test aborting ALL waiters aborts upstream.
  upstreamAborted = false;
  const c3 = new AbortController();
  const c4 = new AbortController();
  const p3 = store.runSingleflight('k2', loader, c3.signal);
  const p4 = store.runSingleflight('k2', loader, c4.signal);
  c3.abort(new Error('c3'));
  assert.equal(upstreamAborted, false);
  c4.abort(new Error('c4'));
  assert.equal(upstreamAborted, true);
  await assert.rejects(p3, /c3/u);
  await assert.rejects(p4, /c4/u);
});

test('singleflight removes aborted entry before settling and encodes cache key delimiters', async () => {
  const k1 = buildCacheKey({
    baseUrl: 'https://m.riskbird.com/prod-qbb-api',
    apiKey: 'key-a',
    endpoint: '/skills/searchHint',
    params: { a: '1&b=2' },
  });
  const k2 = buildCacheKey({
    baseUrl: 'https://m.riskbird.com/prod-qbb-api',
    apiKey: 'key-a',
    endpoint: '/skills/searchHint',
    params: { a: '1', b: '2' },
  });
  assert.notEqual(k1, k2);

  const store = createRuntimeStore({ cacheTtlMs: 60000 });
  let calls = 0;
  let releaseFirst;

  const firstController = new AbortController();
  const firstPromise = store.runSingleflight(
    'race-key',
    () => {
      calls += 1;
      if (calls === 1) {
        return new Promise((resolve) => {
          releaseFirst = () => resolve('stale-first');
        });
      }
      return Promise.resolve('fresh-second');
    },
    firstController.signal,
  );

  // Abort caller 1 while its underlying loader promise is still pending.
  firstController.abort(new Error('first aborted'));
  await assert.rejects(firstPromise, /first aborted/u);

  // A new caller arriving before loader #1 settles must start a fresh request.
  const secondResult = await store.runSingleflight('race-key', () => {
    calls += 1;
    return Promise.resolve('fresh-second');
  });
  assert.equal(calls, 2);
  assert.equal(secondResult, 'fresh-second');
  releaseFirst();
});
