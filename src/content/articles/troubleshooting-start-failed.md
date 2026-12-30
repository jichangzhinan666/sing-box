---
path: /troubleshooting/start-failed/
title: 启动问题怎么定位
description: sing-box 配置检查通过却启动失败时，从日志入手，依次排查配置路径与工作目录、TUN 权限、端口占用、资源文件，以及服务和命令行重复运行，每次只改一处。
primaryKeyword: sing-box 启动失败
searchIntent: sing-box 启动后马上退出或报错，想知道是路径、权限还是端口的问题
category: troubleshooting
platforms: [windows, macos, linux]
coreVersionRange: "1.14.x"
guiVersion: null
publishedAt: 2026-12-29
updatedAt: 2026-12-29
verifiedAt: 2026-12-29
author: kevin
verification: source-checked
sources:
  - title: 包管理器安装与服务管理（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/installation/package-manager/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: TUN 入站（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/inbound/tun/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 监听字段（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/shared/listen/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 日志（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/log/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 桌面客户端特性（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/clients/desktop/features/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: Docker 安装：run 与 -D 的用法（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/installation/docker/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 规则集（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/rule-set/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 缓存文件（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/experimental/cache-file/
    version: "1.14.12"
    checkedAt: 2026-12-29
related: [/troubleshooting/invalid-config/, /troubleshooting/network/, /config/log/, /windows/cli/]
faq:
  - q: "手动运行正常，做成服务就失败，是什么原因？"
    a: "优先查路径和身份。服务的工作目录、运行用户和你的终端不同，相对路径会指到别处，也可能没有权限读取文件。把路径改成绝对路径再试。"
  - q: "端口被占用时，应该结束那个进程吗？"
    a: "先看清它是什么。如果是另一份 sing-box，就正常停止它。如果是别的软件，给 sing-box 换一个空闲端口更安全，记得同时修改客户端里填的端口。"
  - q: "启动后没有任何输出，是失败了吗？"
    a: "不一定。log.disabled 为 true 时启动后不再输出，设置了 log.output 时日志只写进文件。先看这两个字段，再判断进程是否还在。"
draft: false
---

启动失败指进程没能进入正常运行状态：命令立即退出，服务反复重启，或者客户端点了启动又停下。能够启动但网页打不开，属于另一类问题，看[网络问题诊断](/troubleshooting/network/)。

排查时每次只改一处，改完重新启动，并记下结果。同时换端口、换权限、换配置，即使成功了，也不知道下次该怎么办。

## 先拿到完整的报错

不要靠双击程序判断，窗口关闭后就看不到原因了。在终端运行，把输出留在屏幕上：

```bash
sing-box run -c config.json -D .
```

`-c` 指定配置文件，`-D` 设置工作目录，这里的点表示当前目录。Linux 上以 systemd 服务运行时，官方给出的查看日志命令是：

```bash
sudo journalctl -u sing-box --output cat -e
```

从退出前的最后几行往上看，找到第一条错误。终端里什么都没有时，检查配置的 `log`：`disabled` 为 `true` 会关闭启动后的输出，`output` 填了文件名则只写文件，不再显示在终端。

日志级别怎样调、哪些内容发出去之前要遮盖，见[用日志定位问题](/config/log/)。

按关键词可以先分流：

| 日志里提到 | 去看哪一节 |
|---|---|
| 字段名、解析失败 | 先回到[配置校验](/troubleshooting/invalid-config/) |
| 找不到文件、路径 | 路径与工作目录 |
| 拒绝访问、权限、不允许的操作 | 权限 |
| 监听、绑定、地址已被使用 | 端口 |
| 某个标签找不到 | 标签与资源文件 |

系统语言和版本不同，具体字句会有差别，不必逐字匹配。

## 路径与工作目录：文件存在，程序却找不到

判断方法很简单：把 `-c` 和 `-D` 都换成绝对路径。换完就好，说明原来的相对路径指错了地方。

相对路径按工作目录计算，和配置文件放在哪里不是一回事。配置里可能带路径的字段包括：

- 本地规则集的 `path`，远程规则集的 `initial_path`
- `log.output`
- 缓存文件的 `path`，留空时使用 `cache.db`
- TLS 证书和密钥的路径

在终端运行时，工作目录由你控制。以服务运行时由服务决定，官方桌面客户端在 Windows 上使用 `C:\ProgramData\sing-box-daemon`。所以同一份配置手动能启动，换成服务就提示找不到文件，并不奇怪。

Windows 路径还有一个陷阱。JSON 里反斜杠是转义符，`C:\rules\a.srs` 要写成 `C:\\rules\\a.srs`，或者用正斜杠 `C:/rules/a.srs`。

## 权限：普通端口能启动，TUN 失败

最快的判断方法是临时换成只监听本机端口的配置。下面这份结构完整，只监听一个本机端口，流量全部直连，不改系统设置：

```json
{
  "log": { "level": "debug", "timestamp": true },
  "inbounds": [
    {
      "type": "mixed",
      "tag": "test-in",
      "listen": "127.0.0.1",
      "listen_port": 2080
    }
  ],
  "outbounds": [
    { "type": "direct", "tag": "direct" }
  ]
}
```

它能启动，而带 TUN 的配置不能，就可以把范围缩小到虚拟网卡。创建网卡和修改路由需要系统权限：

- **Windows 命令行**：用管理员身份打开终端后再运行。图形客户端以系统服务运行核心，一般不需要每次提升权限。
- **Linux 和 macOS 命令行**：用具备相应权限的身份运行。Linux 也可以交给 systemd 服务管理。

官方文档提醒，TUN 在非特权模式下运行时，地址和 MTU 不会自动配置。因此权限不足不一定表现为直接退出，也可能是网卡出现了，却没有地址。

权限只加在需要的地方。只用 `mixed` 端口时，没有必要长期以管理员或 root 身份运行。

## 端口占用：先查是谁在用

一个地址上的同一个端口，通常只能由一个程序监听。假设配置写的是 `2080`，Windows 上查询：

```powershell
Get-NetTCPConnection -LocalPort 2080
Get-Process -Id 1234
```

第一条结果里 `State` 为 `Listen` 的那一行，`OwningProcess` 就是占用者的进程编号。把第二条命令里的 `1234` 换成它，可以看到程序名称。Linux 上一条命令就够：

```bash
ss -lntp
```

`-l` 只列监听，`-n` 显示数字端口，`-t` 限定 TCP，`-p` 显示进程。看不到进程名时，在前面加 `sudo`。

按结果处理：

1. 占用者是另一份 sing-box，看下面“重复启动”一节。
2. 占用者是其他代理软件，决定保留哪一个，另一个正常退出。
3. 占用者是系统或业务软件，把 `listen_port` 改成空闲端口，同时更新浏览器或系统代理里填写的端口。

没有查到占用，报错却仍与监听有关，就看 `listen` 地址。填写的地址必须属于本机，抄来的局域网地址在你的电脑上可能不存在。改成 `127.0.0.1` 即可验证。

## 标签与资源文件：配置合法，运行条件不齐

有些问题可能到启动时才暴露：

- **标签指向空处**：`route.final`、规则的 `outbound` 或 `domain_resolver` 引用了不存在的名字。
- **本地规则集缺失**：`path` 指定的文件没有一起复制过来，或者 `format` 与实际内容不符。
- **远程规则集拿不到**：没有缓存，下载又失败。1.14.0 起可以用 `initial_path` 准备一份初始文件。
- **证书文件读不到**：路径正确，但运行身份没有读取权限。

判断办法是逐项减少。先去掉引用规则集的规则和规则集定义，能启动就说明问题在这里，再一个一个加回来。[规则集配置知识](/config/rule-set/)里写了格式和下载设置。

## 重复启动：服务和命令行同时在跑

常见经过是这样的：装好软件包后，系统服务已经开始运行，你又在终端执行了一次 `run`。第二份遇到端口被占用，于是退出。更隐蔽的情况是两份使用不同端口，都启动成功，却争着接管系统代理或 TUN。

Windows 上查有几份在运行：

```powershell
Get-Process | Where-Object { $_.ProcessName -like "*sing-box*" }
```

Linux 上先停止服务，再看端口是否释放。释放了，说明之前是服务占着：

```bash
sudo systemctl stop sing-box
ss -lntp
```

以后固定用一种方式运行。要手动调试，就先停服务，调试完再启动。Windows 桌面客户端把核心作为系统服务运行，关闭窗口不一定等于停止核心，先在客户端里停止服务，再去终端运行命令行核心。

> **注意** 用 `Ctrl+C` 或服务的停止命令正常结束进程。强行结束可能让系统代理设置残留，之后网页打不开，看上去像是新的故障。

## 仍然失败时，收集这些再求助

- `sing-box version` 的输出和操作系统版本
- 启动命令全文，包括 `-c` 与 `-D`
- 第一条错误及其前后各几行
- 能复现问题的最小配置

发布之前，把服务器地址、密码、UUID、订阅链接替换掉。用上面那份只含本机端口的配置做对照，写明它能否启动，别人就能很快排除一半原因。
