/**
 * Pure domain helpers for Fengniao (Riskbird) envelopes, candidates, and records.
 */

const CONTAINER_KEYS = ['apiData', 'result', 'data', 'records', 'list', 'items', 'rows'];
const COUNT_KEYS = ['totalCount', 'total', 'count'];
const COMPANY_NAME_KEYS = ['entName', 'entname', 'companyName', 'company_name', 'ent_name'];

/** True when `value` is a non-null, non-array object. */
export function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Strictly parse a finite number. Unlike `Number(value)`, rejects `null`,
 * booleans, arrays, objects, and blank strings (all of which coerce to 0).
 */
export function toFiniteNumber(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed === '') return null;
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

/** Clip text to at most `max` Unicode code points, adding `…` when trimmed. */
export function clipText(value, max) {
  const str = value === null || value === undefined ? '' : String(value);
  const chars = Array.from(str);
  return chars.length <= max ? str : `${chars.slice(0, max).join('')}…`;
}

/** Extract numeric upstream status code or `null` when absent/invalid. */
export function extractApiCode(payload) {
  return isPlainObject(payload) ? toFiniteNumber(payload.code) : null;
}

/**
 * Upstream failure check. `success: false` is authoritative, while code 9999
 * (key/quota) and 8888 (entid/args) indicate failure even without `success`.
 */
export function isApiFailure(payload) {
  if (isPlainObject(payload) && payload.success === false) return true;
  const code = extractApiCode(payload);
  return code === 9999 || code === 8888;
}

/**
 * Pick the first non-empty string (or finite number) matching any alias on a
 * plain record. Performs exact lookup first, then case/separator-insensitive.
 */
export function pickField(record, aliases) {
  if (!isPlainObject(record)) return undefined;
  for (const key of aliases) {
    if (!Object.hasOwn(record, key)) continue;
    const value = record[key];
    if (typeof value === 'string' && value.trim() !== '') return value.trim();
    if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  }
  const normalizedMap = new Map();
  for (const key of Object.keys(record)) {
    const normalized = key.toLowerCase().replace(/[_-]/gu, '');
    if (!normalizedMap.has(normalized)) normalizedMap.set(normalized, record[key]);
  }
  for (const alias of aliases) {
    const normalized = alias.toLowerCase().replace(/[_-]/gu, '');
    if (!normalizedMap.has(normalized)) continue;
    const value = normalizedMap.get(normalized);
    if (typeof value === 'string' && value.trim() !== '') return value.trim();
    if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  }
  return undefined;
}

/** Extract candidate rows from the several shapes `/skills/searchHint` uses. */
export function candidateRecords(data) {
  if (Array.isArray(data)) return data;
  if (isPlainObject(data)) {
    for (const key of ['list', 'items', 'records', 'rows', 'data', 'result']) {
      if (Array.isArray(data[key])) return data[key];
    }
  }
  return [];
}

/** Normalize one search candidate while keeping the raw record lossless. */
export function normalizeCandidate(record) {
  const candidate = {};
  const name = pickField(record, ['entname', 'entName', 'name', 'companyName', 'company_name', 'ent_name']);
  const entid = pickField(record, ['entid', 'entId', 'ent_id', 'id', 'eid']);
  const status = pickField(record, [
    'status',
    'regstatus',
    'regStatus',
    'regStatusName',
    'operStatus',
    'oper_status',
    'entstatus',
    'entStatus',
  ]);
  const legalRep = pickField(record, ['frname', 'frName', 'legalPerson', 'legalRep', 'operName', 'faren']);
  const regDate = pickField(record, ['esdate', 'esDate', 'estiblishTime', 'establishDate', 'regDate', 'openTime']);
  const creditCode = pickField(record, ['creditcode', 'creditCode', 'uniscid', 'socialCreditCode']);

  if (name !== undefined) candidate.name = name;
  if (entid !== undefined) candidate.entid = entid;
  if (status !== undefined) candidate.status = status;
  if (legalRep !== undefined) candidate.legalRep = legalRep;
  if (regDate !== undefined) candidate.regDate = regDate;
  if (creditCode !== undefined) candidate.creditCode = creditCode;
  if (isPlainObject(record)) candidate.raw = record;
  return candidate;
}

/** Read a finite total count field from an object if present. */
function readTotalCount(obj) {
  for (const key of COUNT_KEYS) {
    if (!Object.hasOwn(obj, key)) continue;
    const n = toFiniteNumber(obj[key]);
    if (n !== null && n >= 0) return n;
  }
  return null;
}

/** Unwrap nested payload envelopes up to depth 3 to find an inner array. */
export function extractList(data) {
  const seen = new Set();
  const walk = (value, depth) => {
    if (Array.isArray(value)) return value;
    if (!isPlainObject(value) || depth > 3 || seen.has(value)) return null;
    seen.add(value);
    for (const key of CONTAINER_KEYS) {
      if (!Object.hasOwn(value, key)) continue;
      const found = walk(value[key], depth + 1);
      if (found !== null) return found;
    }
    return null;
  };
  return walk(data, 0);
}

/** Unwrap nested payload envelopes to find the deepest plain object record. */
export function extractObject(data) {
  const seen = new Set();
  let current = data;
  for (let depth = 0; depth < 3; depth += 1) {
    if (!isPlainObject(current) || seen.has(current)) return null;
    seen.add(current);
    let next = null;
    for (const key of ['apiData', 'result', 'data']) {
      if (Object.hasOwn(current, key) && isPlainObject(current[key])) {
        next = current[key];
        break;
      }
    }
    if (next === null) return current;
    current = next;
  }
  return isPlainObject(current) ? current : null;
}

/**
 * Classify a dimension payload's record state from its actual structure.
 * Note: single-profile endpoints (such as B1 basic_info) often carry
 * `totalCount: 0` alongside a populated `apiData` object, so inner payloads are
 * checked before summary counters.
 */
export function dimensionState(data) {
  if (data === null || data === undefined) return 'empty';
  if (Array.isArray(data)) return data.length === 0 ? 'empty' : 'records';
  if (!isPlainObject(data)) return 'unknown';

  for (const key of ['apiData', 'result', 'data', 'records', 'list', 'items', 'rows']) {
    if (!Object.hasOwn(data, key)) continue;
    const inner = data[key];
    if (inner === null || inner === undefined) continue;
    if (Array.isArray(inner)) return inner.length === 0 ? 'empty' : 'records';
    if (isPlainObject(inner)) {
      const nestedList = extractList(inner);
      if (nestedList !== null) return nestedList.length === 0 ? 'empty' : 'records';
      const innerTotal = readTotalCount(inner);
      if (Object.keys(inner).length === 0) return 'empty';
      if (innerTotal !== null && Object.keys(inner).every((k) => COUNT_KEYS.includes(k))) {
        return innerTotal === 0 ? 'empty' : 'records';
      }
      return 'records';
    }
    return 'unknown';
  }

  const total = readTotalCount(data);
  if (total !== null) return total === 0 ? 'empty' : 'records';

  return Object.keys(data).length === 0 ? 'empty' : 'unknown';
}

/**
 * Compute a bounded record count for list payloads, returning `null` for
 * single-object profiles (e.g. basic_info) or opaque objects so UI cards never
 * print a fabricated `0 条记录`.
 */
export function countRecords(data) {
  const seen = new Set();
  const walk = (value, depth) => {
    if (value === null || value === undefined) return 0;
    if (Array.isArray(value)) return value.length;
    if (!isPlainObject(value) || depth > 3 || seen.has(value)) return null;
    seen.add(value);

    const outerTotal = readTotalCount(value);
    let sawContainer = false;

    for (const key of CONTAINER_KEYS) {
      if (!Object.hasOwn(value, key)) continue;
      sawContainer = true;
      const inner = value[key];
      if (Array.isArray(inner)) {
        return outerTotal !== null && outerTotal > inner.length ? outerTotal : inner.length;
      }
      if (isPlainObject(inner)) {
        if (Object.keys(inner).length === 0) {
          return outerTotal !== null ? outerTotal : 0;
        }
        const nested = walk(inner, depth + 1);
        if (nested !== null) {
          return outerTotal !== null && outerTotal > nested ? outerTotal : nested;
        }
        // Non-empty object payload (profile): do not let `totalCount: 0` override it.
        return null;
      }
    }

    if (!sawContainer && outerTotal !== null) return outerTotal;
    return Object.keys(value).length === 0 ? 0 : null;
  };

  return walk(data, 0);
}

/**
 * Extract the subject company name ONLY when the payload itself represents a
 * single company profile object — never from rows of a related-entity list.
 */
export function payloadCompanyName(data) {
  if (!isPlainObject(data)) return '';
  for (const candidate of [data.apiData, data.result, data]) {
    if (!isPlainObject(candidate)) continue;
    const found = pickField(candidate, COMPANY_NAME_KEYS);
    if (found !== undefined) return found;
  }
  return '';
}

/** Map a Chinese company registration/risk status to a card badge tone. */
export function statusTone(status) {
  if (typeof status !== 'string') return undefined;
  const trimmed = status.trim();
  if (trimmed === '') return undefined;
  if (/存续|在营|开业|正常|在业/u.test(trimmed)) return 'success';
  if (/注销|吊销|迁出|停业|撤销|废止|严重违法|失信|被执行|限制/u.test(trimmed)) return 'error';
  if (/异常|警示|清算|停产|暂停/u.test(trimmed)) return 'warning';
  return 'info';
}
