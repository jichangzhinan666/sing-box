import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { redact, isLocal, KEEP, KEEP_IN_RULES, REFS, SENSITIVE } from '../src/lib/privacy-redaction.ts';
import { scanJson, type Json } from '../src/lib/json-scan.ts';

const out = (cfg: unknown) => JSON.stringify(redact(JSON.parse(JSON.stringify(cfg)) as Json).value);
const gone = (cfg: unknown, ...secrets: string[]) => { const s = out(cfg); for (const x of secrets) assert.ok(!s.includes(x), `没有遮掉 ${x}：${s}`); };
const index = JSON.parse(readFileSync(new URL('../src/data/schema-index.json', import.meta.url), 'utf8')) as { lists: string[][] };

test('连接信息全部替换', () => {
  gone({
    log: { output: 'C:\\Users\\alice\\box.log' },
    outbounds: [{ type: 'vless', tag: 'my', server: 'node1.real-host.net', server_port: 443, uuid: '3f1c2b4a-9d8e-4c7b-a6f5-0e1d2c3b4a59', tls: { enabled: true, server_name: 'sni.real-host.net', reality: { enabled: true, public_key: 'PUBKEYVALUE', short_id: 'abcd' } }, transport: { type: 'ws', path: '/secret-ws', headers: { Host: 'cdn.real-host.net', 'X-Any': ['HEADERVAL'] } } }, { type: 'trojan', server: '8.9.10.11', password: 'hunter2' }],
    endpoints: [{ type: 'wireguard', private_key: 'PRIV', address: ['2606:4700::1234/128'], peers: [{ address: 'wg.real-host.net', public_key: 'PK', pre_shared_key: 'PSK' }] }],
    route: { rule_set: [{ type: 'remote', tag: 'a', url: 'https://real-host.net/sub?token=SECRETTOKEN' }] },
    experimental: { clash_api: { external_controller: '9.9.9.9:9090', secret: 'S3' }, v2ray_api: { stats: { users: ['bob'] } } },
  }, 'alice', 'real-host', '3f1c2b4a', 'PUBKEYVALUE', 'abcd', '8.9.10.11', 'hunter2', 'PRIV', 'PSK', 'SECRETTOKEN', '"S3"', 'secret-ws', 'HEADERVAL', '2606:4700', '9.9.9.9', 'bob');
});

test('各协议的密码、密钥和令牌', () => {
  const keys = ['obfs', 'mesh_psk', 'mac_key', 'key_id', 'access_key_id', 'access_key_secret', 'security_token', 'zone_token', 'static_key', 'client_key_password', 'mca_key_password', 'pin', 'plugin_opts', 'realm_id', 'certificate_public_key_sha256', 'auth_str', 'setup_key', 'peer_fingerprint', 'userkey', 'cookie', 'email', 'device_id', 'passwd', 'my_token'];
  gone(Object.fromEntries(keys.map((k) => [k, `CANARY_${k}`])), 'CANARY');
  gone({ outbounds: [{ type: 'naive', extra_headers: { 'X-Token': 'CANARY' } }] }, 'CANARY');
});

test('写成数字的密码也遮掉', () => {
  gone({ outbounds: [{ password: 123456, uuid: 777888, users: [{ name: 'n', password: 424242 }] }] }, '123456', '777888', '424242');
  assert.equal(out({ peers: [{ reserved: [11, 22, 33] }] }), '{"peers":[{"reserved":[0,0,0]}]}');
});

test('以内网数字开头的域名不算内网', () => {
  for (const h of ['10.my-node.example.net', '192.168.cdn.net', '127.cdn.private.org', '172.16.x.io', '::ffff:8.8.8.8', '100.64.0.1', '256.1.1.1']) assert.equal(isLocal(h), false, h);
  for (const h of ['10.0.0.1', '127.0.0.1', '192.168.1.1', '172.31.0.1', 'localhost', '::1', '::', 'fd00::1', 'fe80::1', '0.0.0.0', '192.0.2.53']) assert.equal(isLocal(h), true, h);
  gone({ server: '10.my-node.net', server_name: '192.168.cdn.net' }, 'my-node', 'cdn');
});

test('地址、域名和身份信息', () => {
  gone({
    dns: { servers: [{ tag: 'a', address: 'tls://abc123.dns.nextdns.io' }, { tag: 'b', address: 'quic://my.private.org' }, { tag: 'c', address: '8.8.4.4' }, { type: 'https', tag: 'd', server: 'mynode', path: '/dns/PERSONAL' }, { type: 'hosts', tag: 'e', predefined: { 'nas.home-lan.org': '203.1.2.3' } }] },
    certificate_providers: [{ type: 'acme', domain: ['acme.owner.org'] }],
    outbounds: [{ type: 'shadowtls', handshake_for_server_name: { 'front.owner.org': { server: 'x' } }, tls: { ech: { query_server_name: 'ech.owner.org' } }, obfs_host: 'obfs.owner.org' }],
    services: [{ type: 'derp', stun_servers: ['stun.owner.org'], verify_client_url: ['verify.owner.org'] }],
    route: { rules: [{ auth_user: ['carol'], wifi_ssid: ['HomeWifi'], wifi_bssid: ['aa:bb:cc:dd:ee:ff'], source_mac_address: ['11:22:33:44:55:66'], source_hostname: ['carols-pc'], source_ip_cidr: ['5.6.7.8/32'], override_address: 'ov.owner.org' }] },
  }, 'nextdns', 'private.org', '8.8.4.4', 'mynode', 'PERSONAL', 'home-lan', '203.1.2.3', 'owner.org', 'carol', 'HomeWifi', 'aa:bb', '11:22', '5.6.7.8');
});

test('网址、账号或路径填进标签类字段时照样遮掉', () => {
  gone({
    dns: { servers: [{ address: '1.1.1.1', address_resolver: 'tls://abc123.dns.nextdns.io' }], rules: [{ server: 'https://dns.nextdns.io/abc123' }] },
    outbounds: [{ outbounds: ['vless://3f1c2b4a-9d8e-4c7b-a6f5-0e1d2c3b4a59@node.real.net:443?sni=x'], detour: 'socks5://alice:hunter2@node.real.net:1080', plugin: 'obfs-local;obfs-host=front.real.net', domain_resolver: { server: 'https://dns.nextdns.io/abc123' } }],
    route: { default_domain_resolver: 'https://dns.nextdns.io/abc123', rules: [{ rule_set: ['https://real.net/sub?token=SECRET'], process_name: ['C:\\Users\\alice\\app.exe'], outbound: { tag: 'x', server: 'node.real.net', domain: 'a.real.net' } }] },
  }, '3f1c2b4a', 'real.net', 'hunter2', 'alice', 'SECRET', 'nextdns', 'abc123');
  gone({ route: { default_domain_resolver: 'abc123.dns.nextdns.io', final: '8.8.4.4' }, outbounds: [{ detour: 'node.real.net', outbounds: ['node.real.net:443'], domain_resolver: { server: 'abc123.dns.nextdns.io' } }] }, 'abc123', 'real.net', '8.8.4.4');
  assert.equal(out({ route: { final: 'hk-01' } }), '{"route":{"final":"hk-01"}}');
  assert.equal(out({ tls: { alpn: ['h2', 'http/1.1'] } }), '{"tls":{"alpn":["h2","http/1.1"]}}');
});

test('混淆密码等字段：数字、像时长、与标签同名都不放行', () => {
  for (const v of [123456, '2024d', '100MB', 'proxy']) assert.equal(out({ outbounds: [{ tag: 'proxy', obfs: v }] }), '{"outbounds":[{"tag":"proxy","obfs":"REDACTED"}]}');
  gone({ form_entries: [{ name: 'pin', value: 987654 }], users: [{ name: 13800138000 }], identity: 13800138001, static_challenge: 24680 }, '987654', '1380013', '24680');
});

test('对象数组形式的 servers 保留字段名', () => {
  assert.equal(out({ servers: [{ server: 'vpn.real.net', server_port: 1194, network: 'udp' }] }), '{"servers":[{"server":"example.com","server_port":1194,"network":"udp"}]}');
  assert.equal(out({ dns: { servers: [{ address: 'https://1.1.1.1/dns-query', detour: 'proxy' }] } }), '{"dns":{"servers":[{"address":"https://example.com/REDACTED","detour":"proxy"}]}}');
  gone({ services: [{ type: 'ssm-api', servers: { '/secret-path': 'ss-in' } }] }, 'secret-path');
});

test('公开枚举和全局网段保留，表外的值遮掉', () => {
  const same = (cfg: unknown) => assert.equal(out(cfg), JSON.stringify(cfg));
  same({ utls: { enabled: true, fingerprint: 'chrome' } });
  same({ rules: [{ action: 'sniff', sniffer: ['dns', 'tls'] }], outbounds: [{ type: 'socks', version: '4a' }] });
  same({ route_address: ['0.0.0.0/1', '128.0.0.0/1', '::/1', '8000::/1'], inet6_range: '2001:2::/48' });
  gone({ utls: { fingerprint: 'CANARY' }, peer_fingerprint: 'CANARY', version: 'CANARY', address: '5.6.7.8/8' }, 'CANARY', '5.6.7.8');
});

test('没见过的字段默认遮掉，键名像凭据也遮掉', () => {
  gone({ outbounds: [{ passwrod: 'CANARY1', whatever: 'CANARY2', list: ['CANARY3'], deep: { a: { b: 'CANARY4' } } }], '3f1c2b4a-9d8e-4c7b-a6f5-0e1d2c3b4a59': 1, 'node.owner.org': true }, 'CANARY', '3f1c2b4a', 'owner.org');
});

test('官方清单里的每个字段：不在保留名单就遮掉', () => {
  const all = [...new Set(index.lists.flat())];
  assert.ok(all.length > 600);
  for (const k of all) {
    const kept = out({ x: { [k]: 'canary.owner.org' } }).includes('canary');
    assert.equal(kept, KEEP.has(k) && !REFS.has(k), k);
    assert.equal(out({ x: { [k]: 'canary' } }).includes('canary'), KEEP.has(k), `${k} 填普通名称`);
    if (!KEEP.has(k)) assert.equal(out({ route: { rules: [{ [k]: 'canary.owner.org' }] } }).includes('canary'), KEEP_IN_RULES.has(k) && !REFS.has(k), `规则里的 ${k}`);
  }
  for (const k of [...KEEP, ...KEEP_IN_RULES]) assert.ok(!SENSITIVE.test(k), `${k} 同时在保留名单和敏感名单`);
});

test('结构、标签、规则条件与内网地址保留', () => {
  const cfg = {
    inbounds: [{ type: 'mixed', tag: 'in', listen: '127.0.0.1', listen_port: 2080 }, { type: 'tun', tag: 'tun', address: ['172.18.0.1/30', 'fdfe:dcba:9876::1/126'], udp_timeout: '5m', stack: 'mixed' }],
    dns: { servers: [{ type: 'udp', tag: 'my.dns.tag', server: '192.168.1.1' }], rules: [{ domain_suffix: ['example.com'], server: 'my.dns.tag' }] },
    outbounds: [{ type: 'selector', tag: 'pick', outbounds: ['direct'] }],
    endpoints: [{ type: 'wireguard', peers: [{ allowed_ips: ['0.0.0.0/0', '::/0'] }] }],
    route: { default_domain_resolver: { server: 'my.dns.tag' }, rules: [{ ip_cidr: ['8.8.8.8/32'], outbound: 'direct' }], final: 'direct' },
    experimental: { clash_api: { external_controller: '127.0.0.1:9090' } },
  };
  const r = redact(cfg as unknown as Json);
  assert.deepEqual(JSON.parse(JSON.stringify(r.value)), cfg);
  assert.equal(r.count, 0);
});

test('端口、前缀、扩展名和映射条目数保留', () => {
  assert.equal(out({ external_controller: '9.9.9.9:9090' }), '{"external_controller":"203.0.113.1:9090"}');
  assert.equal(out({ listen: ':9090' }), '{"listen":":9090"}');
  assert.equal(out({ path: '/home/me/rules/a.srs' }), '{"path":"REDACTED.srs"}');
  assert.equal(Object.keys(JSON.parse(out({ predefined: { 'a.b': '1.2.3.4', 'c.d': '1.2.3.5' } })).predefined).length, 2);
});

test('__proto__ 键不丢失也不污染', () => {
  const v = scanJson('{"log":{"__proto__":{"password":"CANARY"}}}').value;
  const s = JSON.stringify(redact(v).value);
  assert.ok(s.includes('__proto__') && !s.includes('CANARY'));
  assert.equal(({} as Record<string, unknown>).password, undefined);
});

test('站内模板脱敏后引用关系不断', () => {
  const dir = new URL('../src/data/templates/', import.meta.url);
  for (const f of readdirSync(dir)) {
    const v = scanJson(readFileSync(new URL(f, dir), 'utf8')).value;
    const s = JSON.stringify(redact(v).value);
    for (const m of JSON.stringify(v).matchAll(/"(?:tag|final|outbound|default_domain_resolver)":"([^"]+)"/g)) assert.ok(s.includes(`"${m[1]}"`), `${f} ${m[1]}`);
  }
});
