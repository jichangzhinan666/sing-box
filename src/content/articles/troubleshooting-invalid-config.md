---
path: /troubleshooting/invalid-config/
title: 为什么配置校验失败
description: 把 sing-box 配置错误分成五层：JSON 语法、未知字段、类型错误、标签引用、版本不符。每层给出最小错误例子和判断方法，并说明 check 命令能查到哪里。
primaryKeyword: sing-box config 错误
searchIntent: 配置文件导入或检查时报错，想知道错在哪一层、该怎么改
category: troubleshooting
platforms: [windows, macos, linux, android, ios]
coreVersionRange: "1.14.x"
guiVersion: null
publishedAt: 2026-12-29
updatedAt: 2026-12-29
verifiedAt: 2026-12-29
author: kevin
verification: source-checked
sources:
  - title: 配置引言：结构与检查命令（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: JSON Schema（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/schema/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 弃用功能列表（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/deprecated/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 迁移指南（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/migration/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: HTTP 客户端（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/shared/http-client/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 更新日志：注释过滤与格式化（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/changelog/
    version: "1.14.12"
    checkedAt: 2026-12-29
related: [/tools/config-check/, /config/structure/, /migration/, /troubleshooting/start-failed/]
faq:
  - q: "同一份配置在朋友那里能用，到我这里就报错，为什么？"
    a: "先比较两边的核心版本。字段会随版本加入或移除，同一份文件在不同核心上结果可以不同。用 sing-box version 看清版本再查字段。"
  - q: "编辑器把字段标红，就一定要删吗？"
    a: "不一定。官方 schema 不列出已弃用的字段，标红可能是拼错，也可能是仍能使用的旧写法。先查[版本迁移](/migration/)，再决定改名还是删除。"
  - q: "配置里可以写注释吗？"
    a: "sing-box 会过滤配置里的注释，1.14.0 起格式化也会保留它们。但标准 JSON 不允许注释，别的编辑器或校验工具可能因此报错。"
draft: false
---

配置校验失败，按这个顺序查：JSON 语法、未知字段、类型、标签、版本。前一层没通过时，后一层的结论不可靠。例如少了一个逗号，解析器根本读不到后面的字段，这时去改 DNS 没有意义。

动手前先复制一份原文件。下面每一层都只改一处，改完重新检查。

## 先用 check 得到第一条报错

装有命令行核心时，在终端运行：

```bash
sing-box check -c config.json
```

`-c` 指定要检查的文件。`check` 只检查配置，不启动代理服务。它给出的结论针对你手里这个核心版本，因此比任何在线说明都更有参考价值。

读报错时先找两样东西：字段路径和行列位置。路径里的数字从零开始，`outbounds[1]` 指第二个出站。一次只处理第一条，后面的错误有可能是它连带出来的。

没有命令行核心，可以把内容粘贴到[本地配置检查器](/tools/config-check/)。它在浏览器里检查语法、标签和已移除的字段，内容不上传。最终能否运行，仍以目标版本的核心为准。

## 第一层：JSON 语法写坏了

典型现象是报错提到某行某列，或者说遇到了意外的字符。最小的例子：

```text
{
  "log": { "level": "info" }
  "outbounds": [
    { “type”: "direct", "tag": "direct" }
  ]
}
```

这里有两处错误。`log` 的右花括号后面少了逗号，`type` 用了中文引号。

解析器报告的位置，是它发现读不下去的地方，真正的错误常在前一行末尾。上面缺少的逗号，就会在读到 `"outbounds"` 时才暴露。常见原因还有：

- 括号没有成对，多出现在删掉一段配置之后。
- 连着写了两个逗号。末尾多出一个逗号时，sing-box 从 1.10.0 起接受，但其他 JSON 工具可能报错。
- 从聊天软件或网页复制，引号被自动换成中文样式。
- 文件其实不是 JSON，而是 YAML、Base64 文本，或者一张错误网页。

最后一种情况，看文件开头就能判断。sing-box 配置的最外层是一对花括号。开头是 `proxies:`、一长串字母数字或 `<html` 时，问题在来源，修改标点没有用。

## 第二层：字段名不认识

语法正确，但某个名字不在这个位置允许的范围内。下面把 `server_port` 拼错了：

```text
{
  "outbounds": [
    {
      "type": "socks",
      "tag": "proxy",
      "server": "192.0.2.10",
      "server_prot": 1080
    }
  ]
}
```

报错通常会带出这个名字。拿到名字后按三种可能排查：

1. **拼写错误。** 对照官方页面逐个字母看，注意单复数，例如顶层是 `outbounds`，规则里才是 `outbound`。
2. **放错了层级。** 名字本身存在，但不属于当前对象。例如把 `final` 写在最外层，它应该在 `route` 里。
3. **版本不对。** 字段已经移除，或者还没加入你的核心，放到第五层处理。

层级关系不清楚时，先看[配置文件的结构](/config/structure/)，分清哪些是对象，哪些是数组。

编辑器也能提前发现这类问题。1.14.0 起，在最外层加一行 `$schema`，支持它的编辑器会提供补全并标出不认识的字段：

```json
{
  "$schema": "https://sing-box.sagernet.org/schema.json",
  "outbounds": [
    { "type": "direct", "tag": "direct" }
  ]
}
```

官方网址上的 schema 会跟着预发布版更新。用 1.14 时，编辑器标红的字段不一定真有错，可以改用本机核心导出的文件，做法见[配置文件的结构](/config/structure/)。

## 第三层：名字对了，值的类型不对

现象是报错提到字段路径，并说明期望的类型与实际不同。例如把端口写成了字符串：

```text
{
  "inbounds": [
    {
      "type": "mixed",
      "tag": "mixed-in",
      "listen": "127.0.0.1",
      "listen_port": "2080"
    }
  ]
}
```

去掉 `2080` 两边的引号就对了。容易混淆的几种：

| 值 | 正确写法 | 常见错误 |
|---|---|---|
| 端口 | `2080` | `"2080"` |
| 开关 | `true` | `"true"` |
| 时长 | `"10s"` | `10` |
| 对象列表 | `[ { } ]` | 写成一个字符串 |

有一种情况不算错误。官方文档说明，数组只有一项时可以省略方括号，所以 `"inbound": "mixed-in"` 和 `"inbound": ["mixed-in"]` 都能用。看到别人的写法不带方括号，不必急着改。

## 第四层：标签没有定义，或者重复了

标签是你自己起的名字，JSON 工具不知道它们之间的关系。下面这份文件语法、字段、类型都正确，却无法按预期工作：

```text
{
  "outbounds": [
    { "type": "direct", "tag": "direct" }
  ],
  "route": {
    "final": "proxy"
  }
}
```

`route.final` 指向 `proxy`，但 `outbounds` 里没有这个标签。删掉一个节点后，忘了改引用它的地方，就会变成这样。

核对时，先列出所有定义的 `tag`，再逐个查引用。主要引用位置有：

- 出站标签：`route.final`、路由规则的 `outbound`、`detour`、选择器的 `outbounds`
- 入站标签：规则里的 `inbound`
- DNS 服务器标签：`dns.final`、DNS 规则的 `server`、`domain_resolver`、`route.default_domain_resolver`
- 规则集标签：规则里的 `rule_set`
- HTTP 客户端标签：`route.default_http_client`、远程规则集的 `http_client`

标签按原文比较，`Proxy` 和 `proxy` 是两个名字，多一个空格也算不同。同一类对象里，标签不能重复。合并两份配置之后尤其要查这一点，两边很可能都有 `direct`。

官方文档没有说明 `check` 会查到哪些引用问题。有的引用错误可能到启动时才报出来，所以检查通过后仍要看启动日志。

## 第五层：写法没错，但版本不符

前四层都正常，或者字段在教程里确实存在，就要看版本：

```bash
sing-box version
```

版本问题有两个方向。**配置比核心旧**，用到的字段已经移除。例如旧 DNS 格式在 1.14.0 移除，下面的写法不能再用：

```json old
{
  "dns": {
    "servers": [
      { "tag": "remote", "address": "tls://192.0.2.53" }
    ]
  }
}
```

1.14 里要写成带类型的形式：

```json
{
  "dns": {
    "servers": [
      { "type": "tls", "tag": "remote", "server": "192.0.2.53" }
    ]
  }
}
```

**配置比核心新**，用到的字段还没加入。例如 `http_clients` 从 1.14.0 才有，放到 1.13 里就是不认识的字段。

已弃用和已移除要分开处理。已弃用的写法多数还能运行，可以安排时间修改。例外是临近移除的几项，例如 DNS 规则里的 `outbound`、出站的 `domain_strategy`，以及有多个 DNS 服务器却没写域名解析器。1.14 命令行核心遇到它们默认拒绝启动，要和已移除的写法一样马上改，见[版本迁移](/migration/#blocked)。已移除的写法必须现在改。按旧写法查找替代方式，用[版本迁移](/migration/)页面最快。

> **版本** 有些组合单看每个字段都合法，放在一起却会在启动时被拒绝。例如 1.14 的 DNS 规则用了 `query_type`，又保留旧的地址筛选写法。报错提到两类字段不能同时使用时，往这个方向查。

## 检查通过之后

`check` 通过，说明核心接受了这份配置。它不能证明服务器在线、密码正确，也不能证明端口没被占用。接下来启动时报错，转到[启动问题怎么定位](/troubleshooting/start-failed/)。

仍然找不到错误时，用减法：保留 `log`、一个入站和一个 `direct` 出站，确认能通过，再把 `dns`、`route`、其他出站逐块加回去。加到哪一块开始报错，问题就在哪一块。
