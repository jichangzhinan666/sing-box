---
path: /clients/
title: "sing-box 客户端怎么选：图形客户端还是命令行核心"
description: 按系统、架构、图形或命令行、版本、渠道五步选定 sing-box 客户端。附 Windows、Linux、Android、iOS、macOS 官方客户端与系统要求对照，以及辨认第三方软件和内嵌核心版本的方法。
primaryKeyword: sing-box GUI、客户端
searchIntent: 搜到好几个名字带 sing-box 的软件，想知道哪些是官方的、彼此有什么区别
category: guide
platforms: [windows, macos, linux, android, ios, tvos]
coreVersionRange: "1.14.x"
guiVersion: "1.14.12"
publishedAt: 2026-12-29
updatedAt: 2026-12-29
verifiedAt: 2026-12-29
author: kevin
verification: source-checked
sources:
  - title: 图形界面客户端（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/clients/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 图形客户端通用说明（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/clients/general/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: sing-box for Desktop（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/clients/desktop/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: sing-box for Apple platforms（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/clients/apple/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: sing-box for Android（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/clients/android/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 支持渠道（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/support/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 更新日志（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/changelog/
    version: "1.14.12 / 1.15.0-beta.7"
    checkedAt: 2026-12-29
  - title: sing-box 1.14.12 发布页（GitHub）
    url: https://github.com/SagerNet/sing-box/releases/tag/v1.14.12
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 首页，许可说明部分（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: Android 客户端构建配置，最低系统版本部分（GitHub）
    url: https://github.com/SagerNet/sing-box-for-android/blob/8565ad8b50d0823dcc03d888f64ca5bc9202c418/app/build.gradle.kts
    version: "1.14.12"
    checkedAt: 2026-12-29
related: [/download/, /windows/, /platforms/android/, /platforms/ios/]
faq:
  - q: "其他支持 sing-box 核心的软件算官方客户端吗？"
    a: "不算。官方客户端清单里只有 Android、Apple 平台和 Desktop 三个系列。清单以外的软件由各自团队维护，更新节奏和支持渠道也由他们决定。"
  - q: "SFA、SFI、SFM、SFW 分别是什么？"
    a: "它们是官方图形客户端的简称：SFA 对应 Android，SFI 对应 iPhone 和 iPad，SFM 对应 macOS，SFW 对应 Windows。另外 SFL 是 Linux，SFT 是 Apple tvOS。"
  - q: "同一份配置能在所有客户端里通用吗？"
    a: "结构通用，效果不保证相同。各客户端内嵌的核心版本可能不同，手机系统也不支持部分 TUN 和进程匹配字段。换设备前先核对版本和平台限制。"
draft: false
---

sing-box 核心负责处理连接，没有窗口。图形客户端把核心包在界面里，方便导入配置、启停和查看状态。名字里带 sing-box 或自称使用 sing-box 的软件有很多，由官方项目维护的只有 Android、Apple 平台和 Desktop 三个系列。

## 按这五步选，每步只定一件事

1. **看系统和版本。** 确认设备是什么系统，版本是否达到[下文对照表](#五个平台的官方客户端对照)的要求。
2. **看处理器架构。** Windows 和 Linux 分 x64 与 arm64。Mac 分 Apple 芯片和 Intel，不确定就用 Universal 包。Android 只有自己下载 APK 时才要选，不确定可用 `universal` 包。iPhone 和 iPad 从 App Store 安装，不用选。
3. **定图形还是命令行。** 想用窗口导入配置、启停和查看状态，选图形客户端，手机和平板也选它。要在服务器上长期运行、写脚本或只检查配置，选命令行核心。32 位的 Windows 和 Linux，以及早于 2004 的 Windows 10，不在官方桌面客户端的支持范围内，改用核心。
4. **选稳定版。** 截至 2026-12-29 是 1.14.12。版本号里带 `alpha`、`beta` 或 `rc` 的是预发布版，两者的取舍见[稳定版与 Beta 怎么选](/guide/stable-or-beta/)。
5. **选渠道。** 从[下载中心](/download/)进入官方发布页、应用商店或软件源。

选定以后，按设备看安装步骤：[Windows](/windows/)、[Android](/platforms/android/)、[iPhone 与 iPad](/platforms/ios/)、[macOS](/platforms/macos/)、[Linux](/platforms/linux/)。

## 三类软件，责任各不相同

| 类别 | 谁维护 | 你会看到什么 | 出问题找谁 |
|---|---|---|---|
| 核心 | 官方项目 SagerNet/sing-box | 命令行程序，读取 JSON 配置 | 官方支持页列出的 GitHub Issues |
| 官方图形客户端 | 同一官方团队（文档署名 Project S） | 各平台应用，能直接运行 sing-box 配置 | 同上 |
| 第三方客户端 | 各自的团队 | 自有界面，可能支持多种核心或订阅格式 | 该项目自己的渠道 |

核心和客户端的关系像发动机和整车。单独下载核心也能用，只是所有操作都要靠命令和配置文件。装了官方客户端，就不必再装核心，因为它已经带了一份。

配置则是另一件东西。核心和客户端都不附带服务器，配置要由你自己写，或由你使用的服务提供。安装软件不需要先有订阅。各部分怎样配合，见[核心、客户端与请求流向](/guide/start/)。

## 五个平台的官方客户端对照

| 平台 | 官方客户端 | 系统要求 | 获取渠道 |
|---|---|---|---|
| Windows | sing-box for Desktop（SFW） | Windows 10 2004 以上，x64 或 arm64 | GitHub Releases |
| Linux | sing-box for Desktop（SFL） | x64 或 arm64 | GitHub Releases、官方软件源（包名 `sfl`） |
| Android | sing-box for Android（SFA） | Android 5.0 以上，低于 7.0 要用 `legacy-android-5` 包 | Google Play、F-Droid、GitHub Releases |
| iPhone、iPad | SFI，商店名称 sing-box MT | iOS 15.0 以上 | App Store；TestFlight 仅限赞助者 |
| macOS | SFM 独立版 | macOS 13.0 以上 | GitHub Releases、Homebrew cask |

Apple tvOS 也有官方客户端 SFT，要求 tvOS 17.0 以上，从 App Store 获取。

几处容易看错：

- App Store 版需要中国大陆以外地区的 Apple 账号。旧的 sing-box VT 不会自动变成新应用，官方要求旧用户安装新的 sing-box MT。
- macOS 客户端不在 Mac App Store。Homebrew 里的 `sfm` 是图形客户端，`sing-box` 是命令行核心。
- Windows 与 Linux 的桌面客户端从 1.14.10 起不再提供 32 位安装包，命令行核心仍有 32 位版本。
- Linux 桌面客户端的软件包从 1.14.5 起改名为 `sfl`，不再占用 `/usr/bin/sing-box`。装过旧桌面包的人，要先卸载一次名为 `sing-box` 的旧包。

> **版本** 从 1.15.0-beta.2 起，预发布通道提供一套新的原生 Windows 客户端，安装包同样以 `SFW` 开头，下载时要看清版本号。日常使用仍以 1.14 稳定版为准。

## 官方客户端之间哪些地方一样

官方有一份通用说明，约定各平台图形客户端都该具备的功能。知道这份约定，换平台时就不用从头摸索：

- 配置分为本地、远程两种，Apple 平台多一种 iCloud 来源。
- 远程配置默认每 60 分钟更新一次，也能通过专用链接导入。
- 运行时提供仪表板，显示内存、连接和流量；配置里有选择器或测速分组时，可以查看和切换。
- 显示当前 sing-box 版本。

不同之处主要来自系统限制。例如 Android 可以按应用选择是否走代理，App Store 版的 iPhone 客户端做不到。Google Play 版的 Android 客户端要用这项功能，还需要 Shizuku、Root 或 Xposed。进程名匹配在 Android 客户端上没有权限使用。字段支持表在 Android 和 Apple 客户端各自的特性页里。

## 官方怎样看待第三方项目

官方客户端页面写明，那里没有列出某些声称使用 sing-box 或拿它当卖点的第三方项目。官方的理由是，这类项目的维护者主要想吸引更多用户，界面虽然好用，代码质量通常较差，还带有广告。

这是官方对这一类项目的整体评价，没有点名，也没有逐个给出检测结果。我们据此只能得出两点：第三方客户端没有官方背书；想用某一个，需要单独了解它。可以从这些公开信息看起：

1. 有没有公开的源代码仓库，最近是否还在更新。
2. 发布说明里有没有写所用的 sing-box 版本。
3. 下载来源是否固定，安装包能否核对校验值。
4. 是否会把你的配置转换成自己的格式，能否看到转换后的结果。
5. 有没有广告、额外账号要求或不相关的权限。

已经在用某个第三方客户端且一切正常，可以继续用。记下它内嵌的核心版本，教程对不上时先核对这个数字。

官方许可说明还要求，衍生作品未经同意不得使用 sing-box 的名称，也不得暗示与它有关联。因此，软件名里出现 sing-box，本身不能证明它是官方产品。

## 怎样判断客户端内嵌了哪个核心版本

客户端版本号和核心版本号不一定相同，教程里说的“1.14”通常指核心。按下面的顺序确认：

**官方图形客户端**：通用说明要求界面显示当前的 sing-box 版本，找到这个数字即可。具体位置随平台和版本而变。官方安装包跟着核心一起发布，`SFW-1.14.12-x64.exe` 这样的文件名也直接写出了版本。

**命令行核心**：用查看版本的命令，步骤见 [Windows CLI 工作流](/windows/cli/)，其他系统的命令相同。

**第三方客户端**：先看“关于”页面，再查该版本的发布说明。有些项目会自行修改核心，这时即使写着相同的版本号，行为也可能有差别。

三处都查不到，就按“版本未知”处理，不要靠猜。可以让它加载一份只有几行的简单配置，再逐步加入需要的字段。遇到“未知字段”一类的报错，可能是字段拼错，可能是核心太旧还不认识它，也可能是这个旧字段已被移除；提示某字段已弃用，则说明配置写法比核心旧。逐项判断的办法见[为什么配置校验失败](/troubleshooting/invalid-config/)。
