/** 生成 OG 图与图标。只用原创标识和系统字体，输出到 public/。 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { ROOT } from './lib/project.mjs';

const pub = join(ROOT, 'public');
mkdirSync(join(pub, 'og'), { recursive: true });
const font = "'Microsoft YaHei UI','Microsoft YaHei','PingFang SC','Noto Sans CJK SC',sans-serif";
const grid = Array.from({ length: 30 }, (_, i) => `<path d="M${i * 40} 0V630M0 ${i * 40}H1200"/>`).join('');
const card = (l1, l2, sub) => `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#f3f2e9"/><g stroke="#dcdfd0" fill="none">${grid}</g>
<g fill="none" stroke="#183c30" stroke-width="4"><path d="M820 200h240v230H820zM820 315H720M1060 315h140M940 200V80"/></g>
<rect x="796" y="176" width="48" height="48" fill="#183c30"/><rect x="1036" y="406" width="48" height="48" fill="#1b2d25"/><rect x="1036" y="176" width="48" height="48" fill="#b5d67c" stroke="#1b2d25" stroke-width="3"/><rect x="796" y="406" width="48" height="48" fill="#fff" stroke="#183c30" stroke-width="4"/>
<g font-family="${font}" fill="#1b2d25"><text x="72" y="118" font-size="34" font-weight="700">sing-box 中文指南</text><text x="72" y="300" font-size="66" font-weight="700">${l1}</text><text x="72" y="388" font-size="66" font-weight="700">${l2}</text><text x="72" y="470" font-size="30" fill="#52665d">${sub}</text><text x="72" y="566" font-size="26" fill="#52665d">sing-box.blog，独立学习站，非官方</text></g></svg>`;
const png = (svg, size) => { let s = sharp(Buffer.from(svg), { density: size ? 384 : 72 }); if (size) s = s.resize(size, size); return s.png({ palette: true, colours: 128 }).toBuffer(); };
writeFileSync(join(pub, 'og/home.png'), await png(card('认识 sing-box', '从下载到配置', '让每一条网络请求，都变得看得懂')));
writeFileSync(join(pub, 'og/article.png'), await png(card('sing-box', '中文教程', '字段说明、示例与官方出处')));
writeFileSync(join(pub, 'og/page.png'), await png(card('sing-box', '下载与配置指南', '官方来源、版本、字段与排错')));

const icon = readFileSync(join(pub, 'favicon.svg'), 'utf8');
const square = icon.replace('rx="6"', 'rx="0"');
writeFileSync(join(pub, 'apple-touch-icon.png'), await png(square, 180));
writeFileSync(join(pub, 'icon-192.png'), await png(square, 192));
writeFileSync(join(pub, 'icon-512.png'), await png(square, 512));
// ICO 容器里直接放 32px PNG
const p32 = await png(icon, 32);
const head = Buffer.alloc(22);
head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4); head[6] = 32; head[7] = 32; head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12); head.writeUInt32LE(p32.length, 14); head.writeUInt32LE(22, 18);
writeFileSync(join(pub, 'favicon.ico'), Buffer.concat([head, p32]));
console.log('已生成 3 张 OG 图与 4 个图标');
