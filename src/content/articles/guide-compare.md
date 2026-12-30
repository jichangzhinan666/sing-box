---
path: /guide/compare/
title: "sing-box、Clash 与 VPN 有什么区别？"
description: 用一张表对照 sing-box、Clash 和 VPN：各是什么、带不带服务器、能接管哪些流量、配置能否互换、该信任谁，并解释 TUN 和手机上的 VPN 图标分别代表什么，最后按手里有的东西来选。
primaryKeyword: sing-box 与 Clash、VPN 的区别
searchIntent: 听说过 Clash 和 VPN，分不清它们和 sing-box 是什么关系，想知道自己该用哪个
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
  - title: 配置引言（官方文档）
    url: https://sing-box.sagernet.org/en/docs/configuration/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 客户端手册，接入方式与虚拟网卡（官方文档）
    url: https://sing-box.sagernet.org/en/docs/manual/proxy/client/
    version: "2026-12-29 的页面"
    checkedAt: 2026-12-29
  - title: 更新日志，1.14.0 的 OpenVPN 与 OpenConnect 端点（官方文档）
    url: https://sing-box.sagernet.org/en/docs/changelog/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: Android 客户端特性，前台服务与 VpnService（官方文档）
    url: https://sing-box.sagernet.org/en/docs/clients/android/features/
    version: "2026-12-29 的页面"
    checkedAt: 2026-12-29
  - title: Apple 客户端特性，NetworkExtension（官方文档）
    url: https://sing-box.sagernet.org/en/docs/clients/apple/features/
    version: "2026-12-29 的页面"
    checkedAt: 2026-12-29
  - title: 图形客户端通用说明，远程配置（官方文档）
    url: https://sing-box.sagernet.org/en/docs/clients/general/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: mihomo 仓库说明，功能与致谢（GitHub）
    url: https://github.com/MetaCubeX/mihomo
    version: "2026-12-29 的页面"
    checkedAt: 2026-12-29
  - title: mihomo 文档，配置语法
    url: https://wiki.metacubex.one/handbook/syntax/
    version: "2026-12-29 的页面"
    checkedAt: 2026-12-29
  - title: mihomo 文档，出站代理
    url: https://wiki.metacubex.one/config/proxies/
    version: "2026-12-29 的页面"
    checkedAt: 2026-12-29
  - title: mihomo 文档，Tun
    url: https://wiki.metacubex.one/config/inbound/tun/
    version: "2026-12-29 的页面"
    checkedAt: 2026-12-29
  - title: mihomo 文档，三方工具与客户端
    url: https://wiki.metacubex.one/startup/client/client/
    version: "2026-12-29 的页面"
    checkedAt: 2026-12-29
  - title: VPN（Android 开发者文档）
    url: https://developer.android.com/develop/connectivity/vpn
    version: "2026-12-29 的页面"
    checkedAt: 2026-12-29
  - title: Apple 设备的 VPN 概览（Apple 部署指南）
    url: https://support.apple.com/guide/deployment/vpn-overview-depae3d361d0/web
    version: "2026-12-29 的页面"
    checkedAt: 2026-12-29
related: [/guide/start/, /subscription/format-compare/, /config/tun/, /clients/]
faq:
  - q: "sing-box 和 Clash 能同时开着吗？"
    a: "不建议。两边可能抢同一个本机端口，都开 TUN 时还会争着接管系统路由。Android 同一用户同时只允许一个 VPN 服务，后启动的会让先前的停下。换着用时，先停一个，再开另一个。"
  - q: "名字里带 Clash 的客户端，都是同一个软件吗？"
    a: "不是。mihomo 文档列出了许多使用其内核的第三方客户端，并说明这些软件的开发不由它控制。界面问题找客户端作者，版本和维护状态也要分别查看。"
  - q: "装了 sing-box，还要另外买 VPN 吗？"
    a: "看你要做什么。学习配置、管理本机流量不用买任何东西。想让流量经过别处的服务器，需要一个你有权使用的服务，可以自己搭建，也可以由单位或服务商提供。"
draft: false
---

sing-box 是一个处理网络流量的软件。Clash 现在多指另一套软件和它的配置格式。VPN 则是一个大词，可以指连接协议、系统功能，也可以指一项付费服务。三者不在同一层，所以问“哪个更好”往往没有答案，先弄清手里的东西属于哪一层。

## 先看对照表

Clash 一栏以 mihomo 为例，它的文档公开，也是许多 Clash 客户端使用的内核。

| | sing-box | Clash 系软件 | VPN 协议 | 商业 VPN 服务 |
|---|---|---|---|---|
| 是什么 | 通用代理平台，含核心和官方客户端 | 按规则转发流量的内核，加上各家客户端 | 设备与网络之间建立隧道的方法，如 WireGuard、OpenVPN | 公司提供的服务器、账号和应用 |
| 带服务器吗 | 不带 | 不带，要在配置里填写 | 协议只是约定，两端要自己准备 | 带，这是付费的主要内容 |
| 能接管哪些流量 | 看入站：本机端口或 TUN | 看入站：代理端口或 Tun | 看客户端的路由设置 | 看它的应用怎样设计 |
| 配置格式 | 自己的 JSON | 自己的 YAML | 各协议不同 | 多由应用代管 |
| 要信任谁 | 软件来源、配置提供者、服务器运营者 | 同左，另加客户端作者 | 对端网络的管理者 | 这家公司 |

表里的“信任”很实际。服务器运营者能看到你的连接去了哪些地址。配置提供者决定流量走哪条路、域名交给谁解析。用远程配置时，官方客户端默认每 60 分钟更新一次，对方改了内容，你这边也会跟着变。

## sing-box 和 Clash 是两个项目

两者要解决的问题接近：都能在本机接收流量，按域名、IP 或进程匹配规则，再交给不同的出口，也都有内置的 DNS 功能。

它们也互相借鉴。sing-box 的手册写明，它的 TUN 入站继承并发展自 clash-premium。mihomo 的仓库致谢里，同时列出了 Dreamacro/clash 和 SagerNet/sing-box。

代码和配置则各走各的。sing-box 读取 JSON，顶层是 `inbounds`、`outbounds`、`route` 这些键。mihomo 使用 YAML，节点写在 `proxies` 里。把一边的文件放进另一边，程序认不出来。各部分怎样对应、转换时会丢什么，见[订阅格式对照](/subscription/format-compare/)。

“支持 Clash”和“支持 sing-box”因此是两句话。服务商只写了前一句，就再问一句有没有 sing-box 的 JSON 配置。

## VPN 这个词有三种意思

**一类协议。** WireGuard、OpenVPN、IKEv2 属于这一类。它们在设备和另一个网络之间建立隧道，公司远程办公常用。sing-box 也能参与其中：1.14 可以用端点连接 WireGuard、OpenVPN 和 OpenConnect 服务器。

**系统里的一个接口。** 手机系统给应用留了接管流量的入口，Android 上叫 VpnService，Apple 平台上是 NetworkExtension。sing-box 的手机客户端通过它们实现 TUN。应用用了这个接口，系统就把它显示成 VPN，不管背后是什么协议。

**一项商业服务。** 广告里的“某某 VPN”通常是这种，买到的是服务器和账号。

聊天时先问清对方说的是哪一种，很多争论就没有了。

## TUN 只负责把流量交过来

TUN 是软件在系统里建的一块虚拟网卡。系统把数据包送到这块网卡，sing-box 就能处理那些不会读取代理设置的程序。

它的工作到此为止。流量接下来怎么走，由路由和出站决定：

- 走 `direct` 出站，流量照常直接连接目标，TUN 没有多加一层加密。
- 走代理或隧道出站，这一段有没有加密，要看所用协议和它的设置。
- 网站本身用了 HTTPS，网页内容原本就是加密的，与 TUN 无关。

匿名更谈不上。换了出口，网站看到的来源地址会变，但你登录的账号和浏览器特征仍然能认出你。各平台的限制和字段见[TUN 与其他接入方式](/config/tun/)。

## 手机上出现 VPN 图标，说明什么

它说明有应用正在使用系统的 VPN 接口。按 Android 开发者文档，状态栏的钥匙图标表示有一个活动的 VPN 连接。

它没有告诉你这些事：

- 是否连上了代理服务器。配置启用了 TUN，哪怕全是直连，图标照样会出现。
- 流量有没有额外加密。
- 哪些应用被排除在外。

反过来，没有图标也不等于没有运行。SFA 是 sing-box 的 Android 客户端，配置不需要 TUN 时，它可以只用普通的前台服务运行。

> **安全** 同意系统的 VPN 请求，等于允许这个应用处理你的网络流量。没有主动启动任何软件却看到请求，先拒绝，再查是哪个应用发起的。

## 按手里有什么来选

| 你的情况 | 合适的做法 |
|---|---|
| 单位给了 VPN 账号或配置文件 | 用管理员指定的客户端，不要自行更换 |
| 服务商提供 sing-box 的 JSON 配置 | 用 sing-box 官方客户端 |
| 服务商只提供 Clash 配置 | 用它写明支持的客户端，或向它要 sing-box 格式 |
| 自己有服务器，想细管每类流量 | 两类软件都行，看你更习惯哪种配置写法 |
| 只想登录就用，不想看配置 | 由服务方维护应用的服务更省心，先读它的隐私政策 |
| 现在用的软件一切正常 | 不必为了换而换 |

选定 sing-box，下一步是[按设备挑客户端](/clients/)。还不清楚核心、客户端和配置怎样配合，先看[sing-box 是什么](/guide/start/)。
