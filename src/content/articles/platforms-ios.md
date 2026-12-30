---
path: /platforms/ios/
title: "sing-box iPhone 与 iPad 下载安装指南"
description: iPhone 和 iPad 在 App Store 装 sing-box MT，要求 iOS 15 以上和非中国大陆区 Apple 账号。这页写清搜不到时查什么、安装和首次启动的步骤、怎样停用并恢复网络，以及哪些配置字段在 iOS 上无效。
primaryKeyword: sing-box iOS
searchIntent: 在 App Store 搜不到 sing-box，或者装着旧版 sing-box VT，想知道现在该装哪个、配置怎么放进去
category: platform
platforms: [ios]
coreVersionRange: "1.14.x"
guiVersion: "1.14.12"
publishedAt: 2026-12-29
updatedAt: 2026-12-29
verifiedAt: 2026-12-29
author: kevin
verification: source-checked
sources:
  - title: sing-box for Apple platforms（官方文档）
    url: https://sing-box.sagernet.org/en/docs/clients/apple/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: Apple 平台客户端功能（官方文档）
    url: https://sing-box.sagernet.org/en/docs/clients/apple/features/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: App Store 上的 sing-box MT（官方文档给出的链接）
    url: https://apps.apple.com/app/sing-box-mt/id6785326793
    version: "商店显示 1.14.15"
    checkedAt: 2026-12-29
  - title: Apple 客户端源码（核心 v1.14.12 引用的提交，用于核对界面文字）
    url: https://github.com/SagerNet/sing-box-for-apple/tree/a2f5b3c72831aed4189609967dc1190e40d6b8cf
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 图形客户端通用功能（官方文档）
    url: https://sing-box.sagernet.org/en/docs/clients/general/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 更新日志，1.14.0 与 1.14.9 条目（v1.14.12 标签）
    url: https://github.com/SagerNet/sing-box/blob/v1.14.12/docs/changelog.md
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: TUN 入站（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/inbound/tun/
    version: "1.14.12"
    checkedAt: 2026-12-29
related: [/clients/, /subscription/, /config/tun/, /platforms/macos/]
faq:
  - q: 手机上还装着 sing-box VT，要换吗？
    a: 要换。1.14.0 起 Apple 客户端迁到新的开发者账号，以 sing-box MT 重新上架，官方说明旧版用户需要安装新应用。
  - q: App Store 里的版本号为什么和官网的 1.14.12 对不上？
    a: 两边的编号不同步。2026-12-29 商店页面显示 1.14.15，核心稳定版是 1.14.12。想知道核心版本，看应用里“设置”下的“核心”页。
  - q: 普通用户能加入 TestFlight 测试吗？
    a: 名额只给项目赞助者，接受一次性赞助。日常使用装 App Store 版就够了。
  - q: iPhone 上能按应用分流吗？
    a: App Store 版不能。include_package 和 package_name 是 Android 的概念，进程匹配规则也只在 macOS 独立版和 iOS 越狱版可用。可以改用域名、IP 和 [规则集](/config/rule-set/) 分流。
draft: false
---

去 App Store 装 **sing-box MT**，iPhone 和 iPad 用同一个应用，不用选架构。它就是官方文档里说的 SFI，商店页面标的价格是免费。需要 iOS 15.0 或更高版本，以及非中国大陆区的 Apple 账号。如果手机上装的是 sing-box VT，那是旧开发者账号下的版本，要改装新应用。

## 从官方链接进商店，再装

1. 打开系统设置里的“关于本机”，看系统版本。iPhone 要 iOS 15.0 以上，iPad 要 iPadOS 15.0 以上。
2. 用手机浏览器打开 [官方的 Apple 平台页面](https://sing-box.sagernet.org/en/docs/clients/apple/)，点里面的 App Store 链接。从这里进，能避开名字相近的应用。
3. 商店页面应显示名称 sing-box MT，销售方 Metamerism LLC。对不上就退出来，重新从官方页面进。
4. 安装并打开应用。应用自己不带服务器，这时仪表页还没有可用的配置。
5. 仪表页出现“安装网络扩展”（Install Network Extension）时点它，系统会询问是否允许添加 VPN 配置，选择允许。
6. 在“配置”卡片上点加号，可以从文件导入、扫描二维码，或手动创建。
7. 选中这份配置，点启动。第一次先用一份你确定能用的配置。

第 5 到第 7 步的文字取自 1.14.12 对应的客户端源码，本站没有在手机上操作过。应用有简体中文和英文界面，按钮位置可能随版本变化。

装好的标志有两个：“设置”下的“核心”页能看到版本号；启动后仪表页显示运行时间，“日志”页开始有内容。商店里的版本号和核心版本号不同步，以“核心”页为准。

## 搜不到时，按这个顺序核对

| 看到的情况 | 先查什么 |
|---|---|
| 搜“sing-box”只有别的应用 | 名字要写全：sing-box MT。更省事的是从官方文档页的链接进入 |
| 从官方链接打开，提示所在地区不可用 | 当前登录商店的 Apple 账号是哪个国家或地区。官方要求非中国大陆区的账号 |
| 能打开页面，但提示系统不兼容 | 系统版本是否低于 iOS 15.0。先看设备还能不能升级系统 |
| 只找到 sing-box VT 的旧下载记录 | 那是旧应用，官方要求换成 sing-box MT |

官方文档只写了账号要求，没有列出具体在哪些地区上架。要不要更改账号地区由你自己决定，条件和影响以 Apple 的说明为准。

本站不提供共享账号，也不介绍越狱或 IPA 安装。登录别人的账号，对方可能接触到你的设备和数据。来路不明的 IPA 没法确认内容有没有被改过。发布页里的 `SFI` 开头的 deb 文件只给越狱设备用，普通 iPhone 装不了。

## 从 sing-box VT 换到 sing-box MT

1.14.0 发布时，官方把 Apple 平台客户端迁到了新的开发者账号，iOS 和 Apple TV 客户端以 sing-box MT 的名字重新上架。对系统来说，这是两个不同的应用，旧应用不会自动变成新应用。

官方文档没有说明 iOS 上的旧配置能否带到新应用，只给了 macOS 独立版的迁移命令。稳妥的顺序是：

1. 打开旧应用，把每份本地配置的 JSON 内容存到别处，远程配置记下网址。
2. 停掉旧应用的 VPN。
3. 安装 sing-box MT，先导入一份配置，确认能启动。
4. 新应用用着没问题，再删除旧应用。

保存远程配置的网址时，把它当密码对待。拿到这个网址的人通常也能拿到里面的服务器资料。

> **版本** 1.14 移除了旧的 DNS 服务器写法。旧应用里能跑的配置，换到 sing-box MT 之后可能报错，先看 [DNS 配置的新格式](/config/dns/)。

## 三种配置来源，iCloud 是 Apple 独有的

| 类型 | 内容放在哪里 | 能否在应用里编辑 | 适合 |
|---|---|---|---|
| 本地 | 手机上 | 能 | 自己写的、不常变的配置 |
| iCloud | iCloud 里的 sing-box 文件夹 | 能 | 同一账号的多台 Apple 设备共用 |
| 远程 | 一个网址 | 提供查看，编辑要改来源 | 服务商或自己服务器托管的配置 |

iCloud 配置的好处是可以在 Mac 上用熟悉的编辑器改文件，手机把 iCloud 当作更新来源。代价是改错一个逗号，几台设备会一起受影响。修改前先复制一份，再对照 [配置文件的结构说明](/config/structure/) 检查括号和逗号。

远程配置默认每 60 分钟自动更新，支持 HTTP Basic 认证，也就是访问网址时附带用户名和密码。服务商给的如果是节点链接或 Clash 格式，导入会失败，判断方法在 [理解订阅格式](/subscription/)。

## 停止，并回到原来的网络

SFI 通过苹果的 NetworkExtension 框架运行，所以停用也分应用和系统两层。

1. 在应用的仪表页停止服务。按 1.14.12 的源码，这一步会同时关掉系统里的自动连接，VPN 不会马上又连回来。
2. 如果你开过“设置”里的“按需启动”，把模式改成“已禁用”。它有一个“始终启动”（Always On）选项，作用是在任何网络上都自动连接 VPN。留着它，下次启动服务后又会生效。
3. 看状态栏的 VPN 图标是否消失，再打开一个平时能用的网页。
4. 仍不正常，到系统的 VPN 设置里删除 sing-box 添加的那一项。以后想再用，应用会重新要求安装网络扩展。

删掉应用之前先备份本地配置。官方文档没有说明删除后数据能不能找回。

## 开了“包括所有网络”之后的两种异常

这个选项在“设置”的“隧道”页，开关直接写着 `includeAllNetworks`，官方功能页叫 Include All Networks。作用是把局域网和蜂窝服务的流量也纳入代理。

打开后如果投屏、打印机或运营商功能出现异常，先关掉它对比。它还会改变 TUN 协议栈：客户端的说明写着，默认值变成 `gvisor`，`system` 和 `mixed` 都不能用。配置里写死了 `stack` 的，启动失败时先查这一条。

## 从电脑搬配置到 iPhone，先查这些字段

很多“电脑上能用、手机上不行”的情况出在平台限制。官方功能表的结论整理如下：

| 写法 | iOS（App Store 版） |
|---|---|
| TUN 的 `address`、`mtu`、`auto_route`、`stack`、`platform` | 支持 |
| TUN 的 `route_address`、`route_exclude_address` | 支持 |
| TUN 的 `interface_name` | 不支持，由系统管理 |
| TUN 的 `strict_route` | 没有实现 |
| `include_interface`、`include_uid`、`include_package` 及对应的 exclude 字段 | 没有实现 |
| 规则里的 `process_name`、`process_path`、`process_path_regex`、`user`、`user_id` | 不支持，仅 macOS 独立版和越狱版可用 |
| 规则里的 `package_name`、`package_name_regex` | 不支持 |
| 规则里的 `wifi_ssid`、`wifi_bssid` | 支持 |

官方这张表仍用 `inet4_address`、`inet6_route_address` 之类的旧名字。这些字段在 1.10.0 合并成了 `address` 和 `route_address`，旧名在 1.12.0 移除，新配置要写合并后的名字。

另外有两条不在表里的限制。`route_address_set` 在 Apple 和 Android 图形客户端上不起作用，因为它们处理不了大量路由。`loopback_address` 从 1.14.9 起被 App Store 版拒绝，配置里有它就要删掉。

## 启动失败时去哪里看原因

先看弹出的提示，再看“日志”页。应用崩溃过的话，记录在“工具”下的“崩溃报告”。官方功能页写的位置是 `Settings` 里的 `View Service Log`，但 1.14.12 的客户端源码里已经没有这个入口。

读日志时先找第一条带 `error` 或 `fatal` 的内容，后面的报错常常是它引起的。如果提示某个字段不认识，多半是版本不匹配或字段拼错。如果服务能启动而网页打不开，问题在解析或连接阶段，换一份最小配置对比，比反复重装应用有用。向别人求助前，把日志里的服务器地址、UUID 和密码遮掉。
