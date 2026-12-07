import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeProjectDesignRules } from './src/server/designRulesAnalyzer.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = __dirname;

const ALLOWED_TRACKS = new Set([
  '01-ui-layouts',
  '02-dom-projects',
  '03-logic-apps',
  '04-advanced-ui',
]);

const ALLOWED_EXTENSIONS: Record<string, 'html' | 'css' | 'javascript'> = {
  '.html': 'html',
  '.css': 'css',
  '.js': 'javascript',
};

function resolveSafeProjectFile(relativePath: string): {
  absolutePath: string;
  normalized: string;
  language: 'html' | 'css' | 'javascript';
} | null {
  if (!relativePath || typeof relativePath !== 'string' || relativePath.length > 260) {
    return null;
  }

  const normalized = path.posix.normalize(relativePath.replace(/\\/g, '/')).replace(/^\/+/, '');
  if (normalized.startsWith('..') || normalized.includes('/../')) {
    return null;
  }

  const segments = normalized.split('/');
  if (segments.length < 3 || !ALLOWED_TRACKS.has(segments[0])) {
    return null;
  }

  const ext = path.extname(normalized).toLowerCase();
  const language = ALLOWED_EXTENSIONS[ext];
  if (!language) {
    return null;
  }

  const absolutePath = path.resolve(ROOT_DIR, normalized);
  const trackRoot = path.resolve(ROOT_DIR, segments[0]);
  if (!absolutePath.startsWith(trackRoot + path.sep)) {
    return null;
  }

  return { absolutePath, normalized, language };
}

function resolveSafeProjectDir(relativeDir: string): {
  absolutePath: string;
  normalized: string;
} | null {
  if (!relativeDir || typeof relativeDir !== 'string' || relativeDir.length > 200) {
    return null;
  }

  const normalized = path.posix
    .normalize(relativeDir.replace(/\\/g, '/'))
    .replace(/^\/+|\/+$/g, '');

  if (normalized.startsWith('..') || normalized.includes('/../')) {
    return null;
  }

  const segments = normalized.split('/');
  if (segments.length !== 2 || !ALLOWED_TRACKS.has(segments[0])) {
    return null;
  }

  const absolutePath = path.resolve(ROOT_DIR, normalized);
  const trackRoot = path.resolve(ROOT_DIR, segments[0]);
  if (!absolutePath.startsWith(trackRoot + path.sep)) {
    return null;
  }

  return { absolutePath, normalized };
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.get('/healthz', (_req, res) => {
    res.status(200).json({ status: 'ok', service: 'frontend-practice-library' });
  });

  // Serve public SEO/AEO assets (robots.txt, sitemap.xml, llms.txt, favicon.svg, og-card.jpg)
  app.use(express.static(path.resolve(ROOT_DIR, 'public')));

  // Mount all 4 original project tracks directly under /demos/<track>/
  for (const track of ALLOWED_TRACKS) {
    const trackDir = path.resolve(ROOT_DIR, track);
    app.use(
      `/demos/${track}`,
      express.static(trackDir, {
        extensions: ['html'],
        fallthrough: true,
      })
    );
  }

  // Read-only source inspection API for the built-in code viewer
  app.get('/api/source', async (req, res) => {
    const rawFile = typeof req.query.file === 'string' ? req.query.file : '';
    const resolved = resolveSafeProjectFile(rawFile);

    if (!resolved) {
      res.status(400).json({ error: 'Invalid or disallowed source file path.' });
      return;
    }

    try {
      const content = await fs.readFile(resolved.absolutePath, 'utf-8');
      const sizeBytes = Buffer.byteLength(content, 'utf-8');
      const lineCount = content.split(/\r?\n/).length;

      res.json({
        file: resolved.normalized,
        language: resolved.language,
        content,
        sizeBytes,
        lineCount,
      });
    } catch {
      res.status(404).json({ error: 'Source file not found.' });
    }
  });

  // Live design rules & spec extractor inspecting real project source files on disk
  app.get('/api/design-rules', async (req, res) => {
    const rawDir = typeof req.query.dir === 'string' ? req.query.dir : '';
    const rawTitle = typeof req.query.title === 'string' ? req.query.title.slice(0, 120) : '';
    const resolved = resolveSafeProjectDir(rawDir);

    if (!resolved) {
      res.status(400).json({ error: 'Invalid or disallowed project directory.' });
      return;
    }

    try {
      const stat = await fs.stat(resolved.absolutePath);
      if (!stat.isDirectory()) {
        res.status(404).json({ error: 'Project directory not found.' });
        return;
      }

      const rules = await analyzeProjectDesignRules(
        resolved.absolutePath,
        resolved.normalized,
        rawTitle || path.basename(resolved.normalized)
      );
      res.json(rules);
    } catch {
      res.status(404).json({ error: 'Failed to analyze project design rules.' });
    }
  });

  if (isProd) {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/demos/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Frontend Practice Library listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
