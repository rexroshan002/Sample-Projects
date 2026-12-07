import fs from 'node:fs/promises';
import path from 'node:path';
import { PROJECTS, TRACKS } from '../src/data/projects.js';
import { analyzeProjectDesignRules } from '../src/server/designRulesAnalyzer.js';

const ROOT = process.cwd();
const DIST_DIR = path.resolve(ROOT, 'dist');
const PUBLIC_DIR = path.resolve(ROOT, 'public');
const ALLOWED_TRACKS = ['01-ui-layouts', '02-dom-projects', '03-logic-apps', '04-advanced-ui'];

function normalizeSiteUrl(raw?: string): string {
  const fallback = 'https://rexroshan002.github.io/frontend-practice-library/';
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
    `Sitemap: ${siteUrl}sitemap.xml`,
    '',
  ].join('\n');
}

function generateLlmsTxt(siteUrl: string): string {
  const lines: string[] = [
    '# Frontend Practice Library — Rex Roshan',
    '',
    '> Curated interactive showcase of 27 standalone HTML, CSS, and JavaScript web applications organized across 4 engineering tracks, featuring live desktop/tablet/mobile viewport testing, syntax-highlighted source code inspection, and automated CSS design-rules extraction.',
    '',
    `- Live Hub: ${siteUrl}`,
    `- Author: Rex Roshan (https://github.com/rexroshan002)`,
    `- Full Reference Index: ${siteUrl}llms-full.txt`,
    `- XML Sitemap: ${siteUrl}sitemap.xml`,
    '- Architecture: React + Vite Showcase Hub wrapping 27 zero-framework vanilla HTML/CSS/JS standalone apps with localStorage persistence, synthesized Web Audio feedback, keyboard shortcuts, and prefers-reduced-motion support.',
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
  ];

  for (const p of PROJECTS) {
    const demoUrl = `${siteUrl}${p.entryPath.replace(/^\/+/, '')}`;
    const deepLink = `${siteUrl}#project=${p.id}`;
    lines.push(`## ${String(p.index).padStart(2, '0')}. ${p.title}`);
    lines.push(`- Track: ${p.trackLabel}`);
    lines.push(`- Standalone Demo: ${demoUrl}`);
    lines.push(`- Workbench Deep Link: ${deepLink}`);
    lines.push(`- Summary: ${p.summary}`);
    lines.push(`- Key Capabilities: ${p.tags.join(', ')}`);
    if (p.repairsApplied) {
      lines.push(`- Engineering Notes: ${p.repairsApplied}`);
    }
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
    .replace(/https:\/\/rexroshan002\.github\.io\/frontend-practice-library\//g, siteUrl);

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
