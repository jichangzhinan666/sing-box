/**
 * 从官方 JSON Schema 提取“某路径下有哪些字段名”，生成 src/data/schema-index.json。
 * 只取字段名和 type 取值，不复制 schema 正文。
 *
 * 输入放在 .cache/schema-<版本>.json（不进仓库）。获取方式见 docs/MAINTENANCE.md。
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const cache = join(root, '.cache');
const META = {
  '1.14.12': { channel: 'stable', tag: 'v1.14.12' },
  '1.15.0-beta.7': { channel: 'prerelease', tag: 'v1.15.0-beta.7' },
};
const MAX_DEPTH = 6;

function extract(schema) {
  const paths = new Map(); // path -> Set | null（null 表示键名任意）
  const types = {};
  const refsTo = {}; // 路径 -> 引用的标签种类（官方 schema 的 x-tag-reference）
  const deref = (n) => {
    let cur = n;
    const refs = [];
    while (cur && cur.$ref) {
      const name = cur.$ref.split('/').pop();
      refs.push(name);
      cur = schema.$defs[name];
    }
    return [cur, refs];
  };
  const branches = (n) => ['oneOf', 'anyOf'].flatMap((k) => n?.[k] ?? []);
  const typeOf = (n) => {
    const t = n?.properties?.type;
    return t ? (t.const !== undefined ? [t.const] : (t.enum ?? [])) : [];
  };

  const visit = (node, path, depth, stack) => {
    const [n, refs] = deref(node);
    if (!n || depth > MAX_DEPTH) return;
    // 逻辑规则会递归引用自身，同一条链上出现两次就停
    if (refs.some((r) => stack.filter((s) => s === r).length >= 2)) return;
    const next = [...stack, ...refs];
    const kind = n['x-tag-reference'];
    if (kind && kind !== 'network_namespace') refsTo[path] = kind; // netns 也可以是名称或路径，不当作标签检查

    if (n.items) visitItems(n.items, path, depth, next);
    for (const b of [...branches(n), ...(n.allOf ?? [])]) visit(b, path, depth, next);
    if (n.properties) {
      if (paths.get(path) !== null) {
        const set = paths.get(path) ?? new Set();
        Object.keys(n.properties).forEach((k) => set.add(k));
        paths.set(path, set);
      }
      for (const [k, v] of Object.entries(n.properties)) visit(v, path ? `${path}.${k}` : k, depth + 1, next);
    } else if (n.type === 'object' && n.additionalProperties) {
      paths.set(path, null);
    }
  };

  const visitItems = (items, path, depth, stack) => {
    const [n, refs] = deref(items);
    // 个别类型（snell、usbip-server）内部又嵌一层 oneOf，先展平
    const flatten = (x) => { const [y] = deref(x); return y.properties ? [x] : branches(y).flatMap(flatten); };
    const alts = branches(n).flatMap(flatten);
    const typed = alts.length > 1 && alts.every((a) => typeOf(deref(a)[0]).length);
    const isRule = refs.some((r) => /Rule$/.test(r));
    if (typed && !isRule) {
      types[path] = [...new Set(alts.flatMap((a) => typeOf(deref(a)[0])))].filter(Boolean).sort();
      for (const a of alts) for (const t of typeOf(deref(a)[0])) if (t) visit(a, `${path}[${t}]`, depth, [...stack, ...refs]);
    } else visit(items, path, depth, stack);
  };

  visit(schema, '', 0, []);
  return { paths, types, refsTo };
}

const out = { note: '由 scripts/build-schema-index.mjs 从官方 JSON Schema 提取字段名生成，请勿手改。官方 schema 不列出已弃用字段。', source: 'https://github.com/SagerNet/sing-box（docs/schema.json）', lists: [], versions: {} };
const listIds = new Map();
const files = existsSync(cache) ? readdirSync(cache).filter((f) => /^schema-.+\.json$/.test(f)) : [];
if (!files.length) {
  console.error('未运行：.cache/ 里没有 schema-<版本>.json，保留现有索引。');
  process.exit(1);
}
for (const f of files.sort()) {
  const version = f.slice('schema-'.length, -'.json'.length);
  if (!META[version]) { console.error(`跳过未登记版本 ${version}`); continue; }
  const { paths, types, refsTo } = extract(JSON.parse(readFileSync(join(cache, f), 'utf8')));
  const index = {};
  for (const [p, set] of [...paths].sort(([a], [b]) => (a < b ? -1 : 1))) {
    if (set === null) { index[p] = -1; continue; }
    const list = [...set].sort();
    const key = list.join(' ');
    if (!listIds.has(key)) { listIds.set(key, out.lists.length); out.lists.push(list); }
    index[p] = listIds.get(key);
  }
  out.versions[version] = { ...META[version], types, refs: refsTo, paths: index };
  console.log(`${version}: ${paths.size} 个路径，${Object.keys(types).length} 组类型`);
}
writeFileSync(join(root, 'src/data/schema-index.json'), JSON.stringify(out) + '\n');
console.log(`写入 src/data/schema-index.json，共 ${out.lists.length} 组字段`);
