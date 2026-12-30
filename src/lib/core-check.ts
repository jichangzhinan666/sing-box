/** 官方核心检查记录的读取。记录按示例内容的哈希对应，示例改过就查不到，不会沿用旧结论。只在构建和脚本里使用。 */
import { createHash } from 'node:crypto';

export interface CoreResult { id: string; sha256: string; ok: boolean; exit: number | null; linuxOnly?: true; adapted?: string[]; output: string[] }

export const normalize = (text: string) => text.replaceAll('\r\n', '\n');
export const sha = (text: string) => createHash('sha256').update(normalize(text)).digest('hex');

/** 文章里可以单独检查的完整 JSON，不含片段和旧写法 */
export const fullConfigs = (markdown: string): string[] =>
  [...normalize(markdown).matchAll(/^```([^\n]*)\n([\s\S]*?)^```\s*$/gm)].filter((m) => /^json\b/.test(m[1]!) && !/\b(old|fragment)\b/.test(m[1]!)).map((m) => m[2]!);

export function lookup(list: CoreResult[], text: string): 'ok' | 'linux' | 'none' {
  const hit = list.find((x) => x.sha256 === sha(text));
  return hit?.ok ? 'ok' : hit?.linuxOnly ? 'linux' : 'none';
}
