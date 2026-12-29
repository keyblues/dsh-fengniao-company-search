/**
 * Zero-dependency deterministic bundler compiling `src/client/entry.js` and its
 * shared dependencies into DSH's `window.__ModuleLoader__.load(...)` `client.js`.
 *
 * Usage:
 *   node scripts/build-client.mjs          # write client.js
 *   node scripts/build-client.mjs --check  # exit 1 if client.js is out of sync
 */

import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ENTRY_ABS = path.join(ROOT_DIR, 'src', 'client', 'entry.js');
const OUTPUT_ABS = path.join(ROOT_DIR, 'client.js');

function toModuleKey(absPath) {
  return path.relative(ROOT_DIR, absPath).split(path.sep).join('/');
}

function parseNamedSpecifiers(listText) {
  return listText
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part !== '')
    .map((part) => {
      const match = /^([A-Za-z_$][\w$]*)\s+as\s+([A-Za-z_$][\w$]*)$/u.exec(part);
      return match ? { imported: match[1], local: match[2] } : { imported: part, local: part };
    });
}

const REGEX_PRECEDING_KEYWORDS = new Set([
  'return',
  'case',
  'throw',
  'in',
  'of',
  'instanceof',
  'typeof',
  'void',
  'delete',
  'new',
  'await',
  'yield',
  'do',
  'else',
]);
const REGEX_PRECEDING_PUNCT = new Set([
  '=',
  '(',
  '[',
  '{',
  ',',
  ':',
  ';',
  '!',
  '&',
  '|',
  '?',
  '~',
  '+',
  '-',
  '*',
  '%',
  '^',
  '<',
  '>',
]);

/**
 * Token-aware transformer that scans JS tracking comments, string literals,
 * regex literals, template literals (including nested `${...}`), and `{}`
 * depth. Only top-level (`depth === 0`) `import` and `export` statements are
 * rewritten.
 */
export function transformModule(absPath, rawSource) {
  const moduleKey = toModuleKey(absPath);
  const source = rawSource.replace(/\r\n/gu, '\n');
  const len = source.length;
  const dependencies = [];
  const exportedNames = [];
  const edits = []; // { start, end, replacement }

  let i = 0;
  let depth = 0;
  const templateBraceStack = [];
  let state = 'code';
  let expectRegex = true;
  let regexCharClass = false;

  const skipWsAndComments = (pos) => {
    let p = pos;
    while (p < len) {
      if (/\s/u.test(source[p])) {
        p += 1;
        continue;
      }
      if (source.startsWith('//', p)) {
        const nl = source.indexOf('\n', p);
        p = nl === -1 ? len : nl + 1;
        continue;
      }
      if (source.startsWith('/*', p)) {
        const end = source.indexOf('*/', p + 2);
        p = end === -1 ? len : end + 2;
        continue;
      }
      break;
    }
    return p;
  };

  const readStatementToSemicolon = (startPos, stopOnBrace = false) => {
    let p = startPos;
    let d = 0;
    let st = 'code';
    while (p < len) {
      const ch = source[p];
      const next = source[p + 1];
      if (st === 'single') {
        p += ch === '\\' ? 2 : 1;
        if (ch === "'") st = 'code';
        continue;
      }
      if (st === 'double') {
        p += ch === '\\' ? 2 : 1;
        if (ch === '"') st = 'code';
        continue;
      }
      if (st === 'lineComment') {
        p += 1;
        if (ch === '\n') st = 'code';
        continue;
      }
      if (st === 'blockComment') {
        if (ch === '*' && next === '/') {
          p += 2;
          st = 'code';
        } else {
          p += 1;
        }
        continue;
      }
      if (ch === "'") {
        st = 'single';
        p += 1;
        continue;
      }
      if (ch === '"') {
        st = 'double';
        p += 1;
        continue;
      }
      if (ch === '/' && next === '/') {
        st = 'lineComment';
        p += 2;
        continue;
      }
      if (ch === '/' && next === '*') {
        st = 'blockComment';
        p += 2;
        continue;
      }
      if (ch === '{') d += 1;
      else if (ch === '}') {
        d -= 1;
        if (stopOnBrace && d === 0) {
          const afterBrace = skipWsAndComments(p + 1);
          if (source[afterBrace] === ';') return afterBrace + 1;
          return p + 1;
        }
      } else if (d === 0 && ch === ';') {
        return p + 1;
      }
      p += 1;
    }
    return len;
  };

  while (i < len) {
    const ch = source[i];
    const next = source[i + 1];

    if (state === 'lineComment') {
      if (ch === '\n') state = 'code';
      i += 1;
      continue;
    }
    if (state === 'blockComment') {
      if (ch === '*' && next === '/') {
        state = 'code';
        i += 2;
      } else {
        i += 1;
      }
      continue;
    }
    if (state === 'single') {
      if (ch === '\\') i += 2;
      else {
        if (ch === "'") {
          state = 'code';
          expectRegex = false;
        }
        i += 1;
      }
      continue;
    }
    if (state === 'double') {
      if (ch === '\\') i += 2;
      else {
        if (ch === '"') {
          state = 'code';
          expectRegex = false;
        }
        i += 1;
      }
      continue;
    }
    if (state === 'regex') {
      if (ch === '\\') {
        i += 2;
        continue;
      }
      if (ch === '\n') {
        state = 'code';
        expectRegex = true;
        regexCharClass = false;
        i += 1;
        continue;
      }
      if (ch === '[') {
        regexCharClass = true;
        i += 1;
        continue;
      }
      if (ch === ']') {
        regexCharClass = false;
        i += 1;
        continue;
      }
      if (ch === '/' && !regexCharClass) {
        state = 'code';
        expectRegex = false;
        i += 1;
        continue;
      }
      i += 1;
      continue;
    }
    if (state === 'template') {
      if (ch === '\\') i += 2;
      else if (ch === '$' && next === '{') {
        templateBraceStack.push(depth);
        depth += 1;
        state = 'code';
        expectRegex = true;
        i += 2;
      } else {
        if (ch === '`') {
          state = 'code';
          expectRegex = false;
        }
        i += 1;
      }
      continue;
    }

    if (/\s/u.test(ch)) {
      i += 1;
      continue;
    }
    if (ch === '/' && next === '/') {
      state = 'lineComment';
      i += 2;
      continue;
    }
    if (ch === '/' && next === '*') {
      state = 'blockComment';
      i += 2;
      continue;
    }
    if (ch === '/' && expectRegex) {
      state = 'regex';
      regexCharClass = false;
      i += 1;
      continue;
    }
    if (ch === "'") {
      state = 'single';
      i += 1;
      continue;
    }
    if (ch === '"') {
      state = 'double';
      i += 1;
      continue;
    }
    if (ch === '`') {
      state = 'template';
      i += 1;
      continue;
    }
    if (ch === '{') {
      depth += 1;
      expectRegex = true;
      i += 1;
      continue;
    }
    if (ch === '}') {
      depth -= 1;
      if (templateBraceStack.length > 0 && templateBraceStack[templateBraceStack.length - 1] === depth) {
        templateBraceStack.pop();
        state = 'template';
      } else {
        expectRegex = true;
      }
      i += 1;
      continue;
    }

    if (/[0-9]/u.test(ch)) {
      const numMatch = /^(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|[0-9][0-9_]*(?:\.[0-9_]*)?(?:[eE][+-]?[0-9_]+)?n?)/u.exec(
        source.slice(i),
      );
      expectRegex = false;
      i += numMatch ? numMatch[0].length : 1;
      continue;
    }

    if (/[A-Za-z_$]/u.test(ch)) {
      const wordMatch = /^[A-Za-z_$][\w$]*/u.exec(source.slice(i));
      const word = wordMatch[0];
      const prevChar = i > 0 ? source[i - 1] : '';
      const isStatementHead = !/[A-Za-z0-9_$.]/u.test(prevChar);

      if (depth === 0 && isStatementHead && word === 'import') {
        const end = readStatementToSemicolon(i);
        const stmt = source.slice(i, end).trim();
        const namedMatch = /^import\s*\{([\s\S]*?)\}\s*from\s*['"]([^'"]+)['"]\s*;?$/u.exec(stmt);
        const defaultMatch = /^import\s+([A-Za-z_$][\w$]*)\s+from\s*['"]([^'"]+)['"]\s*;?$/u.exec(stmt);
        if (!namedMatch && !defaultMatch) {
          throw new Error(`[build-client] Unsupported import syntax in ${moduleKey}: ${stmt}`);
        }
        const spec = namedMatch ? namedMatch[2] : defaultMatch[2];
        if (!spec.startsWith('.')) {
          throw new Error(`[build-client] Client modules may only import local files (got "${spec}" in ${moduleKey})`);
        }
        const depAbs = path.resolve(path.dirname(absPath), spec);
        const depKey = toModuleKey(depAbs);
        dependencies.push({ absPath: depAbs, key: depKey });

        if (namedMatch) {
          const bindings = parseNamedSpecifiers(namedMatch[1]).map(({ imported, local }) =>
            imported === local ? imported : `${imported}: ${local}`,
          );
          edits.push({ start: i, end, replacement: `const { ${bindings.join(', ')} } = __require('${depKey}');` });
        } else {
          edits.push({ start: i, end, replacement: `const ${defaultMatch[1]} = __require('${depKey}');` });
        }
        expectRegex = true;
        i = end;
        continue;
      }

      if (depth === 0 && isStatementHead && word === 'export') {
        const afterExport = skipWsAndComments(i + 6);
        const rest = source.slice(afterExport);
        if (/^(?:default\b|\*)/u.test(rest)) {
          throw new Error(`[build-client] Unsupported export syntax in ${moduleKey}: ${rest.slice(0, 60)}`);
        }
        if (rest.startsWith('{')) {
          const end = readStatementToSemicolon(afterExport, true);
          const listStmt = source.slice(i, end).trim();
          const listMatch = /^export\s*\{([\s\S]*?)\}\s*;?$/u.exec(listStmt);
          if (!listMatch) {
            throw new Error(`[build-client] Unsupported export list in ${moduleKey}: ${listStmt}`);
          }
          for (const item of parseNamedSpecifiers(listMatch[1])) {
            exportedNames.push({ local: item.imported, exported: item.local });
          }
          edits.push({ start: i, end, replacement: '' });
          expectRegex = true;
          i = end;
          continue;
        }
        const fnMatch = /^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\b/u.exec(rest);
        const declMatch = /^(?:const|let|var)\s+([A-Za-z_$][\w$]*)\b/u.exec(rest);
        if (fnMatch) {
          exportedNames.push({ local: fnMatch[1], exported: fnMatch[1] });
          edits.push({ start: i, end: afterExport, replacement: '' });
          expectRegex = false;
          i = afterExport;
          continue;
        }
        if (declMatch) {
          exportedNames.push({ local: declMatch[1], exported: declMatch[1] });
          edits.push({ start: i, end: afterExport, replacement: '' });
          expectRegex = false;
          i = afterExport;
          continue;
        }
        throw new Error(`[build-client] Unsupported export syntax in ${moduleKey}: ${rest.slice(0, 60)}`);
      }

      expectRegex = prevChar !== '.' && REGEX_PRECEDING_KEYWORDS.has(word);
      i += word.length;
      continue;
    }

    if (ch === ')' || ch === ']') {
      expectRegex = false;
    } else if (REGEX_PRECEDING_PUNCT.has(ch) || ch === '/') {
      expectRegex = true;
    }

    i += 1;
  }

  if (state !== 'code' || depth !== 0) {
    throw new Error(`[build-client] Lexer desync in ${moduleKey}: state=${state}, depth=${depth}`);
  }

  let output = '';
  let cursor = 0;
  for (const edit of edits) {
    output += source.slice(cursor, edit.start) + edit.replacement;
    cursor = edit.end;
  }
  output += source.slice(cursor);

  const returnObj = exportedNames
    .map(({ local, exported }) => (local === exported ? local : `${exported}: ${local}`))
    .join(', ');
  const body = `${output}\nreturn { ${returnObj} };`;
  return { moduleKey, dependencies, body };
}

export async function compileClientBundle() {
  const visited = new Map();
  const ordered = [];

  async function visit(absPath) {
    const key = toModuleKey(absPath);
    if (visited.has(key)) return;
    visited.set(key, null);
    const source = await readFile(absPath, 'utf8');
    const transformed = transformModule(absPath, source);
    for (const dep of transformed.dependencies) {
      await visit(dep.absPath);
    }
    visited.set(key, transformed);
    ordered.push(transformed);
  }

  await visit(ENTRY_ABS);
  const entryKey = toModuleKey(ENTRY_ABS);

  const moduleEntries = ordered
    .map((mod) => {
      const indented = mod.body
        .trimEnd()
        .split('\n')
        .map((line) => (line === '' ? '' : `      ${line}`))
        .join('\n');
      return `    '${mod.moduleKey}': function (__require) {\n${indented}\n    }`;
    })
    .join(',\n\n');

  const bundle = [
    '/**',
    ' * Fengniao (Riskbird) company search — DSH Client bundle.',
    ' * GENERATED FILE — DO NOT EDIT DIRECTLY.',
    ' * Edit modules in `src/client/` and `src/shared/`, then run `npm run build:client`.',
    ' */',
    'window.__ModuleLoader__.load({',
    "  id: 'dsh-fengniao-company-search',",
    '  factory(require) {',
    "    const React = require('react');",
    '    let InspectButton;',
    '    try {',
    "      InspectButton = require('@deepseek-ai/dsh-client-ui-primitives/client').InspectButton;",
    '    } catch {',
    '      // Allow older DSH clients without this optional UI primitive to keep rendering.',
    '    }',
    '    const __modules = {',
    moduleEntries,
    '    };',
    '    const __cache = Object.create(null);',
    '    function __require(id) {',
    '      if (Object.hasOwn(__cache, id)) return __cache[id];',
    '      const factory = __modules[id];',
    '      if (typeof factory !== \'function\') throw new Error(`Unknown bundled module: ${id}`);',
    '      const exports = factory(__require);',
    '      __cache[id] = exports;',
    '      return exports;',
    '    }',
    `    const entry = __require('${entryKey}');`,
    '    return entry.createClientPlugin(React, InspectButton);',
    '  },',
    '});',
    '',
  ].join('\n');

  // Verify syntactic validity right away using Node's VM parser.
  new vm.Script(bundle, { filename: 'client.js' });
  return bundle;
}

export async function buildClient({ check = false } = {}) {
  const generated = await compileClientBundle();
  let current = '';
  try {
    current = (await readFile(OUTPUT_ABS, 'utf8')).replace(/\r\n/gu, '\n');
  } catch {
    current = '';
  }
  const inSync = current === generated;
  if (check) {
    if (!inSync) {
      throw new Error('client.js is out of sync with src/client/ and src/shared/. Run `npm run build:client`.');
    }
    return { inSync: true, written: false };
  }
  if (!inSync) {
    await writeFile(OUTPUT_ABS, generated, 'utf8');
  }
  return { inSync: true, written: !inSync };
}

const isMain = process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const check = process.argv.includes('--check');
  try {
    const result = await buildClient({ check });
    if (check) console.log('[build-client] client.js is up to date.');
    else if (result.written) console.log('[build-client] Wrote client.js.');
    else console.log('[build-client] client.js already up to date.');
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
