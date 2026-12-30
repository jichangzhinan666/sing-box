---
path: /troubleshooting/dns/
title: DNS 报错定位
description: sing-box 日志出现 DNS timeout 时，先分清解析失败还是解析后连不上，再检查服务器不可达、走错出站、解析器循环、系统 DNS 不一致和 FakeIP 残留。
primaryKeyword: sing-box DNS 超时
searchIntent: 日志反复出现 DNS 超时，想知道是 DNS 服务器、出站还是配置的问题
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
  - title: DNS（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/dns/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: UDP DNS 服务器（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/dns/server/udp/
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
related: [/config/dns/, /troubleshooting/network/, /config/tun/, /windows/tun/]
faq:
  - q: "日志里有 DNS timeout，网页却能打开，要处理吗？"
    a: "偶尔一次可以先观察。可能是某台服务器短暂没有回应，或者程序重试后成功了。如果总是同一个域名或同一台服务器出错，再按来源排查。"
  - q: "换成公共 DNS 就能解决超时吗？"
    a: "只有原来的服务器不可达时才有用。走错出站和解析器循环换服务器也不会好，先确认查询从哪个出站发出。"
  - q: "停止 sing-box 后域名打不开，IP 却能访问，怎么办？"
    a: "先清空系统的 DNS 缓存，再重启浏览器。用过 FakeIP 时，程序可能还记着占位地址。仍不恢复，检查网卡的 DNS 设置。"
draft: false
---

DNS timeout 的意思是：在规定时间内没有等到 DNS 回答。它不说明域名不存在，也不说明网站坏了。sing-box 1.14 默认每次查询最多等 10 秒，这个值由 `dns.timeout` 控制。

先不要调大超时。十秒还等不到，通常是路不通，等得更久只会让网页更慢地失败。

## 第一步：解析失败，还是解析成功但连不上

这两种情况在浏览器里很像，处理方向却完全不同。

| 现象 | 属于 | 下一步 |
|---|---|---|
| 查询没有返回地址，提示超时或找不到 | 解析失败 | 继续读本页 |
| 返回了 IP，随后连接超时 | 连接失败 | 看[网络问题诊断](/troubleshooting/network/) |
| 返回了明显不对的 IP | 解析被改写或使用了占位地址 | 看后面两节 |

本页的查询和清缓存命令都是操作系统自带的，不属于 sing-box。Windows 上在 PowerShell 里查一次：

```powershell
Resolve-DnsName example.com
nslookup example.com
```

使用 systemd-resolved 的 Linux 上：

```bash
resolvectl query example.com
resolvectl status
```

`resolvectl status` 会列出各网卡正在使用的 DNS 服务器。系统没有使用 systemd-resolved 时，这两条命令不可用，可以改用 `nslookup`。

能看到地址，解析就是成功的。再去改 DNS 服务器不会有帮助。

## 第二步：是系统的查询，还是 sing-box 自己的查询

看日志里超时的域名是什么：

- **正在访问的网站**，说明应用发来的查询没有得到回答，检查 DNS 规则选中的服务器。
- **代理服务器的域名**，说明 sing-box 在连线路之前就卡住了，检查域名解析器。
- **DNS 服务器自己的域名**，说明加密 DNS 的地址没有解析出来，同样是解析器的问题。
- **规则集的下载域名**，说明影响的是更新，先看是否已经有缓存可用。

这一步能省下大量时间。同样写着 timeout，后面几种和你访问的网站毫无关系。

## 来源一：DNS 服务器本身不可达

先停止 sing-box，再直接询问那台服务器。把 `192.0.2.53` 换成配置里的地址：

```powershell
Resolve-DnsName example.com -Server 192.0.2.53
nslookup example.com 192.0.2.53
```

停止后能查到，说明服务器在当前网络可以访问，继续查下一个来源。查不到，就换成你的网络允许使用的服务器，例如路由器分配的那台。

为什么一定要先停止？TUN 运行时可能劫持 53 端口的查询。在 Windows 上，`dns_mode` 为 `hijack` 且开启 `strict_route` 时，从其他网卡发出的 53 端口流量还会被拦截。你以为在问指定的服务器，实际测到的可能是 sing-box。

`nslookup` 走传统 DNS。它查不到，不能证明 `tls` 或 `https` 类型的服务器也不可用，两者使用的端口不同。

## 来源二：查询走错了出站

1.12 起的新格式服务器默认直接连接。升级之后，原来经过代理的查询变成直连，在某些网络里就会超时。需要经过指定出站时，给服务器写明 `detour`。

反过来也会出错。查询本该直连，却带着 `detour` 走了一条不可用的线路，那么线路一断，域名解析也跟着全部失败。判断方法是临时去掉 `detour`，只测一次。

还要注意两套规则的分工：DNS 规则选择服务器，路由规则选择连接的出站。给域名写了直连的路由规则，不会让它的 DNS 查询也自动直连。

## 来源三：域名解析器绕成一个圈

典型的循环是这样形成的：

1. 代理地址是 `proxy.example.com`，需要先解析。
2. 负责解析的 DNS 服务器设置了 `detour`，要经过这个代理。
3. 代理还没连上，查询发不出去，一直等到超时。

特征是走代理的访问全部失败，日志反复出现代理服务器自己的域名，直接用 IP 直连却正常。其他域名如果也交给这台 DNS 服务器，直连的网站同样会解析失败。

处理办法是让解析代理地址的服务器不依赖代理。下面的示例演示正确的关系，省略了入站，地址均为占位：

```json
{
  "dns": {
    "servers": [
      {
        "type": "udp",
        "tag": "bootstrap",
        "server": "192.0.2.53"
      },
      {
        "type": "tls",
        "tag": "via-proxy",
        "server": "198.51.100.53",
        "detour": "proxy"
      }
    ],
    "final": "via-proxy"
  },
  "outbounds": [
    {
      "type": "socks",
      "tag": "proxy",
      "server": "proxy.example.com",
      "server_port": 1080,
      "domain_resolver": "bootstrap"
    },
    { "type": "direct", "tag": "direct" }
  ],
  "route": {
    "final": "proxy",
    "default_domain_resolver": "bootstrap"
  }
}
```

`bootstrap` 自己是 IP 地址，又没有 `detour`，所以不等任何人。`via-proxy` 可以放心经过代理，因为代理的地址由 `bootstrap` 解析。

配置了多台 DNS 服务器，却没有写任何解析器时，也按这个例子补上。三个位置的优先关系见[DNS 与路由规则怎样配合](/config/dns/)。

## 来源四：系统 DNS 和核心 DNS 答案不同

命令行里查得到，浏览器却失败，或者两者得到的地址不一样，说明它们没有问同一台服务器。可能的原因：

- **没有劫持。** 只用系统代理或本机端口时，系统的 DNS 查询不会自动进入 sing-box。
- **浏览器用了自己的加密 DNS。** 它的查询不经过 53 端口，也就不会被按 53 端口劫持。可以在浏览器设置里临时停用它，对比一次再改回来。
- **Windows 有多块网卡。** 系统可能同时向几块网卡查询。TUN 的 `strict_route` 可以避免这类泄露。
- **Linux 的本机转发地址。** 官方文档说明，主机发给自身接口地址的查询，例如 `127.0.0.53`，不会被 `hijack` 劫持。这时要看 systemd-resolved 有没有把 TUN 的 DNS 用起来。

使用 TUN 时，先核对 `dns_mode` 和 `dns_address`。自己填写了 `dns_address`，就要在路由规则里加 `hijack-dns`，否则这些查询不会交给 DNS 模块，结果也可能是超时。相关字段在[TUN 与其他接入方式](/config/tun/)里有解释。

## 来源五：FakeIP 的占位地址留了下来

FakeIP 返回的是占位地址，官方示例使用的网段是 `198.18.0.0/15`。sing-box 运行时看到这个网段的地址属于正常，不必当作 DNS 污染。

问题出在停止或重启之后：系统或程序还记着占位地址，直接去连，自然没有回应。依次这样处理：

1. 完全退出出错的程序再打开。
2. 清空系统的 DNS 缓存。

```powershell
ipconfig /flushdns
```

```bash
resolvectl flush-caches
```

3. 重新查询，确认返回的已经是真实地址。

清空缓存只影响本机保存的查询结果，下次访问会重新查，不会改动网卡设置。如果经常在重启后遇到这种情况，可以在 `experimental.cache_file` 里启用 `store_fakeip`，让占位地址与域名的对应关系保存下来。

> **注意** 需要真实 IP 的软件，例如部分局域网工具，可能不适合使用 FakeIP。用 DNS 规则把这些域名交给普通服务器，不必整体停用。

## 每次改动之后这样验证

固定用同一个域名，按顺序做三次检查：

1. 停止 sing-box，用系统命令查询，确认基础网络的 DNS 正常。
2. 启动 sing-box，清空缓存，再查一次。
3. 打开网页，同时看日志，确认查询交给了预期的服务器。

第一次就失败，问题在本地网络。第一次成功而第二次失败，问题在 DNS 配置或接入方式。前两次都成功、第三次失败，解析已经没有问题，该去查路由和出站了。
