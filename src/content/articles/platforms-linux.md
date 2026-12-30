---
path: /platforms/linux/
title: "sing-box Linux 下载与安装指南"
description: Linux 上装 sing-box，先选命令行核心还是桌面客户端 sfl，再用官方软件源安装。这页给出 APT、DNF、pacman 的现行命令，并说明旧软件源怎么检查、启动前为什么要换掉自带配置、怎样停止并恢复网络。
primaryKeyword: sing-box Linux
searchIntent: 要在 Linux 服务器或桌面上安装 sing-box，想知道该装哪个包、走哪个软件源、怎么用 systemd 管理
category: platform
platforms: [linux]
coreVersionRange: "1.14.x"
guiVersion: "1.14.12"
publishedAt: 2026-12-29
updatedAt: 2026-12-29
verifiedAt: 2026-12-29
author: kevin
verification: source-checked
sources:
  - title: 包管理器，软件源、安装脚本与服务命令（官方文档）
    url: https://sing-box.sagernet.org/en/docs/installation/package-manager/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: sing-box for Desktop，系统要求与下载渠道（官方文档）
    url: https://sing-box.sagernet.org/en/docs/clients/desktop/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 更新日志，1.14.0、1.14.5 与 1.14.10 条目（官方文档）
    url: https://sing-box.sagernet.org/en/docs/changelog/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: sing-box-packages，官方软件源的生成程序与现有索引
    url: https://github.com/SagerNet/sing-box-packages
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 安装脚本 install.sh（官方网站现行版本）
    url: https://sing-box.sagernet.org/installation/tools/install.sh
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 核心软件包自带的服务单元与默认配置（v1.14.12 标签）
    url: https://github.com/SagerNet/sing-box/tree/v1.14.12/release/config
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 桌面客户端的安装脚本与后台服务（v1.14.12 使用的提交）
    url: https://github.com/SagerNet/sing-box-for-desktop/tree/abba58f9d60d5721c89d8a4cb53a057b2f2b3e6c/build
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: NaiveProxy 出站，Linux 构建后缀（官方文档）
    url: https://sing-box.sagernet.org/en/docs/configuration/outbound/naive/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: TUN 入站，Linux 路由表与规则编号（官方文档）
    url: https://sing-box.sagernet.org/en/docs/configuration/inbound/tun/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: GitHub Releases，安装包文件名
    url: https://github.com/SagerNet/sing-box/releases
    version: "1.14.12"
    checkedAt: 2026-12-29
related: [/clients/, /config/structure/, /config/tun/, /troubleshooting/start-failed/]
faq:
  - q: 树莓派或 32 位 ARM 设备能装桌面客户端吗？
    a: 64 位系统可以装 arm64 版的 sfl。1.14.10 起不再提供 armv7l 桌面客户端，32 位系统改用命令行核心 sing-box。
  - q: 同一台 Linux 电脑能同时装 sing-box 和 sfl 吗？
    a: 可以。1.14.5 起两个包不再冲突，后台服务的名字也不同。它们各用各的配置，不要让两边同时开启 TUN，否则出问题时很难判断是谁改了路由。
  - q: 官方软件源能装回旧版本吗？
    a: 不能。2026-12-29 的索引里，每个包只有一个版本。要固定版本，用官方安装脚本的 --version 参数，或到发布页下载对应的安装包，并先确认配置适合那个版本。
draft: false
---

Linux 版从两个地方下载：官方软件源 `packages.sagernet.org`，以及 `SagerNet/sing-box` 的 GitHub 发布页。服务器、路由器装命令行核心 `sing-box`；有桌面、想用窗口操作，装桌面客户端 `sfl`。发行版支持的话优先用软件源，签名核对和以后的升级都交给包管理器。

## sing-box 和 sfl 是两个包

| | `sing-box` | `sfl` |
|---|---|---|
| 是什么 | 命令行核心，没有窗口 | sing-box for Desktop，图形客户端 |
| 怎么运行 | 由 systemd 在后台运行，或在终端里运行 | 打开应用，另有后台服务 `sing-box-daemon` |
| 架构 | x86、ARM、MIPS、RISC-V 等多种 | 只有 x64 和 arm64 |
| 测试版包名 | `sing-box-testing` | `sfl-testing` |

官方对桌面客户端的系统要求只写了“Linux（x64 / arm64）”，没有列出支持哪些发行版和最低版本。各平台客户端的对应关系见 [核心与图形客户端的对照](/clients/)。

## 先认发行版和架构

运行 `cat /etc/os-release` 看发行版，运行 `uname -m` 看架构。用软件源安装时，包管理器会自动选架构。手动下载才需要按这张表找文件名：

| `uname -m` | deb | rpm | 压缩包 `.tar.gz` |
|---|---|---|---|
| `x86_64` | `amd64` | `x86_64` | `amd64` |
| `aarch64` | `arm64` | `aarch64` | `arm64` |
| `armv7l` | `armhf` | `armv7hl` | `armv7` |
| `i386`、`i686` | `i386` | `i386` | `386` |

有些 ARM 设备用 64 位内核配 32 位系统，`uname -m` 会显示 `aarch64`。Debian 系再运行一次 `dpkg --print-architecture`，以它的结果为准。

## 用官方软件源安装

1. 按发行版选下面的一组命令。它会保存官方公钥、登记软件源，再安装核心。
2. 要装别的包，把命令最后的 `sing-box` 换成表里的包名，例如 `sfl`。
3. 粘贴到终端运行，按提示输入管理员密码。APT 那组会把写入的软件源内容显示一遍，这是正常的。其余输出官方文档没有说明，看最后有没有报错即可。
4. 按后面的“确认装好了”核对版本。

### Debian、Ubuntu 等使用 APT 的系统

```bash
sudo mkdir -p /etc/apt/keyrings &&
   sudo curl -fsSL https://packages.sagernet.org/gpg.key -o /etc/apt/keyrings/sagernet.asc &&
   sudo chmod a+r /etc/apt/keyrings/sagernet.asc &&
   echo '
Types: deb
URIs: https://packages.sagernet.org/deb/
Suites: *
Components: *
Enabled: yes
Signed-By: /etc/apt/keyrings/sagernet.asc
' | sudo tee /etc/apt/sources.list.d/sagernet.sources &&
   sudo apt-get update &&
   sudo apt-get install sing-box
```

想撤销，先卸载软件包，再删除 `sagernet.sources` 和 `sagernet.asc` 两个文件，最后更新一次索引。

### Fedora 等使用 DNF 的系统

先用 `dnf --version` 看主版本号。DNF 5 用这组：

```bash
sudo dnf config-manager addrepo --from-repofile=https://packages.sagernet.org/sing-box.repo &&
sudo dnf install sing-box
```

DNF 4 要先装插件包，参数写法也不同：

```bash
sudo dnf -y install dnf-plugins-core &&
sudo dnf config-manager --add-repo https://packages.sagernet.org/sing-box.repo &&
sudo dnf install sing-box
```

想撤销，先卸载软件包，再删掉 `/etc/yum.repos.d/` 里 sing-box 的 `.repo` 文件。

### Arch Linux

Arch 自己的仓库已经收录核心，最简单的办法是 `sudo pacman -S sing-box`。需要 `sfl` 或测试版，再加官方软件源：

```bash
curl -fsSL https://packages.sagernet.org/gpg.key | sudo pacman-key --add - &&
   sudo pacman-key --lsign-key 2C317FBD5D886B4E89BAE8DA6D9152172A2B2F0C &&
   sudo sed -i '/^\[core\]/i \
[sagernet]\
SigLevel = DatabaseRequired PackageNever\
Server = https://packages.sagernet.org/pacman/$arch\
' /etc/pacman.conf &&
   sudo pacman -Syu sing-box
```

这组命令改动较大，先看懂两点。它把 `[sagernet]` 写在 `/etc/pacman.conf` 的 `[core]` 前面，重复运行会写入两份。最后的 `-Syu` 会顺带升级整个系统。想撤销，先卸载软件包，再从这个文件里删掉 `[sagernet]` 那一段。

### 其他发行版

官方文档还列出了 NixOS、AOSC、Alpine 和 Homebrew 的安装命令，这些包由各自的维护者打包，版本可能落后。Alpine 的包被官方列为“有问题的源”，原因是对方改动了构建标签，某些功能可能与官方版本不同。同样被点名的还有 Termux 和 FreeBSD。

## 没有软件源时，用安装包或官方脚本

从发布页手动安装分三步：

1. 按架构表下载文件。`SFL` 开头的是桌面客户端，`sing-box` 开头、带 `linux` 的是核心。
2. 运行 `sha256sum 文件名`，把结果和发布页的 SHA-256 对比。不一致就删掉重下。
3. 用系统的包管理器安装这个本地文件，不要直接解压覆盖系统目录。

官方脚本可以代替这几步。先只看内容，不执行：

```bash
curl -fsSL https://sing-box.app/install.sh
```

现行脚本会识别包管理器，向 `packages.sagernet.org` 查询最新版本号，从 GitHub 下载核心包，用 `sudo` 安装，最后删掉安装文件。看完没有疑问再运行：

```bash
curl -fsSL https://sing-box.app/install.sh | sh
```

脚本不添加软件源，升级要重新运行。它也没有核对签名或 SHA-256 的步骤，只依赖 HTTPS。它适合 OpenWrt 这类没有官方软件源的系统，不能用来装 `sfl`。需要固定版本，末尾改成 `| sh -s -- --version 版本号`。

> **安全** 用 `curl | sh` 运行脚本，等于把整台机器交给写脚本的人。只用官方文档里的地址，别用转载页里改过的命令。

核心压缩包里带 `-glibc`、`-musl` 的文件，只在配置用到 NaiveProxy 出站时才需要挑。按发行版的 C 运行库选，`-glibc` 要求 glibc 2.31 或更高（loong64 要求 2.36）。没有后缀的 amd64 和 arm64 包附带 `libcronet.so`，它要和程序放在同一目录或系统库路径里。

## 用过旧源或旧包，先检查这几处

**旧软件源地址。** 以前的教程用 `deb.sagernet.org` 和 `sing-box.app/sing-box.repo`，官方文档现在改用 `packages.sagernet.org`。APT 用户打开 `/etc/apt/sources.list.d/sagernet.sources`，看 `URIs` 一行。DNF 用户在 `/etc/yum.repos.d/` 里找 sing-box 的 `.repo` 文件，看 `baseurl`，现行地址是 `https://packages.sagernet.org/rpm/`。

旧地址还能用多久、要不要手动更换，官方文档没有说明。APT 用户重新运行上面那组命令，会用新内容覆盖同名的源文件和公钥。如果当初用了别的文件名，先停用旧文件，免得两份同时生效。

**`sing-box-beta`。** 测试版的包名现在是 `sing-box-testing`。官方给出的切换命令能保留 `/etc/sing-box/config.json`。APT 系统：

```bash
sudo apt-get update && sudo apt-get install sing-box-testing
```

如果询问怎样处理配置文件，选保留现有的。DNF 系统：

```bash
sudo dnf swap sing-box-beta sing-box-testing
```

切换前服务正在运行的，换完执行 `sudo systemctl restart sing-box`。`testing` 目前是 1.15 的测试版，换之前先备份配置，并看 [版本迁移清单](/migration/)。

**`sing-box-oldstable`。** 1.14.0 的更新日志说 Linux 包分稳定、beta、testing、oldstable 四条通道。2026-12-29 核对时，新软件源的生成程序只收录最新的稳定版和测试版，索引里没有 beta 和 oldstable，安装页也不再提它们。oldstable 用户该换到哪里，官方文档没有说明。配置改好后换成 `sing-box` 是最直接的去处。

**1.14.5 之前的桌面版。** 那时桌面客户端的包名也叫 `sing-box`，还占用 `/usr/bin/sing-box`。1.14.5 改名为 `sfl`，官方要求旧用户先手动卸载一次旧的 `sing-box` 包，再安装 `sfl`。桌面端数据在 `/var/lib/sing-box-daemon`，官方说明会保留。机器上有这个目录，说明装过桌面版。只装过核心的服务器不用做这一步。

## 确认装好了

核心：运行 `sing-box version`，第一行会显示版本号，稳定版应为 1.14.12 或更新。提示找不到命令，说明没有装上，或者装的是 `sfl`，它不提供这个命令。

桌面客户端：应用列表里会多出 sing-box。安装脚本还会启用并启动后台服务，用 `systemctl status sing-box-daemon` 能看到它是否在运行。首次打开会显示哪些界面，官方文档没有说明。客户端不带服务器，接下来要导入你有权使用的 sing-box 配置，检查没有报错再启动。

## 启动核心服务前，先换掉自带配置

> **注意** 核心包自带的 `/etc/sing-box/config.json` 是一份服务端示例。它在所有网卡上监听 8080 端口，密码是公开写在源码里的。不要拿它直接启动服务，云服务器尤其如此。

1.14.12 软件包自带的服务以 `sing-box` 用户运行，读取 `/etc/sing-box` 目录，工作目录是 `/var/lib/sing-box`。目录里所有 `.json` 文件都会被读取并合并，备份文件要换个扩展名，或者放到别处。安装时不会自动启动服务。按这个顺序来：

1. 用自己的配置替换 `/etc/sing-box/config.json`。怎么写见 [配置文件的结构](/config/structure/)。
2. 运行 `sudo sing-box check -C /etc/sing-box`，检查的正是服务要读的目录。没有报错，说明配置能被接受。
3. 启动服务，再看日志末尾有没有报错：

```bash
sudo systemctl start sing-box
sudo journalctl -u sing-box --output cat -e
```

4. 确认网络正常，再设置开机启动：

```bash
sudo systemctl enable sing-box
```

改完配置用 `sudo systemctl restart sing-box` 重启。想实时看日志，把 `-e` 换成 `-f`。发行版自己打包的核心可能用别的目录，运行 `systemctl cat sing-box`，看 `ExecStart` 一行的 `-C` 和 `-D`。

OpenWrt 不用 systemd。官方包的服务脚本是 `/etc/init.d/sing-box`，设置在 `/etc/config/sing-box`，默认读取 `/etc/sing-box/config.json`。这个设置文件里 `enabled` 的默认值是 `1`，自带的 `config.json` 也是上面那份服务端示例，同样要先换掉再启动服务。

## 停止服务，恢复原来的网络

启用 TUN 之前，先运行 `ip addr`、`ip route` 和 `ip rule`，把结果存下来，恢复时用来对照。远程服务器还要准备好服务商的网页控制台，因为 TUN 会改动路由，写错可能让 SSH 断开。

停止核心并取消开机启动：

```bash
sudo systemctl stop sing-box
sudo systemctl disable sing-box
```

桌面客户端先在应用里停止。应用打不开时，运行 `sudo systemctl stop sing-box-daemon` 停掉后台服务，它在下次开机时仍会启动。

然后再看一遍 `ip addr` 和 `ip rule`。TUN 网卡应该消失，从 9000 开始编号的规则也不该留下，9000 是 [TUN 自动路由](/config/tun/) 的默认起点。如果还有残留，确认已经取消开机启动，再重启系统。桌面环境或终端里手动填过的代理地址，要自己清掉。

## 安装和首次启动的常见异常

| 现象 | 先查什么 |
|---|---|
| `apt-get update` 提示签名或公钥有问题 | `/etc/apt/keyrings/sagernet.asc` 是否存在，所有用户能否读取。不要用跳过签名的参数绕开 |
| 提示软件包冲突 | 核心的稳定版与测试版只能装一个，`sfl` 和 `sfl-testing` 也一样 |
| 找不到 `sfl` | 系统是不是 32 位，软件源是不是还停在旧地址 |
| 服务反复重启 | 服务失败后每 10 秒重试一次。先停止服务，再看日志里的第一条错误 |
| 手动检查通过，服务却启动失败 | 检查的是不是 `/etc/sing-box`，目录里有没有多余的 `.json` |

其余启动问题按 [启动失败的排查顺序](/troubleshooting/start-failed/) 查。
