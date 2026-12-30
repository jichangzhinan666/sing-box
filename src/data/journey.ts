/** 一次网络请求的旅程：首页概念图、配置实验室和学习路径共用的短内容。只作教学示意，不代表固定顺序。 */
export interface JourneyNode { key: string; name: string; en: string; role: string; myth: string; link: [path: string, text: string]; module?: string; side?: true }
export const JOURNEY: JourneyNode[] = [
  { key: 'app', name: '设备与应用', en: 'app', role: '浏览器、聊天软件等程序发出请求。有的程序会读取系统代理设置，有的不会。', myth: '装了 sing-box，应用就会自动经过它。实际要靠代理设置或 TUN，把请求交过去。', link: ['/windows/tun/', '系统代理和 TUN 怎么交接流量'] },
  { key: 'inbound', name: '入站', en: 'inbound', module: 'inbounds', role: '请求进入 sing-box 的门。可以是本机上的一个端口，也可以是 TUN 虚拟网卡。', myth: '入站决定请求去哪里。它只负责接收，去向由路由决定。', link: ['/config/inbounds/', '入站有哪些类型'] },
  { key: 'route', name: '路由', en: 'route', module: 'route', role: '规则从上往下匹配，条件可以是域名、IP、协议或入站。都没匹配上，就走 final 指定的出站。', myth: '路由会自动挑最快的线路。测延迟和切换是 urltest 分组的工作，路由只按规则选。', link: ['/config/route/', '规则怎样匹配'] },
  { key: 'dns', name: 'DNS', en: 'dns', module: 'dns', side: true, role: '把域名换成 IP。sing-box 可以让不同域名使用不同的解析服务器，需要时才查询。', myth: '写了 DNS 规则，连接就会走对应的线路。DNS 只管谁来解析，走哪条线仍由路由决定。', link: ['/config/dns/', 'DNS 和路由各管什么'] },
  { key: 'outbound', name: '出站', en: 'outbound', module: 'outbounds', role: '按路由的结果把请求送出去：直接连接、经过代理服务器，或交给一个分组。', myth: '配置里写了代理出站，就代表线路可用。服务器能不能连上，要实际连接才知道。', link: ['/config/outbounds/', '出站怎样被引用'] },
  { key: 'target', name: '目标服务', en: 'target', role: '最终收到请求的网站或服务。它看到的来源地址，取决于请求走了哪个出站。', myth: '换了出口就匿名了。登录的账号、Cookie 和浏览器特征仍然可以认出你。', link: ['/guide/compare/', '代理、VPN 能做和不能做的事'] },
];

/** 配置实验室右栏：每个字段的常见误区和官方出处 */
const DOC = 'https://sing-box.sagernet.org/zh-Hans/docs/configuration/';
export const LAB_NOTES: Record<string, { myth: string; doc: string; stable?: string; pre?: string }> = {
  log: { myth: '日志级别开得越细越好。debug 记得更多，排完错要调回 info。info 也会记下访问的域名和地址，哪种级别的日志分享前都要脱敏。', doc: `${DOC}log/` },
  dns: { myth: '多写几个服务器就会自动分工。没有规则时，查询都交给 final；没写 final，就用列表里的第一个。', doc: `${DOC}dns/`, stable: '1.14 移除了旧的 DNS 服务器写法，每个服务器都要写 type。' },
  inbounds: { myth: 'listen 写成 0.0.0.0 更方便。那样同一网络里的其他设备也能连进来，自己用就写 127.0.0.1。', doc: `${DOC}inbound/`, stable: '1.13 起不能再在入站里写 sniff，改用路由规则动作。', pre: '1.15 预发布版弃用了 TUN 的 stack 字段。' },
  outbounds: { myth: '标签只是备注。路由、分组和 DNS 都靠标签找到出站，改名时引用它的地方要一起改。', doc: `${DOC}outbound/`, stable: '1.13 移除了 WireGuard 出站，改用端点。' },
  route: { myth: '规则写了就会生效。规则从上往下匹配，遇到 route、reject 这类最终动作就停，后面的轮不到。sniff、resolve、route-options 处理完会继续往下匹配。', doc: `${DOC}route/`, stable: '远程规则集的 download_detour 已弃用，改用 http_client。', pre: '1.15 预发布版弃用了 TLS 分片的布尔写法。' },
};

/** 四层检查：前一层通过，不代表后一层也通过 */
export const CHECK_LEVELS = [
  { name: 'JSON 语法', what: '括号、逗号、引号有没有写错。', how: '本站检查器' },
  { name: '字段与版本', what: '字段名、类型和标签引用是否符合指定版本。', how: '本站检查器' },
  { name: '核心检查', what: '官方核心能不能读懂并接受这份配置。', how: 'sing-box check' },
  { name: '网络连接', what: '服务器、账号、权限和网络环境是否都正常。', how: '只能实际运行' },
];

/** 六步新手路线 */
export const STEPS: { h: string; p: string; link: [path: string, text: string] }[] = [
  { h: '认识软件', p: '分清核心、客户端、配置和服务商。软件不带服务器，这是最常见的误会。', link: ['/guide/start/', 'sing-box 是什么'] },
  { h: '选择设备', p: '看清系统版本和处理器架构，再决定用图形客户端还是命令行核心。', link: ['/clients/', '客户端怎么选'] },
  { h: '获取与安装', p: '只从官方发布页或官方列出的商店获取，核对版本和校验值后再装。', link: ['/download/', '下载中心'] },
  { h: '理解配置', p: '配置可以存在本地，也可以来自一个网址。只用你有权使用的配置，真实的订阅网址和密码不要填进任何网站，包括本站。', link: ['/subscription/', '订阅与本地配置的区别'] },
  { h: '检查再启动', p: '先查语法和版本，再看日志和系统权限。检查通过，也不代表一定能连上。', link: ['/tools/config-check/', '本地配置检查器'] },
  { h: '解决问题', p: '按现象判断卡在哪一步：读配置、启动、解析还是连接。一次只改一处。', link: ['/troubleshooting/', '故障排查'] },
];

/** 三条学习路径，首页和 /guide/ 共用 */
export const PATHS = [
  { id: 'basic', h: '入门', q: '软件装好了，为什么还不能用？', core: '要分清四样东西：核心负责处理请求，客户端提供界面，配置写明规则，服务商提供服务器。缺了后两样，软件装好也无事可做。', l: ['/guide/start/', '/download/', '/clients/', '/guide/compare/', '/guide/stable-or-beta/'] },
  { id: 'config', h: '配置', q: '一份 JSON 从哪里开始读？', core: '先看三处：inbounds 写请求从哪进，outbounds 写能从哪出，route.final 写没匹配上规则时走哪条。route.final 和规则都靠标签找到出站，出站标签对不上，核心会拒绝启动。规则里的入站标签写错不会报错，只是那条规则匹配不上，要自己核对。', l: ['/config/structure/', '/config/inbounds/', '/config/outbounds/', '/config/route/', '/config/dns/', '/migration/'] },
  { id: 'fix', h: '排错', q: '连不上时先查什么？', core: '先看日志里的第一条错误，后面的往往是连带出来的。再判断卡在哪一步：配置读不进、启动不了、域名解析失败，还是连不出去。改之前留一份能用的备份。', l: ['/troubleshooting/', '/troubleshooting/invalid-config/', '/troubleshooting/start-failed/', '/troubleshooting/network/', '/troubleshooting/dns/'] },
];
