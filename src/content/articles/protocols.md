---
path: /protocols/
title: 协议与连接资料
description: 列出 sing-box 1.14 支持的出站与端点类型、起始版本和官方文档，再逐个说明 VLESS、VMess、Shadowsocks、Trojan、Hysteria2、TUIC、WireGuard 等协议连接时要向对方拿哪些资料。
primaryKeyword: sing-box 协议
searchIntent: 想确认 sing-box 支不支持某个协议，以及手里的地址、端口、UUID、密码该填到哪个字段
category: protocol
platforms: [windows, macos, linux, android, ios]
coreVersionRange: "1.14.x"
guiVersion: null
publishedAt: 2026-12-29
updatedAt: 2026-12-29
verifiedAt: 2026-12-29
author: kevin
verification: source-checked
sources:
  - title: 出站类型列表（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/outbound/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 端点类型列表（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/endpoint/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: TLS（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/shared/tls/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: V2Ray 传输层（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/shared/v2ray-transport/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: Hysteria2 出站（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/outbound/hysteria2/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: Shadowsocks 手册，多用户密码写法（官方文档，v1.14.12 标签）
    url: https://github.com/SagerNet/sing-box/blob/v1.14.12/docs/manual/proxy-protocol/shadowsocks.md
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 拨号字段，domain_resolver（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/shared/dial/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 弃用功能列表（官方文档，v1.14.12 标签）
    url: https://github.com/SagerNet/sing-box/blob/v1.14.12/docs/deprecated.md
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 更新日志，协议加入的版本（v1.14.12 标签）
    url: https://github.com/SagerNet/sing-box/blob/v1.14.12/docs/changelog.md
    version: "1.14.12"
    checkedAt: 2026-12-29
related: [/config/outbounds/, /config/endpoints/, /subscription/format-compare/, /troubleshooting/network/]
faq:
  - q: 服务商说用 VLESS，sing-box 也支持 VLESS，订阅就能导入吗？
    a: 不一定。协议决定怎样和服务器通信，订阅格式决定客户端能不能读懂文件。可以先看 [几种订阅格式的差别](/subscription/format-compare/)。
  - q: 旧配置里的 WireGuard 出站为什么报错？
    a: WireGuard 出站在 1.11.0 弃用，1.13.0 移除。现在要写在顶层的 endpoints 里。
  - q: Snell v5 的服务器该填哪个版本号？
    a: 填 4。官方说明 v5 除了不支持的 QUIC 代理模式外，线上格式与 v4 实际相同，所以没有单独的 v5 选项。
  - q: 缺少证书或证书报错，能打开 insecure 吗？
    a: 不要。它会接受任何服务器证书，中间人可以冒充服务器。应向对方索要正确的 server_name 或证书。
draft: false
---

协议是客户端和服务器之间约定的通信方式，两边必须一致，参数也要逐项对上。这页回答两个问题：sing-box 1.14 支持哪些类型，以及每种协议要向服务器管理者拿哪些资料。

协议名称相同，不代表订阅能导入。“对方用 VLESS”说的是通信方式，“对方给的是 sing-box JSON”说的是文件格式，两件事要分别确认。

## 官方支持的类型

“起始版本”优先取文档页面的标注；页面没写、更新日志能查到的，注明“日志”；两处都没有明确写的，标为未标注。

| 类型名 | 写在哪里 | 起始版本 | 文档 |
|---|---|---|---|
| `vless` | 出站 | 1.1（日志） | [VLESS](https://sing-box.sagernet.org/zh-Hans/docs/configuration/outbound/vless/) |
| `vmess` | 出站 | 未标注 | [VMess](https://sing-box.sagernet.org/zh-Hans/docs/configuration/outbound/vmess/) |
| `shadowsocks` | 出站 | 未标注 | [Shadowsocks](https://sing-box.sagernet.org/zh-Hans/docs/configuration/outbound/shadowsocks/) |
| `trojan` | 出站 | 未标注 | [Trojan](https://sing-box.sagernet.org/zh-Hans/docs/configuration/outbound/trojan/) |
| `hysteria2` | 出站 | 1.5.0（日志） | [Hysteria2](https://sing-box.sagernet.org/zh-Hans/docs/configuration/outbound/hysteria2/) |
| `hysteria` | 出站 | 未标注 | [Hysteria](https://sing-box.sagernet.org/zh-Hans/docs/configuration/outbound/hysteria/) |
| `tuic` | 出站 | 1.4.0（日志） | [TUIC](https://sing-box.sagernet.org/zh-Hans/docs/configuration/outbound/tuic/) |
| `anytls` | 出站 | 1.12.0 | [AnyTLS](https://sing-box.sagernet.org/zh-Hans/docs/configuration/outbound/anytls/) |
| `snell` | 出站 | 1.14.0 | [Snell](https://sing-box.sagernet.org/zh-Hans/docs/configuration/outbound/snell/) |
| `naive` | 出站 | 1.13.0 | [NaiveProxy](https://sing-box.sagernet.org/zh-Hans/docs/configuration/outbound/naive/) |
| `shadowtls` | 出站 | 1.0-beta3（日志） | [ShadowTLS](https://sing-box.sagernet.org/zh-Hans/docs/configuration/outbound/shadowtls/) |
| `socks` | 出站 | 未标注 | [SOCKS](https://sing-box.sagernet.org/zh-Hans/docs/configuration/outbound/socks/) |
| `http` | 出站 | 未标注 | [HTTP](https://sing-box.sagernet.org/zh-Hans/docs/configuration/outbound/http/) |
| `ssh` | 出站 | 早于 1.0-beta1（日志） | [SSH](https://sing-box.sagernet.org/zh-Hans/docs/configuration/outbound/ssh/) |
| `tor` | 出站 | 早于 1.0-beta1（日志） | [Tor](https://sing-box.sagernet.org/zh-Hans/docs/configuration/outbound/tor/) |
| `wireguard` | 端点 | 1.11.0 | [WireGuard](https://sing-box.sagernet.org/zh-Hans/docs/configuration/endpoint/wireguard/) |
| `tailscale` | 端点 | 1.12.0 | [Tailscale](https://sing-box.sagernet.org/zh-Hans/docs/configuration/endpoint/tailscale/) |
| `openconnect` | 端点 | 1.14.0 | [OpenConnect](https://sing-box.sagernet.org/zh-Hans/docs/configuration/endpoint/openconnect/) |
| `openvpn-client` | 端点 | 1.14.0 | [OpenVPN 客户端](https://sing-box.sagernet.org/zh-Hans/docs/configuration/endpoint/openvpn-client/) |
| `openvpn-server` | 端点 | 1.14.0 | [OpenVPN 服务端](https://sing-box.sagernet.org/zh-Hans/docs/configuration/endpoint/openvpn-server/) |

出站列表里还有几个不连接代理服务器的类型：`direct` 直连，`selector` 手动选择，`urltest` 自动测速选择，`bridge` 从 1.14.0 起用于三层转发。官方列表仍列着 `wireguard` 和 `dns` 出站，但两者已在 1.13.0 移除。`block` 不建议在新配置里用，改用规则动作 `reject`。

有两个类型受安装包影响。NaiveProxy 出站只在 Apple 平台、Android、Windows 和部分 Linux 构建里可用。内嵌的 Tor 默认没有编进程序，要自己指定 Tor 程序的路径。

## 每种协议要拿的资料

下表的“必填”以官方文档标注为准。地址对应 `server`，端口对应 `server_port`，除 WireGuard 外都需要。

| 协议 | 身份凭据 | TLS | 还要问清 |
|---|---|---|---|
| VLESS | `uuid`，必填 | 按服务器设置 | `flow`、传输层 |
| VMess | `uuid`，必填 | 按服务器设置 | `alter_id`、`security`、传输层 |
| Shadowsocks | `password`，必填 | 没有 TLS 字段 | `method` 必填，有无插件 |
| Trojan | `password`，必填 | 文档未标必填，通常启用 | `server_name`、传输层 |
| Hysteria2 | `password` | 必填 | 端口范围、混淆类型和密码 |
| TUIC | `uuid` 必填，`password` | 必填 | 拥塞控制、UDP 中继模式 |
| AnyTLS | `password`，必填 | 必填 | `server_name` |
| Snell | `psk`，必填 | 没有 TLS 字段 | `version` 必填，有无 `userkey` |
| SOCKS | 用户名、密码，可选 | 没有 TLS 字段 | 版本，默认 5 |
| HTTP | 用户名、密码，可选 | 按服务器设置 | 有无自定义路径或请求头 |
| WireGuard | 本机私钥、对端公钥，必填 | 不使用 | 本机地址、`allowed_ips`、预共享密钥 |

拿资料时尽量要文字，不要截图。UUID、公钥和 Base64 密码里有很多形近的字符，抄错一位就是认证失败。

## TLS 和传输层是两层独立的东西

连不上时，出错的常常是这两层，协议本身反而没问题。

TLS 负责加密和验证服务器身份，参数写在 `tls` 对象里。最常用的是 `server_name`，它要和服务器证书上的域名一致。服务器启用 Reality 时，还需要对方提供 `public_key` 和 `short_id`。需要自定义证书的，向管理者索取证书文件，填 `certificate_path`。

传输层决定数据装在什么外壳里，写在 `transport` 对象里，只有 VLESS、VMess 和 Trojan 有这个字段。可选类型是 HTTP、WebSocket、QUIC、gRPC 和 HTTPUpgrade。服务器用普通 TCP 时，整个 `transport` 都不写。WebSocket 要核对 `path`，gRPC 要核对 `service_name`。

下面的片段用 VLESS 演示三层各自的位置：最外面是协议，里面分别是 TLS 和传输层。地址和 UUID 是占位内容，也没有入站，不能直接运行：

```json
{
  "outbounds": [
    {
      "type": "vless",
      "tag": "vless-out",
      "server": "192.0.2.10",
      "server_port": 443,
      "uuid": "00000000-0000-0000-0000-000000000000",
      "tls": {
        "enabled": true,
        "server_name": "example.com"
      },
      "transport": {
        "type": "ws",
        "path": "/example"
      }
    }
  ]
}
```

`server` 填域名时，sing-box 要先解析它。配置里有多台 DNS 服务器的，需要用 `domain_resolver` 或 `route.default_domain_resolver` 指明由谁解析；只有一台时可以省略。

## 几处容易填错的地方

**VLESS 与 VMess。** `flow` 只有 `xtls-rprx-vision` 一个可选值，服务器没启用就不要填。VMess 的 `alter_id` 填 0 表示使用 AEAD 协议，填 1 是旧协议，大于 1 与 1 相同。

**Shadowsocks。** `method` 必须和服务器一字不差，`2022-blake3-aes-128-gcm` 与 `aes-128-gcm` 是两种方法。2022 系列的多用户服务器，密码要写成 `服务器密码:用户密码`。插件只支持 `obfs-local` 和 `v2ray-plugin`。

**Hysteria2。** 对方使用官方程序的用户名加密码认证时，把 `用户名:密码` 整体填进 `password`。给的是端口范围，用 `server_ports`，此时 `server_port` 会被忽略。1.14.0 起客户端默认采用 Chrome 的 QUIC 握手参数，使用 Ed25519 证书的服务器会握手失败，官方建议服务器换成 ECDSA 或 RSA 证书。升级后突然连不上，可以先问对方证书类型。

**TUIC。** 官方文档只把 `uuid` 标为必填，但 `password` 是同一个用户的密码，服务器设了就要一起填。`udp_over_stream` 是 sing-box 附加的功能，服务器也要支持，它和 `udp_relay_mode` 不能同时写。

**Snell。** `version` 只接受 4 或 6。版本 6 要求 `psk` 长 12 到 255 字节，并去掉了 `obfs_mode`，换成 `mode`。

**SOCKS 与 HTTP。** 它们适合连接本机或局域网里已有的代理程序。SOCKS 出站没有 TLS 字段，经过公网时，用户名、密码和内容可能被看到。

## WireGuard 写在 endpoints 里

端点是同时具备入站和出站行为的协议，所以 WireGuard 有自己的顶层位置。它的资料结构也不同：本机有私钥和内网地址，每个对端有公钥、地址和允许的网段。下面的片段展示字段位置，密钥要换成真实值才能通过核心检查：

```json
{
  "endpoints": [
    {
      "type": "wireguard",
      "tag": "wg-ep",
      "address": ["192.0.2.2/32"],
      "private_key": "REPLACE_WITH_YOUR_PRIVATE_KEY",
      "peers": [
        {
          "address": "203.0.113.10",
          "port": 51820,
          "public_key": "REPLACE_WITH_PEER_PUBLIC_KEY",
          "allowed_ips": ["198.51.100.0/24"]
        }
      ]
    }
  ]
}
```

私钥只留在自己的设备上，对方只需要你的公钥。端点怎样被路由引用，见 [端点与出站的区别](/config/endpoints/)。

## 资料齐了仍连不上，按层检查

先看日志停在哪一步。超时，核对地址、端口和网络本身；基于 QUIC 的 Hysteria2 和 TUIC 走 UDP，网络不放行 UDP 时会一直超时。提示证书或握手错误，核对 `server_name` 和系统时间。能建立连接但马上断开，多半是 UUID、密码或传输层路径不一致。

一次只改一项，改完看日志有没有变化。标签怎么引用、出站组怎么写，见 [出站配置知识](/config/outbounds/)；已经排除参数错误的，转到 [网络问题诊断](/troubleshooting/network/)。
