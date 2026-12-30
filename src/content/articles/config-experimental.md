---
path: /config/experimental/
title: 实验性功能与风险
description: 说明 sing-box experimental 里的缓存文件、Clash API 与 V2Ray API 各做什么，store_dns 怎样接替 store_rdrc，控制接口的监听范围、密钥和跨域默认值有哪些风险。
primaryKeyword: sing-box experimental
searchIntent: 想开缓存或控制面板，又担心接口暴露，或者看到 store_rdrc 的弃用提示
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
  - title: 缓存文件（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/experimental/cache-file/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: Clash API（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/experimental/clash-api/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: V2Ray API（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/experimental/v2ray-api/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: sing-box API 服务（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/service/api/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 从源代码构建：构建标签（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/installation/build-from-source/
    version: "1.14.12"
    checkedAt: 2026-12-29
related: [/config/advanced/, /config/outbounds/, /config/dns/, /migration/]
faq:
  - q: "只在自己电脑上用，Clash API 也要设置 secret 吗？"
    a: "建议设置。监听 127.0.0.1 挡住了其他设备，挡不住本机上的其他程序，浏览器里打开的网页也运行在本机。设一个随机长字符串，成本很低。"
  - q: "删除 cache.db 会丢掉什么？"
    a: "会丢掉记住的分组选择、Clash 模式、FakeIP 对应关系，以及缓存的远程规则集和 DNS 结果，配置文件本身不受影响。删除前先停止 sing-box，并留意下次启动需要重新下载规则集。"
  - q: "store_rdrc 现在就必须改吗？"
    a: "1.14 仍能使用，官方计划在 1.16.0 移除。改法是换成 store_dns，其他旧字段可以在[版本迁移](/migration/)里一起核对。"
draft: false
---

`experimental` 段里有三样东西：保存运行状态的缓存文件，给面板用的 Clash API，以及统计流量的 V2Ray API。缓存文件多数人用得上。两个 API 会打开监听端口，用之前要先想清楚谁能连上它。

## 缓存文件存了哪些东西

`cache_file` 自 1.8.0 起提供。打开 `enabled` 后，sing-box 会把一部分运行状态写进文件，重启后接着用。存什么由几个来源决定：

| 内容 | 怎样开启 |
|---|---|
| Selector 当前选中的出站 | `enabled` 打开后默认保存，目标出站要有标签 |
| Clash 模式 | `enabled` 打开后默认保存 |
| 下载过的远程规则集 | `enabled` 打开后缓存 |
| FakeIP 对应关系 | 另设 `store_fakeip` |
| DNS 查询结果 | 另设 `store_dns`，1.14.0 新增 |

局部示例如下，演示打开缓存并保存 DNS 结果：

```json
{
  "experimental": {
    "cache_file": {
      "enabled": true,
      "path": "cache.db",
      "cache_id": "home",
      "store_fakeip": true,
      "store_dns": true
    }
  }
}
```

`path` 留空时使用 `cache.db`。`cache_id` 让几份配置共用一个文件又各存各的，只有一份配置就不用写。没有使用 FakeIP 时，`store_fakeip` 也可以去掉，它的作用见[DNS 与路由规则怎样配合](/config/dns/)。

开启 `store_dns` 或 `store_fakeip` 后，缓存里会留下访问过的域名。把工作目录打包发给别人排查问题之前，先把这个文件拿出来。

> **版本** `store_rdrc` 在 1.14.0 弃用，计划 1.16.0 移除，由 `store_dns` 接替。旧字段只保存“被拒绝的 DNS 响应”，新字段保存整个 DNS 缓存，范围更大。

更早的配置会把 `store_selected`、`store_mode`、`store_fakeip`、`cache_file`、`cache_id` 写在 `clash_api` 里。这些写法从 1.8.0 起弃用，对应功能已经搬到 `cache_file`。

## Clash API：能看状态，也能改状态

`clash_api` 提供一组 HTTP 接口，网页面板靠它显示连接、切换 Selector 分组和模式。`external_controller` 留空时整个接口关闭。

能连上接口的人，可以看到你正在访问哪些地址，还能改变流量走哪条线路。所以要逐项检查下面几个默认值：

| 字段 | 不写时的行为 | 风险 |
|---|---|---|
| `external_controller` | 不启用 | 写成 `0.0.0.0` 会对所有网卡开放 |
| `secret` | 不需要密钥 | 连得上端口就能控制 |
| `access_control_allow_origin` | 允许所有来源，即 `*` | 浏览器不会按来源拦截网页发起的请求 |
| `access_control_allow_private_network` | 官方结构示例为 `false`，没有另外说明默认值 | 打开后，公共网站可以访问你内网里的接口 |

CORS 是浏览器的规则，用来决定一个网站能不能读取另一个地址返回的内容。它只管浏览器，管不了命令行工具和恶意程序，因此不能代替 `secret`。

### 本站只示范监听 127.0.0.1

官方 Clash API 页面有一个下载面板的示例写着 `0.0.0.0:9090`，同页的说明又要求，监听 `0.0.0.0` 时一定要设置密钥。示例被单独抄走时，这句提醒往往就丢了。

本机使用没有必要监听所有网卡。下面的写法只允许本机连接，设了密钥，也限定了来源：

```json
{
  "experimental": {
    "cache_file": { "enabled": true },
    "clash_api": {
      "external_controller": "127.0.0.1:9090",
      "secret": "REPLACE_WITH_A_LONG_RANDOM_SECRET",
      "access_control_allow_origin": ["http://127.0.0.1:9090"],
      "default_mode": "Rule"
    }
  }
}
```

面板连接时要带上同一个密钥，它通过 `Authorization: Bearer` 请求头传递。`default_mode` 只是给当前模式起个初始名字，单独写它没有效果，要在路由或 DNS 规则里用 `clash_mode` 条件去匹配。

> **安全** 不要为了在手机上看面板，就把地址改成 `0.0.0.0` 并放行端口。也不要把密钥写进截图、聊天记录或公开仓库。

### 用公共网页面板时要多想一步

有些面板是一个公共网站，由你的浏览器去连接本机接口。官方文档说明，从公共网站访问私有网络里的 Clash API，必须在 `access_control_allow_origin` 里明确写出那个网站，不能靠 `*`，同时要打开 `access_control_allow_private_network`。

这等于授权那个网站控制你的 sing-box。网站更换维护者或者被入侵，权限也跟着转移。能用图形客户端自带的界面，就不必这样做。

## `external_ui` 会自动下载网页

`external_ui` 指定一个目录，sing-box 把里面的网页放在 `/ui` 路径下提供。目录可以写绝对路径，也可以写相对配置目录的路径。

目录是空的，程序就会自己下载面板。默认来源是 GitHub 上 `MetaCubeX/Yacd-meta` 仓库的压缩包，默认经由默认出站下载。这带来几个后果：

- 首次启动时，默认出站如果还不通，面板就下载不下来，页面打不开不代表接口坏了。
- 下载的是第三方代码，它拿到密钥后能完全控制接口。
- 想换来源，设置 `external_ui_download_url`。想换下载线路，设置 `external_ui_download_detour`，填出站标签。

不想自动下载，就自己取得面板文件，核对来源后放进目录。

## V2Ray API：先确认构建里有没有

`v2ray_api` 提供 gRPC 接口，可以按入站、出站和用户统计流量，通常是服务端管理程序在用。

官方构建标签表显示，`with_v2ray_api` 默认不包含。使用默认构建时，把字段写对也用不了，需要换成带这个标签的构建。`with_clash_api` 则默认包含。想知道手里的核心认不认识某个字段，可以用 `sing-box schema` 导出字段定义，导出的内容反映当前构建的功能，用法见[读懂配置文件的结构](/config/structure/)。

## 1.14 的 API 服务是另一套接口

1.14.0 新增了 sing-box API。名字相似，却不在 `experimental` 里，它是 `services` 段的一种服务：

| | Clash API | sing-box API |
|---|---|---|
| 配置位置 | `experimental.clash_api` | `services`，`type` 为 `api` |
| 接口形式 | RESTful HTTP | gRPC，也接受 gRPC-Web |
| 谁来连接 | 兼容 Clash 的面板 | 官方图形客户端的远程控制、sing-box Dashboard |
| 不写 `secret` | 不需要认证 | 不需要认证 |
| 自带网页 | `/ui` | `/dashboard/` |

两边的端口和密钥各自独立，面板也不能混用。安全要求相同，默认来源同样是 `*`。需要它时，按这个最小片段只监听本机：

```json
{
  "services": [
    {
      "type": "api",
      "tag": "api",
      "listen": "127.0.0.1",
      "listen_port": 9091,
      "secret": "REPLACE_WITH_A_LONG_RANDOM_SECRET",
      "dashboard": false
    }
  ]
}
```

其他服务类型放在[高级字段目录](/config/advanced/)。只是想在自己的电脑上看状态、切换线路，官方图形客户端已经够用，两套接口都可以不开。
