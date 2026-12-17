import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

import { buildClient } from '../scripts/build-client.mjs';

test('client.js matches src/client and src/shared', async () => {
  const result = await buildClient({ check: true });
  assert.equal(result.inSync, true);
});

test('package.json files, exports, and cordis.patch.yml stay consistent', async () => {
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  const patch = await readFile(new URL('../cordis.patch.yml', import.meta.url), 'utf8');

  assert.equal(pkg.exports['.'], './index.js');
  assert.equal(pkg.exports['./client'], './client.js');
  assert.equal(pkg.engines.dsh, '>=0.1.7-rc.1 <0.4.0-0');
  assert.ok(pkg.files.includes('src/shared/'));
  assert.ok(pkg.files.includes('src/host/'));
  assert.ok(pkg.files.includes('index.js'));
  assert.ok(pkg.files.includes('client.js'));
  assert.match(patch, /name:\s*'dsh-fengniao-company-search'/u);
  assert.match(patch, /cacheTtlMs:/u);
});
