/**
 * Structured preview extractors for all 11 Fengniao dimensions.
 * Produces bounded, UI-ready cards with graceful generic fallbacks so users
 * see structured facts instead of raw JSON walls.
 */

import {
  clipText,
  extractList,
  extractObject,
  isPlainObject,
  pickField,
  statusTone,
} from './company.js';
import { PREVIEW_MAX_ITEMS } from './constants.js';

const MAX_TITLE_CHARS = 120;
const MAX_SUBTITLE_CHARS = 160;
const MAX_VALUE_CHARS = 160;
const MAX_BADGE_CHARS = 40;
const MAX_PROFILE_FIELDS = 10;
const MAX_ITEM_FIELDS = 4;

/** Format a ratio/percentage cleanly without duplicating `%`. */
function formatRatio(value) {
  if (value === undefined || value === '') return undefined;
  if (value.includes('%')) return value;
  const n = Number(value);
  if (Number.isFinite(n)) return `${value}%`;
  return value;
}

/** Append a labeled field when `value` is non-empty, bounded in length. */
function pushField(target, label, value) {
  if (value === undefined || value === null) return;
  const text = String(value).trim();
  if (text === '') return;
  target.push({ label, value: clipText(text, MAX_VALUE_CHARS) });
}

/** Fallback: extract up to `limit` printable scalar fields from an unknown object. */
function genericObjectFields(obj, limit) {
  if (!isPlainObject(obj)) return [];
  const fields = [];
  for (const [key, value] of Object.entries(obj)) {
    if (fields.length >= limit) break;
    if (value === null || value === undefined) continue;
    if (typeof value === 'object') continue;
    const str = String(value).trim();
    if (str === '') continue;
    fields.push({ label: clipText(key, 32), value: clipText(str, MAX_VALUE_CHARS) });
  }
  return fields;
}

const PROFILE_SPECS = [
  ['企业名称', ['entName', 'entname', 'companyName', 'company_name', 'ent_name', 'name']],
  ['统一社会信用代码', ['creditCode', 'creditcode', 'uniscid', 'socialCreditCode', 'regNo']],
  ['法定代表人', ['frName', 'frname', 'legalPerson', 'legalRep', 'operName', 'faren']],
  ['注册资本', ['regCap', 'regcap', 'regCapital', 'regCapi', 'recCap']],
  ['成立日期', ['esDate', 'esdate', 'establishDate', 'estiblishTime', 'openTime', 'regDate']],
  ['企业类型', ['entType', 'enttype', 'companyOrgType', 'econKind', 'type']],
  ['所属行业', ['industry', 'industryPhyName', 'industryName', 'nicName']],
  ['登记机关', ['regOrg', 'regorg', 'belongOrg']],
  ['注册地址', ['dom', 'address', 'regLocation', 'regAddress', 'opLocation']],
  ['经营范围', ['opScope', 'opscope', 'businessScope', 'scope']],
];

function buildBasicInfoPreview(data) {
  const obj = extractObject(data);
  if (obj === null) return null;

  const status = pickField(obj, [
    'entStatus',
    'entstatus',
    'regStatus',
    'regStatusName',
    'status',
    'operStatus',
  ]);
  const fields = [];
  for (const [label, aliases] of PROFILE_SPECS) {
    if (fields.length >= MAX_PROFILE_FIELDS) break;
    pushField(fields, label, pickField(obj, aliases));
  }
  if (fields.length === 0) {
    fields.push(...genericObjectFields(obj, MAX_PROFILE_FIELDS));
  }
  if (fields.length === 0 && status === undefined) return null;

  const tone = statusTone(status);
  return {
    layout: 'fields',
    ...(status !== undefined ? { status: clipText(status, MAX_BADGE_CHARS) } : {}),
    ...(tone !== undefined ? { statusTone: tone } : {}),
    fields,
  };
}

function buildGenericItem(row) {
  if (!isPlainObject(row)) {
    const scalar = clipText(row, MAX_TITLE_CHARS);
    return scalar === '' ? null : { title: scalar };
  }
  const fields = genericObjectFields(row, MAX_ITEM_FIELDS + 1);
  if (fields.length === 0) return null;
  const [first, ...rest] = fields;
  return {
    title: clipText(first.value, MAX_TITLE_CHARS),
    ...(rest.length > 0 ? { fields: rest } : {}),
  };
}

const ITEM_EXTRACTORS = {
  shareholders(row) {
    const title = pickField(row, ['shName', 'shareholderName', 'stockName', 'inv', 'invName', 'name', 'entName']);
    const ratio = formatRatio(
      pickField(row, ['fundedRatio', 'subConRatio', 'conProp', 'ratio', 'stockPercent', 'holdRatio', 'invRatio']),
    );
    const subConAm = pickField(row, ['subConAm', 'shouldCapi', 'conAm', 'subConAmount', 'amount']);
    const acConAm = pickField(row, ['acConAm', 'realCapi', 'actConAm']);
    const conDate = pickField(row, ['conDate', 'subConDate', 'shouldCapiTime', 'fundedDate']);
    const conForm = pickField(row, ['conForm', 'subConForm', 'investType']);
    const shType = pickField(row, ['shType', 'invType', 'stockType', 'type']);

    if (title === undefined) return null;
    const fields = [];
    pushField(fields, '认缴出资', subConAm);
    pushField(fields, '实缴出资', acConAm);
    pushField(fields, '认缴日期', conDate);
    pushField(fields, '出资方式', conForm);
    return {
      title,
      ...(shType !== undefined ? { subtitle: shType } : {}),
      ...(ratio !== undefined ? { badge: ratio, badgeTone: 'info' } : {}),
      fields,
    };
  },

  executives(row) {
    const title = pickField(row, ['name', 'perName', 'personName', 'managerName', 'empName']);
    const position = pickField(row, ['position', 'job', 'duty', 'post', 'title', 'typeJoin']);
    const ratio = formatRatio(pickField(row, ['ratio', 'holdRatio', 'stockPercent']));
    const remark = pickField(row, ['remark', 'isLegalRep']);

    if (title === undefined && position === undefined) return null;
    const fields = [];
    pushField(fields, '持股比例', ratio);
    pushField(fields, '备注', remark);
    return {
      title: title ?? position,
      ...(position !== undefined && title !== undefined ? { badge: position, badgeTone: 'info' } : {}),
      fields,
    };
  },

  investments(row) {
    const title = pickField(row, ['entName', 'entname', 'investCompanyName', 'companyName', 'name', 'subEntName']);
    const status = pickField(row, ['entStatus', 'regStatus', 'status']);
    const ratio = formatRatio(pickField(row, ['fundedRatio', 'ratio', 'stockPercent', 'conProp']));
    const regCap = pickField(row, ['regCap', 'regCapital', 'regCapi']);
    const frName = pickField(row, ['frName', 'legalPerson', 'legalRep', 'operName']);
    const esDate = pickField(row, ['esDate', 'establishDate', 'openTime']);

    if (title === undefined) return null;
    const fields = [];
    pushField(fields, '持股比例', ratio);
    pushField(fields, '注册资本', regCap);
    pushField(fields, '法定代表人', frName);
    pushField(fields, '成立日期', esDate);
    const tone = statusTone(status);
    return {
      title,
      ...(status !== undefined ? { badge: status, ...(tone ? { badgeTone: tone } : {}) } : {}),
      fields,
    };
  },

  changes(row) {
    const title = pickField(row, ['altItem', 'changeItem', 'project', 'item', 'title']);
    const date = pickField(row, ['altDate', 'changeDate', 'date', 'altTime']);
    const before = pickField(row, ['altBe', 'beforeContent', 'before', 'contentBefore']);
    const after = pickField(row, ['altAf', 'afterContent', 'after', 'contentAfter']);

    if (title === undefined && before === undefined && after === undefined) return null;
    const fields = [];
    pushField(fields, '变更前', before);
    pushField(fields, '变更后', after);
    return {
      title: title ?? '工商变更',
      ...(date !== undefined ? { badge: date } : {}),
      fields,
    };
  },

  executed(row) {
    const caseNo = pickField(row, ['caseCode', 'caseNo', 'ah', 'title', 'name']);
    const court = pickField(row, ['execCourt', 'court', 'courtName']);
    const money = pickField(row, ['execMoney', 'execSubject', 'amount', 'biaodi']);
    const filingDate = pickField(row, ['caseCreateTime', 'filingDate', 'regDate', 'lianDate']);

    if (caseNo === undefined && court === undefined && money === undefined) return null;
    const fields = [];
    pushField(fields, '执行标的', money);
    pushField(fields, '执行法院', court);
    pushField(fields, '立案日期', filingDate);
    return {
      title: caseNo ?? court ?? '被执行案件',
      ...(money !== undefined ? { badge: money, badgeTone: 'warning' } : {}),
      ...(court !== undefined && caseNo !== undefined ? { subtitle: court } : {}),
      fields,
    };
  },

  dishonest(row) {
    const caseNo = pickField(row, ['caseCode', 'caseNo', 'ah', 'gistId', 'title']);
    const court = pickField(row, ['courtName', 'execCourt', 'court']);
    const pubDate = pickField(row, ['publishDate', 'pubDate', 'regDate']);
    const situation = pickField(row, ['disruptTypeName', 'disruptType', 'situation', 'reason']);
    const gist = pickField(row, ['gistId', 'gistUnit']);
    const perf = pickField(row, ['performance', 'performStatus']);

    if (caseNo === undefined && situation === undefined && court === undefined) return null;
    const fields = [];
    pushField(fields, '失信情形', situation);
    pushField(fields, '发布日期', pubDate);
    pushField(fields, '执行依据', gist);
    return {
      title: caseNo ?? situation ?? '失信记录',
      badge: perf ?? '失信',
      badgeTone: 'error',
      ...(court !== undefined ? { subtitle: court } : {}),
      fields,
    };
  },

  limit_consumption(row) {
    const caseNo = pickField(row, ['caseCode', 'caseNo', 'ah', 'title']);
    const person = pickField(row, ['xname', 'personName', 'limitObject', 'name']);
    const court = pickField(row, ['courtName', 'execCourt', 'court']);
    const pubDate = pickField(row, ['publishDate', 'pubDate', 'lianDate', 'filingDate']);
    const content = pickField(row, ['content', 'limitContent', 'reason']);

    if (caseNo === undefined && person === undefined && content === undefined) return null;
    const fields = [];
    pushField(fields, '限制对象', person);
    pushField(fields, '发布日期', pubDate);
    pushField(fields, '限制内容', content);
    return {
      title: caseNo ?? person ?? '限高令',
      badge: person ?? '限高',
      badgeTone: 'error',
      ...(court !== undefined ? { subtitle: court } : {}),
      fields,
    };
  },

  abnormal_operation(row) {
    const reason = pickField(row, ['speCause', 'putReason', 'inReason', 'reason', 'cause']);
    const date = pickField(row, ['abntime', 'putDate', 'inDate', 'date']);
    const org = pickField(row, ['decOrg', 'inOrg', 'org', 'authority']);
    const outReason = pickField(row, ['remExcpRes', 'outReason']);
    const outDate = pickField(row, ['remDate', 'outDate']);

    if (reason === undefined && org === undefined) return null;
    const fields = [];
    pushField(fields, '列入日期', date);
    pushField(fields, '决定机关', org);
    pushField(fields, '移出原因', outReason);
    pushField(fields, '移出日期', outDate);
    return {
      title: reason ?? '经营异常',
      ...(date !== undefined ? { badge: date, badgeTone: 'warning' } : {}),
      ...(org !== undefined && reason !== undefined ? { subtitle: org } : {}),
      fields,
    };
  },

  serious_illegal(row) {
    const reason = pickField(row, ['serILLRea', 'inReason', 'reason', 'illegalType', 'type']);
    const type = pickField(row, ['type', 'illegalType', 'category']);
    const date = pickField(row, ['abntime', 'putDate', 'inDate', 'date']);
    const org = pickField(row, ['decOrg', 'inOrg', 'org', 'authority']);

    if (reason === undefined && type === undefined && org === undefined) return null;
    const fields = [];
    pushField(fields, '违法类型', type);
    pushField(fields, '列入日期', date);
    pushField(fields, '决定机关', org);
    return {
      title: reason ?? type ?? '严重违法',
      ...(date !== undefined ? { badge: date, badgeTone: 'error' } : {}),
      ...(org !== undefined ? { subtitle: org } : {}),
      fields,
    };
  },

  admin_penalty(row) {
    const docNo = pickField(row, ['penDecNo', 'punishNumber', 'docNo', 'caseCode', 'title']);
    const reason = pickField(row, ['illegActType', 'reason', 'punishReason', 'illegalFact']);
    const result = pickField(row, ['penContent', 'punishResult', 'result', 'content']);
    const org = pickField(row, ['penAuth', 'punishOrg', 'org', 'authority']);
    const date = pickField(row, ['penDecIssDate', 'punishDate', 'decisionDate', 'date']);

    if (docNo === undefined && reason === undefined && result === undefined) return null;
    const fields = [];
    pushField(fields, '处罚事由', reason);
    pushField(fields, '处罚结果', result);
    pushField(fields, '处罚日期', date);
    return {
      title: docNo ?? reason ?? '行政处罚',
      ...(org !== undefined ? { badge: org, badgeTone: 'warning' } : {}),
      ...(reason !== undefined && docNo !== undefined ? { subtitle: reason } : {}),
      fields,
    };
  },
};

function sanitizeItem(raw) {
  if (raw === null) return null;
  const item = { title: clipText(raw.title, MAX_TITLE_CHARS) };
  if (typeof raw.subtitle === 'string' && raw.subtitle !== '') {
    item.subtitle = clipText(raw.subtitle, MAX_SUBTITLE_CHARS);
  }
  if (typeof raw.badge === 'string' && raw.badge !== '') {
    item.badge = clipText(raw.badge, MAX_BADGE_CHARS);
    if (typeof raw.badgeTone === 'string' && raw.badgeTone !== '') {
      item.badgeTone = raw.badgeTone;
    }
  }
  if (Array.isArray(raw.fields) && raw.fields.length > 0) {
    item.fields = raw.fields.slice(0, MAX_ITEM_FIELDS);
  }
  return item;
}

/**
 * Build a strictly bounded, human-readable preview model for one dimension
 * payload, or `null` when the payload carries no extractable records.
 */
export function buildDimensionPreview(dimension, data, options = {}) {
  if (data === null || data === undefined) return null;
  const maxItems = Number.isInteger(options.maxItems) && options.maxItems > 0 ? options.maxItems : PREVIEW_MAX_ITEMS;

  if (dimension === 'basic_info') {
    return buildBasicInfoPreview(data);
  }

  const list = extractList(data);
  if (list === null) {
    if (isPlainObject(data)) return buildBasicInfoPreview(data);
    return null;
  }
  if (list.length === 0) return null;

  const extractor =
    typeof dimension === 'string' && Object.hasOwn(ITEM_EXTRACTORS, dimension)
      ? ITEM_EXTRACTORS[dimension]
      : undefined;
  const items = [];
  for (const row of list) {
    if (items.length >= maxItems) break;
    const extracted = isPlainObject(row) && extractor !== undefined ? extractor(row) : null;
    const normalized = sanitizeItem(extracted ?? buildGenericItem(row));
    if (normalized !== null) items.push(normalized);
  }

  if (items.length === 0) return null;
  return {
    layout: 'list',
    items,
    truncated: list.length > items.length,
  };
}
