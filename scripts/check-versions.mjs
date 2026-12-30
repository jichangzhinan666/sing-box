/** 版本一致性：releases.json、模板、文章、检查器目标、字段数据。加 --online 对照 GitHub 当前发布与文件名。 */
import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { ROOT, TARGET, readJson, reporter, splitFrontmatter, walk, rel } from './lib/project.mjs';
import { TARGETS } from '../src/lib/config-check.ts';
import { LIFECYCLE, cmp } from '../src/data/lifecycle.ts';
import { FIELDS } from '../src/data/fields.ts';
import { DOWNLOADS } from '../src/data/clients.ts';

const r = reporter('check:versions');
const rel1 = readJson('src/data/releases.json');
const index = readJson('src/data/schema-index.json');
if (rel1.stable !== TARGET) r.error('releases.json', `稳定版 ${rel1.stable} 与脚本目标 ${TARGET} 不一致`);
for (const v of [rel1.stable, rel1.prerelease]) if (!index.versions[v]) r.error('schema-index.json', `没有 ${v}`);
for (const t of TARGETS) if (t.schema && !index.versions[t.schema]) r.error('TARGETS', `${t.id} 指向不存在的 schema ${t.schema}`);
if (!rel1.items.some((i) => i.version === rel1.stable && i.channel === 'stable')) r.error('releases.json', '稳定版条目缺失');
for (const i of rel1.items) if ((/alpha|beta|rc/.test(i.version) ? 'prerelease' : 'stable') !== i.channel) r.error(i.version, '通道写错');
for (const l of LIFECYCLE) { if (l.deprecated && l.removed && cmp(l.removed, l.deprecated) <= 0) r.error(l.id, '移除版本早于弃用版本'); if (l.removed && l.planned) r.error(l.id, '同时写了已移除和计划移除'); }

const seen = new Set();
const anchors = new Set();
const strip = (p) => p.replace(/\[\]/g, '');
const v = index.versions[TARGET];
for (const f of FIELDS) {
  if (seen.has(f.path)) r.error(f.path, '字段重复，应只有一个主 URL');
  seen.add(f.path);
  if (anchors.has(f.url)) r.error(f.path, `锚点冲突 ${f.url}`);
  anchors.add(f.url);
  if (!f.description || f.description.length < 6) r.error(f.path, '说明太短');
  if (!f.docUrl.startsWith('https://sing-box.sagernet.org/')) r.error(f.path, '出处不是官方文档');
  // 字段必须能在官方 schema 里找到；已弃用的例外
  const p = strip(f.path);
  const parent = p.includes('.') ? p.slice(0, p.lastIndexOf('.')) : '';
  const name = p.slice(p.lastIndexOf('.') + 1).replace(/\[.*$/, '');
  const lists = Object.entries(v.paths).filter(([k]) => k === parent || k.replace(/\[[^\]]+\]/g, '') === parent).map(([, i]) => index.lists[i]).filter(Boolean);
  if (!f.deprecatedSince && !f.removedSince && !/\[[^\]]+\]$/.test(p)) {
    if (!lists.length) r.warn(f.path, `schema 里没有父路径 ${parent || '(根)'}，请人工核对`);
    else if (!lists.some((l) => l.includes(name))) r.error(f.path, `官方 ${TARGET} schema 里没有这个字段`);
  }
}
for (const file of walk(join(ROOT, 'src/content/articles'), (p) => p.endsWith('.md'))) {
  const fm = splitFrontmatter(readFileSync(file, 'utf8'));
  const range = fm.get('coreVersionRange') ?? '';
  if (!range.includes('1.14')) r.error(rel(file), `coreVersionRange 没有覆盖 1.14：${range}`);
  const gui = fm.get('guiVersion');
  if (gui && gui !== 'null' && !gui.includes('1.14')) r.error(rel(file), `guiVersion：${gui}`);
  for (const m of fm.body.matchAll(/(最新稳定版|当前稳定版)[^\n]{0,12}?(1\.\d+\.\d+)/g)) if (m[2] !== rel1.stable) r.error(rel(file), `写的${m[1]}是 ${m[2]}`);
}
let online = '未联网核对';
if (process.argv.includes('--online')) {
  const res = await fetch('https://api.github.com/repos/SagerNet/sing-box/releases?per_page=20', { headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'version-check' }, signal: AbortSignal.timeout(20000) });
  if (res.status === 403 || res.status === 429) {
    // 匿名接口限流时改读公开网页；网页上没有核对每个版本的发布日期
    const page = 'https://github.com/SagerNet/sing-box/releases';
    const get = async (u) => { const q = await fetch(u, { signal: AbortSignal.timeout(20000) }); if (!q.ok) throw new Error(`${u} HTTP ${q.status}`); return q; };
    const stable = (await get(`${page}/latest`)).url.split('/v').pop();
    const feed = [...(await (await get(`${page}.atom`)).text()).matchAll(/releases\/tag\/v([\w.-]+)"/g)].map((m) => m[1]);
    const pre = feed.find((x) => /alpha|beta|rc/.test(x));
    if (stable !== rel1.stable) r.error('releases.json', `GitHub 稳定版已是 ${stable}`);
    if (pre !== rel1.prerelease) r.warn('releases.json', `GitHub 预发布版已是 ${pre}`);
    const html = await (await get(`${page}/expanded_assets/v${rel1.stable}`)).text();
    const items = html.split('<li').slice(1);
    const files = DOWNLOADS.filter((d) => d.file);
    let hashes = 0;
    for (const d of files) {
      const li = items.find((x) => x.includes(`/${d.file}"`));
      if (!li) r.error(d.file, '发布页没有这个文件');
      else if (d.sha256) { const sum = /sha256:([0-9a-f]{64})/.exec(li)?.[1]; if (!sum) r.warn(d.file, '网页上没读到 SHA-256'); else if (sum !== d.sha256) r.error(d.file, 'SHA-256 不一致'); else hashes++; }
    }
    online = `接口限流，改读公开网页：稳定版 ${stable}，预发布版 ${pre}，核对 ${files.length} 个文件名、${hashes} 个 SHA-256，未核对发布日期`;
  } else if (!res.ok) r.error('GitHub', `HTTP ${res.status}`);
  else {
    const list = await res.json();
    const stable = list.find((x) => !x.prerelease && !x.draft)?.tag_name.slice(1);
    const pre = list.find((x) => x.prerelease)?.tag_name.slice(1);
    online = `GitHub 稳定版 ${stable}，预发布版 ${pre}`;
    if (stable !== rel1.stable) r.error('releases.json', `GitHub 稳定版已是 ${stable}`);
    if (pre !== rel1.prerelease) r.warn('releases.json', `GitHub 预发布版已是 ${pre}`);
    for (const i of rel1.items) { const x = list.find((y) => y.tag_name === `v${i.version}`); if (x && x.published_at.slice(0, 10) !== i.publishedAt) r.error(i.version, `发布日期应为 ${x.published_at.slice(0, 10)}`); }
    const now = list.find((x) => x.tag_name === `v${rel1.stable}`);
    if (now) {
      const assets = [];
      for (let page = 1; page < 5; page++) { const q = await fetch(`https://api.github.com/repos/SagerNet/sing-box/releases/${now.id}/assets?per_page=100&page=${page}`, { headers: { 'User-Agent': 'version-check' } }); if (!q.ok) { r.error('GitHub', `读取文件清单时返回 HTTP ${q.status}，稍后重试`); break; } const a = await q.json(); assets.push(...a); if (a.length < 100) break; }
      for (const d of DOWNLOADS) if (d.file) { const a = assets.find((x) => x.name === d.file); if (!a) r.error(d.file, '发布页没有这个文件'); else if (d.sha256 && a.digest !== `sha256:${d.sha256}`) r.error(d.file, 'SHA-256 不一致'); }
      online += `，核对 ${DOWNLOADS.filter((d) => d.file).length} 个文件名`;
    }
  }
}
r.done(`字段 ${FIELDS.length}，弃用条目 ${LIFECYCLE.length}，${online}`);
