/**
 * Model-facing DSH tools:
 *   - fengniao_search_company     — company name search -> candidates + entid
 *   - fengniao_company_dimension  — single-dimension query for an entid
 *   - fengniao_company_report     — bounded concurrent multi-dimension dossier
 */

import {
  candidateRecords,
  clipText,
  countRecords,
  dimensionState,
  extractApiCode,
  normalizeCandidate,
  payloadCompanyName,
} from '../shared/company.js';
import {
  REPORT_CONCURRENCY,
  REPORT_PREVIEW_MAX_ITEMS,
  SEARCH_LIMIT,
  TOOL_NAMES,
} from '../shared/constants.js';
import {
  DIMENSIONS,
  DIMENSION_KEYS,
  REPORT_PRESET_KEYS,
  resolveReportDimensions,
} from '../shared/dimensions.js';
import { buildDimensionPreview } from '../shared/preview.js';
import { API_KEY_MISSING_MESSAGE, resolveApiKey } from './credentials.js';
import { FengniaoApiError } from './fengniao-client.js';
import { formatPayloadJson, renderDimension, renderReport, renderSearch } from './render.js';

function cleanMessage(rawMsg) {
  if (typeof rawMsg !== 'string') return undefined;
  const trimmed = rawMsg.trim();
  if (trimmed === '' || trimmed === '成功' || trimmed.toLowerCase() === 'ok') return undefined;
  return trimmed;
}

function resolveKnownCompanyName({ explicit, data, entid, store }) {
  const fromArgs = typeof explicit === 'string' && explicit.trim() !== '' ? explicit.trim() : '';
  const fromPayload = payloadCompanyName(data);
  if (fromPayload !== '') {
    store.rememberCompany(entid, { name: fromPayload });
    return fromArgs !== '' ? fromArgs : fromPayload;
  }
  if (fromArgs !== '') {
    store.rememberCompany(entid, { name: fromArgs });
    return fromArgs;
  }
  return store.lookupCompany(entid)?.name ?? '';
}

function buildSearchTool({ ctx, config, client, store }) {
  return {
    name: TOOL_NAMES.search,
    description:
      '按中文名称模糊搜索中国企业，返回候选企业的工商全称与 entid。查维度或生成报告前必须先用本工具取得 entid；名称有歧义时先与用户确认主体。',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        keyword: {
          type: 'string',
          description: '企业中文名称或简称；英文无效。',
        },
        refresh: {
          type: 'boolean',
          description: '可选：设为 true 时跳过本地短时缓存并强制实时查询。',
        },
      },
      required: ['keyword'],
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          query: { type: 'string' },
          count: { type: 'integer' },
          cached: { type: 'boolean' },
          candidates: {
            type: 'array',
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                name: { type: 'string' },
                entid: { type: 'string' },
                status: { type: 'string' },
                legalRep: { type: 'string' },
                regDate: { type: 'string' },
                creditCode: { type: 'string' },
                raw: { type: 'object', additionalProperties: true },
              },
            },
          },
        },
        required: ['query', 'count', 'cached', 'candidates'],
      },
      render: (_args, value) => [{ type: 'text', text: renderSearch(value) }],
      presentationMeta: (_args, value) => ({
        kind: 'search',
        query: clipText(value.query, 200),
        count: value.count,
        ...(value.cached ? { cached: true } : {}),
        candidates: value.candidates.slice(0, SEARCH_LIMIT).map((candidate) => ({
          ...(typeof candidate.name === 'string' ? { name: clipText(candidate.name, 200) } : {}),
          ...(typeof candidate.entid === 'string' ? { entid: clipText(candidate.entid, 200) } : {}),
          ...(typeof candidate.status === 'string' ? { status: clipText(candidate.status, 200) } : {}),
          ...(typeof candidate.legalRep === 'string' ? { legalRep: clipText(candidate.legalRep, 120) } : {}),
          ...(typeof candidate.regDate === 'string' ? { regDate: clipText(candidate.regDate, 80) } : {}),
          ...(typeof candidate.creditCode === 'string' ? { creditCode: clipText(candidate.creditCode, 80) } : {}),
        })),
      }),
    },
    timeoutMs: config.timeoutMs + 10000,
    host: 'independent',
    isConcurrencySafe: () => true,
    async execute(args, exec) {
      const keyword = typeof args?.keyword === 'string' ? args.keyword.trim() : '';
      if (keyword === '') throw new Error('keyword 不能为空：请传企业中文名称或简称。');
      const resolved = await resolveApiKey(ctx, config);
      if (resolved.key === '') throw new Error(API_KEY_MISSING_MESSAGE);

      const { payload, cached } = await client.request({
        apiKey: resolved.key,
        endpoint: '/skills/searchHint',
        params: { key: keyword },
        signal: exec?.signal,
        bypassCache: args?.refresh === true,
      });

      const candidates = candidateRecords(payload.data)
        .slice(0, SEARCH_LIMIT)
        .map(normalizeCandidate)
        .filter((candidate) => Object.keys(candidate).length > 0);

      for (const candidate of candidates) {
        if (typeof candidate.entid === 'string' && typeof candidate.name === 'string') {
          store.rememberCompany(candidate.entid, { name: candidate.name, status: candidate.status });
        }
      }

      return { query: keyword, count: candidates.length, cached, candidates };
    },
  };
}

function buildDimensionTool({ ctx, config, client, store }) {
  return {
    name: TOOL_NAMES.dimension,
    description:
      '按 entid 查询一个企业维度（工商、股东、高管、投资、变更、司法与经营风险）。命中本地短时缓存时不额外消耗额度；批量查询多个维度请优先使用 fengniao_company_report。',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        entid: {
          type: 'string',
          description: '来自 fengniao_search_company 的企业标识。',
        },
        dimension: {
          type: 'string',
          enum: DIMENSION_KEYS,
          description: `维度：${DIMENSION_KEYS.map((key) => `${key} ${DIMENSIONS[key].short.zh}`).join('、')}。`,
        },
        companyName: {
          type: 'string',
          description: '可选：已知企业全称，用于在卡片标题中展示。',
        },
        refresh: {
          type: 'boolean',
          description: '可选：设为 true 时跳过本地短时缓存并强制实时查询。',
        },
      },
      required: ['entid', 'dimension'],
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          dimension: { type: 'string' },
          label: { type: 'string' },
          companyName: { type: 'string' },
          apiCode: { type: 'integer' },
          success: { type: 'boolean' },
          state: { type: 'string', enum: ['records', 'empty', 'unknown'] },
          recordCount: { type: 'integer' },
          cached: { type: 'boolean' },
          message: { type: 'string' },
          data: {},
          truncated: { type: 'boolean' },
        },
        required: ['dimension', 'label', 'apiCode', 'success', 'state', 'cached', 'truncated'],
      },
      render: (_args, value) => [{ type: 'text', text: renderDimension(value) }],
      presentationMeta: (_args, value) => {
        const preview = value.state === 'empty' ? null : buildDimensionPreview(value.dimension, value.data);
        const companyName =
          typeof value.companyName === 'string' && value.companyName !== ''
            ? value.companyName
            : value.dimension === 'basic_info'
              ? payloadCompanyName(value.data)
              : '';
        return {
          kind: 'dimension',
          dimension: value.dimension,
          label: value.label,
          apiCode: value.apiCode,
          success: value.success,
          state: value.state,
          ...(value.cached ? { cached: true } : {}),
          ...(value.truncated === true ? { truncated: true } : {}),
          ...(companyName !== '' ? { companyName: clipText(companyName, 200) } : {}),
          ...(typeof value.message === 'string' && value.message !== ''
            ? { message: clipText(value.message, 500) }
            : {}),
          recordCount: typeof value.recordCount === 'number' ? value.recordCount : countRecords(value.data),
          ...(preview !== null ? { preview } : {}),
        };
      },
    },
    timeoutMs: config.timeoutMs + 10000,
    host: 'independent',
    isConcurrencySafe: () => true,
    async execute(args, exec) {
      const entid = typeof args?.entid === 'string' ? args.entid.trim() : '';
      const dimension = typeof args?.dimension === 'string' ? args.dimension.trim() : '';
      if (entid === '') throw new Error('entid 不能为空：请先调用 fengniao_search_company 获取 entid。');
      const spec = Object.hasOwn(DIMENSIONS, dimension) ? DIMENSIONS[dimension] : undefined;
      if (spec === undefined) {
        throw new Error(`不支持的 dimension“${dimension}”；可取值：${DIMENSION_KEYS.join('、')}。`);
      }

      const resolved = await resolveApiKey(ctx, config);
      if (resolved.key === '') throw new Error(API_KEY_MISSING_MESSAGE);

      const { payload, cached } = await client.request({
        apiKey: resolved.key,
        endpoint: '/skills/dataDimension',
        params: { version: spec.version, entid },
        signal: exec?.signal,
        bypassCache: args?.refresh === true,
      });

      const data = payload.data === undefined ? null : payload.data;
      const state = dimensionState(data);
      const recordCount = countRecords(data);
      const formatted = formatPayloadJson(data);
      const message = cleanMessage(payload.msg);
      const companyName = resolveKnownCompanyName({
        explicit: args?.companyName,
        data: dimension === 'basic_info' ? data : null,
        entid,
        store,
      });
      const apiCode = extractApiCode(payload) ?? -1;

      return {
        dimension,
        label: spec.label.zh,
        ...(companyName !== '' ? { companyName } : {}),
        apiCode,
        success: payload.success !== false,
        state,
        ...(recordCount !== null ? { recordCount } : {}),
        cached,
        ...(message !== undefined ? { message } : {}),
        data,
        truncated: formatted.truncated,
      };
    },
  };
}

function buildReportTool({ ctx, config, client, store }) {
  return {
    name: TOOL_NAMES.report,
    description:
      '按预设（basic/ownership/risk/full）或自定义维度列表批量并发查询同一家企业的多个维度，汇总生成结构化尽调报告。内置限流与 9999/8888 熔断保护。',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        entid: {
          type: 'string',
          description: '来自 fengniao_search_company 的企业标识。',
        },
        preset: {
          type: 'string',
          enum: REPORT_PRESET_KEYS,
          description: '可选预设：basic（基础概览）、ownership（股权与变更）、risk（司法与经营风险）、full（全维度）。未传 preset 与 dimensions 时默认 basic。',
        },
        dimensions: {
          type: 'array',
          items: { type: 'string', enum: DIMENSION_KEYS },
          description: '可选：明确指定要查询的维度列表（可与 preset 组合使用，自动去重）。',
        },
        companyName: {
          type: 'string',
          description: '可选：已知企业全称，用于在报告标题中展示。',
        },
        refresh: {
          type: 'boolean',
          description: '可选：设为 true 时跳过本地短时缓存并强制实时查询。',
        },
      },
      required: ['entid'],
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          entid: { type: 'string' },
          companyName: { type: 'string' },
          preset: { type: 'string' },
          dimensions: { type: 'array', items: { type: 'string' } },
          summary: {
            type: 'object',
            additionalProperties: false,
            properties: {
              total: { type: 'integer' },
              succeeded: { type: 'integer' },
              withRecords: { type: 'integer' },
              empty: { type: 'integer' },
              failed: { type: 'integer' },
              skipped: { type: 'integer' },
              cachedHits: { type: 'integer' },
            },
            required: ['total', 'succeeded', 'withRecords', 'empty', 'failed', 'skipped', 'cachedHits'],
          },
          sections: {
            type: 'array',
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                dimension: { type: 'string' },
                label: { type: 'string' },
                status: { type: 'string', enum: ['ok', 'error', 'skipped'] },
                state: { type: 'string', enum: ['records', 'empty', 'unknown', 'error', 'skipped'] },
                cached: { type: 'boolean' },
                truncated: { type: 'boolean' },
                apiCode: { type: 'integer' },
                recordCount: { type: 'integer' },
                message: { type: 'string' },
                error: { type: 'string' },
                data: {},
              },
              required: ['dimension', 'label', 'status', 'state', 'cached', 'truncated'],
            },
          },
          truncated: { type: 'boolean' },
        },
        required: ['entid', 'dimensions', 'summary', 'sections', 'truncated'],
      },
      render: (_args, value) => [{ type: 'text', text: renderReport(value) }],
      presentationMeta: (_args, value) => ({
        kind: 'report',
        entid: clipText(value.entid, 200),
        ...(typeof value.companyName === 'string' && value.companyName !== ''
          ? { companyName: clipText(value.companyName, 200) }
          : {}),
        ...(typeof value.preset === 'string' && value.preset !== '' ? { preset: value.preset } : {}),
        summary: value.summary,
        sections: value.sections.map((section) => {
          const preview =
            section.status === 'ok' && section.state !== 'empty'
              ? buildDimensionPreview(section.dimension, section.data, { maxItems: REPORT_PREVIEW_MAX_ITEMS })
              : null;
          return {
            dimension: section.dimension,
            label: section.label,
            status: section.status,
            state: section.state,
            ...(section.cached ? { cached: true } : {}),
            ...(section.truncated ? { truncated: true } : {}),
            ...(typeof section.recordCount === 'number' ? { recordCount: section.recordCount } : {}),
            ...(typeof section.message === 'string' ? { message: clipText(section.message, 200) } : {}),
            ...(typeof section.error === 'string' ? { error: clipText(section.error, 200) } : {}),
            ...(preview !== null ? { preview } : {}),
          };
        }),
      }),
    },
    timeoutMs: config.timeoutMs * 4 + 10000,
    host: 'independent',
    isConcurrencySafe: () => true,
    async execute(args, exec) {
      const entid = typeof args?.entid === 'string' ? args.entid.trim() : '';
      if (entid === '') throw new Error('entid 不能为空：请先调用 fengniao_search_company 获取 entid。');

      const dimensions = resolveReportDimensions(args?.preset, args?.dimensions);
      const preset = typeof args?.preset === 'string' && args.preset.trim() !== '' ? args.preset.trim() : undefined;

      const resolved = await resolveApiKey(ctx, config);
      if (resolved.key === '') throw new Error(API_KEY_MISSING_MESSAGE);

      const sections = new Array(dimensions.length);
      let cursor = 0;
      let breakerError = null;
      let firstError = null;

      const workerCount = Math.min(REPORT_CONCURRENCY, dimensions.length);
      const runWorker = async () => {
        while (cursor < dimensions.length) {
          const index = cursor;
          cursor += 1;
          const dimKey = dimensions[index];
          const spec = DIMENSIONS[dimKey];

          if (breakerError !== null) {
            sections[index] = {
              dimension: dimKey,
              label: spec.label.zh,
              status: 'skipped',
              state: 'skipped',
              cached: false,
              truncated: false,
              error: breakerError.message,
            };
            continue;
          }

          if (exec?.signal?.aborted) {
            const abortReason = exec.signal.reason instanceof Error ? exec.signal.reason : new Error('风鸟接口请求已取消');
            if (firstError === null) firstError = abortReason;
            sections[index] = {
              dimension: dimKey,
              label: spec.label.zh,
              status: 'skipped',
              state: 'skipped',
              cached: false,
              truncated: false,
              error: abortReason.message,
            };
            continue;
          }

          try {
            const { payload, cached } = await client.request({
              apiKey: resolved.key,
              endpoint: '/skills/dataDimension',
              params: { version: spec.version, entid },
              signal: exec?.signal,
              bypassCache: args?.refresh === true,
            });
            const data = payload.data === undefined ? null : payload.data;
            const state = dimensionState(data);
            const recordCount = countRecords(data);
            const formatted = formatPayloadJson(data);
            const message = cleanMessage(payload.msg);
            const apiCode = extractApiCode(payload) ?? -1;

            sections[index] = {
              dimension: dimKey,
              label: spec.label.zh,
              status: 'ok',
              state,
              cached,
              truncated: formatted.truncated,
              apiCode,
              ...(recordCount !== null ? { recordCount } : {}),
              ...(message !== undefined ? { message } : {}),
              data,
            };
          } catch (error) {
            const errObj = error instanceof Error ? error : new Error(String(error));
            if (firstError === null) firstError = errObj;
            if (
              errObj instanceof FengniaoApiError &&
              (errObj.apiCode === 9999 || errObj.apiCode === 8888) &&
              breakerError === null
            ) {
              breakerError = errObj;
            }
            sections[index] = {
              dimension: dimKey,
              label: spec.label.zh,
              status: 'error',
              state: 'error',
              cached: false,
              truncated: false,
              ...(errObj instanceof FengniaoApiError && errObj.apiCode !== null ? { apiCode: errObj.apiCode } : {}),
              error: errObj.message,
            };
          }
        }
      };

      await Promise.all(Array.from({ length: workerCount }, () => runWorker()));

      const summary = {
        total: sections.length,
        succeeded: 0,
        withRecords: 0,
        empty: 0,
        failed: 0,
        skipped: 0,
        cachedHits: 0,
      };
      let anyTruncated = false;
      let resolvedName = '';

      for (const section of sections) {
        if (section.truncated) anyTruncated = true;
        if (section.status === 'ok') {
          summary.succeeded += 1;
          if (section.state === 'empty') summary.empty += 1;
          else summary.withRecords += 1;
          if (section.cached) summary.cachedHits += 1;
          if (resolvedName === '' && section.dimension === 'basic_info') {
            const candidateName = payloadCompanyName(section.data);
            if (candidateName !== '') {
              resolvedName = candidateName;
              store.rememberCompany(entid, { name: candidateName });
            }
          }
        } else if (section.status === 'skipped') {
          summary.skipped += 1;
        } else {
          summary.failed += 1;
        }
      }

      if (summary.succeeded === 0) {
        throw firstError ?? new Error('企业尽调报告查询失败，所有维度均未返回有效结果。');
      }

      const companyName = resolveKnownCompanyName({
        explicit: args?.companyName,
        data: resolvedName !== '' ? { entName: resolvedName } : null,
        entid,
        store,
      });

      return {
        entid,
        ...(companyName !== '' ? { companyName } : {}),
        ...(preset !== undefined ? { preset } : {}),
        dimensions,
        summary,
        sections,
        truncated: anyTruncated,
      };
    },
  };
}

/** Register all Fengniao model-facing tools onto `ctx.tools`. */
export function registerTools({ ctx, config, client, store }) {
  const searchTool = buildSearchTool({ ctx, config, client, store });
  const dimensionTool = buildDimensionTool({ ctx, config, client, store });
  const reportTool = buildReportTool({ ctx, config, client, store });

  ctx.effect(() => ctx.tools.register(searchTool), `fengniao: ${TOOL_NAMES.search}`);
  ctx.effect(() => ctx.tools.register(dimensionTool), `fengniao: ${TOOL_NAMES.dimension}`);
  ctx.effect(() => ctx.tools.register(reportTool), `fengniao: ${TOOL_NAMES.report}`);
}
