import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { checkConfig, TARGETS, MAX_BYTES, closest, type SchemaIndex } from '../src/lib/config-check.ts';

const index = JSON.parse(readFileSync(new URL('../src/data/schema-index.json', import.meta.url), 'utf8')) as SchemaIndex;
const T = (id: string) => TARGETS.find((t) => t.id === id)!;
const run = (cfg: unknown, id = '1.14') => checkConfig(typeof cfg === 'string' ? cfg : JSON.stringify(cfg, null, 2), T(id), index);
const codes = (r: ReturnType<typeof run>) => r.findings.map((f) => f.code);
const direct = { type: 'direct', tag: 'direct' };

test('有效配置没有错误和提醒', () => {
  const r = run({ inbounds: [{ type: 'mixed', tag: 'in', listen: '127.0.0.1', listen_port: 2080 }], outbounds: [direct], route: { final: 'direct' } });
  assert.equal(r.ok, true);
  assert.deepEqual(codes(r), []);
});

test('语法错误给出行号列号', () => {
  const r = run('{\n  "log": {},\n  "route": { "final" "x" }\n}');
  assert.equal(r.stage, 'syntax');
  assert.equal(r.findings[0]!.line, 3);
  assert.match(r.findings[0]!.message, /第 3 行第 \d+ 列/);
});

test('常见语法问题都有中文说明', () => {
  for (const [s, re] of [['{,}', /多了一个逗号/], ['[1,,2]', /多了一个逗号/], ["{'a':1}", /双引号/], ['{"a":“b”}', /中文标点/], ['{"a":[1,2}', /逗号|配对/], ['{"a":1', /提前结束/], ['{"a":True}', /true/], ['{"a":1} x', /多余内容/]] as const) assert.match(run(s).findings[0]!.message, re, s);
});

test('顶层类型错误', () => {
  assert.deepEqual(codes(run('[]')), ['root-type']);
  const r = run({ inbounds: {}, route: [] });
  assert.equal(r.findings.filter((f) => f.code === 'module-type').length, 2);
});

test('未知字段提示人工复核，并给出相近拼写', () => {
  const r = run({ outbounds: [direct], route: { finall: 'direct' } });
  const f = r.findings.find((x) => x.code === 'unknown-field')!;
  assert.equal(f.level, 'warn');
  assert.match(f.message, /人工复核/);
  assert.match(f.hint!, /final/);
  assert.equal(r.ok, true, '未知字段不能直接判为错误');
});

test('重复标签：出站与端点共用命名空间，入站独立', () => {
  const r = run({ outbounds: [direct], endpoints: [{ type: 'tailscale', tag: 'direct' }], inbounds: [{ type: 'mixed', tag: 'direct', listen: '127.0.0.1', listen_port: 1 }] });
  assert.equal(r.findings.filter((f) => f.code === 'duplicate-tag').length, 1);
});

test('引用不存在的标签', () => {
  const r = run({ outbounds: [direct, { type: 'selector', tag: 's', outbounds: ['nope'] }], dns: { servers: [{ type: 'local', tag: 'lan' }], final: 'x' }, route: { rules: [{ rule_set: ['rs'], outbound: 'y' }], final: 'z' } });
  assert.deepEqual(r.findings.filter((f) => f.code === 'undefined-tag').map((f) => f.path).sort(), ['dns.final', 'outbounds[1].outbounds[0]', 'route.final', 'route.rules[0].outbound', 'route.rules[0].rule_set[0]']);
});

test('同一字段在不同版本下的状态', () => {
  const cfg = { dns: { servers: [{ tag: 'a', address: 'local' }] } };
  assert.ok(codes(run(cfg, '1.14')).includes('removed'));
  assert.ok(codes(run(cfg, '1.13')).includes('blocked'));
  assert.ok(codes(run(cfg, '1.12')).includes('deprecated'));
  const tun = { inbounds: [{ type: 'tun', tag: 't', address: ['172.18.0.1/30'], stack: 'system' }] };
  assert.deepEqual(codes(run(tun, '1.14')), []);
  assert.ok(codes(run(tun, '1.15')).includes('deprecated'));
});

test('版本不确定时不下结论', () => {
  const r = run({ dns: { servers: [{ tag: 'a', address: 'local' }] } }, 'unknown');
  assert.ok(codes(r).includes('lifecycle'));
  assert.ok(!codes(r).includes('removed'));
  assert.equal(r.fieldChecked, false);
});

test('预发布版类型在稳定版下只提醒', () => {
  const only = index.versions['1.15.0-beta.7']!.types.endpoints!.find((x) => !index.versions['1.14.12']!.types.endpoints!.includes(x))!;
  const r = run({ endpoints: [{ type: only, tag: 'e' }] });
  assert.match(r.findings[0]!.message, /预发布/);
  assert.equal(r.ok, true);
});

test('超过上限不解析', () => {
  assert.deepEqual(codes(run(`{"a":"${'x'.repeat(MAX_BYTES)}"}`)), ['too-large']);
});

test('空内容与其他格式', () => {
  assert.deepEqual(codes(run('  \n')), ['empty']);
  for (const s of ['vless://x', 'https://example.com/a', 'proxies:\n  - name: a', 'QUFB'.repeat(30)]) assert.deepEqual(codes(run(s)), ['foreign-format'], s);
});

test('对外监听与控制接口', () => {
  const r = run({ inbounds: [{ type: 'mixed', tag: 'a', listen: '0.0.0.0', listen_port: 1 }], experimental: { clash_api: { external_controller: '0.0.0.0:9090' } } });
  assert.ok(codes(r).includes('open-listen') && codes(r).includes('open-controller'));
});

test('末尾多余的逗号只作说明，检查继续', () => {
  const r = run('{"outbounds":[{"type":"direct","tag":"direct",},],"route":{"final":"nosuch"},}');
  assert.deepEqual(codes(r).sort(), ['trailing-comma', 'undefined-tag']);
  assert.equal(r.findings.find((f) => f.code === 'trailing-comma')!.level, 'info');
});

test('核心解析时就会拒绝的结构', () => {
  const has = (cfg: unknown, code: string, id = '1.14') => assert.ok(codes(run(cfg, id)).includes(code), `${code} ${JSON.stringify(cfg)} → ${codes(run(cfg, id))}`);
  const local = (o: object) => ({ route: { rule_set: [{ type: 'local', tag: 'a', path: 'a.srs', ...o }] } });
  has({ http_clients: [{}] }, 'missing-tag');
  has({ route: { rule_set: [{ type: 'local', path: 'a.srs' }] } }, 'missing-tag');
  has({ route: { rule_set: [{ type: 'inline', tag: ['a', 'b'], rules: [] }] } }, 'rule-set-tags');
  has(local({ tag: ['a', 'b'] }), 'rule-set-tags');
  has(local({ path: 'a.txt' }), 'missing-format');
  has(local({ format: 'yaml' }), 'bad-format');
  has(local({ tag: ['a', 'b'], path: '{tag}.srs' }), 'too-new', '1.13');
  has({ route: { rules: [{ type: 'logicall' }] } }, 'rule-type');
  has({ route: { rules: [{ action: 'foo' }] } }, 'rule-action');
  has({ route: { rules: [{ action: 'evaluate' }] } }, 'rule-action');
  has({ dns: { rules: [{ action: 'sniff' }] } }, 'rule-action');
  for (const cfg of [{ route: { rules: {} } }, { route: { rule_set: {} } }, { dns: { servers: {} } }, { dns: { rules: {} } }]) has(cfg, 'module-type');
  has({ http_clients: [{ tag: 'a' }] }, 'too-new', '1.13');
  assert.deepEqual(codes(run(local({ tag: ['a', 'b'], path: '{tag}.srs' }))), []);
  assert.deepEqual(codes(run({ route: { rule_set: [{ type: 'remote', tag: 'a', url: 'https://example.com/a.srs?v=1' }], default_http_client: 'h' }, http_clients: [{ tag: 'h' }] })), []);
});

test('更多位置的标签引用', () => {
  const bad = (cfg: unknown, path: string, id = '1.14') => assert.deepEqual(run(cfg, id).findings.filter((f) => f.code === 'undefined-tag').map((f) => f.path), [path]);
  bad({ route: { default_http_client: 'x' } }, 'route.default_http_client');
  bad({ dns: { servers: [{ type: 'tailscale', tag: 'a', endpoint: 'x' }] } }, 'dns.servers[0].endpoint');
  bad({ services: [{ type: 'ssm-api', tag: 's', servers: { '/a': 'x' } }] }, 'services[0].servers./a');
  const deep = (r: object) => ({ route: { rules: [{ type: 'logical', mode: 'and', rules: [{ type: 'logical', mode: 'and', rules: [{ type: 'logical', mode: 'and', rules: [{ type: 'logical', mode: 'and', rules: [r] }] }] }] }] } });
  bad(deep({ rule_set: 'x' }), 'route.rules[0].rules[0].rules[0].rules[0].rules[0].rule_set');
  bad(deep({ rule_set: 'x' }), 'route.rules[0].rules[0].rules[0].rules[0].rules[0].rule_set', '1.13');
  bad({ route: { rules: [{ action: 'resolve', server: 'x' }] } }, 'route.rules[0].server', '1.13');
});

test('没写 tag 时按序号引用', () => {
  assert.deepEqual(codes(run({ dns: { servers: [{ type: 'local' }], final: '0' } })), []);
  assert.ok(!codes(run({ endpoints: [{ type: 'tailscale' }], route: { rules: [{ inbound: '0', action: 'sniff' }], final: '0' } })).includes('undefined-tag'));
});

const two = [{ type: 'local', tag: 'a' }, { type: 'udp', tag: 'b', server: '192.0.2.53' }];
const levelOf = (cfg: unknown, code: string, id = '1.14') => run(cfg, id).findings.find((f) => f.code === code)?.level;

test('临近移除的写法：计划移除的次版本减目标次版本不超过 1 就报错', () => {
  const at = (cfg: unknown, id: string) => { const c = codes(run(cfg, id)); return ['removed', 'blocked', 'deprecated'].find((x) => c.includes(x)); };
  const rule = { dns: { servers: [two[0]], rules: [{ outbound: 'any', server: 'a' }] } };
  assert.deepEqual(['1.12', '1.13', '1.14'].map((v) => at(rule, v)), ['deprecated', 'blocked', 'blocked']);
  const sniff = { inbounds: [{ type: 'mixed', tag: 'm', listen: '127.0.0.1', sniff: true }] };
  assert.deepEqual(['1.12', '1.13'].map((v) => at(sniff, v)), ['blocked', 'removed']);
  for (const cfg of [{ experimental: { cache_file: { store_rdrc: true } } }, { dns: { servers: [two[0]], independent_cache: true } }, { dns: { servers: [two[0]], rules: [{ ip_is_private: true, server: 'a' }] } }])
    assert.deepEqual(['1.14', '1.15'].map((v) => at(cfg, v)), ['deprecated', 'blocked'], JSON.stringify(cfg));
  const remote = { route: { rule_set: [{ type: 'remote', tag: 'r', url: 'https://example.com/a.srs' }] } };
  assert.deepEqual(['1.14', '1.15'].map((v) => levelOf(remote, 'implicit-http-client', v)), ['warn', 'error']);
});

test('出站 domain_strategy 只在核心真的会用到时报错', () => {
  const o = (x: object) => run({ outbounds: [{ type: 'socks', tag: 's', server_port: 1, domain_strategy: 'prefer_ipv4', ...x }, direct] });
  assert.ok(codes(o({ server: 'a.example.com' })).includes('blocked'));
  assert.deepEqual(codes(o({ server: '192.0.2.1' })), ['idle-field']);
  assert.deepEqual(codes(o({ server: 'a.example.com', detour: 'direct' })), ['idle-field']);
  assert.ok(codes(run({ outbounds: [{ ...direct, domain_strategy: 'prefer_ipv4' }] })).includes('blocked'));
  const hs = { inbounds: [{ type: 'shadowtls', tag: 'i', handshake: { server: 'a.example.com', server_port: 443, domain_strategy: 'prefer_ipv4' } }] };
  assert.ok(codes(run(hs)).includes('blocked'));
});

test('解析器检查也覆盖 NTP、HTTP 客户端、没写地址的 WireGuard 对端和自动出站', () => {
  const at = (cfg: object) => run({ dns: { servers: two }, outbounds: [{ ...direct, domain_resolver: 'a' }], ...cfg }).findings.filter((f) => f.code === 'missing-resolver').map((f) => `${f.level} ${f.path}`);
  const rs = { route: { rule_set: [{ type: 'remote', tag: 'r', url: 'https://example.com/a.srs' }], default_http_client: 'h' } };
  assert.deepEqual(at({}), []);
  assert.deepEqual(at({ ntp: { enabled: true, server: 'time.example.com' } }), ['error ntp.server']);
  assert.deepEqual(at({ ntp: { enabled: false, server: 'time.example.com' } }), []);
  assert.deepEqual(at({ http_clients: [{ tag: 'h' }], ...rs }), ['error http_clients']);
  assert.deepEqual(at({ http_clients: [{ tag: 'h', domain_resolver: 'a' }], ...rs }), []);
  assert.deepEqual(at({ endpoints: [{ type: 'wireguard', tag: 'w', peers: [{ public_key: 'k' }] }] }), ['error endpoints[0]']);
  assert.deepEqual(at({ outbounds: [], inbounds: [{ type: 'tun', tag: 't', address: ['172.18.0.1/30'] }] }), ['error dns.servers']);
});

test('官方结构示例里的默认值不算旧写法', () => {
  const ech = (v: boolean) => ({ outbounds: [{ type: 'vless', tag: 'v', server: '192.0.2.1', tls: { enabled: true, ech: { enabled: true, pq_signature_schemes_enabled: v, dynamic_record_sizing_disabled: v } } }], route: { rules: [{ rule_set_ipcidr_match_source: v, outbound: 'v' }] } });
  for (const id of ['1.13', '1.14']) {
    assert.deepEqual([...new Set(codes(run(ech(false), id)))], ['idle-field']);
    assert.ok(codes(run(ech(true), id)).includes('removed'));
  }
  assert.deepEqual(codes(run({ inbounds: [{ type: 'mixed', tag: 'm', listen: '127.0.0.1', domain_strategy: 'as_is' }] })), ['idle-field']);
});

test('很深的长路径不会卡住', () => {
  let v: unknown = Array.from({ length: 3000 }, () => 1);
  for (let i = 0; i < 57; i++) v = { ['k'.repeat(290)]: v };
  const t = Date.now();
  run({ route: v });
  assert.ok(Date.now() - t < 1000);
});

test('多个 DNS 服务器时要有域名解析器', () => {
  const has = (cfg: object, id = '1.14') => levelOf({ dns: { servers: two }, ...cfg }, 'missing-resolver', id);
  const socks = { type: 'socks', tag: 's', server: 'a.example.com', server_port: 1 };
  assert.equal(has({ outbounds: [socks] }), 'error');
  assert.equal(has({ outbounds: [socks] }, '1.13'), 'error');
  assert.equal(has({ outbounds: [socks] }, '1.12'), 'warn');
  // 直连出站从 1.13 起也检查
  assert.equal(has({ outbounds: [direct] }), 'error');
  assert.equal(has({ outbounds: [direct] }, '1.12'), undefined);
  assert.equal(has({}), 'warn');
  // 有 detour、写了解析器、地址是 IP、只有一个服务器时都不报
  assert.equal(has({ outbounds: [{ ...socks, detour: 'd' }, { ...direct, tag: 'd', domain_resolver: 'a' }] }), undefined);
  assert.equal(has({ outbounds: [{ ...socks, server: '192.0.2.1' }] }), undefined);
  assert.equal(has({ outbounds: [direct], route: { default_domain_resolver: 'a' } }), undefined);
  assert.equal(levelOf({ dns: { servers: [two[0]] }, outbounds: [direct] }, 'missing-resolver'), undefined);
  // 端点
  const wg = (address: string) => ({ endpoints: [{ type: 'wireguard', tag: 'w', peers: [{ address, port: 1 }] }] });
  assert.equal(has(wg('wg.example.com')), 'error');
  assert.equal(has(wg('192.0.2.9')), undefined);
});

test('DNS 服务器地址是域名时要有 domain_resolver', () => {
  const one = { dns: { servers: [{ type: 'https', tag: 'h', server: 'dns.example.com' }] } };
  assert.equal(levelOf(one, 'dns-resolver', '1.12'), 'error');
  assert.equal(levelOf(one, 'dns-resolver', 'unknown'), 'warn');
  const s = (x: object) => levelOf({ dns: { servers: [two[0], { type: 'https', tag: 'h', server: 'dns.example.com', ...x }] }, route: { default_domain_resolver: 'a' } }, 'dns-resolver');
  assert.equal(s({}), 'error');
  assert.equal(s({ domain_resolver: 'a' }), undefined);
  assert.equal(s({ detour: 'x' }), undefined);
  assert.equal(s({ server: '192.0.2.1' }), undefined);
});

test('旧字段是空值时只提示可以删掉', () => {
  const r = run({ inbounds: [{ type: 'mixed', tag: 'm', listen: '127.0.0.1', sniff: false, domain_strategy: '', udp_disable_domain_unmapping: null }], outbounds: [{ ...direct, override_address: '', override_port: 0 }] });
  assert.equal(r.ok, true);
  assert.deepEqual([...new Set(codes(r))], ['idle-field']);
  assert.deepEqual(codes(run({ route: { rule_set: [{ type: 'local', tag: 'a', path: 'a.srs', format: null }] } })), []);
});

test('Windows 反斜杠路径取不到规则集扩展名', () => {
  const s = (path: string, format?: string) => codes(run({ route: { rule_set: [{ type: 'local', tag: 'a', path, format }] } }));
  assert.deepEqual(s('C:\\rules\\a.srs'), ['missing-format']);
  assert.deepEqual(s('C:/rules/a.srs'), []);
  assert.deepEqual(s('C:\\rules\\a.srs', 'binary'), []);
});

test('TLS 分片：只有写成 true 才算 1.15 的旧写法', () => {
  const tls = (fragment: unknown, record: unknown) => codes(run({ dns: { servers: [{ type: 'tls', tag: 'a', server: '192.0.2.1', tls: { fragment, record_fragment: record } }] }, route: { rules: [{ action: 'route-options', tls_fragment: fragment, tls_record_fragment: record }] } }, '1.15'));
  assert.deepEqual(tls(false, false), []);
  assert.deepEqual([...new Set(tls(true, true))], ['deprecated']);
});

test('动作版本、空的规则集标签、关闭的 match_response', () => {
  assert.ok(codes(run({ route: { rules: [{ action: 'bypass' }] } }, '1.12')).includes('too-new'));
  assert.deepEqual(codes(run({ route: { rules: [{ action: 'bypass' }] } }, '1.13')), []);
  assert.ok(codes(run({ route: { rule_set: [{ type: 'local', tag: ['a', ''], path: '{tag}.srs' }] } })).includes('missing-tag'));
  assert.ok(codes(run({ dns: { servers: [two[0]], rules: [{ ip_cidr: ['10.0.0.0/8'], match_response: false, server: 'a' }] } })).includes('deprecated'));
});

test('官方清单隐藏但仍能解析的旧字段，不说成拼写错误', () => {
  const r = run({ inbounds: [{ type: 'mixed', tag: 'm', listen: '127.0.0.1', listen_port: 1, proxy_protocol: true }, { type: 'hysteria', tag: 'h', recv_window_conn: 1 }] });
  assert.deepEqual(codes(r).sort(), ['deprecated', 'hidden-field']);
});

test('null 等于没写，注释里的文字不影响格式判断', () => {
  assert.deepEqual(codes(run('{"log":null,"inbounds":null,"route":null}')), []);
  assert.deepEqual(codes(run('/*\nmode: tun\n*/\n{"log":{}}')), ['comments']);
});

test('超长键名不会卡住', () => {
  const big = Object.fromEntries(Array.from({ length: 2000 }, (_, i) => [`k${i}`, 1]));
  const t = Date.now();
  assert.ok(codes(run({ route: { ['x'.repeat(20000)]: big } })).includes('long-key'));
  run({ outbounds: [{ type: 'y'.repeat(20000), ...big }] });
  assert.ok(Date.now() - t < 1000);
});

test('重复键与注释会被指出', () => {
  const r = run('{\n// 说明\n"log": {}, "log": {}\n}');
  assert.ok(codes(r).includes('duplicate-key') && codes(r).includes('comments'));
});

test('深层嵌套不会卡死', () => {
  const t = Date.now();
  assert.equal(run('['.repeat(5000)).stage, 'syntax');
  assert.ok(Date.now() - t < 1000);
});

test('__proto__ 键不会污染对象', () => {
  run('{"__proto__": {"polluted": true}, "log": {"__proto__": {"polluted": true}}}');
  assert.equal(({} as Record<string, unknown>).polluted, undefined);
});

test('接近上限的配置在 1 秒内完成', () => {
  const rules = Array.from({ length: 2500 }, (_, i) => ({ domain_suffix: [`d${i}.example.com`], outbound: 'direct' }));
  const s = JSON.stringify({ outbounds: [direct], route: { rules } });
  assert.ok(s.length < MAX_BYTES);
  const t = Date.now();
  assert.equal(run(s).ok, true);
  assert.ok(Date.now() - t < 1000);
});

test('文章里的 1.14 完整示例都能通过检查器', () => {
  const dir = new URL('../src/content/articles/', import.meta.url);
  let n = 0;
  for (const f of readdirSync(dir)) {
    const md = readFileSync(new URL(f, dir), 'utf8');
    for (const m of md.matchAll(/^```json\r?\n([\s\S]*?)^```/gm)) {
      n++;
      // 片段常只写一个模块，标签引用允许缺失；字段与弃用不允许出问题
      const bad = run(m[1]!).findings.filter((x) => ['unknown-field', 'unknown-type', 'unknown-top', 'removed', 'duplicate-tag', 'module-type', 'syntax'].includes(x.code));
      assert.deepEqual(bad.map((b) => `${f} ${b.path} ${b.message}`), []);
    }
  }
  assert.ok(n > 10);
});

test('相近拼写', () => {
  assert.equal(closest('domain_sufix', ['domain', 'domain_suffix']), 'domain_suffix');
  assert.equal(closest('zzz', ['domain']), null);
});
