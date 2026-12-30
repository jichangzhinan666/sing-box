/** 构建时给 JSON 着色，输出可以直接放进 <code> 的 HTML */
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const highlight = (code: string) =>
  esc(code).replace(/("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null|-?\d+(?:\.\d+)?)\b/g, (m, str?: string, colon?: string, lit?: string) =>
    str ? (colon ? `<span class="k">${str}</span>${colon}` : `<span class="s">${str}</span>`) : `<span class="n">${lit ?? m}</span>`);

/** 按顶层键切开格式化过的 JSON 原文，拼回去与原文一致 */
export function topLevelBlocks(raw: string): { key: string; text: string }[] {
  const out: { key: string; text: string }[] = [];
  for (const line of raw.trimEnd().split(/\r?\n/).slice(1, -1)) {
    const key = /^ {2}"([^"]+)":/.exec(line)?.[1];
    if (key) out.push({ key, text: line });
    else out.at(-1)!.text += `\n${line}`;
  }
  return out;
}
