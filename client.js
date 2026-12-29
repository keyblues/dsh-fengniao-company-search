/**
 * Fengniao (Riskbird) company search — DSH Client bundle.
 * GENERATED FILE — DO NOT EDIT DIRECTLY.
 * Edit modules in `src/client/` and `src/shared/`, then run `npm run build:client`.
 */
window.__ModuleLoader__.load({
  id: 'dsh-fengniao-company-search',
  factory(require) {
    const React = require('react');
    let InspectButton;
    try {
      InspectButton = require('@deepseek-ai/dsh-client-ui-primitives/client').InspectButton;
    } catch {
      // Allow older DSH clients without this optional UI primitive to keep rendering.
    }
    const __modules = {
    'src/shared/constants.js': function (__require) {
      /**
       * Shared constants used by both the Host plugin and the Client bundle.
       */

      const PLUGIN_ID = 'dsh-fengniao-company-search';
      const PLUGIN_NAME = 'fengniao-company-search';
      const LOCALE_NAMESPACE = 'fengniao-company-search';
      const LOG_TAG = '[fengniao-company-search]';

      const ROUTE_PREFIX = '/plugins/fengniao-company-search';
      const CSRF_HEADER = 'x-fengniao-plugin';
      const CSRF_HEADER_VALUE = '1';

      const TOOL_NAMES = Object.freeze({
        search: 'fengniao_search_company',
        dimension: 'fengniao_company_dimension',
        report: 'fengniao_company_report',
      });

      const ALL_TOOL_NAMES = Object.freeze([
        TOOL_NAMES.search,
        TOOL_NAMES.dimension,
        TOOL_NAMES.report,
      ]);

      const DEFAULT_BASE_URL = 'https://m.riskbird.com/prod-qbb-api';
      const DEFAULT_CREDENTIAL_REF = 'FENGNIAO_API_KEY';

      const DEFAULT_TIMEOUT_MS = 30000;
      const MIN_TIMEOUT_MS = 5000;
      const MAX_TIMEOUT_MS = 120000;

      const DEFAULT_CACHE_TTL_MS = 10 * 60 * 1000;
      const MAX_CACHE_TTL_MS = 60 * 60 * 1000;

      const MAX_BODY_BYTES = 64 * 1024;
      const MAX_RENDER_CHARS = 120000;
      const SEARCH_LIMIT = 20;
      const REPORT_CONCURRENCY = 3;

      const MAX_CACHE_ENTRIES = 200;
      const MAX_ENTITY_ENTRIES = 500;

      const PREVIEW_MAX_ITEMS = 8;
      const REPORT_PREVIEW_MAX_ITEMS = 3;

      return { PLUGIN_ID, PLUGIN_NAME, LOCALE_NAMESPACE, LOG_TAG, ROUTE_PREFIX, CSRF_HEADER, CSRF_HEADER_VALUE, TOOL_NAMES, ALL_TOOL_NAMES, DEFAULT_BASE_URL, DEFAULT_CREDENTIAL_REF, DEFAULT_TIMEOUT_MS, MIN_TIMEOUT_MS, MAX_TIMEOUT_MS, DEFAULT_CACHE_TTL_MS, MAX_CACHE_TTL_MS, MAX_BODY_BYTES, MAX_RENDER_CHARS, SEARCH_LIMIT, REPORT_CONCURRENCY, MAX_CACHE_ENTRIES, MAX_ENTITY_ENTRIES, PREVIEW_MAX_ITEMS, REPORT_PREVIEW_MAX_ITEMS };
    },

    'src/shared/dimensions.js': function (__require) {
      /**
       * Canonical catalog of Fengniao (Riskbird) company dimensions and report presets.
       * Shared between Host tools/renderers and Client UI/i18n so labels never drift.
       */

      const DIMENSIONS = Object.freeze({
        basic_info: {
          version: 'B1',
          category: 'profile',
          label: { zh: '企业基本信息', en: 'Company Profile' },
          short: { zh: '工商', en: 'Profile' },
          hint: '工商注册、法定代表人、注册资本、成立日期、统一社会信用代码、注册地址、经营范围、经营状态、行业分类',
          riskSeverity: null,
        },
        shareholders: {
          version: 'B2',
          category: 'governance',
          label: { zh: '企业股东信息', en: 'Shareholders' },
          short: { zh: '股东', en: 'Shareholders' },
          hint: '股东名单、持股比例、认缴出资额、股东类型（自然人/法人）、认缴日期、出资方式',
          riskSeverity: null,
        },
        executives: {
          version: 'B3',
          category: 'governance',
          label: { zh: '企业高级职员', en: 'Key Personnel' },
          short: { zh: '高管', en: 'Executives' },
          hint: '董事、监事、高管及法定代表人，含姓名、职务、持股比例',
          riskSeverity: null,
        },
        investments: {
          version: 'B4',
          category: 'governance',
          label: { zh: '企业对外投资', en: 'Outbound Investments' },
          short: { zh: '对外投资', en: 'Investments' },
          hint: '被投公司列表，含持股比例、被投企业经营状态、成立日期、注册资本、法定代表人',
          riskSeverity: null,
        },
        changes: {
          version: 'B5',
          category: 'governance',
          label: { zh: '企业工商变更', en: 'Registration Changes' },
          short: { zh: '变更', en: 'Changes' },
          hint: '工商登记变更历史：变更项目、变更前、变更后、变更日期',
          riskSeverity: null,
        },
        executed: {
          version: 'C2',
          category: 'risk',
          label: { zh: '被执行人', en: 'Executed Persons' },
          short: { zh: '被执行', en: 'Executed' },
          hint: '被执行案件：执行法院、执行标的、案号、立案日期',
          riskSeverity: 'high',
        },
        dishonest: {
          version: 'C3',
          category: 'risk',
          label: { zh: '失信被执行人', en: 'Dishonest Debtors' },
          short: { zh: '失信', en: 'Dishonest' },
          hint: '失信被执行人记录：失信情形、执行依据、发布法院、发布日期',
          riskSeverity: 'high',
        },
        limit_consumption: {
          version: 'C4',
          category: 'risk',
          label: { zh: '限制高消费', en: 'Consumption Limits' },
          short: { zh: '限高', en: 'Limit Orders' },
          hint: '限制高消费记录：限制内容、执行法院、案号、发布日期',
          riskSeverity: 'high',
        },
        abnormal_operation: {
          version: 'D1',
          category: 'risk',
          label: { zh: '经营异常', en: 'Abnormal Operations' },
          short: { zh: '经营异常', en: 'Abnormal Ops' },
          hint: '经营异常名录：列入原因、列入日期、作出决定机关、移出信息',
          riskSeverity: 'medium',
        },
        serious_illegal: {
          version: 'D2',
          category: 'risk',
          label: { zh: '严重违法', en: 'Serious Violations' },
          short: { zh: '严重违法', en: 'Serious Illegal' },
          hint: '严重违法失信名单：违法类型、列入原因、列入日期、作出决定机关',
          riskSeverity: 'high',
        },
        admin_penalty: {
          version: 'D11',
          category: 'risk',
          label: { zh: '行政处罚', en: 'Administrative Penalties' },
          short: { zh: '行政处罚', en: 'Penalties' },
          hint: '行政处罚记录：决定书文号、处罚事由、处罚结果、处罚机关、处罚日期',
          riskSeverity: 'medium',
        },
      });

      const DIMENSION_KEYS = Object.freeze(Object.keys(DIMENSIONS));

      const REPORT_PRESETS = Object.freeze({
        basic: Object.freeze(['basic_info', 'shareholders', 'executives']),
        ownership: Object.freeze(['basic_info', 'shareholders', 'executives', 'investments', 'changes']),
        risk: Object.freeze([
          'executed',
          'dishonest',
          'limit_consumption',
          'abnormal_operation',
          'serious_illegal',
          'admin_penalty',
        ]),
        full: DIMENSION_KEYS,
      });

      const REPORT_PRESET_KEYS = Object.freeze(Object.keys(REPORT_PRESETS));

      const PRESET_LABELS = Object.freeze({
        basic: { zh: '基础概览', en: 'Basic Profile' },
        ownership: { zh: '股权与变更', en: 'Ownership & Changes' },
        risk: { zh: '司法与经营风险', en: 'Judicial & Operating Risk' },
        full: { zh: '全维度尽调', en: 'Full Due Diligence' },
      });

      /** Return the localized display label for a dimension key. */
      function dimensionLabel(key, locale = 'zh') {
        if (typeof key !== 'string' || !Object.hasOwn(DIMENSIONS, key)) {
          return typeof key === 'string' && key !== '' ? key : '';
        }
        const entry = DIMENSIONS[key];
        return locale === 'en' ? entry.label.en : entry.label.zh;
      }

      /** Return the localized short name for a dimension key. */
      function dimensionShort(key, locale = 'zh') {
        if (typeof key !== 'string' || !Object.hasOwn(DIMENSIONS, key)) {
          return typeof key === 'string' && key !== '' ? key : '';
        }
        const entry = DIMENSIONS[key];
        return locale === 'en' ? entry.short.en : entry.short.zh;
      }

      /** Return the localized preset label for UI and report headings. */
      function presetLabel(preset, locale = 'zh') {
        if (typeof preset !== 'string' || !Object.hasOwn(PRESET_LABELS, preset)) {
          return typeof preset === 'string' ? preset : '';
        }
        const entry = PRESET_LABELS[preset];
        return locale === 'en' ? entry.en : entry.zh;
      }

      /**
       * Resolve a deduplicated, ordered list of dimension keys from an optional
       * preset name and/or explicit dimension array.
       */
      function resolveReportDimensions(preset, dimensions) {
        const hasPreset = typeof preset === 'string' && preset.trim() !== '';
        const hasDimensions = dimensions !== undefined;

        if (!hasPreset && !hasDimensions) {
          return [...REPORT_PRESETS.basic];
        }

        const ordered = [];
        const seen = new Set();
        const add = (key) => {
          if (!Object.hasOwn(DIMENSIONS, key)) {
            throw new Error(`不支持的 dimension“${key}”；可取值：${DIMENSION_KEYS.join('、')}。`);
          }
          if (!seen.has(key)) {
            seen.add(key);
            ordered.push(key);
          }
        };

        if (hasPreset) {
          const normalizedPreset = preset.trim();
          if (!Object.hasOwn(REPORT_PRESETS, normalizedPreset)) {
            throw new Error(`不支持的 preset“${preset}”；可取值：${REPORT_PRESET_KEYS.join('、')}。`);
          }
          for (const key of REPORT_PRESETS[normalizedPreset]) add(key);
        }

        if (hasDimensions) {
          if (!Array.isArray(dimensions)) {
            throw new Error('dimensions 必须是数组。');
          }
          for (const item of dimensions) {
            if (typeof item !== 'string' || item.trim() === '') {
              throw new Error('dimensions 中的每一项都必须是有效的维度名称。');
            }
            add(item.trim());
          }
        }

        if (ordered.length === 0) {
          throw new Error(`请至少指定一个有效维度或预设（${REPORT_PRESET_KEYS.join('、')}）。`);
        }

        return ordered;
      }

      return { DIMENSIONS, DIMENSION_KEYS, REPORT_PRESETS, REPORT_PRESET_KEYS, PRESET_LABELS, dimensionLabel, dimensionShort, presetLabel, resolveReportDimensions };
    },

    'src/client/i18n.js': function (__require) {
      /**
       * Client bilingual dictionaries and translator helpers.
       * Dimension and preset labels are derived directly from `src/shared/dimensions.js`.
       */

      const { LOCALE_NAMESPACE } = __require('src/shared/constants.js');
      const { DIMENSIONS, PRESET_LABELS } = __require('src/shared/dimensions.js');

      function buildDynamicEntries(locale) {
        const entries = {};
        for (const [key, spec] of Object.entries(DIMENSIONS)) {
          entries[`dim.${key}`] = spec.label[locale];
        }
        for (const [key, labels] of Object.entries(PRESET_LABELS)) {
          entries[`preset.${key}`] = labels[locale];
        }
        return entries;
      }

      const DICT = {
        en: {
          ...buildDynamicEntries('en'),
          'status.loading': 'Reading configuration…',
          'status.configured': 'Configured',
          'status.missing': 'No API key yet',
          'status.error': 'Load failed',
          'source.credential': 'Harness credentials',
          'source.credentialEnv': 'Harness credentials (env)',
          'source.config': 'plugin config',
          'source.none': 'none',
          keyLabel: 'API key',
          keyPlaceholder: 'Paste the personal API key generated in Fengniao',
          showKey: 'Show API key input',
          hideKey: 'Hide API key input',
          save: 'Save',
          saving: 'Saving…',
          test: 'Test connection',
          testing: 'Testing…',
          clear: 'Remove key',
          confirmClearAction: 'Confirm remove',
          cancel: 'Cancel',
          clearing: 'Removing…',
          retry: 'Retry',
          saved: 'API key saved.',
          cleared: 'API key removed.',
          testOk: 'Saved key verified',
          testDraftOk: 'Draft key verified (not saved yet)',
          loadFailed: 'The configuration route is unreachable. Retry after the web host finishes starting.',
          invalidDraft: 'Paste a complete API key first.',
          overrideConfigNotice:
            'An explicit config.apiKey in cordis.patch.yml currently overrides the Harness credential store.',
          overrideEnvNotice:
            'Currently using a Harness environment-layer credential. Save a key here to store a local override.',
          hintStorage:
            'Save your API key to the local Harness credential store. Only a masked suffix is displayed.',
          hintGenerate:
            'Generate the key in Fengniao Web under Account settings → API Key; the full key is shown once.',
          endpoint: 'Endpoint',
          quota: 'Each live dimension request consumes one Fengniao daily quota call (cached hits are free).',
          'tool.search': 'Fengniao search',
          'tool.dimension': 'Fengniao dimension',
          'tool.report': 'Fengniao dossier',
          'tool.preparing': 'Preparing…',
          'tool.running': 'running',
          'tool.failed': 'failed',
          'tool.stopped': 'Stopped',
          'tool.stoppedNote': 'This call was stopped before it produced a complete result.',
          'tool.keyword': 'Keyword',
          'tool.entid': 'entid',
          'tool.company': 'Company',
          'tool.dimensionLabel': 'Dimension',
          'tool.preset': 'Preset',
          'tool.summary': 'Summary',
          'tool.apiCode': 'API code',
          'tool.state': 'State',
          'tool.hits': 'matches',
          'tool.hitsUnit': 'companies',
          'tool.records': 'records',
          'tool.dimensionsUnit': 'dimensions',
          'tool.withRecords': 'with records',
          'tool.cached': 'cached',
          'tool.dataReturned': 'Data returned',
          'tool.truncated': 'Showing top records only.',
          'tool.noRecords': 'No records found.',
          'tool.emptyDimensions': 'No records in',
          'tool.skipped': 'Skipped',
          'tool.failedSection': 'Failed',
          'tool.output': 'Output',
          'tool.errorOutput': 'Error',
          'tool.seeResult': 'Full data is in the model-facing result.',
          'tool.spilledWithInspect': 'Showing a summary; use Inspect below for the full result.',
          'tool.spilledNoInspect': 'Showing a summary; full result was saved to disk.',
          inspect: 'Inspect',
          'tool.legalRep': 'Legal Rep',
          'tool.regDate': 'Est.',
          'tool.creditCode': 'Credit Code',
        },
        zh: {
          ...buildDynamicEntries('zh'),
          'status.loading': '正在读取配置…',
          'status.configured': '已配置',
          'status.missing': '尚未配置 API Key',
          'status.error': '读取失败',
          'source.credential': 'Harness 凭据库',
          'source.credentialEnv': 'Harness 凭据库（环境变量）',
          'source.config': '插件配置',
          'source.none': '无',
          keyLabel: 'API Key',
          keyPlaceholder: '粘贴风鸟 Web 端生成的个人 API Key',
          showKey: '显示输入的 API Key',
          hideKey: '隐藏输入的 API Key',
          save: '保存',
          saving: '保存中…',
          test: '测试连接',
          testing: '测试中…',
          clear: '清除 Key',
          confirmClearAction: '确认清除',
          cancel: '取消',
          clearing: '清除中…',
          retry: '重试',
          saved: 'API Key 已保存。',
          cleared: 'API Key 已清除。',
          testOk: '已保存 Key 连接正常',
          testDraftOk: '输入框 Key 验证正常（尚未保存）',
          loadFailed: '配置接口暂不可达，请稍后重试或刷新页面。',
          invalidDraft: '请先粘贴完整的 API Key。',
          overrideConfigNotice:
            '当前生效的是 profile 中 cordis.patch.yml 的 config.apiKey；如需改由插件页管理，请先移除该配置项。',
          overrideEnvNotice:
            '当前读取的是 Harness 环境变量层凭据；在此保存新 Key 可覆盖为本机凭据库存储。',
          hintStorage:
            'API Key 保存到本机 Harness 凭据库，页面只显示掩码和尾号。',
          hintGenerate:
            'Key 获取方式：风鸟 Web 端「账户设置 → API Key」生成个人 API Key，完整 Key 仅展示一次。',
          endpoint: '接口地址',
          quota: '每次实时维度查询消耗一次风鸟当日额度（命中短时缓存不消耗）。',
          'tool.search': '风鸟检索',
          'tool.dimension': '风鸟维度',
          'tool.report': '风鸟尽调报告',
          'tool.preparing': '准备中…',
          'tool.running': '执行中',
          'tool.failed': '失败',
          'tool.stopped': '已停止',
          'tool.stoppedNote': '本次调用已停止，没有完整结果。',
          'tool.keyword': '关键词',
          'tool.entid': 'entid',
          'tool.company': '企业主体',
          'tool.dimensionLabel': '维度',
          'tool.preset': '预设范围',
          'tool.summary': '查询汇总',
          'tool.apiCode': '接口码',
          'tool.state': '状态',
          'tool.hits': '匹配',
          'tool.hitsUnit': '家',
          'tool.records': '条记录',
          'tool.dimensionsUnit': '个维度',
          'tool.withRecords': '项有记录',
          'tool.cached': '缓存',
          'tool.dataReturned': '已返回数据',
          'tool.truncated': '仅展示部分摘要。',
          'tool.noRecords': '未查询到相关记录。',
          'tool.emptyDimensions': '无记录维度',
          'tool.skipped': '已跳过',
          'tool.failedSection': '查询失败',
          'tool.output': '输出',
          'tool.errorOutput': '错误',
          'tool.seeResult': '完整数据见模型输出。',
          'tool.spilledWithInspect': '仅展示部分摘要，完整结果可点下方「查看」。',
          'tool.spilledNoInspect': '仅展示部分摘要，完整结果已保存到文件。',
          inspect: '查看',
          'tool.legalRep': '法代',
          'tool.regDate': '成立',
          'tool.creditCode': '信用代码',
        },
      };

      /** Best-effort locale detection from the browser document or navigator. */
      function detectLocale() {
        try {
          const lang = (document.documentElement.lang || navigator.language || 'en').toLowerCase();
          return lang.startsWith('zh') ? 'zh' : 'en';
        } catch {
          return 'en';
        }
      }

      /** Local dictionary fallback used when the host supplies no translator or returns the raw key. */
      function fallbackTranslate(key) {
        const dict = DICT[detectLocale()] ?? DICT.en;
        return dict[key] ?? DICT.en[key] ?? key;
      }

      /** Wrap the page's bound translator `t` with our local bilingual dictionary fallback. */
      function makeTranslator(bound) {
        if (typeof bound !== 'function') return fallbackTranslate;
        return (key) => {
          let value;
          try {
            value = bound(key);
          } catch {
            return fallbackTranslate(key);
          }
          return typeof value !== 'string' || value === '' || value === key || value === `${LOCALE_NAMESPACE}.${key}`
            ? fallbackTranslate(key)
            : value;
        };
      }

      return { DICT, detectLocale, fallbackTranslate, makeTranslator };
    },

    'src/client/api.js': function (__require) {
      /**
       * Same-origin HTTP client for the Plugins page configuration card.
       */

      const { CSRF_HEADER, CSRF_HEADER_VALUE, ROUTE_PREFIX } = __require('src/shared/constants.js');

      /** Call one same-origin plugin configuration route (`GET /settings`, `POST /settings`, `POST /test`). */
      async function requestSettings(path, body) {
        const headers = {
          accept: 'application/json',
          [CSRF_HEADER]: CSRF_HEADER_VALUE,
        };
        const options = { cache: 'no-store', credentials: 'same-origin', headers };
        if (body !== undefined) {
          headers['content-type'] = 'application/json';
          options.method = 'POST';
          options.body = JSON.stringify(body);
        }
        const response = await fetch(`${ROUTE_PREFIX}${path}`, options);
        const httpMessage = `HTTP ${response.status}`;
        let payload;
        try {
          payload = await response.json();
        } catch {
          throw new Error(httpMessage);
        }
        if (!response.ok || payload?.ok !== true) {
          const message = payload?.error || payload?.msg || httpMessage;
          const code = typeof payload?.apiCode === 'number' ? ` · code ${payload.apiCode}` : '';
          throw new Error(`${message}${code}`);
        }
        return payload;
      }

      return { requestSettings };
    },

    'src/client/icons.js': function (__require) {
      /**
       * 16x16 1px-stroke outline icons matching DSH's built-in tool rows.
       */

      const { TOOL_NAMES } = __require('src/shared/constants.js');

      function outlineIcon(h, nodes, size, className, key) {
        return h(
          'svg',
          {
            width: size,
            height: size,
            viewBox: '0 0 16 16',
            fill: 'none',
            xmlns: 'http://www.w3.org/2000/svg',
            'aria-hidden': 'true',
            strokeWidth: 1,
            className,
            key,
          },
          ...nodes,
        );
      }

      function outlinePath(h, d, extra) {
        return h('path', { d, stroke: 'currentColor', ...(extra === undefined ? {} : extra) });
      }

      function chevronIcon(h, open, className, key) {
        return outlineIcon(
          h,
          [
            open
              ? outlinePath(h, 'M12 10L8.70711 6.70711C8.31658 6.31658 7.68342 6.31658 7.29289 6.70711L4 10')
              : outlinePath(h, 'M4 6L7.29289 9.29289C7.68342 9.68342 8.31658 9.68342 8.70711 9.29289L12 6'),
          ],
          14,
          className,
          key,
        );
      }

      function toolIcon(h, toolName) {
        if (toolName === TOOL_NAMES.search) {
          return outlineIcon(
            h,
            [
              outlinePath(
                h,
                'M6.58727 11.8586C9.55061 11.8586 11.9529 9.45637 11.9529 6.49304C11.9529 3.5297 9.55061 1.12744 6.58727 1.12744C3.62394 1.12744 1.22168 3.5297 1.22168 6.49304C1.22168 9.45637 3.62394 11.8586 6.58727 11.8586Z',
              ),
              outlinePath(h, 'M10.2991 10.3933L14.7783 14.8725'),
            ],
            14,
          );
        }
        if (toolName === TOOL_NAMES.report) {
          return outlineIcon(
            h,
            [
              outlinePath(h, 'M3.5 2.5h6.5L12.5 5v8.5h-9z', { strokeLinejoin: 'round' }),
              outlinePath(h, 'M5.5 7.5h5M5.5 10h5', { strokeLinecap: 'round' }),
            ],
            14,
          );
        }
        return outlineIcon(
          h,
          [
            outlinePath(h, 'M6 3.5h7.5M6 8h7.5M6 12.5h7.5', { strokeLinecap: 'round' }),
            outlinePath(h, 'M2.6 3.5h.01M2.6 8h.01M2.6 12.5h.01', { strokeLinecap: 'round' }),
          ],
          14,
        );
      }

      function eyeIcon(h, visible) {
        if (visible) {
          return outlineIcon(
            h,
            [
              outlinePath(h, 'M1.5 8s2.3-4.2 6.5-4.2S14.5 8 14.5 8s-2.3 4.2-6.5 4.2S1.5 8 1.5 8Z'),
              outlinePath(h, 'M8 9.8a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6Z'),
            ],
            14,
          );
        }
        return outlineIcon(
          h,
          [
            outlinePath(h, 'M2 2l12 12', { strokeLinecap: 'round' }),
            outlinePath(h, 'M6.2 4.1A6.6 6.6 0 0 1 8 3.8c4.2 0 6.5 4.2 6.5 4.2a11.3 11.3 0 0 1-2.2 2.7'),
            outlinePath(h, 'M4 5.7A11.4 11.4 0 0 0 1.5 8s2.3 4.2 6.5 4.2c1.1 0 2-.2 2.9-.6'),
          ],
          14,
        );
      }

      return { outlineIcon, outlinePath, chevronIcon, toolIcon, eyeIcon };
    },

    'src/client/settings-card.js': function (__require) {
      /**
       * Plugins page API-key configuration card.
       */

      const { requestSettings } = __require('src/client/api.js');
      const { makeTranslator } = __require('src/client/i18n.js');
      const { eyeIcon } = __require('src/client/icons.js');

      let nextInputId = 0;

      /** Build the SettingsCard and StatusChip components bound to React. */
      function createSettingsCard(React) {
        const h = React.createElement;

        function useSettingsCard() {
          const [phase, setPhase] = React.useState('loading');
          const [status, setStatus] = React.useState(null);
          const [busy, setBusy] = React.useState('');
          const [notice, setNotice] = React.useState(null);
          const mounted = React.useRef(true);
          const loadSeq = React.useRef(0);
          const busyRef = React.useRef(false);

          const applyStatus = React.useCallback((next) => {
            if (!mounted.current) return;
            loadSeq.current += 1;
            setStatus(next);
            setPhase('ready');
          }, []);

          const load = React.useCallback(async () => {
            const seq = loadSeq.current + 1;
            loadSeq.current = seq;
            try {
              const next = await requestSettings('/settings');
              if (!mounted.current || seq !== loadSeq.current) return;
              applyStatus(next);
            } catch {
              if (!mounted.current || seq !== loadSeq.current) return;
              setPhase('error');
            }
          }, [applyStatus]);

          const retry = React.useCallback(() => {
            if (mounted.current) setPhase('loading');
            void load();
          }, [load]);

          React.useEffect(() => {
            mounted.current = true;
            void load();
            return () => {
              mounted.current = false;
            };
          }, [load]);

          const run = React.useCallback(
            async (kind, request, describe) => {
              if (!mounted.current || busyRef.current) return;
              busyRef.current = true;
              setBusy(kind);
              setNotice(null);
              try {
                const result = await request();
                if (!mounted.current) return;
                setNotice(describe(result));
                if (typeof result.configured === 'boolean') applyStatus(result);
              } catch (error) {
                if (!mounted.current) return;
                setNotice({ tone: 'error', text: error instanceof Error ? error.message : String(error) });
              } finally {
                busyRef.current = false;
                if (mounted.current) setBusy('');
              }
            },
            [applyStatus],
          );

          return { phase, status, busy, notice, setNotice, retry, run };
        }

        function StatusChip({ t, phase, status }) {
          if (phase === 'error') {
            return h('span', { className: 'fcs_chip', 'data-tone': 'warn' }, t('status.error'));
          }
          if (status === null || status === undefined) {
            return h('span', { className: 'fcs_chip', 'data-tone': 'muted' }, t('status.loading'));
          }
          if (status.configured !== true) {
            return h('span', { className: 'fcs_chip', 'data-tone': 'muted' }, t('status.missing'));
          }
          const source = t(`source.${status.source ?? 'none'}`);
          const hint = typeof status.hint === 'string' && status.hint !== '' ? ` ${status.hint}` : '';
          return h('span', { className: 'fcs_chip', 'data-tone': 'ok' }, `${t('status.configured')} · ${source}${hint}`);
        }

        return function FengniaoConfigCard(props) {
          const t = React.useMemo(() => makeTranslator(props?.t), [props?.t]);
          const { phase, status, busy, notice, setNotice, retry, run } = useSettingsCard();
          const [draft, setDraft] = React.useState('');
          const [revealDraft, setRevealDraft] = React.useState(false);
          const [confirmingClear, setConfirmingClear] = React.useState(false);
          const idRef = React.useRef(null);
          if (idRef.current === null) {
            nextInputId += 1;
            idRef.current = `fcs-api-key-${nextInputId}`;
          }
          const inputId = idRef.current;

          const ready = phase === 'ready' && status !== null;
          const configured = ready && status.configured === true;
          const trimmedDraft = draft.trim();

          const save = React.useCallback(() => {
            if (trimmedDraft === '') {
              setNotice({ tone: 'error', text: t('invalidDraft') });
              return;
            }
            setConfirmingClear(false);
            void run(
              'save',
              () => requestSettings('/settings', { apiKey: trimmedDraft }),
              () => {
                setDraft('');
                setRevealDraft(false);
                return { tone: 'ok', text: t('saved') };
              },
            );
          }, [trimmedDraft, run, setNotice, t]);

          const test = React.useCallback(() => {
            setConfirmingClear(false);
            const body = trimmedDraft !== '' ? { apiKey: trimmedDraft } : {};
            void run(
              'test',
              () => requestSettings('/test', body),
              (result) => {
                const label = result.source === 'input' ? t('testDraftOk') : t('testOk');
                return {
                  tone: 'ok',
                  text: `${label} · HTTP ${result.httpStatus} · ${result.latencyMs}ms`,
                };
              },
            );
          }, [trimmedDraft, run, t]);

          const clear = React.useCallback(() => {
            setConfirmingClear(false);
            void run(
              'clear',
              () => requestSettings('/settings', { clear: true }),
              () => ({ tone: 'ok', text: t('cleared') }),
            );
          }, [run, t]);

          const canSave = ready && trimmedDraft !== '' && busy === '';
          const canTest = ready && (trimmedDraft !== '' || configured) && busy === '';
          const hasStoredKey = ready && (status.hasStoredCredential === true || status.source === 'credential');

          return h(
            'div',
            { className: 'fcs_card' },
            h(
              'div',
              { className: 'fcs_header' },
              h('span', { className: 'fcs_title' }, '风鸟企业查询', h('span', { className: 'fcs_titleEn' }, ' · Fengniao')),
              h(StatusChip, { t, phase, status: ready ? status : null }),
            ),
            phase === 'error'
              ? h(
                  'div',
                  { className: 'fcs_banner', 'data-tone': 'error' },
                  h('span', null, t('loadFailed')),
                  h(
                    'button',
                    { type: 'button', className: 'fcs_button', onClick: retry },
                    t('retry'),
                  ),
                )
              : null,
            ready && status.source === 'config'
              ? h('div', { className: 'fcs_banner' }, t('overrideConfigNotice'))
              : ready && status.source === 'credentialEnv'
                ? h('div', { className: 'fcs_banner' }, t('overrideEnvNotice'))
                : null,
            h(
              'div',
              { className: 'fcs_field' },
              h('label', { className: 'fcs_fieldLabel', htmlFor: inputId }, t('keyLabel')),
              h(
                'div',
                { className: 'fcs_inputWrap' },
                h('input', {
                  id: inputId,
                  className: 'fcs_input',
                  type: revealDraft ? 'text' : 'password',
                  value: draft,
                  autoComplete: 'off',
                  spellCheck: false,
                  placeholder: t('keyPlaceholder'),
                  disabled: busy !== '' || !ready,
                  onChange: (event) => {
                    setDraft(event.target.value);
                    if (confirmingClear) setConfirmingClear(false);
                    if (notice !== null && notice.tone === 'error') setNotice(null);
                  },
                  onKeyDown: (event) => {
                    if (event.key === 'Enter' && canSave) save();
                  },
                }),
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'fcs_eyeBtn',
                    'aria-label': t(revealDraft ? 'hideKey' : 'showKey'),
                    title: t(revealDraft ? 'hideKey' : 'showKey'),
                    disabled: !ready || busy !== '',
                    onClick: () => setRevealDraft((current) => !current),
                  },
                  eyeIcon(h, revealDraft),
                ),
              ),
            ),
            h(
              'div',
              { className: 'fcs_actions' },
              h(
                'button',
                { type: 'button', className: 'fcs_button fcs_primary', disabled: !canSave, onClick: save },
                busy === 'save' ? t('saving') : t('save'),
              ),
              h(
                'button',
                { type: 'button', className: 'fcs_button', disabled: !canTest, onClick: test },
                busy === 'test' ? t('testing') : t('test'),
              ),
              hasStoredKey && !confirmingClear
                ? h(
                    'button',
                    {
                      type: 'button',
                      className: 'fcs_button fcs_danger',
                      disabled: busy !== '',
                      onClick: () => setConfirmingClear(true),
                    },
                    busy === 'clear' ? t('clearing') : t('clear'),
                  )
                : null,
              hasStoredKey && confirmingClear
                ? [
                    h(
                      'button',
                      {
                        key: 'confirm',
                        type: 'button',
                        className: 'fcs_button fcs_danger',
                        disabled: busy !== '',
                        onClick: clear,
                      },
                      busy === 'clear' ? t('clearing') : t('confirmClearAction'),
                    ),
                    h(
                      'button',
                      {
                        key: 'cancel',
                        type: 'button',
                        className: 'fcs_button',
                        disabled: busy !== '',
                        onClick: () => setConfirmingClear(false),
                      },
                      t('cancel'),
                    ),
                  ]
                : null,
            ),
            notice !== null
              ? h('div', { className: 'fcs_notice', 'data-tone': notice.tone }, notice.text)
              : null,
            h('p', { className: 'fcs_hint' }, t('hintStorage')),
            h('p', { className: 'fcs_hint' }, t('hintGenerate')),
            h(
              'p',
              { className: 'fcs_meta' },
              `${t('endpoint')}: ${ready ? status.baseUrl : '—'} · ${t('quota')}`,
            ),
          );
        };
      }

      return { createSettingsCard };
    },

    'src/client/styles.js': function (__require) {
      /**
       * Stylesheet for settings and conversation tool cards.
       * Strict constraint: use ONLY verified DSH host CSS custom properties and ZERO
       * literal hex/rgb/hsl colors so light/dark host themes always match seamlessly.
       */

      const CSS = `
      .fcs_card{gap:8px;display:grid;max-width:100%}
      .fcs_header{align-items:center;justify-content:space-between;gap:12px;display:flex;flex-wrap:wrap}
      .fcs_title{color:var(--dsw-alias-label-primary);font-weight:500;font-size:13px;line-height:20px}
      .fcs_titleEn{color:var(--dsw-alias-label-tertiary);font-weight:400}
      .fcs_chip{box-sizing:border-box;border-radius:999px;color:var(--dsw-alias-label-tertiary);background:var(--dsw-alias-interactive-bg-hover);white-space:nowrap;font-size:11px;line-height:18px;padding:1px 8px;border:none}
      .fcs_chip[data-tone=ok]{color:var(--dsw-alias-state-success-primary)}
      .fcs_chip[data-tone=warn]{color:var(--dsw-alias-state-warn-primary)}
      .fcs_chip[data-tone=muted]{color:var(--dsw-alias-label-tertiary)}
      .fcs_field{gap:6px;display:grid}
      .fcs_fieldLabel{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}
      .fcs_inputWrap{position:relative;display:flex;align-items:center}
      .fcs_input{box-sizing:border-box;width:100%;border-radius:var(--dsw-radius-sm);border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:20px;padding:6px 34px 6px 10px}
      .fcs_input:focus{outline:none;border-color:var(--dsw-alias-brand-primary)}
      .fcs_input::placeholder{color:var(--dsw-alias-label-tertiary)}
      .fcs_input:disabled{opacity:.6}
      .fcs_eyeBtn{position:absolute;right:6px;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:none;border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer}
      .fcs_eyeBtn:hover:enabled{color:var(--dsw-alias-label-primary)}
      .fcs_eyeBtn:disabled{cursor:default;opacity:.5}
      .fcs_actions{align-items:center;gap:8px;display:flex;flex-wrap:wrap;margin-top:2px}
      .fcs_button{box-sizing:border-box;border-radius:var(--dsw-radius-sm);color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-interactive-bg-hover);border:none;cursor:pointer;font:inherit;font-size:12px;line-height:18px;padding:4px 12px}
      .fcs_button:hover:enabled{color:var(--dsw-alias-label-primary)}
      .fcs_button:disabled{cursor:default;opacity:.5}
      .fcs_primary{color:var(--dsw-alias-label-primary);font-weight:500}
      .fcs_danger{color:var(--dsw-alias-state-error-primary)}
      .fcs_banner{border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-state-warn-primary);font-size:12px;line-height:1.5;padding:6px 10px}
      .fcs_banner[data-tone=error]{color:var(--dsw-alias-state-error-primary);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
      .fcs_notice{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);word-break:break-word}
      .fcs_notice[data-tone=ok]{color:var(--dsw-alias-state-success-primary)}
      .fcs_notice[data-tone=error]{color:var(--dsw-alias-state-error-primary)}
      .fcs_hint{color:var(--dsw-alias-label-tertiary);margin:0;font-size:11px;line-height:1.6}
      .fcs_meta{color:var(--dsw-alias-label-tertiary);margin:0;font-size:11px;line-height:1.6;word-break:break-all}
      .fct_root{display:flex;flex-direction:column}
      .fct_visuallyHidden{clip:rect(0 0 0 0);white-space:nowrap;width:1px;height:1px;position:absolute;overflow:hidden}
      .fct_disclosure{display:flex;flex-direction:column;width:100%;min-width:0}
      .fct_headRow{display:flex;align-items:center;min-width:0}
      .fct_row{flex:1 1 auto;position:relative;overflow:hidden;display:flex;align-items:center;height:calc(24px + var(--dsh-content-font-delta,0px));min-width:0;color:var(--dsw-alias-label-tertiary);transition:color .1s ease}
      .fct_row[data-expandable]{cursor:pointer}
      .fct_row:hover{color:var(--dsw-alias-label-secondary)}
      .fct_leading{position:relative;flex:none;width:calc(16px + var(--dsh-content-font-delta,0px));height:calc(16px + var(--dsh-content-font-delta,0px));display:inline-flex;align-items:center;justify-content:center;margin-right:6px;padding:0;border:none;background:none;color:inherit}
      .fct_leading svg:not([data-state]){width:calc(14px + var(--dsh-content-font-delta,0px));height:calc(14px + var(--dsh-content-font-delta,0px))}
      .fct_iconIdle{display:inline-flex;opacity:1;transition:opacity .1s ease}
      .fct_chevronHover{position:absolute;inset:0;margin:auto;opacity:0;transition:opacity .1s ease}
      .fct_row:hover .fct_iconIdle{opacity:0}
      .fct_row:hover .fct_chevronHover{opacity:1}
      .fct_headTitle{flex:none;font-weight:400;font-size:var(--dsh-content-font-size-secondary,13px);line-height:calc(24px + var(--dsh-content-font-delta,0px));color:inherit}
      .fct_sep{background:var(--dsw-alias-label-caption);border-radius:1px;flex:none;display:block;width:2px;height:2px;margin:0 8px}
      .fct_headSummary{text-overflow:ellipsis;white-space:nowrap;min-width:0;font-size:var(--dsh-content-font-size-secondary,13px);line-height:calc(24px + var(--dsh-content-font-delta,0px));flex:auto;overflow:hidden}
      .fct_headSuffix{white-space:nowrap;font-size:var(--dsh-content-font-size-secondary,13px);line-height:calc(24px + var(--dsh-content-font-delta,0px));flex:none;margin-left:4px}
      .fct_errorSummary{color:var(--dsw-alias-state-error-primary)}.fct_stoppedSummary{color:var(--dsw-alias-state-warn-label)}
      .fct_shimmer{position:relative;display:inline-grid;width:max-content;max-width:100%;min-width:0;vertical-align:top;color:inherit}
      .fct_shimmerContent{display:flex;align-items:center;min-width:0}
      .fct_shimmerText{color:inherit}
      .fct_shimmerText[data-shimmer-text]:after{content:attr(data-shimmer-text)}
      .fct_shimmerDecoration{position:absolute;inset:0;overflow:clip;pointer-events:none;user-select:none}
      .fct_shimmerSweep{position:absolute;inset:0;overflow:hidden;color:var(--dsw-alias-label-shimmer);mask-image:linear-gradient(105deg,transparent 0%,black 40% 60%,transparent 100%);transform:translate(-100%);animation:fct-sweep 1.5s steps(48,end) .3s infinite}
      .fct_shimmerSweep *{color:inherit!important}
      .fct_shimmerSweep [data-shimmer-decoration]{background:currentColor}
      .fct_shimmerHighlight{width:100%;height:100%;transform:translate(100%);animation:fct-highlight 1.5s steps(48,end) .3s infinite}
      @keyframes fct-sweep{0%{transform:translate(-100%)}66.6667%,to{transform:translate(100%)}}
      @keyframes fct-highlight{0%{transform:translate(100%)}66.6667%,to{transform:translate(-100%)}}
      @media(prefers-reduced-motion:reduce){.fct_row,.fct_inspectFallback{transition:none}.fct_shimmerDecoration{display:none}.fct_shimmerSweep,.fct_shimmerHighlight{animation:none}}
      .fct_bodyWrap{flex-direction:column;display:flex;min-width:0}
      .fct_detailsCard{border:.5px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-markdown-code-block);color:var(--dsw-alias-label-secondary);font:var(--dsw-font-xs-13);margin:4px 0 4px 4px;overflow:hidden}
      .fct_detailsList{max-height:360px;margin:0;padding:0;list-style:none;overflow-y:auto}
      .fct_detailsItem{margin:0;padding:10px 14px}
      .fct_detailsItem+.fct_detailsItem{border-top:.5px solid var(--dsw-alias-border-l2)}
      .fct_detailsHeading{flex-wrap:wrap;align-items:baseline;gap:8px;display:flex}
      .fct_detailsText{white-space:pre-wrap;overflow-wrap:anywhere;flex:1;min-width:0;color:var(--dsw-alias-label-primary)}
      .fct_detailsFields{margin:0}
      .fct_detailsHeading+.fct_detailsFields{margin-top:6px}
      .fct_detailsField{grid-template-columns:6.5em minmax(0,1fr);gap:12px;display:grid}
      .fct_detailsField+.fct_detailsField{margin-top:4px}
      .fct_detailsField dt{color:var(--dsw-alias-label-caption)}
      .fct_detailsField dd{white-space:pre-wrap;overflow-wrap:anywhere;margin:0}
      .fct_detailsSubtitle{color:var(--dsw-alias-label-tertiary);overflow-wrap:anywhere;margin-top:3px;font-size:12px}
      .fct_detailsDescription{color:var(--dsw-alias-label-caption);white-space:pre-wrap;overflow-wrap:anywhere;margin:6px 0 0}
      .fct_detailsBadge{color:var(--dsw-alias-label-caption);flex:none;align-items:center;gap:5px;font-size:12px;display:inline-flex}
      .fct_detailsBadge:before{content:"";corner-shape:round;background:currentColor;border-radius:50%;width:5px;height:5px}
      .fct_detailsBadge[data-tone=info]{color:var(--dsw-alias-state-business-primary)}
      .fct_detailsBadge[data-tone=success]{color:var(--dsw-alias-state-success-primary)}
      .fct_detailsBadge[data-tone=warning]{color:var(--dsw-alias-state-warn-primary)}
      .fct_detailsBadge[data-tone=error]{color:var(--dsw-alias-state-error-primary)}
      .fct_detailsPath{min-width:0;color:inherit;font:inherit;text-align:start;overflow-wrap:anywhere;cursor:pointer;background:0 0;border:none;flex:1;padding:0}
      .fct_detailsPath:hover{text-decoration:underline}
      .fct_detailsPath:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:3px}
      .fct_sectionGroup{display:flex;flex-direction:column;gap:8px}
      .fct_subItem{padding-top:6px;border-top:.5px dashed var(--dsw-alias-border-l2)}
      .fct_inspectFallback{display:inline-flex;align-self:flex-start;align-items:center;gap:4px;margin:4px 0 2px 4px;padding:2px 8px;border:.5px solid var(--dsw-alias-border-l1);border-radius:999px;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-base);font:inherit;font-size:11px;line-height:16px;cursor:pointer;transition:opacity 100ms ease}
      @media(hover:hover){.fct_root[data-inspect-scope]:not(:hover) .fct_inspectFallback:not(:focus-visible){opacity:0}.fct_inspectFallback:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}}
      .fct_inspectFallback:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
      .fct_ioCard{border:.5px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-markdown-code-block);font:var(--dsw-font-markdown-code-block-small);flex-direction:column;margin:4px 0 4px 4px;display:flex}
      .fct_ioSection{grid-template-columns:max-content 1fr;align-items:baseline;column-gap:14px;max-height:150px;padding:12px 16px;display:grid;overflow-y:auto}
      .fct_ioSection::-webkit-scrollbar-thumb{border-radius:var(--dsw-radius-sm);background-clip:padding-box;border:2px solid transparent}
      .fct_ioSection::-webkit-scrollbar-track{margin:6px 0}
      .fct_ioLabel{color:var(--dsw-alias-label-caption);align-self:start;position:sticky;top:0}
      .fct_ioText{white-space:pre-wrap;word-break:break-word;min-width:0;color:var(--dsw-alias-label-secondary)}
      .fct_ioText[data-error]{color:var(--dsw-alias-state-error-primary)}
      .fct_mono{font-family:var(--ds-font-family-code)}
      .fct_note{white-space:pre-wrap;overflow-wrap:anywhere;font:var(--dsw-font-xs-13);color:var(--dsw-alias-label-tertiary);margin:4px 0 4px 4px}
      .fct_note[data-tone=warn]{color:var(--dsw-alias-state-warn-primary)}
      .fct_pre{white-space:pre-wrap;overflow-wrap:anywhere;font-family:var(--ds-font-family-code);font-size:12px;line-height:1.55;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-base);border:.5px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-sm);padding:8px 10px;margin:6px 0 0;max-height:240px;overflow:auto}
      `;

      return { CSS };
    },

    'src/shared/company.js': function (__require) {
      /**
       * Pure domain helpers for Fengniao (Riskbird) envelopes, candidates, and records.
       */

      const CONTAINER_KEYS = ['apiData', 'result', 'data', 'records', 'list', 'items', 'rows'];
      const COUNT_KEYS = ['totalCount', 'total', 'count'];
      const META_KEYS = new Set([
        ...CONTAINER_KEYS,
        ...COUNT_KEYS,
        'page',
        'pageNum',
        'pageNo',
        'pageSize',
        'size',
        'pages',
        'totalPage',
        'totalPages',
        'hasNext',
        'hasMore',
        'code',
        'msg',
        'message',
        'success',
      ]);
      const COMPANY_NAME_KEYS = ['entName', 'entname', 'companyName', 'company_name', 'ent_name'];

      function isMetadataOnlyObject(obj) {
        return Object.keys(obj).every((key) => META_KEYS.has(key));
      }

      /** True when `value` is a non-null, non-array object. */
      function isPlainObject(value) {
        return value !== null && typeof value === 'object' && !Array.isArray(value);
      }

      /**
       * Strictly parse a finite number. Unlike `Number(value)`, rejects `null`,
       * booleans, arrays, objects, and blank strings (all of which coerce to 0).
       */
      function toFiniteNumber(value) {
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
      function clipText(value, max) {
        const str = value === null || value === undefined ? '' : String(value);
        const chars = Array.from(str);
        return chars.length <= max ? str : `${chars.slice(0, max).join('')}…`;
      }

      /** Extract integer upstream status code or `null` when absent/invalid. */
      function extractApiCode(payload) {
        if (!isPlainObject(payload)) return null;
        const code = toFiniteNumber(payload.code);
        return code !== null && Number.isInteger(code) ? code : null;
      }

      /**
       * Upstream failure check. `success: false` is authoritative, while code 9999
       * (key/quota) and 8888 (entid/args) indicate failure even without `success`.
       */
      function isApiFailure(payload) {
        if (isPlainObject(payload) && payload.success === false) return true;
        const code = extractApiCode(payload);
        return code === 9999 || code === 8888;
      }

      /**
       * Pick the first non-empty string (or finite number) matching any alias on a
       * plain record. Performs exact lookup first, then case/separator-insensitive.
       */
      function pickField(record, aliases) {
        if (!isPlainObject(record)) return undefined;
        for (const key of aliases) {
          if (!Object.hasOwn(record, key)) continue;
          const value = record[key];
          if (typeof value === 'string' && value.trim() !== '') return value.trim();
          if (typeof value === 'number' && Number.isFinite(value)) return String(value);
        }
        const normalizedMap = new Map();
        for (const key of Object.keys(record)) {
          const value = record[key];
          const isPopulated =
            (typeof value === 'string' && value.trim() !== '') ||
            (typeof value === 'number' && Number.isFinite(value));
          if (!isPopulated) continue;
          const normalized = key.toLowerCase().replace(/[_-]/gu, '');
          if (!normalizedMap.has(normalized)) normalizedMap.set(normalized, value);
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
      function candidateRecords(data) {
        if (Array.isArray(data)) return data;
        if (isPlainObject(data)) {
          for (const key of ['list', 'items', 'records', 'rows', 'apiData', 'data', 'result']) {
            if (Array.isArray(data[key])) return data[key];
          }
          return extractList(data) ?? [];
        }
        return [];
      }

      /** Normalize one search candidate while keeping the raw record lossless. */
      function normalizeCandidate(record) {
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

      /** Read a non-negative integer total count field from an object if present. */
      function readTotalCount(obj) {
        for (const key of COUNT_KEYS) {
          if (!Object.hasOwn(obj, key)) continue;
          const n = toFiniteNumber(obj[key]);
          if (n !== null && Number.isInteger(n) && n >= 0) return n;
        }
        return null;
      }

      /** Unwrap nested payload envelopes up to depth 3 to find an inner array. */
      function extractList(data) {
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
      function extractObject(data) {
        const seen = new Set();
        let current = data;
        for (let depth = 0; depth < 3; depth += 1) {
          if (Array.isArray(current) && current.length === 1 && isPlainObject(current[0])) {
            current = current[0];
          }
          if (!isPlainObject(current) || seen.has(current)) return null;
          seen.add(current);
          let next = null;
          let sawNonObjectContainer = false;
          for (const key of ['apiData', 'result', 'data']) {
            if (!Object.hasOwn(current, key)) continue;
            const candidate = current[key];
            if (isPlainObject(candidate)) {
              next = candidate;
              break;
            }
            if (Array.isArray(candidate) && candidate.length === 1 && isPlainObject(candidate[0])) {
              next = candidate[0];
              break;
            }
            if (candidate === null || candidate === undefined || Array.isArray(candidate)) {
              sawNonObjectContainer = true;
            }
          }
          if (next === null) {
            return sawNonObjectContainer && isMetadataOnlyObject(current) ? null : current;
          }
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
      function dimensionState(data) {
        const seen = new Set();
        const walk = (value, depth) => {
          if (value === null || value === undefined) return 'empty';
          if (Array.isArray(value)) return value.length === 0 ? 'empty' : 'records';
          if (!isPlainObject(value) || depth > 3 || seen.has(value)) return 'unknown';
          seen.add(value);

          let sawNullContainer = false;
          for (const key of CONTAINER_KEYS) {
            if (!Object.hasOwn(value, key)) continue;
            const inner = value[key];
            if (inner === null || inner === undefined) {
              sawNullContainer = true;
              continue;
            }
            if (Array.isArray(inner)) return inner.length === 0 ? 'empty' : 'records';
            if (isPlainObject(inner)) {
              const nestedList = extractList(inner);
              if (nestedList !== null) return nestedList.length === 0 ? 'empty' : 'records';
              if (Object.keys(inner).length === 0) return 'empty';
              if (CONTAINER_KEYS.some((k) => Object.hasOwn(inner, k))) {
                const nestedState = walk(inner, depth + 1);
                if (nestedState !== 'unknown') return nestedState;
              }
              const innerTotal = readTotalCount(inner);
              if (innerTotal !== null && Object.keys(inner).every((k) => COUNT_KEYS.includes(k))) {
                return innerTotal === 0 ? 'empty' : 'records';
              }
              return 'records';
            }
            return 'unknown';
          }

          const total = readTotalCount(value);
          if (total !== null) return total === 0 ? 'empty' : 'records';
          if (sawNullContainer && isMetadataOnlyObject(value)) return 'empty';

          return Object.keys(value).length === 0 ? 'empty' : 'unknown';
        };

        return walk(data, 0);
      }

      /**
       * Compute a bounded record count for list payloads, returning `null` for
       * single-object profiles (e.g. basic_info) or opaque objects so UI cards never
       * print a fabricated `0 条记录`.
       */
      function countRecords(data) {
        const seen = new Set();
        const walk = (value, depth) => {
          if (value === null || value === undefined) return 0;
          if (Array.isArray(value)) return value.length;
          if (!isPlainObject(value) || depth > 3 || seen.has(value)) return null;
          seen.add(value);

          const outerTotal = readTotalCount(value);
          let sawNonNullContainer = false;
          let sawNullContainer = false;

          for (const key of CONTAINER_KEYS) {
            if (!Object.hasOwn(value, key)) continue;
            const inner = value[key];
            if (inner === null || inner === undefined) {
              sawNullContainer = true;
              continue;
            }
            sawNonNullContainer = true;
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

          if (!sawNonNullContainer && outerTotal !== null) return outerTotal;
          if (!sawNonNullContainer && sawNullContainer && isMetadataOnlyObject(value)) return 0;
          return Object.keys(value).length === 0 ? 0 : null;
        };

        return walk(data, 0);
      }

      /**
       * Extract the subject company name ONLY when the payload itself represents a
       * single company profile object — never from rows of a related-entity list.
       */
      function payloadCompanyName(data) {
        if (!isPlainObject(data)) return '';
        for (const candidate of [data.apiData, data.result, data.data, data]) {
          if (!isPlainObject(candidate)) continue;
          const found = pickField(candidate, COMPANY_NAME_KEYS);
          if (found !== undefined) return found;
        }
        return '';
      }

      /** Map a Chinese company registration/risk status to a card badge tone. */
      function statusTone(status) {
        if (typeof status !== 'string') return undefined;
        const trimmed = status.trim();
        if (trimmed === '') return undefined;
        if (/注销|吊销|迁出|停业|撤销|废止|责令关闭|严重违法|失信|被执行|限制/u.test(trimmed)) return 'error';
        if (/非正常|不正常|异常|警示|清算|停产|暂停|歇业/u.test(trimmed)) return 'warning';
        if (/存续|在营|开业|正常|在业/u.test(trimmed)) return 'success';
        return 'info';
      }

      return { isPlainObject, toFiniteNumber, clipText, extractApiCode, isApiFailure, pickField, candidateRecords, normalizeCandidate, extractList, extractObject, dimensionState, countRecords, payloadCompanyName, statusTone };
    },

    'src/shared/preview.js': function (__require) {
      /**
       * Structured preview extractors for all 11 Fengniao dimensions.
       * Produces bounded, UI-ready cards with graceful generic fallbacks so users
       * see structured facts instead of raw JSON walls.
       */

      const { clipText, extractList, extractObject, isPlainObject, pickField, statusTone } = __require('src/shared/company.js');
      const { PREVIEW_MAX_ITEMS } = __require('src/shared/constants.js');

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
      function buildDimensionPreview(dimension, data, options = {}) {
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

      return { buildDimensionPreview };
    },

    'src/client/legacy-parser.js': function (__require) {
      /**
       * Block parsing and backward-compatible recovery for legacy (v1/v2 meta-less)
       * search and dimension session logs.
       */

      const { countRecords, dimensionState } = __require('src/shared/company.js');

      function blockArgs(block) {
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

      function blockText(block) {
        const content = block !== null && block !== undefined && Array.isArray(block.content) ? block.content : [];
        return content
          .filter((entry) => entry !== null && typeof entry === 'object' && entry.type === 'text' && typeof entry.text === 'string')
          .map((entry) => entry.text)
          .join('\n');
      }

      function blockMeta(block) {
        const meta = block === null || block === undefined ? undefined : block.meta;
        return meta !== null && typeof meta === 'object' && !Array.isArray(meta) && typeof meta.kind === 'string'
          ? meta
          : null;
      }

      function blockError(block) {
        return blockText(block).replace(/^Error:\s*/u, '');
      }

      function isSpilledBlock(block) {
        return /Full formatted result stored at|结果已落盘/u.test(blockText(block));
      }

      function extractInlineJson(text) {
        const fence = /```json\r?\n([\s\S]*?)\r?\n```/u.exec(text);
        if (fence === null) return null;
        try {
          return JSON.parse(fence[1]);
        } catch {
          return null;
        }
      }

      /** Rebuild a search card model from a legacy (meta-less) render text. */
      function parseSearchText(text) {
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
      function parseDimensionText(text) {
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

      return { blockArgs, blockText, blockMeta, blockError, isSpilledBlock, extractInlineJson, parseSearchText, parseDimensionText };
    },

    'src/client/primitives.js': function (__require) {
      /**
       * Shared DSH-style UI primitives for tool cards.
       */

      function cellValue(value) {
        if (value === null || value === undefined) return '—';
        const text = String(value).trim();
        return text === '' ? '—' : text;
      }

      function headText(h, masked, className, value, key) {
        const shared = `fct_shimmerText ${className}`;
        return masked
          ? h('span', { key, className: shared, 'data-shimmer-text': value })
          : h('span', { key, className: shared }, value);
      }

      function shimmerLine(h, props) {
        const active = props.active === true;
        return h(
          'span',
          { className: 'fct_shimmer', 'data-shimmer': active ? '' : undefined },
          h('span', { className: 'fct_shimmerContent' }, props.render(false)),
          active
            ? h(
                'span',
                { className: 'fct_shimmerDecoration', 'aria-hidden': 'true', inert: '' },
                h(
                  'span',
                  { className: 'fct_shimmerSweep' },
                  h('span', { className: 'fct_shimmerContent fct_shimmerHighlight' }, props.render(true)),
                ),
              )
            : null,
        );
      }

      function fieldList(h, fields) {
        const rows = (fields ?? [])
          .filter((field) => field !== null && field !== undefined)
          .map((field, index) => {
            const raw = field.value;
            const isBlank = raw === null || raw === undefined || (typeof raw === 'string' && raw.trim() === '');
            const renderedValue = isBlank
              ? '—'
              : field.mono === true && typeof raw === 'string'
                ? h('span', { className: 'fct_mono' }, raw.trim())
                : raw;
            return h(
              'div',
              { key: index, className: 'fct_detailsField' },
              h('dt', null, field.label),
              h('dd', null, renderedValue),
            );
          });
        return rows.length === 0 ? null : h('dl', { className: 'fct_detailsFields' }, ...rows);
      }

      function detailHeading(h, text, options) {
        const settings = options === undefined ? {} : options;
        const inner = settings.mono === true && typeof text === 'string' ? h('span', { className: 'fct_mono' }, text) : text;
        const title =
          typeof settings.action === 'function'
            ? h('button', { type: 'button', className: 'fct_detailsPath', title: settings.title, onClick: settings.action }, inner)
            : h('span', { className: 'fct_detailsText' }, inner);
        return h(
          'div',
          { className: 'fct_detailsHeading' },
          title,
          settings.badge === undefined
            ? null
            : h('span', { className: 'fct_detailsBadge', 'data-tone': settings.badge.tone }, settings.badge.label),
        );
      }

      function detailSubtitle(h, text) {
        return h('div', { className: 'fct_detailsSubtitle' }, text);
      }

      function detailDescription(h, text) {
        return h('div', { className: 'fct_detailsDescription' }, text);
      }

      function detailsCard(h, items) {
        const rows = items.filter((nodes) => nodes.filter((node) => node !== null && node !== undefined).length > 0);
        if (rows.length === 0) return null;
        return h(
          'div',
          { className: 'fct_detailsCard' },
          h(
            'ul',
            { className: 'fct_detailsList' },
            ...rows.map((nodes, index) =>
              h(
                'li',
                { key: index, className: 'fct_detailsItem' },
                ...nodes.filter((node) => node !== null && node !== undefined),
              ),
            ),
          ),
        );
      }

      function ioCard(h, label, text, isError) {
        return h(
          'div',
          { className: 'fct_ioCard' },
          h(
            'div',
            { className: 'fct_ioSection' },
            h('span', { className: 'fct_ioLabel' }, label),
            h('span', { className: 'fct_ioText', 'data-error': isError ? 'true' : undefined }, text),
          ),
        );
      }

      function cardNote(h, text, tone) {
        return h('div', { className: 'fct_note', 'data-tone': tone }, text);
      }

      return { cellValue, headText, shimmerLine, fieldList, detailHeading, detailSubtitle, detailDescription, detailsCard, ioCard, cardNote };
    },

    'src/client/tool-views.js': function (__require) {
      /**
       * Conversation tool-call cards for:
       *   - fengniao_search_company
       *   - fengniao_company_dimension
       *   - fengniao_company_report
       */

      const { clipText, countRecords, payloadCompanyName, statusTone } = __require('src/shared/company.js');
      const { TOOL_NAMES } = __require('src/shared/constants.js');
      const { DIMENSIONS, PRESET_LABELS } = __require('src/shared/dimensions.js');
      const { buildDimensionPreview } = __require('src/shared/preview.js');
      const { chevronIcon, toolIcon } = __require('src/client/icons.js');
      const { makeTranslator } = __require('src/client/i18n.js');
      const { blockArgs, blockError, blockMeta, blockText, isSpilledBlock, parseDimensionText, parseSearchText } = __require('src/client/legacy-parser.js');
      const { cardNote, cellValue, detailDescription, detailHeading, detailSubtitle, detailsCard, fieldList, headText, ioCard, shimmerLine } = __require('src/client/primitives.js');

      function toolTitle(t, toolName) {
        if (toolName === TOOL_NAMES.search) return t('tool.search');
        if (toolName === TOOL_NAMES.dimension) return t('tool.dimension');
        if (toolName === TOOL_NAMES.report) return t('tool.report');
        return toolName;
      }

      function safeJson(value) {
        try {
          return JSON.stringify(value, null, 2);
        } catch {
          return null;
        }
      }

      function resolveDimensionLabel(t, dimension, rawLabel) {
        const hasKnown = typeof dimension === 'string' && Object.hasOwn(DIMENSIONS, dimension);
        if (hasKnown) return t(`dim.${dimension}`);
        if (typeof rawLabel === 'string' && rawLabel !== '') return rawLabel;
        return typeof dimension === 'string' && dimension !== '' ? dimension : '';
      }

      function resolvePresetLabel(t, preset) {
        if (typeof preset !== 'string') return '';
        const trimmed = preset.trim();
        if (trimmed === '') return '';
        return Object.hasOwn(PRESET_LABELS, trimmed) ? t(`preset.${trimmed}`) : trimmed;
      }

      function resolvePendingHint(t, toolName, args) {
        if (args === null) return '';
        if (toolName === TOOL_NAMES.search) return typeof args.keyword === 'string' ? args.keyword : '';
        if (toolName === TOOL_NAMES.report) {
          if (typeof args.companyName === 'string' && args.companyName.trim() !== '') return args.companyName.trim();
          const presetText = resolvePresetLabel(t, args.preset);
          if (presetText !== '') return presetText;
          if (Array.isArray(args.dimensions) && args.dimensions.length > 0) {
            return `${args.dimensions.length} ${t('tool.dimensionsUnit')}`;
          }
          return t('preset.basic');
        }
        return typeof args.dimension === 'string' && Object.hasOwn(DIMENSIONS, args.dimension)
          ? t(`dim.${args.dimension}`)
          : (args.dimension ?? '');
      }

      function toolHead(t, toolName, model) {
        if (toolName === TOOL_NAMES.search) {
          const keyword = typeof model.query === 'string' ? model.query : '';
          const count = Number.isFinite(model.count) ? model.count : 0;
          const baseSuffix = [t('tool.hits'), String(count), t('tool.hitsUnit')].filter((p) => p !== '').join(' ');
          return {
            summary: keyword === '' ? '' : clipText(keyword, 72),
            suffix: model.cached ? `${baseSuffix} · ${t('tool.cached')}` : baseSuffix,
          };
        }

        if (toolName === TOOL_NAMES.report) {
          const subject =
            typeof model.companyName === 'string' && model.companyName !== ''
              ? model.companyName
              : typeof model.entid === 'string'
                ? model.entid
                : t('tool.report');
          const summary = model.summary ?? {};
          const total = Number.isFinite(summary.total) ? summary.total : (model.sections?.length ?? 0);
          const ok = Number.isFinite(summary.succeeded) ? summary.succeeded : 0;
          const hits = Number.isFinite(summary.withRecords) ? summary.withRecords : 0;
          const parts = [`${ok}/${total} ${t('tool.dimensionsUnit')}`];
          if (hits > 0) parts.push(`${hits} ${t('tool.withRecords')}`);
          return {
            summary: clipText(subject, 72),
            suffix: parts.join(' · '),
          };
        }

        const label = resolveDimensionLabel(t, model.dimension, model.label);
        const companyName =
          typeof model.companyName === 'string' && model.companyName !== ''
            ? model.companyName
            : model.dimension === 'basic_info'
              ? payloadCompanyName(model.data)
              : '';
        const records = Number.isInteger(model.recordCount)
          ? model.recordCount
          : model.data !== undefined && model.data !== null
            ? countRecords(model.data)
            : null;
        const countText =
          model.state === 'empty'
            ? `0 ${t('tool.records')}`
            : records !== null && records > 0
              ? `${records} ${t('tool.records')}`
              : '';

        if (companyName === '') {
          return { summary: label, suffix: countText };
        }
        const suffixParts = [clipText(label, 24)];
        if (countText !== '') suffixParts.push(countText);
        return {
          summary: clipText(companyName, 72),
          suffix: clipText(suffixParts.join(' · '), 60),
        };
      }

      function searchBody(h, t, model) {
        const candidates = Array.isArray(model.candidates) ? model.candidates : [];
        const items = [
          [
            fieldList(h, [
              { label: t('tool.keyword'), value: model.query },
              model.cached ? { label: t('tool.state'), value: t('tool.cached') } : null,
            ]),
          ],
        ];

        for (const candidate of candidates) {
          const target = candidate !== null && typeof candidate === 'object' ? candidate : {};
          const status = typeof target.status === 'string' && target.status !== '' ? target.status : '';
          const subParts = [];
          if (typeof target.legalRep === 'string' && target.legalRep !== '') {
            subParts.push(`${t('tool.legalRep')}: ${target.legalRep}`);
          }
          if (typeof target.regDate === 'string' && target.regDate !== '') {
            subParts.push(`${t('tool.regDate')}: ${target.regDate}`);
          }
          if (typeof target.creditCode === 'string' && target.creditCode !== '') {
            subParts.push(`${t('tool.creditCode')}: ${target.creditCode}`);
          }
          items.push([
            detailHeading(
              h,
              cellValue(target.name),
              status === '' ? undefined : { badge: { label: status, tone: statusTone(status) } },
            ),
            subParts.length === 0 ? null : detailSubtitle(h, subParts.join(' · ')),
          ]);
        }

        if (candidates.length === 0) items.push([detailDescription(h, t('tool.noRecords'))]);
        return [detailsCard(h, items)];
      }

      function renderPreviewItems(h, t, preview, suppressTruncatedNote = false, headingLabel) {
        if (preview === null || preview === undefined) return [];
        if (preview.layout === 'fields') {
          const heading =
            typeof preview.status === 'string' && preview.status !== ''
              ? detailHeading(h, headingLabel ?? t('dim.basic_info'), {
                  badge: { label: preview.status, tone: preview.statusTone },
                })
              : null;
          return [[heading, fieldList(h, preview.fields)]];
        }
        if (preview.layout === 'list' && Array.isArray(preview.items)) {
          const rows = preview.items.map((item) => [
            detailHeading(
              h,
              cellValue(item.title),
              typeof item.badge === 'string' && item.badge !== ''
                ? { badge: { label: item.badge, tone: item.badgeTone } }
                : undefined,
            ),
            typeof item.subtitle === 'string' && item.subtitle !== '' ? detailSubtitle(h, item.subtitle) : null,
            Array.isArray(item.fields) && item.fields.length > 0 ? fieldList(h, item.fields) : null,
          ]);
          if (preview.truncated === true && !suppressTruncatedNote) {
            rows.push([detailDescription(h, t('tool.truncated'))]);
          }
          return rows;
        }
        return [];
      }

      function dimensionBody(h, t, model, args, { spilled = false, hasInspect = false } = {}) {
        const request = args !== null && typeof args === 'object' ? args : {};
        const entid = typeof request.entid === 'string' ? request.entid : '';
        const companyName =
          typeof model.companyName === 'string' && model.companyName !== ''
            ? model.companyName
            : model.dimension === 'basic_info'
              ? payloadCompanyName(model.data)
              : '';
        const label = resolveDimensionLabel(t, model.dimension, model.label);
        const records = Number.isInteger(model.recordCount)
          ? model.recordCount
          : model.data !== undefined && model.data !== null
            ? countRecords(model.data)
            : null;

        const stateText =
          model.state === 'empty'
            ? t('tool.noRecords')
            : records !== null && records > 0
              ? `${records} ${t('tool.records')}`
              : t('tool.dataReturned');

        const metaFields = [
          { label: t('tool.dimensionLabel'), value: label },
          companyName !== ''
            ? { label: t('tool.company'), value: companyName }
            : entid !== ''
              ? { label: t('tool.entid'), value: entid, mono: true }
              : null,
          { label: t('tool.state'), value: stateText },
          model.cached ? { label: t('tool.cached'), value: '✓' } : null,
        ];

        const items = [
          [
            fieldList(h, metaFields),
            typeof model.message === 'string' && model.message !== '' ? detailDescription(h, model.message) : null,
          ],
        ];

        const preview =
          model.state === 'empty'
            ? null
            : model.preview ?? (model.data !== undefined && model.data !== null ? buildDimensionPreview(model.dimension, model.data) : null);

        if (preview !== null) {
          items.push(...renderPreviewItems(h, t, preview, spilled, label));
        }

        if (preview === null && model.state !== 'empty') {
          const rawJson = model.data === undefined || model.data === null ? null : safeJson(model.data);
          if (rawJson !== null) {
            items.push([h('pre', { key: 'payload', className: 'fct_pre' }, clipText(rawJson, 6000))]);
            if (!spilled && (model.truncated === true || Array.from(rawJson).length > 6000)) {
              items.push([detailDescription(h, t('tool.truncated'))]);
            }
          } else if (!spilled) {
            items.push([detailDescription(h, t('tool.seeResult'))]);
          }
        }

        if (spilled && model.state !== 'empty') {
          items.push([detailDescription(h, t(hasInspect ? 'tool.spilledWithInspect' : 'tool.spilledNoInspect'))]);
        }

        return [detailsCard(h, items)];
      }

      function reportSectionBadge(t, section) {
        if (section.status === 'skipped') return { label: t('tool.skipped'), tone: 'warning' };
        if (section.status === 'error') return { label: t('tool.failedSection'), tone: 'error' };
        if (
          section.preview?.layout === 'fields' &&
          typeof section.preview.status === 'string' &&
          section.preview.status !== ''
        ) {
          return { label: section.preview.status, tone: section.preview.statusTone ?? 'info' };
        }
        const risk =
          typeof section.dimension === 'string' && Object.hasOwn(DIMENSIONS, section.dimension)
            ? DIMENSIONS[section.dimension].riskSeverity
            : null;
        const countLabel =
          Number.isInteger(section.recordCount) && section.recordCount > 0
            ? `${section.recordCount} ${t('tool.records')}`
            : t('tool.dataReturned');
        const tone = risk === 'high' ? 'error' : risk === 'medium' ? 'warning' : 'info';
        return { label: countLabel, tone };
      }

      function reportBody(h, t, model, { spilled = false, hasInspect = false } = {}) {
        const sections = Array.isArray(model.sections) ? model.sections : [];
        const summary = model.summary ?? {};
        const companyName = typeof model.companyName === 'string' ? model.companyName : '';
        const entid = typeof model.entid === 'string' ? model.entid : '';
        const presetText = resolvePresetLabel(t, model.preset);

        const overviewFields = [
          companyName !== ''
            ? { label: t('tool.company'), value: companyName }
            : entid !== ''
              ? { label: t('tool.entid'), value: entid, mono: true }
              : null,
          presetText !== '' ? { label: t('tool.preset'), value: presetText } : null,
          {
            label: t('tool.summary'),
            value: `${summary.succeeded ?? 0}/${summary.total ?? sections.length} ${t('tool.dimensionsUnit')} · ${summary.withRecords ?? 0} ${t('tool.withRecords')}`,
          },
        ];

        const items = [[fieldList(h, overviewFields)]];
        const emptyLabels = [];

        for (const section of sections) {
          const label = resolveDimensionLabel(t, section.dimension, section.label);
          if (section.status === 'ok' && section.state === 'empty') {
            emptyLabels.push(label);
            continue;
          }

          if (section.status !== 'ok') {
            items.push([
              detailHeading(h, label, { badge: reportSectionBadge(t, section) }),
              typeof section.error === 'string' && section.error !== '' ? detailSubtitle(h, section.error) : null,
            ]);
            continue;
          }

          const nodes = [detailHeading(h, label, { badge: reportSectionBadge(t, section) })];
          if (typeof section.message === 'string' && section.message !== '') {
            nodes.push(detailDescription(h, section.message));
          }
          const preview = section.preview;
          if (preview?.layout === 'fields') {
            nodes.push(fieldList(h, preview.fields));
          } else if (preview?.layout === 'list' && Array.isArray(preview.items)) {
            const subItems = preview.items.map((item, idx) =>
              h(
                'div',
                { key: idx, className: idx > 0 ? 'fct_subItem' : undefined },
                detailHeading(
                  h,
                  cellValue(item.title),
                  typeof item.badge === 'string' && item.badge !== ''
                    ? { badge: { label: item.badge, tone: item.badgeTone } }
                    : undefined,
                ),
                typeof item.subtitle === 'string' && item.subtitle !== '' ? detailSubtitle(h, item.subtitle) : null,
                Array.isArray(item.fields) && item.fields.length > 0 ? fieldList(h, item.fields) : null,
              ),
            );
            nodes.push(h('div', { className: 'fct_sectionGroup' }, ...subItems));
            if (preview.truncated && !spilled) {
              nodes.push(detailDescription(h, t('tool.truncated')));
            }
          }
          items.push(nodes);
        }

        if (emptyLabels.length > 0) {
          items.push([
            detailHeading(h, t('tool.emptyDimensions')),
            detailSubtitle(h, emptyLabels.join(' · ')),
          ]);
        }

        if (spilled) {
          items.push([detailDescription(h, t(hasInspect ? 'tool.spilledWithInspect' : 'tool.spilledNoInspect'))]);
        }

        return [detailsCard(h, items)];
      }

      function pendingBody(h, t, toolName, args) {
        const request = args !== null && typeof args === 'object' ? args : {};
        if (toolName === TOOL_NAMES.search) {
          return [
            detailsCard(h, [
              [
                fieldList(h, [
                  {
                    label: t('tool.keyword'),
                    value:
                      typeof request.keyword === 'string' && request.keyword !== ''
                        ? request.keyword
                        : t('tool.preparing'),
                  },
                ]),
              ],
            ]),
          ];
        }
        if (toolName === TOOL_NAMES.report) {
          const presetText = resolvePresetLabel(t, request.preset);
          const presetVal =
            presetText !== ''
              ? presetText
              : Array.isArray(request.dimensions)
                ? request.dimensions.map((d) => resolveDimensionLabel(t, d, '')).join(' · ')
                : t('preset.basic');
          const hasCompany = typeof request.companyName === 'string' && request.companyName.trim() !== '';
          return [
            detailsCard(h, [
              [
                fieldList(h, [
                  { label: t('tool.preset'), value: presetVal },
                  hasCompany
                    ? { label: t('tool.company'), value: request.companyName.trim() }
                    : { label: t('tool.entid'), value: request.entid, mono: true },
                ]),
              ],
            ]),
          ];
        }
        const hasCompany = typeof request.companyName === 'string' && request.companyName.trim() !== '';
        return [
          detailsCard(h, [
            [
              fieldList(h, [
                {
                  label: t('tool.dimensionLabel'),
                  value: resolveDimensionLabel(t, request.dimension, ''),
                },
                hasCompany
                  ? { label: t('tool.company'), value: request.companyName.trim() }
                  : { label: t('tool.entid'), value: request.entid, mono: true },
              ]),
            ],
          ]),
        ];
      }

      /**
       * Fallback Inspect button used only on older DSH clients that do not export
       * `@deepseek-ai/dsh-client-ui-primitives/client`.
       */
      function createInspectFallback(h) {
        return function InspectFallback({ label, onClick }) {
          return h(
            'button',
            {
              type: 'button',
              className: 'fct_inspectFallback',
              onClick,
            },
            h(
              'svg',
              {
                width: 12,
                height: 12,
                viewBox: '0 0 16 16',
                fill: 'none',
                stroke: 'currentColor',
                strokeWidth: 1.3,
                strokeLinecap: 'round',
                strokeLinejoin: 'round',
                'aria-hidden': 'true',
              },
              h('path', { d: 'M5 4.5 1.5 8 5 11.5 M11 4.5 14.5 8 11 11.5 M9.4 3.5 6.6 12.5' }),
            ),
            label,
          );
        };
      }

      /**
       * Create the DSH tool-call row component bound to the host's React instance.
       */
      function createFengniaoToolRow(React, HostInspectButton) {
        const h = React.createElement;
        const InspectBtn = typeof HostInspectButton === 'function' ? HostInspectButton : createInspectFallback(h);

        function useLocalDisclosure() {
          const [expanded, setExpanded] = React.useState(false);
          return { expanded, toggle: () => setExpanded((current) => !current) };
        }

        return function FengniaoToolRow(props) {
          const bound = props === null || props === undefined ? undefined : props.t;
          const t = React.useMemo(() => makeTranslator(bound), [bound]);
          const block = props === null || props === undefined ? undefined : props.block;
          const phase = props === null || props === undefined ? undefined : props.phase;
          const toolName = props === null || props === undefined || typeof props.toolName !== 'string' ? '' : props.toolName;

          const preparing = phase === 'preparing';
          const pending = phase !== 'result';
          const interrupted = !pending && block !== null && block !== undefined && block.error?.code === 'interrupted';
          const failed = !pending && block !== null && block !== undefined && block.isError === true && !interrupted;

          const args = React.useMemo(() => blockArgs(block), [block]);
          const meta = React.useMemo(
            () => (pending || failed || interrupted ? null : blockMeta(block)),
            [block, pending, failed, interrupted],
          );
          const model = React.useMemo(() => {
            if (pending || failed || interrupted) return null;
            const text = blockText(block);
            if (meta !== null) {
              if (toolName === TOOL_NAMES.dimension && (meta.data === undefined || meta.data === null)) {
                const parsed = parseDimensionText(text);
                if (parsed !== null && parsed.data !== null) return { ...meta, data: parsed.data };
              }
              return meta;
            }
            if (toolName === TOOL_NAMES.search) return parseSearchText(text);
            if (toolName === TOOL_NAMES.dimension) return parseDimensionText(text);
            return null;
          }, [pending, failed, interrupted, meta, block, toolName]);

          const inspect = props !== null && props !== undefined && typeof props.inspect === 'function' ? props.inspect : undefined;
          const spilled = !pending && !failed && meta !== null && isSpilledBlock(block);
          const head = React.useMemo(() => {
            if (pending) {
              const hint = resolvePendingHint(t, toolName, args);
              return {
                summary: hint !== '' ? clipText(hint, 72) : t(preparing ? 'tool.preparing' : 'tool.running'),
                suffix: '',
              };
            }
            if (interrupted) {
              const hint = resolvePendingHint(t, toolName, args);
              return {
                summary: hint !== '' ? clipText(hint, 72) : t('tool.stopped'),
                suffix: '',
              };
            }
            if (failed) return { summary: clipText(blockError(block), 120), suffix: '' };
            if (model === null) return { summary: clipText(blockText(block), 140), suffix: '' };
            return toolHead(t, toolName, model);
          }, [pending, preparing, interrupted, failed, args, model, t, toolName, block]);

          const disclosureHook = React.useRef(null);
          if (disclosureHook.current === null) {
            const ownerHook =
              props !== null && props !== undefined && typeof props.useDisclosure === 'function' ? props.useDisclosure : null;
            disclosureHook.current = ownerHook === null ? useLocalDisclosure : ownerHook;
          }
          const disclosure = disclosureHook.current();

          const expandable = !preparing;
          const expanded = expandable && disclosure.expanded === true;
          const toggle = () => {
            if (typeof disclosure.toggle === 'function') disclosure.toggle();
          };
          const onRowKeyDown = (event) => {
            if (event.key !== 'Enter' && event.key !== ' ') return;
            event.preventDefault();
            toggle();
          };

          const state = pending ? (preparing ? 'preparing' : 'running') : interrupted ? 'stopped' : failed ? 'error' : 'ok';
          const statusText = pending
            ? t(preparing ? 'tool.preparing' : 'tool.running')
            : interrupted
              ? t('tool.stopped')
              : failed
                ? t('tool.failed')
                : null;
          const title = toolTitle(t, toolName);
          const summaryClass = interrupted
            ? 'fct_headSummary fct_stoppedSummary'
            : failed
              ? 'fct_headSummary fct_errorSummary'
              : 'fct_headSummary';

          const renderHead = (masked) => {
            const nodes = [headText(h, masked, 'fct_headTitle', title, 'title')];
            const summaryText = head.summary !== '' ? head.summary : head.suffix;
            if (summaryText !== '') {
              nodes.push(h('span', { key: 'sep', className: 'fct_sep', 'data-shimmer-decoration': '', 'aria-hidden': true }));
              nodes.push(headText(h, masked, summaryClass, summaryText, 'summary'));
            }
            if (head.summary !== '' && head.suffix !== '') {
              nodes.push(headText(h, masked, 'fct_headSuffix', head.suffix, 'suffix'));
            }
            return nodes;
          };

          let bodyNodes = [];
          if (expanded) {
            const bodyFlags = { spilled, hasInspect: inspect !== undefined };
            if (interrupted) bodyNodes = [cardNote(h, t('tool.stoppedNote'), 'warn')];
            else if (failed) bodyNodes = [ioCard(h, t('tool.errorOutput'), clipText(blockError(block), 1600), true)];
            else if (pending) bodyNodes = pendingBody(h, t, toolName, args);
            else if (model !== null) {
              if (toolName === TOOL_NAMES.search) bodyNodes = searchBody(h, t, model);
              else if (toolName === TOOL_NAMES.report) bodyNodes = reportBody(h, t, model, bodyFlags);
              else bodyNodes = dimensionBody(h, t, model, args, bodyFlags);
            } else {
              bodyNodes = [ioCard(h, t('tool.output'), clipText(blockText(block), 1600), false)];
            }
            if (inspect !== undefined) {
              bodyNodes.push(h(InspectBtn, { key: 'inspect', label: t('inspect'), onClick: inspect }));
            }
          }

          return h(
            'div',
            { className: 'fct_root', 'data-inspect-scope': '', 'data-tool': toolName, 'data-state': state },
            statusText === null ? null : h('span', { className: 'fct_visuallyHidden' }, statusText),
            h(
              'div',
              { className: 'fct_disclosure', 'data-open': expanded ? '' : undefined },
              h(
                'div',
                { className: 'fct_headRow', 'data-disclosure-header': '' },
                h(
                  'div',
                  {
                    className: 'fct_row',
                    'data-disclosure-row': '',
                    'data-expandable': expandable ? '' : undefined,
                    role: expandable ? 'button' : undefined,
                    tabIndex: expandable ? 0 : undefined,
                    'aria-expanded': expandable ? expanded : undefined,
                    onClick: expandable ? toggle : undefined,
                    onKeyDown: expandable ? onRowKeyDown : undefined,
                  },
                  h(
                    'span',
                    { className: 'fct_leading' },
                    expandable && !expanded
                      ? [
                          h('span', { key: 'glyph', className: 'fct_iconIdle' }, toolIcon(h, toolName)),
                          chevronIcon(h, false, 'fct_chevronHover', 'chevron'),
                        ]
                      : expanded
                        ? chevronIcon(h, true)
                        : toolIcon(h, toolName),
                  ),
                  shimmerLine(h, { active: pending, render: renderHead }),
                ),
              ),
              expanded
                ? h('div', { className: 'fct_bodyWrap' }, ...bodyNodes.filter((node) => node !== null && node !== undefined))
                : null,
            ),
          );
        };
      }

      return { createFengniaoToolRow };
    },

    'src/client/entry.js': function (__require) {
      /**
       * Client plugin entry point: registers dictionaries, styles, the Plugins page
       * configuration card, and conversation tool-call rows for all 3 Fengniao tools.
       */

      const { ALL_TOOL_NAMES, LOCALE_NAMESPACE, PLUGIN_ID } = __require('src/shared/constants.js');
      const { DICT, fallbackTranslate } = __require('src/client/i18n.js');
      const { createSettingsCard } = __require('src/client/settings-card.js');
      const { CSS } = __require('src/client/styles.js');
      const { createFengniaoToolRow } = __require('src/client/tool-views.js');

      /** Build the DSH web plugin definition `{ inject, apply }` for a given React instance. */
      function createClientPlugin(React, InspectButton) {
        const FengniaoConfigCard = createSettingsCard(React);
        const FengniaoToolRow = createFengniaoToolRow(React, InspectButton);

        function apply(ctx) {
          if (typeof ctx.locale?.bind === 'function') {
            try {
              ctx.locale.bind(LOCALE_NAMESPACE);
            } catch {
              void fallbackTranslate;
            }
          }
          if (typeof ctx.locale?.register === 'function') {
            ctx.effect(
              () => ctx.locale.register(LOCALE_NAMESPACE, { en: DICT.en, zh: DICT.zh }),
              'fengniao: dictionaries',
            );
          }

          ctx.effect(() => {
            const tag = document.createElement('style');
            tag.dataset.plugin = PLUGIN_ID;
            tag.textContent = CSS;
            document.head.appendChild(tag);
            return () => {
              tag.remove();
            };
          }, 'fengniao: stylesheet');

          ctx.slots.inject('plugins.bundle.config', () =>
            ctx.slots.register(
              {
                name: 'plugins.bundle.config',
                key: PLUGIN_ID,
                locale: LOCALE_NAMESPACE,
              },
              FengniaoConfigCard,
            ),
          );

          for (const toolName of ALL_TOOL_NAMES) {
            ctx.slots.inject('tool.call.toolview', () =>
              ctx.slots.register(
                {
                  name: 'tool.call.toolview',
                  key: toolName,
                  locale: LOCALE_NAMESPACE,
                },
                FengniaoToolRow,
              ),
            );
          }
        }

        return {
          inject: ['slots', 'locale'],
          apply,
        };
      }

      return { createClientPlugin };
    }
    };
    const __cache = Object.create(null);
    function __require(id) {
      if (Object.hasOwn(__cache, id)) return __cache[id];
      const factory = __modules[id];
      if (typeof factory !== 'function') throw new Error(`Unknown bundled module: ${id}`);
      const exports = factory(__require);
      __cache[id] = exports;
      return exports;
    }
    const entry = __require('src/client/entry.js');
    return entry.createClientPlugin(React, InspectButton);
  },
});
