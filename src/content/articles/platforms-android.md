---
path: /platforms/android/
title: "sing-box Android 下载与安装指南"
description: Android 上的官方客户端叫 SFA，可以从 Google Play、F-Droid 或 GitHub 安装。这页讲怎么选渠道和安装包、Android 5 到 7 的要求差别、安装授权的处理，以及停止后怎样恢复网络。
primaryKeyword: sing-box Android
searchIntent: 想在 Android 手机上装官方 sing-box 客户端，不知道从哪里下、下哪个包、为什么按应用代理用不了
category: platform
platforms: [android]
coreVersionRange: "1.14.x"
guiVersion: "1.14.12"
publishedAt: 2026-12-29
updatedAt: 2026-12-29
verifiedAt: 2026-12-29
author: kevin
verification: source-checked
sources:
  - title: sing-box for Android（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/clients/android/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: Android 客户端功能（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/clients/android/features/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 图形客户端通用功能（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/clients/general/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 隐私政策（官方文档）
    url: https://sing-box.sagernet.org/zh-Hans/docs/clients/privacy/
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: SFA 在 F-Droid 的页面
    url: https://f-droid.org/packages/io.nekohasekai.sfa/
    version: "1.14.11"
    checkedAt: 2026-12-29
  - title: sing-box 发布页（GitHub）
    url: https://github.com/SagerNet/sing-box/releases/tag/v1.14.12
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: SFA 源码，构建配置（核心 v1.14.12 引用的提交）
    url: https://github.com/SagerNet/sing-box-for-android/blob/8565ad8b50d0823dcc03d888f64ca5bc9202c418/app/build.gradle.kts
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: SFA 源码，中文界面文字（核心 v1.14.12 引用的提交）
    url: https://github.com/SagerNet/sing-box-for-android/blob/8565ad8b50d0823dcc03d888f64ca5bc9202c418/app/src/main/res/values-zh-rCN/strings.xml
    version: "1.14.12"
    checkedAt: 2026-12-29
  - title: 安装未知应用的授权方式（Android 开发者文档）
    url: https://developer.android.com/distribute/marketing-tools/alternative-distribution
    version: "2026-02-26 更新的页面"
    checkedAt: 2026-12-29
  - title: VPN 与始终开启的 VPN（Android 开发者文档）
    url: https://developer.android.com/develop/connectivity/vpn
    version: "在线页面"
    checkedAt: 2026-12-29
  - title: 更新日志，1.13.0 与 1.14.0 条目（v1.14.12 标签）
    url: https://github.com/SagerNet/sing-box/blob/v1.14.12/docs/changelog.md
    version: "1.14.12"
    checkedAt: 2026-12-29
related: [/clients/, /subscription/, /config/tun/, /troubleshooting/network/]
faq:
  - q: Google Play 版和 GitHub 版功能一样吗？
    a: 有一处明确差别。Google Play 不允许 SFA 使用读取全部应用列表的权限，所以 Play 版要配合 Shizuku、Root 或 Xposed，才能用按应用代理和 package_name 规则。
  - q: 开了“屏蔽未使用 VPN 的连接”后，被排除的应用为什么断网？
    a: 被排除的应用不在 VPN 里，而系统这时会拦下所有不走 VPN 的连接。改成让应用留在 VPN 内，再用路由规则把它送到 direct 出站。
  - q: Termux 里装的 sing-box 和 SFA 是同一个东西吗？
    a: 不是同一个程序。Termux 安装的是命令行核心，SFA 是图形客户端。两者的分工见 [核心与图形客户端的区别](/clients/)。
  - q: SFA 的配置和日志文件放在哪里？
    a: 工作目录是 /sdcard/Android/data/io.nekohasekai.sfa/files，崩溃日志归档在其中的 crash_reports 文件夹。把日志发给别人之前，先去掉服务器地址和密码。
draft: false
---

Android 上的官方客户端是 sing-box for Android，简称 SFA，包名 `io.nekohasekai.sfa`。能用 Google Play 就从那里装，更新最省事。不能用就装 F-Droid 版，或者从 GitHub 发布页下载文件名以 `SFA-` 开头的 APK，近年的手机选 `arm64-v8a`。打算让一部分应用走代理、另一部分直连的人，优先考虑后两种，Google Play 版在这件事上有额外限制。

## 四个渠道，差别主要在权限和更新节奏

| 渠道 | 适合谁 | 要知道的事 |
|---|---|---|
| Google Play | 想让商店自动更新 | 按应用代理和 `package_name` 规则需要 Shizuku、Root 或 Xposed 配合 |
| Google Play 测试版 | 愿意提前试新版 | 要先加入测试计划，权限限制同上 |
| F-Droid | 习惯用开源应用商店 | 由官方开发者签名，新版本可能晚几天上架 |
| GitHub Releases | 想自己选版本和架构 | 要自己认安装包，也要留意更新 |

造成差别的是一项叫 `QUERY_ALL_PACKAGES` 的权限，它让应用读到手机上装了哪些软件。SFA 要靠它列出应用，才能按应用分流，而 Google Play 不允许 SFA 使用它。官方隐私政策写明，这项权限只用于按应用代理，不会收集应用列表。

各渠道更新有先后。2026-12-29 核对时，GitHub 已经是 1.14.12，F-Droid 页面上最新的是 1.14.11。差一个小版本不用急着换渠道。

官方文档标注 F-Droid 版通过可复现构建使用统一签名。意思是别人用同一份源代码能编译出相同的安装包，所以 F-Droid 核对后可以沿用开发者的签名。官方文档没有说明各渠道的包能否互相覆盖安装。打算换渠道时，先把本地配置的内容另外存一份，再卸载旧版本。

## 系统要求：为什么有的写 5.0，有的写 7.0

官方文档写的是 Android 5.0 以上，F-Droid 页面写的是 Android 7.0 或更高。差别出在安装包上。按 1.14.12 的官方构建配置，普通包和 Google Play 版最低支持 Android 7.0，只有文件名带 `legacy-android-5` 的包支持 Android 5.0。

| 你的系统 | 可以装什么 |
|---|---|
| Android 7.0 及以上 | 四个渠道都可以，GitHub 上选普通包 |
| Android 5、Android 6 | 只能从 GitHub 选带 `legacy-android-5` 的包 |

版本号一般在手机设置的“关于手机”里，各厂商的位置不同。系统要求以你所用渠道的页面为准。

更新日志在 1.13.0 里说过，它是最后一个支持 Android 5.0 的版本。不过 1.14.12 的发布页仍然列着 `legacy-android-5` 的包。以后随时可能停止提供，旧手机每次更新前先看发布页。

## 从 GitHub 下载时，先看开头再看结尾

发布页里以 `.apk` 结尾的文件有几十个。**文件名必须以 `SFA-` 开头**。以 `sing-box_` 开头、中间带 `linux` 或 `openwrt` 的 `.apk` 是 Linux 系统的软件包，手机装不了。

结尾表示处理器架构：

- `arm64-v8a`：64 位 ARM 处理器，近年的大多数手机属于这一类。
- `armeabi-v7a`：较老的 32 位 ARM 手机。
- `x86`、`x86_64`：Intel 或 AMD 处理器的设备，以及部分模拟器。
- `universal`：通用包，装了以上几种架构的程序。分不清时选它。按发布页的数字，1.14.12 的通用包是 125 MB，`arm64-v8a` 是 36 MB。

> **安全** 只从上面四个渠道取安装包。官方没有列出的“汉化版”“破解版”和网盘转存包，无法确认里面改了什么。

## 按渠道安装

**Google Play**

1. 从本页的官方链接打开商店页面。地址里应有 `id=io.nekohasekai.sfa`，名字相近的应用不要装。
2. 安装。以后由商店更新。
3. 想用测试版，先在官方文档给出的测试页面用 Google 账号加入。商店提示不可用时，改用另外两个渠道。

**F-Droid**

1. 先安装 F-Droid 应用，再在里面找到 sing-box，核对包名是 `io.nekohasekai.sfa`。
2. 安装。页面标为推荐的版本就是该装的版本。
3. F-Droid 网页也能直接下载 APK，但 F-Droid 提醒，这样装收不到更新通知，也不如用它的应用安全。

**GitHub Releases**

1. 打开 1.14.12 的发布页，按上一节选好文件并下载。
2. 核对 SHA-256。发布页给每个文件都列出了这个值。官方文档没有说明手机上怎样计算，可以在电脑上下载、核对，再把文件传到手机。
3. 点开 APK。Android 默认拦下应用商店以外的安装，会要求你授权，处理方法见下一节。
4. 授权后返回，确认应用名是 sing-box，再安装。

## “未知来源”只给这一次用到的应用

Android 8.0 起，这项授权按应用分别给。你用浏览器打开 APK，就只授权那个浏览器；用文件管理器打开，就只授权文件管理器。装完以后，回到系统设置里“安装未知应用”的页面，把它收回，已经装好的 SFA 不受影响。

Android 7 及更早的系统用的是一个总开关，叫“未知来源”，通常在安全设置里。系统如果询问是否只允许这一次，选只允许这一次。没有这个选项，就在装完后关掉开关。

GitHub 版还能在应用内检查更新，来源可选 GitHub 或 F-Droid。用它安装新版本时，系统会要求给 SFA 同样的授权。不想长期开着，就继续手动下载。

手机的安全软件弹出警告时，先核对来源和 SHA-256，不要为了安装关闭防护。

## 安装异常先查这些

| 现象 | 先查什么 |
|---|---|
| 提示无法解析安装包 | 文件是否下载完整、是否以 `SFA-` 开头；Android 5、6 是否误用了普通包 |
| 提示应用未安装 | 架构是否选错，存储空间是否够；手机里是否有签名不同的旧版 |
| 找不到授权入口 | 企业管理的设备或部分厂商系统可能不允许，改用应用商店 |
| 启动时提示缺少 VPN 权限 | 上次拒绝了系统的 VPN 请求，重新启动一次并同意 |
| Android 17 上访问不到家里的路由器或 NAS | 按客户端里的说明，Android 17 起访问局域网要单独授权，系统显示的名字是“附近的设备” |
| 锁屏一段时间后断开 | 查看电池设置。SFA 会用一张“后台权限”卡片请求忽略电池优化 |

能在应用列表里打开 sing-box，应用信息里的版本号和你下载的一致，就算装好了。此时还没有配置，手机网络不会有变化。

## 授权 VPN，等于把流量交给 SFA 处理

SFA 有两种运行方式。配置里没有 TUN 时，它以前台服务运行，只在本机开一个监听端口，应用要自己填代理地址才会经过它。配置里有 TUN 入站时，它通过系统的 VpnService 运行。TUN 是一张虚拟网卡，系统把流量送进这张网卡，再由 sing-box 按规则处理。

第一次用 TUN 启动时，系统会弹出 VPN 连接请求。这一步是 Android 自己的安全确认，同意之后 SFA 不需要 Root 就能接管流量。它只表示流量经过 SFA，不表示你已经连上了某台服务器，真正去哪里由配置里的出站和路由决定。

Android 同一时间只能有一个 VPN 生效。启动后没有流量，先检查是不是另一款 VPN 应用占着位置。TUN 本身的字段说明放在 [TUN 与其他接入方式](/config/tun/)。

## 停止 SFA，恢复原来的网络

1. 在 SFA 里停止服务，状态栏的钥匙图标应当消失。
2. 关掉其他代理软件，用浏览器打开一个平时能访问的网站。
3. 整部手机都没网时，进入系统的 VPN 设置，查看 sing-box 的选项。“屏蔽未使用 VPN 的连接”还开着，系统就会拦下所有流量。把它和“始终开启的 VPN”一起关掉。
4. 以前在 Wi-Fi 或某个应用里手动填过 `127.0.0.1` 的代理地址，也要清掉。SFA 停止后，这个端口就没有程序在监听了。
5. 不再使用就卸载。卸载前把本地配置另存一份，应用的数据目录通常会一起删除。

## 哪些 TUN 字段在手机上有效

从电脑搬来的配置，有些字段在 Android 上不起作用。下面按官方功能表整理：

| 字段 | SFA 是否支持 | 原因 |
|---|---|---|
| `address`、`mtu`、`auto_route`、`stack` | 支持 | |
| `route_address`、`route_exclude_address` | 支持 | |
| `include_package`、`exclude_package` | 支持 | Play 版受权限限制 |
| `platform` | 支持 | |
| `interface_name` | 不支持 | 网卡名由 Android 管理 |
| `strict_route` | 不支持 | 没有实现 |
| `include_interface`、`exclude_interface` | 不支持 | 没有权限 |
| `include_uid`、`exclude_uid`、`include_android_user` | 不支持 | 没有权限 |

规则里的条件也有取舍。`process_name`、`process_path` 和 `process_path_regex` 在手机上没有权限使用。`user` 和 `user_id` 也不可用，官方功能表写明改用 `package_name`。`package_name_regex` 从 1.14.0 起可用，按正则匹配包名。`wifi_ssid` 和 `wifi_bssid` 可以用，前提是给 SFA 精确位置权限，因为 Android 把 Wi-Fi 名称当作位置信息。SFA 要在后台读取它，按客户端里的说明，Android 10 及更高版本要把位置权限设为“始终允许”。

## 按应用代理的两种做法

第一种在图形界面里选，1.14.12 的中文界面把它叫“分应用代理”。SFA 可以挑出需要代理或绕过的应用，用你的选择覆盖配置里的 `include_package` 和 `exclude_package`。选择器还带一个“中国应用”扫描功能，通过程序特征找出这类应用，方便批量绕过。

第二种写在路由规则里：应用留在 VPN 中，由 sing-box 决定它直连。系统开启了“始终开启的 VPN”和“屏蔽未使用 VPN 的所有连接”时，只能用这种，因为被排除在 VPN 外的应用会被系统断网。下面的片段演示把一个应用送到直连出站，它不是完整配置，包名要换成你自己的。`auto_detect_interface` 让直连流量绑定到真实网卡，避免又绕回 TUN：

```json
{
  "outbounds": [
    { "type": "direct", "tag": "direct" }
  ],
  "route": {
    "rules": [
      {
        "package_name": ["com.example.app"],
        "action": "route",
        "outbound": "direct"
      }
    ],
    "auto_detect_interface": true
  }
}
```

有一个容易踩的地方：Android 的标准系统 DNS 查询由系统进程 `netd` 代发，DNS 规则看不到是哪个应用在查。所以 `package_name` 要写在 `route.rules` 里，写进 DNS 规则往往匹配不到。

## 导入配置并确认它在运行

SFA 管理两种配置。本地配置保存在手机上，可以在应用里编辑。远程配置绑定一个网址，默认每 60 分钟自动更新一次，网址返回的内容必须是 sing-box 的 JSON。拿到的是节点链接还是 JSON，可以按 [订阅格式的判断方法](/subscription/) 核对。

服务运行后，仪表页会显示内存、连接数和流量。配置里有 `selector` 或 `urltest` 这类出站组时，还会出现分组供你切换。各版本的按钮位置可能不同，本页只依据官方文档说明功能。

判断有没有生效，按这个顺序看：服务处于运行状态，状态栏有钥匙形状的 VPN 图标，打开网页时连接数有变化。前两项正常而第三项没有变化，多半是按应用设置把浏览器排除了。连接数有变化却打不开网页，再按 [已启动但网络不通的检查步骤](/troubleshooting/network/) 往下查。
