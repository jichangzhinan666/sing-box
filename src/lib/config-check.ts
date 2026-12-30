/**
 * sing-box 配置的本地结构检查。纯函数：不联网、不写存储、不读剪贴板。
 * 通过这里的检查不代表核心能启动，更不代表能连上网络。
 */
import { scanJson, JsonError, MAX_KEY, type Json } from './json-scan.ts';
import { LIFECYCLE, statusAt, cmp, type Lifecycle } from '../data/lifecycle.ts';

export const MAX_BYTES = 200 * 1024;

export interface SchemaIndex {
  lists: string[][];
  versions: Record<string, { channel: string; tag: string; types: Record<string, string[]>; refs: Record<string, string>; paths: Record<string, number> }>;
}
export interface Target {
  id: string;
  label: string;
  /** 用来判断弃用状态的版本；null 表示版本未知 */
  version: string | null;
  /** 有官方字段清单的版本；null 表示只能查语法、标签和弃用 */
  schema: string | null;
}
export const TARGETS: Target[] = [
  { id: '1.14', label: '1.14.12（稳定版）', version: '1.14.12', schema: '1.14.12' },
  { id: '1.15', label: '1.15.0-beta.7（预发布）', version: '1.15.0', schema: '1.15.0-beta.7' },
  { id: '1.13', label: '1.13.x', version: '1.13.99', schema: null },
  { id: '1.12', label: '1.12.x', version: '1.12.99', schema: null },
  { id: 'unknown', label: '不确定', version: null, schema: null },
];

export type Level = 'error' | 'warn' | 'info';
export interface Finding { level: Level; code: string; path: string; line: number | null; message: string; hint?: string; link?: string }
export interface Report {
  ok: boolean;
  stage: 'input' | 'syntax' | 'structure';
  findings: Finding[];
  /** 读到了哪些模块、多少项，供界面展示 */
  summary: { key: string; count: number | null }[];
  fieldChecked: boolean;
}

const ARRAYS = ['certificate_providers', 'http_clients', 'network_namespaces', 'endpoints', 'inbounds', 'outbounds', 'services'];
const OBJECTS = ['log', 'dns', 'ntp', 'certificate', 'route', 'experimental'];
const TOP = ['$schema', ...OBJECTS, ...ARRAYS];
/** 较新的顶层模块。旧核心不认识顶层键就会拒绝启动 */
const TOP_SINCE: Record<string, string> = { http_clients: '1.14.0', certificate_providers: '1.14.0', network_namespaces: '1.14.0' };
/** 只接受数组的列表，写成单个对象会被核心拒绝 */
const LISTS = ['dns.servers', 'dns.rules', 'route.rules', 'route.rule_set'];
/** 规则动作，取自官方源码 option/rule_action.go */
const ACTIONS: Record<string, string[]> = {
  'route.rules': ['route', 'route-options', 'bypass', 'reject', 'hijack-dns', 'sniff', 'resolve'],
  'dns.rules': ['route', 'evaluate', 'respond', 'route-options', 'reject', 'predefined'],
};
/**
 * 官方源码仍能解析、但 schema 不再列出的旧字段（标了 schema:"omit"），且不在 LIFECYCLE 里。
 * dead 表示源码注明功能已移除。
 */
const HIDDEN: { re: RegExp; dead: boolean }[] = [
  { re: /^inbounds\[[^\]]+\]\.(proxy_protocol|proxy_protocol_accept_no_header)$/, dead: true },
  { re: /^outbounds\[direct\]\.proxy_protocol$/, dead: true },
  { re: /^inbounds\[tun\]\.endpoint_independent_nat$/, dead: true },
  { re: /^experimental\.cache_file\.rdrc_timeout$/, dead: false },
];
const ACTION_SINCE: Record<string, string> = { bypass: '1.13.0', evaluate: '1.14.0', respond: '1.14.0' };
/** 核心对空值不做处理，等于没写 */
const isZero = (v: Json | undefined) => v === undefined || v === null || v === false || v === 0 || v === '' || (Array.isArray(v) && v.length === 0);
const TYPED = ['endpoints', 'inbounds', 'outbounds', 'services', 'certificate_providers', 'network_namespaces', 'dns.servers', 'route.rule_set'];
const DEFAULT_TYPE: Record<string, string> = { 'route.rule_set': 'inline', network_namespaces: 'default' };
/** 官方 schema 没有标注、但文档写明是标签引用的字段 */
const EXTRA_REFS: Record<string, string> = { 'inbounds[tun].route_address_set': 'rule_set', 'inbounds[tun].route_exclude_address_set': 'rule_set', 'route.default_http_client': 'http_client', 'dns.servers[tailscale].endpoint': 'endpoint', 'services[derp].verify_client_endpoint': 'endpoint' };
const KIND_LABEL: Record<string, string> = { outbound: '出站或端点', endpoint: '端点', inbound: '入站', dns_server: 'DNS 服务器', rule_set: '规则集', http_client: 'HTTP 客户端', certificate_provider: '证书提供者' };
const KIND_LINK: Record<string, string> = { outbound: '/config/outbounds/', endpoint: '/config/endpoints/', inbound: '/config/inbounds/', dns_server: '/config/dns/', rule_set: '/config/rule-set/', http_client: '/config/advanced/', certificate_provider: '/config/advanced/' };

type Obj = { [k: string]: Json };
const isObj = (v: Json | undefined): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const list = (v: Json | undefined): Json[] => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);
const kindOf = (v: Json) => (Array.isArray(v) ? '数组' : v === null ? 'null' : typeof v === 'object' ? '对象' : typeof v === 'string' ? '字符串' : typeof v === 'number' ? '数字' : '布尔值');

/** 判断粘贴进来的内容是不是别的格式 */
function foreignFormat(text: string): string | null {
  const t = text.replace(/^(?:\s|\/\/[^\n]*|\/\*[\s\S]*?\*\/)+/, '');
  if (/^(vless|vmess|ss|ssr|trojan|hysteria2?|hy2|tuic|socks5?):\/\//i.test(t)) return '这是节点分享链接，不是 sing-box 配置。';
  if (/^https?:\/\//i.test(t)) return '这是一个网址。本工具不会访问任何链接，请粘贴配置文件的内容。';
  if (/^sing-box:\/\//i.test(t)) return '这是导入远程配置用的链接，不是配置内容。';
  if (/^(mixed-port|port|socks-port|proxies|proxy-groups|rules|mode|allow-lan)\s*:/m.test(t) && !/^[{[]/.test(t)) return '这看起来是 Clash 使用的 YAML，sing-box 核心不能直接读取。';
  if (/^[A-Za-z0-9+/_-]{80,}={0,2}\s*$/.test(t)) return '这看起来是 Base64 编码的订阅内容，不是 sing-box 配置。';
  return null;
}

export function checkConfig(text: string, target: Target, index: SchemaIndex): Report {
  const findings: Finding[] = [];
  const empty = (stage: Report['stage']): Report => ({ ok: false, stage, findings, summary: [], fieldChecked: false });
  if (!text.trim()) {
    findings.push({ level: 'error', code: 'empty', path: '', line: null, message: '还没有内容。' });
    return empty('input');
  }
  if (new TextEncoder().encode(text).length > MAX_BYTES) {
    findings.push({ level: 'error', code: 'too-large', path: '', line: null, message: `内容超过 ${MAX_BYTES / 1024} KB，已停止检查。`, hint: '可以先把内联规则移到单独的规则集文件，只检查主体部分。' });
    return empty('input');
  }
  const foreign = foreignFormat(text);
  if (foreign) {
    findings.push({ level: 'error', code: 'foreign-format', path: '', line: 1, message: foreign, link: '/subscription/format-compare/' });
    return empty('input');
  }

  let scan;
  try { scan = scanJson(text); } catch (e) {
    if (!(e instanceof JsonError)) throw e;
    findings.push({ level: 'error', code: 'syntax', path: '', line: e.line, message: `第 ${e.line} 行第 ${e.column} 列：${e.message}。`, hint: '先修好这一处再检查。后面的报错常常由它引起。', link: '/troubleshooting/invalid-config/' });
    return empty('syntax');
  }

  const lineOf = (p: string) => scan.lines.get(p) ?? null;
  const add = (level: Level, code: string, path: string, message: string, extra: { hint?: string; link?: string } = {}) => findings.push({ level, code, path, line: lineOf(path), message, ...extra });

  if (scan.comments.length) findings.push({ level: 'info', code: 'comments', path: '', line: scan.comments[0]!, message: `有 ${scan.comments.length} 处注释。标准 JSON 不允许注释，其他工具可能因此报错。` });
  if (scan.trailing.length) findings.push({ level: 'info', code: 'trailing-comma', path: '', line: scan.trailing[0]!, message: `有 ${scan.trailing.length} 处末尾多余的逗号。sing-box 从 1.10.0 起接受，其他 JSON 工具可能报错。` });
  for (const d of scan.duplicates) findings.push({ level: 'error', code: 'duplicate-key', path: d.path, line: d.line, message: `键 ${d.path} 在同一个对象里写了两次。`, hint: '合并成一个，或删掉多余的那个。' });

  const root = scan.value;
  if (!isObj(root)) {
    add('error', 'root-type', '', `最外层应该是对象 { }，现在是${kindOf(root)}。`, { link: '/config/structure/' });
    return empty('structure');
  }

  const spec = target.schema ? index.versions[target.schema] ?? null : null;
  const known = (schemaPath: string): string[] | null => {
    const id = spec?.paths[schemaPath];
    return id === undefined || id < 0 ? null : index.lists[id]!;
  };

  // 1. 顶层模块
  for (const key of Object.keys(root)) {
    if (!TOP.includes(key)) {
      add('warn', 'unknown-top', key, `顶层没有 ${key} 这个模块。`, { hint: '检查拼写，或确认它是不是应该写在别的模块里面。', link: '/config/structure/' });
      continue;
    }
    const v = root[key]!;
    const since = TOP_SINCE[key];
    if (since && target.version !== null && cmp(target.version, since) < 0) add('error', 'too-new', key, `${key} 从 ${since} 起才有，${target.label}不认识它，会拒绝启动。`, { hint: '升级核心，或换成旧版本支持的写法。', link: '/config/structure/' });
    if (v === null) continue; // 核心把 null 当成没写
    if (ARRAYS.includes(key) && !Array.isArray(v)) add('error', 'module-type', key, `${key} 应该是数组 [ ]，现在是${kindOf(v)}。`, { link: '/config/structure/' });
    if (OBJECTS.includes(key) && !isObj(v)) add('error', 'module-type', key, `${key} 应该是对象 { }，现在是${kindOf(v)}。`, { link: '/config/structure/' });
  }

  // 2. 标签登记。没有写 tag 的项按官方规则以序号作为标签
  const tags: Record<string, Map<string, string>> = { outbound: new Map(), inbound: new Map(), dns_server: new Map(), rule_set: new Map(), http_client: new Map(), certificate_provider: new Map(), endpoint: new Map() };
  const register = (kind: string, items: Json | undefined, base: string, useIndex: boolean) => {
    if (!Array.isArray(items)) return;
    items.forEach((it, n) => {
      if (!isObj(it)) { add('error', 'item-type', `${base}[${n}]`, `${base} 里的每一项都应该是对象。`); return; }
      const own = list(it.tag).filter((t): t is string => typeof t === 'string' && t !== '');
      if ((!own.length && kind === 'http_client') || (kind === 'rule_set' && (!own.length || list(it.tag).includes(''))))
        add('error', 'missing-tag', `${base}[${n}]`, `${base}[${n}] 没有写 tag，核心会拒绝启动。`, { hint: '别处靠这个标签引用它，必须写。', link: KIND_LINK[kind] });
      for (const tag of own.length ? own : useIndex ? [String(n)] : []) {
        const at = own.length ? `${base}[${n}].tag` : `${base}[${n}]`;
        const first = tags[kind]!.get(tag);
        if (first && !own.length && kind === 'dns_server') continue;
        // 官方核心明确拒绝重复的入站、出站/端点、HTTP 客户端和证书提供者标签；另外两类只作提醒
        if (first) add(kind === 'dns_server' || kind === 'rule_set' ? 'warn' : 'error', 'duplicate-tag', at, `${KIND_LABEL[kind]}标签 "${tag}" 重复，前一处在第 ${lineOf(first) ?? '?'} 行。`, { hint: own.length ? '同一类标签应当唯一。出站和端点算作同一类。' : '没有写 tag 的项会用序号当标签。给每一项写上 tag 就不会撞名。', link: KIND_LINK[kind] });
        else tags[kind]!.set(tag, at);
      }
    });
  };
  const dns = isObj(root.dns) ? root.dns : {};
  const route = isObj(root.route) ? root.route : {};
  register('outbound', root.outbounds, 'outbounds', true);
  register('outbound', root.endpoints, 'endpoints', true);
  register('inbound', root.inbounds, 'inbounds', true);
  register('dns_server', dns.servers, 'dns.servers', true);
  register('rule_set', route.rule_set, 'route.rule_set', false);
  register('http_client', root.http_clients, 'http_clients', false);
  register('certificate_provider', root.certificate_providers, 'certificate_providers', true);
  // 端点同时有入站行为，规则的 inbound 条件也可以写端点标签
  list(root.endpoints).forEach((e, n) => {
    if (!isObj(e)) return;
    const tag = typeof e.tag === 'string' && e.tag !== '' ? e.tag : String(n);
    tags.endpoint!.set(tag, `endpoints[${n}]`);
    if (!tags.inbound!.has(tag)) tags.inbound!.set(tag, `endpoints[${n}]`);
  });
  for (const p of LISTS) {
    const v = get(root, p);
    if (v !== undefined && v !== null && !Array.isArray(v)) add('error', 'module-type', p, `${p} 应该是数组 [ ]，现在是${kindOf(v)}。`, { hint: '只有一项时也要放进方括号。', link: '/config/structure/' });
  }

  const minor = target.version === null ? null : Number(target.version.split('.')[1]);
  const v14 = minor !== null && minor >= 14;

  // 规则集自身的写法，依据 option/rule_set.go
  list(route.rule_set).forEach((s, n) => {
    if (!isObj(s)) return;
    const at = `route.rule_set[${n}]`;
    const type = typeof s.type === 'string' && s.type ? s.type : 'inline';
    const many = Array.isArray(s.tag) && s.tag.length > 1;
    if (many && minor !== null && !v14) add('error', 'too-new', `${at}.tag`, `规则集的 tag 写成多个，从 1.14.0 起才支持，${target.label}不能用。`, { link: '/config/rule-set/' });
    if (type === 'inline') {
      if (many) add('error', 'rule-set-tags', `${at}.tag`, '内联规则集只能有一个标签。', { link: '/config/rule-set/' });
      return;
    }
    if (type !== 'local' && type !== 'remote') return;
    const key = type === 'local' ? 'path' : 'url';
    const from = typeof s[key] === 'string' ? s[key] : '';
    if (many) for (const k of type === 'remote' && s.initial_path ? [key, 'initial_path'] : [key]) if (!String(s[k] ?? '').includes('{tag}')) add('error', 'rule-set-tags', `${at}.${k}`, `一次写了多个标签，${k} 里要用 {tag} 占位。`, { link: '/config/rule-set/' });
    if (isZero(s.format)) {
      // 核心按网址解析 path，“C:\\”会被当成协议名，取不到扩展名
      if (type === 'local' && /^[A-Za-z][A-Za-z0-9+.-]*:(?!\/)/.test(from)) add('error', 'missing-format', at, `${at} 用了反斜杠的 Windows 路径，又没有写 format，核心无法判断格式。`, { hint: '写明 format，或把路径改成 C:/ 这样的正斜杠。', link: '/config/rule-set/' });
      else if (!/\.(json|srs)$/.test(from.replace(/[?#].*$/, ''))) add('error', 'missing-format', at, `${at} 没有写 format，${key} 也不以 .json 或 .srs 结尾，核心无法判断格式。`, { hint: '源文件写 "source"，编译后的文件写 "binary"。', link: '/config/rule-set/' });
    } else if (s.format !== 'source' && s.format !== 'binary') add('error', 'bad-format', `${at}.format`, 'format 只能是 "source" 或 "binary"。', { link: '/config/rule-set/' });
  });

  // 3. 逐层走一遍：弃用字段、未知字段、标签引用
  const forms = memo((sp) => {
    // 逻辑规则里嵌套的 rules 与外层规则同样处理
    const p = sp.replace(/(\.rules)+$/, '.rules');
    return [p, p.replace(/\[[^\]]+\]/, '[*]'), p.replace(/\[[^\]]+\]/g, '')];
  });
  /** hit：命中旧写法；idle：旧字段是空值，不起作用；other：同名但不是旧写法 */
  const lifecycleFor = (schemaPath: string, key: string | null, value?: Json, holder?: Obj): { l: Lifecycle; state: 'hit' | 'idle' | 'other' } | undefined => {
    const e = BY_KEY.get(key)?.find(({ m }) => forms(schemaPath).includes(m.where));
    if (!e) {
      // 握手、内联 HTTP 客户端等位置也有拨号字段：官方清单里有 domain_resolver，就能读旧的 domain_strategy
      const f = key === 'domain_strategy' ? known(schemaPath) : null;
      if (!f?.includes('domain_resolver') || f.includes('domain_strategy')) return undefined;
      return { l: DIAL_STRATEGY, state: strategyInUse(value, holder, schemaPath) ? 'hit' : 'idle' };
    }
    const w = e.m.when;
    if (e.l === DIAL_STRATEGY) return { l: e.l, state: strategyInUse(value, holder, schemaPath) ? 'hit' : 'idle' };
    if (w === 'set') return { l: e.l, state: isZero(value) || (/strategy$/.test(key ?? '') && value === 'as_is') ? 'idle' : 'hit' };
    if (w === 'true') return { l: e.l, state: value === true ? 'hit' : isZero(value) ? 'idle' : 'other' };
    if (w === 'number') return { l: e.l, state: typeof value === 'number' ? 'hit' : 'other' };
    if (w === 'without-match-response') return { l: e.l, state: isZero(value) || !isZero(holder?.match_response) ? 'other' : 'hit' };
    return { l: e.l, state: 'hit' };
  };
  /** 官方清单只展开到有限层，更深的嵌套规则按最深一层核对 */
  const fold = memo((sp) => {
    let p = sp;
    while (/\.rules\.rules/.test(p) && spec?.paths[p] === undefined) p = p.replace('.rules.rules', '.rules');
    return p;
  });
  const reported = new Set<string>();
  const reportLifecycle = (l: Lifecycle, path: string) => {
    if (reported.has(`${l.id}|${path}`)) return true;
    reported.add(`${l.id}|${path}`);
    const link = `/migration/#${l.id}`;
    const hint = `改法：${l.replacement}。${l.detail}`;
    if (target.version === null) {
      if (!l.removed && l.deprecated === '1.15.0') return true;
      add(l.removed ? 'warn' : 'info', 'lifecycle', path, `${l.title}：${l.deprecated ? `${l.deprecated} 起弃用` : ''}${l.removed ? `${l.deprecated ? '，' : ''}${l.removed} 移除` : ''}。你的核心版本不确定，请先查版本再决定要不要改。`, { hint, link });
      return true;
    }
    const s = statusAt(l, target.version);
    if (s === 'removed') add('error', 'removed', path, `${l.title}已在 ${l.removed} 移除，${target.label}不能再用。`, { hint, link });
    else if (s === 'blocked') add('error', 'blocked', path, `${l.title}自 ${l.deprecated} 起弃用。按官方源码，${target.label}的命令行核心遇到它默认报错退出。`, { hint: `${hint}临时放行要设置环境变量 ${l.blocked!.env}=true。`, link });
    else if (s === 'deprecated') add('warn', 'deprecated', path, `${l.title}自 ${l.deprecated} 起弃用${l.planned ? `，官方计划在 ${l.planned} 移除` : ''}。`, { hint, link });
    return true;
  };

  const TYPED_SET = new Set(TYPED);
  const checkRef = (kind: string, v: Json, path: string) => {
    list(v).forEach((ref, n) => {
      if (typeof ref !== 'string' || ref === '' || tags[kind]!.has(ref)) return;
      const at = Array.isArray(v) ? `${path}[${n}]` : path;
      add('error', 'undefined-tag', at, `引用了不存在的${/^[A-Z]/.test(KIND_LABEL[kind]!) ? ' ' : ''}${KIND_LABEL[kind]}标签 "${ref}"。`, { hint: `核对大小写和空格，或先在对应模块里定义它。`, link: KIND_LINK[kind] });
    });
  };

  const checkRule = (v: Obj, path: string, schemaPath: string) => {
    const base = schemaPath.replace(/(\.rules)+$/, '.rules');
    if (!/^(route|dns)\.rules$|^route\.rule_set\[inline\]\.rules$/.test(base)) return;
    if (typeof v.type === 'string' && !['', 'default', 'logical'].includes(v.type)) add('error', 'rule-type', `${path}.type`, `规则类型只有 default 和 logical，没有 "${v.type}"。`, { link: '/config/route/' });
    const allowed = ACTIONS[base];
    if (!allowed || typeof v.action !== 'string' || v.action === '') return;
    if (!allowed.includes(v.action)) add(v14 ? 'error' : 'warn', 'rule-action', `${path}.action`, `${base === 'dns.rules' ? 'DNS 规则' : '路由规则'}没有 "${v.action}" 这个动作。`, { hint: `可用的动作：${allowed.join('、')}。`, link: base === 'dns.rules' ? '/config/dns/' : '/config/route/' });
    else if (target.version !== null && ACTION_SINCE[v.action] && cmp(target.version, ACTION_SINCE[v.action]!) < 0) add('error', 'too-new', `${path}.action`, `规则动作 ${v.action} 从 ${ACTION_SINCE[v.action]} 起才有，${target.label}不能用。`, { link: base === 'dns.rules' ? '/config/dns/' : '/config/route/' });
  };

  const walk = (v: Json, path: string, rawPath: string, depth: number): void => {
    if (depth > 40) return;
    if (Array.isArray(v)) { v.forEach((x, n) => walk(x, `${path}[${n}]`, rawPath, depth + 1)); return; }
    if (!isObj(v)) return;
    const schemaPath = fold(rawPath);
    let sp = schemaPath;
    if (TYPED_SET.has(schemaPath)) {
      const type = typeof v.type === 'string' ? v.type : DEFAULT_TYPE[schemaPath];
      if (type === undefined || type === '') {
        if (schemaPath === 'dns.servers' && 'address' in v) { /* 旧格式，下面按弃用条目报告 */ }
        else { add('error', 'missing-type', path, `${path} 没有写 type。`, { hint: 'type 决定这一项还能写哪些字段。', link: '/config/structure/' }); return; }
      } else {
        if (type.length > MAX_KEY) { add('error', 'long-key', `${path}.type`, 'type 的内容过长，不是有效的类型。'); return; }
        sp = `${schemaPath}[${type}]`;
        const gone = lifecycleFor(sp, null);
        if (gone && reportLifecycle(gone.l, path)) return;
        const types = spec?.types[schemaPath];
        if (types && !types.includes(type)) {
          const other = Object.entries(index.versions).find(([id, x]) => id !== target.schema && x.types[schemaPath]?.includes(type));
          add('warn', 'unknown-type', `${path}.type`, other ? `类型 "${type}" 只在 ${other[0]}${other[1].channel === 'prerelease' ? '（预发布）' : ''} 的官方清单里。` : `官方清单里没有类型 "${type}"，需人工复核。`, { hint: '检查拼写；如果来自第三方改版核心，官方核心不认识它。' });
          return;
        }
      }
    }
    checkRule(v, path, schemaPath);
    const fields = known(sp);
    for (const [key, child] of Object.entries(v)) {
      if (!path && !TOP.includes(key)) continue;
      if (key.length > MAX_KEY) { add('error', 'long-key', path, `${path || '最外层'} 里有一个 ${key.length} 个字符的键名，不是 sing-box 的字段。`); continue; }
      const childPath = path ? `${path}.${key}` : key;
      const childSchema = sp ? `${sp}.${key}` : key;
      const old = lifecycleFor(sp, key, child, v);
      if (old && old.state !== 'hit' && (target.version === null || statusAt(old.l, target.version) !== 'ok')) {
        if (old.state === 'idle') {
          if (old.l.id !== 'tls-fragment') add('info', 'idle-field', childPath, `${key} 是旧字段，按现在的写法不起作用，可以删掉。`, { link: `/migration/#${old.l.id}` });
          continue;
        }
      }
      const l = old?.state === 'hit' ? old.l : undefined;
      if (l && target.version !== null && statusAt(l, target.version) !== 'ok') { reportLifecycle(l, childPath); if (l.removed) continue; }
      else if (l && target.version === null) reportLifecycle(l, childPath);
      else if (fields && !fields.includes(key) && !old) {
        const hidden = HIDDEN.find((h) => h.re.test(childSchema));
        if (hidden) { add('warn', 'hidden-field', childPath, hidden.dead ? `${key} 是旧字段，核心还能读，但源码注明功能已移除，写了也不起作用。` : `${key} 已弃用，官方清单不再列出，核心目前还能读。`, { hint: '建议删掉。' }); continue; }
        const other = Object.entries(index.versions).find(([id, x]) => id !== target.schema && (index.lists[x.paths[sp] ?? -1] ?? []).includes(key));
        const near = closest(key, fields);
        add('warn', 'unknown-field', childPath, other ? `字段 ${key} 只在 ${other[0]}${other[1].channel === 'prerelease' ? '（预发布）' : ''} 的官方清单里。` : `官方 ${target.schema} 字段清单里没有 ${childPath}，需人工复核。`, { hint: near ? `是不是想写 ${near}？` : '可能是拼写错误、放错位置，或来自别的版本。官方核心遇到不认识的字段会拒绝启动。' });
        continue; // 不认识的字段，里面的内容无从核对
      }
      const kind = spec?.refs[childSchema] ?? EXTRA_REFS[childSchema] ?? fallbackRef(childSchema);
      // 对象写法（例如 domain_resolver: { server }）由下一层的 server 字段检查
      if (kind && !isObj(child)) checkRef(kind, child, childPath);
      // ssm-api 的 servers 是“路径: 入站标签”
      if (childSchema === 'services[ssm-api].servers' && isObj(child)) for (const [k, ref] of Object.entries(child)) checkRef('inbound', ref, `${childPath}.${k}`);
      walk(child, childPath, childSchema, depth + 1);
    }
  };
  walk(root, '', '', 0);

  // 4. 跨模块提醒
  const remote = list(route.rule_set).findIndex((r) => isObj(r) && r.type === 'remote' && r.http_client === undefined && r.download_detour === undefined);
  if (v14 && remote >= 0 && !list(root.http_clients).length && !route.default_http_client)
    add(minor! >= 15 ? 'error' : 'warn', 'implicit-http-client', `route.rule_set[${remote}]`, `远程规则集没有指定 HTTP 客户端。隐式默认客户端自 1.14.0 起弃用，计划在 1.16.0 移除。${minor! >= 15 ? '按官方源码，1.15 的命令行核心遇到它默认报错退出。' : ''}`, { hint: '在顶层加 http_clients，并用 route.default_http_client 指定它的标签。', link: '/migration/#implicit-http-client' });

  // 域名解析器，依据 common/dialer/dialer.go 与 dns/transport_dialer.go
  if (minor === null || minor >= 12) {
    const servers = list(dns.servers).filter(isObj);
    list(dns.servers).forEach((s, n) => {
      if (isObj(s) && REMOTE_DNS.includes(String(s.type)) && isDomain(s.server) && !hasResolver(s) && isZero(s.detour))
        add(minor !== null ? 'error' : 'warn', 'dns-resolver', `dns.servers[${n}].server`, '这个 DNS 服务器的地址是域名，却没有写 domain_resolver，核心不知道先由谁来解析它。', { hint: '加上 domain_resolver，填另一个用 IP 地址或 type 为 local 的 DNS 服务器标签。', link: '/config/dns/' });
    });
    if (servers.length > 1 && isZero(isObj(route.default_domain_resolver) ? route.default_domain_resolver.server : route.default_domain_resolver)) {
      // 1.12 不检查直连出站，1.13 起检查
      const direct = minor === null || minor >= 13;
      const why = direct && minor !== null ? '按官方源码，这个版本的命令行核心遇到这种情况默认报错退出。' : '';
      const fix = { hint: '在 route 里设置 default_domain_resolver，或给这个出站写 domain_resolver。', link: '/migration/#missing-resolver' };
      const level: Level = direct && minor !== null ? 'error' : 'warn';
      const outs = list(root.outbounds), ends = list(root.endpoints);
      const o = outs.findIndex((x) => isObj(x) && !hasResolver(x) && isZero(x.detour) && (x.type === 'direct' ? direct : isDomain(x.server)));
      const e = ends.findIndex((x) => isObj(x) && !hasResolver(x) && (x.type === 'wireguard' ? wgRemoteIsDomain(x) : isZero(x.detour) && (isDomain(x.server) || list(x.servers).some((q) => isObj(q) && isDomain(q.server)))));
      if (o >= 0) add(level, 'missing-resolver', `outbounds[${o}]`, `有 ${servers.length} 个 DNS 服务器，但没有说明这个出站用哪一个解析域名。${(outs[o] as Obj).type === 'direct' ? '直连出站要解析请求的目标，也需要它。' : ''}${why}`, fix);
      else if (e >= 0) add(level, 'missing-resolver', `endpoints[${e}]`, `有 ${servers.length} 个 DNS 服务器，但没有说明这个端点用哪一个解析服务器域名。${why}`, fix);
      else if (direct && !outs.length && !ends.length) add(list(root.inbounds).length ? level : 'warn', 'missing-resolver', 'dns.servers', `有 ${servers.length} 个 DNS 服务器，但没有写 route.default_domain_resolver。没写出站时核心会自动建一个直连出站，它也需要域名解析器。${list(root.inbounds).length ? why : ''}`, fix);
      else {
        // HTTP 客户端只看真正会用到的：默认的那个，以及远程规则集引用或内联的
        const clients = list(root.http_clients).filter(isObj);
        const byTag = (t: Json | undefined) => clients.find((h) => h.tag === t);
        const remotes = list(route.rule_set).filter(isObj).filter((s) => s.type === 'remote');
        const used = remotes.map((s) => (isObj(s.http_client) ? s.http_client : isZero(s.http_client) ? (isZero(route.default_http_client) ? clients[0] : byTag(route.default_http_client)) : byTag(s.http_client)));
        const ntp = isObj(root.ntp) ? root.ntp : {};
        if (v14 && used.some((h) => h && !hasResolver(h) && isZero(h.detour))) add(level, 'missing-resolver', 'http_clients', `有 ${servers.length} 个 DNS 服务器，但没有说明下载规则集的 HTTP 客户端用哪一个解析域名。${why}`, fix);
        else if (ntp.enabled === true && isDomain(ntp.server) && !hasResolver(ntp) && isZero(ntp.detour)) add(level, 'missing-resolver', 'ntp.server', `有 ${servers.length} 个 DNS 服务器，但没有说明 NTP 用哪一个解析服务器域名。${why}`, fix);
      }
    }
  }
  if (Array.isArray(root.outbounds) && Array.isArray(root.inbounds) && root.inbounds.length === 0) add('info', 'no-inbound', 'inbounds', '没有入站，应用的请求没有地方进入核心。', { link: '/config/inbounds/' });

  // 5. 安全提醒
  const wide = (h: Json | undefined) => typeof h === 'string' && /^(0\.0\.0\.0|::|\[::\]|)$/.test(h);
  list(root.inbounds).forEach((x, n) => {
    if (isObj(x) && ['mixed', 'http', 'socks'].includes(String(x.type)) && x.listen !== undefined && wide(x.listen) && !list(x.users).length)
      add('warn', 'open-listen', `inbounds[${n}].listen`, '这个入站对所有网卡开放，又没有设置用户。同一网络里的其他设备都能使用它。', { hint: '只给本机用时写 127.0.0.1。', link: '/config/inbounds/' });
  });
  const api = isObj(root.experimental) && isObj(root.experimental.clash_api) ? root.experimental.clash_api : null;
  if (api && typeof api.external_controller === 'string' && api.external_controller && !/^(127\.|localhost|\[::1\])/.test(api.external_controller) && !api.secret)
    add('warn', 'open-controller', 'experimental.clash_api.external_controller', '控制接口没有限制在本机，也没有设置 secret。', { hint: '改成 127.0.0.1:端口，并设置 secret。', link: '/config/experimental/' });
  const insecure = [...scan.lines.keys()].filter((p) => /\.tls\.insecure$/.test(p));
  for (const p of insecure) if (get(root, p) === true) add('warn', 'tls-insecure', p, '关闭了 TLS 证书校验，无法确认对方身份。', { hint: '排错以外不要这样用，向服务商索取正确的证书信息。' });

  const order: Record<Level, number> = { error: 0, warn: 1, info: 2 };
  findings.sort((a, b) => order[a.level] - order[b.level] || (a.line ?? 0) - (b.line ?? 0));
  return {
    ok: !findings.some((f) => f.level === 'error'),
    stage: 'structure',
    findings,
    summary: TOP.filter((k) => k !== '$schema' && k in root).map((key) => ({ key, count: Array.isArray(root[key]) ? (root[key] as Json[]).length : null })),
    fieldChecked: spec !== null,
  };
}

const BY_KEY = new Map<string | null, { l: Lifecycle; m: Lifecycle['match'][number] }[]>();
for (const l of LIFECYCLE) for (const m of l.match) BY_KEY.set(m.key, [...(BY_KEY.get(m.key) ?? []), { l, m }]);

const DIAL_STRATEGY = LIFECYCLE.find((l) => l.id === 'dial-domain-strategy')!;
const REMOTE_DNS = ['udp', 'tcp', 'tls', 'https', 'quic', 'h3'];
/** 服务器地址是不是域名；openconnect 等可以写网址，先取出主机名 */
const isDomain = (v: Json | undefined): boolean => {
  if (typeof v !== 'string') return false;
  const host = /^\w+:\/\/([^/:?#]+)/.exec(v)?.[1] ?? v;
  return /[a-z]/i.test(host) && !host.includes(':');
};
/** WireGuard 只要有一个对端没写 IP 地址，就按域名处理；没写 address 也算，与 protocol/wireguard/endpoint.go 相同 */
const wgRemoteIsDomain = (o: Obj): boolean => list(o.peers).some((q) => isObj(q) && (isZero(q.address) || isDomain(q.address)));
const hasResolver = (o: Obj): boolean => !isZero(isObj(o.domain_resolver) ? o.domain_resolver.server : o.domain_resolver);
/** 旧的 domain_strategy 是否真的会被核心用到，条件与 common/dialer/dialer.go 相同 */
function strategyInUse(v: Json | undefined, o: Obj | undefined, schemaPath: string): boolean {
  if (isZero(v) || v === 'as_is' || !o) return false;
  if (isObj(o.domain_resolver) && !isZero(o.domain_resolver.strategy)) return false;
  if (!isZero(o.detour) && !hasResolver(o) && o.type !== 'wireguard') return false;
  return o.type === 'direct' || (o.type === 'wireguard' && wgRemoteIsDomain(o)) || /http_client/.test(schemaPath) || isDomain(o.server) || [...list(o.peers), ...list(o.servers)].some((q) => isObj(q) && isDomain(q.address ?? q.server));
}

function memo<T>(fn: (k: string) => T): (k: string) => T {
  const seen = new Map<string, T>();
  return (k) => { let v = seen.get(k); if (v === undefined) { v = fn(k); seen.set(k, v); } return v; };
}

/** 没有官方清单的版本，仍按长期稳定的几个位置检查标签引用 */
function fallbackRef(raw: string): string | undefined {
  const p = raw.replace(/(\.rules)+\./, '.rules.');
  if (p === 'route.final' || p === 'route.rules.outbound') return 'outbound';
  if (/^outbounds\[(selector|urltest)\]\.(outbounds|default)$/.test(p) || /^(outbounds|dns\.servers)(\[[^\]]+\])?\.detour$/.test(p)) return 'outbound';
  if (p === 'dns.final' || p === 'dns.rules.server' || p === 'route.rules.server' || p === 'dns.servers.address_resolver' || /domain_resolver(\.server)?$/.test(p)) return 'dns_server';
  if (p === 'route.rules.rule_set' || p === 'dns.rules.rule_set') return 'rule_set';
  if (p === 'route.rules.inbound' || p === 'dns.rules.inbound') return 'inbound';
  return undefined;
}

function get(root: Json, path: string): Json | undefined {
  let cur: Json | undefined = root;
  for (const part of path.match(/[^.[\]]+/g) ?? []) {
    if (cur === null || typeof cur !== 'object') return undefined;
    cur = Array.isArray(cur) ? cur[Number(part)] : cur[part];
  }
  return cur;
}

/** 编辑距离不超过 2 的最近字段名 */
export function closest(word: string, options: string[]): string | null {
  let best: string | null = null;
  let score = 3;
  for (const o of options) {
    if (Math.abs(o.length - word.length) >= score) continue;
    let prev = Array.from({ length: o.length + 1 }, (_, i) => i);
    for (let i = 1; i <= word.length; i++) {
      const cur = [i];
      for (let j = 1; j <= o.length; j++) cur[j] = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + (word[i - 1] === o[j - 1] ? 0 : 1));
      prev = cur;
    }
    if (prev[o.length]! < score) { score = prev[o.length]!; best = o; }
  }
  return best;
}
