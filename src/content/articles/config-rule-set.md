---
path: /config/rule-set/
title: 规则集配置知识
description: 比较 sing-box 内联、本地、远程三种规则集，说明 source 与 binary 格式、版本 1 到 5 对应的核心、下载与缓存设置，以及 1.14 更正后的匹配语义。
primaryKeyword: sing-box 规则集
searchIntent: 想把大量域名或 IP 规则放进规则集，或者需要从 geoip、geosite 迁移过来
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
  - title: 规则集（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/rule-set/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 源文件格式（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/rule-set/source-format/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 无头规则（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/rule-set/headless-rule/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 更新日志：1.14.0 规则集变更（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/changelog/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 迁移指南（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/migration/
    version: "1.14.12"
    checkedAt: 2026-12-29
related: [/config/route/, /config/dns/, /config/experimental/, /migration/]
faq:
  - q: "download_detour 现在还能用吗？"
    a: "1.14 仍可用，但已经弃用，官方计划在 1.16.0 移除。新配置在顶层定义 http_clients，再由规则集的 http_client 引用。"
  - q: "远程规则集每次启动都会重新下载吗？"
    a: "启用 experimental.cache_file 后会缓存下载结果。没有缓存又遇到网络不通时，启动可能受影响，可以用 initial_path 准备一份初始文件。"
  - q: "规则集里能直接写走哪个出站吗？"
    a: "不能。规则集只描述匹配条件，动作写在引用它的路由规则或 DNS 规则里。同一份规则集因此可以在不同地方配不同动作。"
draft: false
---

规则集是一组可以单独存放、反复引用的匹配条件。它在 `route.rule_set` 里定义，用 `tag` 命名，路由规则和 DNS 规则再通过标签引用。域名或网段有几十条以上，或者同一批条件要用在多处时，用规则集比全部写进主配置更好维护。

## 三种来源怎么选

| 类型 | 内容放在哪里 | 适合 |
|---|---|---|
| `inline` | 直接写在配置里，1.10.0 加入 | 条目少，想和配置一起管理 |
| `local` | 本机文件，`path` 指定位置 | 自己维护，或设备不方便联网更新 |
| `remote` | 网址，`url` 指定位置 | 多台设备共用，需要定期更新 |

本地文件从 1.10.0 起会在修改后自动重新载入，不用重启。远程规则集按 `update_interval` 更新，留空时间隔是 `1d`。

下面的示例把三种类型放在一起。它省略了入站，网址和代理地址都是占位，不能直接运行：

```json
{
  "dns": {
    "servers": [
      { "type": "local", "tag": "local-dns" }
    ]
  },
  "http_clients": [
    { "tag": "rules-download", "detour": "proxy" }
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
    "rule_set": [
      {
        "type": "inline",
        "tag": "office",
        "rules": [
          { "domain_suffix": ["intranet.example.org"] }
        ]
      },
      {
        "type": "local",
        "tag": "my-sites",
        "format": "source",
        "path": "rules/my-sites.json"
      },
      {
        "type": "remote",
        "tag": "shared-list",
        "format": "binary",
        "url": "https://example.com/rules/shared-list.srs",
        "initial_path": "rules/shared-list.srs",
        "http_client": "rules-download",
        "update_interval": "1d"
      }
    ],
    "rules": [
      { "action": "sniff" },
      { "rule_set": ["office"], "action": "route", "outbound": "direct" },
      {
        "rule_set": ["my-sites", "shared-list"],
        "action": "route",
        "outbound": "proxy"
      }
    ],
    "final": "direct",
    "default_http_client": "rules-download",
    "default_domain_resolver": "local-dns"
  },
  "experimental": {
    "cache_file": { "enabled": true }
  }
}
```

一条规则引用多个规则集时，命中其中任意一个就算满足。

## source 与 binary：同一份内容的两种形式

`source` 是可以直接编辑的 JSON，扩展名通常是 `.json`。`binary` 是编译后的文件，扩展名通常是 `.srs`，不适合手工修改。`path` 或 `url` 以这两个扩展名结尾时，`format` 可以省略。写出来更清楚，扩展名不规范时则必须写。

源文件有自己的结构，不能把整份 sing-box 配置当成规则集：

```json fragment
{
  "version": 5,
  "rules": [
    { "domain_suffix": ["example.com", "example.org"] },
    { "ip_cidr": ["203.0.113.0/24"] }
  ]
}
```

官方给出的编译命令如下，`--output` 可以省略：

```bash
sing-box rule-set compile --output my-sites.srs my-sites.json
```

保留 `.json` 原件，修改后重新编译。只留下 `.srs`，以后查看和修改都不方便。

## 版本号跟着核心走

源文件里的 `version` 是规则集格式的版本，和你的规则更新到第几版无关：

| 版本 | 起始核心 | 增加的内容 |
|---|---|---|
| 1 | 1.8.0 | 最初的格式 |
| 2 | 1.10.0 | 优化二进制规则集里 `domain_suffix` 的内存占用 |
| 3 | 1.11.0 | 网络类型、是否计费、是否受限等条件 |
| 4 | 1.13.0 | 网络接口地址与默认接口地址条件 |
| 5 | 1.14.0 | `package_name_regex` |

规则集要给几台版本不同的设备使用时，按最旧的核心选版本号，也不要使用它不认识的条件。只有域名和 IP 的列表，用不到高版本新增的字段。

规则集里的条件比路由规则少。`inbound`、`protocol`、`rule_set` 都不能写进去，动作也不能写。官方把这种只有条件、没有动作的规则叫作无头规则，支持哪些字段以无头规则页面为准。

## 远程规则集的下载、缓存和首次启动

**由谁下载。** 1.14.0 新增顶层的 `http_clients`，规则集通过 `http_client` 引用其中一个。没有指定时，使用 `route.default_http_client`；它也为空时，使用 `http_clients` 里的第一个。

旧配置用 `download_detour` 指定下载走哪个出站，现在改为在 HTTP 客户端里写 `detour`，就像上面示例的 `rules-download`。完全不定义 `http_clients` 时，1.14 仍会隐式使用默认出站下载。这种隐式行为和 `download_detour` 都在 1.14.0 弃用，计划在 1.16.0 移除。

**保存在哪里。** 启用 `experimental.cache_file.enabled` 后，下载结果会写进缓存文件，默认文件名是 `cache.db`。没有启用缓存，就没有可供下次启动使用的副本。其他相关选项见[实验性功能与风险](/config/experimental/)。

**第一次启动怎么办。** 如果下载规则集要走代理，而代理此时又不可用，首次启动就可能拿不到内容。1.14.0 新增的 `initial_path` 指向一份本机文件，启动时没有缓存可用，就先用它的内容。

几个规则集只有名称不同，可以把 `tag` 写成数组，并在 `url`、`path` 或 `initial_path` 里用 `{tag}` 占位。这也是 1.14.0 加入的写法，内联类型不支持多个标签。

> **安全** 远程规则集的提供者可以改变哪些流量走哪条路。只使用你信任的来源，网址用 HTTPS，重要的规则最好自己保存一份本地文件。

## 1.14 更正了匹配语义，混写条件要重新检查

过去的说法是，规则集里的字段会合并进引用它的规则。1.14.0 把合并限定在一种情况：规则集里只有一条默认规则，并且没有使用 `invert`。其他规则集一律当作一个独立条件，其中任意一条规则命中，这个条件就成立。

差别出现在同时写 `rule_set` 和其他目标条件的时候。假设有这样一条规则：

```json
{
  "route": {
    "rule_set": [
      {
        "type": "inline",
        "tag": "list-a",
        "rules": [
          { "domain_suffix": ["example.org"] },
          { "ip_cidr": ["203.0.113.0/24"] }
        ]
      }
    ],
    "rules": [
      {
        "rule_set": ["list-a"],
        "domain_suffix": ["example.com"],
        "action": "reject"
      }
    ]
  }
}
```

`list-a` 有两条规则，因此算独立条件，必须和 `domain_suffix` 同时满足，访问 `example.org` 不会被拒绝。如果删掉其中的 `ip_cidr` 那条，规则集只剩一条默认规则，就会合并进外层，变成“`example.org` 或 `example.com`”都拒绝。规则集只是增减了一条内容，外层规则的含义却变了。

最稳妥的写法是不混用：引用规则集的规则只写 `rule_set`，其他域名另写一条。确实需要组合，就用[路由规则](/config/route/)里的逻辑规则，把关系写明。

## 从 geoip、geosite 迁过来

`geoip` 和 `geosite` 在 1.8.0 弃用，1.12.0 移除，1.14 不能再用。迁移分四步：

1. 把每个 `geosite` 或 `geoip` 分类换成一个规则集，定义在 `route.rule_set`。
2. 规则里的 `"geosite": "分类名"` 改成 `"rule_set": "对应标签"`。
3. `geoip` 的 `private` 不需要规则集，直接用 `ip_is_private`。
4. 原来的 `source_geoip` 改为引用规则集，再加 `rule_set_ip_cidr_match_source`。

自己维护的旧数据库，可以用 `sing-box geoip` 和 `sing-box geosite` 这两组命令协助转换。

不要原样照抄官方迁移页 GeoIP 和 Geosite 两节的“新写法”。两节都带有 `download_detour`，它在 1.14 已经弃用，应换成 `http_client`。GeoIP 一节还用了旧名 `rule_set_ipcidr_match_source`，这个名字在 1.11.0 已移除，要写成 `rule_set_ip_cidr_match_source`。

DNS 规则也能引用规则集。只含 IP 的规则集比对的是解析结果，在 1.14 里应配合 `evaluate` 和 `match_response` 使用，做法见[DNS 与路由规则怎样配合](/config/dns/)。
