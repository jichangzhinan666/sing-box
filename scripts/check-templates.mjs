/** 模板与迁移示例：元数据完整、JSON 合法、符合官方 schema、通过本站检查器、占位安全。 */
import { existsSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { ROOT, TARGET, walk, readJson, reporter, loadOfficialSchema } from './lib/project.mjs';
import { TEMPLATES } from '../src/data/templates.ts';
import { EXAMPLES } from '../src/data/migration-examples.ts';
import { LIFECYCLE } from '../src/data/lifecycle.ts';
import { checkConfig, TARGETS } from '../src/lib/config-check.ts';
import { lookup } from '../src/lib/core-check.ts';

const r = reporter('check:templates');
const validate = await loadOfficialSchema();
const index = readJson('src/data/schema-index.json');
const target = TARGETS[0];
const log = existsSync(join(ROOT, 'src/data/core-check.json')) ? readJson('src/data/core-check.json') : null;
if (log && log.core.version !== TARGET) r.error('core-check.json', `检查用的核心是 ${log.core.version}，目标是 ${TARGET}，要重新运行 check:core`);
const files = walk(join(ROOT, 'src/data/templates')).map((f) => basename(f, '.json'));

for (const t of TEMPLATES) {
  const file = join(ROOT, `src/data/templates/${t.slug}.json`);
  if (!existsSync(file)) { r.error(t.id, '缺少 JSON 文件'); continue; }
  const text = readFileSync(file, 'utf8');
  if (t.targetCoreVersion !== TARGET) r.error(t.id, `目标版本 ${t.targetCoreVersion} 与 ${TARGET} 不一致`);
  if (['core-checked', 'hands-on'].includes(t.testStatus) && !t.testLogRef) r.error(t.id, `标为 ${t.testStatus} 却没有 testLogRef`);
  if (t.testStatus === 'core-checked' && (!log || lookup(log.results.templates, text) !== 'ok')) r.error(t.id, '标为 core-checked，但检查记录里没有这份内容，要重新运行 check:core');
  if (!t.sourceUrls.length || t.sourceUrls.some((u) => !u.startsWith('https://sing-box.sagernet.org/'))) r.error(t.id, '来源不是官方文档');
  for (const k of ['purpose', 'expectedResult', 'securityNotes']) if (!t[k]) r.error(t.id, `缺少 ${k}`);
  for (const p of t.placeholders) if (!text.includes(p)) r.error(t.id, `占位 ${p} 不在 JSON 里`);
  validate?.(JSON.parse(text)).forEach((e) => r.error(t.id, `schema：${e}`));
  const rep = checkConfig(text, target, index);
  rep.findings.filter((f) => f.level !== 'info').forEach((f) => r.error(t.id, `检查器 ${f.level}：${f.path} ${f.message}`));
}
files.filter((f) => !TEMPLATES.some((t) => t.slug === f)).forEach((f) => r.error(f, 'JSON 没有登记元数据'));

const ids = new Set(LIFECYCLE.map((l) => l.id));
for (const [id, ex] of Object.entries(EXAMPLES)) {
  if (!ids.has(id)) r.error(id, 'lifecycle.ts 没有这个 id');
  validate?.(ex.after).forEach((e) => r.error(`${id} after`, `schema：${e}`));
  const after = checkConfig(JSON.stringify(ex.after, null, 2), target, index);
  after.findings.filter((f) => f.level === 'error').forEach((f) => r.error(`${id} after`, `检查器：${f.path} ${f.message}`));
  if (log && lookup(log.results.after, JSON.stringify(ex.after)) !== 'ok') r.error(`${id} after`, '改动后没有重新运行 check:core');
  const before = checkConfig(JSON.stringify(ex.before, null, 2), target, index);
  if (!before.findings.some((f) => f.link === `/migration/#${id}`)) r.error(`${id} before`, '检查器没有认出这个旧写法');
}
if (!validate) r.warn('schema', `未运行官方 schema 校验：没有 .cache/schema-${TARGET}.json`);
r.done(`模板 ${TEMPLATES.length} 份，新旧对照 ${Object.keys(EXAMPLES).length} 组，核心校验记录：${log ? `${log.core.version}，${log.checkedAt}` : '没有'}`);
