// =============================================================================
// GramAssist Backend HTTP Server
// Provides /api/ai/intent and /api/health endpoints.
// Can run as standalone server or mounted as Vite dev middleware.
// =============================================================================

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { processAiQuery } from './aiService.js';
import { checkPiperHealth, synthesizeTeluguAudio } from './piperClient.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.resolve(__dirname, '../dist');

const STATIC_MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8'
};

/**
 * Safely serves built frontend assets from dist/ with path-traversal guards,
 * HEAD support, accurate MIME types, and extensionless SPA fallback.
 */
async function serveStaticFrontend(req, res, urlPath) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Allow', 'GET, HEAD');
    res.end(JSON.stringify({ error: 'Method Not Allowed' }));
    return;
  }

  let decodedPath;
  try {
    decodedPath = decodeURIComponent(urlPath || '/');
  } catch {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Bad Request');
    return;
  }

  if (decodedPath.includes('\0')) {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Bad Request');
    return;
  }

  const relativePath = decodedPath === '/' ? 'index.html' : decodedPath.replace(/^\/+/, '');
  const candidatePath = path.resolve(DIST_DIR, relativePath);

  if (candidatePath !== DIST_DIR && !candidatePath.startsWith(DIST_DIR + path.sep)) {
    res.statusCode = 403;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Forbidden');
    return;
  }

  const sendFile = async (filePath, isAsset) => {
    const stat = await fs.promises.stat(filePath);
    if (!stat.isFile()) return false;

    const ext = path.extname(filePath).toLowerCase();
    const contentType = STATIC_MIME_TYPES[ext] || 'application/octet-stream';

    res.statusCode = 200;
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Length', stat.size);
    if (ext === '.html') {
      res.setHeader('Cache-Control', 'no-cache');
    } else if (isAsset) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    } else {
      res.setHeader('Cache-Control', 'public, max-age=3600');
    }

    if (req.method === 'HEAD') {
      res.end();
      return true;
    }

    const stream = fs.createReadStream(filePath);
    stream.on('error', () => {
      if (!res.headersSent) {
        res.statusCode = 500;
        res.end('Internal Server Error');
      } else {
        res.destroy();
      }
    });
    stream.pipe(res);
    return true;
  };

  try {
    const served = await sendFile(candidatePath, decodedPath.startsWith('/assets/'));
    if (served) return;
  } catch {
    // Missing or non-file path; fall through to extension check / SPA fallback
  }

  // Missing assets (e.g. /assets/missing.js or /favicon.ico) must return 404, not index.html
  const baseName = path.posix.basename(decodedPath);
  const hasFileExtension = baseName.includes('.');
  if (hasFileExtension || decodedPath.startsWith('/assets/')) {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Not Found');
    return;
  }

  // SPA fallback to dist/index.html for extensionless client routes
  const indexPath = path.join(DIST_DIR, 'index.html');
  try {
    const servedIndex = await sendFile(indexPath, false);
    if (servedIndex) return;
  } catch {
    // dist/index.html not present (e.g., API-only test)
  }

  res.statusCode = 404;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ error: 'Endpoint not found' }));
}

// Load .env file if available
try {
  if (typeof process.loadEnvFile === 'function') {
    process.loadEnvFile();
  }
} catch {
  // Ignore
}

/**
 * Universal request handler for GramAssist AI backend API
 * Compatible with Node http.createServer and Connect / Vite middleware
 *
 * @param {http.IncomingMessage} req
 * @param {http.ServerResponse} res
 * @param {Function} [next]
 */
export async function handleAiRequest(req, res, next) {
  const url = req.url ? req.url.split('?')[0] : '';

  // Enable CORS for local cross-port requests if any
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  // Health check endpoint
  if (url === '/api/health' && req.method === 'GET') {
    const rawKey = (process.env.GEMINI_API_KEY || process.env.AI_API_KEY || '').trim();
    const hasKey = Boolean(rawKey && rawKey !== 'your_gemini_api_key_here' && !rawKey.startsWith('your_') && rawKey.length > 10);
    const piperStatus = await checkPiperHealth(1500);

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({
      status: 'ok',
      hasApiKey: hasKey,
      engine: hasKey ? 'google_gemini_api' : 'local_deterministic_engine',
      piper: piperStatus,
      timestamp: new Date().toISOString()
    }));
    return;
  }

  // Piper Telugu TTS endpoint
  if (url === '/api/tts/piper') {
    if (req.method !== 'POST') {
      res.statusCode = 405;
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Allow', 'POST');
      res.end(JSON.stringify({
        error: 'Method Not Allowed',
        allowedMethods: ['POST']
      }));
      return;
    }

    let body = '';
    const MAX_SIZE = 50 * 1024; // 50KB

    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > MAX_SIZE) {
        res.statusCode = 413;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: 'Request body too large' }));
        req.destroy();
      }
    });

    req.on('end', async () => {
      if (res.writableEnded) return;

      try {
        let payload = {};
        if (body.trim()) {
          try {
            payload = JSON.parse(body);
          } catch {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Malformed JSON payload' }));
            return;
          }
        }

        const { text, language = 'te', segments = null } = payload;

        if (language !== 'te') {
          res.statusCode = 400;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({
            error: `Unsupported language "${language}". Piper TTS currently only supports Telugu ("te").`
          }));
          return;
        }

        if (segments !== null && !Array.isArray(segments)) {
          res.statusCode = 400;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Invalid "segments" parameter' }));
          return;
        }

        const effectiveText = typeof text === 'string' && text.trim()
          ? text
          : (Array.isArray(segments) ? segments.map((s) => (typeof s?.text === 'string' ? s.text.trim() : '')).filter(Boolean).join(' ') : '');

        if (!effectiveText || !effectiveText.trim()) {
          res.statusCode = 400;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Missing or empty "text" parameter' }));
          return;
        }

        if (effectiveText.length > 2000) {
          res.statusCode = 400;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Text exceeds maximum length of 2000 characters' }));
          return;
        }

        const abortController = new AbortController();
        const onClose = () => {
          if (!res.writableEnded) {
            abortController.abort();
          }
        };
        res.on('close', onClose);

        let audioRes;
        try {
          audioRes = await synthesizeTeluguAudio(effectiveText, {
            signal: abortController.signal,
            ...(Array.isArray(segments) && segments.length > 0 ? { segments } : {})
          });
        } finally {
          res.off('close', onClose);
        }

        const { buffer, contentType, segmentTimings } = audioRes;

        res.statusCode = 200;
        res.setHeader('Content-Type', contentType || 'audio/wav');
        res.setHeader('Content-Length', buffer.length);
        res.setHeader('Cache-Control', 'no-cache');
        if (Array.isArray(segmentTimings)) {
          res.setHeader('X-Piper-Segment-Timings', JSON.stringify(segmentTimings));
        }
        res.end(buffer);
      } catch (err) {
        if (res.writableEnded || res.destroyed) {
          return;
        }
        console.error('[Piper TTS Endpoint Error]', err.code || err.message);
        const statusCode = err.statusCode && err.statusCode >= 400 && err.statusCode < 600 ? err.statusCode : 500;
        res.statusCode = statusCode;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({
          error: err.message || 'TTS synthesis failed',
          code: err.code || 'TTS_ERROR'
        }));
      }
    });
    return;
  }

  // AI Intent understanding endpoint
  if (url === '/api/ai/intent' && req.method === 'POST') {
    let body = '';
    const MAX_SIZE = 50 * 1024; // 50KB

    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > MAX_SIZE) {
        res.statusCode = 413;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: 'Request body too large' }));
        req.destroy();
      }
    });

    req.on('end', async () => {
      if (res.writableEnded) return;

      try {
        let payload = {};
        if (body.trim()) {
          try {
            payload = JSON.parse(body);
          } catch {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Malformed JSON payload' }));
            return;
          }
        }

        const { transcript, language = 'te', context = null } = payload;

        if (!transcript || typeof transcript !== 'string') {
          res.statusCode = 400;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Missing or invalid "transcript" parameter' }));
          return;
        }

        const result = await processAiQuery({
          transcript: transcript.trim(),
          language,
          context
        });

        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(result));
      } catch (err) {
        console.error('[GramAssist Backend Error]', err);
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({
          error: 'Internal error processing AI intent',
          message: err.message
        }));
      }
    });
    return;
  }

  // If passed to middleware and route did not match, delegate to Vite/middleware
  if (typeof next === 'function') {
    next();
    return;
  }

  // Unknown API routes must always return JSON 404 (never fall back to index.html)
  if (url === '/api' || url.startsWith('/api/')) {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Endpoint not found' }));
    return;
  }

  await serveStaticFrontend(req, res, url);
}

// Standalone execution support (safe across Windows and Linux via pathToFileURL)
let isMainModule = false;
if (process.argv[1]) {
  try {
    const resolvedEntry = fs.realpathSync(process.argv[1]);
    isMainModule = import.meta.url === pathToFileURL(resolvedEntry).href;
  } catch {
    isMainModule = import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
  }
}

if (isMainModule) {
  const PORT = parseInt(process.env.PORT || '5001', 10) || 5001;
  const HOST = process.env.HOST || '0.0.0.0';
  const server = http.createServer((req, res) => handleAiRequest(req, res));

  server.listen(PORT, HOST, () => {
    console.log(`[GramAssist Backend] Listening on http://${HOST}:${PORT}`);
  });

  const shutdown = (signal) => {
    console.log(`[GramAssist Backend] Received ${signal}, shutting down cleanly...`);
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 5000).unref();
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}
