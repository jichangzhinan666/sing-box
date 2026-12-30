---
path: /windows/cli/
title: Windows CLI 工作流
description: 在 Windows 终端里使用 sing-box 核心的完整顺序：确认下载来源、用 SHA-256 校验文件、查看版本、检查和格式化配置、确认读到哪一份文件，最后启动与停止。
primaryKeyword: sing-box Windows 命令行
searchIntent: 下载了 sing-box.exe，想知道怎样查看版本、检查配置并正确启动
category: windows
platforms: [windows]
coreVersionRange: "1.14.x"
guiVersion: null
publishedAt: 2026-12-29
updatedAt: 2026-12-29
verifiedAt: 2026-12-29
author: kevin
verification: source-checked
sources:
  - title: 配置引言：检查、格式化与合并（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 包管理器安装（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/installation/package-manager/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: JSON Schema（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/schema/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 更新日志：全局参数与格式化行为（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/changelog/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 命令行参数的源码，默认配置文件与工作目录（v1.14.12 标签）
    url: https://github.com/SagerNet/sing-box/blob/v1.14.12/cmd/sing-box/cmd.go
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: sing-box 发布页（GitHub）
    url: https://github.com/SagerNet/sing-box/releases
    version: "1.14.12"
    checkedAt: 2026-12-29
related: [/windows/, /config/structure/, /troubleshooting/invalid-config/, /troubleshooting/start-failed/]
faq:
  - q: "sing-box check 通过了，为什么还是连不上？"
    a: "检查只说明这个版本的核心能接受这份配置。服务器地址、密码、线路状态和系统路由都要到运行时才知道，接下来按[网络问题诊断](/troubleshooting/network/)的阶段查。"
  - q: "双击 sing-box.exe 窗口一闪而过，是文件坏了吗？"
    a: "多半没坏。它是命令行程序，需要在终端里带上子命令运行，例如先执行查看版本的命令。想用窗口操作，请装[官方图形客户端](/windows/gui/)。"
  - q: "关掉终端窗口，sing-box 还会继续运行吗？"
    a: "不要依赖这种方式。直接用 run 启动的核心属于当前终端，正常做法是先按 Ctrl+C 让它退出，再关闭窗口。"
draft: false
---

在 Windows 上用命令行核心，按这个顺序走最省事：校验文件、看版本、检查配置、确认路径、启动。前四步都不会改动系统网络，出错时也容易判断错在哪一步。

下面的命令假设程序在 `C:\sing-box\sing-box.exe`，配置在 `C:\sing-box\config.json`。换成你自己的路径即可，路径里有空格就加上英文双引号。

## 第一步：确认文件从哪里来

官方核心在 GitHub 的 `SagerNet/sing-box` 发布页。64 位 Intel 或 AMD 电脑选 `windows-amd64`，ARM 电脑选 `windows-arm64`，32 位系统选 `windows-386`。文件名以 `SFW` 开头的是图形客户端安装包，不是命令行核心。

发布页为每个文件列出 SHA-256 摘要。摘要相当于文件的指纹，内容差一个字节，结果就完全不同。下载后在 PowerShell 里计算一次，文件名换成你实际下载的那个：

```powershell
Get-FileHash "C:\sing-box\sing-box-1.14.12-windows-amd64.zip" -Algorithm SHA256
```

把输出的 `Hash` 一栏和发布页上的摘要逐字比较，字母大小写不影响结果。两边不一致就删掉重新下载，不要继续解压。

解压时保留压缩包里的全部文件。官方更新日志提到，Windows 发布包带有 NaiveProxy 出站要用的 `libcronet.dll`，它要和 `sing-box.exe` 放在同一目录，或者放在 `PATH` 包含的目录里。

也可以用包管理器安装，官方文档列出的命令之一是：

```powershell
winget install --id SagerNet.sing-box --exact
```

`--id` 和 `--exact` 让 winget 只匹配这一个包，避免装到名字相近的软件。包管理器里的版本由对应仓库维护，可能比发布页晚，装完一定要做下一步。

## 第二步：看清正在用的核心版本

```powershell
C:\sing-box\sing-box.exe version
```

官方文档没有单独介绍这条子命令，输出格式以你手里的版本为准。把其中的版本号和你参考的教程对上。本站示例以 1.14.x 为目标。版本不同，同一个字段可能还没加入，也可能已经移除。

如果你直接输入 `sing-box version` 得到的版本和预期不同，说明系统里不止一份程序。用下面的命令查出终端实际调用了哪一个：

```powershell
Get-Command sing-box -All
```

结果可能有好几行，排在最前面的就是默认执行的那份。写完整路径可以避开这种混淆。

## 第三步：检查配置，不启动服务

```powershell
C:\sing-box\sing-box.exe check -c "C:\sing-box\config.json"
```

`-c` 指定配置文件，`check` 只检查。没有报错，就表示这个版本的核心接受了这份配置。有报错时先看它提到的字段路径，例如 `inbounds[0]` 指第一个入站，因为数组从零开始数。

检查通过不能证明服务器可用，也不能证明网页能打开。没装核心的电脑可以先用[本地配置检查器](/tools/config-check/)查语法和已移除字段，最终结果仍以目标版本的核心为准。

## 第四步：确认读到的是哪一份配置

“明明改了却没变化”，常见原因是改了 A 文件，核心读的是 B 文件。三个参数要分清：

| 参数 | 作用 | 建议 |
|---|---|---|
| `-c` | 指定配置文件，可以写多次 | 始终写绝对路径 |
| `-C` | 指定配置目录 | 目录里不要混放备份 JSON |
| `-D` | 设置工作目录 | 配置里有相对路径时要写 |

工作目录影响相对路径的落点。配置里写了 `"path": "cache.db"`，这个文件就相对于工作目录。带工作目录的检查命令是：

```powershell
C:\sing-box\sing-box.exe check -D "C:\sing-box" -c "C:\sing-box\config.json"
```

官方文档没有说明省略 `-c` 时去哪里找文件。按 1.14.12 的源码，`-c` 和 `-C` 都不写时，读当前目录里的 `config.json`。写了 `-D`，程序会先切换到那个目录，`-c` 的相对路径也从那里算起。两个参数都写绝对路径，就不用记这些。

仍然怀疑读错文件，先停止 sing-box，把你改过的那份配置临时改名，再执行同一条检查命令。命令照样成功，说明它读的是另一份文件；提示找不到文件，说明路径没错。试完把名字改回来。

## 格式化会改写原文件，先备份

官方文档给出的格式化命令是 `sing-box format -w -c config.json -D config_directory`，其中 `-w` 会把结果写回原文件，`-D` 就是上一节的工作目录。`-c` 写了绝对路径，可以省略 `-D`。先留一份副本：

```powershell
Copy-Item "C:\sing-box\config.json" "C:\sing-box\config.backup.json"
C:\sing-box\sing-box.exe format -w -c "C:\sing-box\config.json"
```

格式化用来统一排版。官方文档没有说它会把旧字段换成新字段，迁移仍要自己改。1.14.0 起，格式化会保留配置里的注释。备份文件不要放进用 `-C` 加载的目录，否则可能被当成配置一起读取。

## 用本机核心生成一份 schema

1.14.0 加入了 `schema` 命令，可以导出与当前程序匹配的字段定义，供编辑器补全和校验：

```powershell
C:\sing-box\sing-box.exe schema -o "C:\sing-box\schema.json"
```

用 1.14 时，优先用这样导出的文件。官方网址上的 `schema.json` 已经跟着 1.15 更新，2026-12-29 核对时没有收录 TUN 的 `stack`，而这个字段在 1.14 里仍然有效。编辑器把某个字段标红，可能是拼错了，可能是旧写法，也可能是 schema 和核心版本不同，需要再查[版本迁移记录](/migration/)。

## 最后才是启动和停止

```powershell
C:\sing-box\sing-box.exe run -D "C:\sing-box" -c "C:\sing-box\config.json"
```

`run` 会真正启动服务：监听端口、连接服务器，配置里开启了系统代理或 TUN 时还会改动系统网络。第一次运行建议使用只监听本机的配置，例如下面这份结构示例。它可以启动，但流量全部直连，不含任何线路：

```json
{
  "log": { "level": "info" },
  "inbounds": [
    {
      "type": "mixed",
      "tag": "mixed-in",
      "listen": "127.0.0.1",
      "listen_port": 2080
    }
  ],
  "outbounds": [
    { "type": "direct", "tag": "direct" }
  ]
}
```

终端会持续输出日志，窗口要保持打开。停止时在这个窗口按 `Ctrl+C`，等它退出后再关窗口，让程序有机会清理自己设置的系统代理。

> **注意** 使用 TUN 时，权限不足会让虚拟网卡的地址无法自动配置。先读完[Windows 网络接入模式](/windows/tun/)，知道怎样恢复，再用管理员身份打开终端运行。
