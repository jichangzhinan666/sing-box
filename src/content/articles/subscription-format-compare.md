---
path: /subscription/format-compare/
title: 订阅格式如何区分
description: 对照 sing-box 原生 JSON、远程配置、节点分享链接和 Clash YAML：各自装了什么，路由、DNS、策略组和规则集换格式后还剩多少，以及为什么导入成功、连接成功和长期可用要分开验证。
primaryKeyword: sing-box Clash 格式
searchIntent: 手里有 Clash 订阅或 V2Ray 链接，想知道和 sing-box 配置差在哪里，转换之后会丢什么
category: subscription
platforms: [windows, macos, linux, android, ios]
coreVersionRange: "1.14.x"
guiVersion: null
publishedAt: 2026-12-29
updatedAt: 2026-12-29
verifiedAt: 2026-12-29
author: kevin
verification: source-checked
sources:
  - title: 图形客户端通用功能（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/clients/general/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 规则集（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/rule-set/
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
  - title: 弃用功能列表（官方文档，v1.14.12 标签）
    url: https://github.com/SagerNet/sing-box/blob/v1.14.12/docs/deprecated.md
    version: "1.14.12"
    checkedAt: 2026-12-29
related: [/subscription/, /protocols/, /config/rule-set/, /config/route/]
faq:
  - q: 把 Clash 的 YAML 改成 JSON 语法，sing-box 能读吗？
    a: 不能。YAML 和 JSON 只是书写形式，两个软件的字段名、规则结构和 DNS 模型都不同，换了括号仍是 Clash 配置。
  - q: 第三方客户端能导入 Clash 订阅，说明 sing-box 支持 Clash 吗？
    a: 说明那款客户端会在本机做转换。官方文档只把 sing-box 配置作为配置文件的内容，没有写支持 Clash 订阅。
  - q: Clash API 和 Clash 订阅有关系吗？
    a: 没有。Clash API 是让控制面板连接 sing-box 的接口，不会读取 Clash 配置。说明见 [实验性功能](/config/experimental/)。
draft: false
---

四种常见的东西都被叫作“订阅”，区别在于装了多少内容。原生 JSON 是一份能直接运行的配置；远程配置是给这份 JSON 配一个网址；分享链接只描述一个节点；Clash YAML 是另一款软件的完整配置。

## 一张表看清装了什么

| | 原生 JSON | 远程配置 | 分享链接 | Clash YAML |
|---|---|---|---|---|
| 本质 | sing-box 配置文件 | 网址加上它返回的原生 JSON | 一行一个节点 | Clash 系软件的配置文件 |
| 节点资料 | 有 | 有 | 有 | 有 |
| 路由规则 | 有 | 有 | 没有 | 有，写法不同 |
| DNS | 有 | 有 | 没有 | 有，模型不同 |
| 规则集 | 有 | 有 | 没有 | 有，文件格式不同 |
| 接入方式（入站、TUN） | 有 | 有 | 没有 | 有，字段不同 |
| 自动更新 | 没有 | 默认 60 分钟 | 链接本身没有 | 看客户端 |
| sing-box 官方客户端能否直接用 | 能，作为本地配置 | 能 | 文档没有写支持 | 文档没有写支持 |

远程配置算不上新格式，它和原生 JSON 的内容完全一样，多出来的是更新来源。所以排查时可以把网址返回的内容存成本地配置来试：本地能启动而远程不行，问题在网址或认证；两边都不行，问题在内容。

怎样从开头几行认出手里的文件，在 [订阅格式的判断方法](/subscription/) 里有对照表，这里只讲换格式时会发生什么。

## 分享链接：能带走节点，带不走规则

`vless://`、`trojan://` 这类链接把地址、端口、凭据和少量参数压成一行。它原本就没有路由和 DNS，换成 sing-box 时要自己补上。

节点参数也不是每一项都能对应。sing-box 官方文档写明了几处与其他实现的差异：

- 传输层只有 HTTP、WebSocket、QUIC、gRPC 和 HTTPUpgrade。没有 mKCP，也没有 DomainSocket，链接里用到它们的节点无法照搬。
- 没有单独的 TCP 传输类型。普通 TCP 就是不写 `transport`，伪装成 HTTP 的那种归到 HTTP 传输。
- QUIC 传输不支持额外加密，对端开启了就连不上。
- Hysteria2 官方程序有一种用户名加密码的认证方式，sing-box 没有对应字段，要把 `用户名:密码` 整体填进 `password`。

分享链接也缺少统一的官方标准，不同软件生成的参数名可能不同。同一条链接在甲软件能用、乙软件报错，往往是某个参数没被认出来。各协议在 sing-box 里需要哪些字段，见 [协议与连接资料](/protocols/)。

## Clash YAML：概念相近，写法要重做

Clash 配置和 sing-box 配置覆盖的范围差不多，很多概念能找到对应，但没有一项可以原样复制。

| Clash 里的概念 | sing-box 里相近的东西 | 转换时要留意 |
|---|---|---|
| `proxies` | `outbounds` 里的各协议 | 字段名不同，TLS 和传输层要拆成子对象 |
| `proxy-groups` 手动选择 | `selector` 出站 | 组里引用的是出站标签，标签必须存在 |
| `proxy-groups` 自动测速 | `urltest` 出站 | 默认测试间隔 3 分钟，容差 50 毫秒 |
| `rules` 每行一条文本 | `route.rules` 里的对象 | 匹配条件和动作分开写 |
| 最后的 `MATCH` | `route.final` | 不写时使用第一个出站，容易走错 |
| `rule-providers` | `route.rule_set` | 规则文件格式不同，不能只换网址 |
| `dns` 的分组和回退 | `dns.servers` 加 `dns.rules` | 判断逻辑不同，通常要重写 |
| 模式切换 | `clash_mode` 规则条件 | 需要在规则里写明每种模式的行为 |

### 规则集是最容易误会的一项

sing-box 的规则集有两种文件：JSON 写的源文件，后缀 `.json`；编译后的二进制文件，后缀 `.srs`。Clash 的规则文件是 YAML、纯文本或它自己的二进制格式。把 Clash 的规则网址填进 `route.rule_set`，sing-box 会下载到一份读不懂的文件。

另一个坑是 `GEOIP` 和 `GEOSITE`。Clash 规则里很常见，早期 sing-box 也有同名字段，但它们在 1.12.0 已移除，要改用规则集。老的转换模板如果还在生成这两个字段，1.14 会报错。下面的片段演示现在的写法，用本地规则集文件匹配，没有节点，不能单独使用：

```json
{
  "outbounds": [
    { "type": "direct", "tag": "direct" }
  ],
  "route": {
    "rule_set": [
      {
        "type": "local",
        "tag": "my-sites",
        "format": "source",
        "path": "my-sites.json"
      }
    ],
    "rules": [
      { "rule_set": "my-sites", "action": "route", "outbound": "direct" }
    ]
  }
}
```

规则集的来源和版本要求见 [规则集配置知识](/config/rule-set/)。

### DNS 最难自动转换

Clash 的 DNS 靠一组主服务器、一组回退服务器和筛选条件工作。sing-box 则是先定义带标签的服务器，再用规则指定哪个域名交给哪一台。两边的思路不同，转换工具通常只能给出一套固定模板，未必保留你原来的意图。1.14.0 又移除了旧的服务器写法，还在生成旧格式的模板会直接报错。

## 客户端替你转换，是客户端的本事

有些第三方软件接受各种链接，在本机转成 sing-box 配置再交给核心运行。用起来省事，但要记住三点。

能导入说明那款软件认识这种格式，换一款软件、换回官方客户端，结论可能就变了。转换结果由它决定，它可能丢掉认不出的节点或规则，也可能换上自带的规则。出了问题，先导出它生成的 JSON 看实际内容，光看订阅网址找不到原因。

所以服务商页面写“支持 sing-box”，要弄清指的是提供原生 JSON，还是“某款软件可以导入”。前者可以在官方客户端里直接用，后者离开那款软件就不成立。

> **安全** 本机转换和在线转换是两回事。在线转换要把订阅网址交给第三方服务器，等于交出凭据，本站不推荐任何这类服务。

## 导入成功、连接成功、长期可用，分三次验证

**导入成功**只证明内容能被解析，字段名和类型没有大错。服务器地址写错、密码过期，这一步都发现不了。

**连接成功**要看实际流量：选定一个节点，打开网页，在日志里确认请求走了预期的出站。如果规则把请求送去了直连，网页照样能开，看起来像成功，其实没有经过代理。请求怎样被分配，见 [路由规则的匹配顺序](/config/route/)。

**长期可用**要等两类变化发生之后才知道。一类是服务商更新内容，远程配置能否正常刷新，新增节点能否出现在分组里。另一类是 sing-box 升级，旧字段被移除后，对方多久更新模板。

验收一份新订阅，可以按这个顺序：先导入并启动，再逐个节点看连接，然后手动更新一次，最后隔几天再看更新时间是否前进。
