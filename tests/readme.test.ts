import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DOWNLOADS } from '../src/data/clients.ts';

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const readme = read('README.md');
const releases = JSON.parse(read('src/data/releases.json')) as { checkedAt: string; stable: string; prerelease: string; items: { version: string; publishedAt: string }[] };

test('README 的版本号、日期和文件名与数据一致', () => {
  assert.ok(readme.includes(`核对日期：${releases.checkedAt}`));
  for (const v of [releases.stable, releases.prerelease]) {
    const date = releases.items.find((i) => i.version === v)?.publishedAt;
    assert.ok(readme.includes(`[${v}](https://github.com/SagerNet/sing-box/releases/tag/v${v}) | ${date}`), v);
  }
  for (const [, v] of readme.matchAll(/releases\/tag\/v([\w.-]+)/g)) assert.ok([releases.stable, releases.prerelease].includes(v ?? ''), v);
  const known = new Set(DOWNLOADS.map((d) => d.file));
  const files = [...readme.matchAll(/`((?:SF[WALM]|sing-box)-\d[^`]+)`/g)].map((m) => m[1] ?? '');
  assert.ok(files.length >= 5);
  for (const f of files) assert.ok(known.has(f), f);
});

test('README 的配置示例就是核心检查过的模板', () => {
  const block = /```json\n([\s\S]*?)\n```/.exec(readme)?.[1];
  assert.equal(block, read('src/data/templates/lab-starter.json').trimEnd());
});

test('README 写到的机场都标明关系，数据与资料一致，不放推广链接', () => {
  const rows = [...readme.matchAll(/^\| \*\*(.+?)\*\* \| (自营|合作)/gm)];
  assert.ok(rows.length > 0);
  const list = ['lingdongyun', 'twilight', 'breezenet', 'flycat', 'dalaoyun'].map((s) => JSON.parse(read(`src/data/providers/${s}.json`)) as { name: string; relationship: string; planCheckedAt: string; compatibility: { evidenceStatus: string; nativeJson: boolean }[] });
  assert.deepEqual(rows.map((r) => r[1]), list.map((p) => p.name));
  rows.forEach((r, i) => {
    const p = list[i];
    assert.equal(r[2], p?.relationship === 'site-owned' ? '自营' : '合作', r[1]);
    assert.ok(p?.compatibility.some((c) => c.evidenceStatus === 'owner-verified' && c.nativeJson), r[1]);
    assert.ok(readme.includes(`资料核对于 ${p?.planCheckedAt}`));
  });
  assert.doesNotMatch(readme, /[?#&]code=/);
});
