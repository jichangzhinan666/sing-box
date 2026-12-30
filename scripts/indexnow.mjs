/**
 * IndexNow。默认只演练：算出哪些 URL 内容变了，不发请求。
 * 真正提交需要 --submit，并设置环境变量 INDEXNOW_KEY（公开 key，对应根目录的 {key}.txt）。
 */
import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, DIST } from './lib/project.mjs';
import { pages } from './lib/dist.mjs';

const HOST = 'sing-box.blog';
const STATE = join(ROOT, '.indexnow/state.json');
const LOG = join(ROOT, '.indexnow/log.jsonl');

/** 只对正文与标题求摘要，公共页头页脚变化不算更新 */
export const digest = (doc) => createHash('sha256').update([doc.querySelector('title')?.text, doc.querySelector('meta[name="description"]')?.getAttribute('content'), doc.querySelector('main')?.text.replace(/\s+/g, ' ')].join('\n')).digest('hex').slice(0, 32);

export function plan(current, previous) {
  const changed = Object.keys(current).filter((u) => current[u] !== previous[u]);
  const removed = Object.keys(previous).filter((u) => !(u in current));
  return { changed, removed, urls: [...changed, ...removed].slice(0, 10000) };
}

/**
 * 429 与 5xx 退避重试，最多 4 次；其他状态直接返回
 * @param {object} body
 * @param {{ send: (body: object) => Promise<{ status: number, retryAfter: string | null }>, wait?: (ms: number) => Promise<void>, max?: number }} opts
 */
export async function submit(body, { send, wait = (ms) => new Promise((r) => setTimeout(r, ms)), max = 4 }) {
  const tries = [];
  for (let n = 0; n < max; n++) {
    const res = await send(body);
    tries.push(res.status);
    if (res.status !== 429 && res.status < 500) return { status: res.status, tries, ok: res.status === 200 || res.status === 202 };
    if (n < max - 1) await wait(Math.min((Number(res.retryAfter) || 0) * 1000 || 2000 * 2 ** n, 60000));
  }
  return { status: tries.at(-1), tries, ok: false };
}

if (process.argv[1]?.endsWith('indexnow.mjs')) {
  const listed = new Set([...readFileSync(join(DIST, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)/g)].map((m) => m[1]));
  const current = Object.fromEntries(pages().map((p) => [`https://${HOST}${p.path}`, digest(p.doc)]).filter(([u]) => listed.has(u)));
  const previous = existsSync(STATE) ? JSON.parse(readFileSync(STATE, 'utf8')) : {};
  const { changed, removed, urls } = plan(current, previous);
  const real = process.argv.includes('--submit');
  console.log(`IndexNow ${real ? '提交' : '演练（不发请求）'}：新增或变化 ${changed.length}，移除 ${removed.length}`);
  urls.slice(0, 10).forEach((u) => console.log(`  ${u}`));
  if (urls.length > 10) console.log(`  另有 ${urls.length - 10} 个`);
  if (real && urls.length) {
    const key = process.env.INDEXNOW_KEY ?? '';
    if (!/^[A-Za-z0-9-]{8,128}$/.test(key)) { console.error('INDEXNOW_KEY 未设置或格式不对'); process.exit(1); }
    if (!existsSync(join(DIST, `${key}.txt`))) { console.error(`dist 里没有 ${key}.txt，先把 key 文件放进 public/ 并部署`); process.exit(1); }
    const send = async (b) => { const res = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(b) }); return { status: res.status, retryAfter: res.headers.get('retry-after') }; };
    const out = await submit({ host: HOST, key, keyLocation: `https://${HOST}/${key}.txt`, urlList: urls }, { send });
    mkdirSync(join(ROOT, '.indexnow'), { recursive: true });
    appendFileSync(LOG, JSON.stringify({ at: new Date().toISOString(), count: urls.length, ...out }) + '\n');
    if (out.ok) writeFileSync(STATE, JSON.stringify(current, null, 1));
    console.log(`状态码 ${out.status}（尝试 ${out.tries.join(', ')}）。200 表示已接收，202 表示已接收但 key 待验证，都不代表已收录。`);
    process.exitCode = out.ok ? 0 : 1;
  }
}
