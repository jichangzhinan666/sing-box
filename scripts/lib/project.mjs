/** 检查脚本共用：读文章、读 schema、收集错误。 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

export const ROOT = resolve(import.meta.dirname, '../..');
export const DIST = join(ROOT, 'dist');
export const TARGET = '1.14.12';
const schemaFile = (v) => join(ROOT, `.cache/schema-${v}.json`);

export const read = (p) => readFileSync(join(ROOT, p), 'utf8');
export const readJson = (p) => JSON.parse(read(p));
export const rel = (p) => relative(ROOT, p).replaceAll('\\', '/');

export function walk(dir, filter = () => true) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p, filter) : filter(p) ? [p] : [];
  });
}

/** 收集问题并在结尾统一输出、设置退出码 */
export function reporter(name) {
  const errors = [];
  const warnings = [];
  return {
    error: (where, msg) => errors.push(`${where}: ${msg}`),
    warn: (where, msg) => warnings.push(`${where}: ${msg}`),
    done(summary) {
      warnings.forEach((w) => console.log(`  提醒 ${w}`));
      errors.forEach((e) => console.log(`  错误 ${e}`));
      console.log(`${name}: ${errors.length ? '未通过' : '通过'}（${summary}；错误 ${errors.length}，提醒 ${warnings.length}）`);
      process.exitCode = errors.length ? 1 : 0;
    },
  };
}

/** 载入官方 schema 校验函数；本地没有 schema 时返回 null，由调用方写明“未运行” */
export async function loadOfficialSchema(version = TARGET) {
  if (!existsSync(schemaFile(version))) return null;
  const { default: Ajv2020 } = await import('ajv/dist/2020.js');
  const ajv = new Ajv2020({ strict: false, allErrors: true, validateFormats: false });
  const validate = ajv.compile(JSON.parse(readFileSync(schemaFile(version), 'utf8')));
  return (config) => {
    if (validate(config)) return [];
    // oneOf 会产生大量分支噪音，只保留最深的几条
    const errs = validate.errors.filter((e) => !['oneOf', 'anyOf', 'allOf'].includes(e.keyword));
    const depth = Math.max(...errs.map((e) => e.instancePath.split('/').length), 0);
    const deep = errs.filter((e) => e.instancePath.split('/').length === depth);
    return [...new Set((deep.length ? deep : errs).map((e) => `${e.instancePath || '/'} ${e.message}${e.params?.additionalProperty ?? e.params?.unevaluatedProperty ?? e.params?.allowedValue ? ` (${e.params.additionalProperty ?? e.params.unevaluatedProperty ?? e.params.allowedValue})` : ''}`))].slice(0, 5);
  };
}

/** 极简 YAML frontmatter 解析，只支持本项目用到的写法；完整校验由 Astro 内容集合完成 */
export function splitFrontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(text);
  if (!m) return null;
  const get = (key) => {
    const line = new RegExp(`^${key}:\\s*(.*)$`, 'm').exec(m[1]);
    return line ? line[1].replace(/\s+#.*$/, '').trim().replace(/^(["'])(.*)\1$/, '$2') : undefined;
  };
  return { raw: m[1], body: m[2], get };
}

export const codeBlocks = (md) =>
  [...md.matchAll(/^```([^\n]*)\r?\n([\s\S]*?)^```\s*$/gm)].map((m) => ({ info: m[1].trim(), code: m[2], line: md.slice(0, m.index).split('\n').length }));
