const { spawn, spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const { realpathSync } = require('node:fs');
const { readFile, stat, realpath } = require('node:fs/promises');
const { createServer, request } = require('node:http');
const { extname, isAbsolute, join, relative, resolve } = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');

const directory = realpathSync(__dirname);
const content = join(directory, 'app');
const host = '127.0.0.1';
const firstPort = 43120;
const lastPort = 43129;
const pipeId = createHash('sha256').update(directory.toLowerCase()).digest('hex');
const controlPipe = '\\\\.\\pipe\\password-security-lab-' + pipeId;
const types = {
  '.html': 'text/html; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.png': 'image/png',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};
const contentSecurityPolicy = [
  "default-src 'self'", "script-src 'self' 'unsafe-inline'", "style-src 'self' 'unsafe-inline'",
  "connect-src 'self'", "worker-src 'self'", "font-src 'self'", "img-src 'self' data:", "object-src 'none'",
  "base-uri 'none'", "frame-ancestors 'none'", "form-action 'none'",
].join('; ');

function isWithin(root, target) {
  const path = relative(root, target);
  return path !== '..' && !path.startsWith('..\\') && !path.startsWith('../') && !isAbsolute(path);
}

async function findFile(root, target) {
  if (!isWithin(root, target)) return null;
  try {
    const localPath = await realpath(target);
    return isWithin(root, localPath) && (await stat(localPath)).isFile() ? localPath : null;
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return null;
    throw error;
  }
}

function createStaticServer(root, withCsp) {
  return createServer({ requestTimeout: 5000, headersTimeout: 5000 }, async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), fullscreen=(self)');
    res.setHeader('Cache-Control', 'no-store');
    if (withCsp) res.setHeader('Content-Security-Policy', contentSecurityPolicy);

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    if (!/^127\.0\.0\.1:\d+$/.test(req.headers.host || '')) {
      res.writeHead(400).end();
      return;
    }

    try {
      const pathname = decodeURIComponent(req.url.split('?')[0]);
      if (!pathname.startsWith('/') || pathname.startsWith('//') || /[\\:\x00-\x1f]/.test(pathname) ||
          pathname.split('/').includes('..')) {
        res.writeHead(400).end();
        return;
      }
      const location = resolve(root, '.' + pathname);
      let file = await findFile(root, location);
      if (!file && pathname.endsWith('/')) file = await findFile(root, join(location, 'index.html'));
      if (!file && !extname(location)) file = await findFile(root, location + '.html');
      const status = file ? 200 : 404;
      if (!file) file = join(root, '404.html');
      const body = await readFile(file);
      res.writeHead(status, {
        'Content-Type': types[extname(file)] || 'application/octet-stream',
        'Content-Length': body.length,
      }).end(req.method === 'HEAD' ? undefined : body);
    } catch (error) {
      res.writeHead(error instanceof URIError ? 400 : 500).end();
    }
  });
}

function listen(server, ...address) {
  return new Promise((ready, reject) => {
    server.once('error', reject);
    server.listen(...address, () => {
      server.off('error', reject);
      ready();
    });
  });
}

async function serve(withCsp) {
  let port;
  let failure;
  let web;
  const control = createServer((req, res) => {
    if (req.method === 'GET' && req.url === '/status') {
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ port, failure }));
    } else if (req.method === 'POST' && req.url === '/stop' && (port || failure)) {
      res.end('OK', () => {
        control.close();
        control.closeAllConnections();
        web?.close();
        web?.closeAllConnections();
      });
    } else {
      res.writeHead(404).end();
    }
  });
  try {
    await listen(control, controlPipe);
  } catch (error) {
    if (error.code === 'EADDRINUSE') return;
    throw error;
  }

  try {
    const root = await realpath(content);
    if (!await findFile(root, join(root, 'index.html')) || !await findFile(root, join(root, '404.html'))) {
      throw new Error('The app folder is incomplete.');
    }
    web = createStaticServer(root, withCsp);
    for (let candidate = firstPort; candidate <= lastPort; candidate++) {
      try {
        await listen(web, candidate, host);
        port = candidate;
        return;
      } catch (error) {
        if (error.code !== 'EADDRINUSE' && error.code !== 'EACCES') throw error;
      }
    }
    throw new Error('Ports 43120 through 43129 are unavailable.');
  } catch (error) {
    failure = error.message;
    setTimeout(() => control.close(), 3000);
  }
}

function command(path, method = 'GET') {
  return new Promise(resolve => {
    const req = request({ socketPath: controlPipe, path, method, timeout: 500 }, res => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', chunk => { body += chunk; });
      res.on('end', () => resolve(body));
      res.on('error', () => resolve(null));
    }).on('error', () => resolve(null)).on('timeout', () => req.destroy());
    req.end();
  });
}

async function start(withCsp, openBrowser) {
  let status = await command('/status');
  if (status === null) {
    const child = spawn(process.execPath, [__filename, 'serve', ...(withCsp ? [] : ['--no-csp'])], {
      detached: true, windowsHide: true, stdio: 'ignore',
    });
    child.on('error', error => { console.error(error.message); });
    child.unref();
  }
  for (let tries = 0; tries < 50; tries++) {
    const { port, failure } = status === null ? {} : JSON.parse(status);
    if (failure) throw new Error(failure);
    if (Number.isInteger(port) && port >= firstPort && port <= lastPort) {
      const url = 'http://' + host + ':' + port + '/';
      console.log(url);
      if (openBrowser) {
        const browser = spawnSync('rundll32.exe', ['url.dll,FileProtocolHandler', url], {
          stdio: 'ignore', windowsHide: true, timeout: 5000,
        });
        if (browser.status !== 0) console.error('Open this address in your browser: ' + url);
      }
      return;
    }
    await delay(100);
    status = await command('/status');
  }
  throw new Error('The server did not become ready. See README-AR.txt.');
}

async function main() {
  const [, , action, ...options] = process.argv;
  const withCsp = !options.includes('--no-csp');
  if (action === 'serve') await serve(withCsp);
  else if (action === 'start') await start(withCsp, !options.includes('--no-browser'));
  else if (action === 'stop') {
    for (let tries = 0; tries < 50; tries++) {
      const result = await command('/stop', 'POST');
      if (result === null || result === 'OK') {
        console.log(result === 'OK' ? 'Password Security Lab stopped.' : 'This copy is not running.');
        return;
      }
      await delay(100);
    }
    throw new Error('Unable to stop this copy. Please try again.');
  } else throw new Error('Use Start.bat or Stop.bat.');
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
