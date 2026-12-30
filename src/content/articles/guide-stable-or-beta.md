---
path: /guide/stable-or-beta/
title: "sing-box 稳定版与 Beta 怎么选？"
description: 新手选稳定版 1.14.12。这页说明 alpha 和 beta 是什么，1.15 预发布版改了哪些会影响你的地方，1.14 的配置换过去可能怎样报错，以及试用前怎么备份、检查、并存和退回。
primaryKeyword: sing-box 稳定版、Beta
searchIntent: 看到发布页同时有 1.14 和 1.15 beta，不知道该装哪个，或想试 Beta 又怕配置用不了
category: guide
platforms: [windows, macos, linux, android, ios]
coreVersionRange: "1.14.x"
guiVersion: null
publishedAt: 2026-12-29
updatedAt: 2026-12-29
verifiedAt: 2026-12-29
author: kevin
verification: source-checked
sources:
  - title: 更新日志（官方文档）
    url: https://sing-box.sagernet.org/en/docs/changelog/
    version: "1.14.12 / 1.15.0-beta.7"
    checkedAt: 2026-12-29
  - title: 迁移指南，1.15.0 与 1.14.0 部分（官方文档）
    url: https://sing-box.sagernet.org/en/docs/migration/
    version: "1.15.0-beta.7"
    checkedAt: 2026-12-29
  - title: 弃用功能列表（官方文档）
    url: https://sing-box.sagernet.org/en/docs/deprecated/
    version: "1.15.0-beta.7"
    checkedAt: 2026-12-29
  - title: 弃用提示的处理逻辑（官方源码，v1.15.0-beta.7 标签）
    url: https://github.com/SagerNet/sing-box/tree/v1.15.0-beta.7/experimental/deprecated
    version: "1.15.0-beta.7"
    checkedAt: 2026-12-29
  - title: 检查命令 cmd_check.go（官方源码，v1.15.0-beta.7 标签）
    url: https://github.com/SagerNet/sing-box/blob/v1.15.0-beta.7/cmd/sing-box/cmd_check.go
    version: "1.15.0-beta.7"
    checkedAt: 2026-12-29
  - title: 远程规则集 rule_set_remote.go（官方源码，v1.15.0-beta.7 标签）
    url: https://github.com/SagerNet/sing-box/blob/v1.15.0-beta.7/route/rule/rule_set_remote.go
    version: "1.15.0-beta.7"
    checkedAt: 2026-12-29
  - title: 原生 Windows 客户端源码，安装器部分（GitHub）
    url: https://github.com/SagerNet/sing-box-for-windows/tree/dev/Installer
    version: "2026-12-29 的 dev 分支"
    checkedAt: 2026-12-29
  - title: 包管理器安装（官方文档）
    url: https://sing-box.sagernet.org/en/docs/installation/package-manager/
    version: "2026-12-29 的页面"
    checkedAt: 2026-12-29
  - title: Android 客户端（官方文档）
    url: https://sing-box.sagernet.org/en/docs/clients/android/
    version: "2026-12-29 的页面"
    checkedAt: 2026-12-29
  - title: Apple 平台客户端（官方文档）
    url: https://sing-box.sagernet.org/en/docs/clients/apple/
    version: "2026-12-29 的页面"
    checkedAt: 2026-12-29
  - title: sing-box for Desktop（官方文档）
    url: https://sing-box.sagernet.org/en/docs/clients/desktop/
    version: "2026-12-29 的页面"
    checkedAt: 2026-12-29
  - title: 1.15.0-beta.7 发布页（GitHub）
    url: https://github.com/SagerNet/sing-box/releases/tag/v1.15.0-beta.7
    version: "1.15.0-beta.7"
    checkedAt: 2026-12-29
  - title: 应用版本号与降级保护（Android 开发者文档）
    url: https://developer.android.com/studio/publish/versioning
    version: "2026-12-29 的页面"
    checkedAt: 2026-12-29
related: [/updates/, /migration/, /download/, /troubleshooting/invalid-config/]
faq:
  - q: "已经到 beta.7 了，1.15 是不是快出正式版了？"
    a: "官方没有公布日期，编号也推不出来。2026-12-28 的 beta.7 还在加入新的端点类型，说明功能仍在增加。以更新日志里出现 1.15.0 稳定版条目为准。"
  - q: "官网文档里写着的字段，我的稳定版为什么不认？"
    a: "在线文档已经包含 1.15 的内容。先看字段旁边标注的起始版本，写着自 1.15.0 起的，1.14 用不了。例如 WireGuard 对端的 tag 就只在预发布版里有。"
  - q: "服务商给的远程配置，能直接放进 Beta 里用吗？"
    a: "先问对方是否支持 1.15。远程配置的内容由对方维护，你在本机改好的副本不会影响下一次更新。对方只支持 1.14，就继续用稳定版。"
draft: false
---

第一次用 sing-box，或者设备每天都要靠它上网，就装稳定版。2026-12-29 的稳定版是 1.14.12。只有两种情况值得看 Beta：你需要的功能只在 1.15 里有，或者你愿意试错并向官方反馈。

## alpha 和 beta 是什么

版本号带 `alpha`、`beta` 或 `rc` 的都是预发布版，GitHub 发布页会标上 Pre-release。1.15 从 9 月 4 日的 alpha.1 开始，12 月 12 日进入 beta，目前到 1.15.0-beta.7。官方文档没有写明两者的界线，按惯例 alpha 更早，改动更大。

进入 beta 也不代表字段已经定型。beta.5 就把 MASQUE 客户端的 `capsule_include_context_id` 换成了 `disable_capsule_context_id`。用预发布版，要准备好每次更新都重新检查配置。

## 1.15 目前改了什么，影响谁

下面只挑普通用户可能碰到的六项，逐个版本的摘要在[版本记录](/updates/)。

| 变化 | 影响谁 |
|---|---|
| TUN 换成项目自己的 TCP/IP 协议栈，官方称性能、能耗和内存占用都有改善；`stack` 字段弃用 | 所有使用 TUN 的人 |
| 新的原生 Windows 客户端，从 beta.2 起提供 | Windows 用户，界面和 1.14 不是同一套程序 |
| Android 完整支持 `auto_redirect` | 有 Root 权限的手机，其他人用不到 |
| HTTP 代理出站默认先用 HTTP/2，不行再退回 HTTP/1.1 | 上游是 HTTP 代理的人 |
| WireGuard 可以同时连接多个对端，`allowed_ips` 弃用 | 配置里有多个 WireGuard 对端的人 |
| 新增 IKEv2、SSTP、MASQUE、NetBird 端点 | 要连接这几类网络的人 |

没有一项对得上你的需要，就不用换。

## 1.14 的配置换到 1.15，会遇到两类问题

**1.15 新弃用的写法，目前只会警告。** TUN 的 `stack`、TLS 分片的布尔写法、WireGuard 的 `allowed_ips` 都属于这类，计划在 1.17.0 移除。

**1.14 已经弃用的写法，多数会让命令行核心默认拒绝启动。** 它们计划在 1.16.0 移除。按 beta.7 的源码，离移除只差一个次版本时，核心会报错退出。常见的有：

- 远程规则集用了 `download_detour`。
- 有远程规则集，却没有定义 `http_clients`，规则集里也没写 `http_client`。在 1.14 里这只是一条警告，容易漏看。
- `dns.independent_cache` 和 `cache_file.store_rdrc`。
- DNS 规则里不带 `match_response` 的 `ip_cidr`、`ip_is_private`，或者这样引用只含 IP 段的规则集。

这些新写法 1.14 就已支持，可以先在稳定版上改好，以后升级也省事。逐项的旧写法和新写法见[版本迁移对照](/migration/)。图形客户端对弃用写法的处理可能不同。

> **注意** 按 1.15 新写法改过的配置，不一定能拿回 1.14 用。1.14 的分片字段只接受 `true` 或 `false`，也不认识 WireGuard 对端的 `tag`。删掉 `stack` 则没有这个问题。

## 试用之前，先做这四步

1. **备份。** 把正在用的配置另存一份，文件名写上 1.14.12。远程配置也复制一份内容。旧安装包一起留着。
2. **单独放一份 1.15 核心。** 从官方发布页下载命令行核心，解压到新文件夹，不要覆盖旧程序。
3. **用副本检查。** 把配置副本放进新文件夹，再运行 `check`。Windows 上可以这样写，路径换成你自己的：

```powershell
C:\sing-box-beta\sing-box.exe version
C:\sing-box-beta\sing-box.exe check -c "C:\sing-box-beta\config.json"
```

4. **停掉旧版，再短时间运行新版。** `check` 只创建实例，不启动。按源码，`download_detour`、缺少 `http_clients`、DNS 旧地址筛选这几项，要到启动时才会报出来。所以检查通过后，还要看启动日志里的第一条错误。

选一个断网也不耽误事的时间。远程服务器和路由器不要拿来试，除非你有不依赖网络的登录方式。

## 能不能并存，怎么退回

| 平台 | 并存 | 退回稳定版 |
|---|---|---|
| 命令行核心 | 可以分文件夹存放，不要同时运行 | 停掉新版，用旧程序加旧配置启动 |
| Windows 客户端 | 按安装器源码，新客户端会替换旧客户端，并接手旧数据 | 官方没有说明能否直接退回，先另存配置，再考虑卸载重装 |
| Linux 软件包 | `sing-box` 和 `sing-box-testing` 只能装一个 | 装回稳定版的包，再放回旧配置 |
| Android | 同一个应用，只能留一个版本 | 系统不允许用低版本覆盖高版本，通常要先卸载 |
| macOS、iPhone、iPad | 官方文档没有说明 | 官方文档没有说明，先把配置另存到应用外 |

卸载可能连同应用里的配置一起删掉，备份要放在应用外面。退回时程序和配置一起换，只换其中一个容易报错。

## 各平台从哪里拿测试版

| 平台 | 官方测试渠道 |
|---|---|
| Android | Google Play 测试版，或 GitHub 的预发布页 |
| iPhone、iPad、Apple TV | TestFlight，名额只给赞助者，接受一次性赞助 |
| macOS | GitHub 预发布页里 `SFM` 开头的 pkg |
| Windows | GitHub 预发布页里 `SFW` 开头的安装包 |
| Linux | 官方软件源的 `sing-box-testing`，桌面客户端是 `sfl-testing` |

Google Play 和 TestFlight 当前放的是哪个测试版本，官方文档没有写，安装前看商店页面。稳定版和预发布版的文件名很像，下载时认准有没有 `beta`。稳定版的入口集中在[下载页](/download/)。

## 稳定版什么时候升级

**同一条线的小版本**，例如 1.14.11 到 1.14.12，多数是修复。看一眼更新日志，备份后就可以升。小版本偶尔也会删东西：1.14.10 移除了 CCM 和 OCM 服务，还停掉了 32 位桌面客户端。

**换到下一条线**，也就是将来的 1.15.0 稳定版，不用抢在当天。先等三件事都满足：

- 配置里已经没有计划在 1.16.0 移除的写法。
- 服务商确认它的配置支持 1.15。
- 新版核心的检查和启动都没有报错。

1.14 会维护到什么时候，官方文档没有说明。遇到与安全有关的修复，不要拖。
