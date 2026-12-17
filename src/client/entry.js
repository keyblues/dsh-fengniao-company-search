/**
 * Client plugin entry point: registers dictionaries, styles, the Plugins page
 * configuration card, and conversation tool-call rows for all 3 Fengniao tools.
 */

import { ALL_TOOL_NAMES, LOCALE_NAMESPACE, PLUGIN_ID } from '../shared/constants.js';
import { DICT, fallbackTranslate } from './i18n.js';
import { createSettingsCard } from './settings-card.js';
import { CSS } from './styles.js';
import { createFengniaoToolRow } from './tool-views.js';

/** Build the DSH web plugin definition `{ inject, apply }` for a given React instance. */
export function createClientPlugin(React, InspectButton) {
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
