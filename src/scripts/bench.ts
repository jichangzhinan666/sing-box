/** 配置实验室与概念图。选中其中一边的字段，另一边对应的节点一起亮起。 */
const PAIR: Record<string, string> = { inbounds: 'inbound', route: 'route', outbounds: 'outbound', dns: 'dns' };
const MODULE = Object.fromEntries(Object.entries(PAIR).map(([m, n]) => [n, m]));

/** 把只读文字换成按钮，键盘也能选 */
const toButton = (el: HTMLElement, key: string) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = el.className;
  b.dataset.key = key;
  b.append(...el.childNodes);
  el.replaceWith(b);
  return b;
};
const choose = (buttons: HTMLButtonElement[], infos: HTMLElement[], attr: 'info' | 'nodeInfo', key: string) => {
  buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.key === key)));
  infos.forEach((el) => { el.hidden = el.dataset[attr] !== key; });
};

/** 只在用户点的那一侧播报，另一侧静默同步 */
const say = (box: HTMLElement, info: HTMLElement | undefined) => { box.querySelector('[data-said]')!.textContent = info ? [...info.children].slice(0, 2).map((e) => e.textContent!.trim()).join('。') : ''; };

const map = document.querySelector<HTMLElement>('[data-jmap]');
let pickNode: ((key: string) => void) | null = null;
if (map) {
  const infos = [...map.querySelectorAll<HTMLElement>('[data-node-info]')];
  const buttons = [...map.querySelectorAll<HTMLElement>('[data-node]')].map((s) => toButton(s, s.dataset.node!));
  pickNode = (key) => choose(buttons, infos, 'nodeInfo', key);
  buttons.forEach((b) => b.addEventListener('click', () => { pickNode!(b.dataset.key!); say(map, infos.find((i) => !i.hidden)); const m = MODULE[b.dataset.key!]; if (m) pickModule?.(m); }));
  pickNode('route');
}

const root = document.querySelector<HTMLElement>('[data-bench]');
let pickModule: ((key: string) => void) | null = null;
if (root) {
  const infos = [...root.querySelectorAll<HTMLElement>('[data-info]')];
  const panel = root.querySelector<HTMLElement>('.bench-info')!;
  const minis = [...root.querySelectorAll<HTMLElement>('[data-mini]')];
  const buttons = [...root.querySelectorAll<HTMLElement>('[data-mod]')].map((s) => toButton(s, s.dataset.mod!));
  pickModule = (key) => {
    choose(buttons, infos, 'info', key);
    panel.scrollTop = 0;
    minis.forEach((m) => m.classList.toggle('on', m.dataset.mini === key));
  };
  buttons.forEach((b) => b.addEventListener('click', () => { root.classList.add('picked'); pickModule!(b.dataset.key!); say(root, infos.find((i) => !i.hidden)); const n = PAIR[b.dataset.key!]; if (n) pickNode?.(n); }));
  pickModule('inbounds');

  const radios = [...root.querySelectorAll<HTMLInputElement>('input[name="bench-ver"]')];
  const version = () => {
    const v = radios.find((r) => r.checked)?.value ?? 'stable';
    root.querySelectorAll<HTMLElement>('[data-ver]').forEach((el) => { el.hidden = el.dataset.ver !== v; });
  };
  radios.forEach((r) => r.addEventListener('change', version));
  version();

  const copy = root.querySelector<HTMLButtonElement>('[data-copy]')!;
  const said = root.querySelector<HTMLElement>('[data-copied]')!;
  copy.hidden = false;
  const rawBox = root.querySelector<HTMLTextAreaElement>('[data-raw]')!;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(rawBox.value);
      rawBox.hidden = true;
      copy.textContent = said.textContent = '已复制';
      setTimeout(() => { copy.textContent = '复制完整示例'; said.textContent = ''; }, 2500);
    } catch {
      // 浏览器不许写剪贴板时，把原文放出来并选中
      rawBox.hidden = false;
      rawBox.focus();
      rawBox.select();
      said.textContent = '浏览器不允许自动复制，原文已选中，请手动复制';
    }
  });
}

export {};
