/**
 * 从 GitHub 官方发布元数据更新 src/data/releases.json。
 * 用法：npm run update:releases            只显示差别，不改文件
 *       npm run update:releases -- --write 写入新版本和核对日期
 * 取不到数据时不改文件，页面继续显示上次的核对日期。更新说明（points、impact）要人工读过官方日志再写。
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/project.mjs';

const FILE = join(ROOT, 'src/data/releases.json');
const data = JSON.parse(readFileSync(FILE, 'utf8'));
let list;
try {
  const res = await fetch('https://api.github.com/repos/SagerNet/sing-box/releases?per_page=30', { headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'release-check' }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  list = (await res.json()).filter((x) => !x.draft);
  if (!list.length) throw new Error('返回了空列表');
} catch (e) {
  console.log(`没有取到官方数据（${e.message}）。文件没有改动，上次核对是 ${data.checkedAt}。`);
  process.exit(1);
}
const num = (v) => v.split('-')[0].split('.').map(Number);
const newer = (a, b) => { const [x, y] = [num(a), num(b)]; for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };
const row = (x) => ({ version: x.tag_name.replace(/^v/, ''), channel: x.prerelease ? 'prerelease' : 'stable', publishedAt: x.published_at.slice(0, 10), points: [], impact: null });
const rows = list.map(row).filter((x) => /^\d+\.\d+\.\d+(-[a-z]+\.\d+)?$/.test(x.version));
// 旧分支也会发修复版，所以按版本号取最大的稳定版，不按发布时间
const stable = rows.filter((x) => x.channel === 'stable').sort((a, b) => newer(b.version, a.version))[0]?.version;
const prerelease = rows.find((x) => x.channel === 'prerelease')?.version;
const known = new Set(data.items.map((i) => i.version));
// 只收比已有记录更新的，早先没收录的旧版本不补
const last = (channel) => data.items.filter((i) => i.channel === channel).map((i) => i.publishedAt).sort().at(-1) ?? '';
const fresh = rows.filter((x) => !known.has(x.version) && x.publishedAt >= last(x.channel));

console.log(`稳定版 ${data.stable} → ${stable ?? '没有取到'}\n预发布版 ${data.prerelease} → ${prerelease ?? '没有取到'}\n新记录 ${fresh.length} 条${fresh.length ? `：${fresh.map((x) => x.version).join('、')}` : ''}`);
if (!stable || !prerelease) { console.log('官方数据不完整，文件没有改动。'); process.exit(1); }
if (newer(stable, data.stable) < 0) { console.log('取到的稳定版比现有记录还旧，文件没有改动。请到发布页核对。'); process.exit(1); }
if (newer(prerelease, stable) <= 0) console.log('提醒：预发布版没有比稳定版更新，页面会自动不显示它。');
if (!process.argv.includes('--write')) { console.log('这次只是查看。确认后加 --write 写入。'); process.exit(0); }
const items = [...fresh, ...data.items].sort((a, b) => (a.channel === b.channel ? 0 : a.channel === 'stable' ? -1 : 1));
writeFileSync(FILE, `${JSON.stringify({ ...data, checkedAt: new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Shanghai' }), stable, prerelease, items }, null, 2)}\n`);
console.log('已写入。接下来：读官方日志补 points、impact 和 who，更新 clients.ts 的文件名与校验值，再按 docs/MAINTENANCE.md 继续。');
