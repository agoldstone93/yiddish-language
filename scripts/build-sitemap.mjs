#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { load } from 'js-yaml';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const baseUrl = 'https://loshnlab.com';
const outFile = path.join(rootDir, 'public/sitemap.xml');

function readYamlDir(relativeDir) {
  const dir = path.join(rootDir, relativeDir);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith('.yml'))
    .sort()
    .map((file) => ({
      file,
      data: load(fs.readFileSync(path.join(dir, file), 'utf8')) ?? {},
    }));
}

function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function renderUrl(loc, lastmod, changefreq, priority) {
  return `  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
}

function buildSitemap() {
  const buildDate = new Date().toISOString();

  const pages = readYamlDir('content/pages').map(
    ({ file, data }) => data.slug || path.parse(file).name
  );
  const categories = readYamlDir('content/categories').map(
    ({ file, data }) => data.id || data.slug || path.parse(file).name
  );
  const verbIds = readYamlDir('content/verbs').map(({ data }) => data.id).filter(Boolean);
  const nounIds = readYamlDir('content/nouns').map(({ data }) => data.id).filter(Boolean);
  const dictionaryIds = [...new Set([...nounIds, ...verbIds])].sort();

  const entries = [
    renderUrl(baseUrl, buildDate, 'weekly', '1.0'),
    renderUrl(`${baseUrl}/verbs`, buildDate, 'monthly', '0.5'),
    ...pages.map((slug) => renderUrl(`${baseUrl}/${slug}`, buildDate, 'monthly', '0.7')),
    ...categories.map((id) =>
      renderUrl(`${baseUrl}/categories/${id}`, buildDate, 'monthly', '0.7')
    ),
    ...verbIds.map((id) =>
      renderUrl(`${baseUrl}/verbs/${id}`, buildDate, 'monthly', '0.6')
    ),
    ...dictionaryIds.map((id) =>
      renderUrl(`${baseUrl}/dictionary/${id}`, buildDate, 'monthly', '0.6')
    ),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>
`;

  fs.writeFileSync(outFile, xml, 'utf8');
  console.log(`✓ Sitemap built (${entries.length} URLs)`);
}

buildSitemap();
