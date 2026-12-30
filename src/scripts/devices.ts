/** 设备切换。只读浏览器自带的系统名称来预选一项，不上传、不保存、不跳转。 */
const root = document.querySelector<HTMLElement>('[data-devices]');
if (root) {
  const picker = root.querySelector<HTMLElement>('.howto-pick')!;
  const hint = root.querySelector<HTMLElement>('[data-guess]')!;
  const radios = [...picker.querySelectorAll('input')];
  const show = (id: string) => {
    root.querySelectorAll<HTMLElement>('[data-howto]').forEach((el) => { el.hidden = el.dataset.howto !== id; });
    root.querySelectorAll<HTMLElement>('[data-device]').forEach((el) => el.classList.toggle('is-picked', el.dataset.device === id));
  };
  const ua = navigator.userAgent;
  const guess = /Android/.test(ua) ? 'android' : /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios' : /Windows/.test(ua) ? 'windows' : /Macintosh/.test(ua) ? 'macos' : /Linux|X11/.test(ua) ? 'linux' : null;
  const hit = radios.find((r) => r.value === guess);
  if (hit) {
    hit.checked = true;
    hint.textContent = `按浏览器提供的系统名称，先选了 ${hit.parentElement!.textContent!.trim()}。这一步只在本机完成，选错了可以自己换。`;
    hint.hidden = false;
  }
  picker.hidden = false;
  radios.forEach((r) => r.addEventListener('change', () => { show(r.value); hint.hidden = true; }));
  show(radios.find((r) => r.checked)?.value ?? 'windows');
}

export {};
