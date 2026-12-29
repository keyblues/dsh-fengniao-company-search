/**
 * Conversation tool-call cards for:
 *   - fengniao_search_company
 *   - fengniao_company_dimension
 *   - fengniao_company_report
 */

import { clipText, countRecords, payloadCompanyName, statusTone } from '../shared/company.js';
import { TOOL_NAMES } from '../shared/constants.js';
import { DIMENSIONS, PRESET_LABELS } from '../shared/dimensions.js';
import { buildDimensionPreview } from '../shared/preview.js';
import { chevronIcon, toolIcon } from './icons.js';
import { makeTranslator } from './i18n.js';
import {
  blockArgs,
  blockError,
  blockMeta,
  blockText,
  isSpilledBlock,
  parseDimensionText,
  parseSearchText,
} from './legacy-parser.js';
import {
  cardNote,
  cellValue,
  detailDescription,
  detailHeading,
  detailSubtitle,
  detailsCard,
  fieldList,
  headText,
  ioCard,
  shimmerLine,
} from './primitives.js';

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
export function createFengniaoToolRow(React, HostInspectButton) {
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
