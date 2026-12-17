/**
 * 16x16 1px-stroke outline icons matching DSH's built-in tool rows.
 */

import { TOOL_NAMES } from '../shared/constants.js';

export function outlineIcon(h, nodes, size, className, key) {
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

export function outlinePath(h, d, extra) {
  return h('path', { d, stroke: 'currentColor', ...(extra === undefined ? {} : extra) });
}

export function chevronIcon(h, open, className, key) {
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

export function toolIcon(h, toolName) {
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

export function eyeIcon(h, visible) {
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
