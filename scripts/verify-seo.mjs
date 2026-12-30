/** 检查构建后的 HTML、sitemap、robots 与路由表是否一致 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { DIST, reporter } from './lib/project.mjs';
import { pages } from './lib/dist.mjs';
import { ROUTES } from '../src/data/routes.ts';

const SITE = 'https://sing-box.blog';
const r = reporter('check:seo');
const all = pages();
const meta = (d, k) => d.querySelector(`meta[name="${k}"], meta[property="${k}"]`)?.getAttribute('content');
const sitemap = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)];
const listed = new Set(locs.map((m) => m[1]));
const seen = { title: new Map(), desc: new Map(), h1: new Map() };
const indexable = [];
const inbound = new Map();

for (const p of all) {
  const { doc: d, path } = p;
  const head = d.querySelector('head');
  const title = head.querySelector('title')?.text ?? '';
  const desc = meta(d, 'description') ?? '';
  const h1 = d.querySelectorAll('h1');
  const robots = meta(d, 'robots');
  const canonical = d.querySelector('link[rel="canonical"]')?.getAttribute('href');
  const noindex = /noindex/.test(robots ?? '');
  if (d.querySelector('html').getAttribute('lang') !== 'zh-CN') r.error(path, 'lang 不是 zh-CN');
  if (h1.length !== 1) r.error(path, `H1 数量 ${h1.length}`);
  if (!title) r.error(path, '没有 title');
  if (desc.length < 20) r.error(path, 'description 太短');
  if (path !== '/404.html' && !/^\/([a-z0-9-]+\/)*$/.test(path)) r.error(path, 'URL 不是小写加尾斜线');
  for (const k of ['og:title', 'og:description', 'og:url', 'og:image', 'og:image:alt', 'twitter:card', 'twitter:image']) if (!meta(d, k)) r.error(path, `缺少 ${k}`);
  const og = meta(d, 'og:image');
  if (og && !existsSync(join(DIST, og.slice(SITE.length)))) r.error(path, `OG 图不存在：${og}`);
  let level = 0;
  for (const h of d.querySelectorAll('main h1, main h2, main h3, main h4')) { const n = Number(h.tagName[1]); if (n > level + 1) r.error(path, `标题跳级到 ${h.tagName}：${h.text.slice(0, 20)}`); level = n; }
  for (const i of d.querySelectorAll('img')) { if (i.getAttribute('alt') === undefined) r.error(path, '图片没有 alt'); if (!i.getAttribute('width') || !i.getAttribute('height')) r.error(path, '图片没有尺寸'); }
  for (const s of d.querySelectorAll('script')) if (!s.getAttribute('src') && s.getAttribute('type') !== 'application/ld+json') r.error(path, '有内联脚本，会被 CSP 拦截');
  for (const el of d.querySelectorAll('[id]')) if (d.querySelectorAll(`[id="${el.id}"]`).length > 1) r.error(path, `id 重复：${el.id}`);

  const types = [];
  for (const s of d.querySelectorAll('script[type="application/ld+json"]')) {
    let data;
    try { data = JSON.parse(s.text); } catch { r.error(path, 'JSON-LD 无法解析'); continue; }
    for (const n of data['@graph']) {
      types.push(n['@type']);
      if (['SoftwareApplication', 'Product', 'Review', 'AggregateRating', 'HowTo'].includes(n['@type'])) r.error(path, `不应出现 ${n['@type']}`);
      if (n['@type'] === 'FAQPage') { const text = d.querySelector('main').text.replace(/\s+/g, ''); for (const q of n.mainEntity) if (!text.includes(q.name.replace(/\s+/g, '')) || !text.includes(q.acceptedAnswer.text.replace(/\s+/g, ''))) r.error(path, `FAQ 结构化数据与页面不一致：${q.name}`); }
      if (n['@type'] === 'BreadcrumbList') { const crumb = d.querySelectorAll('.crumbs li').map((x) => x.text.trim()); if (path !== '/' && crumb.join() !== n.itemListElement.map((x) => x.name).join()) r.error(path, '面包屑与结构化数据不一致'); }
    }
  }
  if (/aggregateRating|ratingValue|reviewCount/.test(p.html)) r.error(path, '出现评分字段');
  if (path === '/' && !types.includes('WebSite')) r.error(path, '首页缺少 WebSite');

  if (noindex) { if (canonical) r.error(path, 'noindex 页不应有 canonical'); if (listed.has(SITE + path)) r.error(path, 'noindex 页在 sitemap 里'); }
  else {
    indexable.push(path);
    if (canonical !== SITE + path) r.error(path, `canonical 错误：${canonical}`);
    if (!listed.has(SITE + path)) r.error(path, '可索引页不在 sitemap');
    if (title.length > 65) r.warn(path, `title ${title.length} 字，可能被截断`);
    for (const [k, v] of [['title', title], ['desc', desc], ['h1', h1[0]?.text.trim()]]) { if (seen[k].has(v)) r.error(path, `${k} 与 ${seen[k].get(v)} 重复`); seen[k].set(v, path); }
  }
  for (const a of d.querySelectorAll('main a[href^="/"]')) { const t = a.getAttribute('href').split('#')[0]; if (t !== path) inbound.set(t, (inbound.get(t) ?? new Set()).add(path)); }
}
for (const p of indexable) if (p !== '/' && !(inbound.get(p)?.size)) r.error(p, '孤岛页：正文没有任何页面链接到它');
const built = new Set(all.map((p) => p.path));
for (const [, loc, mod] of locs) { if (!built.has(loc.slice(SITE.length))) r.error('sitemap', `不存在的页面 ${loc}`); if (!/^\d{4}-\d{2}-\d{2}$/.test(mod)) r.error('sitemap', `lastmod 格式 ${mod}`); }
for (const x of ROUTES) {
  if (x.path.includes('[')) continue;
  const page = all.find((p) => p.path === x.path);
  if (x.status === 'draft') { if (page) r.error(x.path, '草稿被构建了'); if (!x.reason) r.error(x.path, '草稿没写原因'); continue; }
  if (!page) { r.error(x.path, '没有构建出来'); continue; }
  if (page.doc.querySelector('title').text !== x.seoTitle) r.error(x.path, 'title 与 routes.ts 不一致');
  if (page.doc.querySelector('h1').text.replace(/\s+/g, ' ').trim() !== x.h1) r.error(x.path, `H1 与 routes.ts 不一致：${page.doc.querySelector('h1').text}`);
}
if (!/^Sitemap: https:\/\/sing-box\.blog\/sitemap\.xml$/m.test(readFileSync(join(DIST, 'robots.txt'), 'utf8'))) r.error('robots.txt', '没有指向 sitemap');
for (const f of ['home', 'article', 'page']) { const m = await sharp(join(DIST, `og/${f}.png`)).metadata(); if (m.width !== 1200 || m.height !== 630) r.error(`og/${f}.png`, `${m.width}x${m.height}`); }
for (const f of ['404.html', 'favicon.ico', 'apple-touch-icon.png', 'site.webmanifest', '_headers']) if (!existsSync(join(DIST, f))) r.error(f, '缺失');
r.done(`页面 ${all.length}，可索引 ${indexable.length}，sitemap ${locs.length}`);
