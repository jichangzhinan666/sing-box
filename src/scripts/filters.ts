/** 机场表格的筛选与排序。没有脚本时按默认顺序显示完整表格。 */
const form = document.querySelector<HTMLFormElement>('[data-filters]');
const rows = [...document.querySelectorAll<HTMLElement>('[data-row]')];
const count = document.querySelector<HTMLElement>('[data-count]');
const empty = document.querySelector<HTMLElement>('[data-empty]');
if (form && count && empty) {
  form.hidden = false;
  document.querySelector<HTMLElement>('[data-sort-hint]')!.hidden = false;
  // 全部品牌都一样的条件不会显示，取不到就当没选
  const val = (id: string) => form.querySelector<HTMLSelectElement>(`#${id}`)?.value ?? '';
  const apply = () => {
    const ev = val('f-evidence'), native = val('f-native'), client = val('f-client'), platform = val('f-platform'), price = val('f-price'), traffic = val('f-traffic');
    const sort = val('f-sort');
    // 没有数值的排最后；数值相同保持默认顺序
    const rank = (r: HTMLElement) => { const v = r.dataset[sort]; return v ? Number(v) * (sort === 'traffic' ? -1 : 1) : Infinity; };
    const sorted = sort ? [...rows].sort((a, b) => { const x = rank(a), y = rank(b); return x === y ? 0 : x - y; }) : rows;
    rows[0]?.parentElement?.append(...sorted);
    let shown = 0;
    for (const r of rows) {
      const d = r.dataset;
      const ok =
        (!ev || d.evidence === ev) && (!native || d.native === native) && (!client || d.clients!.split(' ').includes(client)) &&
        (!platform || d.platforms!.includes(platform)) && (!price || (d.price !== '' && Number(d.price) <= Number(price))) && (!traffic || Number(d.traffic) >= Number(traffic));
      r.hidden = !ok;
      if (ok) shown++;
    }
    count.textContent = shown === rows.length ? `共 ${rows.length} 家` : `符合条件 ${shown} 家，共 ${rows.length} 家`;
    empty.hidden = shown > 0;
  };
  form.addEventListener('change', apply);
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('reset', () => setTimeout(apply));
  apply();
  // 从首页类别卡跳来时，焦点落到对应筛选项
  const el = /^#f-[a-z]+$/.test(location.hash) ? form.querySelector<HTMLElement>(location.hash) : null;
  if (el) { el.scrollIntoView({ block: 'center' }); el.focus(); }
}
