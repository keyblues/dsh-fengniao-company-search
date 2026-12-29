import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

import { apply, countRecords, dimensionState, inject, name, renderDimension, renderReport, renderSearch } from '../index.js';
import { USER_AGENT, normalizeBaseUrl, normalizeConfig } from '../src/host/config.js';

const ROUTE = '/plugins/fengniao-company-search';
const exec = { signal: new AbortController().signal };

function makeCredentialStore(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    values,
    async resolve(ref) {
      return values.get(ref) ?? null;
    },
    async set(ref, value) {
      values.set(ref, value);
    },
    async unset(ref) {
      values.delete(ref);
    },
  };
}

function activate(rawConfig, options = {}) {
  const tools = [];
  const routes = [];
  const injectCallbacks = [];
  let webServer = options.webServer ?? {
    register(route) {
      routes.push(route);
      return () => {};
    },
  };
  const ctx = {
    tools: {
      register(definition) {
        tools.push(definition);
        return () => {};
      },
    },
    get(service) {
      if (service === 'webServer') return webServer;
      if (service === 'credentials') return options.credentials;
      return undefined;
    },
    effect(callback) {
      const dispose = callback();
      return typeof dispose === 'function' ? dispose : () => {};
    },
    inject(deps, callback) {
      injectCallbacks.push({ deps, callback });
      return () => {};
    },
  };
  apply(ctx, rawConfig);
  return {
    tools: new Map(tools.map((tool) => [tool.name, tool])),
    routes,
    triggerInject(nextServer) {
      webServer = nextServer;
      for (const item of injectCallbacks) {
        if (item.deps.includes('webServer')) item.callback(ctx);
      }
    },
  };
}

function makeResponse() {
  const record = { status: 0, headers: {}, body: '' };
  return {
    record,
    writeHead(status, headers) {
      record.status = status;
      Object.assign(record.headers, headers ?? {});
    },
    end(chunk) {
      record.body = chunk === undefined ? '' : String(chunk);
    },
  };
}

function makeRequest({ method = 'GET', url, headers = {}, body }) {
  const listeners = new Map();
  const req = {
    method,
    url,
    headers,
    on(event, callback) {
      const list = listeners.get(event) ?? [];
      list.push(callback);
      listeners.set(event, list);
      return req;
    },
    destroy() {},
  };
  setImmediate(() => {
    if (body !== undefined) {
      for (const cb of listeners.get('data') ?? []) cb(Buffer.isBuffer(body) ? body : Buffer.from(body));
    }
    for (const cb of listeners.get('end') ?? []) cb();
  });
  return req;
}

async function callRoute(routes, { method = 'GET', subpath = '/settings', headers = { 'x-fengniao-plugin': '1' }, body } = {}) {
  const route = routes.find((entry) => entry.path === ROUTE && entry.kind === 'prefix');
  assert.ok(route !== undefined);
  const response = makeResponse();
  await route.handler(
    makeRequest({
      method,
      url: `${ROUTE}${subpath}`,
      headers,
      ...(body === undefined ? {} : { body: typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body) }),
    }),
    response,
  );
  return { status: response.record.status, payload: JSON.parse(response.record.body), rawBody: response.record.body };
}

function assertSchemaValue(tool, value, schema, path) {
  if (schema === null || typeof schema !== 'object') return;
  const fail = (detail) => assert.fail(`${tool.name} ${path}: ${detail}`);
  if (schema.type === 'object' || schema.properties !== undefined) {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) fail('must be an object');
    const declared = schema.properties ?? {};
    const allowExtra = schema.additionalProperties === true;
    for (const key of Object.keys(value)) {
      if (value[key] === undefined) fail(`property "${key}" must be omitted rather than undefined`);
      if (!Object.hasOwn(declared, key) && !allowExtra) fail(`undeclared property "${key}"`);
      if (Object.hasOwn(declared, key)) assertSchemaValue(tool, value[key], declared[key], `${path}.${key}`);
    }
    for (const key of schema.required ?? []) {
      if (!Object.hasOwn(value, key)) fail(`required property "${key}" is missing`);
    }
    return;
  }
  if (schema.type === 'array') {
    if (!Array.isArray(value)) fail('must be an array');
    if (schema.items !== undefined) {
      value.forEach((item, index) => assertSchemaValue(tool, item, schema.items, `${path}[${index}]`));
    }
    return;
  }
  if (schema.type === 'string') {
    if (typeof value !== 'string') fail('must be a string');
    if (Array.isArray(schema.enum) && !schema.enum.includes(value)) fail(`must be one of ${schema.enum.join('/')}`);
    return;
  }
  if (schema.type === 'integer') {
    if (!Number.isInteger(value)) fail('must be an integer');
    return;
  }
  if (schema.type === 'boolean') {
    if (typeof value !== 'boolean') fail('must be a boolean');
  }
}

function assertDeclared(tool, value) {
  assertSchemaValue(tool, value, tool.output.schema, '$');
}

test('plugin exports Cordis contract, independent tool host mode, and USER_AGENT tracks version', async () => {
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(name, 'fengniao-company-search');
  assert.deepEqual(inject, ['tools']);
  assert.equal(USER_AGENT, `dsh-fengniao-company-search/${pkg.version}`);
  assert.equal(typeof countRecords, 'function');
  assert.equal(typeof dimensionState, 'function');
  assert.equal(typeof renderSearch, 'function');
  assert.equal(typeof renderDimension, 'function');
  assert.equal(typeof renderReport, 'function');

  const { tools } = activate({ apiKey: 'test-key' });
  for (const toolName of ['fengniao_search_company', 'fengniao_company_dimension', 'fengniao_company_report']) {
    assert.equal(tools.get(toolName).host, 'independent', `${toolName} declares host: independent`);
  }
});

test('config normalization validates URLs, strips credentials, and clamps bounds', () => {
  assert.equal(normalizeBaseUrl('http://remote.example.com/api'), 'https://m.riskbird.com/prod-qbb-api');
  assert.equal(normalizeBaseUrl('http://127.0.0.1:8080/mock/'), 'http://127.0.0.1:8080/mock');
  assert.equal(normalizeBaseUrl('https://user:pass@api.example.com/v1/?x=1#frag'), 'https://api.example.com/v1');
  const cfg = normalizeConfig({ timeoutMs: 1000, cacheTtlMs: 0 });
  assert.equal(cfg.timeoutMs, 5000);
  assert.equal(cfg.cacheTtlMs, 0);
});

test('search + dimension share entity directory, cache responses, and satisfy strict schemas', async (t) => {
  const { tools } = activate({ apiKey: 'test-key' });
  const search = tools.get('fengniao_search_company');
  const dimension = tools.get('fengniao_company_dimension');

  let fetchCalls = 0;
  t.mock.method(globalThis, 'fetch', async (url) => {
    fetchCalls += 1;
    if (url.pathname.endsWith('/searchHint')) {
      return new Response(
        JSON.stringify({
          code: 20000,
          success: true,
          msg: '成功',
          data: { list: [{ entname: '腾讯科技（深圳）有限公司', entid: 'entid-1', status: '在营', frName: '马化腾' }] },
        }),
        { status: 200 },
      );
    }
    return new Response(
      JSON.stringify({
        code: 20000,
        success: true,
        msg: '成功',
        data: { apiData: [{ shName: '深圳市腾讯计算机系统有限公司', fundedRatio: '100%' }] },
      }),
      { status: 200 },
    );
  });

  const s1 = await search.execute({ keyword: '腾讯' }, exec);
  assertDeclared(search, s1);
  assert.equal(s1.cached, false);
  assert.equal(s1.candidates[0].legalRep, '马化腾');

  const s2 = await search.execute({ keyword: '腾讯' }, exec);
  assert.equal(s2.cached, true);
  assert.equal(fetchCalls, 1);

  const s3 = await search.execute({ keyword: '腾讯', refresh: true }, exec);
  assert.equal(s3.cached, false);
  assert.equal(fetchCalls, 2);

  // Shareholders payload has no company name itself, yet resolves it from search's entity directory!
  const dim = await dimension.execute({ entid: 'entid-1', dimension: 'shareholders' }, exec);
  assertDeclared(dimension, dim);
  assert.equal(dim.companyName, '腾讯科技（深圳）有限公司');
  const meta = dimension.output.presentationMeta({ entid: 'entid-1', dimension: 'shareholders' }, dim);
  assert.equal(meta.companyName, '腾讯科技（深圳）有限公司');
  assert.equal(meta.preview.layout, 'list');
  assert.equal(meta.preview.items[0].title, '深圳市腾讯计算机系统有限公司');

  // Single-record basic_info profile with totalCount: 0 must omit recordCount and render fields preview.
  t.mock.method(globalThis, 'fetch', async () =>
    new Response(
      JSON.stringify({
        code: 20000,
        success: true,
        msg: '成功',
        data: { totalCount: 0, apiData: { entName: '比亚迪股份有限公司', entStatus: '存续', frName: '王传福' } },
      }),
      { status: 200 },
    ),
  );
  const basic = await dimension.execute({ entid: 'entid-byd', dimension: 'basic_info' }, exec);
  assertDeclared(dimension, basic);
  assert.equal(basic.state, 'records');
  assert.equal(Object.hasOwn(basic, 'recordCount'), false);
  const basicMeta = dimension.output.presentationMeta({ entid: 'entid-byd', dimension: 'basic_info' }, basic);
  assert.equal(basicMeta.companyName, '比亚迪股份有限公司');
  assert.equal(basicMeta.recordCount, null);
  assert.equal(basicMeta.preview.layout, 'fields');
  assert.equal(basicMeta.preview.status, '存续');
});

test('fengniao_company_report enforces concurrency <= 3, circuit-breaks on 9999/8888, and allocates fair render budget', async (t) => {
  const { tools } = activate({ apiKey: 'test-key' });
  const report = tools.get('fengniao_company_report');

  let active = 0;
  let peakActive = 0;
  t.mock.method(globalThis, 'fetch', async (url) => {
    active += 1;
    peakActive = Math.max(peakActive, active);
    await new Promise((r) => setTimeout(r, 15));
    active -= 1;
    const version = url.searchParams.get('version');
    if (version === 'B1') {
      return new Response(
        JSON.stringify({ code: 20000, success: true, data: { apiData: { entName: '示例集团', entStatus: '存续' } } }),
      );
    }
    if (version === 'B5') {
      // Huge payload simulating changes history
      const huge = Array.from({ length: 1500 }, (_, i) => ({
        altItem: `变更项-${i}`,
        altBe: 'x'.repeat(80),
        altAf: 'y'.repeat(80),
        emptyField: '',
        nullField: null,
      }));
      return new Response(JSON.stringify({ code: 20000, success: true, data: { apiData: huge } }));
    }
    return new Response(JSON.stringify({ code: 20000, success: true, data: { apiData: [] } }));
  });

  const result = await report.execute({ entid: 'e-1', preset: 'ownership' }, exec);
  assertDeclared(report, result);
  assert.ok(peakActive <= 3 && peakActive >= 2, `peak concurrency (${peakActive}) must be bounded <= 3`);
  assert.equal(result.companyName, '示例集团');
  assert.equal(result.summary.succeeded, 5);
  assert.equal(result.summary.withRecords, 2);
  assert.equal(result.summary.empty, 3);
  const rendered = renderReport(result);
  assert.match(rendered, /# 风鸟企业尽调报告 · 示例集团/u);
  assert.match(rendered, /## 企业高级职员（executives）/u);
  const meta = report.output.presentationMeta({ entid: 'e-1' }, result);
  assert.equal(meta.kind, 'report');
  assert.ok(meta.sections[0].preview.layout === 'fields');

  // Test circuit breaker when B2 returns 9999 while B1 succeeded.
  const { tools: tools2 } = activate({ apiKey: 'test-key' });
  const report2 = tools2.get('fengniao_company_report');
  t.mock.method(globalThis, 'fetch', async (url) => {
    const version = url.searchParams.get('version');
    if (version === 'B1') {
      return new Response(JSON.stringify({ code: 20000, success: true, data: { apiData: { entName: '熔断测试' } } }));
    }
    return new Response(JSON.stringify({ code: 9999, success: false, msg: '每日接口额度已达上限' }));
  });
  const partial = await report2.execute(
    { entid: 'e-2', dimensions: ['basic_info', 'shareholders', 'executives', 'investments', 'changes'] },
    exec,
  );
  assertDeclared(report2, partial);
  assert.equal(partial.summary.succeeded, 1);
  assert.ok(partial.summary.failed >= 1);
  assert.ok(partial.summary.skipped >= 1);

  // If 0 dimensions succeed, execute must reject.
  const { tools: tools3 } = activate({ apiKey: 'test-key' });
  const report3 = tools3.get('fengniao_company_report');
  t.mock.method(globalThis, 'fetch', async () =>
    new Response(JSON.stringify({ code: 9999, success: false, msg: 'apikey 无效' })),
  );
  await assert.rejects(report3.execute({ entid: 'e-3', preset: 'basic' }, exec), /API Key/u);
});

test('API key is strictly redacted from fetch errors, causes, and /test responses', async (t) => {
  const secret = 'fn-secret+key/123';
  const { tools, routes } = activate({ apiKey: secret });
  const search = tools.get('fengniao_search_company');

  t.mock.method(globalThis, 'fetch', async (url) => {
    const cause = new Error(`connect failed to ${url.toString()}`);
    throw new Error(`fetch failed for ${url.toString()}`, { cause });
  });

  await assert.rejects(search.execute({ keyword: '腾讯' }, exec), (err) => {
    assert.equal(err.message.includes(secret), false);
    assert.equal(err.message.includes(encodeURIComponent(secret)), false);
    assert.match(err.message, /\[REDACTED\]/u);
    return true;
  });

  const testRes = await callRoute(routes, { method: 'POST', subpath: '/test', body: { apiKey: secret } });
  assert.equal(testRes.payload.ok, false);
  assert.equal(testRes.rawBody.includes(secret), false);
  assert.equal(testRes.rawBody.includes(encodeURIComponent(secret)), false);
  assert.match(testRes.payload.msg, /\[REDACTED\]/u);
});

test('legacy FN_API_KEY env var is ignored and settings routes enforce CSRF, origin, JSON, and cache clear', async (t) => {
  const previous = process.env.FN_API_KEY;
  process.env.FN_API_KEY = 'env-key-999999';
  try {
    const fetchMock = t.mock.method(globalThis, 'fetch', async () => new Response('{}'));
    const credentials = makeCredentialStore();
    const { routes, tools } = activate({}, { credentials });
    const status = await callRoute(routes);
    assert.equal(status.payload.configured, false);
    await assert.rejects(tools.get('fengniao_search_company').execute({ keyword: '腾讯' }, exec), /尚未配置风鸟 API Key/u);
    assert.equal(fetchMock.mock.calls.length, 0);

    // CSRF + Origin checks.
    const noHdr = await callRoute(routes, { headers: {} });
    assert.equal(noHdr.status, 403);
    const badOrigin = await callRoute(routes, {
      headers: { 'x-fengniao-plugin': '1', origin: 'https://evil.example', host: 'localhost:3000' },
    });
    assert.equal(badOrigin.status, 403);
    const okOrigin = await callRoute(routes, {
      headers: { 'x-fengniao-plugin': '1', origin: 'http://127.0.0.1:4173' },
    });
    assert.equal(okOrigin.status, 200);

    // Malformed JSON -> 400; short key -> 400; empty -> 400; oversized -> 413.
    const badJson = await callRoute(routes, { method: 'POST', body: '{not-json' });
    assert.equal(badJson.status, 400);
    const shortKey = await callRoute(routes, { method: 'POST', body: { apiKey: '123' } });
    assert.equal(shortKey.status, 400);
    const emptyKey = await callRoute(routes, { method: 'POST', body: { apiKey: '  ' } });
    assert.equal(emptyKey.status, 400);
    const huge = await callRoute(routes, { method: 'POST', body: 'x'.repeat(70000) });
    assert.equal(huge.status, 413);

    // Save + test draft + clear.
    const saved = await callRoute(routes, { method: 'POST', body: { apiKey: '  valid-key-abcdef  ' } });
    assert.equal(saved.status, 200);
    assert.equal(saved.payload.configured, true);
    assert.equal(saved.payload.hasStoredCredential, true);
    assert.equal(saved.rawBody.includes('valid-key-abcdef'), false);

    // Unavailable unset -> 503.
    const { routes: noUnsetRoutes } = activate({}, { credentials: { resolve: async () => 'k', set: async () => {} } });
    const failClear = await callRoute(noUnsetRoutes, { method: 'POST', body: { clear: true } });
    assert.equal(failClear.status, 503);
  } finally {
    if (previous === undefined) delete process.env.FN_API_KEY;
    else process.env.FN_API_KEY = previous;
  }
});

test('mountSettingsRoutes binds late-arriving webServer via ctx.inject and resets on server restart', () => {
  const disposers = [];
  const registered = [];
  const makeServer = (id) => ({
    id,
    register(route) {
      registered.push({ id, route });
      return () => {};
    },
  });

  const s1 = makeServer('s1');
  const s2 = makeServer('s2');
  let activeServer = undefined;
  let injectCb;
  const ctx = {
    tools: { register: () => () => {} },
    get: (name) => (name === 'webServer' ? activeServer : undefined),
    effect: (cb) => {
      const dispose = cb();
      if (typeof dispose === 'function') disposers.push(dispose);
      return dispose;
    },
    inject: (_deps, cb) => {
      injectCb = cb;
      return () => {};
    },
  };

  apply(ctx, {});
  assert.equal(registered.length, 0);

  activeServer = s1;
  injectCb(ctx);
  assert.equal(registered.length, 1);

  // Dispose old server route and re-inject a restarted server.
  disposers.pop()();
  activeServer = s2;
  injectCb(ctx);
  assert.equal(registered.length, 2);
  assert.equal(registered[1].id, 's2');
});

test('host guards prototype dimension keys, non-object JSON, AggregateError causes, redaction, origin, /test cache, and table newlines', async (t) => {
  // 1. Prototype-key dimension is rejected without calling fetch.
  {
    const fetchMock = t.mock.method(globalThis, 'fetch', async () => new Response('{}'));
    const { tools } = activate({ apiKey: 'test-key' });
    await assert.rejects(
      tools.get('fengniao_company_dimension').execute({ entid: 'e1', dimension: 'toString' }, exec),
      /不支持的 dimension/u,
    );
    assert.equal(fetchMock.mock.calls.length, 0);
  }

  // 2. Non-object JSON array response throws FengniaoApiError.
  {
    const { tools } = activate({ apiKey: 'test-key' });
    t.mock.method(globalThis, 'fetch', async () => new Response('[]', { status: 200 }));
    await assert.rejects(
      tools.get('fengniao_search_company').execute({ keyword: '腾讯' }, exec),
      /无法解析的响应/u,
    );
  }

  // 3. AggregateError cause without top-level message surfaces code and redacts secret.
  {
    const secret = 'fn secret!()*key';
    const { tools } = activate({ apiKey: secret });
    t.mock.method(globalThis, 'fetch', async (url) => {
      const inner = new Error(`connect failed ${url.toString()}`);
      const agg = new AggregateError([inner], '');
      agg.code = 'ECONNREFUSED';
      throw new Error(`fetch failed ${new URLSearchParams([['apikey', secret]]).toString()}`, { cause: agg });
    });
    await assert.rejects(tools.get('fengniao_search_company').execute({ keyword: '腾讯' }, exec), (err) => {
      assert.equal(err.message.includes(secret), false);
      assert.equal(err.message.includes(encodeURIComponent(secret)), false);
      assert.equal(err.message.includes(new URLSearchParams([['k', secret]]).toString().slice(2)), false);
      assert.match(err.message, /\[REDACTED\]/u);
      return true;
    });
  }

  // 4. Route origin scheme check, control-char validation, credentials.set error redaction, and /test cache isolation.
  {
    const secret = 'bad-secret-value';
    let failingSet = true;
    const credentials = {
      async resolve() {
        return null;
      },
      async set() {
        if (failingSet) throw new Error(`store rejected ${secret}`);
      },
      async unset() {},
    };
    const { routes } = activate({}, { credentials });

    const ftpOrigin = await callRoute(routes, {
      headers: { 'x-fengniao-plugin': '1', origin: 'ftp://localhost:3000' },
    });
    assert.equal(ftpOrigin.status, 403);

    const ctrlKey = await callRoute(routes, { method: 'POST', body: { apiKey: 'abc\ndef' } });
    assert.equal(ctrlKey.status, 400);

    const setErr = await callRoute(routes, { method: 'POST', body: { apiKey: secret } });
    assert.equal(setErr.status, 500);
    assert.equal(setErr.rawBody.includes(secret), false);
    assert.match(setErr.payload.error, /\[REDACTED\]/u);

    // /test with a draft key must NOT populate runtime cache for subsequent search calls.
    let fetchCalls = 0;
    t.mock.method(globalThis, 'fetch', async () => {
      fetchCalls += 1;
      return new Response(
        JSON.stringify({ code: 20000, success: true, msg: '成功', data: { list: [] } }),
        { status: 200 },
      );
    });
    const testKey = 'draft-cache-key-123';
    const testRes = await callRoute(routes, { method: 'POST', subpath: '/test', body: { apiKey: testKey } });
    assert.equal(testRes.payload.ok, true);
    assert.equal(fetchCalls, 1);

    const { tools: toolsWithKey, routes: routesWithKey } = activate({ apiKey: testKey });
    const testRes2 = await callRoute(routesWithKey, { method: 'POST', subpath: '/test', body: {} });
    assert.equal(testRes2.payload.ok, true);
    assert.equal(fetchCalls, 2);

    const searchRes = await toolsWithKey.get('fengniao_search_company').execute({ keyword: '腾讯' }, exec);
    assert.equal(searchRes.cached, false);
    assert.equal(fetchCalls, 3);
  }

  // 5. renderReport sanitizes newlines in section.error inside the Markdown overview table.
  {
    const md = renderReport({
      entid: 'e1',
      companyName: '换行测试',
      preset: 'basic',
      dimensions: ['executed'],
      summary: { total: 1, succeeded: 0, withRecords: 0, empty: 0, failed: 1, skipped: 0, cachedHits: 0 },
      sections: [
        {
          dimension: 'executed',
          label: '被执行人',
          status: 'error',
          state: 'error',
          cached: false,
          truncated: false,
          error: '第一行\n第二行|竖线',
        },
      ],
      truncated: false,
    });
    const row = md.split('\n').find((line) => line.startsWith('| 被执行人（executed）'));
    assert.ok(row);
    assert.match(row, /第一行 第二行\\\|竖线/u);
  }
});
