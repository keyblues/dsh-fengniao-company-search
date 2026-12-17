/**
 * Fengniao (Riskbird) China company search — DSH Host plugin entrypoint.
 */

export { apply, inject, name } from './src/host/plugin.js';
export { countRecords, dimensionState } from './src/shared/company.js';
export { renderDimension, renderReport, renderSearch } from './src/host/render.js';
