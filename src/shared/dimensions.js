/**
 * Canonical catalog of Fengniao (Riskbird) company dimensions and report presets.
 * Shared between Host tools/renderers and Client UI/i18n so labels never drift.
 */

export const DIMENSIONS = Object.freeze({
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

export const DIMENSION_KEYS = Object.freeze(Object.keys(DIMENSIONS));

export const REPORT_PRESETS = Object.freeze({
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

export const REPORT_PRESET_KEYS = Object.freeze(Object.keys(REPORT_PRESETS));

export const PRESET_LABELS = Object.freeze({
  basic: { zh: '基础概览', en: 'Basic Profile' },
  ownership: { zh: '股权与变更', en: 'Ownership & Changes' },
  risk: { zh: '司法与经营风险', en: 'Judicial & Operating Risk' },
  full: { zh: '全维度尽调', en: 'Full Due Diligence' },
});

/** Return the localized display label for a dimension key. */
export function dimensionLabel(key, locale = 'zh') {
  if (typeof key !== 'string' || !Object.hasOwn(DIMENSIONS, key)) {
    return typeof key === 'string' && key !== '' ? key : '';
  }
  const entry = DIMENSIONS[key];
  return locale === 'en' ? entry.label.en : entry.label.zh;
}

/** Return the localized short name for a dimension key. */
export function dimensionShort(key, locale = 'zh') {
  if (typeof key !== 'string' || !Object.hasOwn(DIMENSIONS, key)) {
    return typeof key === 'string' && key !== '' ? key : '';
  }
  const entry = DIMENSIONS[key];
  return locale === 'en' ? entry.short.en : entry.short.zh;
}

/** Return the localized preset label for UI and report headings. */
export function presetLabel(preset, locale = 'zh') {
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
export function resolveReportDimensions(preset, dimensions) {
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
