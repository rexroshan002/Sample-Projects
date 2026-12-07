import fs from 'node:fs/promises';
import path from 'node:path';
import type {
  CraftCheck,
  ExtractedColor,
  ExtractedToken,
  ProjectDesignRules,
} from '../types/designRules.js';

const VENDOR_FILE_PATTERN = /(flexboxgrid|font-awesome|fontawesome|simple-lightbox|bootstrap|swiper|normalize|\.min\.)/i;
const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.ico', '.mp4']);

function expandShortHex(hex: string): string {
  const clean = hex.trim().toLowerCase();
  if (clean.length === 4) {
    return `#${clean[1]}${clean[1]}${clean[2]}${clean[2]}${clean[3]}${clean[3]}`;
  }
  return clean.slice(0, 7);
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const normalized = expandShortHex(hex);
  return {
    r: parseInt(normalized.slice(1, 3), 16) || 0,
    g: parseInt(normalized.slice(3, 5), 16) || 0,
    b: parseInt(normalized.slice(5, 7), 16) || 0,
  };
}

function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function colorSaturation(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  if (max === min) return 0;
  const l = (max + min) / 2;
  return l > 0.5 ? (max - min) / (2 - max - min) : (max - min) / (max + min);
}

function inferColorRole(hex: string): string {
  const lum = relativeLuminance(hex);
  const sat = colorSaturation(hex);

  if (sat >= 0.42) {
    const { r, g, b } = hexToRgb(hex);
    if (r > 190 && g < 100 && b < 110) return 'Accent / Alert';
    if (g > 150 && r < 120) return 'Success / Status';
    return 'Brand / Accent';
  }
  if (lum >= 0.85) return 'Light Surface / Ink';
  if (lum <= 0.08) return 'Dark Canvas / Ink';
  if (lum <= 0.28) return 'Elevated Dark / Muted';
  return 'Border / Secondary Ink';
}

function classifyToken(name: string, value: string): {
  category: ExtractedToken['category'];
  isColor: boolean;
} {
  const lowerName = name.toLowerCase();
  const lowerVal = value.toLowerCase();
  const isColor =
    /^#[0-9a-f]{3,8}$/i.test(lowerVal) ||
    /^(rgba?|hsla?)\(/i.test(lowerVal) ||
    /(color|bg|surface|canvas|accent|brand|ink|danger|safe|warning|success|text|dark|light|white|primary|secondary|border|shadow)/.test(
      lowerName
    );

  if (/(transition|ease|duration|speed|anim|motion)/.test(lowerName) || /cubic-bezier|ms\b|\ds\b/.test(lowerVal)) {
    return { category: 'motion', isColor: false };
  }
  if (/(font|step-|size|type|leading|tracking)/.test(lowerName) || /clamp\(|rem\b/.test(lowerVal)) {
    if (/(space|unit|grid|gap|radius|pad)/.test(lowerName)) {
      return { category: 'spacing', isColor: false };
    }
    return { category: 'typography', isColor: false };
  }
  if (/(space|unit|grid|gap|radius|cell|cols|width|height)/.test(lowerName)) {
    return { category: 'spacing', isColor: false };
  }
  if (isColor) {
    return { category: 'color', isColor: /^#[0-9a-f]{3,8}$/i.test(lowerVal) || /^(rgba?|hsla?)\(/i.test(lowerVal) };
  }
  return { category: 'other', isColor: false };
}

async function walkDir(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const results: string[] = [];

  for (const entry of entries) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await walkDir(full)));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

function uniqueOrdered(items: string[], limit = 16): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const clean = item.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(clean);
      if (out.length >= limit) break;
    }
  }
  return out;
}

export async function analyzeProjectDesignRules(
  absoluteProjectDir: string,
  normalizedProjectDir: string,
  projectTitle: string
): Promise<ProjectDesignRules> {
  const files = await walkDir(absoluteProjectDir);

  const htmlContents: string[] = [];
  const cssContents: string[] = [];
  const jsContents: string[] = [];
  let htmlFiles = 0;
  let cssFiles = 0;
  let jsFiles = 0;
  let assetFiles = 0;
  let totalLines = 0;

  for (const file of files) {
    const base = path.basename(file);
    const ext = path.extname(file).toLowerCase();

    if (IMAGE_EXTS.has(ext)) {
      if (!/^screenshot/i.test(base)) assetFiles++;
      continue;
    }

    if (ext === '.html' || ext === '.css' || ext === '.js') {
      const content = await fs.readFile(file, 'utf-8');
      const isVendor = VENDOR_FILE_PATTERN.test(base);

      if (ext === '.html') {
        htmlFiles++;
        htmlContents.push(content);
        totalLines += content.split(/\r?\n/).length;
      } else if (ext === '.css') {
        cssFiles++;
        if (!isVendor) {
          cssContents.push(content);
          totalLines += content.split(/\r?\n/).length;
        }
      } else if (ext === '.js') {
        jsFiles++;
        if (!isVendor) {
          jsContents.push(content);
          totalLines += content.split(/\r?\n/).length;
        }
      }
    }
  }

  const allHtml = htmlContents.join('\n');
  const allCss = cssContents.join('\n');
  const allJs = jsContents.join('\n');
  const cssNoComments = allCss.replace(/\/\*[\s\S]*?\*\//g, '');
  const jsNoComments = allJs.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');

  // 1. Extract CSS Custom Properties
  const tokenMap = new Map<string, ExtractedToken>();
  const tokenRegex = /(--[a-zA-Z0-9-_]+)\s*:\s*([^;{}]+);/g;
  let tokenMatch: RegExpExecArray | null;
  while ((tokenMatch = tokenRegex.exec(cssNoComments)) !== null) {
    const name = tokenMatch[1].trim();
    const value = tokenMatch[2].trim().replace(/\s+/g, ' ');
    if (!tokenMap.has(name)) {
      const { category, isColor } = classifyToken(name, value);
      tokenMap.set(name, { name, value, category, isColor });
    }
  }
  const tokens = Array.from(tokenMap.values());

  // 2. Extract Color Swatches (Hex codes sorted by frequency)
  const hexCounts = new Map<string, number>();
  const hexRegex = /#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g;
  let hexMatch: RegExpExecArray | null;
  while ((hexMatch = hexRegex.exec(cssNoComments)) !== null) {
    const expanded = expandShortHex(`#${hexMatch[1]}`);
    hexCounts.set(expanded, (hexCounts.get(expanded) || 0) + 1);
  }

  const colors: ExtractedColor[] = Array.from(hexCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([hex, count]) => ({
      value: hex,
      hex,
      count,
      role: inferColorRole(hex),
      contrastInk: relativeLuminance(hex) > 0.42 ? '#111111' : '#ffffff',
    }));

  // 3. Infer Theme Polarity (Light / Dark / Light + Dark)
  const hasThemeToggle =
    /dark-mode|dark-theme|light-theme|dark-reading|data-theme|prefers-color-scheme/i.test(cssNoComments + '\n' + jsNoComments);
  let isDarkCanvas = false;
  const bodyBgMatch = cssNoComments.match(/body\s*\{[^}]*background(?:-color)?\s*:\s*([^;]+)/i);
  if (bodyBgMatch) {
    const bgVal = bodyBgMatch[1].trim();
    const directHex = bgVal.match(/#[0-9a-f]{3,6}/i);
    if (directHex) {
      isDarkCanvas = relativeLuminance(directHex[0]) < 0.2;
    } else if (/var\((--[a-z0-9-_]+)\)/i.test(bgVal)) {
      const varName = bgVal.match(/var\((--[a-z0-9-_]+)\)/i)?.[1];
      const tok = varName ? tokenMap.get(varName) : undefined;
      if (tok && /^#[0-9a-f]{3,6}$/i.test(tok.value)) {
        isDarkCanvas = relativeLuminance(tok.value) < 0.2;
      }
    } else if (/black|rgb\(\s*[0-3]\d/i.test(bgVal)) {
      isDarkCanvas = true;
    }
  } else if (/mesh-background|bg-dark|dark/i.test(allHtml + cssNoComments)) {
    const darkColors = colors.filter((c) => relativeLuminance(c.hex) < 0.15).length;
    const lightColors = colors.filter((c) => relativeLuminance(c.hex) > 0.75).length;
    isDarkCanvas = darkColors > lightColors;
  }

  const themeMode: ProjectDesignRules['themeMode'] = hasThemeToggle
    ? 'Light + Dark'
    : isDarkCanvas
      ? 'Dark'
      : 'Light';

  // 4. Typography Extraction
  const fontFamiliesRaw: string[] = [];
  const ffRegex = /font-family\s*:\s*([^;{}]+);/gi;
  let ffMatch: RegExpExecArray | null;
  while ((ffMatch = ffRegex.exec(cssNoComments)) !== null) {
    const cleaned = ffMatch[1].trim();
    if (cleaned !== 'inherit') fontFamiliesRaw.push(cleaned);
  }

  const googleFontsRaw: string[] = [];
  const gfRegex = /fonts\.googleapis\.com\/css2?\?([^"'<> )]+)/gi;
  let gfMatch: RegExpExecArray | null;
  while ((gfMatch = gfRegex.exec(allHtml + '\n' + allCss)) !== null) {
    const famMatches = gfMatch[1].matchAll(/family=([^&]+)/gi);
    for (const fm of famMatches) {
      googleFontsRaw.push(decodeURIComponent(fm[1].split(':')[0].replace(/\+/g, ' ')));
    }
  }

  const fluidScalesRaw: string[] = [];
  const clampRegex = /clamp\([^)]+\)/gi;
  let clampMatch: RegExpExecArray | null;
  while ((clampMatch = clampRegex.exec(cssNoComments)) !== null) {
    fluidScalesRaw.push(clampMatch[0]);
  }

  const fontSizeRaw: string[] = [];
  const fsRegex = /font-size\s*:\s*([^;{}]+);/gi;
  let fsMatch: RegExpExecArray | null;
  while ((fsMatch = fsRegex.exec(cssNoComments)) !== null) {
    fontSizeRaw.push(fsMatch[1].trim());
  }

  // 5. Layout & Responsive Breakpoints
  const patterns: string[] = [];
  if (/display\s*:\s*grid/i.test(cssNoComments)) patterns.push('CSS Grid');
  if (/grid-template-areas/i.test(cssNoComments)) patterns.push('Named Grid Areas');
  if (/repeat\(\s*auto-fit|repeat\(\s*auto-fill/i.test(cssNoComments)) patterns.push('Intrinsic Auto-Fit Tracks');
  if (/display\s*:\s*flex/i.test(cssNoComments)) patterns.push('Flexbox Alignment');
  if (/position\s*:\s*sticky/i.test(cssNoComments)) patterns.push('Sticky Navigation / Panels');
  if (/position\s*:\s*fixed/i.test(cssNoComments)) patterns.push('Fixed Viewport Chrome');
  if (/background-attachment\s*:\s*fixed/i.test(cssNoComments)) patterns.push('Fixed Parallax Bands');
  if (/flexboxgrid/i.test(allHtml)) patterns.push('FlexboxGrid 12-Column');
  if (/bootstrap/i.test(allHtml)) patterns.push('Bootstrap 5 Utility Grid');

  const breakpointsRaw: string[] = [];
  const mediaRegex = /@media\s*([^{]+)\{/gi;
  let mediaMatch: RegExpExecArray | null;
  while ((mediaMatch = mediaRegex.exec(cssNoComments)) !== null) {
    breakpointsRaw.push(mediaMatch[1].trim().replace(/\s+/g, ' '));
  }

  const maxWidthsRaw: string[] = [];
  const mwRegex = /max-width\s*:\s*(\d+(?:\.\d+)?(?:px|rem|em|vw|ch))/gi;
  let mwMatch: RegExpExecArray | null;
  while ((mwMatch = mwRegex.exec(cssNoComments)) !== null) {
    if (!mwMatch[1].startsWith('100')) maxWidthsRaw.push(mwMatch[1]);
  }

  // 6. Motion & Visual Effects
  const keyframesRaw: string[] = [];
  const kfRegex = /@keyframes\s+([a-zA-Z0-9-_]+)/gi;
  let kfMatch: RegExpExecArray | null;
  while ((kfMatch = kfRegex.exec(cssNoComments)) !== null) {
    keyframesRaw.push(kfMatch[1]);
  }

  const easingsRaw: string[] = [];
  const cbRegex = /cubic-bezier\([^)]+\)/gi;
  let cbMatch: RegExpExecArray | null;
  while ((cbMatch = cbRegex.exec(cssNoComments)) !== null) {
    easingsRaw.push(cbMatch[0]);
  }
  const durRegex = /transition(?:-duration)?\s*:[^;{}]*?(\d+(?:\.\d+)?m?s)/gi;
  let durMatch: RegExpExecArray | null;
  while ((durMatch = durRegex.exec(cssNoComments)) !== null) {
    if (easingsRaw.length < 8) easingsRaw.push(durMatch[1]);
  }

  const effects: string[] = [];
  if (/backdrop-filter/i.test(cssNoComments)) effects.push('Backdrop Blur Glassmorphism');
  if (/perspective|transform-style\s*:\s*preserve-3d|rotate3d|rotateX|rotateY/i.test(cssNoComments + jsNoComments)) {
    effects.push('3D Perspective Transforms');
  }
  if (/pointermove|magnetic/i.test(jsNoComments)) effects.push('Cursor-Tracking 3D Tilt / Magnetic UI');
  if (/AudioContext|webkitAudioContext/i.test(jsNoComments)) effects.push('Web Audio API Synthesis');
  if (/BiquadFilterNode|createBiquadFilter|AnalyserNode|createAnalyser/i.test(jsNoComments)) {
    effects.push('Real-Time Web Audio EQ / Spectrum');
  }
  if (/<canvas|getContext\(['"]2d['"]\)/i.test(allHtml + jsNoComments)) {
    effects.push('HTML5 Canvas Particles / Visualizer');
  }
  if (/clip-path|mix-blend-mode/i.test(cssNoComments)) effects.push('Clip-Mask / Blend Modes');
  if (/linear-gradient|radial-gradient/i.test(cssNoComments)) effects.push('Layered Surface Gradients');
  if (/tabular-nums/i.test(cssNoComments)) effects.push('Tabular Numerals');
  if (/IntersectionObserver/i.test(jsNoComments)) effects.push('IntersectionObserver Scroll Reveal');
  if (/Rellax/i.test(allHtml + jsNoComments)) effects.push('Rellax.js Depth Parallax');
  if (/AOS\.init/i.test(allHtml + jsNoComments)) effects.push('AOS Scroll Choreography');
  if (/Swiper/i.test(allHtml + jsNoComments)) effects.push('Swiper Coverflow Engine');
  if (/filter\s*:\s*blur/i.test(cssNoComments)) effects.push('Hover Blur / Focus Filter');

  // 7. Interactive UX Capabilities
  const interactions: string[] = [];
  if (/role=["']dialog["']|modal/i.test(allHtml + jsNoComments)) interactions.push('Interactive Modal Dialog');
  if (/drawer|configurator|slide-over/i.test(allHtml + cssNoComments + jsNoComments)) {
    interactions.push('Slide-Over Drawer / Configurator');
  }
  if (/lightbox/i.test(allHtml + jsNoComments)) interactions.push('Image Zoom Lightbox');
  if (/localStorage/i.test(jsNoComments)) interactions.push('localStorage Persistence');
  if (/navigator\.clipboard|execCommand\(['"]copy['"]\)/i.test(jsNoComments)) interactions.push('One-Click Clipboard Copy');
  if (/AudioContext|webkitAudioContext/i.test(jsNoComments) && /mute|sfx|sound/i.test(allHtml + jsNoComments)) {
    interactions.push('Web Audio SFX + Mute Toggle');
  }
  if (/addEventListener\(['"]submit['"]/i.test(jsNoComments)) interactions.push('Form Validation & Inline Confirmation');
  if (/toast|glass-alert|form-status|feedback/i.test(allHtml + cssNoComments + jsNoComments)) {
    interactions.push('Non-Blocking Toast / Status Feedback');
  }
  if (/undo|export|import|FileReader|new Blob/i.test(jsNoComments)) {
    interactions.push('Undo / JSON Import-Export');
  }
  if (/exif|aperture|shutter|iso/i.test(allHtml + jsNoComments)) {
    interactions.push('EXIF & Color Palette Inspector');
  }
  if (/mega-menu|megaMenu|searchOverlay/i.test(allHtml + jsNoComments)) {
    interactions.push('Mega-Menu & Live Search Overlay');
  }
  if (/billing|annual|currency/i.test(allHtml + jsNoComments)) {
    interactions.push('Dynamic Pricing / Currency Switch');
  }
  if (/terminal|latency|loruki/i.test(allHtml + jsNoComments)) {
    interactions.push('Interactive CLI & Latency Tester');
  }
  if (/bagItems|cartItems|addToBag|bagDrawer/i.test(allHtml + jsNoComments)) {
    interactions.push('Live Cart / Bag Checkout Flow');
  }
  if (/skillIQ|quizQuestion|QUIZ_QUESTIONS/i.test(allHtml + jsNoComments)) {
    interactions.push('Interactive Skill IQ Assessment');
  }
  if (/engrav|certificate|CERT-ACG|itinerary|window\.print/i.test(allHtml + jsNoComments)) {
    interactions.push('Printable Receipt / Certificate / Dossier');
  }
  if (/keydown|keyup/i.test(jsNoComments)) interactions.push('Keyboard Navigation / Shortcuts');
  if (/setInterval|requestAnimationFrame/i.test(jsNoComments)) interactions.push('Real-Time Timer / Animation Loop');
  if (/filterInput|book-search|searchInput|filter\(/i.test(jsNoComments)) interactions.push('Live Client-Side Search & Filter');
  if (hasThemeToggle) interactions.push('Light / Dark Theme Switch');
  if (/role=["']tablist["']|tab-item|diff-btn|filter-btn/i.test(allHtml + jsNoComments)) {
    interactions.push('Segmented Tabs / View Switcher');
  }
  if (/VCALENDAR|VCARD|\.ics|\.vcf/i.test(jsNoComments)) {
    interactions.push('Calendar (.ics) / vCard (.vcf) Export');
  }
  if (/mulberry32|markov/i.test(jsNoComments)) {
    interactions.push('Deterministic PRNG / Adaptive AI Engine');
  }
  if (htmlFiles > 1) interactions.push(`Multi-Page Navigation (${htmlFiles} HTML views)`);

  // 8. Craft & Quality Checks
  const hasViewport = /<meta[^>]+name=["']viewport["']/i.test(allHtml);
  const hasSemanticLandmarks = /<(header|main|nav|section|article|footer)\b/i.test(allHtml);
  const hasAria = /aria-[a-z]+=/i.test(allHtml + jsNoComments);
  const hasTokens = tokens.length > 0;
  const hasReducedMotion = /prefers-reduced-motion/i.test(cssNoComments + jsNoComments);
  const hasNoAlert = !/\b(?:window\.)?alert\s*\(/i.test(jsNoComments);
  const hasNoLorem = !/lorem\s+ipsum/i.test(allHtml);

  const craftChecks: CraftCheck[] = [
    {
      label: 'Design Tokens (:root)',
      passed: hasTokens,
      detail: hasTokens ? `${tokens.length} CSS custom properties declared` : 'Uses static stylesheet values',
    },
    {
      label: 'Responsive Viewport & Media Queries',
      passed: hasViewport && breakpointsRaw.length > 0,
      detail: `${breakpointsRaw.length} @media rule${breakpointsRaw.length === 1 ? '' : 's'} detected`,
    },
    {
      label: 'Semantic HTML & ARIA',
      passed: hasSemanticLandmarks && hasAria,
      detail: hasAria ? 'Semantic landmarks + ARIA labels present' : 'Semantic landmarks present',
    },
    {
      label: 'Zero Blocking Alerts',
      passed: hasNoAlert,
      detail: hasNoAlert ? 'All feedback is inline / non-blocking' : 'Contains native alert()',
    },
    {
      label: 'Zero Placeholder Copy',
      passed: hasNoLorem,
      detail: hasNoLorem ? 'Domain-authentic copy throughout' : 'Lorem ipsum detected',
    },
    {
      label: 'Reduced Motion Respect',
      passed: hasReducedMotion,
      detail: hasReducedMotion ? 'prefers-reduced-motion guard active' : 'Standard motion rules',
    },
  ];

  // 9. Archetype inference
  let archetype = 'Editorial Web Layout';
  if (/game|minesweeper|rock|bomb/i.test(normalizedProjectDir)) {
    archetype = 'Interactive Browser Game';
  } else if (effects.includes('Real-Time Web Audio EQ / Spectrum')) {
    archetype = 'Interactive Audio Showcase';
  } else if (interactions.includes('Live Cart / Bag Checkout Flow') || interactions.includes('Mega-Menu & Live Search Overlay')) {
    archetype = 'Flagship Commerce Storefront';
  } else if (effects.includes('3D Perspective Transforms') || effects.includes('Swiper Coverflow Engine')) {
    archetype = 'Kinetic 3D Showcase';
  } else if (interactions.includes('localStorage Persistence') && (interactions.includes('One-Click Clipboard Copy') || interactions.includes('Undo / JSON Import-Export') || interactions.includes('Live Client-Side Search & Filter'))) {
    archetype = 'Local-First Utility App';
  } else if (htmlFiles > 1) {
    archetype = 'Multi-Page Web Experience';
  } else if (effects.includes('Backdrop Blur Glassmorphism')) {
    archetype = 'Glassmorphic Interface';
  }

  const fontFamilies = uniqueOrdered(fontFamiliesRaw, 6);
  const googleFonts = uniqueOrdered(googleFontsRaw, 6);
  const fluidScales = uniqueOrdered(fluidScalesRaw, 6);
  const sizeSamples = uniqueOrdered(fontSizeRaw, 10);
  const breakpoints = uniqueOrdered(breakpointsRaw, 10);
  const maxWidths = uniqueOrdered(maxWidthsRaw, 8);
  const keyframes = uniqueOrdered(keyframesRaw, 10);
  const easings = uniqueOrdered(easingsRaw, 8);

  // 10. Generate Transitions.dev-style Markdown Design Rules Specification
  const mdLines: string[] = [
    `# ${projectTitle} — Design Rules & System Spec`,
    '',
    `> Extracted directly from \`${normalizedProjectDir}/\` (${htmlFiles} HTML · ${cssFiles} CSS · ${jsFiles} JS · ${totalLines} lines).`,
    `> **Evidence label:** All tokens, swatches, typography, and breakpoints below are **Observed** in the project source files.`,
    '',
    '## 1. Design Direction',
    '',
    `- **Archetype:** ${archetype}`,
    `- **Theme Polarity:** ${themeMode}`,
    `- **Layout System:** ${patterns.length ? patterns.join(', ') : 'Flow Layout'}`,
    `- **Interactive Capabilities:** ${interactions.length ? interactions.join(', ') : 'Static editorial presentation'}`,
    '',
    '## 2. Color Palette (Observed)',
    '',
    '| Swatch | Frequency | Inferred Role | Contrast Ink |',
    '| --- | --- | --- | --- |',
    ...colors.map((c) => `| \`${c.hex}\` | ${c.count}× | ${c.role} | \`${c.contrastInk}\` |`),
    '',
  ];

  if (tokens.length > 0) {
    mdLines.push('## 3. CSS Custom Properties (`:root` Tokens)', '');
    mdLines.push('| Token | Value | Category |');
    mdLines.push('| --- | --- | --- |');
    tokens.slice(0, 28).forEach((t) => {
      mdLines.push(`| \`${t.name}\` | \`${t.value}\` | ${t.category} |`);
    });
    mdLines.push('');
  }

  mdLines.push('## 4. Typography & Scale', '');
  if (googleFonts.length > 0) {
    mdLines.push(`- **Imported Fonts:** ${googleFonts.join(', ')}`);
  }
  if (fontFamilies.length > 0) {
    mdLines.push(`- **Font Stacks:** ${fontFamilies.map((f) => `\`${f}\``).join(' · ')}`);
  }
  if (fluidScales.length > 0) {
    mdLines.push(`- **Fluid Clamp Scales:** ${fluidScales.map((s) => `\`${s}\``).join(', ')}`);
  }
  mdLines.push('');

  mdLines.push('## 5. Layout, Breakpoints & Motion', '');
  mdLines.push(`- **Container Bounds:** ${maxWidths.length ? maxWidths.join(', ') : 'Fluid full-bleed'}`);
  mdLines.push(`- **Media Breakpoints:** ${breakpoints.length ? breakpoints.map((b) => `\`${b}\``).join(' · ') : 'Intrinsic responsive flow'}`);
  mdLines.push(`- **Keyframes:** ${keyframes.length ? keyframes.map((k) => `\`@keyframes ${k}\``).join(', ') : 'Transition-led'}`);
  mdLines.push(`- **Timing / Easing:** ${easings.length ? easings.map((e) => `\`${e}\``).join(', ') : 'Default browser easing'}`);
  mdLines.push(`- **Visual Effects:** ${effects.length ? effects.join(', ') : 'Clean flat surfaces'}`);
  mdLines.push('');

  mdLines.push('## 6. Craft & Quality Audit', '');
  craftChecks.forEach((chk) => {
    mdLines.push(`- [${chk.passed ? 'x' : ' '}] **${chk.label}** — ${chk.detail}`);
  });

  return {
    projectDir: normalizedProjectDir,
    title: projectTitle,
    archetype,
    themeMode,
    stats: {
      htmlFiles,
      cssFiles,
      jsFiles,
      assetFiles,
      totalLines,
      tokenCount: tokens.length,
    },
    colors,
    tokens,
    typography: {
      fontFamilies,
      googleFonts,
      fluidScales,
      sizeSamples,
    },
    layout: {
      patterns,
      breakpoints,
      maxWidths,
    },
    motion: {
      keyframes,
      easings,
      effects,
    },
    interactions,
    craftChecks,
    markdown: mdLines.join('\n'),
  };
}
