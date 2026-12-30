/**
 * 从站长的机场资料库 Markdown 生成 src/data/providers/*.json。
 * 用法：node scripts/import-providers.mjs "资料库.md" [--only=品牌]
 * 会覆盖品牌 JSON。加 --only 只写这一家，其他品牌不动。U1S1 不在前 20 家资料库里，要用 34 家资料库加 --only=U1S1 导入。人工核实的适配证据写在 src/data/provider-evidence.json，不会被覆盖。
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { ROOT, readJson } from './lib/project.mjs';

const file = process.argv[2];
if (!file || !existsSync(file)) { console.error('用法：node scripts/import-providers.mjs "资料库.md"'); process.exit(1); }
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7);
const src = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const srcName = basename(file, '.md').replace(/^机场资料库_(前20家|34家_全部已核实)_/, '机场资料库 ');

const SLUG = { 灵动云: 'lingdongyun', 暮光加速: 'twilight', 微风网络: 'breezenet', 飞猫云: 'flycat', 大佬云: 'dalaoyun', 飞V: 'flyv', 浪网: 'wavenet', 隐形人: 'invisible', 梯子云: 'laddercloud', 无忧连接: 'wuyoulink', Firefly: 'firefly', 全球云: 'quanqiu', 唯兔云: 'onlyrabbit', 灵猫网络: 'civetnet', 跨界云: 'kuajie', 闪跃: 'flashleap', Sogo云: 'sogo', 星岛梦: 'stardream', 光速云: 'lightspeed', U1S1: 'u1s1', 神行加速: 'shenxing' };
const PERIOD = { 月付: ['month', 1], 季付: ['quarter', 3], 半年付: ['half-year', 6], 年付: ['year', 12], 两年付: ['two-year', 24], 三年付: ['three-year', 36] };
const evidence = readJson('src/data/provider-evidence.json');

// 每个品牌的正文从“标题行 + =====”开始
const chunks = src.split(/\n(?=[^\n]+\n={10,}\n)/).filter((c) => /- 中文名：/.test(c));
const section = (chunk, re) => {
  const m = new RegExp(`\\n(${re})[^\\n]*\\n-{10,}\\n([\\s\\S]*?)(?=\\n[^\\n]+\\n-{10,}\\n|$)`).exec(chunk);
  return m ? m[2] : '';
};
const field = (text, name) => new RegExp(`^- ${name}[：:][^\\S\\n]*(\\S.*)$`, 'm').exec(text)?.[1].trim() ?? null;
/** 标题下的缩进子项，合成一句 */
const sublist = (text, name) => { const i = text.indexOf(`- ${name}：\n`); if (i < 0) return null; const rows = /^(?: {2}- .+\n?)+/.exec(text.slice(text.indexOf('\n', i) + 1))?.[0]; return rows ? rows.trim().split('\n').map((r) => r.replace(/^\s*- /, '').replace('：', '为').replace(/为(?=[A-Za-z])/, '为 ')).join('；') : null; };
const gb = (s) => { const m = /([\d.]+)\s*(TB|GB)/.exec(s); return m ? { trafficGb: m[2] === 'TB' ? Math.round(Number(m[1]) * 1000) : Number(m[1]), trafficLabel: `${m[1]} ${m[2]}` } : { trafficGb: null, trafficLabel: null }; };
const notes = (s) => [...s.matchAll(/（([^）]+)）/g)].map((m) => m[1]);

function parsePlans(text, ref, verifiedAt) {
  const plans = [];
  const traffic = {};
  let group = null;
  for (const line of text.split('\n')) {
    const head = /^- ([^：]+?)(（[^）]*）)?：$/.exec(line);
    if (head) { group = head[1]; continue; }
    const row = /^ {2}- (.+)$/.exec(line)?.[1];
    if (!row || !group) { if (/^\S/.test(line)) group = null; continue; }
    const cut = row.indexOf('：');
    if (cut < 0) continue;
    const label = row.slice(0, cut), rest = row.slice(cut + 1);
    const name = label.replace(/（[^）]*）/g, '').trim();
    // “折合 ¥8/月”由页面自己计算，不重复写进备注
    const noteList = [...notes(label), ...notes(rest)].flatMap((n) => n.split(/[；，]/)).filter((n) => !/^折合/.test(n));
    const body = rest.replace(/（[^）]*）/g, '');
    const base = { name, restrictions: noteList.length ? noteList.join('；') : null, sourceRef: ref, verifiedAt };
    const priced = [...body.matchAll(/(三年付|两年付|半年付|季付|月付|年付)\s*¥([\d.]+)/g)];
    if (/周期套餐|长周期/.test(group)) {
      const t = gb(body.split('，')[0]);
      if (t.trafficGb) traffic[name] = t;
      const use = traffic[name];
      if (!use) continue;
      const rows = priced.length ? priced.map((m) => [...PERIOD[m[1]], Number(m[2])]) : [...body.matchAll(/¥([\d.]+)\/月/g)].map((m) => ['month', 1, Number(m[1])]);
      for (const [period, periodMonths, priceCny] of rows) plans.push({ ...base, kind: 'cycle', ...use, trafficPeriod: 'month', period, periodMonths, priceCny });
    } else if (/年付小包|年付轻量版/.test(group)) {
      const p = /¥([\d.]+)\/年/.exec(body);
      if (p) plans.push({ ...base, kind: 'annual-pack', ...gb(body), trafficPeriod: 'month', period: 'year', periodMonths: 12, priceCny: Number(p[1]) });
    } else if (/流量包/.test(group)) {
      const p = /¥([\d.]+)/.exec(body);
      if (p) plans.push({ ...base, kind: 'one-time', ...gb(body), trafficPeriod: 'once', period: 'one-time', periodMonths: null, priceCny: Number(p[1]) });
    } else if (/独享|定制/.test(group)) {
      const p = /¥([\d.]+)\/月/.exec(body);
      if (p) plans.push({ ...base, kind: 'custom', ...gb(body), trafficPeriod: gb(body).trafficGb ? 'month' : null, period: 'month', periodMonths: 1, priceCny: Number(p[1]) });
    }
  }
  return plans;
}

/** 站长核实过的品牌：有结论，但没有版本和系统记录 */
const verified = (slug) => evidence.ownerVerified.slugs.includes(slug) && [{
  format: 'native-json', clientName: null, guiVersion: null, coreVersion: null, platform: null, nativeJson: true, conversionRequired: false,
  evidenceStatus: 'owner-verified', importResult: 'success', connectionResult: 'success', checkedAt: evidence.ownerVerified.confirmedAt, sourceUrls: [], redactedEvidence: [],
  scopeNote: `站长核实：订阅是原生 sing-box JSON，导入 sing-box 客户端后连接成功。测试时的客户端、核心版本和系统没有记录，也没有第三方复核。${evidence.siteOwned.includes(slug) ? '这家由本站自营，核实的人就是运营方自己。' : ''}`,
}];

mkdirSync(join(ROOT, 'src/data/providers'), { recursive: true });
const seen = [];
for (const chunk of chunks) {
  const basic = section(chunk, '一、');
  const lines = section(chunk, '二、');
  const plansText = section(chunk, '三、');
  const rules = section(chunk, '四、');
  const dev = section(chunk, '五、');
  const promo = section(chunk, '七、');
  const cs = section(chunk, '八、');
  const name = field(basic, '中文名').replace(/（[^）]*）$/, '');
  if (only && name !== only) continue;
  const slug = SLUG[name];
  if (!slug) { console.error(`未登记的品牌：${name}`); process.exitCode = 1; continue; }
  const ev = evidence.providers[slug] ?? {};
  const verifiedAt = /(\d{4}-\d{2}-\d{2}) 核对/.exec(chunk)?.[1] ?? null;
  const list = (t) => [...t.matchAll(/^- (.+)$/gm)].map((m) => m[1]);
  const last = (t, n) => [...t.matchAll(new RegExp(`^- ${n}：(.+)$`, 'gm'))].at(-1)?.[1].trim() ?? null;
  const devices = field(dev, '设备数');
  const plans = parsePlans(plansText, `${srcName} · ${name} · 三、套餐与价格`, verifiedAt);
  const promoCode = field(promo, '优惠码');
  const data = {
    id: slug,
    name,
    englishName: field(basic, '英文名') ?? field(basic, '英文品牌'),
    slug,
    logoPath: `${slug}.webp`,
    founded: field(basic, '成立时间'),
    officialUrl: field(basic, '官网'),
    affiliateUrl: field(basic, '推广链接'),
    relationship: evidence.siteOwned.includes(slug) ? 'site-owned' : 'affiliate',
    planCheckedAt: verifiedAt,
    dataSource: srcName,
    plans,
    priceSourceUrl: null,
    promotion: promoCode ? { code: promoCode, discount: field(promo, '折扣'), scope: field(promo, '适用套餐'), excludes: field(promo, '不适用'), limit: field(promo, '使用限制'), verifiedAt } : null,
    protocols: (field(lines, '协议') ?? /(VLESS) 协议/.exec(field(lines, '线路特点') ?? '')?.[1] ?? '').replace(/（.*?）/g, '').split('、').map((s) => s.trim()).filter(Boolean),
    regions: field(lines, '节点地区'),
    lineType: field(lines, '线路类型') ?? (/各地区线路类型/.test(lines) ? '港、台、日、新为专线，美国为 BGP 直连优化' : field(lines, '线路类型（按套餐档位）') ?? sublist(lines, '线路类型（按套餐档位）')),
    thirdPartyClients: [...(verified(slug) ? ['sing-box'] : []), ...(ev.namedClients ?? ['Clash', 'Shadowrocket'])],
    subscriptionAccess: field(dev, '订阅链接获取'),
    platforms: field(dev, '支持系统'),
    deviceLimit: devices,
    deviceUnlimited: devices ? /不限/.test(devices) : null,
    concurrencyLimit: null,
    trafficRules: list(rules),
    refund: last(cs, '退款'),
    refundPolicyUrl: null,
    trial: last(cs, '试用'),
    payment: last(cs, '付款方式'),
    support: last(cs, '客服渠道'),
    compatibility: ev.compatibility ?? (verified(slug) || [{
      format: 'unknown', clientName: null, guiVersion: null, coreVersion: null, platform: null, nativeJson: null, conversionRequired: null,
      evidenceStatus: 'unknown', importResult: 'not-tested', connectionResult: 'not-tested', checkedAt: evidence.reviewedAt, sourceUrls: [], redactedEvidence: [],
      scopeNote: '资料只写明可导入 Clash、Shadowrocket 等客户端，没有提到 sing-box，也没有说明是否提供 sing-box JSON。',
    }]),
    mentionsSingBox: ev.mentionsSingBox ?? false,
    limits: ev.limits ?? [],
    publish: true,
  };
  for (const k of ['affiliateUrl', 'deviceLimit', 'refund', 'trial', 'payment', 'support', 'platforms', 'subscriptionAccess', 'regions', 'lineType']) if (!data[k]) console.log(`  提醒 ${name}: 缺少 ${k}`);
  if (!data.protocols.length) console.log(`  提醒 ${name}: 缺少协议`);
  writeFileSync(join(ROOT, `src/data/providers/${slug}.json`), JSON.stringify(data, null, 2) + '\n');
  seen.push(slug);
  console.log(`${name.padEnd(8)} ${slug.padEnd(12)} 价格 ${String(plans.length).padStart(2)} 条  ${['cycle', 'annual-pack', 'one-time', 'custom'].map((k) => `${k}:${plans.filter((p) => p.kind === k).length}`).join(' ')}  ${data.protocols.join('/')}`);
}
if (only && !seen.length) { console.error(`资料库里没有 ${only}`); process.exitCode = 1; }
const missing = only ? [] : Object.values(SLUG).filter((s) => !seen.includes(s));
console.log(`共 ${seen.length} 家${missing.length ? `，缺少 ${missing.join('、')}` : ''}`);
