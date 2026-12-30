---
path: /config/route/
title: 路由如何决定请求去向
description: 说明 sing-box 路由规则的匹配顺序、最终动作与非最终动作的差别、一条规则内条件怎样组合，以及域名规则为什么会对只有 IP 的连接失效，附一份逐条解释的示例。
primaryKeyword: sing-box 路由
searchIntent: 写了分流规则却没有按预期走，想弄清规则到底怎样匹配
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
  - title: 路由（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/route/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 路由规则（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/route/rule/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 规则动作（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/route/rule_action/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 协议探测（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/route/sniff/
    version: "1.14.12"
    checkedAt: 2026-12-29
related: [/config/rule-set/, /config/dns/, /config/outbounds/, /troubleshooting/network/]
faq:
  - q: "final 不写会走哪个出站？"
    a: "走 outbounds 数组里的第一个出站。调整出站顺序会悄悄改变默认去向，所以建议明确写出 final。"
  - q: "sniff 规则应该放在哪里？"
    a: "放在依赖域名或协议的规则之前。只按 IP 或端口拒绝 TUN 连接的规则可以放在它前面，这样 reject 的 method 才会按设定回应。"
  - q: "想拦截某个域名，还需要建一个 block 出站吗？"
    a: "不需要。新配置直接在规则里写 reject 动作。旧的特殊出站写法怎样改，见[版本迁移](/migration/)。"
draft: false
---

sing-box 收到一个连接后，从 `route.rules` 的第一条规则开始往下比对。命中的规则如果带有最终动作，去向就此确定，后面的规则不再看。全部走完仍没有结果，就交给 `route.final` 指定的出站。

规则写了却不生效，原因多半在三处：前面有更宽的规则先命中了，条件的组合方式和想的不一样，或者连接里根本没有域名可以比对。下面依次讲清。

## 命中之后停不停，看动作类型

每条规则由条件和动作组成。动作写在 `action` 里，分成两类。

**最终动作**决定连接的结局，执行后匹配结束：

| 动作 | 结果 |
|---|---|
| `route` | 交给 `outbound` 指定的出站，这是默认动作 |
| `reject` | 拒绝连接 |
| `hijack-dns` | 把 DNS 请求交给 sing-box 的 DNS 模块 |
| `bypass` | 在内核层绕过 sing-box，1.13.0 加入，仅限 Linux 且启用 `auto_redirect` |

`bypass` 有个例外。没有写 `outbound` 时，它只在 `auto_redirect` 的预匹配阶段有效，其他场合会跳过这条规则。

**非最终动作**只给连接补充信息或选项，做完继续往下匹配：

| 动作 | 作用 |
|---|---|
| `sniff` | 读取连接开头的数据，识别协议和域名 |
| `resolve` | 把目标域名解析成 IP |
| `route-options` | 设置目标覆盖、UDP 超时等选项 |

所以只写一条 `sniff` 不会让任何流量改道。它的价值在于让后面的规则多了可以比对的内容。

## 同一条规则里，哪些条件是“或”，哪些是“且”

官方把默认规则的条件分成几组。组内满足任意一项即可，组与组之间必须同时满足：

1. **目标地址**：`domain`、`domain_suffix`、`domain_keyword`、`domain_regex`、`ip_cidr`、`ip_is_private`
2. **目标端口**：`port`、`port_range`
3. **来源地址**：`source_ip_cidr`、`source_ip_is_private`
4. **来源端口**：`source_port`、`source_port_range`
5. **其他字段**：`inbound`、`network`、`protocol`、`process_name` 等，每一项都要满足

例如一条规则同时写了 `domain_suffix`、`ip_cidr` 和 `port`，意思是“域名后缀符合，或者 IP 在网段内”，并且端口也符合。很多人以为域名和 IP 要同时满足，其实它们在同一组里。

需要“域名符合，并且 IP 也符合”这种关系，就用逻辑规则。把 `type` 写成 `logical`，`mode` 选 `and` 或 `or`，再把子条件放进 `rules`。子规则只写条件，动作写在外层。另外，`invert` 会把整条规则的匹配结果取反。

引用规则集时还有一层合并规则，写在[规则集配置知识](/config/rule-set/)里。

## 一份可以逐条读的示例

这份示例演示嗅探、DNS 劫持、局域网直连、拒绝和分流怎样排队。结构完整，但代理地址是文档保留地址，不能连通：

```json
{
  "dns": {
    "servers": [
      { "type": "local", "tag": "local-dns" }
    ]
  },
  "inbounds": [
    {
      "type": "mixed",
      "tag": "mixed-in",
      "listen": "127.0.0.1",
      "listen_port": 2080
    }
  ],
  "outbounds": [
    { "type": "direct", "tag": "direct" },
    {
      "type": "socks",
      "tag": "proxy",
      "server": "192.0.2.10",
      "server_port": 1080
    }
  ],
  "route": {
    "rules": [
      { "action": "sniff" },
      {
        "type": "logical",
        "mode": "or",
        "rules": [
          { "protocol": "dns" },
          { "port": 53 }
        ],
        "action": "hijack-dns"
      },
      { "ip_is_private": true, "action": "route", "outbound": "direct" },
      { "domain_suffix": ["ads.example.org"], "action": "reject" },
      {
        "domain_suffix": ["example.com"],
        "ip_cidr": ["203.0.113.0/24"],
        "port": [80, 443],
        "action": "route",
        "outbound": "proxy"
      }
    ],
    "final": "direct",
    "auto_detect_interface": true,
    "default_domain_resolver": "local-dns"
  }
}
```

按顺序看：

1. `sniff` 没有条件，对所有连接执行，然后继续。
2. 逻辑规则用 `or`。识别为 DNS 协议，或者目标端口是 53，两者有一个成立就交给 DNS 模块。
3. 目标是私有 IP 就直连。放在前面，局域网设备不会被后面的规则带走。
4. 拒绝一个域名及其子域名。
5. 目标域名属于 `example.com`，或目标 IP 在 `203.0.113.0/24` 内，并且端口是 80 或 443，才走 `proxy`。
6. 其余全部按 `final` 直连。

第 4 条不能和第 5 条对调。假如 `ads.example.org` 恰好解析到 `203.0.113.0/24` 里的地址，连接同时带着目标 IP 和嗅探到的域名，第 5 条放在前面就会按 IP 先命中，这个域名会走 `proxy`，不再被拒绝。条件可能重叠时，把范围窄的规则放在前面。

`proxy` 和 `direct` 是出站的标签，拼写要和定义完全一致，写法见[出站知识](/config/outbounds/)。

## 域名规则为什么对只有 IP 的连接不起作用

从 TUN 进来的是 IP 数据包，里面只有目标 IP。程序在发出连接之前已经自己查过 DNS，域名信息留在了程序那边。如果没有用 FakeIP 或 `dns.reverse_mapping` 保留对应关系，`domain_suffix` 就没有东西可比，不会命中。

`sniff` 的做法是读取连接最前面的数据，从中找回域名。根据官方的支持列表：

| 协议 | 能取回的域名来源 |
|---|---|
| HTTP | Host 请求头 |
| TLS | 握手中的服务器名称 |
| QUIC | 握手中的服务器名称 |

SSH、BitTorrent、STUN 这类流量可以识别出协议，但拿不到域名。这种连接要用 IP、端口、协议或进程条件。嗅探的超时时间默认是 `300ms`，可以用 `sniff` 动作的 `timeout` 修改。

反过来也有同样的问题。程序通过 `mixed` 入站把域名直接交给 sing-box 时，连接里没有目标 IP，`ip_cidr` 就缺少比对对象。需要按 IP 判断时，在前面加一条 `resolve` 动作。它会产生一次 DNS 查询。动作里写了 `server` 就用那一台，没写则按[DNS 规则](/config/dns/)选择。

> **注意** 1.11.0 之前的教程把 `sniff` 写在入站里。这种写法已在 1.13.0 移除，现在只能写成路由规则动作。

## final 与 auto_detect_interface

**`final`** 填出站的标签。留空时使用第一个出站，这个默认值容易在调整顺序时出错。

**`auto_detect_interface`** 让 sing-box 自己发出的连接绑定到系统默认网卡，防止在 TUN 模式下又绕回虚拟网卡，形成环路。它支持 Linux、Windows 和 macOS。出站自己设置了 `bind_interface` 时，这个选项对该出站不生效。需要固定网卡可以改用 `default_interface`，但两者同时写时，`default_interface` 不起作用。

**`default_domain_resolver`** 指定出站解析域名用哪台 DNS 服务器，与分流规则无关，却常常决定代理服务器本身连不连得上。

## 规则不按预期走时，这样缩小范围

- 把日志级别临时调到 `debug`，找到那个连接，看它带的是域名还是 IP。
- 只有 IP，就检查 `sniff` 是否排在域名规则前面，以及这个协议能不能取回域名。
- 有域名却走错，从第一条规则往下逐条对照，找到最先满足的那条。
- 仍然看不出来，把可疑的规则单独移到最前面试一次，确认后再放回合适的位置。

一次只移动一条规则。同时改动顺序和条件，就无法判断是哪一处起了作用。
