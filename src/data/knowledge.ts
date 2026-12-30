/** 首页、配置中心、故障、FAQ、术语共用的短内容 */

export interface ModuleCard { key: string; name: string; path: string; what: string; links: string }
export const MODULES: ModuleCard[] = [
  { key: 'inbounds', name: '入站', path: '/config/inbounds/', what: '请求从哪里进来。可以是本机端口，也可以是接管整机流量的 TUN。', links: '规则可以按入站标签筛选请求。' },
  { key: 'route', name: '路由', path: '/config/route/', what: '规则从上往下匹配，决定每个请求交给谁。都没匹配上，走 final。', links: '引用出站、规则集、入站和 DNS 的标签。' },
  { key: 'outbounds', name: '出站', path: '/config/outbounds/', what: '请求从哪里出去：直接连接、经过代理，或者一个分组。', links: '标签被路由、分组、DNS 引用。' },
  { key: 'dns', name: 'DNS', path: '/config/dns/', what: '域名由哪个服务器解析，不同域名可以分给不同服务器。', links: '被路由的默认解析器和出站的 domain_resolver 引用。' },
  { key: 'rule_set', name: '规则集', path: '/config/rule-set/', what: '把一批域名或 IP 条件收进一个有标签的集合，规则里直接引用。写在 route 里面。', links: '路由规则和 DNS 规则都能引用。' },
  { key: 'log', name: '日志', path: '/config/log/', what: '记录启动和连接过程。排错先看它，分享前先脱敏。', links: '不引用其他模块。' },
  { key: 'endpoints', name: '端点', path: '/config/endpoints/', what: 'WireGuard、Tailscale 这类网络接口。既能当入口，也能当出口。', links: '与出站共用标签，规则可以直接指向它。' },
  { key: 'experimental', name: '实验性功能', path: '/config/experimental/', what: '缓存文件和本机控制接口。控制接口只应监听 127.0.0.1。', links: '缓存影响远程规则集和分组选择的保存。' },
  { key: 'advanced', name: '高级模块', path: '/config/advanced/', what: '服务、证书、HTTP 客户端、时间同步等。多数个人配置用不到。', links: 'HTTP 客户端会被远程规则集引用。' },
];

export interface Symptom { id: string; stage: string; title: string; sign: string; first: string; path: string }
export const SYMPTOMS: Symptom[] = [
  { id: 'json', stage: '配置', title: '提示 JSON 或字段错误', sign: '核心刚启动就退出，日志里有 decode config、unknown field 之类的字样。', first: '用检查器定位行号，再核对核心版本。', path: '/troubleshooting/invalid-config/' },
  { id: 'start', stage: '启动', title: '配置没报错，但启动失败', sign: '日志提到端口被占用、权限不足、找不到文件，或无法创建虚拟网卡。', first: '看日志里第一条 ERROR 或 FATAL，后面的常是连带报错。', path: '/troubleshooting/start-failed/' },
  { id: 'dns', stage: '解析', title: '日志里有 DNS 超时', sign: '用 IP 能通，用域名不通；或者日志反复出现 DNS 查询失败。', first: '先确认是哪个 DNS 服务器超时，再看它走哪个出站。', path: '/troubleshooting/dns/' },
  { id: 'network', stage: '连接', title: '已经启动，网页打不开', sign: '客户端显示运行中，但全部或部分网站无法访问。', first: '停掉 sing-box 看本机网络是否正常，再判断是入站、路由还是出站的问题。', path: '/troubleshooting/network/' },
  { id: 'upgrade', stage: '升级', title: '更新后旧配置不能用了', sign: '更新前正常，更新后提示字段不存在或已移除。', first: '查出旧字段的移除版本，按对照改。先备份原文件。', path: '/migration/' },
  { id: 'import', stage: '导入', title: '订阅能更新，却不能用', sign: '导入时报格式错误，或导入成功但连不上。', first: '确认拿到的是 sing-box JSON，还是 Clash 或节点链接。', path: '/subscription/format-compare/' },
];

export interface Faq { q: string; a: string; group: string; home?: boolean }
export const FAQ: Faq[] = [
  { group: '认识 sing-box', home: true, q: 'sing-box 到底是什么，有什么作用？', a: '它是一个开源的通用代理平台。核心读取一份 JSON 配置，按规则接收请求，再决定直连、转发还是拒绝。用它可以管理哪些流量走哪条路、域名由谁解析。它不带服务器，要连到别处，需要你有自己的服务器或服务。[入门](/guide/start/)里有完整说明。' },
  { group: '认识 sing-box', q: 'sing-box 和 singbox 是同一个东西吗？', a: '是。项目的正式写法是 sing-box，singbox 是常见的简写。GitHub 上认准 SagerNet 组织；App Store 的销售方是 Metamerism LLC，Google Play 的开发者是 Metamerism。最稳妥的办法是从官方文档页的链接进入商店，名字相近的第三方应用不是官方项目。' },
  { group: '认识 sing-box', home: true, q: 'sing-box 与 Clash、VPN 有什么区别？', a: 'sing-box 和 Clash 是不同的软件项目，配置格式不能直接互换。VPN 可以指一类协议、系统接口，或一项商业服务。sing-box 是工具，本身不提供服务器；手机上出现 VPN 图标，只说明系统把流量交给了它。[三者的对照](/guide/compare/)写得更细。' },
  { group: '认识 sing-box', home: true, q: '这里是 sing-box 官方网站吗？', a: '不是。本站是独立的中文技术指南，和官方项目没有隶属关系。官方文档在 [sing-box.sagernet.org](https://sing-box.sagernet.org/)。软件问题请到官方仓库反馈，本站的[下载页](/download/)只指向官方渠道。' },
  { group: '客户端', q: 'Windows 有官方图形客户端吗？', a: '有。从 1.14.0 起，官方提供 Windows 和 Linux 桌面客户端。更早的资料说 Windows 只有命令行，那是旧情况。安装前看[图形客户端指南](/windows/gui/)。' },
  { group: '客户端', home: true, q: 'Windows 应该下载桌面客户端还是命令行核心？', a: '日常使用选桌面客户端，它负责启动、权限和配置管理，而且已经自带核心，不用装两个。需要写脚本、想直接看检查结果，或者电脑是 32 位系统，再选命令行核心。文件名和架构见 [Windows 指南](/windows/)。' },
  { group: '客户端', home: true, q: 'Android 从哪些官方渠道下载？', a: '官方文档列出 Google Play、F-Droid 和 GitHub Releases。商店会自动更新，GitHub 可以自己选版本。Google Play 版按应用分流受权限限制，F-Droid 的更新可能晚几天。各渠道标注的最低系统版本也不同，见 [Android 指南](/platforms/android/)。' },
  { group: '客户端', home: true, q: 'iPhone 上为什么搜不到 sing-box？', a: '官方应用在 App Store 的名称是 sing-box MT，要求 iOS 15 以上，以及非中国大陆区的 Apple 账号。先核对这两项，再从官方文档页的链接进入商店。旧版 sing-box VT 的用户要重新安装。详见 [iPhone 与 iPad 指南](/platforms/ios/)。' },
  { group: '客户端', home: true, q: 'macOS 和 Linux 怎样判断处理器架构？', a: 'Mac 在苹果菜单里打开“关于本机”，写着 Apple 芯片就选 Apple 包，写着 Intel 就选 Intel 包，拿不准选 Universal。Linux 在终端运行 uname -m，x86_64 对应 amd64，aarch64 对应 arm64。步骤见 [macOS 指南](/platforms/macos/)和 [Linux 指南](/platforms/linux/)。' },
  { group: '配置', q: '配置通过检查，就一定能连上吗？', a: '不一定。本站的[检查器](/tools/config-check/)只看结构：JSON 是否合法、标签是否对得上、字段是否过时。服务器地址、密码、网络环境有问题，结构检查看不出来。' },
  { group: '配置', home: true, q: '配置文件里有敏感信息，怎样保护？', a: '服务器地址、密码、UUID、密钥和订阅网址都要当密码保管。不要贴到群里、网盘或在线转换网站。求助前先脱敏，[本地检查器](/tools/config-check/)可以生成脱敏副本，内容不会上传。怀疑泄露了，就找服务商重置凭据。' },
  { group: '配置', q: '网上找的旧配置为什么报错？', a: 'sing-box 每个大版本都会移除一些旧写法。例如 1.12.0 移除了 GeoIP 和 Geosite，1.14.0 移除了旧 DNS 服务器格式。先查核心版本，再到[版本迁移](/migration/)按字段对照。' },
  { group: '配置', q: 'TUN 和系统代理有什么区别？', a: '系统代理只影响愿意读取代理设置的程序。TUN 创建虚拟网卡，接管范围更大，也需要更高权限，更容易和其他 VPN 冲突。[TUN 说明](/config/tun/)讲了各平台的限制。' },
  { group: '订阅', home: true, q: '为什么手里的订阅，sing-box 读不了？', a: 'sing-box 核心读取的是自己的 JSON 结构。很多订阅给的是 Clash 的 YAML，或一串节点链接，格式不同就不能直接用。即使是 JSON，也可能按旧版本写成。先问服务商有没有 sing-box 格式、适用哪个版本，再对照[格式区别](/subscription/format-compare/)。' },
  { group: '订阅', q: '在线订阅转换网站能用吗？', a: '本站不推荐。把订阅链接交给转换网站，等于把账号凭据交给对方。优先找服务商要 sing-box 格式，或者改用服务商支持的客户端。' },
  { group: '订阅', q: '机场页上的“已核实 sing-box 适配”是什么意思？', a: '站长核实过这家的订阅是原生 sing-box JSON，导入 sing-box 客户端后能连接。测试时的核心版本没有记录，也不保证以后一直可用。购买前要问的问题列在[机场适配中心](/providers/)。' },
  { group: '版本与排错', home: true, q: '稳定版和预发布版有什么不同？', a: '稳定版面向日常使用，新手选它。预发布版（alpha、beta）用来试新功能，字段和行为随时会变，同一份配置可能要跟着改。想试之前先备份。[怎么选](/guide/stable-or-beta/)里写了检查和回退的办法，版本号见[版本记录](/updates/)。' },
  { group: '版本与排错', home: true, q: '安装后不能连接，先检查什么？', a: '先看客户端里有没有配置，软件本身不带服务器。再看核心版本和配置是否匹配，系统权限或 VPN 授权有没有同意，有没有别的代理软件占着网络。最后看日志里的第一条错误。每一步怎么查，见[连接问题清单](/troubleshooting/network/)。' },
  { group: '版本与排错', q: '求助时要贴配置吗？', a: '可以贴，但先去掉服务器地址、密码、UUID、密钥和订阅链接。[检查器](/tools/config-check/)能在本地生成脱敏副本，贴出去之前自己再看一遍。' },
];

export interface Term { term: string; alias?: string; text: string; path: string }
export const GLOSSARY: Term[] = [
  { term: '核心', alias: 'core', text: '真正处理网络请求的程序。图形客户端是它的外壳，负责界面、权限和启动。', path: '/clients/' },
  { term: '入站', alias: 'inbound', text: '请求进入 sing-box 的入口。常见的有本机端口（mixed）和虚拟网卡（tun）。', path: '/config/inbounds/' },
  { term: '出站', alias: 'outbound', text: '请求离开 sing-box 的出口，可以直连，也可以经过代理服务器。', path: '/config/outbounds/' },
  { term: '端点', alias: 'endpoint', text: '带有系统接口行为的网络连接，例如 WireGuard 和 Tailscale。同时具备入站和出站的作用。', path: '/config/endpoints/' },
  { term: '标签', alias: 'tag', text: '你给每一项起的名字，用来互相引用。区分大小写，同一类里不能重复。', path: '/config/structure/' },
  { term: '路由', alias: 'route', text: '决定请求去向的部分。由一组有顺序的规则和一个默认出口组成。', path: '/config/route/' },
  { term: '规则动作', alias: 'rule action', text: '规则匹配后要做的事，例如转给某个出站、拒绝、嗅探域名或接管 DNS。', path: '/config/route/' },
  { term: 'final', text: '所有规则都没匹配时使用的默认出站或默认 DNS 服务器。', path: '/config/route/' },
  { term: '分流', text: '让不同的请求走不同的出口。在 sing-box 里靠路由规则实现。', path: '/config/route/' },
  { term: '规则集', alias: 'rule-set', text: '一批匹配条件的集合，可以写在配置里、放在本地文件，或从网址下载。', path: '/config/rule-set/' },
  { term: '嗅探', alias: 'sniff', text: '从连接最初的数据里读出域名或协议，让域名规则能对只有 IP 的请求生效。', path: '/config/route/' },
  { term: 'DNS', text: '把域名换成 IP 地址的查询。sing-box 可以按域名指定不同的解析服务器。', path: '/config/dns/' },
  { term: 'FakeIP', text: '先给应用返回一个假地址，再在内部对应回真实域名。省去一次等待，但有些程序会不适应。', path: '/config/dns/' },
  { term: '域名解析器', alias: 'domain_resolver', text: '指定由哪个 DNS 服务器来解析出站要连接的域名。代理出站解析的是服务器地址，直连出站解析的是请求的目标。', path: '/config/dns/' },
  { term: 'TUN', text: '虚拟网卡。系统把流量交给它，sing-box 就能处理不支持代理设置的程序。', path: '/config/tun/' },
  { term: '系统代理', text: '操作系统里的代理设置。只有主动读取它的程序才会使用。', path: '/windows/tun/' },
  { term: 'mixed', text: '同一个端口同时接受 HTTP 与 SOCKS 代理请求的入站类型。', path: '/config/inbounds/' },
  { term: 'selector', text: '手动选择的出站分组，可以在运行时切换当前使用哪一条。', path: '/config/outbounds/' },
  { term: 'urltest', text: '定期访问一个网址来测延迟，自动选用较快出站的分组。', path: '/config/outbounds/' },
  { term: 'Clash API', text: '兼容 Clash 控制面板的本机接口。能切换出站和查看连接，不要对外开放。', path: '/config/experimental/' },
  { term: '远程配置', alias: 'remote profile', text: '图形客户端里从网址下载并定期更新的配置。内容必须是 sing-box 能读的 JSON。', path: '/subscription/' },
  { term: '订阅', text: '服务商给用户的更新地址。不同客户端需要不同格式，能打开链接不代表客户端能用。', path: '/subscription/' },
  { term: 'JSON Schema', text: '描述配置允许哪些字段的文件。官方从 1.14.0 开始提供，编辑器可以用它做提示。', path: '/config/structure/' },
  { term: '弃用', alias: 'deprecated', text: '官方已决定以后移除，目前多半还能用。临近移除时，命令行核心会默认拒绝启动，所以看到弃用提示就要安排修改。', path: '/migration/' },
  { term: '预发布版', alias: 'alpha / beta', text: '正式发布前的测试版本，字段和行为都可能再变。', path: '/updates/' },
];

/** 小型 Markdown：只支持链接，用于 FAQ 答案 */
export const inlineLinks = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t: string, u: string) => `<a href="${u}"${u.startsWith('http') ? ' rel="noopener"' : ''}>${t}</a>`);
export const plain = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
