/**
 * Block parsing and backward-compatible recovery for legacy (v1/v2 meta-less)
 * search and dimension session logs.
 */

import { countRecords, dimensionState } from '../shared/company.js';

export function blockArgs(block) {
  if (block === null || block === undefined) return null;
  const raw = typeof block.kind === 'string' ? block.call?.argsRaw : block.argsRaw;
  if (typeof raw !== 'string' || raw === '') return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function blockText(block) {
  const content = block !== null && block !== undefined && Array.isArray(block.content) ? block.content : [];
  return content
    .filter((entry) => entry !== null && typeof entry === 'object' && entry.type === 'text' && typeof entry.text === 'string')
    .map((entry) => entry.text)
    .join('\n');
}

export function blockMeta(block) {
  const meta = block === null || block === undefined ? undefined : block.meta;
  return meta !== null && typeof meta === 'object' && !Array.isArray(meta) && typeof meta.kind === 'string'
    ? meta
    : null;
}

export function blockError(block) {
  return blockText(block).replace(/^Error:\s*/u, '');
}

export function isSpilledBlock(block) {
  return /Full formatted result stored at|结果已落盘/u.test(blockText(block));
}

export function extractInlineJson(text) {
  const fence = /```json\r?\n([\s\S]*?)\r?\n```/u.exec(text);
  if (fence === null) return null;
  try {
    return JSON.parse(fence[1]);
  } catch {
    return null;
  }
}

/** Rebuild a search card model from a legacy (meta-less) render text. */
export function parseSearchText(text) {
  const empty = /未找到匹配“(.+?)”的企业/u.exec(text);
  if (empty !== null) return { kind: 'search', query: empty[1], count: 0, candidates: [] };
  const head = /“(.+?)”匹配到 (\d+) 家企业/u.exec(text);
  if (head === null) return null;
  const candidates = [];
  for (const line of text.split(/\r?\n/u)) {
    const match = /^\d+\.\s+(.+)$/u.exec(line);
    if (match === null) continue;
    const parts = match[1].split(' · ');
    const candidate = { name: parts[0] };
    for (const part of parts.slice(1)) {
      if (part.startsWith('entid: ')) candidate.entid = part.slice('entid: '.length);
      else if (part.startsWith('法代: ')) candidate.legalRep = part.slice('法代: '.length);
      else candidate.status = part;
    }
    candidates.push(candidate);
  }
  return { kind: 'search', query: head[1], count: candidates.length, candidates };
}

/** Rebuild a dimension card model from a legacy (meta-less) render text. */
export function parseDimensionText(text) {
  const head = /^风鸟 · (.+?)（([^）]+)）/mu.exec(text);
  if (head === null) return null;
  const model = {
    kind: 'dimension',
    label: head[1],
    dimension: head[2],
    apiCode: null,
    success: true,
    state: 'unknown',
    recordCount: null,
    data: null,
  };
  const company = /^企业主体：(.+)$/mu.exec(text);
  if (company !== null) model.companyName = company[1].trim();
  const message = /^接口提示：(.+)$/mu.exec(text);
  if (message !== null) model.message = message[1].trim();
  const parsed = extractInlineJson(text);
  if (parsed !== null) {
    model.data = parsed;
    model.state = dimensionState(parsed);
    model.recordCount = countRecords(parsed);
    return model;
  }
  if (/^未查询到相关记录。?$/mu.test(text)) {
    model.state = 'empty';
    model.recordCount = 0;
  }
  return model;
}
