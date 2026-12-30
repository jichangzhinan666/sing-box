---
path: /config/inbounds/
title: Inbounds 入站知识
description: "说明 sing-box 入站怎样接收流量，mixed、tun、redirect 与服务端类型怎么选，127.0.0.1 与 :: 的监听范围差在哪里，系统代理、用户认证和旧嗅探字段分别如何处理。"
primaryKeyword: sing-box inbounds 入站
searchIntent: 想知道配置里的 inbounds 该选哪种类型、监听地址怎么写才不会暴露给别人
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
  - title: 入站（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/inbound/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 监听字段（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/shared/listen/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: Mixed 入站（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/inbound/mixed/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: Cloudflared 入站（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/inbound/cloudflared/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 规则动作（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/route/rule_action/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 迁移指南（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/migration/
    version: "1.14.12"
    checkedAt: 2026-12-29
related: [/config/tun/, /config/route/, /config/outbounds/, /config/structure/]
faq:
  - q: "mixed 和 socks、http 有什么区别，要分开写吗？"
    a: "通常只写一个 mixed 就够了。它在同一个端口上接受 SOCKS4、SOCKS4a、SOCKS5 和 HTTP 代理请求。只有想让两种协议用不同端口、不同用户时，才需要分开写。"
  - q: "日志提示端口被占用，应该改哪里？"
    a: "改对应入站的 listen_port，换成没有被使用的端口，再同步修改浏览器或系统里填写的端口。也要检查是不是已经有一个 sing-box 在运行，步骤见[启动问题怎么定位](/troubleshooting/start-failed/)。"
  - q: "想给局域网里的另一台设备用，只改监听地址行吗？"
    a: "只改地址不够稳妥。监听范围变大以后，同一网络里的设备都可能连到这个端口，至少要同时配置 users，并确认系统防火墙只对需要的网络放行。"
draft: false
---

入站决定流量怎样进入 sing-box。浏览器连到本机端口、虚拟网卡接住数据包、服务器等待客户端连接，都算入站。它只负责“接进来”，接进来以后去哪里由路由决定。

普通电脑用户通常只需要一个 `mixed` 或一个 `tun`。其他类型大多给路由器或服务器用。

## 按使用位置给类型分组

官方文档列出的入站类型有十九种，按用途看只有几类：

| 用途 | 类型 | 说明 |
|---|---|---|
| 本机程序主动连接 | `mixed`、`socks`、`http` | 打开一个代理端口 |
| 虚拟网卡接管 | `tun` | 按系统路由接收流量，需要相应权限 |
| 防火墙转来的流量 | `redirect`、`tproxy` | `redirect` 支持 Linux 和 macOS，`tproxy` 只支持 Linux |
| 端口转发 | `direct` | 把收到的连接送到固定目标 |
| 作为服务端 | `shadowsocks`、`vmess`、`vless`、`trojan`、`naive`、`hysteria`、`hysteria2`、`shadowtls`、`tuic`、`anytls`、`snell` | 等待客户端来连接 |
| 接收隧道流量 | `cloudflared` | 内嵌的 Cloudflare Tunnel 客户端，1.14.0 新增 |

最常见的误会出在“作为服务端”这一行。手里有一条 Trojan 线路，想用它上网，要写的是 `outbounds` 里的 `trojan`。`inbounds` 里的 `trojan` 是自己架设服务器时才用的。两边字段也不同，不能互相复制。各协议的说明见[协议与连接资料](/protocols/)。

## 监听地址决定谁能连进来

监听类入站都有一组共用字段，其中 `listen` 是必填的监听地址，`listen_port` 是端口。真正影响安全的是地址：

| `listen` 的值 | 谁能连到这个端口 |
|---|---|
| `127.0.0.1` | 只有这台设备上的程序，走 IPv4 |
| `::1` | 只有这台设备上的程序，走 IPv6 |
| 某个局域网地址 | 能访问该地址的设备 |
| `0.0.0.0` | 本机所有 IPv4 地址都接受连接 |
| `::` | 本机所有地址都接受连接，通常也包含 IPv4，取决于系统设置 |

自己一台电脑使用，写 `127.0.0.1`。许多服务端示例写 `::`，因为服务器本来就要接受外部连接。把这种写法搬到笔记本电脑上，再连上公共 Wi-Fi，代理端口就对周围的人开放了。

> **安全** `mixed`、`socks`、`http` 的 `users` 留空时不需要认证。监听范围一旦超出本机，没有用户名和密码的端口等于借给所有能连上的人使用。

## 一个本机代理端口的写法

下面的示例结构完整，只监听本机，流量全部直连。它演示入站、标签和路由规则怎样连接：

```json
{
  "inbounds": [
    {
      "type": "mixed",
      "tag": "mixed-in",
      "listen": "127.0.0.1",
      "listen_port": 2080,
      "set_system_proxy": false
    }
  ],
  "outbounds": [{ "type": "direct", "tag": "direct" }],
  "route": {
    "rules": [{ "inbound": ["mixed-in"], "action": "sniff" }],
    "final": "direct"
  }
}
```

启动后，把浏览器或软件的代理地址填成 `127.0.0.1`、端口填 `2080`，流量就会从这里进入。没有单独设置代理的程序不受影响。

`tag` 是给这个入站起的名字。一份配置里可以有多个入站，路由规则能用 `inbound` 条件区分它们，例如让 2080 端口走一条线路、2081 端口走另一条。写法见[路由如何决定请求去向](/config/route/)。

## 系统代理：启动时写入，停止时清理

`set_system_proxy` 打开后，sing-box 会在启动时设置系统代理，停止时清理。它只存在于 `mixed` 和 `http` 两种入站，支持 Linux、Android、Windows 和 macOS。在 Android 和 Apple 平台上，没有特权时应改用 TUN 入站里的 `platform.http_proxy`。

它影响的是整台设备的代理设置，范围比单个浏览器大。如果程序被强行结束，清理步骤可能没有执行，系统仍指向一个已经关闭的端口，读取系统代理的程序就会连不上网。这时重新启动再正常停止一次，或者到系统的网络设置里手动关掉代理。

系统代理也有覆盖不到的地方：不读取它的程序会照常直连。需要覆盖这些程序时，再看[TUN 与其他接入方式](/config/tun/)。

## `users` 里填的是谁的密码

代理类入站的 `users` 用 `username` 和 `password`。这是你自己设定、给连接这个端口的程序用的，和线路服务商给的账号没有关系。下面是局部片段，演示加了认证的本机端口：

```json
{
  "inbounds": [
    {
      "type": "socks",
      "tag": "socks-in",
      "listen": "127.0.0.1",
      "listen_port": 1080,
      "users": [
        {
          "username": "local-user",
          "password": "REPLACE_WITH_YOUR_PASSWORD"
        }
      ]
    }
  ]
}
```

服务端协议的用户字段各不相同。例如 Trojan 用 `name` 和 `password`，VLESS 用 UUID。请查对应类型的官方页面，不要按这里的写法猜。

## 把连接转给另一个入站

监听字段里还有一个 `detour`，填的是另一个入站的标签，连接会转交给那个入站继续处理。目标类型要支持注入，官方入站列表的 Injectable 一栏标为 TCP 的才行，例如 `mixed`、`vmess`、`trojan`。`direct`、`tun`、`redirect`、`tproxy`、`naive`、`cloudflared` 和基于 QUIC 的类型都不支持。大多数配置用不到它。

## 旧教程里的嗅探字段已经移除

以前常在入站里写 `sniff`、`sniff_override_destination`、`sniff_timeout`、`domain_strategy` 和 `udp_disable_domain_unmapping`。它们在 1.11.0 弃用、1.13.0 移除，1.14 不能再用。旧写法长这样：

```json old
{
  "inbounds": [
    {
      "type": "mixed",
      "listen": "127.0.0.1",
      "listen_port": 2080,
      "sniff": true,
      "domain_strategy": "prefer_ipv4"
    }
  ]
}
```

现在由路由规则的动作接手。先给入站一个标签，再在规则里写同样的意图。下面是局部片段，顺序与官方迁移示例一致：

```json
{
  "inbounds": [
    {
      "type": "mixed",
      "tag": "mixed-in",
      "listen": "127.0.0.1",
      "listen_port": 2080
    }
  ],
  "route": {
    "rules": [
      { "inbound": ["mixed-in"], "action": "resolve", "strategy": "prefer_ipv4" },
      { "inbound": ["mixed-in"], "action": "sniff" }
    ]
  }
}
```

嗅探是从连接开头的数据里识别协议和域名。需要按域名或协议分流时，把 `sniff` 规则放在这些规则前面。`resolve` 会提前把域名解析成 IP，没有明确需要就不必照搬。

另外两个旧字段的去向不同：`udp_disable_domain_unmapping` 变成了规则动作 `route-options` 里的同名字段，`sniff_override_destination` 在官方迁移指南里没有给出对应写法。
