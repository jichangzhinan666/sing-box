/** 迁移页的新旧对照。键是 lifecycle.ts 的 id。after 由 check-templates 对照官方 1.14.12 schema 校验。 */
import type { Json } from '../lib/json-scan.ts';

export interface Example { before: Json; after: Json; risk: string }

export const EXAMPLES: Record<string, Example> = {
  'legacy-dns-server': {
    before: { dns: { servers: [{ tag: 'lan', address: '192.0.2.53' }, { tag: 'secure', address: 'https://dns.example.com/dns-query', address_resolver: 'lan' }] } },
    after: { dns: { servers: [{ type: 'udp', tag: 'lan', server: '192.0.2.53' }, { type: 'https', tag: 'secure', server: 'dns.example.com', domain_resolver: 'lan' }] }, route: { default_domain_resolver: 'lan' } },
    risk: '加密 DNS 的地址是域名时，漏写 domain_resolver 会直接报错。有两个以上服务器时还要写 default_domain_resolver。旧服务器默认走默认出站，新服务器默认直连，原来靠代理查询的要加 detour。',
  },
  'outbound-dns-rule': {
    before: { dns: { servers: [{ type: 'local', tag: 'lan' }], rules: [{ outbound: 'any', server: 'lan' }] }, outbounds: [{ type: 'socks', tag: 'line', server: 'a.example.com', server_port: 1080 }] },
    after: { dns: { servers: [{ type: 'local', tag: 'lan' }] }, outbounds: [{ type: 'socks', tag: 'line', server: 'a.example.com', server_port: 1080 }], route: { default_domain_resolver: 'lan' } },
    risk: '有多个 DNS 服务器时，别忘了补 default_domain_resolver。漏写它，命令行核心同样默认报错退出。',
  },
  'dns-outbound': {
    before: { outbounds: [{ type: 'direct', tag: 'direct' }, { type: 'dns', tag: 'dns-out' }], route: { rules: [{ protocol: 'dns', outbound: 'dns-out' }] } },
    after: { outbounds: [{ type: 'direct', tag: 'direct' }], route: { rules: [{ action: 'sniff' }, { protocol: 'dns', action: 'hijack-dns' }] } },
    risk: '按协议匹配依赖嗅探结果，嗅探规则要放在它前面。',
  },
  'inbound-sniff': {
    before: { inbounds: [{ type: 'mixed', tag: 'local-in', listen: '127.0.0.1', listen_port: 2080, sniff: true, domain_strategy: 'prefer_ipv4' }] },
    after: { inbounds: [{ type: 'mixed', tag: 'local-in', listen: '127.0.0.1', listen_port: 2080 }], route: { rules: [{ inbound: 'local-in', action: 'resolve', strategy: 'prefer_ipv4' }, { inbound: 'local-in', action: 'sniff' }] } },
    risk: '规则按顺序执行。放得太靠后，前面的域名规则就看不到嗅探结果。',
  },
  'tun-inet-address': {
    before: { inbounds: [{ type: 'tun', tag: 'tun-in', inet4_address: '172.18.0.1/30', inet6_address: 'fdfe:dcba:9876::1/126', auto_route: true }] },
    after: { inbounds: [{ type: 'tun', tag: 'tun-in', address: ['172.18.0.1/30', 'fdfe:dcba:9876::1/126'], auto_route: true }] },
    risk: '旧字段已移除，核心不再接受。IPv4 和 IPv6 前缀都要搬进 address。',
  },
  geosite: {
    before: { route: { geosite: { path: 'geosite.db' }, rules: [{ geosite: ['category-ads'], outbound: 'direct' }] } },
    after: { outbounds: [{ type: 'direct', tag: 'direct' }], route: { rule_set: [{ type: 'local', tag: 'category-ads', format: 'binary', path: 'rules/category-ads.srs' }], rules: [{ rule_set: ['category-ads'], action: 'route', outbound: 'direct' }] } },
    risk: '规则集文件要自己准备或从可信来源下载，标签名和文件名没有自动对应关系。',
  },
  'wireguard-outbound': {
    before: { outbounds: [{ type: 'wireguard', tag: 'wg', server: '192.0.2.10', server_port: 51820, local_address: ['10.0.0.2/32'], private_key: 'REPLACE_WITH_YOUR_PRIVATE_KEY', peer_public_key: 'REPLACE_WITH_PEER_PUBLIC_KEY' }] },
    after: { endpoints: [{ type: 'wireguard', tag: 'wg', address: ['10.0.0.2/32'], private_key: 'REPLACE_WITH_YOUR_PRIVATE_KEY', peers: [{ address: '192.0.2.10', port: 51820, public_key: 'REPLACE_WITH_PEER_PUBLIC_KEY', allowed_ips: ['0.0.0.0/0'] }] }] },
    risk: 'local_address 变成 address，服务器信息移进 peers。旧写法里没有的 allowed_ips 要补上。',
  },
  'direct-override': {
    before: { outbounds: [{ type: 'direct', tag: 'fixed', override_address: '192.0.2.20', override_port: 8080 }] },
    after: { outbounds: [{ type: 'direct', tag: 'fixed' }], route: { rules: [{ inbound: 'local-in', action: 'route', outbound: 'fixed', override_address: '192.0.2.20', override_port: 8080 }] }, inbounds: [{ type: 'mixed', tag: 'local-in', listen: '127.0.0.1', listen_port: 2080 }] },
    risk: '旧写法对所有使用这个出站的连接生效，新写法只对匹配到的规则生效。',
  },
  'download-detour': {
    before: { outbounds: [{ type: 'direct', tag: 'direct' }], route: { rule_set: [{ type: 'remote', tag: 'sample', format: 'binary', url: 'https://example.com/rules/sample.srs', download_detour: 'direct' }] } },
    after: { http_clients: [{ tag: 'rules-download' }], outbounds: [{ type: 'direct', tag: 'direct' }], route: { rule_set: [{ type: 'remote', tag: 'sample', format: 'binary', url: 'https://example.com/rules/sample.srs' }], default_http_client: 'rules-download' } },
    risk: '要让下载走某个代理出站，在 HTTP 客户端里写 detour。直连时不写。',
  },
  'implicit-http-client': {
    before: { outbounds: [{ type: 'direct', tag: 'direct' }], route: { rule_set: [{ type: 'remote', tag: 'sample', format: 'binary', url: 'https://example.com/rules/sample.srs' }] } },
    after: { http_clients: [{ tag: 'rules-download' }], outbounds: [{ type: 'direct', tag: 'direct' }], route: { rule_set: [{ type: 'remote', tag: 'sample', format: 'binary', url: 'https://example.com/rules/sample.srs' }], default_http_client: 'rules-download' } },
    risk: '原来借用的是默认出站。默认出站是代理时，要在 HTTP 客户端里写 detour 指向它，下载才会走同一条路。',
  },
  'missing-resolver': {
    before: { dns: { servers: [{ type: 'local', tag: 'lan' }, { type: 'udp', tag: 'remote', server: '192.0.2.53' }] }, outbounds: [{ type: 'socks', tag: 'line', server: 'a.example.com', server_port: 1080 }] },
    after: { dns: { servers: [{ type: 'local', tag: 'lan' }, { type: 'udp', tag: 'remote', server: '192.0.2.53' }] }, outbounds: [{ type: 'socks', tag: 'line', server: 'a.example.com', server_port: 1080 }], route: { default_domain_resolver: 'lan' } },
    risk: '解析代理服务器域名的 DNS 不能再走这个代理，否则互相等待。',
  },
  'inline-acme': {
    before: { inbounds: [{ type: 'trojan', tag: 'in', listen: '127.0.0.1', listen_port: 8443, tls: { enabled: true, acme: { domain: ['example.com'], email: 'admin@example.com' } } }] },
    after: { certificate_providers: [{ type: 'acme', tag: 'site-cert', domain: ['example.com'], email: 'admin@example.com' }], inbounds: [{ type: 'trojan', tag: 'in', listen: '127.0.0.1', listen_port: 8443, tls: { enabled: true, certificate_provider: 'site-cert' } }] },
    risk: '只影响自己运行服务端的人。只用客户端的配置没有这一项。',
  },
  'store-rdrc': {
    before: { experimental: { cache_file: { enabled: true, store_rdrc: true } } },
    after: { experimental: { cache_file: { enabled: true, store_dns: true } } },
    risk: '新字段保存的内容更多，缓存文件会变大。',
  },
  'independent-cache': {
    before: { dns: { servers: [{ type: 'local', tag: 'lan' }], independent_cache: true } },
    after: { dns: { servers: [{ type: 'local', tag: 'lan' }] } },
    risk: '删除后行为由新版本决定，不需要替代字段。',
  },
  'dns-ip-filter': {
    before: { dns: { servers: [{ type: 'local', tag: 'lan' }, { type: 'udp', tag: 'remote', server: '192.0.2.53' }], rules: [{ ip_is_private: true, server: 'lan' }, { server: 'remote' }] }, route: { default_domain_resolver: 'lan' } },
    after: { dns: { servers: [{ type: 'local', tag: 'lan' }, { type: 'udp', tag: 'remote', server: '192.0.2.53' }], rules: [{ action: 'evaluate', server: 'lan' }, { match_response: true, ip_is_private: true, action: 'respond' }, { action: 'route', server: 'remote' }] }, route: { default_domain_resolver: 'lan' } },
    risk: '旧写法先问 lan，得到内网地址才采用；新写法用 evaluate 和 respond 保持同样的顺序。最后一条兜底规则不能省。同一份 DNS 配置里不要新旧混用。用了 evaluate 等新功能后，旧筛选会在启动时被拒绝。',
  },
};
