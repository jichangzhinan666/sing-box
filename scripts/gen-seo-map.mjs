/** 由路由表和机场数据生成 docs/SEO_MAP.md 与 docs/PROVIDER_EVIDENCE.md */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, walk } from './lib/project.mjs';
import { ROUTES } from '../src/data/routes.ts';
import { orderProviders } from '../src/data/provider-order.ts';
import { evidenceKey, EVIDENCE_LABEL, lowestMonthly, lowestAmortized, perMonth, yuan, PERIOD_LABEL } from '../src/lib/pricing.ts';

const cell = (s) => String(s ?? '').replaceAll('|', '\\|');
const list = orderProviders(walk(join(ROOT, 'src/data/providers')).map((f) => JSON.parse(readFileSync(f, 'utf8'))));
const S = { publish: '发布', pattern: `发布 ${list.length} 页`, noindex: '生成但不索引', draft: '草稿，不构建' };
const n = (k) => list.filter((p) => evidenceKey(p) === k).length;
const map = ['# SEO 与 URL 规划', '', '由 `npm run gen:seo-map` 从 `src/data/routes.ts` 生成，不要手改。', '', '| # | URL | 主关键词 | SEO 标题 | H1 | 状态 |', '|---|---|---|---|---|---|',
  ...ROUTES.map((r) => `| ${r.no ?? ''} | \`${r.path}\` | ${cell(r.keyword)} | ${cell(r.seoTitle)} | ${cell(r.h1)} | ${S[r.status]} |`),
  '', '## 没有发布或不索引的原因', '', ...ROUTES.filter((r) => r.reason).map((r) => `- \`${r.path}\`：${r.reason}`),
  '', '## 避免重复收录', '', '- 每个主关键词只对应一个页面。单个字段不单独建页，主地址是所在模块页加锚点。', '- 品牌页只在适配有核实、文档或实测依据时开放索引，其余设为 noindex，避免一批结构相同的薄页面。', '- `/search/` 与 404 不索引，也不进 sitemap。', '- 单个稳定版本的专题迁移页没有建，因为目前内容不足以独立成页，统一放在 `/migration/`。', ''].join('\n');
writeFileSync(join(ROOT, 'docs/SEO_MAP.md'), map);
const ev = ['# 机场适配证据', '', '由 `npm run gen:seo-map` 生成，不要手改。证据写在 `src/data/provider-evidence.json`。', '', `共 ${list.length} 家。已实测 ${n('hands-on')}，站长核实 ${n('owner-verified')}，有公开文档 ${n('documented')}，没有证据 ${n('mentioned') + n('unknown')}。`, '', '| 品牌 | 关系 | 证据 | 可导入客户端 | 最低月付 | 折合最低（实付） | 价格核对 | 索引 |', '|---|---|---|---|---|---|---|---|',
  ...list.map((p) => { const m = lowestMonthly(p.plans), a = lowestAmortized(p.plans); return `| ${p.name} | ${p.relationship === 'site-owned' ? '本站自营' : '推广合作'} | ${EVIDENCE_LABEL[evidenceKey(p)].text} | ${p.thirdPartyClients.join('、')} | ${m ? yuan(m.priceCny) : ''} | ${a ? `${yuan(perMonth(a))}（${PERIOD_LABEL[a.period]} ${yuan(a.priceCny)}）` : ''} | ${p.planCheckedAt} | ${['mentioned', 'hands-on', 'owner-verified', 'documented'].includes(evidenceKey(p)) ? '是' : '否'} |`; }),
  '', '## 判断依据', '', '- 资料来源：站长提供的《机场资料库（前 20 家）》2026-12-23 版。U1S1 不在其中，取自《机场资料库（34 家）》2026-12-19 版。', '- 表格按 `src/data/provider-order.ts` 的默认顺序排列，由站长指定，不是测试名次。', '- “已核实 sing-box 适配”的依据：站长在 2026-12-29 确认，21 家的订阅都是原生 sing-box JSON，导入 sing-box 客户端后连接成功。', '- 没有提供测试时的客户端、核心版本、系统、日期和截图，所以没有标为“已实测”。页面写明了这一点，也写明没有第三方复核。', '- 资料库原文里，只有梯子云提到 sing-box，其余只写可导入 Clash 和 Shadowrocket。', '- 桌面上的测速截图来自其他客户端环境，没有用在本站。', '',
  '## 怎样升级为“已实测”', '', '在 `provider-evidence.json` 对应品牌的 `compatibility` 里填写：格式、客户端名称与版本、核心版本、平台、导入结果、连接结果、日期，以及脱敏后的证据文件名。然后运行 `npm run import:providers -- 资料库.md`（U1S1 用 34 家资料库加 `--only=U1S1`）和 `npm run check:providers`。不要提交订阅链接、Token 或未脱敏的截图。', ''].join('\n');
writeFileSync(join(ROOT, 'docs/PROVIDER_EVIDENCE.md'), ev);
console.log('已生成 docs/SEO_MAP.md、docs/PROVIDER_EVIDENCE.md');
