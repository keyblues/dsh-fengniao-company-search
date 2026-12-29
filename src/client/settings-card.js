/**
 * Plugins page API-key configuration card.
 */

import { requestSettings } from './api.js';
import { makeTranslator } from './i18n.js';
import { eyeIcon } from './icons.js';

let nextInputId = 0;

/** Build the SettingsCard and StatusChip components bound to React. */
export function createSettingsCard(React) {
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
