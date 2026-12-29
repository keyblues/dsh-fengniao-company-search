import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

import { parseDimensionText } from '../src/client/legacy-parser.js';

function depsEqual(a, b) {
  if (a === undefined || b === undefined || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (!Object.is(a[i], b[i])) return false;
  }
  return true;
}

function makeReact() {
  let cells = [];
  let cursor = 0;
  const createElement = (type, props, ...children) => ({
    type,
    props: {
      ...(props ?? {}),
      children: children.length === 0 ? undefined : children.length === 1 ? children[0] : children,
    },
  });
  return {
    begin() {
      cursor = 0;
    },
    reset() {
      cells = [];
      cursor = 0;
    },
    createElement,
    useState(initial) {
      const index = cursor;
      cursor += 1;
      if (cells[index] === undefined) cells[index] = initial;
      return [
        cells[index],
        (next) => {
          cells[index] = typeof next === 'function' ? next(cells[index]) : next;
        },
      ];
    },
    useMemo(factory, deps) {
      const index = cursor;
      cursor += 1;
      const prev = cells[index];
      if (prev === undefined || !depsEqual(prev.deps, deps)) {
        cells[index] = { value: factory(), deps };
      }
      return cells[index].value;
    },
    useCallback(callback, deps) {
      const index = cursor;
      cursor += 1;
      const prev = cells[index];
      if (prev === undefined || !depsEqual(prev.deps, deps)) {
        cells[index] = { value: callback, deps };
      }
      return cells[index].value;
    },
    useRef: (value) => {
      const index = cursor;
      cursor += 1;
      if (cells[index] === undefined) cells[index] = { current: value };
      return cells[index];
    },
    useEffect(callback, deps) {
      const index = cursor;
      cursor += 1;
      const prev = cells[index];
      if (prev === undefined || !depsEqual(prev.deps, deps)) {
        if (typeof prev?.cleanup === 'function') prev.cleanup();
        const cleanup = callback();
        cells[index] = { deps, cleanup };
      }
    },
  };
}

function walk(node, visit) {
  if (node === null || node === undefined || typeof node === 'boolean') return;
  if (Array.isArray(node)) {
    for (const child of node) walk(child, visit);
    return;
  }
  if (typeof node !== 'object') return;
  visit(node);
  if (typeof node.type === 'function') {
    walk(node.type(node.props), visit);
    return;
  }
  walk(node.props?.children, visit);
}

function find(tree, predicate) {
  let hit = null;
  walk(tree, (node) => {
    if (hit === null && predicate(node)) hit = node;
  });
  return hit;
}

function byClass(tree, name) {
  const hits = [];
  walk(tree, (node) => {
    const className = node.props?.className;
    if (typeof className === 'string' && className.split(' ').includes(name)) hits.push(node);
  });
  return hits;
}

function textsOf(node) {
  if (node === null || node === undefined || typeof node === 'boolean') return [];
  if (typeof node === 'string' || typeof node === 'number') return [String(node)];
  if (Array.isArray(node)) return node.flatMap(textsOf);
  if (typeof node === 'object') {
    if (typeof node.type === 'function') return textsOf(node.type(node.props));
    return textsOf(node.props?.children);
  }
  return [];
}

function rowNode(tree) {
  return find(tree, (node) => node.props !== undefined && node.props['data-disclosure-row'] !== undefined);
}

function makeDisclosure() {
  let expanded = false;
  return () => ({ expanded, toggle: () => { expanded = !expanded; } });
}

function mount(react, card, props, withOwner = true) {
  const useDisclosure = makeDisclosure();
  const view = withOwner ? { ...props, useDisclosure } : { ...props };
  react.reset();
  react.begin();
  const collapsed = card(view);
  return {
    collapsed,
    expanded() {
      const head = rowNode(collapsed);
      assert.ok(head, 'card renders a disclosure row');
      assert.equal(typeof head.props.onClick, 'function', 'row is expandable');
      head.props.onClick();
      react.begin();
      return card(view);
    },
  };
}

async function loadClient(lang = 'zh', options = {}) {
  const react = makeReact();
  const registrations = [];
  const dictionaries = [];
  let definition;

  globalThis.window = { __ModuleLoader__: { load: (loaded) => { definition = loaded; } } };
  globalThis.document = {
    documentElement: { lang },
    head: { appendChild: () => {} },
    createElement: () => ({ dataset: {}, remove: () => {} }),
    querySelector: () => null,
  };

  await import(`../client.js?t=${Date.now()}-${Math.random()}`);
  assert.ok(definition, 'client.js calls window.__ModuleLoader__.load');
  assert.equal(definition.id, 'dsh-fengniao-company-search');

  const app = definition.factory((name) => {
    if (name === 'react') return react;
    if (name === '@deepseek-ai/dsh-client-ui-primitives/client') {
      if (options.missingPrimitives === true) throw new Error('module not found');
      return {
        InspectButton:
          options.InspectButton ??
          (({ label, onClick }) => react.createElement('button', { type: 'button', className: 'host-inspect', onClick }, label)),
      };
    }
    throw new Error(`unexpected require: ${name}`);
  });
  assert.deepEqual(app.inject, ['slots', 'locale']);

  app.apply({
    effect: (body) => {
      body();
      return () => {};
    },
    locale: {
      bind: () => (key) => key,
      register: (namespace, dict) => {
        dictionaries.push({ namespace, dict });
        return () => {};
      },
    },
    slots: {
      inject: (_name, callback) => callback(),
      register: (options, component) => {
        registrations.push({ options, component });
        return () => {};
      },
    },
  });

  return { registrations, dictionaries, react };
}

test('client registers config card, dictionaries, and all 3 tool cards', async () => {
  const { registrations, dictionaries } = await loadClient();
  const configs = registrations.filter((r) => r.options.name === 'plugins.bundle.config');
  assert.equal(configs.length, 1);
  assert.equal(configs[0].options.key, 'dsh-fengniao-company-search');

  const toolviews = registrations.filter((r) => r.options.name === 'tool.call.toolview');
  assert.deepEqual(
    toolviews.map((r) => r.options.key),
    ['fengniao_search_company', 'fengniao_company_dimension', 'fengniao_company_report'],
  );
  assert.equal(dictionaries[0].namespace, 'fengniao-company-search');
});

test('search card renders status badge and suppresses raw internal entid clutter', async () => {
  const { registrations, react } = await loadClient();
  const card = registrations.find((r) => r.options.key === 'fengniao_search_company').component;
  const view = mount(react, card, {
    toolName: 'fengniao_search_company',
    phase: 'result',
    t: (k) => k,
    block: {
      kind: 'result',
      isError: false,
      call: { name: 'fengniao_search_company', argsRaw: '{"keyword":"腾讯"}' },
      meta: {
        kind: 'search',
        query: '腾讯',
        count: 1,
        cached: true,
        candidates: [{ name: '腾讯科技（深圳）有限公司', entid: 'entid-1', status: '在营', legalRep: '马化腾' }],
      },
      content: [{ type: 'text', text: '' }],
    },
  });

  const headText = textsOf(view.collapsed).join('|');
  assert.match(headText, /风鸟检索/u);
  assert.match(headText, /匹配 1 家/u);
  assert.match(headText, /缓存/u);

  const expandedText = textsOf(view.expanded()).join('|');
  assert.match(expandedText, /腾讯科技（深圳）有限公司/u);
  assert.match(expandedText, /马化腾/u);
  assert.equal(expandedText.includes('entid-1'), false);
});

test('dimension card shows structured preview without duplicate raw-JSON button', async () => {
  const { registrations, react } = await loadClient();
  const card = registrations.find((r) => r.options.key === 'fengniao_company_dimension').component;
  const t = (k) => k;
  const view = mount(react, card, {
    toolName: 'fengniao_company_dimension',
    phase: 'result',
    t,
    block: {
      kind: 'result',
      isError: false,
      call: { name: 'fengniao_company_dimension', argsRaw: '{"entid":"entid-1","dimension":"shareholders"}' },
      meta: {
        kind: 'dimension',
        dimension: 'shareholders',
        label: '企业股东信息',
        companyName: '示例科技股份有限公司',
        state: 'records',
        recordCount: 1,
        preview: {
          layout: 'list',
          truncated: false,
          items: [{ title: '甲投资有限公司', badge: '60%', badgeTone: 'info', fields: [{ label: '认缴出资', value: '600万元' }] }],
        },
      },
      content: [
        {
          type: 'text',
          text: '风鸟 · 企业股东信息（shareholders）\n```json\n{"apiData":[{"shName":"甲投资有限公司","fundedRatio":"60%"}]}\n```',
        },
      ],
    },
  });

  assert.match(textsOf(view.collapsed).join('|'), /示例科技股份有限公司/u);
  assert.match(textsOf(view.collapsed).join('|'), /1 条记录/u);

  const expanded = view.expanded();
  assert.match(textsOf(expanded).join('|'), /甲投资有限公司/u);
  assert.match(textsOf(expanded).join('|'), /60%/u);
  assert.equal(byClass(expanded, 'fct_pre').length, 0);
  assert.equal(byClass(expanded, 'fct_toggleJson').length, 0);
});

test('spilled dimension shows concise inside-card copy that adapts to Inspect availability', async () => {
  const { registrations, react } = await loadClient();
  const card = registrations.find((r) => r.options.key === 'fengniao_company_dimension').component;
  const block = {
    kind: 'result',
    isError: false,
    call: { name: 'fengniao_company_dimension', argsRaw: '{"entid":"entid-1","dimension":"basic_info"}' },
    meta: {
      kind: 'dimension',
      dimension: 'basic_info',
      label: '企业基本信息',
      companyName: '比亚迪股份有限公司',
      state: 'records',
      recordCount: null,
      preview: {
        layout: 'fields',
        status: '存续',
        statusTone: 'success',
        fields: [{ label: '法定代表人', value: '王传福' }],
      },
    },
    content: [{ type: 'text', text: '(Omitted 90000 bytes. Full formatted result stored at: C:\\temp\\spill.txt)' }],
  };

  const withInspect = mount(react, card, {
    toolName: 'fengniao_company_dimension',
    phase: 'result',
    t: (k) => k,
    inspect: () => {},
    block,
  }).expanded();
  assert.equal(byClass(withInspect, 'fct_note').length, 0, 'no external spill note conflicts with Inspect');
  const withText = textsOf(withInspect).join('|');
  assert.match(withText, /王传福/u);
  assert.match(withText, /仅展示部分摘要，完整结果可点下方「查看」。/u);
  assert.equal(withText.includes('0 条记录'), false);
  assert.equal(byClass(withInspect, 'host-inspect').length, 1);

  const withoutInspect = mount(react, card, {
    toolName: 'fengniao_company_dimension',
    phase: 'result',
    t: (k) => k,
    block,
  }).expanded();
  assert.match(textsOf(withoutInspect).join('|'), /仅展示部分摘要，完整结果已保存到文件。/u);
  assert.equal(byClass(withoutInspect, 'host-inspect').length, 0);
});

test('InspectButton integrates into all 3 cards, preserves disclosure, supports fallback, i18n, keyboard, and per-call callbacks', async () => {
  // 1. Official InspectButton wired in zh & en across search, dimension, report
  for (const [lang, expectedLabel] of [['zh', '查看'], ['en', 'Inspect']]) {
    const { registrations, react } = await loadClient(lang);
    for (const toolName of ['fengniao_search_company', 'fengniao_company_dimension', 'fengniao_company_report']) {
      const card = registrations.find((r) => r.options.key === toolName).component;
      let inspectCount = 0;
      const view = mount(react, card, {
        toolName,
        phase: 'result',
        t: (k) => k,
        inspect: () => { inspectCount += 1; },
        block: {
          kind: 'result',
          isError: false,
          call: { name: toolName, argsRaw: '{}' },
          meta:
            toolName === 'fengniao_search_company'
              ? { kind: 'search', query: '腾讯', count: 0, candidates: [] }
              : toolName === 'fengniao_company_report'
                ? { kind: 'report', entid: 'e1', summary: { total: 1, succeeded: 1, withRecords: 0, empty: 1, failed: 0, skipped: 0 }, sections: [{ dimension: 'executed', label: '被执行人', status: 'ok', state: 'empty', recordCount: 0 }] }
                : { kind: 'dimension', dimension: 'executed', label: '被执行人', state: 'empty', recordCount: 0 },
          content: [{ type: 'text', text: '' }],
        },
      });

      assert.notEqual(view.collapsed.props['data-inspect-scope'], undefined, `${toolName} root carries data-inspect-scope`);
      assert.equal(byClass(view.collapsed, 'host-inspect').length, 0, 'collapsed card renders no inspect button');

      const expanded = view.expanded();
      const btn = byClass(expanded, 'host-inspect')[0];
      assert.ok(btn, `${toolName} renders host InspectButton when expanded`);
      assert.equal(textsOf(btn).join(''), expectedLabel);
      // Button is inside bodyWrap, outside the clickable disclosure row
      assert.equal(byClass(rowNode(expanded), 'host-inspect').length, 0);
      btn.props.onClick();
      assert.equal(inspectCount, 1);
      assert.equal(rowNode(expanded).props['aria-expanded'], true);
    }
  }

  // 2. Two distinct calls to the same tool invoke their own inspect callback
  {
    const { registrations, react } = await loadClient('zh');
    const card = registrations.find((r) => r.options.key === 'fengniao_search_company').component;
    const fired = [];
    const blockA = { kind: 'result', isError: false, call: { name: 'fengniao_search_company', argsRaw: '{"keyword":"甲"}' }, meta: { kind: 'search', query: '甲', count: 0, candidates: [] }, content: [] };
    const blockB = { kind: 'result', isError: false, call: { name: 'fengniao_search_company', argsRaw: '{"keyword":"乙"}' }, meta: { kind: 'search', query: '乙', count: 0, candidates: [] }, content: [] };

    const viewA = mount(react, card, { toolName: 'fengniao_search_company', phase: 'result', t: (k) => k, inspect: () => fired.push('A'), block: blockA }).expanded();
    const viewB = mount(react, card, { toolName: 'fengniao_search_company', phase: 'result', t: (k) => k, inspect: () => fired.push('B'), block: blockB }).expanded();
    byClass(viewA, 'host-inspect')[0].props.onClick();
    byClass(viewB, 'host-inspect')[0].props.onClick();
    assert.deepEqual(fired, ['A', 'B']);
  }

  // 3. Keyboard Enter / Space on row toggles expansion cleanly
  {
    const { registrations, react } = await loadClient('zh');
    const card = registrations.find((r) => r.options.key === 'fengniao_search_company').component;
    let toggled = 0;
    let preventCalled = false;
    react.reset();
    react.begin();
    const tree = card({
      toolName: 'fengniao_search_company',
      phase: 'result',
      t: (k) => k,
      useDisclosure: () => ({ expanded: false, toggle: () => { toggled += 1; } }),
      block: { kind: 'result', isError: false, meta: { kind: 'search', query: '腾讯', count: 0, candidates: [] }, content: [] },
    });
    const head = rowNode(tree);
    head.props.onKeyDown({ key: 'Enter', preventDefault: () => { preventCalled = true; } });
    head.props.onKeyDown({ key: ' ', preventDefault: () => {} });
    assert.equal(toggled, 2);
    assert.equal(preventCalled, true);
  }

  // 4. Older DSH fallback button when primitives module is missing
  {
    const { registrations, react } = await loadClient('zh', { missingPrimitives: true });
    const card = registrations.find((r) => r.options.key === 'fengniao_search_company').component;
    let called = 0;
    const expanded = mount(react, card, {
      toolName: 'fengniao_search_company',
      phase: 'result',
      t: (k) => k,
      inspect: () => { called += 1; },
      block: { kind: 'result', isError: false, meta: { kind: 'search', query: '腾讯', count: 0, candidates: [] }, content: [] },
    }).expanded();
    const fallbackBtn = byClass(expanded, 'fct_inspectFallback')[0];
    assert.ok(fallbackBtn, 'renders fallback Inspect button when official module is absent');
    assert.ok(find(fallbackBtn, (n) => n.type === 'svg' && n.props.width === 12));
    assert.match(textsOf(fallbackBtn).join(''), /查看/u);
    fallbackBtn.props.onClick();
    assert.equal(called, 1);
  }
});

test('report card renders overview, populated sections, grouped empty dimensions, and skipped errors', async () => {
  const { registrations, react } = await loadClient();
  const card = registrations.find((r) => r.options.key === 'fengniao_company_report').component;
  const view = mount(react, card, {
    toolName: 'fengniao_company_report',
    phase: 'result',
    t: (k) => k,
    block: {
      kind: 'result',
      isError: false,
      call: { name: 'fengniao_company_report', argsRaw: '{"entid":"e1","preset":"risk"}' },
      meta: {
        kind: 'report',
        entid: 'e1',
        companyName: '测试风控公司',
        preset: 'risk',
        summary: { total: 4, succeeded: 3, withRecords: 1, empty: 2, failed: 0, skipped: 1, cachedHits: 0 },
        sections: [
          {
            dimension: 'executed',
            label: '被执行人',
            status: 'ok',
            state: 'records',
            recordCount: 1,
            preview: { layout: 'list', items: [{ title: '(2025)粤03执1号', badge: '50万', badgeTone: 'warning' }], truncated: false },
          },
          { dimension: 'dishonest', label: '失信被执行人', status: 'ok', state: 'empty', recordCount: 0 },
          { dimension: 'limit_consumption', label: '限制高消费', status: 'ok', state: 'empty', recordCount: 0 },
          { dimension: 'admin_penalty', label: '行政处罚', status: 'skipped', state: 'skipped', error: '额度已耗尽' },
        ],
      },
      content: [{ type: 'text', text: '' }],
    },
  });

  const headText = textsOf(view.collapsed).join('|');
  assert.match(headText, /风鸟尽调报告/u);
  assert.match(headText, /测试风控公司/u);
  assert.match(headText, /3\/4 个维度/u);

  const expandedText = textsOf(view.expanded()).join('|');
  assert.match(expandedText, /\(2025\)粤03执1号/u);
  assert.match(expandedText, /无记录维度/u);
  assert.match(expandedText, /失信被执行人 · 限制高消费/u);
  assert.match(expandedText, /额度已耗尽/u);
});

test('running, stopped, failed, legacy, and owner-less fallback states work accurately', async () => {
  const { registrations, react } = await loadClient();
  const card = registrations.find((r) => r.options.key === 'fengniao_company_dimension').component;
  const t = (k) => k;

  const preparing = mount(react, card, {
    toolName: 'fengniao_company_report',
    phase: 'preparing',
    t,
    block: { phase: 'preparing', argsRaw: '{"entid":"e1","preset":"full"}' },
  });
  assert.equal(preparing.collapsed.props['data-state'], 'preparing');
  assert.equal(rowNode(preparing.collapsed).props.onClick, undefined);

  const interrupted = mount(react, card, {
    toolName: 'fengniao_company_dimension',
    phase: 'result',
    t,
    block: {
      kind: 'result',
      isError: true,
      error: { code: 'interrupted' },
      call: { name: 'fengniao_company_dimension', argsRaw: '{"entid":"e1","dimension":"shareholders"}' },
    },
  });
  assert.equal(interrupted.collapsed.props['data-state'], 'stopped');

  const failed = mount(react, card, {
    toolName: 'fengniao_company_dimension',
    phase: 'result',
    t,
    block: { kind: 'result', isError: true, content: [{ type: 'text', text: 'Error: API Key 无效' }] },
  });
  assert.equal(failed.collapsed.props['data-state'], 'error');

  // Legacy meta-less v1/v2 search without owner useDisclosure.
  const legacy = mount(
    react,
    card,
    {
      toolName: 'fengniao_search_company',
      phase: 'result',
      t,
      block: {
        kind: 'result',
        isError: false,
        content: [{ type: 'text', text: '“腾讯”匹配到 1 家企业：\n1. 腾讯科技（深圳）有限公司 · 在营 · entid: e1' }],
      },
    },
    false,
  );
  assert.match(textsOf(legacy.collapsed).join('|'), /匹配 1 家/u);
  assert.match(textsOf(legacy.expanded()).join('|'), /腾讯科技（深圳）有限公司/u);
});

test('config card supports retry on load failure, draft key testing, persistent save notice, eye toggle, and two-step clear', async () => {
  const { registrations, react } = await loadClient();
  const card = registrations.find((r) => r.options.name === 'plugins.bundle.config').component;
  const originalFetch = globalThis.fetch;

  let failLoad = true;
  let storedStatus = {
    ok: true,
    configured: true,
    source: 'config',
    hint: '••••9999',
    hasStoredCredential: true,
    baseUrl: 'https://m.riskbird.com/prod-qbb-api',
    credentialRef: 'FENGNIAO_API_KEY',
  };
  const calls = [];

  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), init });
    if (String(url).endsWith('/settings') && (!init?.method || init.method === 'GET')) {
      if (failLoad) throw new Error('network error');
      return { ok: true, status: 200, json: async () => storedStatus };
    }
    if (String(url).endsWith('/test')) {
      const body = JSON.parse(init.body);
      return {
        ok: true,
        status: 200,
        json: async () => ({
          ok: true,
          httpStatus: 200,
          latencyMs: 15,
          source: body.apiKey ? 'input' : 'config',
        }),
      };
    }
    if (String(url).endsWith('/settings') && init.method === 'POST') {
      const body = JSON.parse(init.body);
      storedStatus = body.clear
        ? { ...storedStatus, configured: false, source: 'none', hint: '', hasStoredCredential: false }
        : { ...storedStatus, configured: true, source: 'credential', hint: '••••abcd', hasStoredCredential: true };
      return { ok: true, status: 200, json: async () => ({ ...storedStatus, saved: true }) };
    }
    throw new Error(`unexpected ${url}`);
  };

  try {
    react.reset();
    react.begin();
    card({ t: (k) => k });
    await new Promise((r) => setImmediate(r));

    react.begin();
    const errored = card({ t: (k) => k });
    assert.match(textsOf(errored).join('|'), /配置接口暂不可达/u);
    const retryBtn = find(errored, (n) => n.type === 'button' && n.props.children === '重试');
    assert.ok(retryBtn);

    // Retry succeeds and shows config override banner.
    failLoad = false;
    retryBtn.props.onClick();
    await new Promise((r) => setImmediate(r));
    react.begin();
    const ready = card({ t: (k) => k });
    assert.match(textsOf(ready).join('|'), /config\.apiKey/u);

    // Eye button toggles draft password visibility.
    const input = find(ready, (n) => n.type === 'input');
    assert.equal(input.props.type, 'password');
    const eyeBtn = byClass(ready, 'fcs_eyeBtn')[0];
    eyeBtn.props.onClick();
    react.begin();
    const revealed = card({ t: (k) => k });
    assert.equal(find(revealed, (n) => n.type === 'input').props.type, 'text');

    // Type draft key and test BEFORE saving.
    find(revealed, (n) => n.type === 'input').props.onChange({ target: { value: 'draft-key-123456' } });
    react.begin();
    const withDraft = card({ t: (k) => k });
    const testBtn = find(withDraft, (n) => n.type === 'button' && n.props.children === '测试连接');
    testBtn.props.onClick();
    await new Promise((r) => setImmediate(r));
    const testCall = calls.find((c) => c.url.endsWith('/test'));
    assert.equal(calls[0].init.credentials, 'same-origin');
    assert.equal(testCall.init.credentials, 'same-origin');
    assert.deepEqual(JSON.parse(testCall.init.body), { apiKey: 'draft-key-123456' });

    // Save draft and verify notice persists even if a new `t` function reference is passed.
    react.begin();
    const afterTest = card({ t: (k) => k });
    const saveBtn = find(afterTest, (n) => n.type === 'button' && n.props.children === '保存');
    saveBtn.props.onClick();
    await new Promise((r) => setImmediate(r));
    react.begin();
    const afterSave = card({ t: (k) => k });
    assert.match(textsOf(byClass(afterSave, 'fcs_notice')).join('|'), /API Key 已保存/u);

    // Inline two-step clear (no window.confirm).
    const clearBtn = find(afterSave, (n) => n.type === 'button' && n.props.children === '清除 Key');
    clearBtn.props.onClick();
    react.begin();
    const confirming = card({ t: (k) => k });
    const confirmClearBtn = find(confirming, (n) => n.type === 'button' && n.props.children === '确认清除');
    assert.ok(confirmClearBtn);
    confirmClearBtn.props.onClick();
    await new Promise((r) => setImmediate(r));
    react.begin();
    const cleared = card({ t: (k) => k });
    assert.match(textsOf(byClass(cleared, 'fcs_notice')).join('|'), /API Key 已清除/u);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('stylesheet in client.js uses only verified host theme tokens and no color literals', async () => {
  const bundle = await readFile(new URL('../client.js', import.meta.url), 'utf8');
  const start = bundle.indexOf('const CSS = `');
  const end = bundle.indexOf('`;', start);
  assert.ok(start !== -1 && end !== -1);
  const css = bundle.slice(start, end);
  assert.equal(/:\s*#(?:[0-9a-f]{3,8})\b/iu.test(css), false, 'no literal hex colors');
  assert.equal(/(?:^|[-\w])(?:rgba?|hsla?)\(/iu.test(css), false, 'no literal rgb/hsl colors');

  const defined = new Set([
    '--ds-font-family-code',
    '--dsh-content-font-delta',
    '--dsh-content-font-size-secondary',
    '--dsw-alias-bg-base',
    '--dsw-alias-border-l1',
    '--dsw-alias-border-l2',
    '--dsw-alias-brand-primary',
    '--dsw-alias-interactive-bg-hover',
    '--dsw-alias-label-caption',
    '--dsw-alias-label-primary',
    '--dsw-alias-label-secondary',
    '--dsw-alias-label-shimmer',
    '--dsw-alias-label-tertiary',
    '--dsw-alias-markdown-code-block',
    '--dsw-alias-state-business-primary',
    '--dsw-alias-state-error-primary',
    '--dsw-alias-state-success-primary',
    '--dsw-alias-state-warn-label',
    '--dsw-alias-state-warn-primary',
    '--dsw-focus-ring-color',
    '--dsw-focus-ring-width',
    '--dsw-font-markdown-code-block-small',
    '--dsw-font-xs-13',
    '--dsw-radius-lg',
    '--dsw-radius-sm',
  ]);

  const tokens = [...new Set([...css.matchAll(/var\((--[a-z0-9-]+)/gu)].map((match) => match[1]))];
  assert.ok(tokens.length > 15);
  for (const token of tokens) {
    assert.equal(defined.has(token), true, `theme defines ${token}`);
  }
});

test('client honors live props.t, shows report status/message/entid, handles CRLF legacy text, and guards settings-card races and label wrapping', async () => {
  // 1. Live English translator overrides document lang=zh for known dimensions.
  {
    const { registrations, react } = await loadClient('zh');
    const card = registrations.find((r) => r.options.key === 'fengniao_company_dimension').component;
    const enT = (k) => (k === 'dim.shareholders' ? 'Shareholders Live' : k);
    const view = mount(react, card, {
      toolName: 'fengniao_company_dimension',
      phase: 'result',
      t: enT,
      block: {
        kind: 'result',
        isError: false,
        call: { name: 'fengniao_company_dimension', argsRaw: '{"entid":"e1","dimension":"shareholders"}' },
        meta: {
          kind: 'dimension',
          dimension: 'shareholders',
          label: '企业股东信息',
          state: 'empty',
          recordCount: 0,
        },
        content: [],
      },
    });
    assert.match(textsOf(view.collapsed).join('|'), /Shareholders Live/u);
  }

  // 2. Report card shows basic_info preview.status badge, section.message, and monospace entid when companyName is absent.
  {
    const { registrations, react } = await loadClient('zh');
    const card = registrations.find((r) => r.options.key === 'fengniao_company_report').component;
    const expanded = mount(react, card, {
      toolName: 'fengniao_company_report',
      phase: 'result',
      t: (k) => k,
      block: {
        kind: 'result',
        isError: false,
        call: { name: 'fengniao_company_report', argsRaw: '{"entid":"entid-mono-99"}' },
        meta: {
          kind: 'report',
          entid: 'entid-mono-99',
          preset: 'basic',
          summary: { total: 1, succeeded: 1, withRecords: 1, empty: 0, failed: 0, skipped: 0, cachedHits: 0 },
          sections: [
            {
              dimension: 'basic_info',
              label: '企业基本信息',
              status: 'ok',
              state: 'records',
              message: '含历史曾用名说明',
              preview: {
                layout: 'fields',
                status: '存续',
                statusTone: 'success',
                fields: [{ label: '法定代表人', value: '马化腾' }],
              },
            },
          ],
        },
        content: [],
      },
    }).expanded();
    assert.match(textsOf(byClass(expanded, 'fct_mono')).join('|'), /entid-mono-99/u);
    assert.match(textsOf(byClass(expanded, 'fct_detailsBadge')).join('|'), /存续/u);
    assert.match(textsOf(byClass(expanded, 'fct_detailsDescription')).join('|'), /含历史曾用名说明/u);
  }

  // 3. legacy-parser handles CRLF and does not misclassify JSON containing "未查询到相关记录" as empty.
  {
    const parsed = parseDimensionText(
      '风鸟 · 企业基本信息（basic_info）\r\n接口提示：备注信息\r\n```json\r\n{"apiData":{"note":"未查询到相关记录"}}\r\n```',
    );
    assert.equal(parsed.state, 'records');
    assert.equal(parsed.message, '备注信息');
    assert.equal(parsed.data.apiData.note, '未查询到相关记录');
  }

  // 4. settings-card ignores a stale failed load() after a newer retry() succeeds, and <label> does not wrap eye button.
  {
    const { registrations, react } = await loadClient('zh');
    const card = registrations.find((r) => r.options.name === 'plugins.bundle.config').component;
    const originalFetch = globalThis.fetch;
    let rejectFirst;
    let callCount = 0;

    globalThis.fetch = async () => {
      callCount += 1;
      if (callCount === 1) {
        return new Promise((_resolve, reject) => {
          rejectFirst = reject;
        });
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          ok: true,
          configured: false,
          source: 'none',
          hint: '',
          hasStoredCredential: false,
          baseUrl: 'https://m.riskbird.com/prod-qbb-api',
          credentialRef: 'FENGNIAO_API_KEY',
        }),
      };
    };

    try {
      react.reset();
      react.begin();
      const firstTree = card({ t: (k) => k });
      const labelNode = find(firstTree, (n) => n.type === 'label');
      const inputNode = find(firstTree, (n) => n.type === 'input');
      assert.ok(labelNode && inputNode);
      assert.equal(labelNode.props.htmlFor, inputNode.props.id);
      assert.equal(byClass(labelNode, 'fcs_eyeBtn').length, 0);

      // Initial load rejects -> shows error phase and retry button.
      rejectFirst(new Error('first failed'));
      await new Promise((r) => setImmediate(r));
      react.begin();
      const afterFirstFail = card({ t: (k) => k });
      const retryBtn = find(afterFirstFail, (n) => n.type === 'button' && n.props.children === '重试');
      assert.ok(retryBtn);

      let rejectSecond;
      globalThis.fetch = async () => {
        callCount += 1;
        if (callCount === 2) {
          return new Promise((_resolve, reject) => {
            rejectSecond = reject;
          });
        }
        return {
          ok: true,
          status: 200,
          json: async () => ({
            ok: true,
            configured: true,
            source: 'credential',
            hint: '••••1234',
            hasStoredCredential: true,
            baseUrl: 'https://m.riskbird.com/prod-qbb-api',
            credentialRef: 'FENGNIAO_API_KEY',
          }),
        };
      };

      // Trigger load #2 (stays pending) and then load #3 (resolves immediately).
      retryBtn.props.onClick();
      retryBtn.props.onClick();
      await new Promise((r) => setImmediate(r));
      react.begin();
      const readyAfterThird = card({ t: (k) => k });
      assert.match(textsOf(readyAfterThird).join('|'), /••••1234/u);

      // Rejecting stale load #2 must not revert phase back to error.
      rejectSecond(new Error('stale failure'));
      await new Promise((r) => setImmediate(r));
      react.begin();
      const stillReady = card({ t: (k) => k });
      assert.match(textsOf(stillReady).join('|'), /••••1234/u);
      assert.equal(textsOf(stillReady).join('|').includes('配置接口暂不可达'), false);
    } finally {
      globalThis.fetch = originalFetch;
    }
  }
});
