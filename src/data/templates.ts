/** 原创教学示例。JSON 正文在 src/data/templates/<slug>.json，由 check-templates 校验。 */
export type TestStatus = 'pending' | 'syntax-only' | 'core-checked' | 'hands-on';
export interface Template {
  id: string;
  slug: string;
  title: string;
  purpose: string;
  level: '入门' | '进阶';
  targetCoreVersion: string;
  supportedRange: string;
  platforms: string[];
  requiredFields: string[];
  dependencies: string[];
  expectedResult: string;
  securityNotes: string;
  sourceUrls: string[];
  sourceVersion: string;
  checkedAt: string;
  testStatus: TestStatus;
  /** 核心校验或实机记录的位置；没有就是 null */
  testLogRef: string | null;
  draft: boolean;
  /** 需要读者替换的占位内容 */
  placeholders: string[];
}

const DOC = 'https://sing-box.sagernet.org/zh-Hans/docs/configuration/';
const base = { targetCoreVersion: '1.14.12', sourceVersion: '1.14.12', checkedAt: '2026-12-29', testStatus: 'core-checked', testLogRef: 'src/data/core-check.json', draft: false } as const;
const ALL = ['windows', 'macos', 'linux', 'android', 'ios'];
const DESKTOP = ['windows', 'macos', 'linux'];

export const TEMPLATES: Template[] = [
  {
    ...base, id: 'tpl-skeleton', slug: 'skeleton', title: '最小骨架', level: '入门', supportedRange: '1.12 – 1.14', platforms: ALL,
    purpose: '看清一份配置最少有哪几块：日志、入站、出站、路由。没有入站，所以不会接收任何请求。',
    requiredFields: ['outbounds[].type', 'outbounds[].tag'], dependencies: ['route.final 必须指向已有的出站标签'],
    expectedResult: '结构检查没有错误，只提示“没有入站”。', securityNotes: '不监听端口，不改动系统网络。',
    sourceUrls: [DOC, `${DOC}outbound/direct/`], placeholders: [],
  },
  {
    ...base, id: 'tpl-lab-starter', slug: 'lab-starter', title: '五个模块各写一项', level: '入门', supportedRange: '1.12 – 1.14', platforms: DESKTOP,
    purpose: '配置实验室用的示例：日志、DNS、入站、出站、路由各有一项，结构完整，适合对照着认字段。',
    requiredFields: ['dns.servers[].type', 'inbounds[mixed].listen_port', 'route.final'], dependencies: ['route.final 必须指向已有的出站标签', '2080 端口没有被其他程序占用'],
    expectedResult: '核心启动后，把某个应用的代理设为 127.0.0.1:2080，它的请求会经过 sing-box 再直连出去，域名由系统的 DNS 解析。', securityNotes: '只监听 127.0.0.1，没有代理服务器，也不改动系统网络。',
    sourceUrls: [DOC, `${DOC}dns/server/local/`, `${DOC}inbound/mixed/`], placeholders: [],
  },
  {
    ...base, id: 'tpl-local-mixed', slug: 'local-mixed', title: '本机混合入站 + 直连', level: '入门', supportedRange: '1.12 – 1.14', platforms: DESKTOP,
    purpose: '在本机开一个同时接受 HTTP 与 SOCKS 的端口，收到的请求全部直连。适合练习“入站 → 路由 → 出站”这条线。',
    requiredFields: ['inbounds[mixed].listen', 'inbounds[mixed].listen_port'], dependencies: ['2080 端口没有被其他程序占用'],
    expectedResult: '核心启动后，把某个应用的代理设为 127.0.0.1:2080，它的请求会经过 sing-box 再直连出去。', securityNotes: '只监听 127.0.0.1。改成 0.0.0.0 会让同一网络里的其他设备也能使用。',
    sourceUrls: [`${DOC}inbound/mixed/`, `${DOC}outbound/direct/`], placeholders: [],
  },
  {
    ...base, id: 'tpl-split-dns', slug: 'split-dns', title: '两个 DNS 服务器分工', level: '进阶', supportedRange: '1.12 – 1.14', platforms: DESKTOP,
    purpose: '示范 1.12 起的新 DNS 服务器格式：指定域名交给局域网 DNS，其余走加密 DNS，并说明用谁来解析出站的域名。',
    requiredFields: ['dns.servers[].type', 'dns.servers[].tag', 'dns.rules[].server'], dependencies: ['dns.final 与 route.default_domain_resolver 都要指向已有的 DNS 标签', '有多个 DNS 服务器时要写 default_domain_resolver，直连出站也用得到', 'resolve 动作让直连请求的域名也按 DNS 规则分工；去掉它，这些域名会交给 default_domain_resolver'],
    expectedResult: 'home.example.org 下的域名查询 192.0.2.53，其余查询 dns.example.com。', securityNotes: '两个服务器都是文档保留地址，不能真的解析，使用前要换成自己的。',
    sourceUrls: [`${DOC}dns/`, `${DOC}dns/server/https/`, `${DOC}dns/rule/`], placeholders: ['192.0.2.53', 'dns.example.com', 'home.example.org'],
  },
  {
    ...base, id: 'tpl-route-inline', slug: 'route-inline-rules', title: '嗅探、内联规则集与拒绝动作', level: '进阶', supportedRange: '1.12 – 1.14', platforms: DESKTOP,
    purpose: '演示规则顺序：先嗅探域名，再按规则集拒绝一组域名，私有地址直连，剩下的走默认出站。',
    requiredFields: ['route.rules[].action', 'route.rule_set[].tag', 'route.final'], dependencies: ['嗅探规则要放在域名规则前面', '规则里引用的规则集标签必须存在'],
    expectedResult: '访问 ads.example.com、tracker.example.org 及其子域名被拒绝，其他请求走 direct。', securityNotes: '规则集内联在文件里，不下载外部文件。',
    sourceUrls: [`${DOC}route/rule/`, `${DOC}route/rule_action/`, `${DOC}rule-set/`], placeholders: ['ads.example.com', 'tracker.example.org'],
  },
  {
    ...base, id: 'tpl-remote-rule-set', slug: 'remote-rule-set', title: '远程规则集与 HTTP 客户端', level: '进阶', supportedRange: '1.14 起', platforms: DESKTOP,
    purpose: '1.14 起用 http_clients 指定下载规则集走哪条路，代替旧的 download_detour，并开启缓存。',
    requiredFields: ['http_clients[].tag', 'route.rule_set[].url', 'route.default_http_client'], dependencies: ['需要 1.14.0 或更高版本', '远程规则集的缓存依赖 experimental.cache_file.enabled'],
    expectedResult: '核心启动时下载规则集，之后按 update_interval 更新。示例地址不存在，直接运行会下载失败。', securityNotes: '规则集决定你的流量去向，只用信得过的来源。',
    sourceUrls: [`${DOC}rule-set/`, `${DOC}shared/http-client/`, `${DOC}experimental/cache-file/`], placeholders: ['https://example.com/rules/sample.srs'],
  },
  {
    ...base, id: 'tpl-tun-basic', slug: 'tun-basic', title: 'TUN 接入的基本字段', level: '进阶', supportedRange: '1.12 – 1.14', platforms: DESKTOP,
    purpose: '看懂 TUN 入站：虚拟网卡地址、自动路由、严格路由，以及防止流量绕回自身的设置。出站仍是直连，只用于学习。',
    requiredFields: ['inbounds[tun].address', 'inbounds[tun].auto_route', 'route.auto_detect_interface'], dependencies: ['启用 auto_route 时要设置 route.auto_detect_interface 或指定网卡', '需要管理员权限，或由官方图形客户端的服务运行', 'hijack-dns 规则接管系统发出的 DNS 查询。1.14 会自动处理发往虚拟网卡的查询，1.12 和 1.13 要靠这条规则'],
    expectedResult: '核心创建一块虚拟网卡并接管默认路由，停止后恢复。', securityNotes: '会改动整机网络。先关闭其他 VPN 和代理软件，确认自己知道怎样停止它，再在可恢复的环境里尝试。',
    sourceUrls: [`${DOC}inbound/tun/`, `${DOC}route/`, `${DOC}route/rule_action/`], placeholders: [],
  },
  {
    ...base, id: 'tpl-selector', slug: 'selector', title: '选择器与自动测试分组', level: '进阶', supportedRange: '1.12 – 1.14', platforms: ALL,
    purpose: '说明 selector 与 urltest 怎样用标签引用其他出站。两个 SOCKS 出站是无效占位，不能连接。',
    requiredFields: ['outbounds[selector].outbounds', 'outbounds[urltest].outbounds'], dependencies: ['分组里的每个标签都要有对应的出站', 'selector 需要 Clash API 才能在运行时切换'],
    expectedResult: '结构检查通过。因为占位地址无效，连接会失败。', securityNotes: '不要把真实的服务器地址和密码贴到公开的地方。',
    sourceUrls: [`${DOC}outbound/selector/`, `${DOC}outbound/urltest/`], placeholders: ['a.example.com', 'b.example.com'],
  },
  {
    ...base, id: 'tpl-local-controller', slug: 'local-controller', title: '本机控制接口与缓存', level: '进阶', supportedRange: '1.12 – 1.14', platforms: DESKTOP,
    purpose: '开启只供本机使用的 Clash API，设置密钥，并打开缓存文件。以后加了 selector，选择结果会存在里面。',
    requiredFields: ['experimental.clash_api.external_controller', 'experimental.clash_api.secret', 'experimental.cache_file.enabled'], dependencies: ['9090 端口没有被占用'],
    expectedResult: '本机工具带上密钥后可以读取状态，局域网里的其他设备连不上。', securityNotes: '控制接口能切换出站、查看连接。始终绑定 127.0.0.1 并设置自己的密钥，不要映射到公网。',
    sourceUrls: [`${DOC}experimental/clash-api/`, `${DOC}experimental/cache-file/`], placeholders: ['REPLACE_WITH_YOUR_SECRET'],
  },
];

export const STATUS_TEXT: Record<TestStatus, { label: string; detail: string }> = {
  pending: { label: '待检查', detail: '还没有做任何检查。' },
  'syntax-only': { label: '只查过结构', detail: 'JSON 能解析，并对照官方 1.14.12 字段定义核对过。没有用核心运行。' },
  'core-checked': { label: '核心已校验', detail: '用官方核心 1.14.12 执行过 sing-box check，没有报错。没有启动核心，也没有验证连接。' },
  'hands-on': { label: '实机操作过', detail: '在注明的系统和版本上运行过。' },
};
