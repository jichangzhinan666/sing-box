/** 依次分组运行全部检查，写出真实退出码。互不依赖的检查并行。 */
import { spawn } from 'node:child_process';
import { ROOT } from './lib/project.mjs';

const run = (name) => new Promise((done) => {
  const t = Date.now();
  let out = '';
  const p = spawn(`npm run ${name} --silent`, { cwd: ROOT, shell: true });
  p.stdout.on('data', (d) => (out += d));
  p.stderr.on('data', (d) => (out += d));
  p.on('close', (code) => done({ name, code, s: ((Date.now() - t) / 1000).toFixed(1), out: out.trim() }));
});
const results = [];
for (const group of [['build'], ['lint', 'typecheck', 'test'], ['check:seo', 'check:content', 'check:links', 'check:versions'], ['check:templates', 'check:lab', 'check:providers', 'check:privacy', 'indexnow:dry-run']]) {
  results.push(...(await Promise.all(group.map(run))));
  // 构建失败后，读 dist 的检查只会报一堆连带错误
  if (results[0].code) { console.log('构建失败，其余检查未运行'); break; }
}
for (const r of results) if (r.code) console.log(`\n[${r.name}]\n${r.out.split('\n').slice(-40).join('\n')}`);
console.log('\n命令                 退出码  用时');
for (const r of results) console.log(`${r.name.padEnd(20)} ${String(r.code).padEnd(6)} ${r.s}s  ${r.code ? '' : r.out.split('\n').filter((l) => /通过|页面|pass |built|演练/.test(l)).at(-1)?.trim() ?? ''}`);
process.exitCode = results.some((r) => r.code) ? 1 : 0;
