/**
 * 带位置信息的 JSON 解析器。浏览器自带的 JSON.parse 报错格式各不相同，也不提示重复键，
 * 所以自己扫描一遍：给出行列号、每个路径所在行、重复键和注释位置。
 */
export type Json = null | boolean | number | string | Json[] | { [k: string]: Json };

export class JsonError extends Error {
  line: number;
  column: number;
  constructor(message: string, line: number, column: number) {
    super(message);
    this.line = line;
    this.column = column;
  }
}

export interface Scan {
  value: Json;
  /** 路径 -> 行号，路径形如 outbounds[0].tag，根对象为空字符串 */
  lines: Map<string, number>;
  duplicates: { path: string; line: number }[];
  /** 注释所在行 */
  comments: number[];
  /** 末尾多余逗号所在行。sing-box 1.10.0 起接受，标准 JSON 不接受 */
  trailing: number[];
  /** 超出精度、重新输出会变样的数字所在行 */
  imprecise: number[];
}

export const MAX_DEPTH = 64;
/** 域名最长 253 个字符，官方字段名不到 40 个。超过这个长度的键名不可能有效 */
export const MAX_KEY = 300;

export function scanJson(text: string): Scan {
  let i = text.charCodeAt(0) === 0xfeff ? 1 : 0;
  let line = 1;
  let lineStart = i;
  const lines = new Map<string, number>();
  const duplicates: Scan['duplicates'] = [];
  const comments: number[] = [];
  const trailing: number[] = [];
  const imprecise: number[] = [];

  const fail = (msg: string, at = i): never => {
    throw new JsonError(msg, line, at - lineStart + 1);
  };
  const newline = () => { line++; lineStart = i + 1; };

  const space = () => {
    for (; i < text.length; i++) {
      const c = text[i];
      if (c === '\n') newline();
      else if (c === '/' && text[i + 1] === '/') {
        comments.push(line);
        while (i + 1 < text.length && text[i + 1] !== '\n') i++;
      } else if (c === '/' && text[i + 1] === '*') {
        comments.push(line);
        const start = i;
        for (i += 2; i < text.length && !(text[i] === '*' && text[i + 1] === '/'); i++) if (text[i] === '\n') newline();
        if (i >= text.length) fail('块注释没有结束', start);
        i++;
      } else if (c !== ' ' && c !== '\t' && c !== '\r') return;
    }
  };

  const string = (): string => {
    const start = i++;
    for (; i < text.length; i++) {
      const c = text[i]!;
      if (c === '"') {
        i++;
        try { return JSON.parse(text.slice(start, i)) as string; } catch { return fail('字符串里有无效的转义，反斜杠要写成 \\\\', start); }
      }
      if (c === '\n') fail('字符串没有用双引号结束', start);
      if (c < ' ') fail('字符串里有未转义的控制字符（例如制表符）');
      if (c === '\\') i++;
    }
    return fail('字符串没有用双引号结束', start);
  };

  const value = (path: string, depth: number): Json => {
    if (depth > MAX_DEPTH) fail(`嵌套超过 ${MAX_DEPTH} 层，停止检查`);
    space();
    lines.set(path, line);
    const c = text[i];
    if (c === undefined) return fail('内容提前结束，可能少了 } 或 ]');
    if (c === '{') {
      const obj: { [k: string]: Json } = Object.create(null);
      i++;
      space();
      if (text[i] === '}') { i++; return obj; }
      for (;;) {
        space();
        if (text[i] === undefined) fail('内容提前结束，少了 }');
        // 走到这里说明前面刚读过一个逗号
        if (text[i] === '}' && Object.keys(obj).length) { trailing.push(line); i++; return obj; }
        if (text[i] !== '"') fail(text[i] === "'" ? '键名要用双引号，不能用单引号' : text[i] === ',' ? '多了一个逗号' : '键名要用双引号包起来');
        const keyLine = line;
        const key = string();
        // 超长键名截短，否则每个子路径都带着它，会占用大量内存
        const part = key.length > 100 ? key.slice(0, 40) + '…' : key;
        const child = path ? `${path}.${part}` : part;
        if (Object.hasOwn(obj, key)) duplicates.push({ path: child, line: keyLine });
        space();
        if (text[i] !== ':') fail(`键 "${key}" 后面少了冒号`);
        i++;
        obj[key] = value(child, depth + 1);
        lines.set(child, keyLine);
        space();
        if (text[i] === ',') { i++; continue; }
        if (text[i] === '}') { i++; return obj; }
        fail(text[i] === undefined ? '内容提前结束，少了 }' : '两项之间少了逗号，或者括号没有配对');
      }
    }
    if (c === '[') {
      const arr: Json[] = [];
      i++;
      space();
      if (text[i] === ']') { i++; return arr; }
      for (;;) {
        space();
        if (text[i] === ']' && arr.length) { trailing.push(line); i++; return arr; }
        if (text[i] === ',') fail('多了一个逗号');
        arr.push(value(`${path}[${arr.length}]`, depth + 1));
        space();
        if (text[i] === ',') { i++; continue; }
        if (text[i] === ']') { i++; return arr; }
        fail(text[i] === undefined ? '内容提前结束，少了 ]' : '两项之间少了逗号，或者括号没有配对');
      }
    }
    if (c === '"') return string();
    const word = /^[^\s,\]}:"'[{]+/.exec(text.slice(i, i + 64))?.[0] ?? '';
    if (word === 'true' || word === 'false' || word === 'null') { i += word.length; return word === 'null' ? null : word === 'true'; }
    if (/^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/.test(word)) {
      i += word.length;
      const n = Number(word);
      if (!Number.isFinite(n) || (Number.isInteger(n) && !Number.isSafeInteger(n))) imprecise.push(line);
      return n;
    }
    if (c === "'") return fail('字符串要用双引号，不能用单引号');
    if (/^(True|False|None|undefined|NaN)$/.test(word)) return fail(`"${word}" 不是 JSON 的值，应写 true、false 或 null`);
    if (/[“”‘’，：]/.test(c)) return fail('这里用了中文标点，请换成英文半角符号');
    return fail(word ? `无法识别的内容 "${word.slice(0, 20)}"，文字要加双引号` : `这里不应该出现 "${c}"`);
  };

  const v = value('', 0);
  space();
  if (i < text.length) fail('配置结束后还有多余内容');
  return { value: v, lines, duplicates, comments, trailing, imprecise };
}
