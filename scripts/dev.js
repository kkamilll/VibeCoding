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
  'style.css',
  'shared',
  'games',
  'lottery',
  'fishing_cv',
  'date_invitation'
]);

const SECURITY_HEADERS = {
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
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

function sendError(res, statusCode, title) {
  res.writeHead(statusCode, {
    ...SECURITY_HEADERS,
    'Content-Type': 'text/html; charset=UTF-8',
    'Cache-Control': 'no-store'
  });
  res.end(`<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${statusCode} | vibeCoding</title>
  <link rel="stylesheet" href="/shared/theme.css">
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <main class="hub">
    <h1>${statusCode} – ${escapeHtml(title)}</h1>
    <a class="btn secondary" href="/">← vibeCoding</a>
  </main>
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
    return sendError(res, 400, 'Bad Request');
  }

  // Dwukropek: alternatywne strumienie plików NTFS (plik::$DATA)
  if (reqPath.includes('\0') || reqPath.includes(':')) {
    return sendError(res, 400, 'Bad Request');
  }

  if (reqPath === '/') reqPath = '/index.html';

  const normalized = path.posix.normalize(reqPath);
  const candidatePath = path.resolve(ROOT_DIR, '.' + normalized);

  if (!isAllowedPath(candidatePath)) {
    return sendError(res, 403, 'Forbidden');
  }

  let filePath = candidatePath;
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    if (!normalized.endsWith('/')) {
      res.writeHead(301, {
        ...SECURITY_HEADERS,
        Location: encodeURI(normalized + '/')
      });
      return res.end();
    }
    filePath = path.join(filePath, 'index.html');
    if (!isAllowedPath(filePath)) {
      return sendError(res, 403, 'Forbidden');
    }
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      return sendError(res, 404, 'Not Found');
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
        sendError(res, 500, 'Internal Server Error');
      } else {
        res.destroy();
      }
    });
    stream.pipe(res);
  });
});

let port = BASE_PORT;

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE' && port < BASE_PORT + MAX_PORT_TRIES) {
    console.log(`Port ${port} jest zajęty, próbuję ${port + 1}...`);
    port += 1;
    server.listen(port, HOST);
    return;
  }
  console.error('Nie udało się uruchomić serwera:', err.message);
  process.exit(1);
});

server.on('listening', () => {
  const url = `http://${HOST}:${port}`;
  console.log(`vibeCoding działa: ${url}\nCtrl+C kończy pracę.`);

  if (process.env.NO_OPEN === '1') return;
  const [cmd, args] =
    process.platform === 'win32' ? ['cmd.exe', ['/c', 'start', '', url]]
    : process.platform === 'darwin' ? ['open', [url]]
    : ['xdg-open', [url]];
  execFile(cmd, args, () => {});
});

server.listen(port, HOST);
