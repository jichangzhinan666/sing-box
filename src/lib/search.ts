/** 站内搜索的匹配规则，浏览器和单测共用 */
export interface Entry { t: string; p: string; k: string; d: string; x: string }

/** 小写，并把 singbox / sing box 统一成 sing-box */
export const normalize = (s: string) => s.toLowerCase().replace(/sing[\s-]?box/g, 'sing-box').replace(/\s+/g, ' ').trim();

export function search(entries: Entry[], query: string, limit = 20): Entry[] {
  const words = normalize(query).split(' ').filter(Boolean);
  if (!words.length) return [];
  return entries
    .map((e) => {
      const t = normalize(e.t), d = normalize(e.d), x = normalize(e.x);
      let score = 0;
      for (const w of words) {
        const s = t === w ? 40 : t.startsWith(w) ? 24 : t.includes(w) ? 16 : x.includes(w) ? 8 : d.includes(w) ? 4 : 0;
        if (!s) return { e, score: 0 };
        score += s;
      }
      return { e, score: score + (e.k === '教程' || e.k === '页面' ? 3 : 0) };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.e.t.length - b.e.t.length)
    .slice(0, limit)
    .map((r) => r.e);
}
