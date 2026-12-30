# 配置兼容性基准

核实日期：2026-12-29。写任何配置内容前先看本文件；与本文件冲突的旧资料一律以官方出处为准。

## 版本基准

| 通道 | 版本 | 发布时间（UTC） | 本站怎样写 |
|---|---|---|---|
| 稳定版 | 1.14.12 | 2026-12-28 | 所有教程和示例的默认目标版本 |
| 预发布版 | 1.15.0-beta.7 | 2026-12-28 | 只在明确标注“预发布”的段落里提 |

规划文件写的基准是 1.14.11，执行时官方已发布 1.14.12，本站以 1.14.12 为准。

## 证据来源

- 稳定版：官方仓库 `v1.14.12` 标签下的 `docs/`（含中文文档）与 `docs/schema.json`。
- 预发布版：`v1.15.0-beta.7` 标签下的 `docs/schema.json`。该标签起文档正文已迁到 sing-box.sagernet.org，仓库里只剩 schema。
- 在线文档 https://sing-box.sagernet.org/zh-Hans/docs/ 可能包含预发布字段，引用时必须对照标签。

官方 JSON Schema 自 1.14.0 起提供，**不列出已弃用的字段**。某字段不在 schema 里，可能是拼错、属于别的版本，也可能是“已弃用但仍可用”。三种情况要分开判断。

schema 随 GPL-3.0 仓库发布。本站不分发该文件，只由脚本从中提取字段名清单（`src/data/schema-index.json`），校验时读取本地副本。

## 已移除（1.14 不能再用）

| 旧写法 | 弃用 | 移除 | 替代 |
|---|---|---|---|
| `route.geoip`、规则里的 `geoip` | 1.8.0 | 1.12.0 | 规则集 |
| `route.geosite`、规则里的 `geosite` | 1.8.0 | 1.12.0 | 规则集 |
| TUN 的 `inet4_address` / `inet6_address` | 1.10.0 | 1.12.0 | `address` |
| TUN 的 `inet4_route_address`、`inet6_route_address`、`inet4_route_exclude_address`、`inet6_route_exclude_address` | 1.10.0 | 1.12.0 | `route_address` / `route_exclude_address` |
| `rule_set_ipcidr_match_source` | 1.10.0 | 1.11.0 | `rule_set_ip_cidr_match_source` |
| 出站类型 `block`、`dns`（旧特殊出站） | 1.11.0 | 1.13.0 | 规则动作 `reject`、`hijack-dns` |
| 入站里的 `sniff`、`sniff_override_destination`、`sniff_timeout`、`domain_strategy`、`udp_disable_domain_unmapping` | 1.11.0 | 1.13.0 | 规则动作 `sniff`、`resolve`、`route-options` |
| direct 出站的 `override_address` / `override_port` | 1.11.0 | 1.13.0 | 规则动作里的同名字段 |
| 出站类型 `wireguard` | 1.11.0 | 1.13.0 | `endpoints` 里的 `wireguard` |
| TUN 的 `gso` | 1.11.0 | 1.13.0 | 直接删除 |
| ECH 的 `pq_signature_schemes_enabled`、`dynamic_record_sizing_disabled` | 1.12.0 | 1.13.0 | 直接删除 |
| 旧 DNS 服务器格式（用 `address` 写 `tls://…` 等） | 1.12.0 | 1.14.0 | 带 `type` 的新格式 |
| 服务 `ccm`、`ocm` | — | 1.14.10 | 官方建议改用 ADE，没有给出迁移示例 |

说明：官方弃用清单写旧特殊出站 `block` / `dns` 在 1.13.0 移除，但 1.14.12 的出站列表和 schema 仍含 `block`。变更日志说明，1.11.10 因为选择器里还没有替代写法，暂时撤销了对 `block` 的弃用。本站写“不建议新配置使用 `block` 出站，用规则动作 `reject` 代替”，不断言 1.14 一定拒绝它。`dns` 出站不在 schema 中，按已移除处理。

## 已弃用，1.14 命令行核心默认拒绝启动

| 写法 | 弃用 | 临时放行的环境变量 |
|---|---|---|
| DNS 规则里的 `outbound` 条件 | 1.12.0 | `ENABLE_DEPRECATED_OUTBOUND_DNS_RULE_ITEM` |
| 出站等拨号字段里的 `domain_strategy` | 1.12.0 | `ENABLE_DEPRECATED_LEGACY_DOMAIN_STRATEGY_OPTIONS` |
| 两个以上 DNS 服务器，却没有域名解析器（直连出站也算） | 1.12.0 | `ENABLE_DEPRECATED_MISSING_DOMAIN_RESOLVER` |

依据：源码 `experimental/deprecated/constants.go` 与 `stderr.go`，已对照 v1.12.0、v1.13.0、v1.14.12 和 v1.15.0-beta.7，公式相同：计划移除的次版本减当前次版本不超过 1 时，核心记录错误并退出。因此：

- 上面三项从 1.13 起就默认拒绝。旧 DNS 服务器格式在 1.13 也是如此。
- 1.13.0 移除的几项（特殊出站、入站嗅探字段、目标覆盖、WireGuard 出站、ECH 旧字段）在 1.12 默认拒绝。
- 下一节计划 1.16.0 移除的写法，除 Hysteria 窗口字段外，在 1.15 默认拒绝。

域名解析器的触发条件来自 `common/dialer/dialer.go`：直连出站总是按“目标是域名”处理；没有任何出站时，`box.go` 会建一个直连出站。DNS 服务器自己的地址是域名而没有 `domain_resolver` 时，报错 `missing domain resolver for domain server address`，没有环境变量可以放行。

官方弃用清单没有写“已移除”，所以只能写“默认拒绝启动”。1.14.12 的表现已用 `sing-box check` 确认：三种写法都被拒绝，设置对应环境变量后放行。1.12、1.13、1.15 的结论只来自源码。图形客户端可能使用别的处理方式。

## 已弃用，1.14 仍可用，计划 1.16.0 移除

| 旧写法 | 弃用 | 替代 |
|---|---|---|
| 远程规则集的 `download_detour` | 1.14.0 | `http_client` |
| 未定义 `http_clients` 时的隐式默认 HTTP 客户端 | 1.14.0 | 显式写 `http_clients` 与 `route.default_http_client` |
| TLS 内联 `acme` | 1.14.0 | `certificate_providers` |
| Hysteria（第一代）的 `recv_window_conn`、`recv_window`、`recv_window_client`、`max_conn_client`、`disable_mtu_discovery` | 1.14.0 | 通用 QUIC 字段 |
| DNS 规则动作的 `strategy` | 1.14.0 | 见官方迁移说明 |
| `rule_set_ip_cidr_accept_empty` | 1.14.0 | `match_response` |
| `dns.independent_cache` | 1.14.0 | 直接删除 |
| `cache_file.store_rdrc` | 1.14.0 | `cache_file.store_dns` |
| DNS 规则里不带 `match_response` 的 `ip_cidr`、`ip_is_private` | 1.14.0 | `evaluate` + `match_response` |

“计划移除”只能写成计划，不能写成已经发生。

## 1.15 预发布版中新弃用（计划 1.17.0 移除）

TUN 的 `stack`；TLS 分片的布尔写法 `fragment` / `tls_fragment` 以及 `record_fragment` / `tls_record_fragment`；`quic_session_receive_window`；规则动作里写成数字的 `fallback_delay`；WireGuard peer 的 `allowed_ips`。这些在 1.14 稳定版里仍是正常写法。

## 客户端与平台

| 平台 | 官方客户端 | 系统要求 | 渠道 |
|---|---|---|---|
| Windows | sing-box for Desktop，安装包 `SFW-版本-x64.exe` / `arm64.exe` | 1.14.12 标签文档写 Windows 10+；在线文档写 Windows 10 2004 及以上。x64 / arm64 | GitHub Releases |
| Linux | sing-box for Desktop，包名 `sfl`（`SFL-…` deb / rpm / pkg.tar.zst） | x64 / arm64 | GitHub Releases（官方软件源的文档只提到核心） |
| Android | SFA | Android 5.0+；Android 5 另有 `legacy-android-5` 包（2026-12-29 在 1.14.12 发布页确认存在） | Google Play、F-Droid、GitHub Releases |
| iOS / iPadOS | SFI，App Store 名称 sing-box MT | iOS 15.0+，需要非中国大陆区 Apple 账号 | App Store；TestFlight 仅限赞助者 |
| macOS | SFM 独立版 | macOS 13.0+ | GitHub Releases（`SFM-…-Apple.pkg` / `Intel.pkg` / `Universal.pkg`）、Homebrew cask `sfm`；不在 Mac App Store |
| Apple tvOS | SFT | tvOS 17.0+ | App Store |

必须写对的几点：

- Windows 和 Linux **有**官方图形客户端，1.14.0 起发布。不要沿用“没有官方 Windows GUI”的旧说法。
- 1.14 稳定版的 Windows 客户端来自仓库 `sing-box-for-desktop`（官方说明里提到 Electron）。1.15.0-beta.2 起引入**新的原生 Windows 客户端**，仓库 `sing-box-for-windows`，目前只在预发布通道。
- 1.14.10 起停止提供 32 位桌面客户端（Windows x86、Linux armv7l），原因是 Electron 不再支持。**核心程序**仍提供 `windows-386` 包。
- 核心另有 `windows-amd64-legacy-windows-7`、`windows-386-legacy-windows-7`、`darwin-amd64-legacy-macos-10.13` 等旧系统包，这些是命令行核心，不是图形客户端。
- Linux 上 1.14.5 起桌面客户端包由 `sing-box` 改名 `sfl`，不再安装 `/usr/bin/sing-box`；旧用户要先卸载一次旧包。
- Windows 客户端以系统服务运行核心，工作目录 `C:\ProgramData\sing-box-daemon`（1.14.12 标签文档）。
- 图形客户端共有的概念：本地配置、iCloud 配置（Apple）、远程配置。远程配置默认每 60 分钟自动更新，支持 HTTP Basic 认证，并支持 `sing-box://import-remote-profile?url=编码后的地址#编码后的名称`。

## 示例的检查状态怎么写

| 状态 | 含义 |
|---|---|
| `pending` | 还没检查 |
| `syntax-only` | JSON 能解析，并对照 1.14.12 官方 schema 与本站引用检查，没有运行核心 |
| `core-checked` | 用官方核心跑过 `sing-box check` |
| `hands-on` | 在真实设备上操作过 |

2026-12-29 用官方核心 1.14.12（Windows amd64）检查过全部模板、迁移新写法和文章里的完整示例，记录在 `src/data/core-check.json`。记录按内容哈希对应，示例改过就要重新运行 `npm run check:core`。

文章的 `verification` 说的是整篇内容，操作步骤没有在真机上做过，所以仍标 `source-checked`。
