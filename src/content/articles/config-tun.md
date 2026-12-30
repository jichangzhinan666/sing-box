---
path: /config/tun/
title: TUN 与其他接入方式
description: 解释 sing-box TUN 在哪一层接入流量，address、auto_route、strict_route、dns_mode、stack 与排除网段各管什么，各平台支持到什么程度，以及哪些场景不需要 TUN。
primaryKeyword: sing-box TUN 模式
searchIntent: 看到配置里的 tun 入站，想弄懂每个字段的作用和在自己系统上的差别
category: config
platforms: [windows, macos, linux, android, ios]
coreVersionRange: "1.14.x"
guiVersion: null
publishedAt: 2026-12-29
updatedAt: 2026-12-29
verifiedAt: 2026-12-29
author: kevin
verification: source-checked
sources:
  - title: TUN 入站（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/inbound/tun/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 客户端手册（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/manual/proxy/client/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: Android 客户端特性（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/clients/android/features/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: Apple 客户端特性（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/clients/apple/features/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 1.15.0-beta.7 官方 schema（GitHub 标签）
    url: https://github.com/SagerNet/sing-box/blob/v1.15.0-beta.7/docs/schema.json
    version: "1.15.0-beta.7"
    checkedAt: 2026-12-29
related: [/windows/tun/, /config/inbounds/, /config/route/, /config/dns/]
faq:
  - q: "TUN 模式是不是比系统代理更快？"
    a: "官方文档没有给出这样的对比。TUN 的优势在覆盖范围，它能接住不读代理设置的程序和 UDP 流量。速度还取决于线路、协议和设备，不能只凭接入方式判断。"
  - q: "旧教程里的 inet4_address 为什么报错？"
    a: "它在 1.10.0 弃用、1.12.0 移除。把原来的 IPv4 和 IPv6 地址一起写进 address 数组即可，其他旧字段可以查[版本迁移](/migration/)。"
draft: false
---

TUN 是 sing-box 的一种入站。它在系统里创建一块虚拟网卡，从 IP 层接住数据包，再还原成 TCP 和 UDP 连接交给路由处理。程序不需要支持代理，只要流量按系统路由走到这块网卡，就会进入 sing-box。

## 它和监听端口的入站差在哪一层

`mixed`、`socks`、`http` 这类入站打开一个端口，等程序主动连过来。TUN 等在系统的网络出口，程序并不知道它的存在。

官方手册把代理客户端的接入办法分成三类：系统代理、防火墙重定向和虚拟网卡。三者的取舍如下：

| 接入方式 | sing-box 里对应的写法 | 覆盖范围 | 代价 |
|---|---|---|---|
| 系统代理 | `mixed` 或 `http` 加 `set_system_proxy` | 会读代理设置的程序，只含 TCP | 改动小，漏掉的程序多 |
| 防火墙重定向 | `redirect`（Linux、macOS）、`tproxy`（仅 Linux） | 由防火墙规则决定 | 要自己维护规则 |
| 虚拟网卡 | `tun` | 按路由进入网卡的流量 | 需要系统权限，会改路由 |

其他入站类型的监听范围和用法，见[入站知识](/config/inbounds/)。

## 一份最小结构

这个示例演示 TUN 与路由怎样配合。结构完整，但只有直连出站，也没有自定义 DNS。地址使用文档保留网段，不要原样用于真实网络：

```json
{
  "inbounds": [
    {
      "type": "tun",
      "tag": "tun-in",
      "address": ["198.51.100.1/30", "2001:db8::1/126"],
      "auto_route": true,
      "strict_route": true,
      "route_exclude_address": ["192.0.2.0/24"]
    }
  ],
  "outbounds": [
    { "type": "direct", "tag": "direct" }
  ],
  "route": {
    "auto_detect_interface": true
  }
}
```

## 每个字段管一件事

**`address`：虚拟网卡自己的地址。** 写成带前缀长度的 CIDR，IPv4 和 IPv6 可以同时给。它不代表你的公网地址，也不决定哪些网站走代理。选一个和局域网、公司网络、Docker 都不重叠的小网段即可。只写 IPv4 时，网卡就没有 IPv6 地址，IPv6 流量怎样处理还要看系统和 `strict_route`。

**`auto_route`：把默认路由指向 TUN。** 关闭它，网卡会建立，流量却不会自动进来，需要自己配置路由。打开它以后，要用 `route.auto_detect_interface`、`route.default_interface` 或出站的 `bind_interface` 之一，把 sing-box 自己的出站连接绑到真实网卡，避免流量环回。

**`strict_route`：把路由规则执行得更严格。** 只有 `auto_route` 开启时才有意义。它会让不受支持的网络不可达，减少流量从旁路漏出去，也可能影响依赖特殊网络的软件。

**`dns_mode`：TUN 上的 DNS 怎么处理。** 1.14.0 新增，有三个取值：

| 取值 | 行为 |
|---|---|
| `disabled` | 不设置系统 DNS，也不劫持 |
| `native` | 尽量设置网卡级 DNS |
| `hijack` | 在 `native` 基础上，再劫持 53 端口 |

开启 `auto_route` 时默认是 `hijack`，否则默认是 `disabled`。它只决定查询怎样进入 sing-box，查询交给哪台服务器由[DNS 配置](/config/dns/)决定。

**`dns_address`：上面这个模式使用的地址。** 不写时，取 `address` 里第一个 IPv4 和 IPv6 地址的下一个，发往这些地址的查询会自动交给 DNS 模块。一旦自己写了，就要在路由里补一条 `hijack-dns` 动作来处理。

**`route_address` 与 `route_exclude_address`：缩小接管范围。** 前者用指定网段代替默认路由，后者从已接管的范围里挖掉一部分。被排除的流量不会进入 sing-box，[路由规则](/config/route/)里写什么都匹配不到它。只是想让某个网段直连、同时还要在日志里看见它，就不要排除，改用一条指向 `direct` 的规则。

**`stack`：怎样把 IP 包还原成连接。** `system` 使用系统网络栈，`gvisor` 使用 gVisor 的虚拟网络栈，`mixed` 让 TCP 走前者、UDP 走后者。不写时，核心带 gVisor 构建标签就用 `mixed`，否则用 `system`。没有明确理由就留空。

> **版本** 1.15 预发布版已弃用 `stack`，计划在 1.17.0 移除。它在 1.14 稳定版里仍是正常字段，不需要为此急着改配置。新写的配置不加它，将来少一处改动。

## 同一份 TUN 配置，在各平台会有出入

官方文档写明 TUN 入站支持 Linux、Windows 和 macOS。手机端通过图形客户端使用，由系统的 VPN 接口提供不需要特权的 TUN。

| 平台 | 实现方式 | 主要差别 |
|---|---|---|
| Linux | 核心直接创建网卡 | 官方始终推荐同时启用 `auto_redirect`，可避免与 Docker 桥接网络冲突 |
| Windows | 核心直接创建网卡 | `strict_route` 还能防止多网卡同时查询 DNS 造成泄露 |
| macOS 命令行 | 核心直接创建网卡 | 官方文档没有单独说明 `strict_route` 的行为 |
| Android 客户端 | VpnService | 网卡名由系统管理，`strict_route` 未实现，可用 `include_package` 按应用选择 |
| Apple 客户端 | NetworkExtension | 网卡名由系统管理，`strict_route` 未实现，不支持按应用包名选择 |

有些字段从名称就能看出适用范围。`include_interface`、`include_uid` 仅限 Linux，`include_package` 仅限 Android，而且 Google Play 版的客户端要借助 Shizuku、Root 或 Xposed 才能按应用分流。`route_address_set` 和 `route_exclude_address_set` 能从规则集提取网段，但在 Android 与 Apple 图形客户端上不起作用，因为它们处理不了大量路由。

所以，从 Linux 路由器抄来的配置放进手机，不一定整份报错，也可能只有部分字段生效。Windows 的权限、冲突判断和恢复步骤另见[Windows 网络接入模式](/windows/tun/)。

## 这些情况先别用 TUN

- 只想让浏览器使用代理。在浏览器或系统里指定本机的 `mixed` 端口就够了。
- 软件自己有代理设置，例如下载工具或开发工具。直接填写监听地址更容易排查。
- 没有管理员权限，或者设备由公司统一管理。
- 正在验证一条新线路。先用监听端口确认线路可用，再换 TUN，出错时才分得清是线路还是接入的问题。
- 电脑上已有必须常开的 VPN。两边都接管默认路由，容易互相影响。

判断标准只有一条：需要接入的程序会不会自己使用代理。会，就用端口；不会，再用 TUN。

> **注意** 打开 `auto_route` 会改变整台设备的出网路径。远程操作服务器时，配置写错可能让你失去连接。先准备好本地登录方式，再启动。
