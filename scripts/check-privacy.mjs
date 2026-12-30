/** 扫描源码与构建结果：凭据、私人路径、第三方资源、检查器的外发能力、他站残留 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, DIST, walk, rel, reporter } from './lib/project.mjs';
import { pages } from './lib/dist.mjs';

const r = reporter('check:privacy');
const files = [...walk(join(ROOT, 'src')), ...walk(join(ROOT, 'public')), ...walk(DIST)].filter((f) => /\.(astro|ts|json|md|html|js|css|xml|txt|svg|webmanifest)$|_headers$/.test(f));
const RULES = [
  [/C:\\+Users\\+(?!USER\b|用户名|你的)[A-Za-z0-9]+|\/(home|Users)\/(?!user\b|you\b|USER\b)[a-z][a-z0-9]+\//g, '本机路径'],
  [/\b[0-9a-f]{8}-[0-9a-f]{4}-[1-9a-f][0-9a-f]{3}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, '疑似真实 UUID'],
  [/\b(vless|vmess|trojan|ss|hysteria2|hy2|tuic):\/\/[^\s"'<`）)]{12,}/g, '节点链接'],
  [/[\w.+-]+@(gmail|googlemail|outlook|hotmail|live|icloud|yahoo|qq|163|126|foxmail)\.com/gi, '私人邮箱'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/g, '私钥'],
  [/hiddify/gi, '其他站点残留'],
  [/google-analytics|googletagmanager|clarity\.ms|hm\.baidu|umami|plausible/gi, '统计脚本'],
  [/(全网最|第一名|零风险|永久免费|官方中文版)/g, '禁用宣传语'],
];
/** 站长公开的联系邮箱，其余个人邮箱一律报错 */
const CONTACT = readFileSync(join(ROOT, 'src/data/site.ts'), 'utf8').match(/email: '([^']+)'/)?.[1];
const ALLOW = [/check-privacy/, /schema-index\.json$/];
for (const f of files) {
  if (ALLOW.some((a) => a.test(f))) continue;
  const t = readFileSync(f, 'utf8');
  for (const [re, why] of RULES) for (const m of t.matchAll(re)) {
    if (m[0] === CONTACT || /^0{8}-/.test(m[0]) || /example\.(com|org)|192\.0\.2|198\.51\.100|203\.0\.113/.test(m[0])) continue;
    r.error(rel(f), `${why}：${m[0].slice(0, 50)}`);
  }
}
// 公网 IP：只允许文档保留段、私有段和少数示意
for (const f of walk(join(ROOT, 'src'), (p) => /\.(md|json|ts|astro)$/.test(p))) {
  for (const m of readFileSync(f, 'utf8').matchAll(/(?<![\d.])(\d{1,3}(?:\.\d{1,3}){3})(?![\d.])/g)) {
    if (/^(0\.|127\.|10\.|192\.168\.|192\.0\.2\.|198\.51\.100\.|203\.0\.113\.|172\.(1[6-9]|2\d|3[01])\.|100\.64\.|224\.|255\.|198\.1[89]\.|169\.254\.|128\.0\.0\.0)/.test(m[1])) continue;
    r.warn(rel(f), `公网 IP ${m[1]}，确认是不是文档示例`);
  }
}
for (const p of pages()) {
  for (const el of p.doc.querySelectorAll('script[src], img[src], link[rel="stylesheet"], iframe, source')) { const u = el.getAttribute('src') ?? el.getAttribute('href') ?? ''; if (/^https?:|^\/\//.test(u)) r.error(p.path, `第三方资源 ${u}`); }
  if (p.doc.querySelector('form[action]')) r.error(p.path, '表单带有提交地址');
}
// 检查器脚本里不允许出现任何外发或存储接口
for (const f of ['src/scripts/checker.ts', 'src/lib/config-check.ts', 'src/lib/json-scan.ts', 'src/lib/privacy-redaction.ts']) {
  const code = readFileSync(join(ROOT, f), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  for (const api of ['fetch(', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'EventSource', 'localStorage', 'sessionStorage', 'indexedDB', 'document.cookie', 'readText', 'history.pushState', 'history.replaceState', 'console.', 'location.search', 'location.hash']) if (code.includes(api)) r.error(f, `出现 ${api}`);
}
const h = existsSync(join(DIST, '_headers')) ? readFileSync(join(DIST, '_headers'), 'utf8') : '';
if (!/\/tools\/config-check\/\n\s+Content-Security-Policy:[^\n]*connect-src 'none'/.test(h)) r.error('_headers', '检查器页面没有禁止联网');
for (const k of ['Content-Security-Policy', 'X-Content-Type-Options', 'Referrer-Policy']) if (!h.includes(k)) r.error('_headers', `缺少 ${k}`);
r.done(`扫描 ${files.length} 个文件`);
