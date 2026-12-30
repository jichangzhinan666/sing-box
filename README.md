# sing-box 中文指南：下载、安装、配置与机场订阅

sing-box（也写作 singbox）是一个开源的通用代理平台。它读取一份 JSON 配置，按规则决定每个网络请求是直连、走代理，还是拒绝。支持 Windows、Android、iOS、macOS 和 Linux。

这一页整理 sing-box 的最新版本、官方下载入口、配置写法、常见报错和机场订阅的选法。

> [!NOTE]
> 这里是独立的中文学习项目，不是 sing-box 官方仓库，也不存放安装包。官方仓库是 [SagerNet/sing-box](https://github.com/SagerNet/sing-box)，官方文档在 [sing-box.sagernet.org](https://sing-box.sagernet.org/)。

**目录**：[最新版本](#sing-box-最新版本) · [下载](#sing-box-下载) · [开始使用](#第一次使用-sing-box) · [配置](#sing-box-配置怎么读) · [订阅](#sing-box-订阅) · [机场](#支持-sing-box-的机场) · [排错](#sing-box-连不上怎么办) · [常见问题](#常见问题)

## sing-box 最新版本

核对日期：2026-12-29。之后的新版以[官方发布页](https://github.com/SagerNet/sing-box/releases)为准。App Store 和 F-Droid 的版本号可能和这里不一样，这是正常的。

| 通道 | 版本 | 发布日期 | 适合谁 |
|---|---|---|---|
| 稳定版 | [1.14.12](https://github.com/SagerNet/sing-box/releases/tag/v1.14.12) | 2026-12-28 | 日常使用，新手选这个 |
| 预发布版 | [1.15.0-beta.7](https://github.com/SagerNet/sing-box/releases/tag/v1.15.0-beta.7) | 2026-12-28 | 想试新功能、愿意自己排查问题的人 |

**sing-box 1.14 的主要变化**

- Windows 和 Linux 有了官方桌面客户端。
- 旧的 DNS 服务器写法被移除。配置里还在用旧写法的，升级前要先改。
- 新增 OpenVPN 与 OpenConnect 端点。
- 官方开始提供配置文件的 JSON Schema，编辑器可以用它提示字段。

**1.15 预发布版在试什么**

- 新的 TUN 协议栈。
- 原生 Windows 客户端。
- MASQUE、IKEv2、SSTP 和 NetBird 端点。

## sing-box 下载

先看设备，再选文件。图形客户端已经自带核心，不用装两个。

| 系统 | 官方客户端 | 系统要求 | 官方下载 |
|---|---|---|---|
| Windows | sing-box for Desktop（SFW） | Windows 10 2004 及以上，x64 或 arm64 | [GitHub Releases](https://github.com/SagerNet/sing-box/releases/tag/v1.14.12) |
| Android | sing-box for Android（SFA） | Android 7.0 及以上；5 和 6 用文件名带 `legacy-android-5` 的包 | [Google Play](https://play.google.com/store/apps/details?id=io.nekohasekai.sfa)、[F-Droid](https://f-droid.org/packages/io.nekohasekai.sfa/)、[GitHub Releases](https://github.com/SagerNet/sing-box/releases/tag/v1.14.12) |
| iPhone、iPad | sing-box MT（SFI） | iOS 15 及以上，非中国大陆区 Apple 账号 | [App Store](https://apps.apple.com/app/sing-box-mt/id6785326793) |
| macOS | SFM 独立版 | macOS 13 及以上，Apple 芯片或 Intel | [GitHub Releases](https://github.com/SagerNet/sing-box/releases/tag/v1.14.12)、[Homebrew](https://formulae.brew.sh/cask/sfm) |
| Linux | 桌面客户端 sfl，或核心 sing-box | 桌面版支持 amd64 和 arm64，核心支持更多架构 | [GitHub Releases](https://github.com/SagerNet/sing-box/releases/tag/v1.14.12)、[官方软件源](https://sing-box.sagernet.org/zh-Hans/docs/installation/package-manager/)（桌面版包名是 `sfl`，核心是 `sing-box`） |

从 GitHub 下载时，展开发布页最下面的 Assets，按下表找文件（1.14.12）：

| 设备 | 文件 |
|---|---|
| 大多数 Windows 电脑 | `SFW-1.14.12-x64.exe` |
| 大多数 Android 手机 | `SFA-1.14.12-arm64-v8a.apk` |
| Mac，两种芯片通用 | `SFM-1.14.12-Universal.pkg` |
| x86-64 的 Debian、Ubuntu 桌面 | `SFL-1.14.12-amd64.deb` |
| x86-64 的 Linux 服务器 | `sing-box-1.14.12-linux-amd64.tar.gz` |

Android 分不清处理器，就选文件名带 `universal` 的包。ARM 处理器的 Windows 和 Linux 设备，选带 `arm64` 的文件。

下载后核对发布页上的 SHA-256。对不上就删掉重新下载，不要为了安装而关闭系统防护。

## 第一次使用 sing-box

1. **选设备**：确认系统版本和处理器架构。
2. **装客户端**：从上表的官方渠道下载稳定版。
3. **准备配置**：sing-box 不带服务器。要连到别处，需要自己的服务器，或者机场（代理订阅服务的俗称）给的 sing-box 订阅。
4. **导入并检查**：用图形客户端，就新建一条远程配置，填入机场给的 sing-box 订阅地址；自己写的配置导入为本地配置。用命令行，先运行 `sing-box check -c config.json`，没有报错再启动。
5. **启动**：手机会请求 VPN 授权，确认是 sing-box 发起的再同意。
6. **确认结果**：打开几个网站，再看日志里有没有错误。

## sing-box 配置怎么读

一份 sing-box 配置主要看五个部分：

| 模块 | 作用 | 官方说明 |
|---|---|---|
| `inbounds` 入站 | 请求从哪里进来，例如本机端口或 TUN（虚拟网卡） | [入站](https://sing-box.sagernet.org/zh-Hans/docs/configuration/inbound/) |
| `outbounds` 出站 | 请求从哪里出去，直连或走代理 | [出站](https://sing-box.sagernet.org/zh-Hans/docs/configuration/outbound/) |
| `route` 路由 | 按顺序匹配规则。没有规则决定去向时走 `final`，没写 `final` 就走第一个出站 | [路由](https://sing-box.sagernet.org/zh-Hans/docs/configuration/route/) |
| `dns` DNS | 域名交给哪个服务器解析 | [DNS](https://sing-box.sagernet.org/zh-Hans/docs/configuration/dns/) |
| `log` 日志 | 记录启动和连接过程，排错先看它 | [日志](https://sing-box.sagernet.org/zh-Hans/docs/configuration/log/) |

下面是一份只在本机监听、全部直连的学习示例，通过了官方核心 1.14.12 的 `sing-box check`。它不含服务器，不能用来代理上网。

```json
{
  "log": { "level": "info", "timestamp": true },
  "dns": {
    "servers": [
      { "type": "local", "tag": "lan" }
    ]
  },
  "inbounds": [
    {
      "type": "mixed",
      "tag": "local-in",
      "listen": "127.0.0.1",
      "listen_port": 2080
    }
  ],
  "outbounds": [
    { "type": "direct", "tag": "direct" }
  ],
  "route": {
    "final": "direct"
  }
}
```

更多示例在 [`src/data/templates/`](src/data/templates)：TUN、DNS 分流、手动选择节点、远程规则集等。

## sing-box 订阅

sing-box 只认自己的 JSON 配置。很多机场默认给的是 Clash 的 YAML，或一串节点链接，直接导入会报错。

买之前问清三件事：

- 有没有 **sing-box 格式**的订阅，还是只有 Clash 格式。
- 配置适用哪个核心版本，1.14 能不能用。
- 订阅链接在哪里取，泄露了能不能重置。

订阅链接等于账号凭据。不要发到群里，也不要贴进在线转换网站。

## 支持 sing-box 的机场

> [!IMPORTANT]
> **利益关系**：灵动云由本项目运营方自营，其余几家有推广合作，通过推广链接购买，运营方可能得到佣金。“第一推荐”是运营方推荐自家品牌，和排列顺序一样由运营方决定，不是评测结论，也不是测速排名。sing-box 官方与这些服务没有关系。

下面 5 家的订阅是原生 sing-box JSON，导入 sing-box 客户端后能连接。这是运营方在 2026-12-29 确认的，测试用的客户端、核心版本、系统和日期都没有记录，也没有第三方复核。能不能用于 1.14，购买前先问客服。

| 机场 | 关系 | 节点地区 | 线路 | 退款 |
|---|---|---|---|---|
| **灵动云** | 自营，运营方第一推荐 | 香港、台湾、日本、新加坡、美国 | IEPL 专线 + BGP，穿云套餐为 IPLC | 可申请，条件以平台指引为准 |
| **暮光加速** | 合作 | 香港、台湾、日本、新加坡、美国 | BGP 智能路由 + IPLC 出口 | 提供，条件先问客服 |
| **微风网络** | 合作 | 香港、台湾、日本、新加坡、美国 | 全 IPLC 专线 | 不支持 |
| **飞猫云** | 合作 | 以上五地，另有韩国、马来西亚、英国、法国、德国等 | 全 IPLC 专线 | 联系客服，按订单条款处理 |
| **大佬云** | 合作 | 香港、台湾、日本、新加坡、美国 | IEPL 专线 | 联系客服申请 |

这 5 家都没有免费试用，订阅也都要联系客服获取。地区、线路和退款信息来自运营方整理的资料，资料核对于 2026-12-09，没有逐家打开官网复核，购买前以服务商页面为准。

这里只列名字，不放购买链接。自己搜索时注意分辨仿冒网站。建议先买一个月，确认能用再续。

## sing-box 连不上怎么办

| 现象 | 先查什么 |
|---|---|
| 提示 JSON 错误或 `unknown field` | 核心版本和配置是否匹配，旧字段可能已被移除 |
| 配置没报错，但启动失败 | 日志里的第一条 `ERROR` 或 `FATAL`，常见原因是端口被占用或权限不足 |
| 用 IP 能通，用域名不通 | DNS 服务器是否超时，它走的是哪个出站 |
| 显示运行中，网页打不开 | 停掉 sing-box，看本机网络是否正常，再逐段检查 |
| 订阅能更新，却不能用 | 拿到的是 sing-box JSON，还是 Clash 格式 |
| 升级后旧配置报错 | [官方迁移指南](https://sing-box.sagernet.org/zh-Hans/docs/migration/)，先备份原文件 |

求助时先删掉配置和日志里的服务器地址、密码、UUID、密钥和订阅链接。

## 常见问题

**sing-box 免费吗？**

软件开源，可以免费下载。它不带服务器，机场订阅或自己的服务器要另外准备。

**sing-box 和 Clash 有什么区别？**

两个不同的软件项目。sing-box 用 JSON，Clash 用 YAML，配置不能直接互换。

**sing-box 是 VPN 吗？**

它是处理网络流量的工具，不是 VPN 服务商。手机上出现 VPN 图标，只说明系统把流量交给了它。

**iPhone 为什么搜不到 sing-box？**

应用名是 sing-box MT，需要 iOS 15 以上和非中国大陆区的 Apple 账号。

**新手选稳定版还是 Beta？**

选稳定版。Beta 的字段和行为随时会变，同一份配置可能要跟着改。

## 关于这个项目

这里是中文网站 sing-box.blog 的源码，网站还在准备，没有上线。发现内容有错，欢迎提 [Issue](https://github.com/jichangzhinan666/sing-box/issues)，请附上官方来源。不要在 Issue 里贴订阅链接或真实配置。

开发者请看[开发说明](docs/DEVELOPMENT.md)和[更改记录](docs/CHANGELOG.md)。
