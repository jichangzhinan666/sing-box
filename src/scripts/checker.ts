/**
 * 配置检查器界面。内容只留在内存和这个文本框里：
 * 不发请求，不写 localStorage / Cookie / URL，不输出到控制台。
 */
import { checkConfig, TARGETS, MAX_BYTES, type Report, type SchemaIndex } from '../lib/config-check.ts';
import { scanJson } from '../lib/json-scan.ts';
import { redact } from '../lib/privacy-redaction.ts';
import index from '../data/schema-index.json';

const root = document.querySelector<HTMLElement>('[data-checker]');
if (root) {
  const src = root.querySelector<HTMLTextAreaElement>('#src')!;
  const ver = root.querySelector<HTMLSelectElement>('#ver')!;
  const out = root.querySelector<HTMLElement>('[data-out]')!;
  const file = root.querySelector<HTMLInputElement>('[data-file]')!;

  const el = (tag: string, cls = '', text = '') => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  };
  const say = (text: string) => { const p = el('p', 'muted', text); p.style.marginTop = '8px'; out.replaceChildren(p); };
  const LEVEL = { error: '错误', warn: '提醒', info: '说明' } as const;

  const goto = (line: number) => {
    const rows = src.value.split('\n');
    const start = rows.slice(0, line - 1).reduce((n, r) => n + r.length + 1, 0);
    src.focus();
    src.setSelectionRange(start, start + (rows[line - 1]?.length ?? 0));
    src.scrollTop = Math.max(0, (line - 4) * parseFloat(getComputedStyle(src).lineHeight));
  };

  const show = (r: Report) => {
    const n = { error: 0, warn: 0, info: 0 };
    r.findings.forEach((f) => n[f.level]++);
    const head = el('p', '', n.error ? `发现 ${n.error} 处错误${n.warn ? `、${n.warn} 处提醒` : ''}。` : n.warn ? `没有结构错误，有 ${n.warn} 处需要看一下。` : '没有发现结构问题。');
    head.style.cssText = 'font-weight:700;margin:8px 0 12px';
    const nodes: Node[] = [head];
    if (r.stage === 'structure') {
      if (r.summary.length) nodes.push(el('p', 'small muted', `读到的模块：${r.summary.map((s) => (s.count === null ? s.key : `${s.key}（${s.count}）`)).join('、')}`));
      if (!r.fieldChecked) nodes.push(el('p', 'small muted', '所选版本没有官方字段清单，这次没有核对未知字段。'));
    }
    const ul = el('ul', 'clean result');
    const LIMIT = 200;
    r.findings.slice(0, LIMIT).forEach((f) => {
      const li = el('li', f.level);
      li.append(el('p', '', `${LEVEL[f.level]}：${f.message}`));
      if (f.line !== null) {
        const b = el('button', 'btn ghost sm', `转到第 ${f.line} 行`) as HTMLButtonElement;
        b.type = 'button';
        b.style.margin = '8px 0 4px';
        b.addEventListener('click', () => goto(f.line!));
        li.append(b);
      }
      if (f.path) li.append(el('p', 'where', f.path));
      if (f.hint) li.append(el('p', 'small', f.hint));
      if (f.link) { const p = el('p', 'small'); const a = el('a', '', '查看说明') as HTMLAnchorElement; a.href = f.link; p.append(a); li.append(p); }
      ul.append(li);
    });
    nodes.push(ul);
    if (r.findings.length > LIMIT) nodes.push(el('p', 'small muted', `只显示前 ${LIMIT} 条，先改掉这些再查一次。`));
    if (r.stage === 'structure' && r.ok) { const p = el('p', 'small muted', '结构检查通过，不代表核心能启动，也不代表能连接。'); p.style.marginTop = '12px'; nodes.push(p); }
    out.replaceChildren(...nodes);
  };

  const check = () => show(checkConfig(src.value, TARGETS.find((t) => t.id === ver.value) ?? TARGETS[0]!, index as unknown as SchemaIndex));

  const BROKEN = {
    log: { level: 'info' },
    dns: { servers: [{ tag: 'lan', address: '192.0.2.53' }], final: 'lan-dns' },
    inbounds: [{ type: 'mixed', tag: 'local-in', listen: '0.0.0.0', listen_port: 2080, sniff: true }],
    outbounds: [{ type: 'direct', tag: 'direct' }, { type: 'selector', tag: 'direct', outbounds: ['line-a'] }],
    route: { rules: [{ domain_sufix: ['example.com'], outbound: 'direct' }], final: 'proxy' },
  };

  const redacted = () => {
    if (new TextEncoder().encode(src.value).length > MAX_BYTES) { check(); return; }
    let scan;
    try { scan = scanJson(src.value); } catch { check(); return; }
    const r = redact(scan.value);
    const area = el('textarea') as HTMLTextAreaElement;
    area.readOnly = true;
    area.value = JSON.stringify(r.value, null, 2);
    area.style.minHeight = '260px';
    area.setAttribute('aria-label', '脱敏后的配置');
    const copy = el('button', 'btn sm', '复制脱敏副本') as HTMLButtonElement;
    copy.type = 'button';
    const tip = el('span', 'small muted');
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(area.value); tip.textContent = '已复制'; } catch { area.select(); tip.textContent = '浏览器不允许自动复制，文字已选中，请按 Ctrl+C'; }
    });
    const row = el('div', 'btns');
    row.style.marginTop = '10px';
    row.append(copy, tip);
    const p = el('p', '', `替换了 ${r.count} 处内容。会保留的有：自己起的标签、路由和 DNS 规则里的域名与 IP 段、进程名、网卡名、内网地址和端口。贴出去之前请再看一遍。${scan.imprecise.length ? `第 ${scan.imprecise[0]} 行等 ${scan.imprecise.length} 个超大数字在副本里会有误差。` : ''}`);
    p.style.marginTop = '8px';
    out.replaceChildren(p, area, row);
  };

  const acts: Record<string, () => void> = {
    check,
    clear: () => { src.value = ''; file.value = ''; say('已清空。'); src.focus(); },
    open: () => file.click(),
    broken: () => { src.value = JSON.stringify(BROKEN, null, 2); check(); },
    redact: redacted,
  };
  root.querySelectorAll<HTMLButtonElement>('[data-act]').forEach((b) => b.addEventListener('click', () => acts[b.dataset.act!]?.()));
  file.addEventListener('change', async () => {
    const f = file.files?.[0];
    if (!f) return;
    if (f.size > MAX_BYTES) { say(`文件超过 ${MAX_BYTES / 1024} KB，没有读取。`); file.value = ''; return; }
    src.value = await f.text();
    file.value = '';
    check();
  });
  // 离开页面时清掉，避免浏览器后退缓存或表单恢复留下配置
  addEventListener('pagehide', () => { src.value = ''; out.replaceChildren(); });
  addEventListener('pageshow', (e) => { if (e.persisted) { src.value = src.defaultValue; say('还没有检查。选好版本，点“检查配置”。'); } });
}
