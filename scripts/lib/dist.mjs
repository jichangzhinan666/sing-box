/** 读取构建结果，供 SEO、链接、隐私检查共用 */
import { existsSync, readFileSync } from 'node:fs';
import { parse } from 'node-html-parser';
import { DIST, walk } from './project.mjs';

export function pages() {
  if (!existsSync(DIST)) { console.error('没有 dist，请先运行 npm run build'); process.exit(1); }
  return walk(DIST, (p) => p.endsWith('.html')).map((file) => {
    const html = readFileSync(file, 'utf8');
    const path = '/' + file.slice(DIST.length + 1).replaceAll('\\', '/').replace(/index\.html$/, '');
    return { file, path, html, doc: parse(html, { comment: false }) };
  });
}
