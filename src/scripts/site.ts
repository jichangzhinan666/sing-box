/** 全站增强：移动菜单与章节焦点。没有脚本时导航直接展开，内容完整可读。html.js 由 public/boot.js 提前加上。 */

const btn = document.querySelector<HTMLButtonElement>('.menu-btn');
const nav = document.querySelector<HTMLElement>('#nav');
if (btn && nav) {
  const set = (open: boolean) => {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? '关闭' : '菜单';
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); }
  });
  document.addEventListener('click', (e) => {
    if (e.target instanceof Node && !nav.contains(e.target) && !btn.contains(e.target)) set(false);
  });
  nav.addEventListener('focusout', (e) => {
    if (e.relatedTarget instanceof Node && !nav.contains(e.relatedTarget) && e.relatedTarget !== btn) set(false);
  });
}

if ('IntersectionObserver' in window) {
  // 目录跟着正文走，标出读到哪一节
  const links = [...document.querySelectorAll<HTMLAnchorElement>('.toc-wide a[href^="#"]')];
  if (links.length) {
    const spy = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('here', decodeURIComponent(a.hash.slice(1)) === e.target.id));
    }), { rootMargin: '-80px 0px -70% 0px' });
    links.forEach((a) => { const h = document.getElementById(decodeURIComponent(a.hash.slice(1))); if (h) spy.observe(h); });
  }
}

if (matchMedia('(prefers-reduced-motion: no-preference)').matches && 'IntersectionObserver' in window) {
  // 首屏以下的章节进入视口时浮现一次，手机上不做
  if (matchMedia('(min-width: 720px)').matches) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll<HTMLElement>('.hero ~ .section').forEach((el) => { if (el.getBoundingClientRect().top > innerHeight) io.observe(el); });
  }
  // 首屏图纸网格的轻微视差
  const sheet = document.querySelector<HTMLElement>('.hero');
  if (sheet) {
    let queued = false;
    addEventListener('scroll', () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { sheet.style.setProperty('--shift', `${Math.min(scrollY * 0.12, 60)}px`); queued = false; });
    }, { passive: true });
  }
}
