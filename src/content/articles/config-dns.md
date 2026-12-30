---
path: /config/dns/
title: "sing-box DNS 与路由规则分别负责什么？"
description: DNS 决定域名由谁解析，路由决定连接走哪个出站。用一个例子说明两边都写规则和只写一边的结果，再讲 hijack-dns、resolve、域名解析器和 1.14 的服务器格式。
primaryKeyword: sing-box DNS 配置
searchIntent: 分不清 DNS 规则和路由规则各管什么，或者旧 DNS 配置在 1.14 报错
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
  - title: DNS（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/dns/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: DNS 服务器（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/dns/server/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: DNS 规则（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/dns/rule/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: DNS 规则动作（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/dns/rule_action/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 路由规则动作（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/route/rule_action/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 解析与匹配的执行顺序（v1.14.12 源码 route/route.go）
    url: https://github.com/SagerNet/sing-box/blob/v1.14.12/route/route.go
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: DNS 规则的适用范围（v1.14.12 源码 dns/router.go）
    url: https://github.com/SagerNet/sing-box/blob/v1.14.12/dns/router.go
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 拨号字段（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/shared/dial/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: TUN 入站（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/inbound/tun/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 缓存文件（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/experimental/cache-file/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 弃用提示的处理逻辑（v1.14.12 源码 experimental/deprecated）
    url: https://github.com/SagerNet/sing-box/tree/v1.14.12/experimental/deprecated
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 迁移指南（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/migration/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 更新日志：resolve 的 route_only（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/changelog/
    version: "1.15.0-beta.4"
    checkedAt: 2026-12-29
related: [/troubleshooting/dns/, /config/route/, /config/tun/, /migration/]
faq:
  - q: "升级到 1.14 后 DNS 部分报错，最先查什么？"
    a: "先看服务器是不是还用 address 写成网址的形式。旧格式在 1.14.0 移除，要改成 type 加 server。顶层的 dns.fakeip 也一起移除了。"
  - q: "把 dns.timeout 调大能解决 DNS 超时吗？"
    a: "多数情况不能。默认已经等 10 秒，仍然超时通常说明服务器不可达或走错了出站，先按[DNS 报错定位](/troubleshooting/dns/)找原因。"
  - q: "dns.strategy 也被弃用了吗？"
    a: "没有。1.14.0 弃用的是写在单条 DNS 规则动作里的 strategy，dns 顶层的 strategy 仍然正常使用。"
draft: false
---

DNS 决定一个域名由哪台服务器解析，路由决定一个连接交给哪个出站。两边各有一套规则，分别写在 `dns.rules` 和 `route.rules` 里，写了一边不会自动带上另一边。

## 两边都写规则，和只写一边，结果不同

假设 `app.intranet.example.org` 是公司内网的网站，只有内网服务器 `local-dns` 能解析它，而且必须直连。其他查询默认交给 `secure-dns`，其他连接默认走 `proxy`。那么要写两条规则：

- DNS 规则：`intranet.example.org` 交给 `local-dns`。
- 路由规则：`intranet.example.org` 交给 `direct`。

下表假设流量从 TUN 进来，应用先查域名、再连接查到的 IP，并且路由已经用 `sniff` 找回了域名：

| 写了哪边 | 查询 | 连接 | 结果 |
|---|---|---|---|
| 两边都写 | `local-dns` 给出内网地址 | 走 `direct` | 直连内网网站 |
| 只写 DNS 规则 | `local-dns` 给出内网地址 | 没有命中，按 `route.final` 走 `proxy` | 内网地址被交给代理，代理那边通常到不了 |
| 只写路由规则 | 没有命中，按 `dns.final` 问 `secure-dns` | 查不到地址就没有连接 | 路由规则写对了也用不上 |

只写路由规则时，假如 `secure-dns` 也能给出一个地址，连接会直连那个地址，它未必是内网里的那一个。

DNS 规则也不决定查询从哪里发出去。那由 DNS 服务器自己的 `detour` 决定，没写就直接连接。

> **注意** 应用通过 `mixed` 这类代理入站接入时，通常直接把域名交给 sing-box，自己不查 DNS。走 `socks` 出站时，域名默认原样交给代理服务器。走 `direct` 时由域名解析器指定的服务器解析，按 v1.14.12 的源码，这一步不经过 `dns.rules`。

## hijack-dns 和 resolve 把两边连起来

一次访问里，DNS 可能在三个位置起作用：

1. **应用先查域名。** 程序向系统查询，查询包进入 sing-box，由路由规则的 `hijack-dns` 动作转交 DNS 模块。
2. **路由需要 IP。** 规则里用了 `resolve` 动作，DNS 模块把目标域名解析出来，供后面的 IP 规则比对。
3. **出站要连服务器。** 代理服务器地址写的是域名，或者 `direct` 出站要直连一个域名，此时由域名解析器负责。

**`hijack-dns` 从路由通向 DNS。** 应用发来的查询，在路由看来也只是一个连接。命中带 `hijack-dns` 的规则后，它才进入 DNS 模块，由 `dns.rules` 选择服务器。没有命中，它就和普通流量一样被转发，`dns.rules` 写得再细也不起作用。用 `"protocol": "dns"` 做条件时，前面要先有 `sniff`。

TUN 有一处自动处理。1.14 的 `dns_mode` 在开启 `auto_route` 后默认为 `hijack`，发往 TUN 默认 DNS 地址的查询不用另写规则。自己填写了 `dns_address`，就要加上 `hijack-dns`。

**`resolve` 从路由借用 DNS 的结果。** 它是路由规则的动作，执行后继续往下匹配：

- 动作里写了 `server`，就直接用那台服务器。没写，就由 `dns.rules` 选择。
- 解析出的 IP 供后面的 `ip_cidr` 等条件比对。规则的先后见[路由如何决定请求去向](/config/route/)。
- 它只处理目标是域名的连接。目标本来就是 IP 时，按 v1.14.12 的源码不会再查。
- 解析之后，1.14 用得到的 IP 去连接，代理收到的也是 IP。1.15.0-beta.4 新增了 `route_only`，可以只按 IP 选路，仍把域名交给支持域名的代理。

## servers、rules、final 各管一段

- **`servers`** 列出可用的 DNS 服务器，每个都有 `type` 和 `tag`。
- **`rules`** 决定某个查询交给哪台服务器，按顺序匹配。
- **`final`** 是没有规则命中时使用的服务器，留空则取第一台。

下面的示例把开头的例子写成配置，DNS 和路由各有一条内网规则。它省略了入站，地址也都是占位，不能直接运行：

```json
{
  "dns": {
    "servers": [
      {
        "type": "udp",
        "tag": "local-dns",
        "server": "192.0.2.53"
      },
      {
        "type": "https",
        "tag": "secure-dns",
        "server": "dns.example.com",
        "domain_resolver": "local-dns"
      }
    ],
    "rules": [
      {
        "domain_suffix": ["intranet.example.org"],
        "action": "route",
        "server": "local-dns"
      }
    ],
    "final": "secure-dns",
    "timeout": "10s"
  },
  "outbounds": [
    { "type": "direct", "tag": "direct" },
    {
      "type": "socks",
      "tag": "proxy",
      "server": "proxy.example.com",
      "server_port": 1080
    }
  ],
  "route": {
    "rules": [
      { "action": "sniff" },
      { "protocol": "dns", "action": "hijack-dns" },
      {
        "domain_suffix": ["intranet.example.org"],
        "action": "route",
        "outbound": "direct"
      }
    ],
    "final": "proxy",
    "default_domain_resolver": "local-dns"
  }
}
```

内网域名由 `local-dns` 解析并直连，其余查询交给 `secure-dns`，其余连接走 `proxy`。`secure-dns` 的地址是域名，所以先用 `local-dns` 查出它的 IP。

## 服务器写法：1.12 换新格式，1.14 移除旧格式

旧格式把协议塞进 `address` 的网址里。1.12.0 起改为独立的 `type`，旧格式同时弃用，并在 1.14.0 移除：

```json old
{
  "dns": {
    "servers": [
      { "tag": "secure-dns", "address": "tls://192.0.2.53" }
    ]
  }
}
```

对应的新写法是 `"type": "tls"` 加 `"server": "192.0.2.53"`。常用类型如下：

| 类型 | 用途 |
|---|---|
| `local` | 使用系统的解析能力 |
| `udp`、`tcp` | 传统 DNS，UDP 默认端口 53 |
| `tls`、`https`、`quic`、`h3` | 加密的 DNS |
| `hosts` | 固定的域名与地址对应 |
| `dhcp` | 使用网络下发的 DNS |
| `fakeip` | 返回占位地址 |

新旧格式还有一处行为差别。旧服务器默认经过默认出站，新服务器默认直接连接，等同于使用一个空的 `direct` 出站。迁移后查询突然不走代理，往往就是这个原因。需要经过某个出站时，给服务器加上 `detour`。

## 域名解析器：解析代理地址的查询不能再走这个代理

要连 `proxy.example.com`，先得知道它的 IP。如果这次查询又要通过 `proxy` 发出去，两边就互相等待，谁也走不下去。

`domain_resolver` 用来打破这个循环，它指定“解析这个地址时用哪台 DNS 服务器”。可以写在三处：

| 位置 | 作用 |
|---|---|
| 出站的 `domain_resolver` | 只管这个出站，优先级更高 |
| DNS 服务器的 `domain_resolver` | 解析这台 DNS 服务器自己的域名，`server` 写域名时必须设置 |
| `route.default_domain_resolver` | 出站没有单独指定时的默认值 |

对代理类出站，它解析的是服务器地址里的域名。对 `direct` 出站，它解析的是请求的目标域名。

选解析器只有一条原则：它必须不依赖正在等待解析的那个代理。示例里的 `local-dns` 地址是 IP，又是直接连接，满足这个条件。官方文档写明，只配置了一台 DNS 服务器时可以省略解析器，有多台就应明确指定。

## 缓存、乐观缓存与超时

DNS 结果默认会缓存。1.14 里常用的几个选项：

- **`optimistic`**：1.14.0 加入。缓存过期后先返回旧结果，同时在后台刷新。写 `true` 时，过期结果最多再用 3 天。它与 `disable_cache`、`disable_expire` 冲突。
- **`timeout`**：1.14.0 加入。单次查询的等待时间，默认 `10s`，可以被 DNS 规则动作、`resolve` 动作或 `domain_resolver` 里的同名字段覆盖。
- **`cache_capacity`**：缓存条目上限，小于 1024 的值会被忽略。
- **`reverse_mapping`**：记住 IP 对应的域名，供路由使用。官方提醒，macOS 会代理并缓存系统 DNS，在这类环境里它可能出问题。

想让缓存在重启后保留，要在 `experimental.cache_file` 里把 `enabled` 和 `store_dns` 都设为 `true`。

## FakeIP 先返回占位地址，再按域名路由

FakeIP 收到查询后，立即返回一个保留网段里的假地址，并记住它对应哪个域名。程序连接这个假地址时，sing-box 把域名找回来，再按域名做路由。好处是不用等真实解析，域名规则也有内容可比。

代价在退出之后显现。程序或系统可能还记着假地址，而此时已经没有人能把它换回域名。另外，1.12.0 起 FakeIP 是一种服务器类型，网段写在该服务器的 `inet4_range` 和 `inet6_range` 里，顶层的 `dns.fakeip` 已在 1.14.0 移除。

## 1.14 弃用了哪些 DNS 写法

以下写法在 1.14 仍可使用，官方计划在 1.16.0 移除：

| 旧写法 | 处理办法 |
|---|---|
| `dns.independent_cache` | 直接删除 |
| DNS 规则动作里的 `strategy` | 尽早去掉，顶层 `strategy` 不受影响 |
| 不带 `match_response` 的 `ip_cidr`、`ip_is_private`，或这样引用只含 IP 段的规则集 | 改用 `evaluate` 加 `match_response` |
| `rule_set_ip_cidr_accept_empty` | 同上 |
| `cache_file.store_rdrc` | 改用 `store_dns` |

`evaluate` 会先取得一次响应，但不结束匹配，后面的规则可以检查这个响应。下面的片段先问 `secure-dns`，答案落在指定网段时改问 `local-dns`，否则用 `respond` 直接返回刚才的答案：

```json
{
  "dns": {
    "servers": [
      { "type": "udp", "tag": "local-dns", "server": "192.0.2.53" },
      { "type": "tls", "tag": "secure-dns", "server": "198.51.100.53" }
    ],
    "rules": [
      { "action": "evaluate", "server": "secure-dns" },
      {
        "match_response": true,
        "ip_cidr": ["203.0.113.0/24"],
        "action": "route",
        "server": "local-dns"
      },
      { "action": "respond" }
    ]
  },
  "route": {
    "default_domain_resolver": "local-dns"
  }
}
```

> **版本** 1.14 里，DNS 规则用了 `evaluate`、`match_response`、`ip_version` 或 `query_type`，同一份 DNS 配置里就不能再留上表中的旧地址筛选、规则级 `strategy` 和 `rule_set_ip_cidr_accept_empty`，否则核心拒绝启动。要改就一次改完。

DNS 规则里的 `outbound` 条件自 1.12.0 弃用，替代办法就是上面的域名解析器。官方原定 1.14.0 移除它。按官方源码里的弃用机制，命令行核心从 1.13 起遇到它默认报错退出，升级前就要改掉。多个 DNS 服务器又没写域名解析器，处理方式相同，见[版本迁移](/migration/#outbound-dns-rule)。
