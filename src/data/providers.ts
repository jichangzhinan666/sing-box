import type { ImageMetadata } from 'astro';
import { type Provider } from '../lib/pricing.ts';
import { orderProviders } from './provider-order.ts';

const files = import.meta.glob<{ default: Provider }>('./providers/*.json', { eager: true });
const logos = import.meta.glob<{ default: ImageMetadata }>('../assets/logos/*.webp', { eager: true });

export const PROVIDERS: Provider[] = orderProviders(Object.values(files).map((m) => m.default).filter((p) => p.publish));
export const logoOf = (p: Provider): ImageMetadata | null => logos[`../assets/logos/${p.logoPath}`]?.default ?? null;
/** 只有资料明确提到 sing-box，或已有核实、文档、实测证据的品牌允许索引 */
export const isIndexable = (p: Provider) => p.mentionsSingBox || p.compatibility.some((c) => ['hands-on', 'owner-verified', 'documented'].includes(c.evidenceStatus));
export const VERIFIED_PROVIDERS = PROVIDERS.filter((p) => p.compatibility.some((c) => c.nativeJson === true && c.connectionResult === 'success'));
export const INDEXED_PROVIDERS = PROVIDERS.filter(isIndexable);
export const RELATION: Record<Provider['relationship'], { text: string; detail: string }> = {
  'site-owned': { text: '本站自营', detail: '由本站运营方自营，存在直接利益关系。' },
  affiliate: { text: '推广合作', detail: '通过本站链接购买，本站可能获得佣金。' },
  none: { text: '无合作', detail: '没有推广关系。' },
  unknown: { text: '关系待确认', detail: '合作关系尚未确认。' },
};
