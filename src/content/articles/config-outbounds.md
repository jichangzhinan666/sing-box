---
path: /config/outbounds/
title: Outbounds 出站知识
description: 看懂 sing-box 出站的三种角色：direct 直连、连接服务器的代理类、selector 与 urltest 分组，弄清标签怎样引用、detour 如何串联、域名由谁解析，以及旧出站类型的去向。
primaryKeyword: sing-box outbounds 出站
searchIntent: 配置里有一长串 outbounds，想弄懂每个出站的作用、分组怎么引用、默认走哪一个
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
  - title: 出站（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/outbound/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 拨号字段（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/shared/dial/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: Selector 出站（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/outbound/selector/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: URLTest 出站（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/outbound/urltest/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 废弃功能列表（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/deprecated/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 更新日志，1.11.10 与 1.14.0 条目（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/changelog/
    version: "1.14.12"
    checkedAt: 2026-12-29
related: [/config/route/, /config/endpoints/, /protocols/, /subscription/]
faq:
  - q: "route.final 不写会走哪个出站？"
    a: "走 outbounds 数组里的第一个。调整出站顺序会悄悄改变默认去向，所以建议明确写出 route.final。"
  - q: "urltest 选出来的线路是不是最快的？"
    a: "它比较的是访问测试地址的延迟，不测下载速度。延迟最低的线路，看视频或下载时未必最快。"
  - q: "服务商说支持 Hysteria2，是不是就能直接导入 sing-box？"
    a: "不能这样推断。协议相同只说明核心能连接这种服务器，订阅内容是不是 sing-box 能读的 JSON 是另一件事，可以对照[订阅格式的区分方法](/subscription/format-compare/)判断。"
draft: false
---

出站决定流量怎样离开 sing-box。每一项出站回答一个问题：直接连目标，还是先连到某台服务器，还是交给一个分组去挑。至于哪条流量用哪个出站，由路由规则指定。

## 三种角色，字段差别很大

| 角色 | 类型 | 关键字段 |
|---|---|---|
| 直连 | `direct` | 通常只要 `type` 和 `tag` |
| 连接服务器 | `socks`、`http`、`shadowsocks`、`vmess`、`vless`、`trojan`、`hysteria`、`hysteria2`、`tuic`、`shadowtls`、`anytls`、`snell`、`naive`、`ssh`、`tor` 等 | 大多需要 `server`、`server_port` 和认证信息 |
| 分组 | `selector`、`urltest` | `outbounds`，里面填其他出站的标签 |

另有一个 1.14.0 新增的 `bridge`。它把 TUN 等三层流量直接从某块网卡转发出去，需要特权，普通连接会被拒绝，日常配置用不到。

`direct` 是“由本机直接访问”，它不加密也不隐藏来源。几乎每份配置都留一个，用来访问局域网和不需要代理的网站。

## 分组只是名单，成员要另外定义

下面的示例结构完整，演示一个直连、两条占位线路和两级分组。服务器地址和密码都是无效占位，不能联网使用：

```json
{
  "dns": {
    "servers": [{ "type": "local", "tag": "dns-local" }]
  },
  "outbounds": [
    {
      "type": "selector",
      "tag": "select",
      "outbounds": ["auto", "node-a", "node-b", "direct"],
      "default": "auto"
    },
    {
      "type": "urltest",
      "tag": "auto",
      "outbounds": ["node-a", "node-b"],
      "interval": "3m",
      "tolerance": 50
    },
    {
      "type": "trojan",
      "tag": "node-a",
      "server": "a.example.com",
      "server_port": 443,
      "password": "REPLACE_WITH_YOUR_PASSWORD",
      "tls": { "enabled": true, "server_name": "a.example.com" }
    },
    {
      "type": "shadowsocks",
      "tag": "node-b",
      "server": "192.0.2.20",
      "server_port": 8388,
      "method": "aes-128-gcm",
      "password": "REPLACE_WITH_YOUR_PASSWORD"
    },
    { "type": "direct", "tag": "direct" }
  ],
  "route": {
    "default_domain_resolver": "dns-local",
    "final": "select"
  }
}
```

分组里的 `outbounds` 是标签名单。名单里写了 `node-a`，外层就必须有一个标签叫 `node-a` 的出站。删掉一条线路时，两处都要改。

**`selector`** 由人选择。`default` 指定初始选项，留空则用名单里的第一个。切换要通过外部接口：Selector 的文档写的是目前只能用 [Clash API](/config/experimental/) 控制，1.14.0 更新日志则说明新的 API 服务也能管理出站分组。官方图形客户端有自己的分组界面。

**`urltest`** 自动选择。它定时访问一个测试地址，比较延迟后挑选成员。官方写明的默认值是：测试地址 `https://www.gstatic.com/generate_204`，间隔 3 分钟，容差 50 毫秒，空闲超时 30 分钟。容差可以减少延迟接近时的来回切换。

两种分组都有 `interrupt_exist_connections`，决定切换后要不要断开已有的入站连接。不开它，正在下载的文件会继续走原来的线路，看起来像“切换没生效”。

## 默认出站：留空就取第一个

`route.final` 指定没有命中任何规则的流量去哪里。留空时，sing-box 使用 `outbounds` 里的第一个出站。上面的示例即使删掉 `final`，结果也一样，因为 `select` 恰好排在最前。

这个行为容易带来意外。把 `direct` 挪到第一位，或者合并配置时顺序变了，默认去向就跟着变，而配置检查不会提示。明确写上 `final` 更稳妥。规则怎样命中，见[路由如何决定请求去向](/config/route/)。

## `detour` 让一个出站从另一个出站出发

`detour` 填上游出站的标签。`node-b` 设置了 `"detour": "node-a"`，就会先经过 `node-a`，再连接 `node-b` 的服务器。

官方文档说明，启用 `detour` 后其他拨号字段都会被忽略，包括绑定网卡、连接超时等。需要这些设置时，写到链条最末端、真正从本机发起连接的那个出站上。也要避免两个出站互相指向对方。

## 服务器写的是域名，就要说明由谁解析

出站的 `server` 是域名时，sing-box 得先把它解析成 IP。1.12.0 加入的 `domain_resolver` 用来指定解析它的 DNS 服务器标签。从 1.14.0 起，官方要求服务器地址是域名的出站和端点提供这项设置，有两种情况可以省略：

- 已经写了 `route.default_domain_resolver`，它对所有出站生效。
- 配置里只有一台 DNS 服务器。

这台解析服务器自己必须能直接访问。如果它要经过代理，而代理又在等它解析服务器域名，两边就会互相等待，表现为一直超时。处理办法见[DNS 与路由规则怎样配合](/config/dns/)。

对 `direct` 来说，`domain_resolver` 影响的是请求里的目标域名。所以有两台以上 DNS 服务器时，即使所有服务器地址都是 IP，只要有 `direct` 出站，也要写 `route.default_domain_resolver`，或给它单独写 `domain_resolver`。按官方源码，命令行核心从 1.13 起遇到漏写默认拒绝启动。对其他出站，它影响服务器地址和 ECH 配置查询用到的域名。

> **版本** 旧的拨号字段 `domain_strategy` 在 1.12.0 弃用，官方替代写法是把 `strategy` 放进 `domain_resolver` 对象。拨号字段页写着它计划在 1.14.0 移除。按官方源码，命令行核心从 1.13 起默认拒绝它，不要再写。

## 协议名对得上，不代表订阅能直接用

出站类型说明核心会说哪种协议。它不能回答三个问题：订阅内容是什么格式，字段是不是写给当前版本的，服务器额外要求的传输层参数有没有给全。

因此“sing-box 支持 VLESS”和“这份 VLESS 订阅能导入 sing-box”是两个判断。前者查出站文档，后者要看订阅返回的内容。

## `block`、`dns`、`wireguard` 去了哪里

| 旧出站 | 现在怎样写 |
|---|---|
| `block` | 规则动作 `reject` |
| `dns` | 规则动作 `hijack-dns` |
| `wireguard` | `endpoints` 里的 `wireguard` |

三者都在 1.11.0 弃用，`dns` 和 `wireguard` 已在 1.13.0 移除。

`block` 的资料不一致。弃用清单说它同样在 1.13.0 移除。1.11.10 更新日志却写着暂时取消对它的弃用，理由是分组里还没有能代替它的写法，1.14.12 的出站列表和 schema 里也仍有它。旧配置若把 `block` 放在 `selector` 名单里，先用目标版本的核心检查，不必急着删。新配置要拒绝流量，直接写规则动作。局部示例，演示接管 DNS 查询和拒绝一个域名：

```json
{
  "route": {
    "rules": [
      { "action": "sniff" },
      { "protocol": "dns", "action": "hijack-dns" },
      { "domain_suffix": ["blocked.example.com"], "action": "reject" }
    ]
  }
}
```

`direct` 出站原有的 `override_address` 和 `override_port` 也在 1.13.0 移除，改用规则动作里的同名字段。WireGuard 的逐字段对照见[认识端点](/config/endpoints/)。
