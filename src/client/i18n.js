/**
 * Client bilingual dictionaries and translator helpers.
 * Dimension and preset labels are derived directly from `src/shared/dimensions.js`.
 */

import { LOCALE_NAMESPACE } from '../shared/constants.js';
import { DIMENSIONS, PRESET_LABELS } from '../shared/dimensions.js';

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

export const DICT = {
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
export function detectLocale() {
  try {
    const lang = (document.documentElement.lang || navigator.language || 'en').toLowerCase();
    return lang.startsWith('zh') ? 'zh' : 'en';
  } catch {
    return 'en';
  }
}

/** Local dictionary fallback used when the host supplies no translator or returns the raw key. */
export function fallbackTranslate(key) {
  const dict = DICT[detectLocale()] ?? DICT.en;
  return dict[key] ?? DICT.en[key] ?? key;
}

/** Wrap the page's bound translator `t` with our local bilingual dictionary fallback. */
export function makeTranslator(bound) {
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
