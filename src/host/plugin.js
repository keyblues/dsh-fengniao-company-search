/**
 * Cordis plugin assembly and reactive lifecycle management.
 */

import { LOG_TAG, PLUGIN_NAME } from '../shared/constants.js';
import { createRuntimeStore } from './cache.js';
import { normalizeConfig } from './config.js';
import { createFengniaoClient } from './fengniao-client.js';
import { registerRoutes } from './routes.js';
import { registerTools } from './tools.js';

export const name = PLUGIN_NAME;
export const inject = ['tools'];

function mountSettingsRoutes({ ctx, config, client, store }) {
  let registeredServer = null;
  let disposeCurrent = null;
  const mount = (hostCtx) => {
    const webServer = hostCtx.get('webServer');
    if (webServer === undefined || typeof webServer.register !== 'function') return;
    if (registeredServer === webServer) return;
    if (typeof disposeCurrent === 'function') {
      const prevDispose = disposeCurrent;
      disposeCurrent = null;
      registeredServer = null;
      prevDispose();
    }
    registeredServer = webServer;
    hostCtx.effect(() => {
      const disposeRoute = registerRoutes({
        ctx: hostCtx,
        webServer,
        config,
        client,
        store,
      });
      const cleanup = () => {
        if (registeredServer === webServer) registeredServer = null;
        if (disposeCurrent === cleanup) disposeCurrent = null;
        if (typeof disposeRoute === 'function') disposeRoute();
      };
      disposeCurrent = cleanup;
      return cleanup;
    }, 'fengniao: settings routes');
  };

  if (typeof ctx.inject === 'function') {
    ctx.inject(['webServer'], (webCtx) => mount(webCtx));
  }
  mount(ctx);
  if (registeredServer === null) {
    console.info(`${LOG_TAG} webServer not available yet; settings routes will mount when it appears`);
  }
}

/** Cordis plugin entry. */
export function apply(ctx, rawConfig) {
  const config = normalizeConfig(rawConfig);
  const store = createRuntimeStore({ cacheTtlMs: config.cacheTtlMs });
  const client = createFengniaoClient({ config, store });

  registerTools({ ctx, config, client, store });
  mountSettingsRoutes({ ctx, config, client, store });
}
