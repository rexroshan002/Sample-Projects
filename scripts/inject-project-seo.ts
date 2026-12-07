import fs from 'node:fs/promises';
import path from 'node:path';
import { PROJECTS, type ProjectEntry } from '../src/data/projects.js';

const ROOT = process.cwd();

function escapeAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function inferSchemaType(project: ProjectEntry): { type: string; category: string } {
  if (/minesweeper|rock-paper-scissors/i.test(project.id)) {
    return { type: 'VideoGame', category: 'GameApplication' };
  }
  if (/apple-product|shoe-store|phono-product|microsoft-homepage/i.test(project.id)) {
    return { type: 'WebApplication', category: 'ShoppingApplication' };
  }
  if (/password-generator|contacts-manager|auth-ui-localstorage|event-countdown/i.test(project.id)) {
    return { type: 'SoftwareApplication', category: 'UtilitiesApplication' };
  }
  if (/personal-portfolio/i.test(project.id)) {
    return { type: 'ProfilePage', category: 'DeveloperApplication' };
  }
  return { type: 'WebApplication', category: 'DesignApplication' };
}

function buildSeoBlock(project: ProjectEntry, pageTitle: string, fileName: string): string {
  const cleanTitle = pageTitle || project.title;
  const subpageSuffix =
    fileName !== 'index.html'
      ? ` (${fileName.replace(/\.html$/i, '').replace(/[-_]/g, ' ')})`
      : '';
  const description = `${project.summary} Built with semantic HTML, CSS, and JavaScript by Rex Roshan.${subpageSuffix}`.slice(
    0,
    160
  );
  const { type, category } = inferSchemaType(project);

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': type,
    name: cleanTitle,
    description,
    author: {
      '@type': 'Person',
      name: 'Rex Roshan',
      url: 'https://github.com/rexroshan002',
    },
    isPartOf: {
      '@type': 'WebSite',
      name: 'Frontend Practice Library',
    },
  };

  if (type === 'WebApplication' || type === 'SoftwareApplication') {
    jsonLd.applicationCategory = category;
    jsonLd.operatingSystem = 'All';
    jsonLd.offers = { '@type': 'Offer', price: '0', priceCurrency: 'USD' };
  } else if (type === 'VideoGame') {
    jsonLd.genre = 'Puzzle / Arcade';
    jsonLd.playMode = 'SinglePlayer';
    jsonLd.applicationCategory = 'Game';
  }

  const faviconDataUri =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%23111111'/%3E%3Crect x='14' y='16' width='16' height='14' rx='3' fill='%23FDFDFD'/%3E%3Crect x='34' y='16' width='16' height='14' rx='3' fill='%232563EB'/%3E%3Crect x='14' y='34' width='36' height='14' rx='3' fill='%23FDFDFD' opacity='0.88'/%3E%3C/svg%3E";

  return [
    '  <!-- SEO:START -->',
    '  <meta name="robots" content="index, follow" />',
    '  <meta name="author" content="Rex Roshan" />',
    `  <meta name="description" content="${escapeAttr(description)}" />`,
    `  <link rel="icon" type="image/svg+xml" href="${faviconDataUri}" />`,
    '  <meta property="og:type" content="website" />',
    '  <meta property="og:site_name" content="Frontend Practice Library" />',
    `  <meta property="og:title" content="${escapeAttr(cleanTitle)}" />`,
    `  <meta property="og:description" content="${escapeAttr(description)}" />`,
    '  <meta name="twitter:card" content="summary_large_image" />',
    `  <meta name="twitter:title" content="${escapeAttr(cleanTitle)}" />`,
    `  <meta name="twitter:description" content="${escapeAttr(description)}" />`,
    '  <script type="application/ld+json">',
    JSON.stringify(jsonLd, null, 2)
      .split('\n')
      .map((line) => '  ' + line)
      .join('\n'),
    '  </script>',
    '  <!-- SEO:END -->',
  ].join('\n');
}

async function run() {
  let updatedCount = 0;

  for (const project of PROJECTS) {
    const htmlSpecs = project.sourceFiles.filter((sf) => sf.language === 'html');
    for (const spec of htmlSpecs) {
      const absPath = path.resolve(ROOT, spec.path);
      let html = await fs.readFile(absPath, 'utf-8');

      // Remove any previously injected SEO block
      html = html.replace(/\s*<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->\s*/g, '\n');

      // Strip redundant bare meta description if present to avoid duplicates
      html = html.replace(/^\s*<meta\s+name=["']description["'][^>]*>\s*$/gim, '');

      const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
      const pageTitle = titleMatch ? titleMatch[1].trim() : project.title;

      const seoBlock = buildSeoBlock(project, pageTitle, path.basename(spec.path));

      if (/<\/title>/i.test(html)) {
        html = html.replace(/(<\/title>)/i, `$1\n${seoBlock}`);
      } else if (/<\/head>/i.test(html)) {
        html = html.replace(/(<\/head>)/i, `${seoBlock}\n$1`);
      }

      // Clean up triple blank lines inside head
      html = html.replace(/\n{3,}/g, '\n\n');
      await fs.writeFile(absPath, html, 'utf-8');
      updatedCount++;
    }
  }

  console.log(`SEO & Schema.org JSON-LD injected into ${updatedCount} HTML pages across ${PROJECTS.length} projects.`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
