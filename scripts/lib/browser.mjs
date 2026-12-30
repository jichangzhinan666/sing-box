/** 用本机已安装的 Chrome 或 Edge 无头模式打开本地预览，供 check-browser 和 screenshots 使用。只访问 127.0.0.1，用临时配置目录，结束后关闭自己启动的浏览器。 */
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { start } from '../serve.mjs';

export const EXE = [process.env.BROWSER_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => p && existsSync(p));
/** 单条命令的等待上限。机器繁忙时浏览器会变慢，不代表页面有问题 */
const LIMIT = 30000;
export const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

export async function open() {
  const { server, url: BASE } = await start();
  const profile = mkdtempSync(join(tmpdir(), 'site-check-'));
  const child = spawn(EXE, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-background-networking', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((ok, no) => { let s = ''; child.stderr.on('data', (d) => { s += d; const m = /ws:\/\/\S+/.exec(s); if (m) ok(m[0]); }); child.on('exit', () => no(new Error('浏览器没有启动'))); setTimeout(() => no(new Error('浏览器启动超时')), LIMIT); });

  const ws = new WebSocket(wsUrl);
  await new Promise((ok) => ws.addEventListener('open', ok));
  let id = 0;
  const waiting = new Map();
  const listeners = new Map();
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); if (m.error) w.no(new Error(m.error.message)); else w.ok(m.result); } else listeners.get(m.sessionId)?.(m);
  });
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => {
    const n = ++id;
    // 新标签页的首次响应要等渲染进程启动，机器满载时比平时慢很多
    const limit = /^Target\.|\.enable$/.test(method) ? LIMIT * 4 : LIMIT;
    const timer = setTimeout(() => { waiting.delete(n); no(new Error(`超时：${method} ${JSON.stringify(params).slice(0, 120)}`)); }, limit);
    waiting.set(n, { ok: (v) => { clearTimeout(timer); ok(v); }, no: (e) => { clearTimeout(timer); no(e); } });
    ws.send(JSON.stringify({ id: n, method, params, sessionId }));
  });

  async function tab() {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const t = { events: [], onLoad: null };
    const S = (m, p) => send(m, p, sessionId);
    listeners.set(sessionId, (m) => { t.events.push(m); if (m.method === 'Page.loadEventFired') t.onLoad?.(); });
    await Promise.all(['Page', 'Runtime', 'Network', 'Log'].map((d) => S(`${d}.enable`)));
    t.S = S;
    t.go = async (path) => { t.events.length = 0; const loaded = new Promise((ok) => { t.onLoad = ok; }); await S('Page.navigate', { url: BASE + path }); await Promise.race([loaded, wait(LIMIT).then(() => { throw new Error(`加载超时：${path}`); })]); };
    t.eval = async (expression) => { const x = await S('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (x.exceptionDetails) throw new Error(x.exceptionDetails.exception?.description ?? x.exceptionDetails.text); return x.result.value; };
    t.size = (width, height = 900) => S('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 700 });
    t.key = async (key, code, vk, text) => { await S('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: vk, text }); await S('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: vk }); };
    t.errors = () => t.events.filter((e) => e.method === 'Runtime.exceptionThrown' || (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error') || (e.method === 'Log.entryAdded' && e.params.entry.level === 'error')).map((e) => e.params.exceptionDetails?.exception?.description ?? e.params.entry?.text ?? 'console.error');
    t.requests = () => t.events.filter((e) => e.method === 'Network.requestWillBeSent').map((e) => e.params.request);
    return t;
  }

  const close = async () => {
    await send('Browser.close').catch(() => {});
    await Promise.race([new Promise((ok) => child.on('exit', ok)), wait(4000)]);
    server.close();
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* 临时目录由系统清理 */ }
  };
  return { BASE, tab, close };
}
