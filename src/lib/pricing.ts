/** 机场价格计算与证据分级。默认顺序在 src/data/provider-order.ts。一次性流量包没有周期，不折算成月价。 */
export interface Plan {
  name: string;
  kind: 'cycle' | 'annual-pack' | 'one-time' | 'custom';
  priceCny: number;
  period: 'month' | 'quarter' | 'half-year' | 'year' | 'two-year' | 'three-year' | 'one-time';
  periodMonths: number | null;
  trafficGb: number | null;
  trafficLabel: string | null;
  trafficPeriod: 'month' | 'once' | null;
  restrictions: string | null;
  sourceRef: string;
  verifiedAt: string;
}
export interface Compatibility {
  format: 'native-json' | 'remote-profile' | 'single-config' | 'clash' | 'v2ray-link' | 'other' | 'unknown';
  clientName: string | null;
  guiVersion: string | null;
  coreVersion: string | null;
  platform: string | null;
  nativeJson: boolean | null;
  conversionRequired: boolean | null;
  /** hands-on 有版本、系统和脱敏记录；owner-verified 由站长核实，没有这些记录 */
  evidenceStatus: 'hands-on' | 'owner-verified' | 'documented' | 'unknown' | 'incompatible';
  importResult: string;
  connectionResult: string;
  checkedAt: string;
  sourceUrls: string[];
  redactedEvidence: string[];
  scopeNote: string;
}
export interface Provider {
  id: string; name: string; englishName: string | null; slug: string; logoPath: string; founded: string | null;
  officialUrl: string | null; affiliateUrl: string; relationship: 'site-owned' | 'affiliate' | 'none' | 'unknown';
  planCheckedAt: string; dataSource: string; plans: Plan[]; priceSourceUrl: string | null;
  promotion: { code: string; discount: string; scope: string; excludes: string | null; limit: string | null; verifiedAt: string } | null;
  protocols: string[]; regions: string | null; lineType: string | null; thirdPartyClients: string[]; subscriptionAccess: string | null; platforms: string | null;
  deviceLimit: string | null; deviceUnlimited: boolean | null; concurrencyLimit: string | null; trafficRules: string[];
  refund: string | null; refundPolicyUrl: string | null; trial: string | null; payment: string | null; support: string | null;
  compatibility: Compatibility[]; mentionsSingBox: boolean; limits: string[]; publish: boolean;
}

export const PERIOD_LABEL: Record<Plan['period'], string> = { month: '月付', quarter: '季付', 'half-year': '半年付', year: '年付', 'two-year': '两年付', 'three-year': '三年付', 'one-time': '一次性' };

/** 折合每月价格；没有周期返回 null。四舍五入到分 */
export const perMonth = (p: Pick<Plan, 'priceCny' | 'periodMonths'>): number | null =>
  p.periodMonths ? Math.round((p.priceCny / p.periodMonths) * 100) / 100 : null;

/** 不带末尾 0 的金额 */
export const yuan = (n: number) => `¥${Number.isInteger(n) ? n : n.toFixed(2).replace(/0$/, '')}`;

const min = (plans: Plan[], value: (p: Plan) => number | null): Plan | null =>
  plans.reduce<Plan | null>((best, p) => {
    const v = value(p);
    return v !== null && (best === null || v < value(best)!) ? p : best;
  }, null);

/** 只在特定时段卖的套餐，不能当作平时的最低价。套餐名里的“不限时”不算 */
export const isTimed = (p: Pick<Plan, 'restrictions'>) => /限时开放/.test(p.restrictions ?? '');

/** 真正按月付款、平时买得到的最低价 */
export const lowestMonthly = (plans: Plan[]) => min(plans.filter((p) => p.kind === 'cycle' && p.period === 'month' && !isTimed(p)), (p) => p.priceCny);
/** 长周期折合后的最低月价，定制套餐不参与 */
export const lowestAmortized = (plans: Plan[]) => min(plans.filter((p) => (p.kind === 'cycle' || p.kind === 'annual-pack') && !isTimed(p)), perMonth);

const RANK: Record<Compatibility['evidenceStatus'], number> = { 'hands-on': 0, 'owner-verified': 1, documented: 2, unknown: 4, incompatible: 5 };
export const evidenceRank = (p: Pick<Provider, 'compatibility' | 'mentionsSingBox'>) => {
  const best = Math.min(...p.compatibility.map((c) => RANK[c.evidenceStatus]), 5);
  return best === 4 && p.mentionsSingBox ? 3 : best;
};

export const EVIDENCE_LABEL = {
  'hands-on': { text: '已实测', tone: 'ok' },
  'owner-verified': { text: '已核实 sing-box 适配', tone: 'ok' },
  documented: { text: '有公开文档', tone: 'ok' },
  mentioned: { text: '资料提到，格式未确认', tone: 'warn' },
  unknown: { text: '没有资料', tone: 'mute' },
  incompatible: { text: '不兼容', tone: 'bad' },
} as const;
export const evidenceKey = (p: Pick<Provider, 'compatibility' | 'mentionsSingBox'>): keyof typeof EVIDENCE_LABEL =>
  (['hands-on', 'owner-verified', 'documented', 'mentioned', 'unknown', 'incompatible'] as const)[evidenceRank(p)]!;
