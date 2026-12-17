/**
 * Shared constants used by both the Host plugin and the Client bundle.
 */

export const PLUGIN_ID = 'dsh-fengniao-company-search';
export const PLUGIN_NAME = 'fengniao-company-search';
export const LOCALE_NAMESPACE = 'fengniao-company-search';
export const LOG_TAG = '[fengniao-company-search]';

export const ROUTE_PREFIX = '/plugins/fengniao-company-search';
export const CSRF_HEADER = 'x-fengniao-plugin';
export const CSRF_HEADER_VALUE = '1';

export const TOOL_NAMES = Object.freeze({
  search: 'fengniao_search_company',
  dimension: 'fengniao_company_dimension',
  report: 'fengniao_company_report',
});

export const ALL_TOOL_NAMES = Object.freeze([
  TOOL_NAMES.search,
  TOOL_NAMES.dimension,
  TOOL_NAMES.report,
]);

export const DEFAULT_BASE_URL = 'https://m.riskbird.com/prod-qbb-api';
export const DEFAULT_CREDENTIAL_REF = 'FENGNIAO_API_KEY';

export const DEFAULT_TIMEOUT_MS = 30000;
export const MIN_TIMEOUT_MS = 5000;
export const MAX_TIMEOUT_MS = 120000;

export const DEFAULT_CACHE_TTL_MS = 10 * 60 * 1000;
export const MAX_CACHE_TTL_MS = 60 * 60 * 1000;

export const MAX_BODY_BYTES = 64 * 1024;
export const MAX_RENDER_CHARS = 120000;
export const SEARCH_LIMIT = 20;
export const REPORT_CONCURRENCY = 3;

export const MAX_CACHE_ENTRIES = 200;
export const MAX_ENTITY_ENTRIES = 500;

export const PREVIEW_MAX_ITEMS = 8;
export const REPORT_PREVIEW_MAX_ITEMS = 3;
