/**
 * Same-origin HTTP client for the Plugins page configuration card.
 */

import { CSRF_HEADER, CSRF_HEADER_VALUE, ROUTE_PREFIX } from '../shared/constants.js';

/** Call one same-origin plugin configuration route (`GET /settings`, `POST /settings`, `POST /test`). */
export async function requestSettings(path, body) {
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
