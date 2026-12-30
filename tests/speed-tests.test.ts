import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SPEED_TESTS, latencyTotal, median, robotStats, speedOf } from '../src/data/speed-tests.ts';
import { PROVIDER_ORDER, SITE_PICK } from '../src/data/provider-order.ts';

test('九张图按站长指定的顺序排列，第一推荐排在最前', () => {
  const slugs = SPEED_TESTS.map((t) => t.slug);
  assert.deepEqual(slugs, PROVIDER_ORDER.filter((s) => slugs.includes(s)));
  assert.equal(slugs.length, 9);
  assert.equal(slugs[0], SITE_PICK);
});

test('延迟图的合计与图片上印的一致', () => {
  const printed = { twilight: [60, 50, 10], flyv: [60, 59, 1], wavenet: [56, 46, 10], invisible: [58, 57, 1], laddercloud: [60, 54, 6] };
  for (const [slug, want] of Object.entries(printed)) {
    const t = speedOf(slug)!;
    assert.ok(t.kind === 'latency');
    const s = latencyTotal(t.rows);
    assert.deepEqual([s.total, s.ok, s.timeout], want, slug);
    for (const r of t.rows) {
      if (r.ok === 0) assert.equal(r.avg, null, `${slug} ${r.name} 全部超时，不能有平均值`);
      else assert.ok(r.min! <= r.avg! && r.avg! <= r.max!, `${slug} ${r.name} 平均值不在范围内`);
    }
  }
});

test('测速机器人的中位数与资料库记录一致', () => {
  // [MB/s, ms]，来自《机场资料库（34 家）》2026-12-19 版
  const library: Record<string, Record<string, [number, number]>> = {
    breezenet: { 香港: [539, 108], 台湾: [92, 176], 日本: [157, 137], 新加坡: [287, 87], 美国: [13, 246] },
    dalaoyun: { 香港: [22, 28], 台湾: [24, 66], 日本: [13, 76], 新加坡: [23, 69], 美国: [22, 181] },
  };
  for (const [slug, regions] of Object.entries(library)) {
    const t = speedOf(slug)!;
    assert.ok(t.kind === 'robot');
    for (const row of t.rows) {
      assert.equal(row.speed.length, row.rtt.length, `${slug} ${row.name} 节点数不一致`);
      const s = robotStats(row);
      const [speed, rtt] = regions[row.name]!;
      assert.equal(Math.round(s.speed!), speed, `${slug} ${row.name} 速度`);
      assert.ok(Math.abs(s.rtt! - rtt) <= 0.5, `${slug} ${row.name} 延迟`);
    }
  }
});

test('数字对不上的图不提供读数', () => {
  const t = speedOf('flycat')!;
  assert.equal(t.kind, 'unreadable');
  assert.ok(!('rows' in t));
});

test('灵动云的晚高峰记录与资料库一致，短句和表格也一致', () => {
  const e = speedOf('lingdongyun')!.evening!;
  assert.deepEqual([e.date, e.time, e.network], ['2026-10-28', '21:26–21:45', '中国联通']);
  assert.deepEqual(e.rows.map((r) => [r.name, r.down, r.up, r.ping, r.jitter]), [['香港', 10.8, 16, 84, 6], ['新加坡', 13.2, 18.7, 64, 18], ['美国', 7.07, 9.06, 101, 23]]);
  for (const r of e.rows) assert.ok(e.card.includes(`${r.down} Mbps`), r.name);
});

test('median 处理奇数、偶数和空列表', () => {
  assert.equal(median([3, 1, 2]), 2);
  assert.equal(median([4, 1, 2, 3]), 2.5);
  assert.equal(median([]), null);
});
