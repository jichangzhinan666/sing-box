import test from 'node:test';
import assert from 'node:assert/strict';
import { perMonth, yuan, lowestMonthly, lowestAmortized, evidenceKey, evidenceRank, type Plan, type Compatibility } from '../src/lib/pricing.ts';
import { PROVIDER_ORDER, orderNote, orderProviders } from '../src/data/provider-order.ts';

const plan = (o: Partial<Plan>): Plan => ({ name: 'a', kind: 'cycle', priceCny: 10, period: 'month', periodMonths: 1, trafficGb: 100, trafficLabel: '100 GB', trafficPeriod: 'month', restrictions: null, sourceRef: 'x', verifiedAt: '2026-12-09', ...o });
const comp = (evidenceStatus: Compatibility['evidenceStatus']) => [{ evidenceStatus } as Compatibility];

test('年付按 12 个月折算', () => assert.equal(perMonth({ priceCny: 100, periodMonths: 12 }), 8.33));
test('一次性流量不折算', () => assert.equal(perMonth({ priceCny: 100, periodMonths: null }), null));
test('金额显示', () => { assert.equal(yuan(20), '¥20'); assert.equal(yuan(19.9), '¥19.9'); assert.equal(yuan(8.33), '¥8.33'); });

test('最低月付只看月付，折合价不含定制与一次性', () => {
  const plans = [plan({ priceCny: 25 }), plan({ kind: 'annual-pack', period: 'year', periodMonths: 12, priceCny: 96 }), plan({ kind: 'one-time', period: 'one-time', periodMonths: null, priceCny: 1 }), plan({ kind: 'custom', priceCny: 2 })];
  assert.equal(lowestMonthly(plans)!.priceCny, 25);
  assert.equal(perMonth(lowestAmortized(plans)!), 8);
});

test('限时开放的套餐不当作最低价，“不限时”不受影响', () => {
  const plans = [plan({ priceCny: 14.9, name: '节假日限时', restrictions: '限时开放' }), plan({ priceCny: 19.9 }), plan({ priceCny: 18, name: '永久不限时' })];
  assert.equal(lowestMonthly(plans)!.priceCny, 18);
  assert.equal(perMonth(lowestAmortized(plans)!), 18);
});

test('证据分级：资料提到 sing-box 高于没有资料', () => {
  assert.equal(evidenceRank({ compatibility: comp('unknown'), mentionsSingBox: true }), 3);
  assert.equal(evidenceRank({ compatibility: comp('unknown'), mentionsSingBox: false }), 4);
  assert.equal(evidenceKey({ compatibility: comp('owner-verified'), mentionsSingBox: false }), 'owner-verified');
  assert.equal(evidenceKey({ compatibility: comp('documented'), mentionsSingBox: false }), 'documented');
  assert.equal(evidenceKey({ compatibility: comp('incompatible'), mentionsSingBox: true }), 'incompatible');
  assert.equal(evidenceRank({ compatibility: comp('hands-on'), mentionsSingBox: false }), 0);
});

test('默认顺序照登记的来，漏登记就报错', () => {
  const list = [...PROVIDER_ORDER].reverse().map((slug) => ({ slug }));
  assert.deepEqual(orderProviders(list).map((x) => x.slug), PROVIDER_ORDER);
  assert.throws(() => orderProviders([{ slug: 'new-brand' }]), /new-brand/);
});

test('自营品牌排在第一时，顺序说明要点名', () => {
  assert.match(orderNote([{ name: '甲', relationship: 'site-owned' }]), /不是测试名次.*排在第一的甲由本站自营/);
  assert.doesNotMatch(orderNote([{ name: '乙', relationship: 'affiliate' }]), /自营/);
});
