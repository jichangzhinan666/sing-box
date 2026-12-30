---
path: /config/structure/
title: "sing-box JSON 配置文件怎么读？"
description: 拿到一份 sing-box JSON 配置，先看 inbounds、outbounds 和 route.final，再看规则与 DNS。附顶层键表、标签引用表，以及语法、schema、核心检查、真实连接四种检查的区别。
primaryKeyword: sing-box JSON
searchIntent: 拿到一份很长的 JSON 配置，不知道从哪里看起，也不知道各段之间怎样连接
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
  - title: 配置总览（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: JSON Schema（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/schema/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 在线 JSON Schema（含预发布字段）
    url: https://sing-box.sagernet.org/schema.json
    version: "1.15.0-beta.7"
    checkedAt: 2026-12-29
  - title: 路由（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/route/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 顶层结构与标签重复检查（v1.14.12 源码 option/options.go）
    url: https://github.com/SagerNet/sing-box/blob/v1.14.12/option/options.go
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: check 命令的实现（v1.14.12 源码 cmd/sing-box/cmd_check.go）
    url: https://github.com/SagerNet/sing-box/blob/v1.14.12/cmd/sing-box/cmd_check.go
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 规则引用的检查时机（v1.14.12 源码 route/router.go）
    url: https://github.com/SagerNet/sing-box/blob/v1.14.12/route/router.go
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 命令行公共参数 -c 与 -D（v1.14.12 源码 cmd/sing-box/cmd.go）
    url: https://github.com/SagerNet/sing-box/blob/v1.14.12/cmd/sing-box/cmd.go
    version: "1.14.12"
    checkedAt: 2026-12-29
related: [/config/inbounds/, /config/outbounds/, /config/route/, /tools/config-check/]
faq:
  - q: "配置文件必须把 14 个顶层键都写上吗？"
    a: "不用。用不到的模块整段省略即可，空的 {} 或 [] 也没有必要保留。一份只在本机监听、全部直连的配置，写 inbounds 和 outbounds 两段就能表达清楚。"
  - q: "顶层键的先后顺序会影响结果吗？"
    a: "不会，JSON 对象靠键名取值。数组里的顺序才有意义，例如 route.rules 从前往后匹配，route.final 留空时使用 outbounds 里的第一个出站。"
  - q: "编辑器没有标红，为什么核心还是报错？"
    a: "编辑器只按 schema 检查字段名和类型。标签指向了不存在的对象、端口已被占用、证书文件读不到，这些要由目标版本的核心判断，可以按[配置校验失败的排查顺序](/troubleshooting/invalid-config/)处理。"
draft: false
---

先找 `inbounds`、`outbounds` 和 `route.final`，这三处说明流量从哪里进、有哪些出口、默认走哪个出口。主干清楚之后，再看路由规则和 DNS。

一份 sing-box 配置就是一个 JSON 对象，最外层最多有 14 个键。每个键对应一个模块，模块之间靠标签互相指认。

## 按这个顺序读，先看主干再看例外

1. **`inbounds`**：流量从哪里进来。看每一项的 `type`，有监听端口的再看 `listen` 和 `listen_port`。
2. **`outbounds`**：有哪些出口。先只记下每一项的 `tag` 和 `type`，服务器参数可以跳过。
3. **`route.final`**：没有规则命中时走哪个出口。它填的是出站的 `tag`，留空就用第一个出站。
4. **`route.rules`**：哪些流量是例外。从上往下读，每条先看条件，再看 `action` 和 `outbound`。
5. **`dns`**：域名由谁解析。先看 `servers` 和 `final`，再看 `rules`。它和路由规则怎样分工，见[DNS 与路由规则分别负责什么](/config/dns/)。

文件很长，通常是因为 `outbounds` 里线路多，或者规则里列了很多域名。这两部分先跳过，不影响看懂主干。

## 14 个顶层键各管一块

下表按官方文档的顺序排列。“形式”一栏要记住：写成对象的模块只有一份设置，写成数组的模块可以放很多项。

| 键 | 形式 | 管什么 |
|---|---|---|
| `$schema` | 字符串 | 告诉编辑器用哪份字段定义做补全和检查 |
| `log` | 对象 | 日志级别与输出位置 |
| `dns` | 对象 | DNS 服务器、DNS 规则与缓存 |
| `ntp` | 对象 | 内置的时间同步 |
| `certificate` | 对象 | 信任哪些 CA 证书 |
| `certificate_providers` | 数组 | 给服务端自动申请或取得证书 |
| `http_clients` | 数组 | 下载规则集等资源时用的 HTTP 客户端 |
| `network_namespaces` | 数组 | Linux 网络命名空间 |
| `endpoints` | 数组 | 同时有入站和出站行为的协议，例如 WireGuard |
| `inbounds` | 数组 | 流量从哪里进来 |
| `outbounds` | 数组 | 流量从哪里出去 |
| `route` | 对象 | 流量怎样分配，规则集也定义在这里 |
| `services` | 数组 | API、DERP 等附带服务 |
| `experimental` | 对象 | 缓存文件、Clash API 等 |

日常使用集中在 `log`、`dns`、`inbounds`、`outbounds`、`route` 五段。其余模块用到时再查官方文档。

## 对象、数组、标签，三样东西要分清

**对象**用花括号，里面是“键：值”。同一个对象里键名不能重复，先后顺序没有影响。

**数组**用方括号，里面是一串同类的东西。`inbounds` 里每一项都是一个入站，每一项又是一个对象，用 `type` 说明自己是哪一类。报错信息里的 `inbounds[0]` 指第一项，因为计数从 0 开始。

**标签**是你给某一项起的名字，写在 `tag` 里。它不是软件认识的关键词，叫 `proxy`、`home` 还是 `a1` 都可以，只要引用它的地方写得一模一样，大小写也要相同。

下面这份示例把三样东西放在一起。它结构完整，监听本机端口，流量全部直连，不含任何线路：

```json
{
  "$schema": "https://sing-box.sagernet.org/schema.json",
  "log": { "level": "info", "timestamp": true },
  "dns": {
    "servers": [{ "type": "local", "tag": "dns-local" }],
    "final": "dns-local"
  },
  "inbounds": [
    {
      "type": "mixed",
      "tag": "mixed-in",
      "listen": "127.0.0.1",
      "listen_port": 2080
    }
  ],
  "outbounds": [{ "type": "direct", "tag": "direct" }],
  "route": {
    "rules": [{ "inbound": ["mixed-in"], "action": "sniff" }],
    "default_domain_resolver": "dns-local",
    "final": "direct"
  }
}
```

`mixed-in`、`dns-local`、`direct` 这三个标签各出现至少两次：写在 `tag` 里的是定义，其余是引用。改名时要一起改。

按前面的顺序读这份示例：流量从本机 2080 端口进来，出口只有 `direct`，默认也走 `direct`。唯一的规则只做嗅探，不改变去向。域名由 `dns-local` 解析。

## 谁引用谁

标签写错，字段名却都对，启动时照样会报错。读配置时可以照这张表核对：

| 写标签的地方 | 指向哪里的 `tag` |
|---|---|
| `route.final`、`route.rules[].outbound` | `outbounds` 或 `endpoints` |
| `route.rules[].inbound`、`dns.rules[].inbound` | `inbounds` |
| `route.rules[].rule_set`、`dns.rules[].rule_set` | `route.rule_set` |
| `route.default_domain_resolver`、出站的 `domain_resolver` | `dns.servers` |
| `dns.final`、`dns.rules[].server` | `dns.servers` |
| `selector`、`urltest` 的 `outbounds` | 其他出站 |
| 出站和 DNS 服务器的 `detour` | 出站 |
| 入站的 `detour` | 另一个入站 |
| `route.default_http_client`、远程规则集的 `http_client` | `http_clients` |
| 服务端 TLS 的 `certificate_provider` | `certificate_providers` |
| `netns` | `network_namespaces`，也可以是系统里已有的名称或路径 |

两点容易忽略。同样叫 `detour`，在出站里指向出站，在入站里指向入站。`outbounds` 和 `endpoints` 共用一套名字，v1.14.12 的源码会把两边合在一起查重，所以端点和出站不能同名。

规则里的 `inbound` 要自己多看一眼。按 v1.14.12 的源码，它只拿来和入站标签比较，写错了不会报错，那条规则只是一直不命中。

最后去向怎样选，见[路由如何决定请求去向](/config/route/)。

## “只有一项可以省略方括号”有适用范围

官方文档在部分页面注明：内容只有一项时，可以省略数组的 `[]`。例如规则条件 `"domain_suffix": ["example.com"]` 也能写成 `"domain_suffix": "example.com"`。

它适用于标了这句说明的字段。对照 1.14.12 的官方 schema，`inbounds`、`outbounds`、`route.rules` 这类装着对象的列表只接受数组，即使只有一项也要保留方括号。拿不准时，列表字段一律保留方括号。

## 让编辑器帮你检查字段名

`$schema` 从 1.14.0 起可用。支持 JSON Schema 的编辑器读到它，就能补全字段名，并标出不认识的字段。值可以用官方在线地址，也可以用本机核心导出的文件：

```bash
sing-box schema -o schema.json
```

导出的文件反映当前这份程序包含的功能。随后把 `$schema` 改成 `"./schema.json"` 即可。

使用 1.14 稳定版时，建议用导出的文件。2026-12-29 核对，在线地址上的 schema 已经包含 1.15 预发布版的字段，例如 `resolve` 动作的 `route_only`，同时去掉了 TUN 的 `stack`。`stack` 在 1.14 里仍是正常字段，按在线版本检查却会被标红。

> **版本** 官方 schema 不列出已弃用的字段。被标红的字段有三种可能：拼错、属于别的版本、已弃用但你的版本仍能用。先查[版本迁移记录](/migration/)，再决定删不删。

## 检查、格式化、合并

官方文档的配置总览列出三条命令。第一条在官方页面里没有带参数，这里补上 `-c` 指明文件：

```bash
sing-box check -c config.json
sing-box format -w -c config.json -D config_directory
sing-box merge output.json -c config.json -D config_directory
```

- `check` 只检查配置，不启动服务。
- `format` 统一缩进。带 `-w` 会改写原文件，先留备份。官方文档没有说它会迁移旧字段，不要拿它当升级工具。
- `merge` 把多份配置合成一个文件，写到 `output.json`。合并后再跑一次 `check`，看有没有重名标签。

`-D` 指定工作目录，后面的 `config_directory` 是占位，要换成实际目录。按 v1.14.12 的源码，程序先切换到这个目录再读配置，所以 `config.json`、`output.json` 这样的相对路径都从它算起。目录不存在时会新建一个，路径写错就会提示找不到配置。已经在配置所在的文件夹里运行，可以不写 `-D`。

## 四种检查各管一层，通过前一层不代表通过后一层

| 检查 | 用什么做 | 通过后能确认 | 仍然不知道 |
|---|---|---|---|
| JSON 语法 | 任何 JSON 工具 | 括号、逗号、引号写对了 | 字段名对不对 |
| 指定版本的 schema | 支持 JSON Schema 的编辑器 | 字段名和类型符合那个版本 | 标签指向的对象是否存在 |
| 官方核心检查 | `sing-box check` | 这个版本的核心能读懂配置，并能建好各个模块 | 端口是否被占用，服务器是否可用 |
| 真实网络连接 | 启动后访问网络，同时看日志 | 权限、端口、DNS、服务器和凭据此刻都能用 | 换一个网络后是否还能用 |

第二层和第三层都要认准版本。用 1.15 的 schema 或核心检查通过，不能说明 1.14 也接受。

第三层的范围可以从 v1.14.12 的源码看出来。`check` 读入配置，创建各个模块，然后直接关闭，不进入启动阶段。所以 `route.final` 或规则里的 `outbound` 指向不存在的标签，它能发现。入站端口被占用要到启动时才知道。路由规则引用了没有定义的规则集，也要到启动时才报错。

[本站的配置检查器](/tools/config-check/)只做结构检查：JSON 语法、标签引用，以及对照官方字段清单找出过时或不认识的字段。它在浏览器里运行，不上传内容，也不运行核心，不能代替 `sing-box check`。

出错时从第一层往下查。每一层的报错例子和改法，见[为什么配置校验失败](/troubleshooting/invalid-config/)。四层里只有最后一层涉及线路，启动后连不上就转到[连接问题的核对步骤](/troubleshooting/network/)。
