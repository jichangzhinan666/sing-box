import test from 'node:test';
import assert from 'node:assert/strict';
import { normalize, search, type Entry } from '../src/lib/search.ts';
import { LIFECYCLE, statusAt, cmp } from '../src/data/lifecycle.ts';
import { ROUTES, trail } from '../src/data/routes.ts';
import { plan, submit } from '../scripts/indexnow.mjs';

const E: Entry[] = [
  { t: 'Windows 图形客户端', p: '/windows/gui/', k: '教程', d: '', x: 'sing-box Windows GUI' },
  { t: 'route.final', p: '/config/route/#f-route-final', k: '字段', d: '', x: 'final' },
  { t: 'Android 使用指南', p: '/platforms/android/', k: '教程', d: '', x: 'sing-box Android SFA' },
];
test('搜索：写法统一、大小写、字段路径、缩写', () => {
  assert.equal(normalize('SingBox GUI'), 'sing-box gui');
  assert.equal(search(E, 'singbox gui')[0]!.p, '/windows/gui/');
  assert.equal(search(E, 'route.final')[0]!.k, '字段');
  assert.equal(search(E, 'sfa')[0]!.p, '/platforms/android/');
  assert.deepEqual(search(E, '不存在的词'), []);
  assert.deepEqual(search(E, '  '), []);
});

test('弃用状态随版本变化', () => {
  const geo = LIFECYCLE.find((l) => l.id === 'geoip')!;
  assert.deepEqual(['1.7.0', '1.9.0', '1.12.0'].map((v) => statusAt(geo, v)), ['ok', 'deprecated', 'removed']);
  assert.ok(cmp('1.14.12', '1.14.2') > 0);
  assert.equal(new Set(LIFECYCLE.map((l) => l.id)).size, LIFECYCLE.length);
});

test('路由表：唯一、父级存在、标题唯一', () => {
  const live = ROUTES.filter((r) => r.status === 'publish');
  for (const k of ['path', 'seoTitle', 'h1'] as const) assert.equal(new Set(live.map((r) => r[k])).size, live.length, k);
  for (const r of ROUTES) if (r.parent) assert.ok(ROUTES.some((x) => x.path === r.parent), r.path);
  assert.deepEqual(trail('/windows/gui/').map((r) => r.path), ['/', '/download/', '/windows/', '/windows/gui/']);
});

test('IndexNow：只挑变化的 URL', () => {
  assert.deepEqual(plan({ a: '1', b: '2', c: '3' }, { a: '1', b: 'x', d: '4' }), { changed: ['b', 'c'], removed: ['d'], urls: ['b', 'c', 'd'] });
});
test('IndexNow：429 退避，达到上限停止，403 不重试', async () => {
  const waits: number[] = [];
  const wait = async (ms: number) => { waits.push(ms); };
  const seq = (list: number[]) => { let i = 0; return async () => ({ status: list[Math.min(i++, list.length - 1)]!, retryAfter: null }); };
  assert.deepEqual(await submit({}, { send: seq([429, 429, 200]), wait }), { status: 200, tries: [429, 429, 200], ok: true });
  assert.deepEqual(waits, [2000, 4000]);
  assert.equal((await submit({}, { send: seq([429]), wait })).tries.length, 4);
  assert.deepEqual((await submit({}, { send: seq([403]), wait })).tries, [403]);
});
