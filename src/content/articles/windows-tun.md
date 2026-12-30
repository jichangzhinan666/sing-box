---
path: /windows/tun/
title: Windows 网络接入模式
description: 在 Windows 上，系统代理和 TUN 该选哪个？说明两者接管的范围、需要的权限、与其他 VPN 软件冲突时怎样判断，以及停用之后如何逐项确认网络已经恢复。
primaryKeyword: sing-box Windows TUN
searchIntent: 部分软件不走代理，或开启 TUN 后网络异常，想知道怎样选择、排查和恢复
category: windows
platforms: [windows]
coreVersionRange: "1.14.x"
guiVersion: "1.14.12"
publishedAt: 2026-12-29
updatedAt: 2026-12-29
verifiedAt: 2026-12-29
author: kevin
verification: source-checked
sources:
  - title: TUN 入站（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/inbound/tun/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: Mixed 入站（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/inbound/mixed/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 客户端手册（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/manual/proxy/client/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 桌面客户端特性（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/clients/desktop/features/
    version: "1.14.12"
    checkedAt: 2026-12-29
related: [/config/tun/, /windows/gui/, /troubleshooting/network/, /troubleshooting/dns/]
faq:
  - q: "开了 TUN 还需要打开系统代理吗？"
    a: "一般不需要。TUN 的自动路由已经接管默认路由，再开系统代理会让支持代理的程序走另一个入口，排查时更难看清流量从哪里进来。"
  - q: "退出 sing-box 后网页打不开怎么办？"
    a: "先看系统设置里的手动代理是否还开着，关掉残留的开关通常就能恢复。如果代理是关的，再查 DNS 缓存和是否有程序仍在运行。"
draft: false
---

只需要浏览器和支持代理设置的软件走 sing-box，用系统代理。命令行工具、游戏或不读代理设置的软件也要纳入，用 TUN。TUN 会改动系统路由，影响更大，所以先试系统代理，不够用再换。

## 两种方式改动的东西不同

| 对比项 | 系统代理 | TUN |
|---|---|---|
| 配置位置 | `mixed` 或 `http` 入站的 `set_system_proxy` | `tun` 入站的 `auto_route` |
| 改动什么 | Windows 的代理设置 | 新建虚拟网卡并改默认路由 |
| 能接住什么 | 主动读取系统代理的程序 | 按系统路由发出的 TCP 与 UDP |
| UDP | 不经过 | 可以经过 |
| 权限 | 官方文档没有提出额外要求 | 需要能配置网卡和路由 |
| 出错时的影响 | 使用代理的程序打不开网页 | 可能整台电脑暂时断网 |

官方手册把系统代理描述为普通的 HTTP 代理，只支持 TCP。很多非 HTTP 程序不会检查它，UDP 和 ICMP 也会绕过它。因此“浏览器正常、某个软件不正常”并不说明线路有问题，流量可能根本没进来。

## 只用系统代理：一处开关

下面是完整层级的结构示例，只演示系统代理怎样打开。它没有服务器，流量会直连：

```json
{
  "inbounds": [
    {
      "type": "mixed",
      "tag": "mixed-in",
      "listen": "127.0.0.1",
      "listen_port": 2080,
      "set_system_proxy": true
    }
  ],
  "outbounds": [
    { "type": "direct", "tag": "direct" }
  ]
}
```

`mixed` 入站在一个端口上同时接受 SOCKS 和 HTTP 请求。`set_system_proxy` 会在启动时写入 Windows 代理设置，在停止时清理。监听地址写 `127.0.0.1`，局域网里的其他设备就连不上这个端口。

启动后，在“设置”的“网络和 Internet”里打开“代理”页面，应能看到手动代理指向 `127.0.0.1` 和你写的端口。看到了却没有效果，说明那个程序不读系统代理。

## 使用 TUN：四个字段先看懂

这份示例演示 Windows 上的 TUN 结构，同样只有直连出站。地址用的是文档保留网段，实际使用时换成与你的局域网不重叠的私有网段：

```json
{
  "inbounds": [
    {
      "type": "tun",
      "tag": "tun-in",
      "address": ["198.51.100.1/30"],
      "auto_route": true,
      "strict_route": true,
      "dns_mode": "hijack"
    }
  ],
  "outbounds": [
    { "type": "direct", "tag": "direct" }
  ],
  "route": {
    "auto_detect_interface": true
  }
}
```

- **`auto_route`** 把默认路由指向虚拟网卡，程序不用做任何设置，流量就会进来。
- **`auto_detect_interface`** 让 sing-box 自己的出站连接绑定到真实网卡。少了它，出站流量可能又回到 TUN，形成环路。
- **`strict_route`** 在 Windows 上做两件事：让不受支持的网络不可达；阻止系统同时向多块网卡查询 DNS 造成的泄露。
- **`dns_mode`** 从 1.14.0 起可用。`hijack` 会给虚拟网卡设置 DNS，并在 `strict_route` 同时开启时，拦住从其他网卡发出的 53 端口流量。启用 `auto_route` 后它本来就是默认值，写出来只为看得清楚。

`strict_route` 有副作用。官方文档点名提到，VirtualBox 等程序在某些情况下可能无法正常工作。遇到虚拟机或局域网工具异常，可以只把它改成 `false` 对比一次，其他设置先不动。关闭以后，上面说的 DNS 防护也随之减少。

各字段在其他系统上的行为差别，放在[TUN 与其他接入方式](/config/tun/)里讲。

## 权限：客户端和命令行不一样

官方图形客户端以系统服务运行核心，按这种设计，日常启动通常不用再手动提升权限。命令行核心用什么权限运行，取决于你怎样打开终端。

官方文档没有专门写 Windows 需要哪种权限，只提醒：TUN 在非特权模式下运行时，地址和 MTU 不会自动配置。命令行启动 TUN 报拒绝访问，或者虚拟网卡没有地址时，用管理员身份打开 PowerShell 再运行一次。这条提醒只针对 TUN，系统代理方式不必一直用管理员终端。

## 怎样判断是不是和其他 VPN 冲突

VPN、加速器和企业安全接入软件也会创建虚拟网卡、修改路由。两个程序都想接管默认路由时，结果取决于系统路由的优先级，很难预测。按这个顺序判断：

1. 退出 sing-box，确认只用原来的网络能正常上网。
2. 完全退出其他 VPN 类软件，包括通知区域里的图标，再单独启动 sing-box。
3. 如果单独运行正常、一起运行就出错，基本可以认定是接管冲突。
4. 需要同时使用时，让其中一方改用系统代理，或者在 TUN 的 `route_exclude_address` 里排除对方要用的网段。

公司电脑上的接入软件往往由管理员统一管理。不要自行停用它，先问清是否允许使用其他虚拟网卡。

> **注意** 排查期间一次只改一个字段，并记下改之前的值。同时换接入方式、DNS 和线路，最后很难知道是哪一项起了作用。

## 停用后逐项确认已经恢复

正常停止时，客户端里停止服务，命令行里按 `Ctrl+C`。结束后按顺序确认：

1. **代理开关**：打开“设置”的代理页面，手动代理应处于关闭状态。如果还指向 `127.0.0.1`，说明程序是被强行结束的，没来得及清理，手动关掉即可。
2. **虚拟网卡**：在网络连接列表里，sing-box 创建的网卡应该已经消失。还在的话，检查是否有进程或服务仍在运行。
3. **DNS 缓存**：网页域名打不开而 IP 能访问时，清一次缓存：

```powershell
ipconfig /flushdns
```

4. **原来的网络**：不启动任何代理软件，打开两三个平时能访问的网站。

`ipconfig /flushdns` 只清空本机的域名解析缓存，不会改动网卡设置。到这一步仍不正常，先重启电脑。系统自带的“网络重置”会移除并重装全部网卡，还可能清掉其他 VPN 的设置，不适合用来处理这类问题。

恢复之后再回头查配置。能启动却不通，看[网络问题诊断](/troubleshooting/network/)；日志里反复出现域名解析超时，看[DNS 报错定位](/troubleshooting/dns/)。
