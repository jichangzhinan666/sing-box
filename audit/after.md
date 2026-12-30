# 改版结果

日期：2026-12-29。对照[改版前审计](before.md)。所有结果来自本地构建和本地浏览器，**网站没有部署**，也没有提交 Bing 或 IndexNow。

## 结论

- 首页从“先进配置实验室”改成“先选设备下载”，十个板块按指令顺序排列。
- 旧网址全部保留，没有删除页面。新增 2 篇文章，升级 11 篇，小改 7 篇。
- 全部自动检查通过，见[检查结果](#检查结果)。
- 没有在真实手机、Mac、Linux 上装过客户端。安装步骤来自官方文档和官方源码，页面写明了这一点。

## 首页前后对照

| 项目 | 改版前 | 改版后 |
|---|---|---|
| 首屏主按钮 | 进入配置实验室 | 选择设备下载 |
| 设备下载 | 第三屏的一张表，没有官方链接 | 第二屏五张卡，写明类别、系统、架构、安装方式、版本通道和官方链接 |
| 安装要点 | 没有 | 按设备切换。先按浏览器的系统名称预选一项，不跳转、不上传、不保存 |
| “sing-box 是什么” | 没有 | 一段说明，加六个可点的环节 |
| 配置实验室 | 压缩过的示意代码 | 完整示例，可复制，每个模块有作用、误区、版本差异和官方链接 |
| 版本信息 | 写死在组件里 | 全部读取 `releases.json`，稳定版和预发布版分开 |
| 服务资料 | 前五家表格，加测速图 | 一段说明和披露，排在知识内容之后。测速图保留 |

截图：改版前在 [screens-before/](screens-before/)，改版后在 [screens/](screens/)。

| 画面 | 文件 |
|---|---|
| 首页 | [1440](screens/home-1440.webp)、[1280](screens/home-1280.webp)、[768](screens/home-768.webp)、[390](screens/home-390.webp)、[375](screens/home-375.webp) |
| 下载区 | [1440](screens/download-section-1440.webp)、[390](screens/download-section-390.webp) |
| 概念图 | [1440](screens/concept-1440.webp)、[390](screens/concept-390.webp) |
| 配置实验室 | [1440](screens/lab-1440.webp)、[768](screens/lab-768.webp)、[390](screens/lab-390.webp) |
| 下载中心 | [1440](screens/download-page-1440.webp)、[390](screens/download-page-390.webp) |
| 平台指南 | [Windows 1440](screens/windows-1440.webp)、[Android 390](screens/android-390.webp) |

## 页面与关键词

一个关键词只对应一个页面，完整表格见 [SEO_MAP.md](../docs/SEO_MAP.md)。下面是改了标题的主要页面。

| 网址 | 关键词 | 原标题 | 新标题 |
|---|---|---|---|
| `/` | sing-box、singbox | sing-box机场 2027｜singbox 下载、Windows 配置教程与机场推荐 | sing-box 中文指南｜软件下载、安装配置与使用教程 |
| `/download/` | sing-box 下载 | sing-box 下载中心｜官方核心、桌面与移动客户端 | sing-box 下载｜Windows、Android、iOS、macOS 与 Linux 官方来源 |
| `/windows/` | sing-box Windows 下载、安装 | sing-box Windows 教程｜桌面客户端、核心与配置路线 | sing-box Windows 下载与安装｜桌面客户端、核心与系统要求 |
| `/platforms/android/` | sing-box Android 下载、SFA | sing-box Android 客户端｜安装、授权及配置管理 | sing-box Android 下载与安装｜SFA 官方渠道与授权 |
| `/platforms/ios/` | sing-box iOS 下载、SFI | sing-box iPhone/iPad｜官方渠道与配置管理 | sing-box iOS 下载与安装｜iPhone、iPad 官方渠道 |
| `/platforms/macos/` | sing-box macOS 下载、SFM | sing-box macOS｜芯片、客户端、版本及权限 | sing-box macOS 下载与安装｜SFM、芯片选择与权限 |
| `/platforms/linux/` | sing-box Linux 下载、安装 | sing-box Linux｜软件包、架构、核心与桌面客户端 | sing-box Linux 下载与安装｜桌面客户端、核心与软件源 |
| `/guide/start/` | sing-box 入门 | sing-box 入门：核心、配置和服务的关系 | sing-box 入门｜核心、客户端、配置与请求流向 |
| `/guide/` | sing-box 使用教程 | sing-box 中文教程｜按设备和任务学习 | sing-box 使用教程｜从网络代理原理到进阶配置 |
| `/config/structure/` | sing-box JSON、配置文件 | sing-box 配置文件｜JSON 对象、数组及标签 | sing-box JSON 配置文件怎么读｜入站、出站、路由与标签 |
| `/troubleshooting/network/` | sing-box 无法连接 | sing-box 已启动但网络不通｜按阶段检查 | sing-box 安装后无法连接｜按阶段检查配置、权限与 DNS |
| `/subscription/` | sing-box 订阅 | sing-box 订阅配置｜原生 JSON、远程资料与客户端适配 | sing-box 订阅｜与本地配置的区别、兼容性与凭证保护 |
| `/updates/` | sing-box 更新、最新版本 | sing-box 版本中心｜稳定版、预发布版与变更记录 | sing-box 版本记录｜稳定版、预发布版与更新日志解读 |
| `/guide/compare/`（新） | sing-box 与 Clash、VPN 的区别 | | sing-box 与 Clash、VPN 的区别｜软件、服务与流量范围 |
| `/guide/stable-or-beta/`（新） | sing-box 稳定版、Beta | | sing-box 稳定版还是 Beta？｜版本选择、备份与回退 |

首页不再以“sing-box机场”为主关键词。新站名“sing-box 中文指南”已由站长在 2026-12-29 确认，旧站名保留在结构化数据的别名里，机场资料仍在 `/providers/`。

## 正文变化

汉字数统计 `<main>` 的全部文字，包括折叠和切换后才看到的部分。

| 页面 | 前 | 后 |
|---|---|---|
| `/` | 3394 | 6307，打开时可见约 4200 |
| `/download/` | 692 | 1290 |
| `/windows/` | 2126 | 3548 |
| `/platforms/android/` | 2384 | 3860 |
| `/platforms/ios/` | 2028 | 2866 |
| `/platforms/macos/` | 2162 | 3115 |
| `/platforms/linux/` | 2270 | 3318 |
| `/config/` | 624 | 1497 |
| `/guide/start/` | 2355 | 3323 |

首页可见约 4200 字，超过指令建议的 1800–3000 字。其中约 770 字是站长先前要求的测速图板块，其余来自十个板块各自的必备内容。

## 改正的事实

逐条记录在 [CHANGELOG.md](../docs/CHANGELOG.md)。影响最大的几处：

- Linux 软件源换成现行地址，测试包名改为 `sing-box-testing`。
- Android 6 也要用 `legacy-android-5` 安装包，不只是 Android 5。
- App Store 的销售方是 Metamerism LLC，Google Play 是 Metamerism，不是 SagerNet。
- `ip_match_ptr` 是 DNS 规则条件，不是路由规则条件。
- 规则里的入站标签写错，核心不会报错，只是规则不生效。

## 改动的文件

对照改版前快照，没有删除任何文件。

| 位置 | 新增 | 修改 | 内容 |
|---|---|---|---|
| `src/` | 11 | 47 | 首页、下载中心、实验室、文章、样式、版本与设备数据 |
| `scripts/` | 4 | 5 | 版本更新、截图、实验室核对；浏览器验收更新 |
| `tests/` | 1 | 1 | 新增 8 个用例 |
| `docs/` | 1 | 3 | 更改记录、维护说明、关键词表、最终审计 |
| `public/` | 0 | 10 | 图标、分享图、响应头 |
| `audit/` | 28 | 0 | 本文件、改版前审计、26 张截图 |

`README.md` 和 `package.json` 也有修改。

## 核验来源

全部在 2026-12-29 核对。每篇文章底部另有各自的来源列表。

| 内容 | 来源 |
|---|---|
| 稳定版 1.14.12、预发布版 1.15.0-beta.7、文件名、SHA-256 | https://github.com/SagerNet/sing-box/releases |
| 系统要求与渠道 | https://sing-box.sagernet.org/en/docs/clients/ 下的 Android、Apple、Desktop 页 |
| Linux 软件源 | https://sing-box.sagernet.org/en/docs/installation/package-manager/ |
| 字段、弃用和迁移 | 官方配置文档、弃用列表、迁移指南，以及两个版本的官方 schema |
| 商店信息 | Google Play、F-Droid、App Store、Homebrew 的官方应用页 |
| 安装器和客户端界面文字 | SagerNet 的 desktop、android、apple、windows 客户端仓库 |

## 检查结果

| 检查 | 结果 |
|---|---|
| 构建 | 72 页，70 页可索引 |
| lint、类型检查 | 0 错误 |
| 单元测试 | 82 个通过 |
| 内容 | 30 篇，51,630 个汉字，0 错误 |
| 站内链接 | 4993 处，没有断链 |
| 外链 | 请求了 173 个，都能访问。另有 21 个推广链接按规则不请求 |
| 官方版本联网核对 | 版本号和 10 个文件名一致 |
| 配置示例 | 9 份模板通过官方核心 1.14.12 的 `check`。只运行了检查，没有启动核心 |
| 实验室示例 | 另外符合 1.15.0-beta.7 的官方 schema |
| 隐私扫描 | 没有真实凭据 |
| 真实浏览器 | 71 页 × 7 种宽度（360 到 1440），1188 条断言通过 |

浏览器验收包括：横向溢出、按钮高度、键盘操作、设备切换、概念图与实验室同步、复制成功和失败、首屏锚点位置、窄屏焦点不被遮挡、减少动态效果、关闭脚本、检查器零外发、搜索和 404。

Lighthouse 13.9.1，本地预览：

| 页面 | 设备 | 性能 | 无障碍 | 最佳实践 | SEO |
|---|---|---|---|---|---|
| `/` | 手机 | 89–99（4 次） | 100 | 100 | 100 |
| `/windows/` | 手机 | 88–91（2 次） | 100 | 100 | 100 |
| `/download/` | 手机 | 99 | 100 | 100 | 100 |
| `/config/` | 手机 | 91 | 100 | 100 | 100 |
| `/tools/config-check/` | 手机 | 100 | 100 | 100 | 92 |
| `/`、`/download/` | 桌面 | 100 | 100 | 100 | 100 |

手机端性能分的波动来自首次排版中文文字。首页脚本只用了约 36 毫秒。检查器页禁止联网，Lighthouse 读不到 `robots.txt`，所以 SEO 分数偏低，不影响搜索引擎抓取。

## 独立复核

文章由 7 组代理撰写，2 组对照官方原文复核，改正 20 处。首页、下载中心和实验室由 3 组代理检查事实、代码和指令完成度，再由另外 3 组逐条反驳。成立的问题已修复，只有下面“没有做的”里列出的例外。

## 没有做的

| 项目 | 原因 |
|---|---|
| 真机安装、真实连接、客户端截图 | 没有设备，也没有获准安装或启动软件 |
| Safari、Firefox、读屏软件实测 | 没有测试环境 |
| 六步路线的“已完成”标记 | 指令写明是可选项，做了就要在浏览器里保存状态 |
| 新建 `/download/windows/` 等网址 | 已有同主题页面，新建会互相抢词 |
| 自动更新版本 | 静态站没有后台。更新脚本要人工运行，流程写在[开发说明](../docs/DEVELOPMENT.md) |
| 文章“更新记录” | 功能已经有了，等上线后第一次实质修改再写 |
| Google Play 测试版和 TestFlight 当前的版本号 | 要登录才能看，页面写明没有核对 |

## 等站长决定或补充

1. 审校 2 篇新文章和 11 篇升级过的文章。
2. 部署。步骤在 [MAINTENANCE.md](../docs/MAINTENANCE.md)。
