import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { ROUTES } from '../data/routes.ts';
import { SITE, day } from '../data/site.ts';
import { PAGE_UPDATED } from '../data/page-dates.ts';
import { INDEXED_PROVIDERS } from '../data/providers.ts';

export const GET: APIRoute = async () => {
  const articles = await getCollection('articles', (a) => !a.data.draft);
  const dates = new Map(articles.map((a) => [a.data.path, day(a.data.updatedAt)]));
  const urls = [
    ...ROUTES.filter((r) => r.status === 'publish').map((r) => ({ path: r.path, date: dates.get(r.path) ?? PAGE_UPDATED[r.path] })),
    ...INDEXED_PROVIDERS.map((p) => ({ path: `/providers/${p.slug}/`, date: PAGE_UPDATED['/providers/'] })),
  ];
  const missing = urls.filter((u) => !u.date);
  if (missing.length) throw new Error(`缺少更新日期：${missing.map((u) => u.path).join(', ')}`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE.url}${u.path}</loc><lastmod>${u.date}</lastmod></url>`).join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
