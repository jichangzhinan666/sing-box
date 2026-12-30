---
path: /config/advanced/
title: 高级字段目录
description: 逐个说明 sing-box 的 ntp、certificate、certificate_providers、http_clients、network_namespaces 和 services：解决什么问题、谁用得到、从哪个版本起、有什么平台限制。
primaryKeyword: sing-box 高级配置
searchIntent: 在配置里看到少见的顶层字段，想知道它是什么、自己需不需要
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
  - title: 证书（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/certificate/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 证书提供者（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/shared/certificate-provider/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: HTTP 客户端（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/shared/http-client/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 网络命名空间（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/network-namespace/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 服务（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/service/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: NTP（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/ntp/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 废弃功能列表（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/deprecated/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 更新日志，1.14.0 条目（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/changelog/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 从源代码构建：构建标签（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/installation/build-from-source/
    version: "1.14.12"
    checkedAt: 2026-12-29
related: [/config/structure/, /config/rule-set/, /config/endpoints/, /config/experimental/]
faq:
  - q: "普通客户端配置需要写这些模块吗？"
    a: "大多不需要。使用远程规则集时，建议写上 http_clients。设备时间总是不准时，才考虑 ntp。其余几项主要给服务器管理员和 Linux 用户使用。"
  - q: "证书报错时，把 certificate.store 改成 mozilla 有用吗？"
    a: "只有在系统证书列表过旧或缺失时才可能有用。先检查设备时间、服务器名称和证书有效期。来路不明的证书不要加进信任列表，它会让持有者能够冒充网站。"
  - q: "配置里有 ccm 或 ocm 服务，升级后报错怎么办？"
    a: "删掉这两项。它们在 1.14.10 移除，1.14.12 不再接受，其余服务类型里也没有功能相同的。"
draft: false
---

这一页是六个少见模块的目录。先看表里的“谁用得到”，不符合就可以跳过。删掉用不到的模块不影响上网，前提是别处没有引用它们的标签。

| 模块 | 解决什么问题 | 谁用得到 | 起始版本 |
|---|---|---|---|
| `ntp` | 设备时间不准，加密协议握手失败 | 无法正常校时的路由器、开发板 | 官方未标注 |
| `certificate` | 指定信任哪些 CA | 系统证书缺失，或使用内部 CA 的人 | 1.12.0 |
| `certificate_providers` | 给自己的服务自动取得证书 | 架设服务端的人 | 1.14.0 |
| `http_clients` | 统一规定下载资源时怎样联网 | 使用远程规则集的人 | 1.14.0 |
| `network_namespaces` | 让入站或出站运行在隔离的网络里 | Linux 高级用户 | 1.14.0 |
| `services` | 附带运行的服务程序 | 服务器管理员 | 1.12.0 |

这些键在整份文件里的位置，见[读懂配置文件的结构](/config/structure/)。

## `ntp`：只在时间校不准时才需要

TLS、Shadowsocks、VMess 等协议依赖准确的时间。没有电池时钟的路由器断电后，时间可能停在很久以前，证书会被判为“尚未生效”或“已过期”。

`ntp` 让 sing-box 自己取得时间，提供给这些协议使用。局部示例：

```json
{
  "ntp": {
    "enabled": true,
    "server": "time.apple.com",
    "server_port": 123,
    "interval": "30m"
  }
}
```

`server` 必填，端口默认 123，间隔默认 30 分钟。它也支持拨号字段，例如用 `detour` 指定从哪个出站查询。电脑和手机会自己校时，先打开系统的自动校时，不用加这一段。

## `certificate`：决定相信哪些证书机构

`store` 选择一份默认的信任列表：

| 取值 | 含义 |
|---|---|
| `system` | 系统自带的列表，默认值 |
| `mozilla` | Mozilla 收录的列表，去掉了中国的 CA 证书 |
| `chrome` | Chrome 根证书列表，同样去掉了中国的 CA 证书，1.13.0 新增 |
| `none` | 空列表，只信任你自己加的 |

在此之外，可以用 `certificate`、`certificate_path` 或 `certificate_directory_path` 追加 PEM 格式的证书。后两种读文件，文件变化后会自动重新加载。局部示例：

```json
{
  "certificate": {
    "store": "system",
    "certificate_path": ["/etc/sing-box/internal-ca.pem"]
  }
}
```

它影响 sing-box 自己发起的 TLS 连接，不改变浏览器信任什么。公司内部服务使用自签 CA 时，追加这一张证书即可，不需要关掉证书校验。

## `certificate_providers`：给服务端用的证书来源

架设 Trojan 等需要 TLS 的服务时，证书要申请、保存、续期。1.14.0 起，这些事集中写在 `certificate_providers` 里，多个入站可以共用同一份。类型有三种：

- `acme`：向 Let's Encrypt 或 ZeroSSL 等机构申请，默认是 Let's Encrypt。需要构建标签 `with_acme`，官方默认构建已包含。
- `tailscale`：复用一个 Tailscale 端点取得证书，要先在 Tailscale 控制台启用 MagicDNS 和 HTTPS。端点的写法见[认识端点](/config/endpoints/)。
- `cloudflare-origin-ca`：向 Cloudflare 申请源站证书，需要 API 令牌或源站 CA 密钥，两者只能填一个。

下面的局部示例演示定义一次、再由入站按标签引用。域名是占位：

```json
{
  "certificate_providers": [
    {
      "type": "acme",
      "tag": "site-cert",
      "domain": ["example.com"],
      "email": "admin@example.com"
    }
  ],
  "inbounds": [
    {
      "type": "trojan",
      "tag": "trojan-in",
      "listen": "127.0.0.1",
      "listen_port": 8443,
      "users": [
        { "name": "user-a", "password": "REPLACE_WITH_YOUR_PASSWORD" }
      ],
      "tls": {
        "enabled": true,
        "server_name": "example.com",
        "certificate_provider": "site-cert"
      }
    }
  ]
}
```

示例监听本机，真正对外服务时要换成服务器地址，并保证 ACME 验证能到达。HTTP 验证用 80 端口，TLS-ALPN 验证用 443 端口。端口无法开放时，可以配置 `dns01_challenge`，改用 DNS 记录验证。

> **版本** 直接写在 TLS 里的 `acme` 对象在 1.14.0 弃用，计划 1.16.0 移除。多数字段可以原样搬到这里。

## `http_clients`：下载规则集走哪条路

sing-box 自己也要上网下载东西，例如远程规则集和 API 服务的面板。`http_clients` 定义这些请求怎样发出，再由 `route.default_http_client` 指定远程规则集默认用哪一个。下面的示例让规则集经由标签为 `proxy` 的出站下载，出站和下载地址都是占位：

```json
{
  "http_clients": [
    { "tag": "download", "detour": "proxy" }
  ],
  "outbounds": [
    { "type": "direct", "tag": "direct" },
    {
      "type": "socks",
      "tag": "proxy",
      "server": "127.0.0.1",
      "server_port": 1080
    }
  ],
  "route": {
    "default_http_client": "download",
    "rule_set": [
      {
        "type": "remote",
        "tag": "example-set",
        "format": "binary",
        "url": "https://example.com/example-set.srs",
        "update_interval": "1d"
      }
    ],
    "final": "direct"
  }
}
```

三种情况要分清：写了 `default_http_client` 就用它；没写但定义了 `http_clients`，用列表里的第一个；两者都没有，则隐式经由默认出站下载。最后一种在 1.14.0 弃用，计划 1.16.0 移除，所以使用远程规则集时应当明确写出来。

客户端默认使用 HTTP/2，`version` 还可以选 `1` 或 `3`。`engine` 默认是 `go`，另一个取值 `apple` 只能在 Apple 平台使用，官方标为实验性。规则集本身的写法见[规则集配置知识](/config/rule-set/)。

## `network_namespaces`：只有 Linux 能用

网络命名空间是 Linux 的隔离功能，每个空间有自己的网卡、路由和端口。它适合这种需求：让某几个程序走 TUN，又不动整台机器的网络。

类型有两种。`default` 接入已经存在的命名空间，`path` 必填，可以写名称或路径。`unshare` 在启动时新建一个，不需要 root，但内核要允许非特权用户创建用户命名空间。

```json
{
  "network_namespaces": [
    {
      "type": "unshare",
      "tag": "isolated",
      "pid_file": "/tmp/sing-box-netns.pid"
    }
  ],
  "inbounds": [
    {
      "type": "tun",
      "tag": "tun-in",
      "netns": "isolated",
      "address": ["198.51.100.1/30"],
      "auto_route": true
    }
  ],
  "outbounds": [{ "type": "direct", "tag": "direct" }]
}
```

TUN 填了 `netns` 以后，自动路由只在这个空间里生效。要让程序使用它，得先用系统的 `nsenter` 进入空间再启动程序，`pid_file` 里的进程号就是给这一步用的。官方还提醒，出站等拨号字段里的 `netns` 应避免引用 `unshare` 类型。

## `services`：附带运行的小服务

`services` 里每一项都是独立的服务程序，和代理功能可以没有关系：

| 类型 | 用途 | 起始版本与限制 |
|---|---|---|
| `api` | 给官方图形客户端和 Dashboard 远程查看、控制 | 1.14.0 |
| `derp` | Tailscale 的 DERP 中继服务器 | 1.12.0 |
| `resolved` | 模拟 systemd-resolved，接收 NetworkManager 等程序给出的 DNS 设置 | 1.12.0 |
| `ssm-api` | 用 RESTful 接口管理 Shadowsocks 服务端用户 | 1.12.0，对应入站要开启 `managed` |
| `hysteria-realm` | 帮助 NAT 后面的 Hysteria2 服务端与客户端会合 | 1.14.0 |
| `usbip-server`、`usbip-client` | 通过网络共享 USB 设备 | 1.14.0，支持 Linux、Windows、macOS，不支持 iOS |

一个最小片段，演示只在本机提供 `resolved` 服务。监听地址和端口是官方默认值，启用前先确认系统里没有别的程序占用它们：

```json
{
  "services": [
    {
      "type": "resolved",
      "tag": "resolved",
      "listen": "127.0.0.53",
      "listen_port": 53
    }
  ]
}
```

`api` 能改变正在运行的实例，不写 `secret` 就没有认证。它和 Clash API 的区别、只监听本机的写法，见[实验性功能与风险](/config/experimental/)。

macOS 上的 USB/IP 需要带 CGO 的构建，导出设备还要求关闭系统完整性保护。这会削弱整台电脑的防护，本站不建议为了共享一个 USB 设备这样做。

> **注意** `ccm` 和 `ocm` 两个服务已在 1.14.10 移除。官方说明它们长期无法正常工作且存在风险。旧配置里有这两项，直接删除。官方弃用清单写着“应使用 ADE”，但没有解释它指什么，也没有给出迁移步骤。
