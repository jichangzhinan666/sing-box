---
path: /config/endpoints/
title: 认识端点
description: 解释 sing-box 的 endpoints 为什么单独成段，1.14 支持哪五种端点，怎样在路由里引用端点标签，并逐个字段对照如何把旧的 WireGuard 出站改写成端点配置，附最小示例。
primaryKeyword: sing-box endpoints
searchIntent: 旧的 wireguard 出站报错，或者看到 endpoints 段，不清楚它和 outbounds 的区别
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
  - title: 端点（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/endpoint/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: WireGuard 端点（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/endpoint/wireguard/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: Tailscale 端点（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/endpoint/tailscale/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 路由规则：preferred_by（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/route/rule/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 旧 WireGuard 出站（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/outbound/wireguard/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 迁移 WireGuard 出站到端点（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/migration/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: Pre-match（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/shared/pre-match/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 更新日志，1.14.0 条目（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/changelog/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 标签重复检查（v1.14.12 源码 option/options.go）
    url: https://github.com/SagerNet/sing-box/blob/v1.14.12/option/options.go
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 1.15.0-beta.7 官方 schema（GitHub 标签）
    url: https://github.com/SagerNet/sing-box/blob/v1.15.0-beta.7/docs/schema.json
    version: "1.15.0-beta.7"
    checkedAt: 2026-12-29
related: [/config/outbounds/, /config/route/, /protocols/, /config/advanced/]
faq:
  - q: "把 wireguard 从 outbounds 剪切到 endpoints 就行了吗？"
    a: "不行，字段名和层级都变了。服务器地址、端口、对端公钥要移进 peers 数组，local_address 改叫 address，还要补上必填的 allowed_ips。"
  - q: "端点能放进 selector 或 urltest 分组吗？"
    a: "官方 Selector 页面只说名单里填出站标签，没有单独说明端点。源码把端点和出站的标签放在一起查重，说明两者共用名字，但能否作为分组成员，请用目标版本的核心检查后再用。"
  - q: "Tailscale 端点没有填 auth_key，会启动不了吗？"
    a: "不会因此失败。官方文档说明 auth_key 可以不填，默认会把登录地址写进日志，打开它完成登录即可。这个地址不要发给别人。"
draft: false
---

端点是同时具有入站和出站行为的协议。WireGuard 就是典型：隧道建好以后，你能通过它访问对面，对面也能通过它访问你。sing-box 1.11.0 起给这类协议单独开了 `endpoints` 段，以前写在 `outbounds` 里的 WireGuard 也搬到了这里。

## 和入站、出站比，多了哪一半

| | 入站 | 出站 | 端点 |
|---|---|---|---|
| 接收流量 | 是 | 否 | 是 |
| 送出流量 | 否 | 是 | 是 |
| 顶层键 | `inbounds` | `outbounds` | `endpoints` |
| 典型例子 | `mixed`、`tun` | `direct`、`trojan` | `wireguard`、`tailscale` |

端点通常还有自己的隧道地址，写在 `address` 里。它处理的是 IP 层流量。1.14.0 起，从 TUN、WireGuard、Tailscale 进来的 TCP 和 UDP，可以在三层直接转发到 WireGuard 或 Tailscale 端点，不用先还原成连接。

## 1.14 有五种端点

| 类型 | 用来做什么 | 官方标注的起始版本 |
|---|---|---|
| `wireguard` | 连接或组建 WireGuard 网络 | 1.11.0 |
| `tailscale` | 作为 Tailscale 网络里的一个节点 | 1.12.0 |
| `openconnect` | 连接 AnyConnect、GlobalProtect、Fortinet 等企业 VPN，只有客户端 | 1.14.0 |
| `openvpn-client` | 连接 OpenVPN 服务器 | 1.14.0 |
| `openvpn-server` | 提供 OpenVPN 服务 | 1.14.0 |

企业 VPN 的端点字段很多，需要管理员提供服务器地址和认证方式。1.14.0 更新日志提到，OpenConnect 和 OpenVPN 客户端的交互式认证可以在官方图形客户端或 Dashboard 里完成。公司设备请先确认管理规定允许使用第三方客户端。

> **版本** 1.15.0-beta.7 预发布版的 schema 里又多出 `ikev2-client`、`ikev2-server`、`masque-client`、`masque-server`、`netbird`、`sstp-client`、`sstp-server`。它们还没进入稳定版，写进 1.14 的配置会被当成未知类型。

## 一个 WireGuard 端点和引用它的路由

下面的示例演示端点定义、按网段分流和默认直连。密钥是占位文字，官方要求填 Base64 编码的密钥，服务器也只是文档保留地址。换成你有权使用的真实参数以后才能通过核心检查并运行：

```json
{
  "endpoints": [
    {
      "type": "wireguard",
      "tag": "wg-home",
      "address": ["198.51.100.2/32"],
      "private_key": "REPLACE_WITH_YOUR_PRIVATE_KEY",
      "peers": [
        {
          "address": "192.0.2.10",
          "port": 51820,
          "public_key": "REPLACE_WITH_PEER_PUBLIC_KEY",
          "allowed_ips": ["198.51.100.0/24", "203.0.113.0/24"],
          "persistent_keepalive_interval": 25
        }
      ]
    }
  ],
  "outbounds": [{ "type": "direct", "tag": "direct" }],
  "route": {
    "rules": [
      { "ip_cidr": ["198.51.100.0/24", "203.0.113.0/24"], "outbound": "wg-home" }
    ],
    "final": "direct"
  }
}
```

`198.51.100.0/24` 是隧道自己的网段，`203.0.113.0/24` 代表对端后面的局域网，两段都交给隧道。

端点的标签和出站的标签用法一样：填在规则的 `outbound` 里，或者填在 `route.final` 里。两边共用一套名字，端点和出站不能重名。

`allowed_ips` 和路由规则是两层设置，常被混淆：

- 路由规则决定 sing-box 把哪些流量交给这个端点。
- `allowed_ips` 决定 WireGuard 认为哪些地址属于这个对端。

两层都要覆盖目标地址，流量才能走通。规则把 `203.0.113.8` 送进端点，而 `allowed_ips` 里没有它所在的网段，连接就会失败。1.13.0 起可以用规则条件 `preferred_by` 填端点标签，直接按 `allowed_ips` 匹配，省得两边各写一遍。规则的其他条件见[路由如何决定请求去向](/config/route/)。

反过来，从隧道进来的流量也会经过路由规则。官方文档没有给出按来源端点编写规则的示例，需要限制对端能访问什么时，请先用核心检查，再逐条确认规则生效。

## 旧 WireGuard 出站怎样改成端点

类型为 `wireguard` 的出站在 1.11.0 弃用，1.13.0 移除。1.14 的配置里出现它就要改。对照官方迁移说明，字段这样搬：

| 旧出站字段 | 端点字段 | 说明 |
|---|---|---|
| `server` | `peers[].address` | 移进对端对象 |
| `server_port` | `peers[].port` | 移进对端对象，名字变短 |
| `peer_public_key` | `peers[].public_key` | 必填 |
| `pre_shared_key` | `peers[].pre_shared_key` | 没有就不写 |
| `reserved` | `peers[].reserved` | 没有就不写 |
| `local_address` | `address` | 必填，留在外层 |
| `private_key` | `private_key` | 位置不变 |
| `system_interface` | `system` | 使用系统网卡，需要特权 |
| `interface_name` | `name` | 系统网卡的名称 |
| `mtu` | `mtu` | 默认 1408 |
| `gso` | 删除 | 可用时自动启用 |
| `network` | 删除 | 端点页没有列出这个字段 |

旧出站如果已经用了 `peers`，里面的 `server` 和 `server_port` 也要改名为 `address` 和 `port`。

有三个字段旧配置里可能没有：

- `peers[].allowed_ips` 在端点里是必填。想让全部流量都能走这条隧道，写 `["0.0.0.0/0", "::/0"]`。
- `listen_port` 是本机监听的 UDP 端口，需要对方主动连过来时才要固定。
- `peers[].persistent_keepalive_interval` 单位是秒，默认关闭。在路由器后面时，设置它有助于保持映射。

改完以后还有两处要检查。标签如果换了名字，`route.rules`、`route.final` 里的引用也要跟着换。对端地址如果是域名，要有能解析它的 DNS 服务器，规则和[出站的 domain_resolver](/config/outbounds/)相同。其他版本变化可以查[从旧配置到目标版本](/migration/)。

## 密钥怎么生成和保管

WireGuard 使用一对密钥。官方文档给出的生成命令是：

```bash
sing-box generate wg-keypair
```

私钥只留在本机配置里，公钥交给对方。私钥一旦被贴到聊天或论坛，就要重新生成一对，并让对端换上新的公钥。求助时连同对端地址和 `pre_shared_key` 一起遮掉。

## Tailscale 端点有几处容易误解

- `state_directory` 保存登录状态，默认是 `tailscale`。换目录或清空它，节点需要重新登录。
- 这种端点的拨号字段只影响它怎样连接控制服务器，与实际传输无关。
- `accept_routes` 决定要不要接受其他节点通告的路由，`exit_node` 填出口节点的名称或 IP，两个字段管的事情不同。
- 证书可以复用这个端点取得，写法在[高级字段目录](/config/advanced/)的证书一节。

> **安全** `ssh_server` 和 `advertise_routes` 会让其他节点访问这台设备或它所在的网络。开启前先在 Tailscale 控制台里确认访问控制规则，不需要就保持默认关闭。
