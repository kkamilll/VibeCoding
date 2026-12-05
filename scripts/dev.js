const http = require('http');
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');
const HOST = '127.0.0.1';
const BASE_PORT = Number(process.env.PORT) || 3000;
const MAX_PORT_TRIES = 20;

const MIME_TYPES = {
  '.html': 'text/html; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.js': 'application/javascript; charset=UTF-8',
  '.mjs': 'application/javascript; charset=UTF-8',
  '.json': 'application/json; charset=UTF-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg'
};

// Whitelisted top-level directories and files that may be served locally
const ALLOWED_TOP_ENTRIES = new Set([
  'index.html',
  'games',
  'lottery',
  'fishing_cv',
  'date_invitation'
]);

// Internal filenames that must never be served even inside allowed directories
const BLOCKED_BASENAMES = new Set([
  'package.json',
  'package-lock.json',
  'netlify.toml',
  'vite.config.js',
  'README.md',
  'LICENSE',
  '_redirects'
]);

const SECURITY_HEADERS = {
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; media-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'self'; frame-ancestors 'self'; form-action 'self'",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin'
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sendError(res, statusCode, title, detail) {
  res.writeHead(statusCode, {
    ...SECURITY_HEADERS,
    'Content-Type': 'text/html; charset=UTF-8',
    'Cache-Control': 'no-store'
  });
  res.end(`<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8">
  <title>${statusCode} - ${escapeHtml(title)} | VibeCoding</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #090a16; color: #f8fafc; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; text-align: center; padding: 20px; }
    h1 { font-size: 2.5rem; color: #a78bfa; margin-bottom: 0.75rem; }
    code { background: rgba(255,255,255,0.08); padding: 2px 8px; border-radius: 6px; }
    a { color: #38bdf8; text-decoration: none; font-weight: 700; }
  </style>
</head>
<body>
  <div>
    <h1>${statusCode} - ${escapeHtml(title)}</h1>
    <p>${detail}</p>
    <p><a href="/">← Wróć do VibeCoding Hub</a></p>
  </div>
</body>
</html>`);
}

function isAllowedPath(resolvedPath) {
  const rel = path.relative(ROOT_DIR, resolvedPath);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return false;

  const segments = rel.split(path.sep);
  // Block any hidden files/directories (.git, .env, etc.), node_modules, dist, scripts
  for (const seg of segments) {
    if (!seg || seg.startsWith('.') || seg === 'node_modules' || seg === 'dist') {
      return false;
    }
  }

  if (!ALLOWED_TOP_ENTRIES.has(segments[0])) return false;

  const baseName = segments[segments.length - 1];
  if (BLOCKED_BASENAMES.has(baseName)) return false;

  return true;
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, {
      ...SECURITY_HEADERS,
      Allow: 'GET, HEAD',
      'Content-Type': 'text/plain; charset=UTF-8'
    });
    return res.end('Method Not Allowed');
  }

  let reqPath;
  try {
    const rawUrl = (req.url || '/').split('?')[0];
    reqPath = decodeURIComponent(rawUrl);
  } catch {
    return sendError(res, 400, 'Bad Request', 'Malformed URL encoding.');
  }

  if (reqPath.includes('\0')) {
    return sendError(res, 400, 'Bad Request', 'Invalid path.');
  }

  if (reqPath === '/') reqPath = '/index.html';

  const normalized = path.posix.normalize(reqPath);
  const candidatePath = path.resolve(ROOT_DIR, '.' + normalized);

  if (!isAllowedPath(candidatePath)) {
    return sendError(res, 403, 'Forbidden', 'Access to this path is not allowed.');
  }

  let filePath = candidatePath;
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    if (!reqPath.endsWith('/')) {
      res.writeHead(301, {
        ...SECURITY_HEADERS,
        Location: encodeURI(reqPath + '/')
      });
      return res.end();
    }
    filePath = path.join(filePath, 'index.html');
    if (!isAllowedPath(filePath)) {
      return sendError(res, 403, 'Forbidden', 'Access to this path is not allowed.');
    }
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      return sendError(
        res,
        404,
        'Page Not Found',
        `Requested URL <code>${escapeHtml(reqPath)}</code> was not found.`
      );
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, {
      ...SECURITY_HEADERS,
      'Content-Type': contentType,
      'Cache-Control': 'no-cache'
    });

    if (req.method === 'HEAD') {
      return res.end();
    }

    const stream = fs.createReadStream(filePath);
    stream.on('error', () => {
      if (!res.headersSent) {
        sendError(res, 500, 'Internal Server Error', 'Unable to read file.');
      } else {
        res.destroy();
      }
    });
    stream.pipe(res);
  });
});

function startServer(port, attempt = 0) {
  server.once('error', (err) => {
    if (err.code === 'EADDRINUSE' && attempt < MAX_PORT_TRIES) {
      console.log(`⚠️  Port ${port} is busy, trying ${port + 1}...`);
      startServer(port + 1, attempt + 1);
    } else {
      console.error('❌ Failed to start server:', err.message);
      process.exit(1);
    }
  });

  server.listen(port, HOST, () => {
    const url = `http://${HOST}:${port}`;
    console.log(`
==================================================
🚀 VibeCoding Local Dev Server (127.0.0.1 only)
--------------------------------------------------
🌐 Local URL:   ${url}
🎮 GameHub:     ${url}/games/
🎡 Lottery Hub: ${url}/lottery/
🎣 Catch My CV: ${url}/fishing_cv/
💖 Date Invite: ${url}/date_invitation/
==================================================
Press Ctrl+C to stop the server.
    `);

    if (process.env.NO_OPEN !== '1') {
      if (process.platform === 'win32') {
        execFile('cmd.exe', ['/c', 'start', '', url], () => {});
      } else if (process.platform === 'darwin') {
        execFile('open', [url], () => {});
      } else {
        execFile('xdg-open', [url], () => {});
      }
    }
  });
}

startServer(BASE_PORT);
