import { search, type Entry } from '../lib/search.ts';

const box = document.querySelector<HTMLElement>('[data-search]');
const input = document.querySelector<HTMLInputElement>('#q');
const list = document.querySelector<HTMLElement>('[data-results]');
const status = document.querySelector<HTMLElement>('[data-status]');
if (box && input && list && status) {
  box.hidden = false;
  let entries: Entry[] | null = null;
  const load = async () => {
    if (entries) return;
    const res = await fetch('/search-index.json');
    if (!res.ok) throw new Error(String(res.status));
    entries = (await res.json()) as Entry[];
  };
  const run = async () => {
    const q = input.value;
    if (!q.trim()) { list.replaceChildren(); status.textContent = '搜索在本地进行，关键词不会发送出去。'; return; }
    try { await load(); } catch { status.textContent = '搜索数据没有加载成功，请从下面的目录进入。'; return; }
    if (q !== input.value) return;
    const hits = search(entries!, q);
    status.textContent = hits.length ? `找到 ${hits.length} 条` : '没有找到。换个更短的词，或从下面的目录进入。';
    list.replaceChildren(...hits.map((h) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = h.p;
      a.textContent = h.t;
      const s = document.createElement('p');
      s.className = 'small muted';
      s.style.margin = '2px 0 0';
      s.textContent = `${h.k}：${h.d}`;
      li.append(a, s);
      return li;
    }));
  };
  input.addEventListener('input', () => void run());
  input.addEventListener('focus', () => void load().catch(() => {}), { once: true });
}
