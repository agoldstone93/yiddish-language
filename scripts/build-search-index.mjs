#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { build } from 'esbuild';
import { load } from 'js-yaml';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const verbsDir = path.join(rootDir, 'content/verbs');
const outFile = path.join(rootDir, 'public/search-index.json');

// Reuse the app's index builder so the script and the site cannot drift apart.
async function loadBuildVerbSearchIndex() {
  const { outputFiles } = await build({
    entryPoints: [path.join(rootDir, 'src/lib/searchIndex.ts')],
    bundle: true,
    write: false,
    platform: 'node',
    format: 'esm',
    tsconfig: path.join(rootDir, 'tsconfig.json'),
  });
  const code = Buffer.from(outputFiles[0].text).toString('base64');
  const mod = await import(`data:text/javascript;base64,${code}`);
  return mod.buildVerbSearchIndex;
}

async function buildIndex() {
  const buildVerbSearchIndex = await loadBuildVerbSearchIndex();

  const verbs = fs
    .readdirSync(verbsDir)
    .filter((f) => f.endsWith('.yml'))
    .map((file) => load(fs.readFileSync(path.join(verbsDir, file), 'utf8')));

  const entries = buildVerbSearchIndex(verbs);

  fs.writeFileSync(outFile, JSON.stringify(entries));
  console.log(`✓ Search index built (${entries.length} entries)`);
}

buildIndex().catch((error) => {
  console.error('Search index build failed:', error);
  process.exit(1);
});