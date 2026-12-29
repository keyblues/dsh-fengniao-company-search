/**
 * Model-facing Markdown renderers for search, single-dimension, and report tools.
 */

import { clipText, isPlainObject } from '../shared/company.js';
import { MAX_RENDER_CHARS } from '../shared/constants.js';
import { DIMENSIONS, presetLabel } from '../shared/dimensions.js';

const PRETTY_THRESHOLD_CHARS = 4000;

/**
 * Recursively remove null, undefined, and empty-string fields from objects so
 * large upstream payloads stay compact and less likely to spill to disk.
 */
export function stripEmptyValues(value) {
  if (Array.isArray(value)) {
    return value.map(stripEmptyValues);
  }
  if (!isPlainObject(value)) return value;
  const cleaned = {};
  for (const [key, item] of Object.entries(value)) {
    if (item === null || item === undefined) continue;
    if (typeof item === 'string' && item.trim() === '') continue;
    if (Array.isArray(item)) {
      cleaned[key] = item.map(stripEmptyValues);
      continue;
    }
    if (isPlainObject(item)) {
      const nested = stripEmptyValues(item);
      if (Object.keys(nested).length > 0) cleaned[key] = nested;
      continue;
    }
    cleaned[key] = item;
  }
  return cleaned;
}

/** Format an upstream JSON payload bounded within `maxChars`. */
export function formatPayloadJson(data, maxChars = MAX_RENDER_CHARS) {
  if (data === null || data === undefined) {
    return { text: 'null', truncated: false };
  }
  let serialized;
  try {
    const pretty = JSON.stringify(data, null, 2);
    if (typeof pretty === 'string' && pretty.length <= PRETTY_THRESHOLD_CHARS && pretty.length <= maxChars) {
      return { text: pretty, truncated: false };
    }
    const compact = JSON.stringify(stripEmptyValues(data));
    serialized = typeof compact === 'string' ? compact : pretty;
  } catch {
    serialized = String(data);
  }
  if (typeof serialized !== 'string') serialized = String(serialized);
  if (serialized.length <= maxChars) {
    return { text: serialized, truncated: false };
  }
  return {
    text: `${clipText(serialized, maxChars)}\n…（已截断，仅显示前 ${maxChars} 字符）`,
    truncated: true,
  };
}

/** Render `fengniao_search_company` result as compact markdown lines. */
export function renderSearch(value) {
  if (value.count === 0) {
    return `未找到匹配“${value.query}”的企业。换用企业全称或常见简称再试；风鸟搜索只接受中文关键词。`;
  }
  const cacheNote = value.cached ? '（来自缓存）' : '';
  const lines = [`“${value.query}”匹配到 ${value.count} 家企业${cacheNote}：`];
  value.candidates.forEach((candidate, index) => {
    const name = typeof candidate.name === 'string' && candidate.name !== '' ? candidate.name : '(未返回名称)';
    const parts = [name];
    if (typeof candidate.status === 'string' && candidate.status !== '') parts.push(candidate.status);
    if (typeof candidate.legalRep === 'string' && candidate.legalRep !== '') parts.push(`法代: ${candidate.legalRep}`);
    if (typeof candidate.entid === 'string' && candidate.entid !== '') parts.push(`entid: ${candidate.entid}`);
    lines.push(`${index + 1}. ${parts.join(' · ')}`);
  });
  lines.push('entid 仅供后续调用，不要展示给用户；企业名称用工商全称。');
  return lines.join('\n');
}

/** Render `fengniao_company_dimension` result as readable header plus JSON payload. */
export function renderDimension(value, maxChars = MAX_RENDER_CHARS) {
  const hint =
    typeof value.dimension === 'string' && Object.hasOwn(DIMENSIONS, value.dimension)
      ? DIMENSIONS[value.dimension].hint
      : '';
  const lines = [`风鸟 · ${value.label}（${value.dimension}）`];
  if (typeof value.companyName === 'string' && value.companyName !== '') {
    lines.push(`企业主体：${value.companyName}`);
  }
  if (hint !== '') lines.push(`维度内容：${hint}`);
  if (value.cached) lines.push('数据来源：本地短时缓存（未消耗本次接口额度）');

  if (value.state === 'empty') {
    lines.push('未查询到相关记录。');
    return lines.join('\n');
  }

  if (typeof value.message === 'string' && value.message !== '') {
    lines.push(`接口提示：${value.message}`);
  }

  const headerText = `${lines.join('\n')}\n以下为上游返回的原始数据：\n\`\`\`json\n\n\`\`\``;
  const payloadBudget = Math.max(500, maxChars - headerText.length - 120);
  const body = formatPayloadJson(value.data ?? null, payloadBudget);

  lines.push('以下为上游返回的原始数据：');
  lines.push('```json');
  lines.push(body.text);
  lines.push('```');
  if (value.truncated || body.truncated) {
    lines.push('（结果过长已截断；如需完整数据，请缩小查询范围或按需查询其他维度。）');
  }
  return lines.join('\n');
}

function sectionStateSummary(section) {
  if (section.status === 'error') return '查询失败';
  if (section.status === 'skipped') return '已跳过';
  if (section.state === 'empty') return '暂无记录';
  if (section.state === 'records') return '已返回数据';
  return '状态未知';
}

function sectionRecordCell(section) {
  if (section.status !== 'ok') return '—';
  if (section.state === 'empty') return '0';
  if (typeof section.recordCount === 'number') return String(section.recordCount);
  return '—';
}

/**
 * Render `fengniao_company_report` with an executive overview table and a
 * per-section character budget so no single large section starves the rest.
 */
export function renderReport(value) {
  const subject =
    typeof value.companyName === 'string' && value.companyName !== ''
      ? value.companyName
      : value.entid;
  const presetText =
    typeof value.preset === 'string' && value.preset !== ''
      ? `（预设：${presetLabel(value.preset, 'zh')}）`
      : '';
  const summary = value.summary ?? {};
  const lines = [
    `# 风鸟企业尽调报告 · ${subject}${presetText}`,
    `共查询 ${summary.total ?? value.sections.length} 个维度：成功 ${summary.succeeded ?? 0}（含记录 ${summary.withRecords ?? 0}、暂无记录 ${summary.empty ?? 0}）、失败 ${summary.failed ?? 0}、跳过 ${summary.skipped ?? 0}${summary.cachedHits > 0 ? `、缓存命中 ${summary.cachedHits}` : ''}。`,
    '',
    '| 维度 | 状态 | 记录数 | 说明 |',
    '| --- | --- | --- | --- |',
  ];

  for (const section of value.sections) {
    const note =
      section.status === 'ok'
        ? section.cached
          ? '缓存命中'
          : '实时查询'
        : clipText(section.error ?? '未执行', 80).replace(/\r?\n/gu, ' ').replace(/\|/gu, '\\|');
    lines.push(
      `| ${section.label}（${section.dimension}） | ${sectionStateSummary(section)} | ${sectionRecordCell(section)} | ${note} |`,
    );
  }

  const populatedSections = value.sections.filter(
    (section) => section.status === 'ok' && section.state !== 'empty',
  );
  let remainingBudget = Math.max(2000, MAX_RENDER_CHARS - lines.join('\n').length - 400);
  let remainingPopulated = populatedSections.length;

  for (const section of value.sections) {
    lines.push('');
    lines.push(`## ${section.label}（${section.dimension}）`);
    if (section.status !== 'ok') {
      lines.push(`${section.status === 'skipped' ? '已跳过' : '查询失败'}：${section.error ?? '未知错误'}`);
      continue;
    }
    if (section.state === 'empty') {
      lines.push('未查询到相关记录。');
      continue;
    }
    const allowance = Math.max(1500, Math.floor(remainingBudget / Math.max(1, remainingPopulated)));
    const body = formatPayloadJson(section.data ?? null, allowance);
    remainingBudget = Math.max(0, remainingBudget - body.text.length);
    remainingPopulated = Math.max(0, remainingPopulated - 1);

    if (typeof section.message === 'string' && section.message !== '') {
      lines.push(`接口提示：${section.message}`);
    }
    lines.push('```json');
    lines.push(body.text);
    lines.push('```');
    if (section.truncated || body.truncated) {
      lines.push('（本维度数据过长已截断；如需完整字段可单独调用 fengniao_company_dimension 查询。）');
    }
  }

  return lines.join('\n');
}
