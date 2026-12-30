# 来源核查记录

核查日期：2026-12-29。状态码由本机请求得到，跳转后的最终地址单独注明。

## 官方来源

| 来源 | 状态 | 用途与说明 |
|---|---|---|
| https://sing-box.sagernet.org/ | 200 | 官方文档首页 |
| https://sing-box.sagernet.org/zh-Hans/docs/clients/ | 200 | 五平台图形客户端清单，注明不收录第三方项目 |
| https://sing-box.sagernet.org/zh-Hans/docs/clients/desktop/ | 200 | Windows 10 2004+（x64 / arm64）、Linux（x64 / arm64）；源码同时列出 sing-box-for-windows 与 sing-box-for-desktop |
| https://sing-box.sagernet.org/zh-Hans/docs/configuration/ | 200 | 顶层 14 个键，与 1.14.12 schema 一致 |
| https://sing-box.sagernet.org/zh-Hans/docs/configuration/route/ | 200 | |
| https://sing-box.sagernet.org/zh-Hans/docs/configuration/dns/ | 200 | |
| https://sing-box.sagernet.org/zh-Hans/docs/configuration/rule-set/ | 200 | |
| https://sing-box.sagernet.org/zh-Hans/docs/migration/ | 200 | 含 1.15 预发布的迁移章节 |
| https://sing-box.sagernet.org/zh-Hans/docs/changelog/ | 200 | 1.14.11–1.14.12 合并为一条“修复与改进” |
| https://sing-box.sagernet.org/schema.json | 200 | 在线 schema 随最新文档发布，不能当作旧版本依据 |
| https://github.com/SagerNet/sing-box | 200 | 按标签读取 docs/ 与 schema |
| https://github.com/SagerNet/sing-box/releases | 200 | 版本、资产名、发布时间、SHA-256 digest |
| https://github.com/SagerNet/sing-box/pkgs/container/sing-box | 200 | 官方容器镜像 |
| https://github.com/SagerNet/sing-box-for-desktop | 200 | 1.14 桌面客户端源码 |
| https://github.com/SagerNet/sing-box-for-windows | API 可读 | 1.15 原生 Windows 客户端源码（C#） |
| https://github.com/SagerNet/sing-box-for-android | 200 | |
| https://github.com/SagerNet/sing-box-for-apple | 200 | |
| https://apps.apple.com/app/sing-box-mt/id6785326793 | 200（跳转到 /us/） | iOS / tvOS |
| https://play.google.com/store/apps/details?id=io.nekohasekai.sfa | 200 | |
| https://f-droid.org/packages/io.nekohasekai.sfa/ | 200 | |
| https://formulae.brew.sh/cask/sfm | 200 | macOS 独立版 |

## 已知出入

- 规划写的稳定版 1.14.11 已被 1.14.12（2026-12-28）取代，本站以后者为准。
- Windows 最低要求有两种说法：1.14.12 标签内的文档写 Windows 10+，在线文档写 Windows 10 2004 及以上。页面同时写出，建议按较高要求准备。
- 1.14.12 标签内的中文文档个别页滞后于英文版（例如规则集 `type` 一栏没有列 `inline`）。以英文版和 schema 为准。
- 弃用清单说旧特殊出站 `block` 在 1.13.0 移除，但 1.14.12 的 schema 仍接受 `block`。处理方式见 CONFIG_COMPATIBILITY.md。
- 从 1.15.0-beta.7 起，文档正文移出主仓库，今后按标签核对只能依赖 schema 和在线变更日志。

## 参考站 sing-box.cn

状态 200，仅读首页。

- 页面标识写着“官方网站”，正文又说明不代表开源项目发行方，两处互相矛盾。本站在页脚、关于页和下载页都写明非官方身份。
- 学到的：把核心、客户端、连接服务分开讲；按配置结构、路由、DNS、排错组织目录。
- 没有采用的：版式、图片、Logo、文案、下载跳转页、备案信息。首页没有给出具体版本号和核实日期，本站每页都给。

## Bing 与 IndexNow

| 来源 | 状态 | 说明 |
|---|---|---|
| https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a | 200 | 正文由脚本渲染，已用浏览器读完全文；与本站的逐项对照见 FINAL_AUDIT.md 第 8 节 |
| https://www.bing.com/webmasters/help/URL-Submission-62f2860b | 200 | 正文由脚本渲染，只确认页面可访问，没有读正文 |
| https://www.indexnow.org/documentation | 200 | 单次最多 10,000 个 URL；key 为 8–128 个字符（字母、数字、连字符）；key 文件放在根目录 |

IndexNow 返回码：200 已接收；202 已接收但 key 待验证；400 格式错误；403 key 无效；422 URL 不属于该主机或 key 不匹配；429 请求过多。200 和 202 都不代表已收录。
