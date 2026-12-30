---
path: /platforms/macos/
title: "sing-box macOS 下载与安装指南"
description: Mac 上装 sing-box 图形客户端 SFM，要去 GitHub Releases 或 Homebrew，需要 macOS 13 以上。这页写清三个 pkg 按芯片怎么选、安装和授权步骤、升到 1.14 后配置不见了怎样迁移，以及怎样停用和卸载。
primaryKeyword: sing-box macOS
searchIntent: 想在 Mac 上装 sing-box，分不清几个安装包和 brew 命令，或者升级 1.14 后发现配置全没了
category: platform
platforms: [macos]
coreVersionRange: "1.14.x"
guiVersion: "1.14.12"
publishedAt: 2026-12-29
updatedAt: 2026-12-29
verifiedAt: 2026-12-29
author: kevin
verification: source-checked
sources:
  - title: sing-box for Apple platforms（官方文档）
    url: https://sing-box.sagernet.org/en/docs/clients/apple/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 迁移 macOS 独立版客户端数据（官方迁移指南）
    url: https://sing-box.sagernet.org/zh-Hans/docs/migration/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 更新日志，1.14.0 条目（v1.14.12 标签）
    url: https://github.com/SagerNet/sing-box/blob/v1.14.12/docs/changelog.md
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 包管理器，含有问题的源名单（官方文档）
    url: https://sing-box.sagernet.org/en/docs/installation/package-manager/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: Homebrew Cask sfm，系统要求与安装包来源
    url: https://formulae.brew.sh/cask/sfm
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: Apple 客户端源码（核心 v1.14.12 引用的提交，用于核对界面文字与安装包）
    url: https://github.com/SagerNet/sing-box-for-apple/tree/a2f5b3c72831aed4189609967dc1190e40d6b8cf
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: Apple 平台客户端功能（官方文档）
    url: https://sing-box.sagernet.org/en/docs/clients/apple/features/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: Bridge 出站，Helper Service 要求（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/outbound/bridge/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: Tailscale 端点，SSH 服务端的平台限制（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/endpoint/tailscale/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: Wi-Fi 状态（官方中文文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/configuration/shared/wifi-state/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: GitHub Releases，SFM 与核心的安装包文件名
    url: https://github.com/SagerNet/sing-box/releases/tag/v1.14.12
    version: "1.14.12"
    checkedAt: 2026-12-29
related: [/clients/, /platforms/ios/, /migration/, /troubleshooting/start-failed/]
faq:
  - q: 升级到 1.14 后，SFM 里的配置为什么空了？
    a: 1.14 的独立版换了开发者账号，系统把它当作新应用，旧数据不会自动带过去。首次启动新版之前可以按官方命令迁移。
  - q: brew install sing-box 装完为什么找不到应用图标？
    a: 这条命令装的是命令行核心，没有图形界面。需要图形客户端时用 brew install sfm。
  - q: 不确定芯片型号，该下哪个 pkg？
    a: 选 Universal，它同时支持 Apple 芯片和 Intel。知道型号时选对应的包，下载量更小。
  - q: brew install sfm 和自己下载 pkg，装出来一样吗？
    a: 一样。这个 cask 下载的就是 GitHub Releases 上的 Universal.pkg，同样要求 macOS 13 以上。选一种装就行，以后也用同一种方式更新和卸载。
draft: false
---

Mac 上要装的图形客户端叫 SFM，去 GitHub Releases 下载 `SFM` 开头的 pkg，或者用 Homebrew 安装。M 系列芯片选 `Apple.pkg`，Intel 处理器选 `Intel.pkg`，拿不准就选 `Universal.pkg`。系统要 macOS 13.0 或更高版本。App Store 里的 sing-box MT 是给 iPhone、iPad 和 Apple TV 的，别在 Mac 的商店里找。

## 先看芯片和系统版本

在屏幕左上角苹果菜单里打开“关于本机”，一次能看到两样东西：

- 写着“芯片 Apple …”，选 `Apple.pkg`。
- 写着“处理器 … Intel …”，选 `Intel.pkg`。
- macOS 版本号要在 13.0 以上。

`Universal.pkg` 两种芯片都能装，1.14.12 的体积约是单独包的两倍。给几台不同的 Mac 装时用它最省事。

更老的系统装不了 SFM。官方另有一个 `darwin-amd64-legacy-macos-10.13` 核心包，支持 macOS 10.13，但它是命令行程序，只有 Intel 版。

同一页还有 `darwin` 开头的压缩包，那是命令行核心。下载前先看清文件名是 `SFM` 还是 `sing-box`，两者的关系见 [核心与图形客户端有何不同](/clients/)。

## 用 pkg 安装 SFM

以前装过旧版 SFM 的，先别打开新版，看完下面迁移配置那一节再继续。

1. 从本页上方的官方入口下载对应的 pkg，再算一次 SHA-256，和发布页上的值对比。终端里用 macOS 自带的 `shasum -a 256`，后面跟文件路径。对比的道理见 [下载页的校验说明](/download/)。
2. 双击 pkg，按安装程序的提示走。标题是 sing-box，中间会显示许可协议。系统可能要求输入 Mac 的管理员密码。
3. 装完后，“应用程序”文件夹里会多出 SFM。从那里打开它。
4. 仪表页出现“安装系统扩展”（Install System Extension）时点它。系统会拦下来等你批准，SFM 里的按钮随之变成“打开设置”，点它去系统设置里允许。如果显示“需要重启系统”，就重启一次。
5. 系统扩展装好后，SFM 会问要不要安装辅助服务。它的用途见下一节，暂时不装也能继续。
6. 出现“安装网络扩展”（Install Network Extension）时点它，并允许系统添加 VPN 配置。
7. 在“配置”卡片上点加号导入自己的配置，选中后点启动。

官方文档没有写逐步的安装说明。上面的界面文字取自 1.14.12 对应的客户端源码，本站没有在 Mac 上操作过，不同版本的位置可能不同。

装好的标志：“设置”下的“核心”页能看到版本号，“应用”页的系统扩展一栏显示的是“更新”和“卸载”，不再是“安装”。启动后仪表页显示运行时间，“日志”页开始有内容。SFM 不带服务器，没有导入配置之前，装好也不会改变上网方式。

## brew 的两条命令装的是两样东西

图形客户端用 cask 安装，它下载的就是 GitHub 上的 `Universal.pkg`，要求 macOS 13 以上：

```bash
brew install sfm
```

装完从上面的第 3 步继续。命令行核心用 formula 安装：

```bash
brew install sing-box
```

第二条装完只有 `sing-box` 命令，没有窗口，也不会出现在“应用程序”里。它适合检查配置、格式化配置，或者自己写启动脚本的人。日常使用装一个 SFM 就够，它自带核心，不需要再装命令行版。

有些旧资料说 Homebrew 的 `sing-box` 在官方“有问题的源”名单里，v1.14.12 标签里的那份文档也还这么写。官方在线文档已经更新，名单上现在是 Alpine、Termux 和 FreeBSD，没有 Homebrew。

## 1.14 换了新应用身份，旧配置要自己搬

Apple 平台的客户端在 1.14.0 迁到新的开发者账号。对 macOS 来说，新的独立版是另一个应用，配置和设置都不会继承。官方给了迁移命令，条件是**在首次启动 1.14.0-rc.2 或更高版本之前**执行。

开始前退出旧客户端，并把重要配置的 JSON 另存一份。然后在终端运行：

```bash
mv ~/Library/Group\ Containers/287TTNZF8L.io.nekohasekai.sfavt \
  ~/Library/Group\ Containers/P8XK3KHB48.io.nekohasekai.sfamt
xattr -c ~/Library/Group\ Containers/P8XK3KHB48.io.nekohasekai.sfamt
rm ~/Library/Group\ Containers/P8XK3KHB48.io.nekohasekai.sfamt/.com.apple.containermanagerd.metadata.plist
```

三条命令依次做这几件事：把旧应用的数据文件夹改成新应用使用的名字，清掉文件夹上的扩展属性，删除系统为旧应用写的容器元数据。执行后旧位置就空了，这也是先备份的原因。

如果你已经打开过新版，新文件夹可能已经存在。这时 `mv` 会把旧文件夹放进新文件夹里面，新版读不到。官方文档没有说明这种情况怎么处理，更省事的做法是直接在新版里重新导入备份的配置。

早先用过旧版命令迁移、启动时又弹出权限提示的，官方给的补救是：

```bash
xattr -c ~/Library/Group\ Containers/P8XK3KHB48.io.nekohasekai.sfamt
rm ~/Library/Group\ Containers/P8XK3KHB48.io.nekohasekai.sfamt/.com.apple.containermanagerd.metadata.plist
tccutil reset All io.nekohasekai.sfamt.standalone
```

执行完重新打开 SFM。最后一条会重置这个应用已获得的系统隐私授权，之后系统会重新询问。它只影响 SFM，不动其他应用。

搬过去的配置还要能在 1.14 里读懂。旧 DNS 服务器格式在 1.14.0 已经移除，从更早版本升上来的，按 [版本迁移对照](/migration/) 逐项检查。

## 几项授权分别管什么

- **系统扩展**：SFM 通过苹果的 NetworkExtension 框架运行，独立版用的是系统扩展。不允许它，就无法建立虚拟网卡。
- **VPN 配置**：允许后，流量才会交给 sing-box 处理。
- **辅助服务**（Helper Service）：按进程匹配的规则要用它，例如 `process_name`、`process_path`。官方文档还写明，`bridge` 出站和 Tailscale SSH 服务端也需要它。配置里没有这几项，可以先不装。以后要装，去“设置”下的“应用”页。
- **完全磁盘访问权限**：更新日志记录过 1.9.5 到 1.10.0-beta.11 之前的独立版要手动授予它才能启动。1.14.12 的源码里仍留有这条提示，对象是 SFMExtension。没看到提示就不用提前给。

## 装不上或启动不了，先查这几处

| 现象 | 先查什么 |
|---|---|
| 系统不让打开 pkg | 核对下载来源和 SHA-256，对不上就删掉重新下载。官方的打包脚本包含签名和苹果公证，不要为了装它放宽系统的安全设置 |
| 提示“应用程序位置错误” | SFM 必须放在“应用程序”文件夹里。用 pkg 安装会自动放对位置 |
| 按钮一直是“打开设置” | 系统扩展还在等批准。允许之后回到 SFM 再看 |
| 提示需要辅助服务 | 配置里有按进程匹配的规则。安装辅助服务，或删掉这些规则 |
| 点启动后马上停止 | 记下弹窗文字，再看“日志”页的第一条错误，按 [启动问题的定位步骤](/troubleshooting/start-failed/) 处理 |

应用崩溃的记录在“工具”下的“崩溃报告”。官方功能页写的位置是 `Settings` 里的 `View Service Log`，1.14.12 的源码里已经没有这个入口。

## 停止、恢复网络和卸载

平时只要在仪表页点停止。如果在“设置”的“按需启动”里选过“始终启动”，改回“已禁用”，免得下次启动后又自动连接。停止后仍上不了网，先确认系统里没有别的 VPN 或代理设置在起作用，再重新连接一次网络。

官方文档没有给出完整的卸载步骤。按源码里的功能，可以这样做：

1. 停止服务，备份配置。
2. 到“设置”下的“应用”页，分别卸载系统扩展和辅助服务。提示需要重启时照做。
3. 退出 SFM。用 pkg 装的，从“应用程序”里删掉它；用 Homebrew 装的，运行 `brew uninstall sfm`。
4. 到系统的 VPN 设置里看一眼，还留着 SFM 的那一项就删掉。

系统扩展的卸载按钮在应用里，所以第 2 步要放在删除应用之前。

## 在 Mac 上写配置时的平台差异

SFM 离开 Mac App Store，官方在 1.14.0 更新日志里给出的原因是授权限制（entitlement restrictions）。独立版能用 `process_name`、`process_path`、`user` 等按进程匹配的规则，App Store 渠道的 iOS 版用不了。

功能表里有几项和 Linux 不同。TUN 的 `interface_name` 由系统管理，不支持自定义；`strict_route` 没有实现；`include_uid`、`include_interface` 这类筛选字段也没有实现。

按 Wi-Fi 名称匹配的 `wifi_ssid` 规则，官方两处说法不一致：Apple 功能表标注仅 iOS 支持，Wi-Fi 状态页则写 Apple 平台的图形客户端都支持。1.14.12 的客户端源码带有 Mac 上的提示：SFM 必须保持运行才能读取 Wi-Fi 状态，退出应用后这类规则就失效。别把重要的分流只压在这一条上。

`route_address_set` 在 Apple 图形客户端上同样不起作用。从 Linux 服务器抄来的 TUN 配置，可以先对照 [TUN 的平台限制](/config/tun/) 删掉这些字段。
