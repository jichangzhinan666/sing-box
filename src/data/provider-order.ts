/**
 * 机场的默认顺序，由站长指定（2026-12-29），不是测试名次，也不代表适配程度。
 * 调整顺序：移动下面的行，再运行 npm run build。新增品牌也要加一行，check:providers 会核对漏写和多写。
 * 灵动云由本站运营方自营并排在第一，页面必须同时写明这一点，见 orderNote。
 */
export const PROVIDER_ORDER = [
  'lingdongyun', // 灵动云（本站自营）
  'twilight', // 暮光加速
  'breezenet', // 微风网络
  'flycat', // 飞猫云
  'dalaoyun', // 大佬云
  'flyv', // 飞V
  'wavenet', // 浪网
  'invisible', // 隐形人
  'laddercloud', // 梯子云
  'wuyoulink', // 无忧连接
  'firefly', // Firefly
  'quanqiu', // 全球云
  'onlyrabbit', // 唯兔云
  'civetnet', // 灵猫网络
  'kuajie', // 跨界云
  'flashleap', // 闪跃
  'sogo', // Sogo云
  'stardream', // 星岛梦
  'lightspeed', // 光速云
  'u1s1', // U1S1
  'shenxing', // 神行加速
];

/** 本站第一推荐，由站长在 2026-12-29 指定。它是自营品牌，凡是出现“第一推荐”的页面都要同时写明自营 */
export const SITE_PICK = 'lingdongyun';

/** 按默认顺序排列。没登记的品牌直接报错，免得悄悄排到最后或漏掉 */
export function orderProviders<T extends { slug: string }>(list: T[], order: readonly string[] = PROVIDER_ORDER): T[] {
  const lost = list.filter((p) => !order.includes(p.slug)).map((p) => p.slug);
  if (lost.length) throw new Error(`provider-order.ts 没有登记：${lost.join('、')}`);
  return [...list].sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug));
}

/** 写在对照表旁边的顺序说明 */
export const orderNote = (list: { name: string; relationship: string }[]) => {
  const first = list[0];
  return `默认顺序由本站编排，不是测试名次，也不代表适配程度，合作关系可能影响先后。${first?.relationship === 'site-owned' ? `排在第一的${first.name}由本站自营。` : ''}`;
};
