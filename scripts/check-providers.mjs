/** 机场数据：字段完整、证据规则、价格换算、推广标记、敏感信息 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, DIST, walk, reporter } from './lib/project.mjs';
import { perMonth } from '../src/lib/pricing.ts';
import { PROVIDER_ORDER, SITE_PICK, orderNote, orderProviders } from '../src/data/provider-order.ts';
import { SPEED_TESTS } from '../src/data/speed-tests.ts';

const r = reporter('check:providers');
const list = walk(join(ROOT, 'src/data/providers')).map((f) => JSON.parse(readFileSync(f, 'utf8')));
const MONTHS = { month: 1, quarter: 3, 'half-year': 6, year: 12, 'two-year': 24, 'three-year': 36, 'one-time': null };
const slugs = new Set();
let plans = 0;
for (const p of list) {
  if (slugs.has(p.slug)) r.error(p.slug, 'slug 重复');
  slugs.add(p.slug);
  if (!['site-owned', 'affiliate', 'none', 'unknown'].includes(p.relationship)) r.error(p.slug, 'relationship 无效');
  if (p.slug === 'lingdongyun' && p.relationship !== 'site-owned') r.error(p.slug, '自营关系没有标出');
  if (!/^https:\/\//.test(p.affiliateUrl)) r.error(p.slug, '推广链接不是 HTTPS');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.planCheckedAt ?? '')) r.error(p.slug, '没有价格核对日期');
  for (const [k, v] of Object.entries(p)) if (typeof v === 'string' && /^- |\n/.test(v)) r.error(p.slug, `${k} 是没解析好的列表`);
  if (!p.limits.length) r.error(p.slug, '没有写限制');
  if (!existsSync(join(ROOT, 'src/assets/logos', p.logoPath))) r.warn(p.slug, '没有 Logo，页面用文字代替');
  for (const c of p.compatibility) {
    if (c.evidenceStatus === 'hands-on' && (!c.coreVersion || !c.platform || !c.clientName || !c.redactedEvidence.length)) r.error(p.slug, '标为已实测，但缺少版本、平台或证据');
    if (c.evidenceStatus === 'owner-verified' && (c.nativeJson !== true || c.importResult !== 'success' || c.connectionResult !== 'success' || !c.scopeNote.includes('站长核实') || !c.scopeNote.includes('没有记录'))) r.error(p.slug, '标为站长核实，但结论不完整，或没写明依据和缺少的记录');
    if (c.evidenceStatus === 'owner-verified' && p.relationship === 'site-owned' && !c.scopeNote.includes('自营')) r.error(p.slug, '自营品牌的核实说明没有写明是自己核实');
    if (c.evidenceStatus === 'documented' && !c.sourceUrls.length) r.error(p.slug, '标为有文档，但没有来源网址');
    if (c.evidenceStatus === 'unknown' && c.nativeJson !== null) r.error(p.slug, '没有证据却写了 nativeJson');
    if (!c.scopeNote) r.error(p.slug, '缺少适用范围说明');
  }
  for (const x of p.plans) {
    plans++;
    if (!(x.priceCny > 0)) r.error(p.slug, `${x.name} 价格无效`);
    if (MONTHS[x.period] !== x.periodMonths) r.error(p.slug, `${x.name} 周期月数错误`);
    if (x.kind === 'one-time' && perMonth(x) !== null) r.error(p.slug, `${x.name} 一次性流量被折算成月价`);
    if (x.trafficGb === null && x.kind !== 'custom') r.error(p.slug, `${x.name} 缺少流量`);
    if (!x.sourceRef || !x.verifiedAt) r.error(p.slug, `${x.name} 缺少出处`);
  }
  if (/([?&/](token|subscribe|sub)=?|vless:\/\/|vmess:\/\/|trojan:\/\/|ss:\/\/)/i.test(JSON.stringify(p))) r.error(p.slug, '疑似订阅链接或节点');
}
if (new Set(PROVIDER_ORDER).size !== PROVIDER_ORDER.length) r.error('顺序', 'provider-order.ts 有重复');
for (const s of PROVIDER_ORDER) if (!slugs.has(s)) r.error('顺序', `${s} 没有资料文件`);
for (const s of slugs) if (!PROVIDER_ORDER.includes(s)) r.error('顺序', `${s} 没有写进 provider-order.ts`);
for (const t of SPEED_TESTS) {
  if (!slugs.has(t.slug)) r.error('测速图', `${t.slug} 没有资料文件`);
  if (!existsSync(join(ROOT, 'src/assets/speed', `${t.slug}.webp`))) r.error('测速图', `${t.slug} 缺少图片`);
}
if (existsSync(DIST)) {
  // 出现“第一推荐”就必须同时写明自营，并说明不是测速排名
  for (const f of walk(DIST).filter((x) => x.endsWith('.html'))) {
    const html = readFileSync(f, 'utf8');
    if (html.includes('本站第一推荐') && list.find((p) => p.slug === SITE_PICK)?.relationship === 'site-owned' && !html.includes('自营')) r.error(f, '写了第一推荐，但没有写明自营');
  }
  for (const f of ['index.html', 'providers/speed-tests/index.html']) {
    const html = readFileSync(join(DIST, f), 'utf8');
    for (const t of SPEED_TESTS) if (!html.includes(t.headline)) r.error(f, `缺少 ${t.slug} 的测速解说`);
    // 晚高峰记录要和较快的那组一起出现，并写明日期和网络
    for (const { slug, evening: e } of SPEED_TESTS) if (e) for (const x of [e.date, e.network, e.card]) for (const [where, page] of [[f, html], [slug, readFileSync(join(DIST, `providers/${slug}/index.html`), 'utf8')]]) if (!page.includes(x)) r.error(where, `缺少晚高峰记录：${x}`);
    if (!/不是测速排名/.test(html)) r.error(f, '没有说明推荐不是测速排名');
  }
  // 首页的订阅内容是次要模块：必须排在下载和知识内容后面，并写明关系与“收录不等于推荐”
  const home = readFileSync(join(DIST, 'index.html'), 'utf8');
  const at = ['id="download"', 'id="what"', 'id="lab"', 'id="learn"', 'id="sub"', 'data-speed'].map((x) => home.indexOf(x));
  if (at.includes(-1) || at.some((x, i) => i && x < at[i - 1])) r.error('index.html', '下载、概念、实验室、知识、订阅的先后顺序不对');
  if (!home.includes('收录不等于推荐') || !home.includes('自营')) r.error('index.html', '订阅模块没有写明关系');
  // 页面上的实际顺序要与登记的一致，并且旁边写明顺序由本站编排
  const known = list.filter((p) => PROVIDER_ORDER.includes(p.slug));
  const page = (f) => readFileSync(join(DIST, f), 'utf8');
  for (const [f, n] of [['providers/index.html', PROVIDER_ORDER.length]]) {
    const shown = page(f).split('data-row').slice(1).map((x) => /href="\/providers\/([\w-]+)\/"/.exec(x)?.[1]);
    if (shown.join() !== PROVIDER_ORDER.slice(0, n).join()) r.error(f, `品牌顺序与 provider-order.ts 不一致：${shown.join('、')}`);
    if (!page(f).includes(orderNote(orderProviders(known)))) r.error(f, '没有写明默认顺序由本站编排');
  }
  for (const p of list) {
    const html = readFileSync(join(DIST, `providers/${p.slug}/index.html`), 'utf8');
    for (const m of html.matchAll(/<a[^>]+href="([^"]+)"[^>]*>/g)) if (m[1].replaceAll('&amp;', '&') === p.affiliateUrl && !/rel="sponsored nofollow noopener noreferrer"/.test(m[0])) r.error(p.slug, '推广链接缺少 rel');
    if (p.compatibility.some((c) => c.evidenceStatus === 'owner-verified') && !html.includes(p.compatibility[0].scopeNote)) r.error(p.slug, '页面没有写明核实依据');
    if (!html.includes('前往服务商（推广）')) r.error(p.slug, '按钮没有写明推广');
    if (p.relationship === 'site-owned' && !html.includes('本站自营')) r.error(p.slug, '页面没有写自营');
  }
}
const st = (k) => list.filter((p) => p.compatibility.some((c) => c.evidenceStatus === k)).length;
r.done(`${list.length} 家，套餐价格 ${plans} 条；已实测 ${st('hands-on')}，站长核实 ${st('owner-verified')}，有文档 ${st('documented')}，提到 sing-box ${list.filter((p) => p.mentionsSingBox).length}`);
