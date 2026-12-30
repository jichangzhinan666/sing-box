import { defineConfig } from 'astro/config';

// vitesse-dark 有几种颜色在 #18231D 底上不到 4.5:1，换成同色系的亮色
const READABLE = { '#666666': '#93A39A', '#B8A96577': '#B8A965', '#C98A7D77': '#C98A7D', '#4D9375': '#5FB08D' };
const readable = {
  name: 'readable-colors',
  span(node) {
    const style = node.properties.style;
    if (typeof style === 'string') node.properties.style = style.replace(/#[0-9A-F]{6,8}/gi, (c) => READABLE[c.toUpperCase()] ?? c);
  },
};

export default defineConfig({
  site: 'https://sing-box.blog',
  trailingSlash: 'always',
  output: 'static',
  build: { format: 'directory', inlineStylesheets: 'never' },
  // 脚本不内联，配合 public/_headers 里的 CSP（script-src 'self'）
  vite: { build: { assetsInlineLimit: 0 } },
  markdown: { shikiConfig: { theme: 'vitesse-dark', wrap: false, transformers: [readable] } },
  devToolbar: { enabled: false },
});