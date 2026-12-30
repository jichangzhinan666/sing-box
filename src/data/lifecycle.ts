/**
 * 已弃用 / 已移除的写法。配置检查器和 /migration/ 共用这一份。
 * 版本号来自官方弃用清单（v1.14.12 标签 docs/deprecated.md）与 1.15 变更日志。
 *
 * where 的写法：
 *   路径不带 []；`inbounds[tun]` 表示 type 为 tun 的入站；`inbounds[*]` 表示任意类型。
 *   key 为要找的字段名；key 为 null 表示这个 type 本身被移除。
 */
export interface Lifecycle {
  id: string;
  title: string;
  /** when 限定值的条件：set 要求不是空值、false 或 0，核心对这些值不做处理。空数组表示不能靠字段名识别，由检查器单独判断 */
  match: { where: string; key: string | null; when?: 'set' | 'true' | 'number' | 'without-match-response' }[];
  deprecated: string | null;
  /** 从这个版本起，命令行核心默认拒绝启动，要设置 env 里的环境变量才放行。依据是源码 experimental/deprecated */
  blocked?: { since: string; env: string };
  removed: string | null;
  /** 官方计划移除的版本，尚未发生 */
  planned: string | null;
  replacement: string;
  detail: string;
  /** 官方迁移或弃用页 */
  source: string;
  related: string;
}

const DEP = 'https://sing-box.sagernet.org/zh-Hans/docs/deprecated/';
const MIG = 'https://sing-box.sagernet.org/zh-Hans/docs/migration/';
const LOG = 'https://sing-box.sagernet.org/zh-Hans/docs/changelog/';

export const LIFECYCLE: Lifecycle[] = [
  {
    id: 'geoip', title: 'GeoIP 数据库', match: [{ where: 'route', key: 'geoip' }, { where: 'route.rules', key: 'geoip' }, { where: 'route.rules', key: 'source_geoip' }, { where: 'dns.rules', key: 'geoip' }, { where: 'dns.rules', key: 'source_geoip' }],
    deprecated: '1.8.0', removed: '1.12.0', planned: null, replacement: '规则集（rule_set）',
    detail: '把按国家或地区匹配 IP 的规则改成引用规则集。规则集在 route.rule_set 里定义，规则里用标签引用。', source: MIG, related: '/config/rule-set/',
  },
  {
    id: 'geosite', title: 'Geosite 数据库', match: [{ where: 'route', key: 'geosite' }, { where: 'route.rules', key: 'geosite' }, { where: 'dns.rules', key: 'geosite' }],
    deprecated: '1.8.0', removed: '1.12.0', planned: null, replacement: '规则集（rule_set）',
    detail: '与 GeoIP 相同，域名分类改由规则集提供。', source: MIG, related: '/config/rule-set/',
  },
  {
    id: 'tun-inet-address', title: 'TUN 分开写的 IPv4 / IPv6 地址', match: ['inet4_address', 'inet6_address', 'inet4_route_address', 'inet6_route_address', 'inet4_route_exclude_address', 'inet6_route_exclude_address'].map((key) => ({ where: 'inbounds[tun]', key, when: 'set' as const })),
    deprecated: '1.10.0', removed: '1.12.0', planned: null, replacement: 'address、route_address、route_exclude_address',
    detail: '两个地址族合并进同一个数组，例如 address 里同时写 IPv4 与 IPv6 前缀。', source: MIG, related: '/config/tun/',
  },
  {
    id: 'match-source', title: 'rule_set_ipcidr_match_source', match: [{ where: 'route.rules', key: 'rule_set_ipcidr_match_source', when: 'set' }, { where: 'dns.rules', key: 'rule_set_ipcidr_match_source', when: 'set' }],
    deprecated: '1.10.0', removed: '1.11.0', planned: null, replacement: 'rule_set_ip_cidr_match_source',
    detail: '只是改名，补上中间的下划线即可。', source: DEP, related: '/config/rule-set/',
  },
  {
    id: 'dns-outbound', title: '特殊出站 dns', match: [{ where: 'outbounds[dns]', key: null }],
    deprecated: '1.11.0', removed: '1.13.0', planned: null, replacement: '路由规则动作 hijack-dns',
    blocked: { since: '1.12.0', env: 'ENABLE_DEPRECATED_SPECIAL_OUTBOUNDS' },
    detail: '删掉 type 为 dns 的出站，把指向它的规则改成 action 为 hijack-dns。', source: MIG, related: '/config/route/',
  },
  {
    id: 'inbound-sniff', title: '入站里的嗅探与解析选项', match: ['sniff', 'sniff_override_destination', 'sniff_timeout', 'domain_strategy', 'udp_disable_domain_unmapping'].map((key) => ({ where: 'inbounds[*]', key, when: 'set' as const })),
    deprecated: '1.11.0', removed: '1.13.0', planned: null, replacement: '路由规则动作 sniff、resolve、route-options',
    blocked: { since: '1.12.0', env: 'ENABLE_DEPRECATED_INBOUND_OPTIONS' },
    detail: '从入站里删掉这些字段，在 route.rules 靠前的位置加对应动作的规则。', source: MIG, related: '/config/route/',
  },
  {
    id: 'direct-override', title: 'direct 出站的目标覆盖', match: [{ where: 'outbounds[direct]', key: 'override_address', when: 'set' }, { where: 'outbounds[direct]', key: 'override_port', when: 'set' }],
    deprecated: '1.11.0', removed: '1.13.0', planned: null, replacement: '路由规则动作里的 override_address / override_port',
    blocked: { since: '1.12.0', env: 'ENABLE_DEPRECATED_DESTINATION_OVERRIDE_FIELDS' },
    detail: '字段名不变，位置从出站移到规则动作。', source: MIG, related: '/config/route/',
  },
  {
    id: 'wireguard-outbound', title: 'WireGuard 出站', match: [{ where: 'outbounds[wireguard]', key: null }],
    deprecated: '1.11.0', removed: '1.13.0', planned: null, replacement: 'endpoints 里 type 为 wireguard 的端点',
    blocked: { since: '1.12.0', env: 'ENABLE_DEPRECATED_WIREGUARD_OUTBOUND' },
    detail: '除了位置变化，字段名也有调整，要按官方迁移说明逐项改。', source: MIG, related: '/config/endpoints/',
  },
  {
    id: 'tun-gso', title: 'TUN 的 gso', match: [{ where: 'inbounds[tun]', key: 'gso', when: 'set' }],
    deprecated: '1.11.0', removed: '1.13.0', planned: null, replacement: '直接删除',
    blocked: { since: '1.12.0', env: 'ENABLE_DEPRECATED_TUN_GSO' },
    detail: '弃用后这个字段已经不起作用，删除不影响行为。', source: DEP, related: '/config/tun/',
  },
  {
    id: 'ech-legacy', title: 'ECH 的两个旧字段', match: ['inbounds[*].tls.ech', 'outbounds[*].tls.ech'].flatMap((where) => ['pq_signature_schemes_enabled', 'dynamic_record_sizing_disabled'].map((key) => ({ where, key, when: 'set' as const }))),
    deprecated: '1.12.0', removed: '1.13.0', planned: null, replacement: '直接删除',
    blocked: { since: '1.12.0', env: 'ENABLE_DEPRECATED_LEGACY_ECH_OPTIONS' },
    detail: '1.12.0 改用标准库实现 ECH 后，这两个字段不再工作。', source: DEP, related: '/config/outbounds/',
  },
  {
    id: 'legacy-dns-server', title: '旧 DNS 服务器格式', match: [{ where: 'dns.servers', key: 'address' }, { where: 'dns.servers', key: 'address_resolver' }, { where: 'dns.servers', key: 'address_strategy' }],
    deprecated: '1.12.0', removed: '1.14.0', planned: null, replacement: '每个服务器写明 type，再写 server',
    blocked: { since: '1.13.0', env: 'ENABLE_DEPRECATED_LEGACY_DNS_SERVERS' },
    detail: '旧写法把协议写在 address 的网址里，新写法拆成 type、server、server_port 等字段。', source: MIG, related: '/config/dns/',
  },
  {
    id: 'legacy-fakeip', title: 'dns.fakeip 选项', match: [{ where: 'dns', key: 'fakeip' }],
    deprecated: '1.12.0', removed: '1.14.0', planned: null, replacement: 'type 为 fakeip 的 DNS 服务器',
    blocked: { since: '1.13.0', env: 'ENABLE_DEPRECATED_LEGACY_DNS_FAKEIP_OPTIONS' },
    detail: 'FakeIP 变成一种服务器类型，inet4_range 和 inet6_range 写进这个服务器，再用 DNS 规则把查询交给它。', source: MIG, related: '/config/dns/',
  },
  {
    id: 'outbound-dns-rule', title: 'DNS 规则里的 outbound 条件', match: [{ where: 'dns.rules', key: 'outbound', when: 'set' }],
    deprecated: '1.12.0', removed: null, planned: '1.14.0', replacement: 'route.default_domain_resolver 或出站的 domain_resolver',
    blocked: { since: '1.13.0', env: 'ENABLE_DEPRECATED_OUTBOUND_DNS_RULE_ITEM' },
    detail: '它原本用来指定谁来解析出站的服务器域名，现在由域名解析器负责。', source: MIG, related: '/config/dns/',
  },
  {
    id: 'dial-domain-strategy', title: '出站的 domain_strategy', match: ['outbounds[*]', 'endpoints[*]', 'dns.servers[*]', 'http_clients', 'ntp'].map((where) => ({ where, key: 'domain_strategy', when: 'set' as const })),
    deprecated: '1.12.0', removed: null, planned: '1.14.0', replacement: 'domain_resolver 里的 strategy',
    blocked: { since: '1.13.0', env: 'ENABLE_DEPRECATED_LEGACY_DOMAIN_STRATEGY_OPTIONS' },
    detail: '服务器地址是 IP，或已经写了 detour 时，这个字段不起作用，删掉即可。', source: MIG, related: '/config/outbounds/',
  },
  {
    id: 'missing-resolver', title: '多个 DNS 服务器，却没写域名解析器', match: [],
    deprecated: '1.12.0', removed: null, planned: '1.14.0', replacement: 'route.default_domain_resolver，或单个出站的 domain_resolver',
    blocked: { since: '1.13.0', env: 'ENABLE_DEPRECATED_MISSING_DOMAIN_RESOLVER' },
    detail: '有两个以上 DNS 服务器时，要写明出站用哪一个解析域名。直连出站要解析请求的目标，也算在内；配置里没写出站时，核心会自动建一个直连出站。', source: MIG, related: '/config/dns/',
  },
  {
    id: 'ccm-ocm', title: 'CCM 与 OCM 服务', match: [{ where: 'services[ccm]', key: null }, { where: 'services[ocm]', key: null }],
    deprecated: null, removed: '1.14.10', planned: null, replacement: '官方建议改用 ADE，没有附迁移示例',
    detail: '官方说明这两个服务已长期无法正常工作且有风险，应从配置中删除。', source: DEP, related: '/config/advanced/',
  },
  {
    id: 'download-detour', title: '远程规则集的 download_detour', match: [{ where: 'route.rule_set[remote]', key: 'download_detour', when: 'set' }],
    deprecated: '1.14.0', removed: null, planned: '1.16.0', replacement: 'http_client',
    blocked: { since: '1.15.0', env: 'ENABLE_DEPRECATED_LEGACY_RULE_SET_DOWNLOAD_DETOUR' },
    detail: '在顶层 http_clients 定义一个 HTTP 客户端，把原来的出站标签写进它的 detour，再由规则集引用。', source: DEP, related: '/config/rule-set/',
  },
  {
    id: 'implicit-http-client', title: '远程规则集没有指定 HTTP 客户端', match: [],
    deprecated: '1.14.0', removed: null, planned: '1.16.0', replacement: '顶层 http_clients，并用 route.default_http_client 指定',
    blocked: { since: '1.15.0', env: 'ENABLE_DEPRECATED_IMPLICIT_DEFAULT_HTTP_CLIENT' },
    detail: '没有写 http_clients 时，核心会借用默认出站去下载远程规则集。这种隐式做法已弃用，要改成明确指定。', source: DEP, related: '/config/rule-set/',
  },
  {
    id: 'hysteria-window', title: 'Hysteria（第一代）的窗口字段', match: [
      ...['recv_window_conn', 'recv_window_client', 'max_conn_client', 'disable_mtu_discovery'].map((key) => ({ where: 'inbounds[hysteria]', key, when: 'set' as const })),
      ...['recv_window_conn', 'recv_window', 'disable_mtu_discovery'].map((key) => ({ where: 'outbounds[hysteria]', key, when: 'set' as const })),
    ],
    deprecated: '1.14.0', removed: null, planned: '1.16.0', replacement: '通用的 QUIC 字段',
    detail: 'recv_window_conn 改为 stream_receive_window；入站的 recv_window_client 和出站的 recv_window 改为 connection_receive_window；max_conn_client 改为 max_concurrent_streams；disable_mtu_discovery 改为 disable_path_mtu_discovery。', source: LOG, related: '/protocols/',
  },
  {
    id: 'inline-acme', title: 'TLS 里的内联 acme', match: [{ where: 'inbounds[*].tls', key: 'acme' }, { where: 'services[*].tls', key: 'acme' }],
    deprecated: '1.14.0', removed: null, planned: '1.16.0', replacement: 'certificate_providers',
    blocked: { since: '1.15.0', env: 'ENABLE_DEPRECATED_INLINE_ACME_OPTIONS' },
    detail: '把 acme 内容移到顶层 certificate_providers，TLS 里用 certificate_provider 引用。', source: MIG, related: '/config/advanced/',
  },
  {
    id: 'dns-rule-strategy', title: 'DNS 规则动作的 strategy', match: [{ where: 'dns.rules', key: 'strategy', when: 'set' }],
    deprecated: '1.14.0', removed: null, planned: '1.16.0', replacement: '见官方迁移说明',
    blocked: { since: '1.15.0', env: 'ENABLE_DEPRECATED_LEGACY_DNS_RULE_STRATEGY' },
    detail: '这里指写在单条 DNS 规则里的 strategy。dns 顶层的 strategy 不受影响。', source: DEP, related: '/config/dns/',
  },
  {
    id: 'accept-empty', title: 'rule_set_ip_cidr_accept_empty', match: [{ where: 'dns.rules', key: 'rule_set_ip_cidr_accept_empty', when: 'set' }],
    deprecated: '1.14.0', removed: null, planned: '1.16.0', replacement: 'evaluate 动作配合 match_response',
    blocked: { since: '1.15.0', env: 'ENABLE_DEPRECATED_DNS_RULE_RULE_SET_IP_CIDR_ACCEPT_EMPTY' },
    detail: '1.14 可以先取得 DNS 响应，再按响应内容匹配。', source: MIG, related: '/config/dns/',
  },
  {
    id: 'dns-ip-filter', title: 'DNS 规则里的旧地址筛选', match: [{ where: 'dns.rules', key: 'ip_cidr', when: 'without-match-response' }, { where: 'dns.rules', key: 'ip_is_private', when: 'without-match-response' }],
    deprecated: '1.14.0', removed: null, planned: '1.16.0', replacement: 'evaluate 动作配合 match_response',
    blocked: { since: '1.15.0', env: 'ENABLE_DEPRECATED_LEGACY_DNS_ADDRESS_FILTER' },
    detail: '只有不带 match_response 的写法被弃用。路由规则里的 ip_cidr 不受影响。', source: MIG, related: '/config/dns/',
  },
  {
    id: 'independent-cache', title: 'dns.independent_cache', match: [{ where: 'dns', key: 'independent_cache', when: 'set' }],
    deprecated: '1.14.0', removed: null, planned: '1.16.0', replacement: '直接删除',
    blocked: { since: '1.15.0', env: 'ENABLE_DEPRECATED_INDEPENDENT_DNS_CACHE' },
    detail: '官方迁移说明单列一节，升级前先读一遍，再从 dns 里删掉这个字段。', source: MIG, related: '/config/dns/',
  },
  {
    id: 'store-rdrc', title: 'cache_file.store_rdrc', match: [{ where: 'experimental.cache_file', key: 'store_rdrc', when: 'set' }],
    deprecated: '1.14.0', removed: null, planned: '1.16.0', replacement: 'cache_file.store_dns',
    blocked: { since: '1.15.0', env: 'ENABLE_DEPRECATED_STORE_RDRC' },
    detail: '新字段保存完整的 DNS 缓存，不再只存被拒绝的响应。', source: MIG, related: '/config/experimental/',
  },
  {
    id: 'clash-api-cache', title: 'Clash API 里的缓存字段', match: ['store_mode', 'store_selected', 'store_fakeip', 'cache_file', 'cache_id'].map((key) => ({ where: 'experimental.clash_api', key, when: 'set' as const })),
    deprecated: '1.8.0', removed: null, planned: null, replacement: 'experimental.cache_file',
    detail: '官方清单只标注已弃用并迁移，没有写明移除版本。', source: MIG, related: '/config/experimental/',
  },
  {
    id: 'tun-stack', title: 'TUN 的 stack', match: [{ where: 'inbounds[tun]', key: 'stack' }],
    deprecated: '1.15.0', removed: null, planned: '1.17.0', replacement: '预发布版自带的新协议栈，见官方迁移说明',
    detail: '仅在 1.15 预发布版中弃用。1.14 稳定版里仍是正常字段。', source: MIG, related: '/config/tun/',
  },
  {
    id: 'tls-fragment', title: 'TLS 分片的旧写法', match: [
      ...['outbounds[*].tls', 'dns.servers[*].tls', 'http_clients.tls', 'endpoints[masque-client].tls', 'endpoints[sstp-client].tls'].flatMap((where) => ['fragment', 'record_fragment'].map((key) => ({ where, key, when: 'true' as const }))),
      ...['tls_fragment', 'tls_record_fragment'].map((key) => ({ where: 'route.rules', key, when: 'true' as const })),
    ],
    deprecated: '1.15.0', removed: null, planned: '1.17.0', replacement: '见官方迁移说明',
    detail: '仅在 1.15 预发布版中弃用，同时弃用的还有 fragment / tls_fragment 的布尔写法。', source: MIG, related: '/updates/',
  },
  {
    id: 'naive-quic-window', title: 'Naive 出站的 quic_session_receive_window', match: [{ where: 'outbounds[naive]', key: 'quic_session_receive_window' }],
    deprecated: '1.15.0', removed: null, planned: '1.17.0', replacement: 'connection_receive_window',
    detail: '仅在 1.15 预发布版中弃用。1.14 稳定版里仍是正常字段。', source: LOG, related: '/protocols/',
  },
  {
    id: 'route-fallback-delay', title: '规则动作里写成数字的 fallback_delay', match: [{ where: 'route.rules', key: 'fallback_delay', when: 'number' }],
    deprecated: '1.15.0', removed: null, planned: '1.17.0', replacement: '带单位的字符串，例如 "300ms"',
    detail: '仅在 1.15 预发布版中弃用。写成数字时单位是纳秒，容易写错。', source: LOG, related: '/config/route/',
  },
  {
    id: 'wg-allowed-ips', title: 'WireGuard peer 的 allowed_ips', match: [{ where: 'endpoints[wireguard].peers', key: 'allowed_ips' }],
    deprecated: '1.15.0', removed: null, planned: '1.17.0', replacement: '见官方迁移说明',
    detail: '仅在 1.15 预发布版中弃用。1.14 稳定版里仍要写。', source: LOG, related: '/config/endpoints/',
  },
];

const parse = (v: string) => {
  const m = /^(\d+)\.(\d+)(?:\.(\d+))?/.exec(v);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3] ?? 0)] : [0, 0, 0];
};
/** 只比较正式版号，1.15.0-beta.7 视为 1.15.0 */
export const cmp = (a: string, b: string): number => {
  const x = parse(a), y = parse(b);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i]! - y[i]!;
  return 0;
};

export type Status = 'ok' | 'deprecated' | 'blocked' | 'removed';
/** 某条目在目标版本下的状态 */
export function statusAt(item: Pick<Lifecycle, 'deprecated' | 'removed' | 'blocked'>, target: string): Status {
  if (item.removed && cmp(target, item.removed) >= 0) return 'removed';
  if (item.blocked && cmp(target, item.blocked.since) >= 0) return 'blocked';
  if (item.deprecated && cmp(target, item.deprecated) >= 0) return 'deprecated';
  return 'ok';
}
