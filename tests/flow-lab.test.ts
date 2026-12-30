import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { highlight, topLevelBlocks } from '../src/lib/highlight.ts';
import { JOURNEY, LAB_NOTES, PATHS, STEPS } from '../src/data/journey.ts';
import { DEVICES, DOWNLOADS } from '../src/data/clients.ts';
import { ROUTES } from '../src/data/routes.ts';

const read = (p: string) => readFileSync(new URL(`../src/data/${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const raw = read('templates/lab-starter.json');
const releases = JSON.parse(read('releases.json')) as { stable: string; prerelease: string; items: { version: string; channel: string }[] };
const paths = new Set(ROUTES.map((r) => r.path));

test('实验室示例切开后能拼回原文，五个模块都有说明', () => {
  const blocks = topLevelBlocks(raw);
  assert.equal(`{\n${blocks.map((b) => b.text).join('\n')}\n}`, raw.trimEnd());
  assert.deepEqual(blocks.map((b) => b.key), Object.keys(JSON.parse(raw)));
  for (const b of blocks) assert.ok(LAB_NOTES[b.key]?.doc.startsWith('https://sing-box.sagernet.org/'), b.key);
});

test('实验室示例只监听本机，不含服务器和凭据', () => {
  const c = JSON.parse(raw);
  for (const i of c.inbounds) assert.equal(i.listen, '127.0.0.1');
  assert.doesNotMatch(raw, /"(server|password|uuid|private_key|token)"/);
  assert.ok(c.outbounds.some((o: { tag: string }) => o.tag === c.route.final));
});

test('着色不改变文字，尖括号会转义', () => {
  const html = highlight('{ "a": "<b>&", "n": -1.5, "t": true }');
  assert.equal(html.replace(/<\/?span[^>]*>/g, ''), '{ "a": "&lt;b>&amp;", "n": -1.5, "t": true }');
  assert.match(html, /<span class="k">"a"<\/span>/);
});

test('旅程、步骤、路径和设备的链接都是登记过的页面', () => {
  const links = [...JOURNEY.map((n) => n.link[0]), ...STEPS.map((s) => s.link[0]), ...PATHS.flatMap((p) => p.l), ...DEVICES.map((d) => d.path)];
  for (const l of links) assert.ok(paths.has(l), l);
});

test('概念图节点与实验室模块一一对应', () => {
  const modules = JOURNEY.filter((n) => n.module).map((n) => n.module!);
  assert.equal(new Set(modules).size, modules.length);
  for (const m of modules) assert.ok(m in LAB_NOTES, m);
});

test('五个平台都有稳定版入口，文件名与版本快照一致', () => {
  for (const d of DEVICES) assert.ok(DOWNLOADS.some((x) => x.platform === d.platform && x.channel === '稳定版'), d.name);
  for (const x of DOWNLOADS) {
    const v = /\d+\.\d+\.\d+(?:-[a-z]+\.\d+)?/.exec(x.file ?? '')?.[0];
    if (v) assert.equal(v, x.channel === '稳定版' ? releases.stable : releases.prerelease, x.name);
  }
});

test('下载链接只指向官方来源或官方文档列出的渠道', () => {
  const hosts = new Set(['github.com', 'sing-box.sagernet.org', 'play.google.com', 'f-droid.org', 'apps.apple.com', 'formulae.brew.sh']);
  for (const x of DOWNLOADS) {
    const u = new URL(x.sourceUrl);
    assert.ok(u.protocol === 'https:' && hosts.has(u.hostname), x.sourceUrl);
    if (u.hostname === 'github.com') assert.match(u.pathname, /^\/SagerNet\//);
    assert.doesNotMatch(u.pathname, /\.(exe|apk|zip|pkg|deb|rpm|ipa|dmg|gz)$/, '链接应当打开页面，不直接下载');
  }
});

test('稳定版和预发布版不混淆', () => {
  assert.equal(releases.items.find((i) => i.version === releases.stable)?.channel, 'stable');
  assert.equal(releases.items.find((i) => i.version === releases.prerelease)?.channel, 'prerelease');
  assert.doesNotMatch(releases.stable, /-/);
});
