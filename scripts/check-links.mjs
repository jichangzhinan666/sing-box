/** 站内链接与锚点；加 --external 再检查外链状态码 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { DIST, reporter } from './lib/project.mjs';
import { pages } from './lib/dist.mjs';

const external = process.argv.includes('--external');
const r = reporter(external ? 'check:links --external' : 'check:links');
const all = pages();
const ids = new Map(all.map((p) => [p.path, new Set(p.doc.querySelectorAll('[id]').map((e) => e.id))]));
const out = new Map();
let internal = 0;
for (const p of all) {
  for (const a of p.doc.querySelectorAll('a[href], link[href], img[src], script[src]')) {
    const href = a.getAttribute('href') ?? a.getAttribute('src');
    if (/^(mailto:|data:)/.test(href)) continue;
    if (/^https?:/.test(href)) {
      if (href.startsWith('https://sing-box.blog')) continue;
      if (!href.startsWith('https:')) r.error(p.path, `非 HTTPS 外链 ${href}`);
      if (a.getAttribute('target') === '_blank' && !/noopener/.test(a.getAttribute('rel') ?? '')) r.error(p.path, `新窗口外链缺少 noopener：${href}`);
      out.set(href, (out.get(href) ?? new Set()).add(p.path));
      continue;
    }
    internal++;
    if (!a.text?.trim() && a.tagName === 'A' && !a.getAttribute('aria-label')) r.error(p.path, `链接没有文字：${href}`);
    const [path, hash] = href.split('#');
    const target = path === '' ? p.path : path;
    if (ids.has(target)) { if (hash && !ids.get(target).has(decodeURIComponent(hash))) r.error(p.path, `锚点不存在：${href}`); }
    else if (!existsSync(join(DIST, target)) || target.endsWith('/')) r.error(p.path, `站内链接失效：${href}`);
  }
}
let checked = 0;
if (external) {
  // 推广链接只查格式，不发请求，避免制造虚假点击
  const list = [...out.keys()].filter((u) => !/[#?&/]code=/.test(u));
  console.log(`外链 ${out.size} 个，其中推广链接 ${out.size - list.length} 个不请求`);
  const queue = [...list];
  const visit = async (u) => {
    for (let n = 0; n < 2; n++) {
      try {
        const res = await fetch(u.split('#')[0], { redirect: 'follow', signal: AbortSignal.timeout(12000), headers: { 'User-Agent': 'Mozilla/5.0 (link checker)' } });
        await res.body?.cancel();
        if (res.ok) return null;
        if (n) return `HTTP ${res.status}`;
      } catch (e) { if (n) return e.name; }
    }
  };
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (let u; (u = queue.shift()); checked++) { const bad = await visit(u); if (bad) r.error([...out.get(u)][0], `${u} ${bad}`); }
  }));
}
r.done(`站内链接 ${internal} 处，外链 ${out.size} 个${external ? `，已请求 ${checked}` : '，未请求'}`);
