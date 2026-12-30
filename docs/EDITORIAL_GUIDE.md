# 编辑规范

写给每一位撰稿和核对的人。先读 [CONFIG_COMPATIBILITY.md](CONFIG_COMPATIBILITY.md)，里面是版本事实。

## 读者

第一次接触 sing-box、或者手里有一份配置却跑不起来的中文用户。读者懂得安装软件，不一定懂网络术语。术语第一次出现时用一句话说明。

## 文件

文章放在 `src/content/articles/`，文件名把路径里的斜杠换成连字符，例如 `/config/route/` → `config-route.md`。

```yaml
---
path: /config/route/            # 与 src/data/routes.ts 一致
title: 路由如何决定请求去向       # 等于 routes.ts 里的 h1
description: 70–110 个汉字，说清这页能解决什么，不堆关键词
primaryKeyword: sing-box 路由
searchIntent: 一句话写读者带着什么问题来
category: config                # windows | platform | config | subscription | protocol | troubleshooting | guide
platforms: [windows, macos, linux, android, ios]
coreVersionRange: "1.14.x"
guiVersion: null                # 只有讲图形客户端时填，例如 "1.14.12"
publishedAt: 2026-12-29
updatedAt: 2026-12-29
verifiedAt: 2026-12-29
author: kevin
verification: source-checked    # 没有实机操作，只能写这个
sources:
  - title: 路由（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/route/
    version: "1.14.12"
    checkedAt: 2026-12-29
related: [/config/rule-set/, /config/dns/]   # 2–4 个，必须在 routes.ts 里且 status 不是 draft
faq:                            # 2–4 条，本页特有的真实问题；没有就写 []
  - q: 完整问句？
    a: 先给结论，再补一两句理由。可用 [锚文本](/path/) 链接。
draft: false
---
```

正文从二级标题 `##` 开始，不写一级标题。正文不再重复 FAQ、来源列表、相关文章，这些由模板输出。

## 正文

- 第一段直接回答标题的问题，或说明这页适用谁、能得到什么。不写“本文将介绍”。
- 结构随任务变：概念页讲关系和对照，操作页讲步骤和每步该看到什么，排错页讲现象、判断、处理。不要每篇同一套小标题。
- 小标题写具体内容，例如“规则从上往下匹配，遇到最终动作就停”，不写“核心概念解析”。
- 1000–1800 个汉字，复杂主题可以更长。讲完就停，不加总结段。
- 句子短，说人话。不用“赋能、助力、轻松、一站式、全面、深入、至关重要、值得注意的是、总而言之、不仅……而且”。少用破折号和感叹号。不用 emoji。
- 不用“不是 A，而是 B”的句式做强调，直接说 B。
- 不写“我们实测、亲测”。没有实机操作。讲界面时写“根据官方文档”，并提醒不同版本的按钮位置可能不同。界面上没有官方文档依据的按钮名，不要写出来。
- 品牌写法：sing-box。`singbox` 只在每篇最多出现一次、读起来自然的地方用。
- 站内链接 2–4 个写进正文，锚文本描述目标内容，不写“点击这里”。
- 提示用引用块，以 `**注意**`、`**版本**` 或 `**安全**` 开头，每篇不超过三个。

## 配置示例

- 目标版本 1.14.x。不能出现已移除字段；讲迁移需要展示旧写法时，代码块用 ```` ```json old ````。
- 代码块写 ```` ```json ````，内容必须是能被 `JSON.parse` 解析的合法 JSON，不带注释，不带省略号。
- 片段也写成从根对象开始的完整层级，例如 `{ "route": { "rules": [] } }`，这样检查脚本能逐个对照官方 schema。
- 地址只用 `127.0.0.1`、`example.com`、`example.org`、`192.0.2.0/24`、`198.51.100.0/24`、`203.0.113.0/24`、`2001:db8::/32`。需要密码、UUID 的地方写 `"REPLACE_WITH_YOUR_PASSWORD"` 或 `"00000000-0000-0000-0000-000000000000"`。
- 示例前用一句话说明它演示什么，以及它是不是完整可运行的配置。
- 命令块用 ```` ```powershell ````、```` ```bash ````，只写官方文档出现过的命令。

## 引用官方内容

用自己的话重写。不大段照抄官方文档，也不照搬官方整段示例。每条版本结论都要能在 `sources` 里的页面找到。查不到的写“官方文档没有说明”，不要猜。

## 安全

- 不教关闭防火墙、杀毒软件或证书校验（`insecure`）。
- 控制接口示例只监听 `127.0.0.1`。
- 不出现订阅链接、节点、真实服务商凭据，也不推荐在线订阅转换。
- 涉及系统网络改动时，写清影响范围和怎样恢复。
- 内容限于自己有权使用的网络和服务，不写规避审查的技巧。

## 字段数据

`src/data/fields/<模块>.json` 是数组，每项：

```json
{
  "path": "route.final",
  "module": "route",
  "type": "string",
  "required": false,
  "default": null,
  "description": "自己写的中文说明，一到两句。",
  "since": null,
  "deprecatedSince": null,
  "removedSince": null,
  "platforms": [],
  "docUrl": "https://sing-box.sagernet.org/zh-Hans/docs/configuration/route/",
  "relatedErrors": []
}
```

- `path` 用点号；数组元素写 `[]`，例如 `route.rules[].domain_suffix`、`inbounds[tun].address`（方括号里写 type）。
- `default` 只有官方写明才填，填字符串，例如 `"10s"`；没写就是 `null`。
- `since` 只有官方标了“自 x 起”才填；否则 `null`，页面会显示“官方未标注”。
- `platforms` 为空表示官方没有限定平台；有限定才列，例如 `["linux"]`。
- 每个模块 8–20 个读者真正会用到的字段，不求全。
