import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  countRecords,
  dimensionState,
  extractApiCode,
  isApiFailure,
  normalizeCandidate,
  payloadCompanyName,
  pickField,
  statusTone,
  toFiniteNumber,
} from '../src/shared/company.js';
import {
  DIMENSIONS,
  DIMENSION_KEYS,
  REPORT_PRESETS,
  REPORT_PRESET_KEYS,
  dimensionLabel,
  dimensionShort,
  presetLabel,
  resolveReportDimensions,
} from '../src/shared/dimensions.js';
import { buildDimensionPreview } from '../src/shared/preview.js';

test('dimension catalog declares all 11 dimensions with bilingual metadata', () => {
  assert.equal(DIMENSION_KEYS.length, 11);
  for (const key of DIMENSION_KEYS) {
    const spec = DIMENSIONS[key];
    assert.equal(typeof spec.version, 'string');
    assert.equal(typeof spec.label.zh, 'string');
    assert.equal(typeof spec.label.en, 'string');
    assert.equal(typeof spec.short.zh, 'string');
    assert.equal(typeof spec.short.en, 'string');
    assert.equal(typeof spec.hint, 'string');
  }
  assert.equal(dimensionLabel('shareholders', 'en'), 'Shareholders');
  assert.equal(dimensionLabel('shareholders', 'zh'), '企业股东信息');
  assert.equal(dimensionLabel('unknown_key', 'zh'), 'unknown_key');
});

test('resolveReportDimensions handles presets, combinations, deduplication, and validation', () => {
  assert.deepEqual(resolveReportDimensions(), [...REPORT_PRESETS.basic]);
  assert.deepEqual(resolveReportDimensions('risk'), [...REPORT_PRESETS.risk]);
  assert.deepEqual(resolveReportDimensions('full'), [...DIMENSION_KEYS]);
  assert.deepEqual(
    resolveReportDimensions('basic', ['executives', 'executed', 'basic_info']),
    ['basic_info', 'shareholders', 'executives', 'executed'],
  );
  for (const preset of REPORT_PRESET_KEYS) {
    assert.ok(resolveReportDimensions(preset).length >= 3);
  }
  assert.throws(() => resolveReportDimensions('bogus'), /不支持的 preset/u);
  assert.throws(() => resolveReportDimensions(undefined, ['bad_dim']), /不支持的 dimension/u);
  assert.throws(() => resolveReportDimensions(undefined, []), /请至少指定一个有效维度/u);
});

test('toFiniteNumber rejects null, booleans, arrays, and blank strings', () => {
  assert.equal(toFiniteNumber(null), null);
  assert.equal(toFiniteNumber(undefined), null);
  assert.equal(toFiniteNumber(false), null);
  assert.equal(toFiniteNumber(true), null);
  assert.equal(toFiniteNumber(''), null);
  assert.equal(toFiniteNumber('   '), null);
  assert.equal(toFiniteNumber([]), null);
  assert.equal(toFiniteNumber({}), null);
  assert.equal(toFiniteNumber(NaN), null);
  assert.equal(toFiniteNumber(0), 0);
  assert.equal(toFiniteNumber(' 20000 '), 20000);
});

test('isApiFailure and extractApiCode handle null and bare error codes accurately', () => {
  assert.equal(extractApiCode({ code: null }), null);
  assert.equal(extractApiCode({ code: '20000' }), 20000);
  assert.equal(isApiFailure({ code: 20000, success: true }), false);
  assert.equal(isApiFailure({ code: 9999 }), true);
  assert.equal(isApiFailure({ code: '8888' }), true);
  assert.equal(isApiFailure({ code: 20000, success: false }), true);
});

test('dimensionState and countRecords handle profiles, lists, totals, and null fields', () => {
  assert.equal(dimensionState(null), 'empty');
  assert.equal(countRecords(null), 0);
  assert.equal(dimensionState([]), 'empty');
  assert.equal(countRecords([]), 0);
  assert.equal(dimensionState({ apiData: [] }), 'empty');
  assert.equal(countRecords({ apiData: [] }), 0);
  assert.equal(dimensionState({ apiData: {} }), 'empty');
  assert.equal(countRecords({ apiData: {} }), 0);

  // Single-record profile with `totalCount: 0` must be 'records' and have null count.
  const profile = { totalCount: 0, apiData: { entName: '腾讯科技（深圳）有限公司' } };
  assert.equal(dimensionState(profile), 'records');
  assert.equal(countRecords(profile), null);

  assert.equal(dimensionState({ totalCount: null, foo: 1 }), 'unknown');
  assert.equal(countRecords({ totalCount: null, foo: 1 }), null);
  assert.equal(dimensionState('scalar'), 'unknown');

  assert.equal(countRecords({ totalCount: 42, apiData: [1, 2] }), 42);
  assert.equal(countRecords({ data: { list: [1] } }), 1);
});

test('payloadCompanyName inspects subject objects only and never list rows', () => {
  assert.equal(payloadCompanyName({ apiData: { entName: ' 比亚迪股份有限公司 ' } }), '比亚迪股份有限公司');
  assert.equal(payloadCompanyName({ apiData: [{ entName: '某股东有限公司' }] }), '');
  assert.equal(payloadCompanyName([{ entName: '某股东有限公司' }]), '');
});

test('normalizeCandidate and statusTone extract fields case-insensitively', () => {
  const candidate = normalizeCandidate({
    ent_name: '测试科技有限公司',
    ent_id: 'e-123',
    reg_status: '存续（在营、开业、在册）',
    frName: '张三',
    esDate: '2020-01-01',
    creditCode: '91440300000000000X',
  });
  assert.equal(candidate.name, '测试科技有限公司');
  assert.equal(candidate.entid, 'e-123');
  assert.equal(candidate.legalRep, '张三');
  assert.equal(statusTone(candidate.status), 'success');
  assert.equal(statusTone('已注销'), 'error');
  assert.equal(statusTone('经营异常'), 'warning');
});

test('buildDimensionPreview builds bounded structured previews for all 11 dimensions', () => {
  const basic = buildDimensionPreview('basic_info', {
    apiData: {
      entName: '示例有限公司',
      entStatus: '在营',
      frName: '李四',
      regCapital: '1000万元',
      creditCode: '91110000000000000A',
    },
  });
  assert.equal(basic.layout, 'fields');
  assert.equal(basic.status, '在营');
  assert.equal(basic.statusTone, 'success');
  assert.ok(basic.fields.some((f) => f.label === '法定代表人' && f.value === '李四'));

  const fixtures = {
    shareholders: [{ shName: '腾讯控股', fundedRatio: '50', subConAm: '500万', shType: '企业法人' }],
    executives: [{ name: '王五', position: '董事长', ratio: '10%' }],
    investments: [{ entName: '子公司A', entStatus: '存续', fundedRatio: '100%', regCap: '200万' }],
    changes: [{ altItem: '注册资本变更', altDate: '2025-01-10', altBe: '100万', altAf: '500万' }],
    executed: [{ caseCode: '(2025)粤03执1号', execCourt: '深圳中院', execMoney: '100000', caseCreateTime: '2025-02-01' }],
    dishonest: [{ caseCode: '(2025)京01执2号', courtName: '北京一中院', disruptTypeName: '有履行能力而拒不履行' }],
    limit_consumption: [{ caseCode: '(2025)沪01执3号', xname: '赵六', courtName: '上海一中院', publishDate: '2025-03-01' }],
    abnormal_operation: [{ speCause: '未按规定公示年度报告', abntime: '2024-07-01', decOrg: '市场监管局' }],
    serious_illegal: [{ serILLRea: '严重违法失信', abntime: '2024-08-01', decOrg: '市场监管局' }],
    admin_penalty: [{ penDecNo: '京市监罚字〔2025〕1号', illegActType: '虚假宣传', penContent: '罚款5万元', penAuth: '市监局' }],
  };

  for (const [dim, rows] of Object.entries(fixtures)) {
    const preview = buildDimensionPreview(dim, { apiData: rows });
    assert.equal(preview.layout, 'list', `${dim} produces list layout`);
    assert.equal(preview.items.length, 1);
    assert.ok(preview.items[0].title.length > 0);
  }

  // Generic fallback for unknown schemas + maxItems bounding.
  const many = Array.from({ length: 12 }, (_, i) => ({ customTitle: `条目-${i}`, detail: 'x'.repeat(300) }));
  const bounded = buildDimensionPreview('shareholders', { apiData: many }, { maxItems: 3 });
  assert.equal(bounded.items.length, 3);
  assert.equal(bounded.truncated, true);
  assert.ok(bounded.items[0].fields[0].value.length <= 161);
});

test('null envelopes, floats, shadowed aliases, status polarity, prototype keys, and single-item basic_info', () => {
  const nullCases = [
    [{ apiData: null }, 'empty', 0],
    [{ totalCount: 0, apiData: null }, 'empty', 0],
    [{ totalCount: 5, apiData: null }, 'records', 5],
    [{ data: { apiData: null } }, 'empty', 0],
    [{ apiData: { list: null, totalCount: 0 } }, 'empty', 0],
    [{ apiData: { entName: '腾讯', items: null } }, 'records', null],
  ];
  for (const [payload, expectedState, expectedCount] of nullCases) {
    assert.equal(dimensionState(payload), expectedState);
    assert.equal(countRecords(payload), expectedCount);
  }

  assert.equal(extractApiCode({ code: 1.5 }), null);
  assert.equal(countRecords({ totalCount: 1.5 }), null);

  assert.equal(pickField({ ENT_NAME: '', ENTNAME: '腾讯' }, ['entName']), '腾讯');

  assert.equal(statusTone('非正常'), 'warning');
  assert.equal(statusTone('异常（存续）'), 'warning');

  assert.equal(dimensionLabel('toString', 'zh'), 'toString');
  assert.equal(dimensionShort('constructor', 'en'), 'constructor');
  assert.equal(presetLabel('toString', 'zh'), 'toString');
  assert.equal(buildDimensionPreview('toString', { apiData: [{ name: '甲' }] }).items[0].title, '甲');

  const singleArrayBasic = buildDimensionPreview('basic_info', {
    totalCount: 1,
    apiData: [{ entName: '示例', frName: '张三' }],
  });
  assert.equal(singleArrayBasic.layout, 'fields');
  assert.ok(singleArrayBasic.fields.some((f) => f.label === '企业名称' && f.value === '示例'));
  assert.ok(singleArrayBasic.fields.some((f) => f.label === '法定代表人' && f.value === '张三'));

  assert.equal(buildDimensionPreview('basic_info', { totalCount: 0, apiData: null }), null);
});
