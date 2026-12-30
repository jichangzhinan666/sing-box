/**
 * 检查文章：frontmatter、字数、标题层级、禁用写法、JSON 示例、站内引用、重复段落。
 * 用法：node scripts/check-content.mjs [只检查这些文件名片段...]
 */
import { basename, join } from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import { parse as parseYaml } from 'yaml';
import { ROOT, walk, rel, reporter, splitFrontmatter, codeBlocks, loadOfficialSchema } from './lib/project.mjs';
import { ROUTES } from '../src/data/routes.ts';
import { fullConfigs, lookup } from '../src/lib/core-check.ts';

const only = process.argv.slice(2);
const r = reporter('check:content');
const files = walk(join(ROOT, 'src/content/articles'), (p) => p.endsWith('.md'));
const live = new Map(ROUTES.filter((x) => x.status !== 'draft').map((x) => [x.path, x]));
const validate = await loadOfficialSchema();
const log = existsSync(join(ROOT, 'src/data/core-check.json')) ? JSON.parse(readFileSync(join(ROOT, 'src/data/core-check.json'), 'utf8')) : null;

const BANNED = [
  [/赋能|助力|一站式|至关重要|值得注意的是|总而言之|综上所述|众所周知|让我们|在当今|本文将/, '套话'],
  [/全网最|第一名|零风险|永久免费|最强|百分之百|100% ?(稳定|安全)/, '夸大宣传'],
  [/亲测|我们实测|实测有效|笔者测试|经过测试/, '没有实机测试，不能这样写'],
  [/没有官方.{0,6}(GUI|图形|客户端)|(Windows|Linux).{0,8}没有官方/, '官方客户端判断过时'],
  [/不仅.{1,30}(而且|更是|还能)/, '套式排比'],
  [/关闭(Windows )?(防火墙|杀毒|Defender)/, '安全：不得建议关闭防护'],
  [/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u, 'emoji'],
];
// “不要关闭防火墙”之类的劝阻是允许的
const allowed = (text, index) => /(不要|不能|别|无需|不必|不建议|切勿|不应|避免|而不是|不用|旧说法|过时)[^。；\n]{0,24}$/.test(text.slice(Math.max(0, index - 40), index));

const seenPath = new Map();
const paragraphs = new Map();
const jsonStats = { ok: 0, old: 0 };
let han = 0;

for (const file of files) {
  const name = basename(file, '.md');
  const selected = !only.length || only.some((o) => name.includes(o));
  const where = rel(file);
  const text = readFileSync(file, 'utf8');
  const fm = splitFrontmatter(text);
  if (!fm) { r.error(where, '缺少 frontmatter'); continue; }
  try { parseYaml(fm.raw); } catch (e) { r.error(where, `frontmatter 不是合法 YAML（含冒号的文字要加引号）：${e.message.split('\n')[0]}`); }
  const path = fm.get('path');
  if (seenPath.has(path)) r.error(where, `path 与 ${seenPath.get(path)} 重复`);
  seenPath.set(path, where);

  // 重复段落要跨全部文章比较
  for (const p of fm.body.replace(/```[\s\S]*?```/g, '').split(/\n\s*\n/)) {
    const key = p.replace(/\s+/g, '');
    if (key.length < 45 || key.startsWith('|')) continue;
    if (paragraphs.has(key) && paragraphs.get(key) !== where) r.error(where, `与 ${paragraphs.get(key)} 有整段重复：${key.slice(0, 30)}…`);
    paragraphs.set(key, where);
  }
  if (!selected) continue;

  const route = ROUTES.find((x) => x.path === path);
  if (!route) r.error(where, `routes.ts 没有 ${path}`);
  else {
    if (route.kind !== 'article') r.error(where, `${path} 在 routes.ts 里不是 article`);
    if (fm.get('title') !== route.h1) r.error(where, `title 应为“${route.h1}”`);
  }
  if (name !== path?.replace(/^\/|\/$/g, '').replaceAll('/', '-')) r.error(where, `文件名应为 ${path?.replace(/^\/|\/$/g, '').replaceAll('/', '-')}.md`);
  const desc = fm.get('description') ?? '';
  if (desc.length < 50 || desc.length > 130) r.error(where, `description 长度 ${desc.length}，应在 50–130`);
  if (!['source-checked'].includes(fm.get('verification'))) r.error(where, 'verification 目前只能是 source-checked');
  if (!/^\s+url: https:\/\/(sing-box\.sagernet\.org|github\.com\/SagerNet|apps\.apple\.com|play\.google\.com|f-droid\.org|formulae\.brew\.sh|learn\.microsoft\.com|support\.apple\.com|developer\.android\.com)/m.test(fm.raw)) r.error(where, 'sources 里没有权威来源');

  const body = fm.body;
  const prose = body.replace(/```[\s\S]*?```/g, '');
  const count = (prose.match(/[\u4e00-\u9fff]/g) ?? []).length;
  han += count;
  if (count < 900) r.error(where, `正文仅 ${count} 个汉字`);
  if (/^# /m.test(prose)) r.error(where, '正文不能有一级标题');
  let last = 2;
  for (const h of prose.matchAll(/^(#{2,6}) /gm)) {
    if (h[1].length > last + 1) r.error(where, `标题跳级：${prose.slice(h.index, h.index + 30).split('\n')[0]}`);
    last = h[1].length;
  }
  for (const [re, why] of BANNED) {
    for (const m of (prose + fm.raw).matchAll(new RegExp(re.source, `g${re.flags.replace('g', '')}`))) {
      if (!allowed(prose + fm.raw, m.index)) r.error(where, `${why}：“${m[0]}”`);
    }
  }
  const dash = (prose.match(/——/g) ?? []).length;
  if (dash > 3) r.warn(where, `破折号 ${dash} 处，偏多`);

  const links = [...(body + fm.raw).matchAll(/\]\((\/[^)\s]*)\)/g)].map((m) => m[1]);
  for (const l of links) {
    const target = l.split('#')[0];
    if (!live.has(target)) r.error(where, `站内链接无效或指向草稿：${l}`);
    if (target === path && !l.includes('#')) r.error(where, `链接指向自身：${l}`);
  }
  const inBody = new Set([...body.matchAll(/\]\((\/[^)\s#]*)/g)].map((m) => m[1]));
  if (inBody.size < 2) r.error(where, `正文站内链接只有 ${inBody.size} 个，至少 2 个`);
  const related = (/^related:\s*\[([^\]]*)\]/m.exec(fm.raw)?.[1] ?? '').split(',').map((s) => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
  if (related.length < 2 || related.length > 4) r.error(where, `related 应为 2–4 个，现在 ${related.length}（请用单行写法）`);
  related.forEach((p) => { if (!live.has(p)) r.error(where, `related 无效：${p}`); if (p === path) r.error(where, 'related 指向自身'); });

  fullConfigs(body).forEach((code, i) => { if (log && lookup(log.results.articles, code) === 'none') r.warn(where, `第 ${i + 1} 段完整示例改动后没有重新运行 check:core`); });
  for (const b of codeBlocks(body)) {
    if (!b.info) r.error(where, `第 ${b.line} 行代码块没写语言`);
    if (!/^json\b/.test(b.info)) continue;
    let cfg;
    try { cfg = JSON.parse(b.code); } catch (e) { r.error(where, `第 ${b.line} 行 JSON 无法解析：${e.message}`); continue; }
    if (/\bold\b/.test(b.info)) { jsonStats.old++; continue; }
    if (/\bfragment\b/.test(b.info)) { jsonStats.ok++; continue; }
    if (validate) {
      const errs = validate(cfg);
      errs.forEach((e) => r.error(where, `第 ${b.line} 行示例不符合官方 1.14.12 schema：${e}`));
      if (!errs.length) jsonStats.ok++;
    }
  }
}

if (!only.length) for (const x of ROUTES) if (x.kind === 'article' && x.status !== 'draft' && !seenPath.has(x.path)) r.error('routes.ts', `${x.path} 没有对应文章`);
if (!validate) r.warn('schema', '未运行官方 schema 校验：.cache 里没有 schema 文件');
r.done(`${files.length} 篇，${only.length ? '已筛选，' : ''}汉字 ${han}，JSON 示例合格 ${jsonStats.ok}，旧写法对照 ${jsonStats.old}`);
