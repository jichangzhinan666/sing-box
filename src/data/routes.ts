/**
 * 全站 URL 登记表。每个可索引页面一行，SEO 标题、H1、主关键词只在这里维护。
 * status: publish 进入构建和 sitemap；noindex 构建但不收录；pattern 是一组页面的网址样式，具体页面另行生成；draft 不构建，必须写 reason。
 * kind: article 的正文与描述来自 src/content/articles；page 来自 src/pages。
 */
export type RouteStatus = 'publish' | 'noindex' | 'draft' | 'pattern';
export interface RouteEntry {
  no: number | null;
  path: string;
  keyword: string;
  seoTitle: string;
  h1: string;
  /** 面包屑与导航用的短名 */
  label: string;
  parent: string | null;
  kind: 'article' | 'page';
  status: RouteStatus;
  /** kind=page 时必填；article 的描述写在 frontmatter */
  description?: string;
  reason?: string;
}

export const ROUTES: RouteEntry[] = [
  { no: 1, path: '/', keyword: 'sing-box、singbox、sing-box 是什么', seoTitle: 'sing-box 中文指南｜软件下载、安装配置与使用教程', h1: '认识 sing-box，从下载到掌握网络配置', label: '首页', parent: null, kind: 'page', status: 'publish', description: '独立 sing-box 中文学习指南，了解 sing-box 是什么、如何从官方渠道获取 Windows、Android、iOS、macOS 和 Linux 版本，学习 JSON 配置、路由、DNS、版本适配与排错。' },
  { no: 2, path: '/download/', keyword: 'sing-box 下载', seoTitle: 'sing-box 下载｜Windows、Android、iOS、macOS 与 Linux 官方来源', h1: 'sing-box 下载：先选设备，再选版本', label: '下载中心', parent: '/', kind: 'page', status: 'publish', description: '按设备选择 sing-box：区分图形客户端与命令行核心、处理器架构、稳定版与预发布版，每个入口都指向官方发布页或官方文档列出的应用商店，附校验方法。' },
  { no: 3, path: '/clients/', keyword: 'sing-box GUI、客户端', seoTitle: 'sing-box 客户端对照｜官方 GUI、CLI 与第三方项目', h1: 'sing-box 客户端怎么选：图形客户端还是命令行核心', label: '客户端', parent: '/', kind: 'article', status: 'publish' },
  { no: 4, path: '/windows/', keyword: 'sing-box Windows 下载、安装', seoTitle: 'sing-box Windows 下载与安装｜桌面客户端、核心与系统要求', h1: 'sing-box Windows 下载与安装指南', label: 'Windows', parent: '/download/', kind: 'article', status: 'publish' },
  { no: 5, path: '/windows/gui/', keyword: 'sing-box Windows GUI', seoTitle: 'sing-box Windows 图形客户端指南｜版本选择与配置导入', h1: 'Windows 图形客户端', label: '图形客户端', parent: '/windows/', kind: 'article', status: 'publish' },
  { no: 6, path: '/windows/cli/', keyword: 'sing-box Windows 命令行', seoTitle: 'sing-box Windows 命令行｜查看核心版本与配置检查', h1: 'Windows CLI 工作流', label: '命令行', parent: '/windows/', kind: 'article', status: 'publish' },
  { no: 7, path: '/windows/tun/', keyword: 'sing-box Windows TUN', seoTitle: 'sing-box Windows TUN 与系统代理｜权限、冲突及恢复', h1: 'Windows 网络接入模式', label: 'TUN 与系统代理', parent: '/windows/', kind: 'article', status: 'publish' },
  { no: 8, path: '/platforms/android/', keyword: 'sing-box Android 下载、SFA', seoTitle: 'sing-box Android 下载与安装｜SFA 官方渠道与授权', h1: 'sing-box Android 下载与安装指南', label: 'Android', parent: '/download/', kind: 'article', status: 'publish' },
  { no: 9, path: '/platforms/ios/', keyword: 'sing-box iOS 下载、SFI', seoTitle: 'sing-box iOS 下载与安装｜iPhone、iPad 官方渠道', h1: 'sing-box iPhone 与 iPad 下载安装指南', label: 'iPhone 与 iPad', parent: '/download/', kind: 'article', status: 'publish' },
  { no: 10, path: '/platforms/macos/', keyword: 'sing-box macOS 下载、SFM', seoTitle: 'sing-box macOS 下载与安装｜SFM、芯片选择与权限', h1: 'sing-box macOS 下载与安装指南', label: 'macOS', parent: '/download/', kind: 'article', status: 'publish' },
  { no: 11, path: '/platforms/linux/', keyword: 'sing-box Linux 下载、安装', seoTitle: 'sing-box Linux 下载与安装｜桌面客户端、核心与软件源', h1: 'sing-box Linux 下载与安装指南', label: 'Linux', parent: '/download/', kind: 'article', status: 'publish' },
  { no: 12, path: '/guide/', keyword: 'sing-box 使用教程、singbox 怎么用', seoTitle: 'sing-box 使用教程｜从网络代理原理到进阶配置', h1: 'sing-box 知识百科', label: '知识百科', parent: '/', kind: 'page', status: 'publish', description: '不知道 singbox 怎么用，从这里开始：按入门、配置、排错三条路径学习，再按你的设备找到对应指南，每篇都写明适用版本和官方出处。' },
  { no: 13, path: '/guide/start/', keyword: 'sing-box 入门、核心与客户端', seoTitle: 'sing-box 入门｜核心、客户端、配置与请求流向', h1: 'sing-box 是什么？从客户端、核心到网络请求的流向', label: '认识 sing-box', parent: '/guide/', kind: 'article', status: 'publish' },
  { no: null, path: '/guide/compare/', keyword: 'sing-box 与 Clash、VPN 的区别', seoTitle: 'sing-box 与 Clash、VPN 的区别｜软件、服务与流量范围', h1: 'sing-box、Clash 与 VPN 有什么区别？', label: '与 Clash、VPN 的区别', parent: '/guide/', kind: 'article', status: 'publish' },
  { no: null, path: '/guide/stable-or-beta/', keyword: 'sing-box 稳定版、Beta', seoTitle: 'sing-box 稳定版还是 Beta？｜版本选择、备份与回退', h1: 'sing-box 稳定版与 Beta 怎么选？', label: '稳定版与 Beta', parent: '/guide/', kind: 'article', status: 'publish' },
  { no: 14, path: '/config/', keyword: 'sing-box 配置、singbox 配置', seoTitle: 'sing-box 配置中心｜JSON、字段、模板及版本兼容', h1: 'sing-box 中文配置实验室', label: '配置实验室', parent: '/', kind: 'page', status: 'publish', description: '按 JSON 结构、入站、出站、路由、DNS、TUN、规则集与版本查看 sing-box 配置说明、示例和本地结构检查。' },
  { no: 15, path: '/config/structure/', keyword: 'sing-box JSON、配置文件', seoTitle: 'sing-box JSON 配置文件怎么读｜入站、出站、路由与标签', h1: 'sing-box JSON 配置文件怎么读？', label: '文件结构', parent: '/config/', kind: 'article', status: 'publish' },
  { no: 16, path: '/config/inbounds/', keyword: 'sing-box inbounds 入站', seoTitle: 'sing-box 入站配置｜接入方式与监听范围', h1: 'Inbounds 入站知识', label: '入站', parent: '/config/', kind: 'article', status: 'publish' },
  { no: 17, path: '/config/outbounds/', keyword: 'sing-box outbounds 出站', seoTitle: 'sing-box 出站配置｜连接类型与标签引用', h1: 'Outbounds 出站知识', label: '出站', parent: '/config/', kind: 'article', status: 'publish' },
  { no: 18, path: '/config/route/', keyword: 'sing-box 路由、分流', seoTitle: 'sing-box 路由规则｜匹配条件、动作和默认路径', h1: '路由如何决定请求去向', label: '路由', parent: '/config/', kind: 'article', status: 'publish' },
  { no: 19, path: '/config/dns/', keyword: 'sing-box DNS 配置', seoTitle: 'sing-box DNS 配置｜解析职责、服务器及规则版本', h1: 'sing-box DNS 与路由规则分别负责什么？', label: 'DNS', parent: '/config/', kind: 'article', status: 'publish' },
  { no: 20, path: '/config/tun/', keyword: 'sing-box TUN 模式', seoTitle: 'sing-box TUN 模式｜用途、平台限制与权限', h1: 'TUN 与其他接入方式', label: 'TUN', parent: '/config/', kind: 'article', status: 'publish' },
  { no: 21, path: '/config/rule-set/', keyword: 'sing-box rule-set、规则集', seoTitle: 'sing-box 规则集｜内联、本地、远程与格式版本', h1: '规则集配置知识', label: '规则集', parent: '/config/', kind: 'article', status: 'publish' },
  { no: 22, path: '/config/experimental/', keyword: 'sing-box experimental、Clash API', seoTitle: 'sing-box 实验性配置｜缓存、控制面板与安全边界', h1: '实验性功能与风险', label: '实验性功能', parent: '/config/', kind: 'article', status: 'publish' },
  { no: 23, path: '/config/endpoints/', keyword: 'sing-box endpoints', seoTitle: 'sing-box Endpoints 配置｜端点与出站的区别', h1: '认识端点', label: '端点', parent: '/config/', kind: 'article', status: 'publish' },
  { no: 24, path: '/config/log/', keyword: 'sing-box log、日志', seoTitle: 'sing-box 日志｜级别、错误识别及脱敏', h1: '用日志定位问题', label: '日志', parent: '/config/', kind: 'article', status: 'publish' },
  { no: 25, path: '/config/advanced/', keyword: 'sing-box 高级配置', seoTitle: 'sing-box 高级配置｜服务、证书及其他模块', h1: '高级字段目录', label: '高级模块', parent: '/config/', kind: 'article', status: 'publish' },
  { no: 26, path: '/config/templates/', keyword: 'sing-box 配置模板', seoTitle: 'sing-box JSON 配置模板｜按版本和模块学习', h1: '可核实的配置示例', label: '配置模板', parent: '/config/', kind: 'page', status: 'publish', description: '原创的 sing-box JSON 教学示例，逐个写明目标核心版本、用途、依赖字段和检查状态。示例只用本地地址和无效占位，不含任何真实线路。' },
  { no: 27, path: '/tools/config-check/', keyword: 'sing-box 配置检查、JSON 校验', seoTitle: 'sing-box 配置检查器｜本地 JSON 与字段引用检查', h1: '本地配置结构检查', label: '配置检查器', parent: '/config/', kind: 'page', status: 'publish', description: '在浏览器本地检查 sing-box 配置：定位 JSON 语法错误、重复或未定义的标签、已弃用和已移除的字段。内容不上传、不保存，也不会访问订阅链接。' },
  { no: 28, path: '/subscription/', keyword: 'sing-box 订阅、singbox 机场订阅', seoTitle: 'sing-box 订阅｜与本地配置的区别、兼容性与凭证保护', h1: 'sing-box 订阅与本地配置有何不同？', label: '订阅', parent: '/', kind: 'article', status: 'publish' },
  { no: 29, path: '/subscription/format-compare/', keyword: 'sing-box Clash、V2Ray 格式', seoTitle: 'sing-box、Clash 与链接订阅区别｜格式和兼容证据', h1: '订阅格式如何区分', label: '格式对比', parent: '/subscription/', kind: 'article', status: 'publish' },
  { no: 30, path: '/protocols/', keyword: 'sing-box 协议', seoTitle: 'sing-box 协议知识｜版本、字段及适用范围', h1: '协议与连接资料', label: '协议', parent: '/config/', kind: 'article', status: 'publish' },
  { no: 31, path: '/migration/', keyword: 'sing-box 迁移、升级', seoTitle: 'sing-box 版本迁移｜废弃字段、检查与回退', h1: '从旧配置到目标版本', label: '版本迁移', parent: '/', kind: 'page', status: 'publish', description: '查阅 sing-box 不同版本的配置变更、弃用与移除字段、备份及回退流程；每条注明目标版本和官方出处。' },
  { no: 32, path: '/updates/', keyword: 'sing-box 更新、最新版本', seoTitle: 'sing-box 版本记录｜稳定版、预发布版与更新日志解读', h1: 'sing-box 版本与更新记录', label: '版本记录', parent: '/', kind: 'page', status: 'publish', description: 'sing-box 最新稳定版与预发布版的版本号、发布日期和变更要点，两条通道分开记录，每条附官方发布页和本站核实日期。' },
  { no: 33, path: '/troubleshooting/', keyword: 'sing-box 连不上、报错', seoTitle: 'sing-box 故障排查｜配置、启动、DNS 和连接', h1: '错误诊断工作台', label: '故障排查', parent: '/', kind: 'page', status: 'publish', description: 'sing-box 连不上或报错时，先按现象判断问题出在配置、启动、解析还是连接阶段，再进入对应的检查步骤，一次只改一处。' },
  { no: 34, path: '/troubleshooting/invalid-config/', keyword: 'sing-box config 错误', seoTitle: 'sing-box 配置错误｜JSON、字段、标签与版本', h1: '为什么配置校验失败', label: '配置错误', parent: '/troubleshooting/', kind: 'article', status: 'publish' },
  { no: 35, path: '/troubleshooting/start-failed/', keyword: 'sing-box 启动失败', seoTitle: 'sing-box 启动失败：从配置路径到权限和端口', h1: '启动问题怎么定位', label: '启动失败', parent: '/troubleshooting/', kind: 'article', status: 'publish' },
  { no: 36, path: '/troubleshooting/network/', keyword: 'sing-box 无法连接、连不上', seoTitle: 'sing-box 安装后无法连接｜按阶段检查配置、权限与 DNS', h1: 'sing-box 安装完成但无法连接：先核对这些问题', label: '网络不通', parent: '/troubleshooting/', kind: 'article', status: 'publish' },
  { no: 37, path: '/troubleshooting/dns/', keyword: 'sing-box DNS 超时', seoTitle: 'sing-box DNS timeout｜解析与连接错误区分', h1: 'DNS 报错定位', label: 'DNS 报错', parent: '/troubleshooting/', kind: 'article', status: 'publish' },
  { no: 38, path: '/providers/', keyword: 'sing-box 机场推荐、singbox 机场', seoTitle: 'sing-box 机场推荐 2027｜原生订阅兼容与套餐比较', h1: 'sing-box 机场订阅适配中心', label: '兼容机场', parent: '/', kind: 'page', status: 'publish', description: '比较有核实资料的 sing-box 兼容机场服务，查看原生配置、核心版本、转换限制、套餐成本、测试证据和推广关系。' },
  { no: null, path: '/providers/speed-tests/', keyword: '机场测速、机场节点延迟', seoTitle: '机场测速图解读 2027｜9 家节点延迟、带宽与超时对照', h1: '9 家机场测速图，逐张看懂', label: '测速图解读', parent: '/providers/', kind: 'page', status: 'publish', description: '逐张解读灵动云、暮光加速、微风网络等 9 家机场的测速图：节点延迟、下载上传带宽、超时地区，以及哪些数字不能直接比较、哪些图不能采信。' },
  { no: 39, path: '/providers/native-json/', keyword: 'sing-box 原生订阅机场', seoTitle: '支持 sing-box JSON 的机场｜格式与版本核查', h1: '原生配置兼容服务', label: '原生 JSON', parent: '/providers/', kind: 'page', status: 'draft', reason: '收录的 21 家都已核实为原生 JSON，单独建页会和 /providers/ 内容重复。' },
  { no: 40, path: '/providers/budget/', keyword: 'sing-box 便宜机场', seoTitle: 'sing-box 低预算机场｜月付和折月成本对照', h1: '按成本筛选兼容机场', label: '低预算', parent: '/providers/', kind: 'page', status: 'draft', reason: '目前只是 /providers/ 按价格筛选的结果，没有独立内容，单独建页会重复。' },
  { no: 41, path: '/providers/[slug]/', keyword: '品牌 + sing-box', seoTitle: '[品牌] 支持 sing-box 吗？配置、版本与套餐', h1: '[品牌] 适配档案', label: '品牌档案', parent: '/providers/', kind: 'page', status: 'pattern' },
  { no: 42, path: '/faq/', keyword: 'sing-box FAQ、常见问题', seoTitle: 'sing-box 中文 FAQ｜配置、客户端、订阅和错误', h1: 'sing-box 常见问题', label: '常见问题', parent: '/', kind: 'page', status: 'publish', description: '集中回答 sing-box 客户端选择、配置文件、订阅格式、版本升级和报错的常见问题，每个答案附深入教程或官方出处。' },
  { no: 43, path: '/glossary/', keyword: 'sing-box 术语、路由与代理', seoTitle: 'sing-box 术语库｜理解网络配置中的关键词', h1: '技术术语字典', label: '术语', parent: '/', kind: 'page', status: 'publish', description: '用一两句话解释 sing-box 配置里的常见术语：入站、出站、端点、标签、规则动作、规则集、FakeIP、TUN 等，并链接到对应的配置章节。' },
  { no: null, path: '/about/', keyword: '关于本站', seoTitle: '关于 sing-box 中文指南｜独立学习站', h1: '关于本站', label: '关于', parent: '/', kind: 'page', status: 'publish', description: 'sing-box 中文指南是独立的学习与下载指引站，不代表 sing-box 官方项目。这里说明谁在写、写什么、不做什么。' },
  { no: null, path: '/author/kevin/', keyword: '作者凯文', seoTitle: '作者凯文｜编辑与内容说明', h1: '作者：凯文', label: '作者', parent: '/about/', kind: 'page', status: 'publish', description: '凯文是网络爱好者，在 sing-box 中文指南担任作者与编辑。本页列出编辑原则、资料处理方式、商业关系说明和全部文章。' },
  { no: null, path: '/methodology/', keyword: '资料核实方法', seoTitle: '资料核实方法｜版本、配置示例与机场适配如何判断', h1: '我们怎样核实资料', label: '核实方法', parent: '/about/', kind: 'page', status: 'publish', description: '本站怎样确认 sing-box 版本与字段、示例检查到哪一步、机场兼容状态分几级，以及资料出错后如何更正。' },
  { no: null, path: '/disclosure/', keyword: '推广关系披露', seoTitle: '推广与利益关系披露｜sing-box 中文指南', h1: '推广与利益关系', label: '推广披露', parent: '/about/', kind: 'page', status: 'publish', description: '本站的收入来源、自营品牌、推广合作品牌名单，以及这些关系会影响和不会影响哪些内容。' },
  { no: null, path: '/privacy/', keyword: '隐私说明', seoTitle: '隐私说明｜配置检查器不上传任何内容', h1: '隐私说明', label: '隐私', parent: '/about/', kind: 'page', status: 'publish', description: '本站不使用统计脚本和 Cookie。配置检查器只在你的浏览器内存中处理内容，不上传、不保存。' },
  { no: null, path: '/contact/', keyword: '联系与纠错', seoTitle: '联系与纠错｜sing-box 中文指南', h1: '联系与纠错', label: '联系', parent: '/about/', kind: 'page', status: 'publish', description: '发现文章有误、链接失效或价格过期，可以在这里找到联系方式。软件问题和订阅售后请找对应的项目或服务商。' },
];

export const routeOf = (path: string): RouteEntry => {
  const r = ROUTES.find((x) => x.path === path);
  if (!r) throw new Error(`routes.ts 未登记：${path}`);
  return r;
};

/** 从首页到当前页的面包屑 */
export const trail = (path: string): RouteEntry[] => {
  const out: RouteEntry[] = [];
  let cur: RouteEntry | undefined = ROUTES.find((x) => x.path === path);
  while (cur) {
    out.unshift(cur);
    const parent: string | null = cur.parent;
    cur = parent ? ROUTES.find((x) => x.path === parent) : undefined;
  }
  return out;
};
