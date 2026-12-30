---
path: /windows/gui/
title: Windows 图形客户端
description: 说明官方 Windows 图形客户端 SFW 的版本与仓库、配置的本地和远程两种来源、导入链接的格式、60 分钟自动更新、仪表板内容，以及工作目录和系统服务的位置。
primaryKeyword: sing-box Windows GUI
searchIntent: 装了或准备装 sing-box 的 Windows 图形客户端，想知道选哪个版本、怎样导入配置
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
  - title: sing-box for Desktop（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/clients/desktop/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 桌面客户端特性（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/clients/desktop/features/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 图形客户端通用说明（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/clients/general/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 更新日志（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/changelog/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: sing-box 发布页（GitHub）
    url: https://github.com/SagerNet/sing-box/releases
    version: "1.14.12 / 1.15.0-beta.7"
    checkedAt: 2026-12-29
related: [/windows/, /windows/tun/, /subscription/, /troubleshooting/start-failed/]
faq:
  - q: "升级命令行核心后，图形客户端的核心会一起升级吗？"
    a: "不会。图形客户端运行自己带的核心，命令行程序是另一份文件。要更新客户端里的核心，就更新客户端本身。"
  - q: "Windows 客户端能用 iCloud 配置吗？"
    a: "不能。iCloud 配置只在 iOS 和 macOS 客户端提供。Windows 上用本地配置或远程配置。"
  - q: "服务商给的链接导入失败，是客户端坏了吗？"
    a: "先看链接返回的内容。远程配置要求地址返回 sing-box 的 JSON，返回 Clash YAML 或一串节点链接就无法使用。可以对照[订阅格式的区别](/subscription/format-compare/)判断。"
draft: false
---

SFW 是官方 sing-box for Desktop 在 Windows 上的简称，安装包文件名也以它开头，1.14.0 起随核心一起发布。它自带核心，装好后导入一份 sing-box 配置就能启动，不需要另外下载 `sing-box.exe`。

> **注意** 本页根据官方文档整理，没有实机截图。界面上的名称和按钮位置以你安装的版本为准，这里只讲功能和数据放在哪里。

## 稳定版和预发布版来自两个仓库

| 项目 | 1.14 稳定版 | 1.15 预发布版 |
|---|---|---|
| 客户端名称 | sing-box for Desktop | 新的原生 Windows 客户端 |
| 源代码仓库 | `sing-box-for-desktop` | `sing-box-for-windows` |
| 出现时间 | 1.14.0 | 1.15.0-beta.2 |
| 建议用途 | 日常使用 | 试用和反馈 |

安装包统一放在核心仓库 `SagerNet/sing-box` 的发布页。稳定版文件名形如 `SFW-1.14.12-x64.exe`，最后一段是处理器架构。不确定选哪个，先看 [Windows 专题里的架构对照](/windows/)。

## 客户端里的核心和命令行核心各管各的

客户端把 sing-box 作为系统服务运行，工作目录是 `C:\ProgramData\sing-box-daemon`。命令行核心放在你自己解压的文件夹里，由你在终端启动。官方文档没有专门讨论两者并存，按这种运行方式，两边的程序文件、版本和工作目录是分开的，可能遇到这些情况：

- 命令行检查通过，客户端却报错。两份核心版本可能不同，先比对版本号。
- 你在某个文件夹里改了 `config.json`，客户端没有反应。客户端用的是导入到自己里面的配置，不会去读你的文件夹。
- 两边同时启动，其中一个报端口被占用。先停掉一边再试。

官方的通用说明要求图形客户端显示当前 sing-box 版本。求助或对照教程时，报这个版本号，不要报命令行查到的版本号。

## 配置从哪里来：本地或远程

图形客户端把一份配置和它的状态合称 Profile，可以理解为“一条配置记录”。官方定义了三种来源：

| 来源 | 内容存在哪里 | 谁负责更新 | Windows 可用 |
|---|---|---|---|
| 本地 Local | 本机 | 你自己，用客户端的编辑器修改 | 是 |
| 远程 Remote | 一个 URL | 客户端定时重新下载 | 是 |
| iCloud | iCloud 里的 sing-box 文件夹 | iCloud 同步 | 否，仅 iOS 和 macOS |

自己写配置、学习字段，用本地配置。服务商给了 sing-box 专用地址，用远程配置。官方只要求客户端为远程配置提供查看功能，它的内容以远端为准。想在它的基础上修改，复制一份内容另存为本地配置。

1.14.0 的更新日志提到，桌面客户端的 JSON 编辑器加入了基于官方 schema 的补全。补全能帮你发现拼错的字段名，但不能证明服务器地址和密码是对的。

## 导入链接的格式

远程配置可以手动填写地址，也可以通过 `sing-box://` 开头的链接导入。官方规定的格式是：

```text
sing-box://import-remote-profile?url=编码后的地址#编码后的名称
```

`url` 后面是配置地址，`#` 后面是显示名称，两部分都要做 URL 编码，也就是把 `:`、`/`、中文等字符转成 `%` 开头的形式。下面用示例域名演示一条完整链接：

```text
sing-box://import-remote-profile?url=https%3A%2F%2Fexample.com%2Fconfig.json#My%20Profile
```

点击这类链接后，客户端会把 `https://example.com/config.json` 登记为远程配置。链接没反应时，把地址解码出来，手动新建一条远程配置，效果相同。客户端还支持 HTTP Basic 认证，适用于访问地址需要用户名和密码的情况。

> **安全** 导入地址往往包含你的个人凭据，相当于密码。不要把它贴到群聊、截图或在线转换网站里。

## 每 60 分钟自动更新意味着什么

远程配置默认每 60 分钟更新一次。更新过程是重新请求同一个地址，用返回的内容替换旧内容。由此可以推出两个判断方法：

1. 服务商刚改了线路而你这边没变化，先等下一次更新。能否立即手动更新、入口在哪里，以你安装的版本为准。
2. 昨天能用、今天启动就报错，而你没有改过任何东西，要怀疑远端下发了新内容。看报错提到的字段，再对照[配置校验失败的几类原因](/troubleshooting/invalid-config/)。

配置更新和客户端程序更新是两回事。前者换的是 JSON，后者换的是软件和核心。1.14 的 Windows 客户端带有程序更新功能，仍建议在大版本升级前读一遍变更记录。

## 启动后在仪表板能看到什么

官方通用说明规定，服务运行期间图形客户端应提供仪表板，主要有三块：

- **状态**：内存占用、连接数和流量。连接数一直是零，通常说明流量没有进到 sing-box，先查接入方式。
- **模式**：配置里用了至少两个不同的 `clash_mode` 值时才需要这个选择器。看不到它，通常是配置里没有定义多种模式。
- **分组**：配置里有 `selector` 或 `urltest` 出站时，可以在这里查看状态或切换线路。没有这两种出站，就没有分组可选。

因此，两个人装同一版本的客户端，看到的仪表板可能不同，差别来自配置。

## 清理工作目录之前想清楚

通用说明还要求客户端提供清理工作目录的功能和内存限制开关。工作目录存放核心运行时产生的数据，例如启用缓存文件后的缓存。清理前先停止服务，并确认自己另存了一份本地配置。官方文档没有逐项说明清理会删掉哪些内容，所以不要把它当作日常操作。

1.14.0-alpha.45 的更新日志还提到，配置如果用到与网络无关的特权，Windows 客户端会默认拒绝，另设一个不安全模式来放行。来路不明的配置触发这个拒绝时，先弄清它要做什么，不要直接放行。

如果客户端启动后浏览器正常、其他软件不正常，下一步看[系统代理与 TUN 的差别](/windows/tun/)。
