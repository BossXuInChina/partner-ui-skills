#!/usr/bin/env node
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync, watch } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { buildOfflinePreview } from './preview_sfc.mjs';

const script = fileURLToPath(import.meta.url);
const usage =
  'node scripts/serve_sfc.mjs --dir <path> [--entry <file>] [--port 4175] [--host 127.0.0.1] [--mode debug|share] [--once]';

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
};

const reloadScript = `<script>
(() => {
  const es = new EventSource('/__pui_reload');
  es.onmessage = (event) => {
    if (event.data === 'reload') location.reload();
  };
})();
</script></body>`;

function renderErrorPage(errors) {
  const escaped = errors
    .map((item) => {
      const loc = item.location
        ? `${item.location.file}:${item.location.line}:${item.location.column + 1}`
        : 'build';
      return `${loc}: ${item.text}`;
    })
    .join('\n')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>Partner UI 预览编译失败</title>
<style>body{margin:0;padding:24px;font:14px/1.6 ui-monospace,SFMono-Regular,Menlo,monospace;background:#18181b;color:#fca5a5}
h1{margin:0 0 12px;font-size:16px;color:#fff}pre{white-space:pre-wrap;background:#27272a;padding:16px;border-radius:8px}</style>
</head><body><h1>Vue 3 SFC 编译错误（保存源码后将自动重试）</h1><pre>${escaped}</pre>${reloadScript}</html>`;
}

async function listenWithFallback(server, host, preferredPort) {
  return new Promise((resolveListen, rejectListen) => {
    const onError = (error) => {
      if (error.code === 'EADDRINUSE' && preferredPort !== 0) {
        server.off('error', onError);
        server.listen(0, host, () => resolveListen(server.address().port));
        return;
      }
      rejectListen(error);
    };
    server.once('error', onError);
    server.listen(preferredPort, host, () => {
      server.off('error', onError);
      resolveListen(server.address().port);
    });
  });
}

export async function startSfcDevServer({
  directory,
  entry,
  host = '127.0.0.1',
  port = 4175,
  mode = 'debug',
}) {
  const root = realpathSync(resolve(directory));
  const outDir = mkdtempSync(join(tmpdir(), 'partner-ui-sfc-serve-'));
  const clients = new Set();
  let lastErrors = null;
  let lastHtmlPath = null;
  let building = false;
  let pending = false;

  async function rebuild() {
    if (building) {
      pending = true;
      return;
    }
    building = true;
    try {
      const result = await buildOfflinePreview({
        directory: root,
        out: outDir,
        entry,
        single: false,
        mode,
        tags: true,
      });
      lastErrors = null;
      lastHtmlPath = result.htmlPath;
      return result;
    } catch (error) {
      lastErrors = error.errors?.length ? error.errors : [{ text: error.message }];
      return null;
    } finally {
      building = false;
      if (pending) {
        pending = false;
        void rebuild().then(broadcast);
      }
    }
  }

  function broadcast() {
    for (const res of clients) {
      res.write('data: reload\n\n');
    }
  }

  const initial = await rebuild();

  const server = createServer((req, res) => {
    const urlPath = new URL(req.url ?? '/', `http://${host}`).pathname;
    if (urlPath === '/__pui_reload') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      });
      res.write('retry: 1000\n\n');
      clients.add(res);
      req.on('close', () => clients.delete(res));
      return;
    }
    if (urlPath === '/' || urlPath === '/index.html') {
      if (lastErrors) {
        res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(renderErrorPage(lastErrors));
        return;
      }
      const html = readFileSync(lastHtmlPath, 'utf8').replace('</body>', reloadScript);
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end(html);
      return;
    }
    const target = resolve(outDir, urlPath.replace(/^\/+/, ''));
    if (!target.startsWith(outDir + '/') || !statSync(target, { throwIfNoEntry: false })?.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }
    res.writeHead(200, {
      'Content-Type': mimeTypes[extname(target)] ?? 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    res.end(readFileSync(target));
  });

  const boundPort = await listenWithFallback(server, host, port);
  let timer = null;
  let watcher = null;
  try {
    watcher = watch(root, { recursive: true }, (_event, filename) => {
      if (filename === 'delivery.json') return; // Generated on rebuild.
      if (!filename || /(^|[\\/])(node_modules|dist|preview|\.git)([\\/]|$)/.test(filename)) return;
      if (!/\.(?:vue|[cm]?[jt]s|css|json)$/i.test(filename)) return;
      clearTimeout(timer);
      timer = setTimeout(async () => {
        await rebuild();
        broadcast();
      }, 120);
    });
  } catch {
    /* Recursive watch is best-effort on older kernels. */
  }

  const close = () =>
    new Promise((resolveClose) => {
      clearTimeout(timer);
      watcher?.close();
      for (const res of clients) res.end();
      clients.clear();
      server.close(() => {
        rmSync(outDir, { recursive: true, force: true });
        resolveClose();
      });
    });

  return {
    url: `http://${host}:${boundPort}/`,
    port: boundPort,
    initial,
    lastErrors,
    close,
  };
}

async function main() {
  const { values } = parseArgs({
    options: {
      dir: { type: 'string' },
      entry: { type: 'string' },
      host: { type: 'string', default: '127.0.0.1' },
      port: { type: 'string', default: '4175' },
      mode: { type: 'string', default: 'debug' },
      once: { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help || !values.dir) {
    console.log(usage);
    if (!values.help) process.exitCode = 1;
    return;
  }
  const server = await startSfcDevServer({
    directory: values.dir,
    entry: values.entry,
    host: values.host,
    port: Number(values.port),
    mode: values.mode,
  });
  if (server.lastErrors) {
    console.error('RESULT: FAIL');
    for (const err of server.lastErrors) console.error('ERROR:', err.text);
    if (values.once) {
      await server.close();
      process.exitCode = 1;
      return;
    }
  } else {
    console.log(`RESULT: OK\nPREVIEW_URL: ${server.url}\nFILES: ${server.initial.files}`);
  }
  if (values.once) {
    const response = await fetch(server.url);
    const body = await response.text();
    await server.close();
    if (!response.ok || !body.includes('__puiPreviewInsert')) {
      console.error('SERVE_SMOKE_FAILED:', response.status);
      process.exitCode = 1;
    }
    return;
  }
  process.on('SIGINT', async () => {
    await server.close();
    process.exit(0);
  });
  process.on('SIGTERM', async () => {
    await server.close();
    process.exit(0);
  });
}

if (process.argv[1] && existsSync(process.argv[1]) && realpathSync(process.argv[1]) === script)
  await main();
