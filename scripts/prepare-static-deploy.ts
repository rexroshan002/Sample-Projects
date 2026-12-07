import fs from 'node:fs/promises';
import path from 'node:path';
import { PROJECTS, TRACKS } from '../src/data/projects.js';
import { analyzeProjectDesignRules } from '../src/server/designRulesAnalyzer.js';

const ROOT = process.cwd();
const DIST_DIR = path.resolve(ROOT, 'dist');
const PUBLIC_DIR = path.resolve(ROOT, 'public');
const ALLOWED_TRACKS = ['01-ui-layouts', '02-dom-projects', '03-logic-apps', '04-advanced-ui'];

function normalizeSiteUrl(raw?: string): string {
  const fallback = 'https://rexroshan002.github.io/Sample-Projects/';
  const trimmed = (raw || fallback).trim();
  return trimmed.endsWith('/') ? trimmed : `${trimmed}/`;
}

async function copyDirFiltered(src: string, dest: string) {
  await fs.mkdir(dest, { recursive: true });
  const entries = await fs.readdir(src, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      await copyDirFiltered(srcPath, destPath);
    } else if (entry.isFile()) {
      await fs.copyFile(srcPath, destPath);
    }
  }
}

function generateSitemapXml(siteUrl: string): string {
  const today = new Date().toISOString().slice(0, 10);
  const urls: Array<{ loc: string; priority: string; changefreq: string }> = [
    { loc: siteUrl, priority: '1.0', changefreq: 'weekly' },
  ];

  for (const project of PROJECTS) {
    const htmlSpecs = project.sourceFiles.filter((f) => f.language === 'html');
    for (const spec of htmlSpecs) {
      const isEntry = spec.path.endsWith('/index.html');
      urls.push({
        loc: `${siteUrl}demos/${spec.path}`,
        priority: project.featured && isEntry ? '0.9' : isEntry ? '0.8' : '0.6',
        changefreq: 'monthly',
      });
    }
  }

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map(
      (u) =>
        `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
    ),
    '</urlset>',
    '',
  ].join('\n');
}

function generateRobotsTxt(siteUrl: string): string {
  return [
    '# Frontend Practice Library — Search & AI Answer Engine Crawl Rules',
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    '',
    '# Explicitly welcome AI Answer Engines (AEO)',
    'User-agent: GPTBot',
    'Allow: /',
    '',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    '',
    'User-agent: ChatGPT-User',
    'Allow: /',
    '',
    'User-agent: ClaudeBot',
    'Allow: /',
    '',
    'User-agent: anthropic-ai',
    'Allow: /',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    'User-agent: Google-Extended',
    'Allow: /',
    '',
    `# AI Answer Engine Indexes (AEO)`,
    `# Summary Index: ${siteUrl}llms.txt`,
    `# Full Technical Reference: ${siteUrl}llms-full.txt`,
    `Sitemap: ${siteUrl}sitemap.xml`,
    '',
  ].join('\n');
}

function generateLlmsTxt(siteUrl: string): string {
  const lines: string[] = [
    '# Frontend Practice Library — Rex Roshan',
    '',
    `> Curated interactive showcase of ${PROJECTS.length} standalone HTML, CSS, and JavaScript web applications organized across ${TRACKS.length} engineering tracks, featuring live desktop/tablet/mobile viewport testing, syntax-highlighted source code inspection, and automated CSS design-rules extraction.`,
    '',
    `- Live Hub: ${siteUrl}`,
    `- Author: Rex Roshan (https://github.com/rexroshan002)`,
    `- Full Reference Index: ${siteUrl}llms-full.txt`,
    `- XML Sitemap: ${siteUrl}sitemap.xml`,
    `- Architecture: React + Vite Showcase Hub wrapping ${PROJECTS.length} zero-framework vanilla HTML/CSS/JS standalone apps with localStorage persistence, synthesized Web Audio feedback, keyboard shortcuts, and prefers-reduced-motion support.`,
    '',
    '## Canonical Q&A Responses (AEO)',
    '',
    '- **What is included in the Frontend Practice Library?** 26 standalone, multi-stage interactive HTML/CSS/JS web applications across 4 tracks: UI Layouts (12), DOM Projects (6), Logic Apps (4), and Advanced UI (4).',
    '- **How do demos persist user state without a backend?** Client-side state persists in browser localStorage with offline downloads for `.json`, `.csv`, `.ics` calendar invites, `.vcf` vCards, and printable invoices/itineraries.',
    '- **Does it run statically on GitHub Pages?** Yes. Relative `./` bundle paths, pre-copied `dist/demos/*` bundles, and static JSON extracts in `static-api/design-rules/*.json` allow zero-server hosting on subpath deployments.',
    '- **How are code quality, accessibility, and motion verified?** An automated 6-point craft analyzer checks `:root` tokens, `@media` breakpoints, semantic ARIA landmarks, zero `alert()` calls, zero `Lorem ipsum`, and `prefers-reduced-motion` support.',
    '',
    '## Learning Tracks',
    '',
  ];

  for (const track of TRACKS) {
    const trackProjects = PROJECTS.filter((p) => p.track === track.id);
    lines.push(`### Track ${track.number}: ${track.label} (${trackProjects.length} projects)`);
    lines.push(track.description);
    lines.push('');
    for (const p of trackProjects) {
      const demoUrl = `${siteUrl}${p.entryPath.replace(/^\/+/, '')}`;
      lines.push(`- [${p.title}](${demoUrl}): ${p.summary}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

function generateLlmsFullTxt(siteUrl: string): string {
  const lines: string[] = [
    '# Frontend Practice Library — Complete Technical Directory (llms-full.txt)',
    '',
    `Canonical URL: ${siteUrl}`,
    'Author: Rex Roshan (https://github.com/rexroshan002)',
    `Total Projects: ${PROJECTS.length} standalone web applications across ${TRACKS.length} tracks`,
    'Standards Verified: CSS Custom Property Design Tokens, Responsive Media Queries, Semantic HTML + ARIA, Zero blocking alert(), Zero Lorem Ipsum, prefers-reduced-motion compliance, Static GitHub Pages compatibility.',
    '',
    '## Direct Answer Reference (AEO Quick Facts)',
    `- Track 01 (UI Layouts): ${PROJECTS.filter((p) => p.track === '01-ui-layouts').length} multi-stage landing & e-commerce architectures`,
    `- Track 02 (DOM Projects): ${PROJECTS.filter((p) => p.track === '02-dom-projects').length} event-driven sliders, countdowns, duels & darkrooms`,
    `- Track 03 (Logic Apps): ${PROJECTS.filter((p) => p.track === '03-logic-apps').length} state-driven utilities, crypto generators & seeded games`,
    `- Track 04 (Advanced UI): ${PROJECTS.filter((p) => p.track === '04-advanced-ui').length} multi-page studio, Fluent 2 storefront & Swiss grid systems`,
    `- Static Design-Rules Endpoint Pattern: ${siteUrl}static-api/design-rules/<project-id>.json`,
    `- Workbench Deep-Link Pattern: ${siteUrl}#project=<project-id>`,
    `- Live Search Query Endpoint Pattern: ${siteUrl}?q=<search_term>#library`,
    '',
  ];

  for (const p of PROJECTS) {
    const demoUrl = `${siteUrl}${p.entryPath.replace(/^\/+/, '')}`;
    const deepLink = `${siteUrl}#project=${p.id}`;
    const rulesUrl = `${siteUrl}static-api/design-rules/${p.id}.json`;
    lines.push(`## ${String(p.index).padStart(2, '0')}. ${p.title}`);
    lines.push(`- Track: ${p.trackLabel}`);
    lines.push(`- Standalone Demo: ${demoUrl}`);
    lines.push(`- Workbench Deep Link: ${deepLink}`);
    lines.push(`- Design Rules JSON: ${rulesUrl}`);
    lines.push(`- Summary: ${p.summary}`);
    lines.push(`- Key Capabilities: ${p.tags.join(', ')}`);
    lines.push(`- Source Files: ${p.sourceFiles.map((s) => s.path).join(', ')}`);
    lines.push('');
  }

  return lines.join('\n');
}

async function run() {
  const syncPublicOnly = process.argv.includes('--sync-public');
  const siteUrl = normalizeSiteUrl(process.env.SITE_URL);

  const sitemapXml = generateSitemapXml(siteUrl);
  const robotsTxt = generateRobotsTxt(siteUrl);
  const llmsTxt = generateLlmsTxt(siteUrl);
  const llmsFullTxt = generateLlmsFullTxt(siteUrl);

  // Always keep public/ in sync for Express dev/prod serving
  await fs.mkdir(PUBLIC_DIR, { recursive: true });
  await Promise.all([
    fs.writeFile(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf-8'),
    fs.writeFile(path.join(PUBLIC_DIR, 'robots.txt'), robotsTxt, 'utf-8'),
    fs.writeFile(path.join(PUBLIC_DIR, 'llms.txt'), llmsTxt, 'utf-8'),
    fs.writeFile(path.join(PUBLIC_DIR, 'llms-full.txt'), llmsFullTxt, 'utf-8'),
  ]);

  if (syncPublicOnly) {
    console.log(`Synced SEO/AEO assets in public/ for ${siteUrl}`);
    return;
  }

  // Ensure dist exists (after vite build)
  await fs.access(DIST_DIR);

  // 1. Copy all 4 tracks into dist/demos/<track> for static GitHub Pages hosting
  const demosDest = path.join(DIST_DIR, 'demos');
  for (const track of ALLOWED_TRACKS) {
    await copyDirFiltered(path.resolve(ROOT, track), path.join(demosDest, track));
  }

  // 2. Pre-generate static Design Rules JSON for all 27 projects
  const rulesDir = path.join(DIST_DIR, 'static-api', 'design-rules');
  await fs.mkdir(rulesDir, { recursive: true });
  for (const project of PROJECTS) {
    const firstPath = project.sourceFiles[0]?.path || '';
    const [trackDir, projFolder] = firstPath.split('/');
    if (!trackDir || !projFolder) continue;
    const normalizedDir = `${trackDir}/${projFolder}`;
    const absDir = path.resolve(ROOT, normalizedDir);
    const rules = await analyzeProjectDesignRules(absDir, normalizedDir, project.title);
    await fs.writeFile(
      path.join(rulesDir, `${project.id}.json`),
      JSON.stringify(rules),
      'utf-8'
    );
  }

  // 3. Rewrite absolute canonical, og:url, og:image, twitter:image in dist/index.html for non-JS social crawlers
  const distIndexPath = path.join(DIST_DIR, 'index.html');
  let distHtml = await fs.readFile(distIndexPath, 'utf-8');
  const absoluteOgImage = `${siteUrl}og-card.jpg`;
  distHtml = distHtml
    .replace(
      /(<link rel="canonical" id="canonical-link" href=")[^"]+(")/,
      `$1${siteUrl}$2`
    )
    .replace(
      /(<meta property="og:url" id="og-url" content=")[^"]+(")/,
      `$1${siteUrl}$2`
    )
    .replace(
      /(<meta property="og:image" id="og-image" content=")[^"]+(")/,
      `$1${absoluteOgImage}$2`
    )
    .replace(
      /(<meta name="twitter:image" id="twitter-image" content=")[^"]+(")/,
      `$1${absoluteOgImage}$2`
    )
    .replace(/https:\/\/rexroshan002\.github\.io\/Sample-Projects\//g, siteUrl);

  await fs.writeFile(distIndexPath, distHtml, 'utf-8');

  // 4. Write dist SEO/AEO files + GitHub Pages .nojekyll & 404.html SPA fallback
  await Promise.all([
    fs.writeFile(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf-8'),
    fs.writeFile(path.join(DIST_DIR, 'robots.txt'), robotsTxt, 'utf-8'),
    fs.writeFile(path.join(DIST_DIR, 'llms.txt'), llmsTxt, 'utf-8'),
    fs.writeFile(path.join(DIST_DIR, 'llms-full.txt'), llmsFullTxt, 'utf-8'),
    fs.writeFile(path.join(DIST_DIR, '.nojekyll'), '', 'utf-8'),
    fs.copyFile(distIndexPath, path.join(DIST_DIR, '404.html')),
  ]);

  console.log(
    `Prepared static production & GitHub Pages bundle in dist/ (${PROJECTS.length} demos + static design-rules + sitemap/llms.txt for ${siteUrl})`
  );
}

run().catch((err) => {
  console.error('Static deploy preparation failed:', err);
  process.exit(1);
});
