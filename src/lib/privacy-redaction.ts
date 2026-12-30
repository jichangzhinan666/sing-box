/**
 * 把配置里的连接信息换成占位符，方便贴出来求助。只在本地处理。
 *
 * 原则：默认遮掉。只有明确属于“结构”的内容才保留：枚举值、标签引用、时长与大小、
 * 本机和内网地址，以及路由 / DNS 规则里的匹配条件。没见过的字段一律遮掉。
 */
import type { Json } from './json-scan.ts';

const words = (s: string) => new Set(s.trim().split(/\s+/));

/** 值是枚举、标签或公开技术参数的字段，在任何位置都保留 */
export const KEEP = words(`
  type tag final action method level network format mode stack strategy engine
  outbound outbounds inbound inbounds detour default default_mode clash_mode
  rule_set route_address_set route_exclude_address_set preferred_by
  domain_strategy address_strategy network_strategy default_network_strategy
  network_type fallback_network_type default_network_type default_fallback_network_type
  dns_mode obfs_mode compression_mode spoof_method tls_spoof_method wildcard_sni
  flow security congestion_control quic_congestion_control bbr_profile packet_encoding udp_relay_mode
  alpn min_version max_version cipher_suites curve_preferences key_type plugin protocol
  query_type rcode download_detour external_ui_download_detour http_client default_http_client
  default_domain_resolver domain_resolver address_resolver stun_domain_resolver certificate_provider
  interface_name bind_interface default_interface include_interface exclude_interface
  package_name process_name include_package exclude_package
  server_ports port_range source_port_range
`);
/** KEEP 里应当填标签的字段。填成域名或公网地址多半是写错了，不能照样保留 */
export const REFS = words('final outbound outbounds inbound inbounds detour default download_detour external_ui_download_detour http_client default_http_client default_domain_resolver domain_resolver address_resolver stun_domain_resolver certificate_provider server');
const HOSTLIKE = /^([\w-]+\.)+[a-z]{2,}(:\d+)?$/i;
/** 只在 rules 里保留：这些是排错要看的匹配条件。server 在规则里是 DNS 标签 */
export const KEEP_IN_RULES = words('domain domain_suffix domain_keyword domain_regex ip_cidr geosite geoip source_geoip client server package_name_regex');

/** 公开的技术枚举：值在表内才保留。取自官方源码的 enum 标注 */
const TLS_VERSIONS = words('1.0 1.1 1.2 1.3');
const ENUMS: Record<string, Set<string>> = {
  sniffer: words('tls http quic dns stun wireguard tailscale-disco bittorrent dtls ssh rdp ntp'),
  version: words('4 4a 5'), version_min: TLS_VERSIONS, version_max: TLS_VERSIONS,
  store: words('system mozilla chrome none'),
  client_authentication: words('no request require-any verify-if-given require-and-verify'),
  udp_mapping: words('endpoint_independent address_dependent address_and_port_dependent'),
  udp_filtering: words('endpoint_independent address_dependent address_and_port_dependent'),
  response_rcode: words('NOERROR FORMERR SERVFAIL NXDOMAIN NOTIMP REFUSED'),
};
const UTLS = words('chrome_psk chrome_psk_shuffle chrome_padding_psk_shuffle chrome_pq chrome_pq_psk chrome firefox edge safari 360 qq ios android random randomized');
/** 标签和枚举里不该出现的字符：网址、账号、路径或 UUID 被误填到这些字段时，不能因为字段名安全就放行 */
const ODD = /:\/\/|[@;/\\]|[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}/i;

/** 无论值是什么类型都遮掉 */
export const SENSITIVE = /(^|_)(password|passphrase|secret|token|psk|pin|key|key_id|uuid|user|users|username|userkey|email|cookie|auth|auth_str|user_id|local_id|remote_id|device_id|device_unique_id|serial|short_id|account|sha256|fingerprint|reserved|obfs|obfs_param|protocol_param|value|identity|static_challenge|auth_group)$|^(authorization|plugin_opts|realm_id)$|pass(wd|word|phrase)|pwd|secret|token/i;
/** 值是主机名或地址，换成示例域名，便于看出这里原本有内容 */
const HOST = /(^|_)(server|servers|address|addresses|host|hostname|server_name|sni|domain|endpoint|controller|listen|gateway|url)$/i;
const PATH = /(^|_)(path|output|directory|file|files|home|executable)$/i;
/** 键名本身就是域名或路径的对象 */
const KEYED = /^(predefined|handshake_for_server_name)$/;
const HEADERS = /(^|_)headers$/i;

const V4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
const v4 = (h: string) => { const m = V4.exec(h); const p = m?.slice(1).map(Number); return p && p.every((n) => n <= 255) ? p : null; };
const isV6 = (h: string) => h.includes(':') && /^[0-9a-f:]+(\d{1,3}(\.\d{1,3}){3})?$/i.test(h) && (h.match(/::/g) ?? []).length <= 1 && h.split(':').length <= 8 + (h.includes('::') ? 1 : 0) && (h.includes('::') || h.split(':').length >= 7);

/** 整个值必须是 IP 字面量才算内网，10.example.net 这样的域名不算 */
export function isLocal(host: string): boolean {
  if (/^localhost$/i.test(host)) return true;
  const p = v4(host);
  if (p) {
    const [a, b, c] = p as [number, number, number, number];
    return a === 10 || a === 127 || p.every((n) => n === 0) || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31) || (a === 169 && b === 254)
      || (a === 198 && (b === 18 || b === 19)) || (a === 192 && b === 0 && c === 2) || (a === 198 && b === 51 && c === 100) || (a === 203 && b === 0 && c === 113);
  }
  // 内嵌 IPv4 的写法（::ffff: 开头）不当作内网
  return isV6(host) && !host.includes('.') && /^(::1?$|f[cd][0-9a-f]{2}:|fe[89ab][0-9a-f]:|2001:0?db8:|2001:2::)/i.test(host);
}

/** 拆出地址和后缀（端口或前缀长度）；不是 IP 时 ip 为 false */
function split(s: string): { host: string; tail: string; six: boolean; ip: boolean } {
  let m = /^\[([^\]]+)\](:\d{1,5})?$/.exec(s);
  if (m) return { host: m[1]!, tail: m[2] ?? '', six: true, ip: isV6(m[1]!) };
  m = /^([^/]+)(\/\d{1,3})$/.exec(s) ?? /^([^:/]+)(:\d{1,5})$/.exec(s);
  const host = m ? m[1]! : s;
  return { host, tail: m ? m[2]! : '', six: isV6(host), ip: v4(host) !== null || isV6(host) };
}

const DURATION = /^(\d+(\.\d+)?(ns|us|µs|ms|s|m|h|d))+$/;
const SIZE = /^\d+(\.\d+)?\s*([KMGT]i?B|[KMGT]?bps)$/i;

export interface Redaction { value: Json; count: number }

export function redact(input: Json): Redaction {
  let count = 0;
  let keys = 0;
  const hide = (label: string) => { count++; return label; };

  // 自己起的标签会保留，所以引用它们的值也保留，副本里的引用关系才不会断
  const tags = new Set<string>();
  const collect = (v: Json): void => {
    if (Array.isArray(v)) { v.forEach(collect); return; }
    if (v === null || typeof v !== 'object') return;
    for (const [k, x] of Object.entries(v)) {
      if (k === 'tag') (Array.isArray(x) ? x : [x]).forEach((t) => { if (typeof t === 'string') tags.add(t); });
      else collect(x);
    }
  };
  collect(input);

  const string = (s: string, key: string, inRules: boolean, resolver: boolean): string => {
    if (s === '' || /^:\d{1,5}$/.test(s)) return s;
    if (tags.has(s) || ENUMS[key]?.has(s)) return s;
    const odd = (ODD.test(s) && !(key === 'alpn' && /^http\/1\.[01]$/.test(s))) || (REFS.has(key) && (HOSTLIKE.test(s) || split(s).ip));
    if (!odd && (KEEP.has(key) || (resolver && key === 'server'))) return s;
    if (inRules && KEEP_IN_RULES.has(key) && !(odd && key === 'server')) return s;
    if (key === '$schema') return /^https:\/\/sing-box\.sagernet\.org\//.test(s) ? s : hide('REDACTED');
    if (DURATION.test(s) || SIZE.test(s)) return s;
    if (key === 'address' && /^(local|fakeip|rcode:\/\/\w+|dhcp:\/\/auto)$/.test(s)) return s;
    // 主机位全为零的大网段（例如 128.0.0.0/1）不指向任何人
    if (/^\d{1,3}\.0\.0\.0\/[1-8]$/.test(s) || /^[0-9a-f]{1,4}::\/(\d|1[0-6])$/i.test(s)) return s;
    const a = split(s);
    if (isLocal(a.host)) return s;
    if (a.ip) return hide(a.six ? (a.tail.startsWith(':') ? `[2001:db8::1]${a.tail}` : `2001:db8::1${a.tail}`) : `203.0.113.1${a.tail}`);
    const scheme = /^(https?|h3|tls|quic|tcp|udp|wss?):\/\//i.exec(s)?.[1];
    if (scheme) return hide(`${scheme.toLowerCase()}://example.com/REDACTED`);
    if (PATH.test(key)) return hide(`REDACTED${/\.(json|srs|db|log|crt|cer|pem|key)$/i.exec(s)?.[0] ?? ''}`);
    if (HOST.test(key)) return hide(`example.com${/^:\d+$/.test(a.tail) ? a.tail : ''}`);
    return hide('REDACTED');
  };

  const keyName = (k: string, keyed: boolean): string => {
    if (!keyed && /^[$A-Za-z_][\w-]{0,63}$/.test(k) && !/[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}/i.test(k)) return k;
    count++; keys++;
    return keyed ? `host-${keys}.example.com` : `redacted-key-${keys}`;
  };

  /** secret：所在字段已判定为敏感，里面的标量全部遮掉 */
  const walk = (v: Json, key: string, parent: string, inRules: boolean, secret: boolean, listed = false): Json => {
    if (Array.isArray(v)) return v.map((x) => walk(x, key, parent, inRules, secret, true));
    if (v !== null && typeof v === 'object') {
      const out: { [k: string]: Json } = Object.create(null);
      const header = HEADERS.test(key);
      // ssm-api 的 servers 是“路径: 入站标签”；其余位置的 servers 是数组
      const keyed = KEYED.test(key) || (key === 'servers' && !listed);
      for (const [k, x] of Object.entries(v)) {
        const name = keyName(k, keyed);
        // utls.fingerprint 是公开的浏览器名称，表外的值照样遮掉
        const browser = key === 'utls' && k === 'fingerprint' && typeof x === 'string' && UTLS.has(x);
        // users 之类的对象列表逐项判断；请求头整体遮掉
        const hidden = !browser && (header || secret || (k === 'name' && key === 'users') || (SENSITIVE.test(k) && !hasObject(x)));
        // 规则里嵌套的其他对象不算匹配条件
        out[name] = browser ? x : walk(x, k, key, k === 'rules' || (inRules && !hasObject(x)), hidden);
      }
      return out;
    }
    if (v === null || typeof v === 'boolean') return v;
    if (secret) {
      if (v === '') return v;
      if (key === 'reserved' && typeof v === 'number') { count++; return 0; }
      return hide(/uuid$/i.test(key) ? '00000000-0000-0000-0000-000000000000' : 'REDACTED');
    }
    if (typeof v === 'number') return v;
    return string(v, key, inRules, /domain_resolver$/.test(parent));
  };
  return { value: walk(input, '', '', false, false), count };
}

const hasObject = (v: Json): boolean => (Array.isArray(v) ? v.some((x) => x !== null && typeof x === 'object') : v !== null && typeof v === 'object');
