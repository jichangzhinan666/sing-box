/**
 * 真实浏览器验收：用本机已安装的 Edge / Chrome 无头模式，通过 DevTools 协议操作。
 * 使用临时配置目录，只访问 127.0.0.1，结束后关闭自己启动的浏览器。
 * 检查：横向溢出、脚本报错、CSP 拦截、触控尺寸、无脚本可读、减少动画、键盘菜单、检查器零外发、搜索、筛选、404。
 */
import { reporter } from './lib/project.mjs';
import { pages } from './lib/dist.mjs';
import { EXE, open, wait } from './lib/browser.mjs';

if (!EXE) { console.log('check:browser: 未运行（没有找到 Chrome 或 Edge，可用 BROWSER_PATH 指定）'); process.exit(1); }
const r = reporter('check:browser');
const { BASE, tab, close } = await open();
const want = (ok, where, msg) => { count++; if (!ok) r.error(where, msg); };
let count = 0;

const paths = pages().map((p) => p.path).filter((p) => p !== '/404.html');
const WIDTHS = [360, 375, 390, 768, 1024, 1280, 1440];
const LAYOUT = `(() => {
  const w = document.documentElement.clientWidth;
  const over = document.documentElement.scrollWidth > w + 1;
  const who = over ? [...document.querySelectorAll('body *')].filter(e => { const b = e.getBoundingClientRect(); return b.right > w + 1 && b.width > 0 && !e.closest('.scroll,pre,.prose table,.nav,.side,.sr'); }).slice(0,3).map(e => e.tagName + '.' + e.className) : [];
  const small = innerWidth < 700 ? [...document.querySelectorAll('.btn,button,select,summary,input:not([type=radio]):not(.sr),.nav a,.radio')].filter(e => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height < 43.5; }).map(e => (e.textContent || e.id).trim().slice(0,16)) : [];
  return { over, who, small: [...new Set(small)] };
})()`;

try {
  // 1. 全站 × 各种宽度
  const queue = paths.slice();
  await Promise.all(Array.from({ length: 2 }, async () => {
    const t = await tab();
    for (let p; (p = queue.shift()); ) {
      for (const w of WIDTHS) {
        await t.size(w);
        // 量布局时取消延迟排版，否则屏幕外的溢出量不到
        if (w === WIDTHS[0]) { await t.go(p); await t.eval(`document.querySelectorAll('.section').forEach((e) => { e.style.contentVisibility = 'visible'; })`); }
        const m = await t.eval(LAYOUT);
        want(!m.over, `${p} @${w}`, `横向溢出 ${m.who.join(' ')}`);
        want(!m.small.length, `${p} @${w}`, `触控高度不足 44px：${m.small.join('、')}`);
      }
      const e = t.errors();
      want(!e.length, p, `脚本或策略报错：${e.join(' | ').slice(0, 200)}`);
      const away = t.requests().filter((q) => !q.url.startsWith(BASE) && !q.url.startsWith('data:'));
      want(!away.length, p, `请求了外部地址：${away.map((q) => q.url).join(' ')}`);
    }
  }));

  const t = await tab();
  // 2. 移动菜单键盘操作
  await t.size(390, 800);
  await t.go('/');
  await t.eval(`document.querySelector('.menu-btn').focus()`);
  await t.key('Enter', 'Enter', 13, '\r');
  want(await t.eval(`document.querySelector('.menu-btn').getAttribute('aria-expanded') === 'true' && document.querySelector('.nav a').offsetHeight >= 44`), '菜单', '回车没有打开菜单');
  await t.key('Tab', 'Tab', 9);
  want(await t.eval(`document.activeElement.matches('.nav a')`), '菜单', 'Tab 没有进入菜单');
  await t.key('Escape', 'Escape', 27);
  want(await t.eval(`document.activeElement.matches('.menu-btn') && document.activeElement.getAttribute('aria-expanded') === 'false'`), '菜单', 'Esc 没有关闭并归还焦点');
  // 3. 跳转链接与可见焦点
  await t.size(1440);
  await t.go('/config/route/');
  await t.key('Tab', 'Tab', 9);
  want(await t.eval(`document.activeElement.matches('.skip') && document.activeElement.getBoundingClientRect().top >= 0`), '跳到正文', '第一个 Tab 没有显示跳转链接');
  await t.key('Enter', 'Enter', 13, '\r');
  want(await t.eval(`document.activeElement.id === 'main'`), '跳到正文', '回车没有把焦点移到正文');
  await t.key('Tab', 'Tab', 9);
  want(await t.eval(`getComputedStyle(document.activeElement).outlineStyle !== 'none'`), '焦点', '键盘焦点没有轮廓');
  // 4. 首页工作台
  await t.go('/');
  want(await t.eval(`(() => { const b = document.querySelector('[data-bench] button[data-key=dns]'); b.click(); const v = [...document.querySelectorAll('[data-info]')].filter(e => !e.hidden).map(e => e.dataset.info).join(); return v === 'dns' && b.getAttribute('aria-pressed') === 'true'; })()`), '工作台', '选择模块没有切换说明');
  want(await t.eval(`(() => { const r = document.querySelector('input[value=pre]'); r.click(); return !document.querySelector('.bench-ver div[data-ver=pre]').hidden && document.querySelector('.bench-ver div[data-ver=stable]').hidden; })()`), '工作台', '切换版本没有更新数据');
  want(await t.eval(`document.querySelector('[data-jmap] button[data-key=dns]').getAttribute('aria-pressed') === 'true' && !document.querySelector('[data-node-info=dns]').hidden`), '概念图', '实验室选中字段后，概念图没有同步');
  want(await t.eval(`(() => { document.querySelector('[data-jmap] button[data-key=outbound]').click(); return !document.querySelector('[data-info=outbounds]').hidden && document.querySelector('[data-mini=outbounds]').classList.contains('on'); })()`), '概念图', '选中节点后，实验室没有同步');
  await t.eval(`document.querySelector('[data-jmap] button[data-key=app]').focus()`);
  await t.key('Enter', 'Enter', 13, '\r');
  want(await t.eval(`!document.querySelector('[data-node-info=app]').hidden`), '概念图', '键盘不能选择节点');
  want(await t.eval(`(async () => { let got = ''; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (s) => { got = s; } } }); document.querySelector('[data-copy]').click(); await new Promise(r => setTimeout(r, 50)); const c = JSON.parse(got); return Object.keys(c).join() === 'log,dns,inbounds,outbounds,route' && document.querySelector('[data-copy]').textContent === '已复制'; })()`), '实验室', '复制的示例不完整');
  // 剪贴板被拒时，要给出能手动复制的原文
  want(await t.eval(`(async () => { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => { throw new Error('denied'); } } }); document.querySelector('[data-copy]').click(); await new Promise(r => setTimeout(r, 50)); const x = document.querySelector('[data-raw]'); const ok = !x.hidden && document.activeElement === x && x.selectionEnd === x.value.length; x.hidden = true; return ok; })()`), '实验室', '复制失败时没有给出原文');
  // 设备选择：预选本机系统，不跳转，可以手动切换
  want(await t.eval(`[...document.querySelectorAll('[data-howto]')].filter(e => !e.hidden).length === 1 && location.pathname === '/'`), '设备选择', '应当只显示一份安装要点');
  want(await t.eval(`(() => { document.querySelector('input[name=device][value=linux]').click(); return !document.querySelector('[data-howto=linux]').hidden && document.querySelector('[data-howto=windows]').hidden && document.querySelector('[data-device=linux]').classList.contains('is-picked'); })()`), '设备选择', '切换设备没有更新要点');
  want(await t.eval(`localStorage.length === 0 && document.cookie === ''`), '设备选择', '不应保存任何内容');
  // 首屏锚点：屏幕外的章节延迟排版，也要停在标题处
  for (const w of [390, 1280]) for (const id of ['lab', 'what', 'download']) {
    await t.size(w, 800);
    await t.go('/');
    await t.eval(`document.querySelector('.hero a[href="#${id}"]').click()`);
    let y = null;
    for (let n = 0, last = -1; n < 40; n++) { await wait(100); y = await t.eval(`Math.round(document.getElementById('${id}').getBoundingClientRect().top)`); if (y === last) break; last = y; }
    want(y >= 60 && y <= 200, `锚点 #${id} @${w}`, `标题停在 ${y}px`);
  }
  // 窄屏选中字段后，贴底的说明不能盖住键盘焦点
  await t.size(390, 800);
  await t.go('/');
  want(await t.eval(`(async () => { document.documentElement.style.scrollBehavior = 'auto'; document.querySelector('[data-bench] button[data-key=route]').click(); const c = document.querySelector('[data-copy]'); c.focus(); await new Promise(r => setTimeout(r, 200)); const a = c.getBoundingClientRect(), p = document.querySelector('.bench-info').getBoundingClientRect(); return getComputedStyle(document.querySelector('.bench-info')).position === 'sticky' && a.bottom <= p.top + 1 && a.top >= 64; })()`), '实验室 @390', '复制按钮获得焦点时被说明面板盖住');
  await t.size(1440);
  // 5. 减少动画
  await t.S('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await t.go('/');
  await t.eval(`scrollTo(0, 900)`);
  await wait(200);
  want(await t.eval(`getComputedStyle(document.documentElement).scrollBehavior === 'auto' && !document.querySelector('.is-in') && getComputedStyle(document.querySelector('.j-pulse')).animationName === 'none' && !document.querySelector('.hero').style.getPropertyValue('--shift')`), '减少动画', '仍有滚动动效');
  await t.S('Emulation.setEmulatedMedia', { features: [] });
  // 6. 筛选
  await t.go('/providers/');
  const pick = (k, v) => t.eval(`(() => { const s = document.querySelector('#${k}'); s.value = '${v}'; s.dispatchEvent(new Event('change', { bubbles: true })); return [...document.querySelectorAll('[data-row]')].filter(e => !e.hidden).length; })()`);
  const total = await t.eval(`document.querySelectorAll('[data-row]').length`);
  const linux = await pick('f-platform', 'linux');
  want(linux > 0 && linux < total, '筛选', '按 Linux 平台筛选没有缩小范围');
  await t.eval(`(() => { const o = document.createElement('option'); o.value = '1'; document.querySelector('#f-price').append(o); })()`);
  want(await pick('f-price', '1') === 0 && await t.eval(`!document.querySelector('[data-empty]').hidden`), '筛选', '没有结果时应给出说明');
  await t.eval(`document.querySelector('[data-filters] [type=reset]').click()`);
  await wait(50);
  want(await t.eval(`[...document.querySelectorAll('[data-row]')].filter(e => !e.hidden).length`) === total, '筛选', '清除后没有恢复');
  // 7. 搜索
  await t.go('/search/');
  const find = async (q) => { await t.eval(`(() => { const i = document.querySelector('#q'); i.value = ${JSON.stringify(q)}; i.dispatchEvent(new Event('input')); })()`); for (let n = 0; n < 40; n++) { await wait(50); const x = await t.eval(`document.querySelector('[data-results] a')?.getAttribute('href') ?? ''`); if (x) return x; } return ''; };
  for (const [q, re] of [['singbox GUI', /windows\/gui|clients/], ['SFA', /android/], ['route.final', /config\/route\/#/], ['unknown field', /invalid-config/], ['CLI', /cli|clients/]]) { const x = await find(q); want(re.test(x), '搜索', `“${q}” 第一条是 ${x || '空'}`); }
  want(await t.eval(`location.search === '' && location.hash === ''`), '搜索', '关键词进了网址');
  // 8. 检查器：输入带标记的配置，全程不能有任何请求或存储
  await t.go('/tools/config-check/');
  await wait(300);
  const MARK = 'LEAKTEST9f27';
  t.events.length = 0;
  const out = await t.eval(`(async () => {
    const q = (s) => document.querySelector(s), act = (a) => q('[data-act=' + a + ']').click(), res = {};
    const src = q('#src'), txt = () => q('[data-out]').innerText;
    src.value = JSON.stringify({ outbounds: [{ type: 'trojan', tag: '${MARK}', server: '${MARK}.example.net', server_port: 443, password: '${MARK}' }], route: { final: 'nope' } }); act('check'); res.ref = txt();
    src.value = '{ "log": }'; act('check'); res.syntax = txt();
    src.value = 'https://example.com/sub?token=${MARK}'; act('check'); res.url = txt();
    src.value = '{"a":"' + 'x'.repeat(210000) + '"}'; act('check'); res.big = txt();
    src.value = JSON.stringify({ outbounds: [{ type: 'trojan', tag: 'a', server: '${MARK}.example.net', password: '${MARK}' }] }); act('redact'); res.redact = q('[data-out] textarea').value;
    const dt = new DataTransfer(); dt.items.add(new File(['{"route":{"final":"x"}}'], 'c.json')); q('[data-file]').files = dt.files; q('[data-file]').dispatchEvent(new Event('change')); await new Promise(r => setTimeout(r, 200)); res.file = src.value + txt();
    res.store = [localStorage.length, sessionStorage.length, document.cookie, location.href.includes('${MARK}')].join();
    act('clear'); res.cleared = src.value === '' && !txt().includes('x');
    try { await fetch('/robots.txt'); res.fetch = 'allowed'; } catch { res.fetch = 'blocked'; }
    return res;
  })()`);
  want(/不存在的出站/.test(out.ref), '检查器', '没有报告缺失标签');
  want(/第 1 行第 \d+ 列/.test(out.syntax), '检查器', '语法错误没有位置');
  want(/不会访问任何链接/.test(out.url), '检查器', '粘贴网址没有正确提示');
  want(/超过 200 KB/.test(out.big), '检查器', '超大输入没有拦下');
  want(!out.redact.includes(MARK), '检查器', '脱敏副本仍含原始内容');
  want(/x/.test(out.file) && /不存在的出站/.test(out.file), '检查器', '打开本地文件失败');
  want(out.store === '0,0,,false', '检查器', `有内容被存储：${out.store}`);
  want(out.cleared, '检查器', '清空后仍有内容');
  want(out.fetch === 'blocked', '检查器', 'CSP 没有阻止页面联网');
  const sent = t.requests().filter((q) => !/\/robots\.txt$/.test(q.url));
  want(!sent.length, '检查器', `操作期间发出了请求：${sent.map((q) => q.url).join(' ')}`);
  // 9. 关闭脚本仍可读、可导航
  await t.S('Emulation.setScriptExecutionDisabled', { value: true });
  await t.size(390, 800);
  for (const p of ['/', '/providers/', '/config/route/', '/search/', '/tools/config-check/']) {
    await t.go(p);
    const { root } = await t.S('DOM.getDocument', { depth: 0 });
    const box = async (sel) => { const { nodeId } = await t.S('DOM.querySelector', { nodeId: root.nodeId, selector: sel }); if (!nodeId) return 0; try { return (await t.S('DOM.getBoxModel', { nodeId })).model.height; } catch { return 0; } };
    want(await box('h1') > 0 && await box('.nav a') > 0, `${p}（无脚本）`, '标题或导航不可见');
    if (p === '/') want(await box('[data-info=route]') > 0 && await box('[data-info=log]') > 0 && await box('[data-node-info=target]') > 0 && await box('[data-howto=linux]') > 0 && await box('[data-howto=android]') > 0, '首页（无脚本）', '实验室、概念图或安装要点不可见');
    if (p === '/providers/') want(await box('tr[data-row]:last-child') > 0, '机场页（无脚本）', '表格不可见');
  }
  await t.S('Emulation.setScriptExecutionDisabled', { value: false });
  // 10. 状态码
  want((await fetch(`${BASE}/no-such-page/`)).status === 404, '404', '不存在的页面没有返回 404');
  want((await fetch(`${BASE}/download`, { redirect: 'manual' })).status === 308, '跳转', '缺尾斜线没有跳转');
} finally {
  await close();
}
r.done(`${paths.length} 页 × ${WIDTHS.length} 种宽度，断言 ${count} 条，${/edge/i.test(EXE) ? 'Edge' : 'Chrome'} 无头`);
process.exit();
