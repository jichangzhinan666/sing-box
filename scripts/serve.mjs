/** 本地生产预览：读 dist，应用 _headers，返回真实 404，缺尾斜线时 308 跳转。只监听 127.0.0.1。 */
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';
import { gzipSync } from 'node:zlib';
import { DIST } from './lib/project.mjs';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };

export function parseHeaders(text) {
  const rules = [];
  for (const line of text.split('\n')) {
    if (/^\S/.test(line)) rules.push({ re: new RegExp(`^${line.trim().replace(/[.+?^${}()|[\]\\]/g, '\\$&').replaceAll('*', '.*')}$`), set: [] });
    else if (line.trim()) { const i = line.indexOf(':'); rules.at(-1)?.set.push([line.slice(0, i).trim(), line.slice(i + 1).trim()]); }
  }
  return rules;
}

export function start(port = 0) {
  const rules = parseHeaders(readFileSync(join(DIST, '_headers'), 'utf8'));
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const headers = {};
    // Cloudflare Pages 对同名响应头用逗号合并
    for (const r of rules) if (r.re.test(path)) for (const [k, v] of r.set) headers[k] = headers[k] ? `${headers[k]}, ${v}` : v;
    delete headers['Strict-Transport-Security'];
    let file = normalize(join(DIST, path));
    if (file !== DIST && !file.startsWith(DIST + sep)) { res.writeHead(400).end(); return; }
    if (existsSync(file) && statSync(file).isDirectory()) {
      if (!path.endsWith('/')) { res.writeHead(308, { Location: `${path}/` }).end(); return; }
      file = join(file, 'index.html');
    }
    const ok = existsSync(file) && !/[\\/]_headers$/.test(file);
    if (!ok) file = join(DIST, '404.html');
    let body = readFileSync(file);
    const type = TYPES[extname(file)] ?? 'application/octet-stream';
    if (/text|json|xml|javascript|svg/.test(type) && /gzip/.test(req.headers['accept-encoding'] ?? '')) { body = gzipSync(body); headers['Content-Encoding'] = 'gzip'; }
    res.writeHead(ok ? 200 : 404, { ...headers, 'Content-Type': type, 'Content-Length': body.length });
    res.end(body);
  });
  return new Promise((done) => server.listen(port, '127.0.0.1', () => done({ server, url: `http://127.0.0.1:${server.address().port}` })));
}

if (process.argv[1]?.endsWith('serve.mjs')) {
  const { url } = await start(Number(process.env.PORT) || 4329);
  console.log(`预览 dist：${url}`);
}
