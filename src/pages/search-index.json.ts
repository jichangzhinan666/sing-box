import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { ROUTES } from '../data/routes.ts';
import { FIELDS } from '../data/fields.ts';
import { GLOSSARY, FAQ, plain } from '../data/knowledge.ts';
import { LIFECYCLE } from '../data/lifecycle.ts';
import { TEMPLATES } from '../data/templates.ts';
import { INDEXED_PROVIDERS } from '../data/providers.ts';
import type { Entry } from '../lib/search.ts';

const cut = (s: string, n = 90) => (s.length > n ? `${s.slice(0, n)}…` : s);

export const GET: APIRoute = async () => {
  const articles = await getCollection('articles', (a) => !a.data.draft);
  const byPath = new Map(articles.map((a) => [a.data.path, a]));
  const entries: Entry[] = [];
  for (const r of ROUTES) {
    if (r.status !== 'publish') continue;
    const a = byPath.get(r.path);
    const heads = a ? [...(a.body ?? '').matchAll(/^#{2,3} (.+)$/gm)].map((m) => m[1]).join(' ') : '';
    entries.push({ t: r.h1, p: r.path, k: a ? '教程' : '页面', d: cut(a?.data.description ?? r.description ?? ''), x: `${r.label} ${r.keyword} ${r.seoTitle} ${heads}` });
  }
  for (const f of FIELDS) entries.push({ t: f.path, p: f.url, k: '字段', d: cut(f.description), x: `${f.fieldName} ${f.path.replace(/\[\]/g, '')} ${f.relatedErrors.join(' ')}` });
  for (const l of LIFECYCLE) entries.push({ t: l.title, p: `/migration/#${l.id}`, k: '迁移', d: cut(l.detail), x: `${l.match.map((m) => `${m.where} ${m.key ?? ''}`).join(' ')} ${l.blocked?.env ?? ''}` });
  for (const g of GLOSSARY) entries.push({ t: g.term, p: '/glossary/', k: '术语', d: cut(g.text), x: g.alias ?? '' });
  for (const f of FAQ) entries.push({ t: f.q, p: '/faq/', k: '问答', d: cut(plain(f.a)), x: '' });
  for (const t of TEMPLATES) entries.push({ t: t.title, p: `/config/templates/#${t.slug}`, k: '示例', d: cut(t.purpose), x: '模板 示例' });
  for (const p of INDEXED_PROVIDERS) entries.push({ t: `${p.name}适配档案`, p: `/providers/${p.slug}/`, k: '机场', d: 'sing-box 适配、价格与使用条件', x: '机场 订阅' });
  const errors: [string, string, string][] = [
    ['unknown field', '核心不认识某个字段', '/troubleshooting/invalid-config/'], ['is deprecated in sing-box / removed in sing-box', '旧写法已弃用或移除', '/migration/'], ['will be removed in sing-box / to continuing using this feature, set environment variable ENABLE_DEPRECATED', '旧写法临近移除，默认拒绝启动', '/migration/#blocked'], ['missing domain resolver for domain server address', 'DNS 服务器地址是域名，没有写解析器', '/config/dns/'], ['unknown outbound type', '出站类型写错，或属于别的版本', '/config/structure/'], ['unknown inbound type', '入站或服务类型写错，或属于别的版本', '/config/structure/'], ['unknown rule action', '规则动作写错', '/config/route/'], ['missing format', '规则集没有写格式', '/config/rule-set/'],
    ['duplicate outbound/endpoint tag', '出站或端点标签重复', '/config/structure/'], ['duplicate inbound tag', '入站标签重复', '/config/structure/'], ['missing http client tag', 'HTTP 客户端没有写标签', '/config/rule-set/'],
    ['address already in use', '端口被占用', '/troubleshooting/start-failed/'], ['permission denied', '权限不足', '/troubleshooting/start-failed/'], ['DNS timeout / i/o timeout / context deadline exceeded', '查询或连接超时', '/troubleshooting/dns/'],
  ];
  for (const [t, d, p] of errors) entries.push({ t, p, k: '报错', d, x: '报错 错误' });
  return new Response(JSON.stringify(entries), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
