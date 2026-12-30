/**
 * 用官方核心的 check 命令检查全部示例。只运行 version 和 check，不运行 run。
 * 用法：npm run check:core -- <sing-box 可执行文件> [--write] [--verbose]
 * --write 在全部符合预期时把结果写进 src/data/core-check.json，页面和 check-templates 都读它。
 */
import { createHash, randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { rootCertificates } from 'node:tls';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { deflateSync } from 'node:zlib';
import { ROOT, TARGET, walk, reporter, splitFrontmatter } from './lib/project.mjs';
import { TEMPLATES } from '../src/data/templates.ts';
import { EXAMPLES } from '../src/data/migration-examples.ts';
import { LIFECYCLE, statusAt } from '../src/data/lifecycle.ts';
import { fullConfigs, normalize, sha } from '../src/lib/core-check.ts';

const args = process.argv.slice(2);
const r = reporter('check:core');
const exe = args.find((a) => !a.startsWith('--'));
if (!exe || !existsSync(exe)) { console.log('check:core: 未运行。请给出官方核心的路径：npm run check:core -- <sing-box 可执行文件>'); process.exit(2); }

const dir = mkdtempSync(join(tmpdir(), 'sb-check-'));
// 默认拒绝启动的写法可以靠环境变量放行，检查时要去掉，免得得到假的通过
const base = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('ENABLE_DEPRECATED_')));
const call = (a, env = {}) => new Promise((done) => {
  let out = '';
  const p = spawn(resolve(exe), a, { cwd: dir, env: { ...base, ...env }, windowsHide: true, timeout: 20000 });
  p.stdout.on('data', (d) => (out += d));
  p.stderr.on('data', (d) => (out += d));
  p.on('error', (e) => done({ exit: null, out: e.message }));
  p.on('close', (exit) => done({ exit, out }));
});

// 有些示例要替换占位才能检查：换进去的内容只在临时目录里，用完删除
const CA = '/etc/sing-box/internal-ca.pem';
const ADAPT = [
  ['占位密钥换成随机密钥', /REPLACE_WITH_[A-Z_]*KEY/g, () => randomBytes(32).toString('base64')],
  ['证书路径换成临时证书', new RegExp(CA, 'g'), () => join(dir, 'ca.pem').replaceAll('\\', '/')],
];
const FILES = {
  'ca.pem': rootCertificates[0],
  'my-sites.json': '{"version":3,"rules":[{"domain_suffix":["example.com"]}]}',
  'rules/my-sites.json': '{"version":3,"rules":[{"domain_suffix":["example.com"]}]}',
  // 空的二进制规则集：SRS 标记、版本 1、压缩后的“0 条规则”
  'rules/category-ads.srs': Buffer.concat([Buffer.from('SRS\x01', 'latin1'), deflateSync(Buffer.from([0]))]),
};

let n = 0;
async function check(id, source, env) {
  const text = normalize(source);
  const name = `${++n}.json`;
  const adapted = ADAPT.filter(([, re]) => text.search(re) >= 0).map(([label]) => label);
  for (const f of Object.keys(FILES)) if (text.includes(`"${f}"`)) adapted.push(`放入临时文件 ${f}`);
  writeFileSync(join(dir, name), ADAPT.reduce((t, [, re, to]) => t.replace(re, to), text));
  const { exit, out } = await call(['check', '--disable-color', '-c', name], env);
  rmSync(join(dir, name), { force: true });
  const output = out.replaceAll(dir, '<临时目录>').replaceAll(name, 'config.json').replaceAll('[0000]', '').trim();
  const linuxOnly = process.platform !== 'linux' && exit !== 0 && /only supported on Linux/.test(output);
  return { id, sha256: sha(text), ok: exit === 0, exit, ...(linuxOnly && { linuxOnly }), ...(adapted.length && { adapted }), output: output ? output.split(/\r?\n/) : [] };
}

/** 本站写到的核心行为，每条都用最小配置验证。true 表示应当接受 */
const lan = { type: 'local', tag: 'lan' };
const two = { servers: [lan, { type: 'udp', tag: 'remote', server: '192.0.2.53' }] };
const direct = { type: 'direct', tag: 'direct' };
const line = { type: 'socks', tag: 'line', server: 'a.example.com', server_port: 1080 };
const CLAIMS = [
  ['两个 DNS 服务器，只有直连出站，没有解析器', false, { dns: two, outbounds: [direct] }],
  ['两个 DNS 服务器，没有写出站，没有解析器', false, { dns: two }],
  ['两个 DNS 服务器，代理出站的地址是 IP', true, { dns: two, outbounds: [{ ...line, server: '192.0.2.10' }] }],
  ['一个 DNS 服务器，代理出站的地址是域名', true, { dns: { servers: [lan] }, outbounds: [line] }],
  ['漏写解析器，用环境变量放行', true, { dns: two, outbounds: [line] }, { ENABLE_DEPRECATED_MISSING_DOMAIN_RESOLVER: 'true' }],
  ['DNS 服务器地址是域名，没有 domain_resolver', false, { dns: { servers: [{ type: 'https', tag: 's', server: 'dns.example.com' }] }, outbounds: [{ ...line, server: '192.0.2.10' }] }],
  ['出站写 domain_strategy', false, { dns: { servers: [lan] }, outbounds: [{ ...line, domain_strategy: 'prefer_ipv4' }] }],
  ['出站写 domain_strategy，用环境变量放行', true, { dns: { servers: [lan] }, outbounds: [{ ...line, domain_strategy: 'prefer_ipv4' }] }, { ENABLE_DEPRECATED_LEGACY_DOMAIN_STRATEGY_OPTIONS: 'true' }],
  ['未知字段', false, { outbounds: [{ ...direct, not_a_field: 1 }] }],
  ['出站标签重复', false, { outbounds: [direct, direct] }],
  ['route.final 指向不存在的出站', false, { outbounds: [direct], route: { final: 'missing' } }],
  ['尾逗号', true, '{"outbounds":[{"type":"direct","tag":"direct",},],}'],
  ['注释', true, '{\n// 注释\n"outbounds":[{"type":"direct","tag":"direct"}]}'],
];

const jobs = [];
const add = (group, id, text, extra = {}, env) => jobs.push({ group, run: async () => ({ ...(await check(id, text, env)), ...extra }) });
for (const t of TEMPLATES) add('templates', t.slug, readFileSync(join(ROOT, `src/data/templates/${t.slug}.json`), 'utf8'));
for (const [id, ex] of Object.entries(EXAMPLES)) {
  add('after', id, JSON.stringify(ex.after));
  add('before', id, JSON.stringify(ex.before), { expected: statusAt(LIFECYCLE.find((l) => l.id === id), TARGET) });
}
for (const f of walk(join(ROOT, 'src/content/articles'), (p) => p.endsWith('.md'))) fullConfigs(splitFrontmatter(readFileSync(f, 'utf8')).body).forEach((code, i) => add('articles', `${basename(f, '.md')}#${i + 1}`, code));
for (const [id, accept, cfg, env] of CLAIMS) add('claims', id, typeof cfg === 'string' ? cfg : JSON.stringify(cfg), { accept }, env);

const done = [];
let version;
try {
  version = /version (\S+)/.exec((await call(['version'])).out)?.[1];
  if (version !== TARGET) r.error('核心', `版本是 ${version}，目标是 ${TARGET}`);
  mkdirSync(join(dir, 'rules'));
  for (const [f, data] of Object.entries(FILES)) writeFileSync(join(dir, f), data);
  let next = 0;
  const worker = async () => { while (next < jobs.length) { const i = next++; done[i] = await jobs[i].run(); } };
  await Promise.all([worker(), worker(), worker()]);
} finally { rmSync(dir, { recursive: true, force: true }); }

const results = Object.fromEntries(['templates', 'after', 'before', 'articles', 'claims'].map((g) => [g, done.filter((_, i) => jobs[i].group === g)]));
const refused = (x) => ['blocked', 'removed'].includes(x.expected);
const asExpected = { before: (x) => x.ok !== refused(x), claims: (x) => x.ok === x.accept };
for (const [g, list] of Object.entries(results)) for (const x of list) {
  const text = x.output.join(' | ');
  if (asExpected[g]) { if (!asExpected[g](x)) r.error(`${g}/${x.id}`, `核心${x.ok ? '接受' : '拒绝'}，与本站写法不符：${text}`); }
  else if (x.linuxOnly) r.warn(`${g}/${x.id}`, `只支持 Linux，本机无法检查：${text}`);
  else if (!x.ok) r.error(`${g}/${x.id}`, text);
  else if (text) r.warn(`${g}/${x.id}`, text);
  if (args.includes('--verbose')) console.log(`  ${g}/${x.id} exit ${x.exit}：${text}`);
}
const count = (g) => `${results[g].filter(asExpected[g] ?? ((x) => x.ok)).length}/${results[g].length}`;
r.done(`核心 ${version}；模板 ${count('templates')}，迁移新写法 ${count('after')}，文章示例 ${count('articles')}，旧写法符合预期 ${count('before')}，行为说明 ${count('claims')}`);
if (args.includes('--write') && !process.exitCode) {
  const core = { version, platform: `${process.platform}/${process.arch}`, executableSha256: createHash('sha256').update(readFileSync(exe)).digest('hex') };
  writeFileSync(join(ROOT, 'src/data/core-check.json'), `${JSON.stringify({ core, command: 'sing-box check --disable-color -c config.json', checkedAt: new Date().toLocaleDateString('sv-SE'), results }, null, 2)}\n`);
  console.log('已写入 src/data/core-check.json');
}
