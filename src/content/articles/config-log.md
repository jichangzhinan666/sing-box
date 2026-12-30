---
path: /config/log/
title: 用日志定位问题
description: 介绍 sing-box 日志的级别、输出位置和时间戳设置，怎样从大量日志里找到第一条有效错误，各平台有官方依据的查看方法，以及把日志贴出去之前必须遮掉哪些内容。
primaryKeyword: sing-box 日志
searchIntent: sing-box 出错了，想知道日志在哪里看、哪一行才是原因、能不能直接发给别人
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
  - title: 日志（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/log/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 包管理器与服务管理（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/installation/package-manager/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: Android 客户端特性（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/clients/android/features/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: Apple 客户端特性（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/clients/apple/features/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 桌面客户端特性（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/clients/desktop/features/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: Tailscale 端点（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/endpoint/tailscale/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 路由（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/route/
    version: "1.14.12"
    checkedAt: 2026-12-29
related: [/troubleshooting/start-failed/, /troubleshooting/network/, /troubleshooting/dns/, /config/route/]
faq:
  - q: "把级别调到 trace，是不是更容易找到原因？"
    a: "多数时候会更难找。先用 info 看清是哪个阶段出错，信息不够再临时改成 debug，复现一次就改回来。trace 的输出量很大，适合开发者指定要看时再用。"
  - q: "设置了 output，终端为什么什么都不显示？"
    a: "这是官方说明的行为。填了输出文件以后，日志写进文件，不再输出到控制台。想在终端里看，就把 output 删掉。"
  - q: "日志里没有任何错误，网页还是打不开，怎么办？"
    a: "先看日志里有没有出现你访问的域名或地址。没有出现，说明流量没有进入 sing-box，应检查系统代理或 TUN。出现了却没有结果，再按[网络问题诊断](/troubleshooting/network/)继续。"
draft: false
---

日志能回答三个问题：配置有没有被接受，流量有没有进来，连接断在哪一步。读日志的关键是找到最早出现的那条错误，后面的往往是它的连带结果。

## 四个字段就是全部设置

`log` 段只有四个字段。下面的局部示例适合日常使用：

```json
{
  "log": {
    "disabled": false,
    "level": "info",
    "timestamp": true
  }
}
```

- `disabled`：设为 `true` 后，启动完成就不再输出日志。排查问题前先确认它没有打开。
- `level`：记录多详细。
- `output`：写到哪个文件。填了它，控制台就不再显示日志。
- `timestamp`：每行前面加时间。需要和“几点几分点开网页”对照时，一定要打开。

## 级别怎么选

官方文档列出七个取值，从最详细到最简略依次是：

| 取值 | 适合什么时候 |
|---|---|
| `trace` | 开发者要求提供最细的过程时 |
| `debug` | `info` 看不出原因，需要短时间复现问题 |
| `info` | 日常使用，也是官方示例里的写法 |
| `warn` | 运行稳定，只想看异常 |
| `error` | 只关心已经失败的操作 |
| `fatal`、`panic` | 只剩程序无法继续的情况，不适合排查 |

官方文档没有说明省略 `level` 时用哪个级别，所以建议明确写出来。级别调得太高会漏掉线索。设成 `error` 以后，看不到连接进来的记录，就没法判断流量到底有没有进入 sing-box。

`debug` 和 `trace` 会快速增大文件，也会记下更多访问记录。复现完问题就调回 `info`。

## 写进文件时用绝对路径

需要保留日志时，给 `output` 一个文件路径。局部示例：

```json
{
  "log": {
    "level": "debug",
    "output": "/var/log/sing-box/debug.log",
    "timestamp": true
  }
}
```

官方文档没有说明相对路径以哪个目录为准，写绝对路径可以少猜一次。目录要事先存在，运行 sing-box 的账号还要有写入权限。Windows 路径写进 JSON 时，反斜杠要写成两个，或者直接用正斜杠。

官方文档也没有提供自动切分和清理的字段。长期写文件，要自己安排清理，或者用完就删掉 `output`。

> **注意** 设置了 `output`，系统服务的日志里也可能看不到新内容，因为程序已经不再向控制台输出。查不到日志时，先看配置里有没有这个字段。

## 找到第一条有效错误

按下面的顺序做，比从最后一行往上翻快得多：

1. **停掉程序，记下时间，重新启动。** 只看这一次启动之后的内容，旧日志里的错误可能早就解决了。
2. **判断程序有没有启动成功。** 启动几秒内就退出，属于配置、权限或端口问题，看最后几行，再对照[启动问题怎么定位](/troubleshooting/start-failed/)。
3. **启动成功，就只复现一个动作。** 关掉其他网页，只打开一个打不开的网站，记下时间。
4. **在这个时间附近，从上往下找第一条 `warn` 或 `error`。** 后面重复出现的同类错误可以先忽略。
5. **看这条错误属于哪个阶段。** 提到配置字段的查配置，提到域名查询的查 DNS，提到拨号、握手或超时的查线路。

每条错误里都有几个可以抓住的线索：字段路径、标签名、域名或地址。例如看到 `outbounds[2]`，就去找第三个出站，因为计数从 0 开始。看到标签名，就在配置里搜索它的定义和引用。

DNS 错误最容易误判。一次“查询超时”可能是 DNS 服务器不通，也可能是承载查询的线路不通，区分方法见[DNS 报错定位](/troubleshooting/dns/)。

想在日志里看到是哪个程序发起的连接，可以在 `route` 里打开 `find_process`。官方说明它用于在日志中查找进程，仅支持 Linux、Windows 和 macOS。规则里已经有 `process_name` 这类进程条件时，不需要再开它。局部示例：

```json
{
  "route": {
    "find_process": true
  }
}
```

## 各平台在哪里看日志

只列出官方文档写明的位置：

| 运行方式 | 查看方法 |
|---|---|
| 终端里直接运行核心 | 没有设置 `output` 时，日志直接显示在当前终端 |
| Linux 的 systemd 服务 | 用下面两条 `journalctl` 命令 |
| Android 客户端 | 崩溃日志在 `/sdcard/Android/data/io.nekohasekai.sfa/files/crash_reports` |
| Apple 客户端 | 崩溃记录在“工具”下的“崩溃报告”。官方文档写的 `View Service Log` 入口，在 1.14.12 的客户端源码里已经没有了 |
| Windows 桌面客户端 | 以系统服务运行，工作目录是 `C:\ProgramData\sing-box-daemon`，官方文档没有说明日志的具体位置 |

Linux 上查看最近的日志，以及持续跟踪新日志：

```bash
sudo journalctl -u sing-box --output cat -e
sudo journalctl -u sing-box --output cat -f
```

命令里的 `sing-box` 是服务名，适用于官方软件包安装的核心。桌面客户端用什么服务名，官方文档没有说明。

`--output cat` 只显示日志正文，不带系统记录的时间，因此更需要在配置里打开 `timestamp`。手机和桌面客户端的按钮位置可能随版本变化，找不到时以当前界面为准。

## 贴出去之前，先遮掉这些

日志加上配置，足以让别人使用你的线路，或者还原你访问过什么。发到论坛、群聊之前，逐项检查：

- **服务器信息**：域名、IP、端口，以及 TLS 用的服务器名称。
- **凭据**：密码、UUID、私钥、预共享密钥、API 密钥和令牌。
- **订阅地址**：整条链接都算凭据，只遮住一半往往仍能使用。
- **登录链接**：Tailscale 端点没有填 `auth_key` 时，会把登录地址写进日志。
- **访问记录**：目标域名和时间连在一起，就是一份上网记录。
- **个人信息**：文件路径里的系统用户名、公网 IP、Wi-Fi 名称、内网设备名。

遮盖时用固定的代号代替，例如把同一台服务器始终写成 `server-a`。全部涂黑会让人看不出两行日志说的是不是同一台机器。错误的原文、字段名、版本号和时间间隔要保留，这些才是排查需要的内容。

凭据已经贴出去，删除帖子不够，应当更换密码或重置订阅地址。只需要分享配置结构时，可以先用[本地配置结构检查](/tools/config-check/)确认结构没有问题，再手工核对一遍内容。
