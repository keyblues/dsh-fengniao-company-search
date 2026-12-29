/**
 * Shared DSH-style UI primitives for tool cards.
 */

export function cellValue(value) {
  if (value === null || value === undefined) return '—';
  const text = String(value).trim();
  return text === '' ? '—' : text;
}

export function headText(h, masked, className, value, key) {
  const shared = `fct_shimmerText ${className}`;
  return masked
    ? h('span', { key, className: shared, 'data-shimmer-text': value })
    : h('span', { key, className: shared }, value);
}

export function shimmerLine(h, props) {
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

export function fieldList(h, fields) {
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

export function detailHeading(h, text, options) {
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

export function detailSubtitle(h, text) {
  return h('div', { className: 'fct_detailsSubtitle' }, text);
}

export function detailDescription(h, text) {
  return h('div', { className: 'fct_detailsDescription' }, text);
}

export function detailsCard(h, items) {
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

export function ioCard(h, label, text, isError) {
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

export function cardNote(h, text, tone) {
  return h('div', { className: 'fct_note', 'data-tone': tone }, text);
}
