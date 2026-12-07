import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { PROJECTS } from '../src/data/projects.js';

const ROOT = process.cwd();
const DIST = path.resolve(ROOT, 'dist');
const TRACKS = ['01-ui-layouts', '02-dom-projects', '03-logic-apps', '04-advanced-ui'];

async function exists(p: string): Promise<boolean> {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function walk(dir: string): Promise<string[]> {
  const out: string[] = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    if (e.name.startsWith('.') || e.name === 'node_modules') continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
}

async function run() {
  const errors: string[] = [];
  const checks: string[] = [];

  // 1. Check dist/ root production & GitHub Pages essentials
  const requiredDistFiles = [
    'index.html',
    '404.html',
    '.nojekyll',
    'robots.txt',
    'sitemap.xml',
    'llms.txt',
    'llms-full.txt',
    'favicon.svg',
    'og-card.jpg',
    'site.webmanifest',
  ];

  for (const file of requiredDistFiles) {
    if (!(await exists(path.join(DIST, file)))) {
      errors.push(`Missing dist/${file}`);
    }
  }
  checks.push(`Core GitHub Pages & SEO/AEO root files (${requiredDistFiles.length})`);

  // 2. Validate dist/index.html SEO, OpenGraph, Twitter, and JSON-LD
  const indexHtml = await fs.readFile(path.join(DIST, 'index.html'), 'utf-8');
  const titleMatch = indexHtml.match(/<title>([^<]+)<\/title>/i);
  if (!titleMatch || titleMatch[1].length < 25 || titleMatch[1].length > 65) {
    errors.push(`Hub <title> length outside optimal SEO bounds: "${titleMatch?.[1] || ''}"`);
  }
  const descMatch = indexHtml.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
  if (!descMatch || descMatch[1].length < 100 || descMatch[1].length > 170) {
    errors.push(`Hub meta description length outside optimal bounds: ${descMatch?.[1].length || 0} chars`);
  }
  for (const tag of [
    'property="og:type"',
    'property="og:title"',
    'property="og:description"',
    'property="og:image"',
    'property="og:url"',
    'name="twitter:card"',
    'name="twitter:image"',
    'rel="canonical"',
    'application/ld+json',
  ]) {
    if (!indexHtml.includes(tag)) {
      errors.push(`Hub index.html missing required SEO tag: ${tag}`);
    }
  }

  // Validate Hub JSON-LD parses cleanly
  const ldBlocks = [...indexHtml.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  if (!ldBlocks.length) {
    errors.push('Hub index.html missing JSON-LD script block');
  } else {
    for (const m of ldBlocks) {
      try {
        const parsed = JSON.parse(m[1]);
        const graphStr = JSON.stringify(parsed);
        for (const schemaType of ['WebSite', 'WebApplication', 'CollectionPage', 'FAQPage']) {
          if (!graphStr.includes(`"${schemaType}"`)) {
            errors.push(`Hub JSON-LD missing @type ${schemaType}`);
          }
        }
      } catch (e) {
        errors.push(`Hub JSON-LD invalid JSON: ${(e as Error).message}`);
      }
    }
  }

  // Ensure relative bundle paths for GitHub Pages subpath safety
  if (/(?:src|href)="\/assets\//.test(indexHtml)) {
    errors.push('dist/index.html uses root-relative /assets/ instead of relative ./assets/ (will 404 on GitHub Pages subpaths)');
  }
  checks.push('Hub SEO, OpenGraph, Twitter Card, JSON-LD @graph & relative asset paths');

  // 3. Validate robots.txt, sitemap.xml, and llms.txt
  const robotsTxt = await fs.readFile(path.join(DIST, 'robots.txt'), 'utf-8');
  if (!robotsTxt.includes('Sitemap:') || !robotsTxt.includes('GPTBot') || !robotsTxt.includes('PerplexityBot')) {
    errors.push('robots.txt missing Sitemap or AI answer-engine directives');
  }
  const sitemapXml = await fs.readFile(path.join(DIST, 'sitemap.xml'), 'utf-8');
  const locCount = (sitemapXml.match(/<loc>/g) || []).length;
  if (locCount < PROJECTS.length + 1) {
    errors.push(`sitemap.xml only contains ${locCount} URLs (expected >= ${PROJECTS.length + 1} for hub + ${PROJECTS.length} demos)`);
  }
  const llmsTxt = await fs.readFile(path.join(DIST, 'llms.txt'), 'utf-8');
  if (!llmsTxt.includes('llms-full.txt') || PROJECTS.some((p) => !llmsTxt.includes(p.title))) {
    errors.push('llms.txt missing project entries or llms-full.txt pointer');
  }
  checks.push(`Crawl & AEO manifests (robots.txt, ${locCount}-URL sitemap.xml, llms.txt + llms-full.txt)`);

  // 4. Verify all projects in dist/demos/ + static design-rules JSON + per-page SEO & JSON-LD
  let htmlValidated = 0;
  let jsValidated = 0;

  for (const project of PROJECTS) {
    const staticRulePath = path.join(DIST, 'static-api', 'design-rules', `${project.id}.json`);
    if (!(await exists(staticRulePath))) {
      errors.push(`Missing static design-rules JSON for ${project.id}`);
    } else {
      const rules = JSON.parse(await fs.readFile(staticRulePath, 'utf-8'));
      const failedChecks = (rules.craftChecks || []).filter((c: { passed: boolean }) => !c.passed);
      if (failedChecks.length > 0) {
        errors.push(`Craft check failed for ${project.id}: ${failedChecks.map((c: { label: string }) => c.label).join(', ')}`);
      }
    }

    for (const sf of project.sourceFiles) {
      const distFile = path.join(DIST, 'demos', sf.path);
      if (!(await exists(distFile))) {
        errors.push(`Missing dist demo file: dist/demos/${sf.path}`);
        continue;
      }

      if (sf.language === 'html') {
        const html = await fs.readFile(distFile, 'utf-8');
        htmlValidated++;
        if (/lorem\s+ipsum/i.test(html)) errors.push(`Lorem ipsum found in ${sf.path}`);
        if (!/<meta\s+name="description"/i.test(html)) errors.push(`Missing meta description in ${sf.path}`);
        if (!/<meta\s+property="og:title"/i.test(html)) errors.push(`Missing og:title in ${sf.path}`);
        if (!/application\/ld\+json/i.test(html)) errors.push(`Missing JSON-LD in ${sf.path}`);
        const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);
        if (ld) {
          try {
            JSON.parse(ld[1]);
          } catch {
            errors.push(`Invalid JSON-LD in ${sf.path}`);
          }
        }
      }

      if (sf.language === 'javascript') {
        try {
          execFileSync('node', ['--check', distFile], { stdio: 'pipe' });
          jsValidated++;
        } catch (err) {
          errors.push(`JS syntax error in ${sf.path}: ${String(err)}`);
        }
        const jsTxt = await fs.readFile(distFile, 'utf-8');
        const stripped = jsTxt.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
        if (/\b(?:window\.)?alert\s*\(/.test(stripped)) {
          errors.push(`Blocking alert() found in ${sf.path}`);
        }
      }
    }
  }

  // Verify every preview image exists inside dist/
  for (const project of PROJECTS) {
    if (!project.previewImage) continue;
    const rel = decodeURIComponent(project.previewImage.replace(/^\/+/, ''));
    if (!(await exists(path.join(DIST, rel)))) {
      errors.push(`Missing preview image in dist/: ${rel}`);
    }
  }

  // Verify zero broken local references inside dist/demos HTML files
  for (const track of TRACKS) {
    const trackFiles = await walk(path.join(DIST, 'demos', track));
    for (const f of trackFiles) {
      if (!f.endsWith('.html')) continue;
      const html = await fs.readFile(f, 'utf-8');
      const dir = path.dirname(f);
      const refs = [...html.matchAll(/(?:src|href)=["']([^"'#?]+)["']/gi)].map((m) => m[1]);
      for (const ref of refs) {
        if (/^(https?:|mailto:|tel:|data:|javascript:|#)/i.test(ref)) continue;
        const target = path.resolve(dir, decodeURIComponent(ref));
        if (!(await exists(target))) {
          errors.push(`Broken local link in ${path.relative(DIST, f)} -> ${ref}`);
        }
      }
    }
  }

  checks.push(`${PROJECTS.length}/${PROJECTS.length} projects validated (${htmlValidated} HTML SEO/JSON-LD views, ${jsValidated} JS bundles, ${PROJECTS.length} static craft audits)`);

  console.log(
    JSON.stringify(
      {
        status: errors.length === 0 ? 'PRELAUNCH_AUDIT_PASSED' : 'PRELAUNCH_AUDIT_FAILED',
        checksPassed: checks,
        errorCount: errors.length,
        errors,
      },
      null,
      2
    )
  );

  if (errors.length > 0) {
    process.exit(1);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
