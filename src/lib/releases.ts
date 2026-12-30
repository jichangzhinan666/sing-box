import data from '../data/releases.json';

export interface Release { version: string; channel: string; publishedAt: string; points: string[]; impact: string | null; who?: string }
export const releases = { ...data, items: data.items as Release[] };

const core = (v: string) => v.split('-')[0]!.split('.').map(Number) as [number, number, number];
/** 只比较主版本号，不看 beta 后缀 */
export const isAhead = (pre: string, stable: string) => { const [a, b] = [core(pre), core(stable)]; const i = a.findIndex((x, n) => x !== b[n]); return i >= 0 && a[i]! > b[i]!; };

/** 正式版已经追上时，旧的预发布版不再当成“当前预发布版”展示 */
export const PRE = isAhead(data.prerelease, data.stable) ? data.prerelease : null;
export const itemOf = (v: string) => releases.items.find((i) => i.version === v)!;
export const lineNote = (v: string) => data.lines.find((l) => v.startsWith(`${l.line}.`))?.note ?? '';
