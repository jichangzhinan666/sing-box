/**
 * 给构建结果截图，存到 audit/screens/。先运行 npm run build。
 * 用法：node scripts/screenshots.mjs [输出目录] [只截这些名字...]
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import sharp from 'sharp';
import { ROOT } from './lib/project.mjs';
import { EXE, open, wait } from './lib/browser.mjs';

if (!EXE) { console.log('截图未运行：没有找到 Chrome 或 Edge'); process.exit(1); }
const [dir, ...only] = process.argv.slice(2);
const out = dir ? resolve(dir) : join(ROOT, 'audit/screens');
mkdirSync(out, { recursive: true });
/** 名字、网址、宽、高、滚动到哪个元素 */
const SHOTS = [
  ['home-1440', '/', 1440, 900], ['home-1280', '/', 1280, 800], ['home-768', '/', 768, 1024], ['home-390', '/', 390, 844], ['home-375', '/', 375, 812],
  ['download-section-1440', '/', 1440, 1200, '#download'], ['download-section-390', '/', 390, 844, '#download'],
  ['concept-1440', '/', 1440, 1000, '#what'], ['concept-390', '/', 390, 844, '[data-jmap]'],
  ['lab-1440', '/', 1440, 1100, '#lab'], ['lab-768', '/', 768, 1024, '#lab'], ['lab-390', '/', 390, 844, '[data-bench]'],
  ['steps-1440', '/', 1440, 900, '#steps'], ['versions-1440', '/', 1440, 900, '#ver'], ['learn-1440', '/', 1440, 1000, '#learn'], ['service-1440', '/', 1440, 1000, '#sub'], ['faq-1440', '/', 1440, 900, '#faq'],
  ['download-page-1440', '/download/', 1440, 1000], ['download-page-390', '/download/', 390, 844],
  ['windows-1440', '/windows/', 1440, 1000], ['android-390', '/platforms/android/', 390, 844], ['guide-1440', '/guide/', 1440, 900],
];
const b = await open();
try {
  const queue = SHOTS.filter(([n]) => !only.length || only.some((o) => n.includes(o)));
  await Promise.all([1, 2].map(async () => {
    const t = await b.tab();
    // 截最终画面，不截动画中间帧
    await t.S('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    for (let s; (s = queue.shift()); ) {
      const [name, path, w, h, sel] = s;
      await t.size(w, h);
      await t.go(path);
      await t.eval(`document.querySelectorAll('.section').forEach((e) => { e.style.contentVisibility = 'visible'; }); document.querySelector(${JSON.stringify(sel ?? 'body')}).scrollIntoView(); ${sel ? 'scrollBy(0, -20)' : ''}`);
      await wait(250);
      const { data } = await t.S('Page.captureScreenshot', { format: 'png' });
      writeFileSync(join(out, `${name}.webp`), await sharp(Buffer.from(data, 'base64')).webp({ quality: 82 }).toBuffer());
    }
  }));
} finally { await b.close(); }
console.log(`截图已存到 ${out}`);
process.exit();
