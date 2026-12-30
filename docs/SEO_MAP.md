# SEO 与 URL 规划

由 `npm run gen:seo-map` 从 `src/data/routes.ts` 生成，不要手改。

| # | URL | 主关键词 | SEO 标题 | H1 | 状态 |
|---|---|---|---|---|---|
| 1 | `/` | sing-box、singbox、sing-box 是什么 | sing-box 中文指南｜软件下载、安装配置与使用教程 | 认识 sing-box，从下载到掌握网络配置 | 发布 |
| 2 | `/download/` | sing-box 下载 | sing-box 下载｜Windows、Android、iOS、macOS 与 Linux 官方来源 | sing-box 下载：先选设备，再选版本 | 发布 |
| 3 | `/clients/` | sing-box GUI、客户端 | sing-box 客户端对照｜官方 GUI、CLI 与第三方项目 | sing-box 客户端怎么选：图形客户端还是命令行核心 | 发布 |
| 4 | `/windows/` | sing-box Windows 下载、安装 | sing-box Windows 下载与安装｜桌面客户端、核心与系统要求 | sing-box Windows 下载与安装指南 | 发布 |
| 5 | `/windows/gui/` | sing-box Windows GUI | sing-box Windows 图形客户端指南｜版本选择与配置导入 | Windows 图形客户端 | 发布 |
| 6 | `/windows/cli/` | sing-box Windows 命令行 | sing-box Windows 命令行｜查看核心版本与配置检查 | Windows CLI 工作流 | 发布 |
| 7 | `/windows/tun/` | sing-box Windows TUN | sing-box Windows TUN 与系统代理｜权限、冲突及恢复 | Windows 网络接入模式 | 发布 |
| 8 | `/platforms/android/` | sing-box Android 下载、SFA | sing-box Android 下载与安装｜SFA 官方渠道与授权 | sing-box Android 下载与安装指南 | 发布 |
| 9 | `/platforms/ios/` | sing-box iOS 下载、SFI | sing-box iOS 下载与安装｜iPhone、iPad 官方渠道 | sing-box iPhone 与 iPad 下载安装指南 | 发布 |
| 10 | `/platforms/macos/` | sing-box macOS 下载、SFM | sing-box macOS 下载与安装｜SFM、芯片选择与权限 | sing-box macOS 下载与安装指南 | 发布 |
| 11 | `/platforms/linux/` | sing-box Linux 下载、安装 | sing-box Linux 下载与安装｜桌面客户端、核心与软件源 | sing-box Linux 下载与安装指南 | 发布 |
| 12 | `/guide/` | sing-box 使用教程、singbox 怎么用 | sing-box 使用教程｜从网络代理原理到进阶配置 | sing-box 知识百科 | 发布 |
| 13 | `/guide/start/` | sing-box 入门、核心与客户端 | sing-box 入门｜核心、客户端、配置与请求流向 | sing-box 是什么？从客户端、核心到网络请求的流向 | 发布 |
|  | `/guide/compare/` | sing-box 与 Clash、VPN 的区别 | sing-box 与 Clash、VPN 的区别｜软件、服务与流量范围 | sing-box、Clash 与 VPN 有什么区别？ | 发布 |
|  | `/guide/stable-or-beta/` | sing-box 稳定版、Beta | sing-box 稳定版还是 Beta？｜版本选择、备份与回退 | sing-box 稳定版与 Beta 怎么选？ | 发布 |
| 14 | `/config/` | sing-box 配置、singbox 配置 | sing-box 配置中心｜JSON、字段、模板及版本兼容 | sing-box 中文配置实验室 | 发布 |
| 15 | `/config/structure/` | sing-box JSON、配置文件 | sing-box JSON 配置文件怎么读｜入站、出站、路由与标签 | sing-box JSON 配置文件怎么读？ | 发布 |
| 16 | `/config/inbounds/` | sing-box inbounds 入站 | sing-box 入站配置｜接入方式与监听范围 | Inbounds 入站知识 | 发布 |
| 17 | `/config/outbounds/` | sing-box outbounds 出站 | sing-box 出站配置｜连接类型与标签引用 | Outbounds 出站知识 | 发布 |
| 18 | `/config/route/` | sing-box 路由、分流 | sing-box 路由规则｜匹配条件、动作和默认路径 | 路由如何决定请求去向 | 发布 |
| 19 | `/config/dns/` | sing-box DNS 配置 | sing-box DNS 配置｜解析职责、服务器及规则版本 | sing-box DNS 与路由规则分别负责什么？ | 发布 |
| 20 | `/config/tun/` | sing-box TUN 模式 | sing-box TUN 模式｜用途、平台限制与权限 | TUN 与其他接入方式 | 发布 |
| 21 | `/config/rule-set/` | sing-box rule-set、规则集 | sing-box 规则集｜内联、本地、远程与格式版本 | 规则集配置知识 | 发布 |
| 22 | `/config/experimental/` | sing-box experimental、Clash API | sing-box 实验性配置｜缓存、控制面板与安全边界 | 实验性功能与风险 | 发布 |
| 23 | `/config/endpoints/` | sing-box endpoints | sing-box Endpoints 配置｜端点与出站的区别 | 认识端点 | 发布 |
| 24 | `/config/log/` | sing-box log、日志 | sing-box 日志｜级别、错误识别及脱敏 | 用日志定位问题 | 发布 |
| 25 | `/config/advanced/` | sing-box 高级配置 | sing-box 高级配置｜服务、证书及其他模块 | 高级字段目录 | 发布 |
| 26 | `/config/templates/` | sing-box 配置模板 | sing-box JSON 配置模板｜按版本和模块学习 | 可核实的配置示例 | 发布 |
| 27 | `/tools/config-check/` | sing-box 配置检查、JSON 校验 | sing-box 配置检查器｜本地 JSON 与字段引用检查 | 本地配置结构检查 | 发布 |
| 28 | `/subscription/` | sing-box 订阅、singbox 机场订阅 | sing-box 订阅｜与本地配置的区别、兼容性与凭证保护 | sing-box 订阅与本地配置有何不同？ | 发布 |
| 29 | `/subscription/format-compare/` | sing-box Clash、V2Ray 格式 | sing-box、Clash 与链接订阅区别｜格式和兼容证据 | 订阅格式如何区分 | 发布 |
| 30 | `/protocols/` | sing-box 协议 | sing-box 协议知识｜版本、字段及适用范围 | 协议与连接资料 | 发布 |
| 31 | `/migration/` | sing-box 迁移、升级 | sing-box 版本迁移｜废弃字段、检查与回退 | 从旧配置到目标版本 | 发布 |
| 32 | `/updates/` | sing-box 更新、最新版本 | sing-box 版本记录｜稳定版、预发布版与更新日志解读 | sing-box 版本与更新记录 | 发布 |
| 33 | `/troubleshooting/` | sing-box 连不上、报错 | sing-box 故障排查｜配置、启动、DNS 和连接 | 错误诊断工作台 | 发布 |
| 34 | `/troubleshooting/invalid-config/` | sing-box config 错误 | sing-box 配置错误｜JSON、字段、标签与版本 | 为什么配置校验失败 | 发布 |
| 35 | `/troubleshooting/start-failed/` | sing-box 启动失败 | sing-box 启动失败：从配置路径到权限和端口 | 启动问题怎么定位 | 发布 |
| 36 | `/troubleshooting/network/` | sing-box 无法连接、连不上 | sing-box 安装后无法连接｜按阶段检查配置、权限与 DNS | sing-box 安装完成但无法连接：先核对这些问题 | 发布 |
| 37 | `/troubleshooting/dns/` | sing-box DNS 超时 | sing-box DNS timeout｜解析与连接错误区分 | DNS 报错定位 | 发布 |
| 38 | `/providers/` | sing-box 机场推荐、singbox 机场 | sing-box 机场推荐 2027｜原生订阅兼容与套餐比较 | sing-box 机场订阅适配中心 | 发布 |
|  | `/providers/speed-tests/` | 机场测速、机场节点延迟 | 机场测速图解读 2027｜9 家节点延迟、带宽与超时对照 | 9 家机场测速图，逐张看懂 | 发布 |
| 39 | `/providers/native-json/` | sing-box 原生订阅机场 | 支持 sing-box JSON 的机场｜格式与版本核查 | 原生配置兼容服务 | 草稿，不构建 |
| 40 | `/providers/budget/` | sing-box 便宜机场 | sing-box 低预算机场｜月付和折月成本对照 | 按成本筛选兼容机场 | 草稿，不构建 |
| 41 | `/providers/[slug]/` | 品牌 + sing-box | [品牌] 支持 sing-box 吗？配置、版本与套餐 | [品牌] 适配档案 | 发布 21 页 |
| 42 | `/faq/` | sing-box FAQ、常见问题 | sing-box 中文 FAQ｜配置、客户端、订阅和错误 | sing-box 常见问题 | 发布 |
| 43 | `/glossary/` | sing-box 术语、路由与代理 | sing-box 术语库｜理解网络配置中的关键词 | 技术术语字典 | 发布 |
|  | `/about/` | 关于本站 | 关于 sing-box 中文指南｜独立学习站 | 关于本站 | 发布 |
|  | `/author/kevin/` | 作者凯文 | 作者凯文｜编辑与内容说明 | 作者：凯文 | 发布 |
|  | `/methodology/` | 资料核实方法 | 资料核实方法｜版本、配置示例与机场适配如何判断 | 我们怎样核实资料 | 发布 |
|  | `/disclosure/` | 推广关系披露 | 推广与利益关系披露｜sing-box 中文指南 | 推广与利益关系 | 发布 |
|  | `/privacy/` | 隐私说明 | 隐私说明｜配置检查器不上传任何内容 | 隐私说明 | 发布 |
|  | `/contact/` | 联系与纠错 | 联系与纠错｜sing-box 中文指南 | 联系与纠错 | 发布 |

## 没有发布或不索引的原因

- `/providers/native-json/`：收录的 21 家都已核实为原生 JSON，单独建页会和 /providers/ 内容重复。
- `/providers/budget/`：目前只是 /providers/ 按价格筛选的结果，没有独立内容，单独建页会重复。

## 避免重复收录

- 每个主关键词只对应一个页面。单个字段不单独建页，主地址是所在模块页加锚点。
- 品牌页只在适配有核实、文档或实测依据时开放索引，其余设为 noindex，避免一批结构相同的薄页面。
- `/search/` 与 404 不索引，也不进 sitemap。
- 单个稳定版本的专题迁移页没有建，因为目前内容不足以独立成页，统一放在 `/migration/`。
