---
path: /troubleshooting/network/
title: "sing-box 安装完成但无法连接：先核对这些问题"
description: sing-box 装好却连不上时的检查顺序：配置有没有导入、是不是 sing-box JSON、版本与系统授权、别的 VPN、日志第一条错误、DNS 和服务商资料，再按接入、解析、路由、出站四段定位。
primaryKeyword: sing-box 无法连接
searchIntent: 刚装好 sing-box 却连不上，或者已经启动但上不了网，想知道先查什么、问题出在哪一步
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
  - title: 客户端手册（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/manual/proxy/client/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 路由（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/route/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: TUN 入站（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/inbound/tun/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: NTP（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/ntp/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 日志（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/log/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 图形客户端通用功能，配置来源与版本显示（官方文档）
    url: https://sing-box.sagernet.org/en/docs/clients/general/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: Android 客户端功能，VpnService 与 TUN（官方文档）
    url: https://sing-box.sagernet.org/en/docs/clients/android/features/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: Apple 平台客户端功能，NetworkExtension（官方文档）
    url: https://sing-box.sagernet.org/en/docs/clients/apple/features/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 拨号字段，域名解析器（官方文档）
    url: https://sing-box.sagernet.org/en/docs/configuration/shared/dial/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 漏写域名解析器时的处理（v1.14.12 源码 common/dialer/dialer.go）
    url: https://github.com/SagerNet/sing-box/blob/v1.14.12/common/dialer/dialer.go
    version: "1.14.12"
    checkedAt: 2026-12-29
related: [/troubleshooting/dns/, /troubleshooting/start-failed/, /config/route/, /config/log/]
faq:
  - q: "浏览器能用，某个软件却连不上，是线路问题吗？"
    a: "多半不是。浏览器会读系统代理，很多软件不会，它们的流量没有进入 sing-box。看日志里有没有这个软件的连接，没有就要换接入方式。"
  - q: "重装 sing-box 能解决连不上吗？"
    a: "很少能。重装不会改变配置、线路状态和系统时间，反而会丢掉现场和日志。先确定卡在哪一段，再决定要不要动程序。"
  - q: "所有节点都超时，是服务商的问题吗？"
    a: "先排除自己这边。检查系统时间，换一个网络试一次，再看直连是否正常。这三项都没问题，而且别的设备用同一线路也失败，再联系服务商。"
draft: false
---

刚装好 sing-box 就连不上，先确认三样东西齐了没有：一份 sing-box 格式的配置、系统授权、配置里那台能用的服务器。下面八项按顺序核对，哪一项对不上，就先处理哪一项。

点启动后马上停止或直接报错退出，属于启动失败，去看[启动问题怎么定位](/troubleshooting/start-failed/)。以前能用、现在显示运行中却打不开网页，可以跳过清单，从“拆成四段”那一节开始。

## 刚装好连不上，按这八项核对

1. **客户端里有没有配置。** 打开客户端的配置列表，看有没有配置，有没有选中它。列表是空的，就先导入或新建一份，软件本身不带服务器。还缺什么，看[从装软件到启动要准备的东西](/guide/start/)。Linux 核心包自带的 `/etc/sing-box/config.json` 是服务端示例，要换成自己的配置。
2. **它是不是 sing-box JSON。** 打开配置内容看开头。sing-box 配置通常以 `{` 开头，里面有 `inbounds` 和 `outbounds`。看到 `proxies:` 或成行的 `vless://`，就是别的格式，向提供配置的人要 sing-box 格式。对照表在[怎样认出手里的配置格式](/subscription/)。
3. **核心版本和配置是否匹配。** 命令行运行 `sing-box version`，图形客户端看它显示的 sing-box 版本号，再问清配置按哪个版本编写。报错提到不认识的字段，看[配置校验失败的原因](/troubleshooting/invalid-config/)。旧字段换成什么，看[版本迁移对照](/migration/)。
4. **系统授权有没有同意。** TUN 是 sing-box 建立的虚拟网卡。配置里有它时，Android 会请求建立 VPN 连接，iPhone 和 Mac 会请求添加 VPN 配置，Mac 还要允许系统扩展。之前点了拒绝，就重新启动一次并同意。授权位置见 [Android](/platforms/android/)、[iPhone 与 iPad](/platforms/ios/)、[macOS](/platforms/macos/) 各自的安装指南。用命令行核心开 TUN 时，运行身份要有配置网卡的权限。
5. **有没有别的 VPN 或代理占着。** 完全退出其他 VPN、加速器和代理软件，只留 sing-box 再试一次。单独运行正常，说明两边冲突，Windows 上怎样共存见[和其他 VPN 冲突时的判断](/windows/tun/)。公司设备上的接入软件先问管理员，不要自行停用。防火墙和杀毒软件保持开启。
6. **日志里第一条错误是什么。** 重新启动一次，从启动那一刻往下找第一条 `error` 或 `fatal`，后面的错误常由它引起。各平台在哪里看日志，见[用日志定位问题](/config/log/)。
7. **域名能不能解析。** 第一条错误提到域名查询或 DNS 超时，先不换线路，按[DNS 报错定位](/troubleshooting/dns/)查。
8. **服务商资料对不对。** 核对服务是否到期、流量是否用完，配置里的服务器地址、端口和密码是否与服务商后台一致。对不上就重新取一份配置。服务器是自己搭建或单位提供的，找服务器的管理员核对。

## 八项都对，再把一次访问拆成四段

sing-box 显示正在运行，只说明进程启动了。一次访问还要依次经过四段：流量进入 sing-box，域名变成 IP，规则选出去向，出站连到服务器。先找到断在哪一段，再改对应的配置。

开始之前不要重装，也不要整份更换配置。保留现在的状态，把日志级别临时调高：

```json
{
  "log": {
    "level": "debug",
    "timestamp": true
  }
}
```

这是配置里的一个片段，把它合并进原文件即可。官方只要求客户端为远程配置提供查看功能，用远程配置的，先复制内容另存为本地配置再改。保存后重新启动 sing-box，新级别才会用上。

然后只访问一个网址，观察日志。同时打开很多网页，记录会混在一起。查完把级别改回 `info`。

## 先做直连对照

停止 sing-box，确认系统代理已经关闭，再打开平时能访问的网站。

- **打不开**：基础网络本身有问题。检查 Wi-Fi、网线、路由器或酒店网络的登录页，这些和 sing-box 无关。
- **能打开**：基础网络正常，继续往下。

如果停止后反而上不了网，先看系统代理是否残留。恢复步骤见[Windows 网络接入模式](/windows/tun/)。

## 四段对照表

| 阶段 | 能区分的现象 | 说明 |
|---|---|---|
| 接入 | 访问时日志没有任何新记录 | 流量没有进来 |
| 解析 | 有记录，错误出现在查询域名时 | 没得到 IP |
| 路由 | 有连接记录，但选中的出站不对 | 规则命中不符合预期 |
| 出站 | 出站选对了，连接超时、被拒或握手失败 | 到服务器这段不通 |

按顺序判断，前一段正常再看后一段。

## 第一段，接入：日志里有没有这次访问

清空或记下日志的最后一行，访问一次目标网站，再看有没有新内容。没有新内容，说明程序没有把流量交给 sing-box，这时改节点和 DNS 都没有作用。

- 使用系统代理：看系统代理的地址和端口，是否与配置里的 `listen`、`listen_port` 一致。
- 使用 TUN：确认 `auto_route` 已开启，虚拟网卡已经建立并且有地址。
- 只有某个软件没有记录：这个软件可能不读系统代理。官方手册指出，许多不基于 HTTP 的 TCP 程序不会使用系统代理，UDP 和 ICMP 也会绕过它。

可以直接指定本机代理端口来验证。`2080` 换成你的端口，Windows PowerShell 里写 `curl.exe`：

```bash
curl -v -x http://127.0.0.1:2080 https://example.com/
```

这条命令能成功而浏览器不行，问题就在浏览器或系统的代理设置。提示连不上 `127.0.0.1`，说明入站没有在这个端口监听，回到[启动问题怎么定位](/troubleshooting/start-failed/)查端口。

## 第二段，解析：卡在域名还是卡在连接

日志里出现 DNS 查询超时或解析失败，就停在这一段，先不要换节点。需要分清是哪一个域名：

- **目标网站的域名失败**：检查 DNS 服务器和 DNS 规则。
- **代理服务器自己的域名失败**：检查 `domain_resolver` 或 `route.default_domain_resolver`。这时所有走代理的访问都会失败，直连的网站可能仍然正常。配置了多台 DNS 服务器时，这两个字段要写明一个。按官方源码，命令行核心从 1.13 起遇到漏写默认拒绝启动。

具体命令和处理办法集中在[DNS 报错定位](/troubleshooting/dns/)。

## 第三段，路由：它走了哪个出站

在日志里找到这次连接，看最后交给了哪个标签。与预期不同，常见原因有三个：

1. 前面有范围更宽的规则先命中了。
2. 连接只有 IP，域名规则没有内容可比，要看 `sniff` 是否排在前面。
3. 没有规则命中，走了 `final`，而 `final` 又没有明确写出。

想快速确认是不是规则的问题，把测试域名单独放到规则最前面，固定交给一个出站。下面的片段让 `example.com` 直连，其他流量仍走代理。它省略了入站，代理地址是占位：

```json
{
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
        "domain_suffix": ["example.com"],
        "action": "route",
        "outbound": "direct"
      }
    ],
    "final": "proxy"
  }
}
```

先让它直连，再把 `outbound` 改成 `proxy` 各测一次，每次改完都要重新启动。两次结果这样解读：

| 直连 | 代理 | 结论 |
|---|---|---|
| 通 | 不通 | 问题在代理出站 |
| 不通 | 通 | 直连路径或该网站的网络限制 |
| 通 | 通 | 原来的规则没有把它送到正确位置 |
| 不通 | 不通 | 回头检查接入和解析 |

测完删掉这条临时规则。规则的组合方式见[路由如何决定请求去向](/config/route/)。

## 第四段，出站：到服务器这段不通

走到这里，流量已经进来，域名已经解析，出站也选对了。看错误属于哪一种：

- **超时**：服务器没有回应。可能是地址或端口写错、服务器离线，或者当前网络不允许访问。换手机热点测试一次，能区分是网络还是服务器。
- **被拒绝**：主机有回应，但端口没有开放。先核对端口。
- **握手或认证失败**：已经连上，参数没有对上。核对密码、UUID、TLS 的服务器名称和传输方式，要与服务端完全一致。
- **只有 UDP 应用失败**：网页正常，语音或游戏不通。检查所用协议和线路是否支持 UDP。

开启 TUN 后所有出站一起超时，关掉就恢复，要想到环路：sing-box 自己的流量又进了虚拟网卡。检查 `route.auto_detect_interface` 是否为 `true`。官方标注这个字段只支持 Linux、Windows 和 macOS，也可以改用 `route.default_interface` 或出站的 `bind_interface` 指定网卡。

不要用关闭证书校验的办法绕过握手失败。那样会让你无法判断对面是不是真正的服务器，也掩盖了名称写错或时间不准这些真正的原因。

## 所有线路一起失败，先看系统时间

TLS 证书有生效和失效时间，设备时钟偏差过大时，有效证书也会被判为无效。官方 NTP 页面还点名 Shadowsocks 与 VMess 会用到时间。换了好几条线路都是同样的错误，就值得花十秒看一眼时钟。

把日期、时间和时区都改为自动设置，然后重新启动 sing-box。时区写错而钟面数字看起来正确，实际时间同样是错的。

设备没有办法同步系统时间时，可以使用配置里的 `ntp`，由 sing-box 自己取得时间并提供给这些协议。它默认每 30 分钟同步一次。能修正系统时间的设备，还是优先修正系统时间，其他程序也需要它。

> **注意** NTP 服务器地址写成域名时，也需要先解析。DNS 同时出了故障，时间同步也会失败，要先处理解析。

## 一次只改一项，并记下结果

记录可以很短：时间、测试网址、改了什么、结果如何。下面的顺序从影响最小的开始：

1. 核对系统时间。
2. 换一个网络。
3. 用指定端口的命令确认入站。
4. 固定一个域名，比较直连与代理。
5. 只换一条线路，其他不变。

这几步做完，通常已经能说清断在哪一段。此时去求助，把阶段、错误原文和对照结果一起发出，比一句“连不上”有用得多。日志里的服务器地址和密码先遮盖。
