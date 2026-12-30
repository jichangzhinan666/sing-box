# 维护说明

## 官方发布新版本时

1. 运行 `npm run update:releases` 看差别，确认后加 `-- --write` 写入 `src/data/releases.json`。脚本只写版本号和日期，取不到数据时不改文件。
2. 看 https://github.com/SagerNet/sing-box/releases ，给新条目补 `points`、`impact` 和 `who`，再更新 `src/data/clients.ts` 的文件名和 SHA-256。首页、下载中心、五个平台指南和版本页都从这两个文件读取。
3. 更新 schema 索引。下载对应标签的 schema，保存为 `.cache/schema-<版本>.json`，再运行 `npm run gen:schema-index`：
   `https://raw.githubusercontent.com/SagerNet/sing-box/v<版本>/docs/schema.json`
   schema 是官方 GPL-3.0 文件，只在本机使用，不提交也不发布。仓库里只保留由它提取的字段名索引。
4. 有弃用或移除时，改 `src/data/lifecycle.ts`，需要对照示例就加到 `src/data/migration-examples.ts`。页面、检查器和首页都从这里读取。主版本变化时，同时改 `releases.json` 的 `lines` 和 `journey.ts` 的 `LAB_NOTES`。
5. 目标版本变化时，改 `src/lib/config-check.ts` 的 `TARGETS` 和 `scripts/lib/project.mjs` 的 `TARGET`。
6. 运行 `node scripts/check-versions.mjs --online`，再运行 `npm run verify`。

从 1.15.0-beta.7 起，官方文档正文不在主仓库里。新版说明要看在线文档和变更日志。

预发布版只写进版本页和迁移页的预发布部分，不改教程的默认写法。

## 文章

- 文章在 `src/content/articles/`，URL、标题和描述在 `src/data/routes.ts`。新增文章两处都要加。
- 写法见 [EDITORIAL_GUIDE.md](EDITORIAL_GUIDE.md)。
- 实质修改后更新 `updatedAt`；重新核对来源后更新来源的 `checkedAt`。只改错字不动日期。
- `verification` 目前只能写 `source-checked`。用官方核心跑过 `sing-box check` 才能写 `core-checked`，在真实网络连过才能写 `hands-on`，并在文中写明版本和系统。
- 改了 URL 之后，在 `public/_redirects` 加一条 301。
- 实质修改后，在 [CHANGELOG.md](CHANGELOG.md) 记一行。读者需要知道的，再写进文章 frontmatter 的 `changes`。

## 首页和配置实验室

- 五张设备卡、安装要点和平台指南顶部的下载入口，都来自 `src/data/clients.ts`。
- 请求旅程、六步路线、三条学习路径和字段误区，写在 `src/data/journey.ts`。首页和知识百科共用。
- 实验室示例是 `src/data/templates/lab-starter.json`。改动后重新运行 `check:core` 和 `check:lab`，否则页面会显示“还没有用官方核心检查”。
- 首页问答在 `src/data/knowledge.ts`，带 `home: true` 的才显示。
- 颜色、圆角和字号写在 `src/styles/global.css` 顶部。嫩绿 `#B5D67C` 只能放在深色底上，或当按钮底色。
- 站名和导航写在 `src/data/site.ts`。

## 核对下载渠道

逐个打开官方页面，对照 `src/data/clients.ts` 的 `official`、`need`、`release` 和 `sourceUrl`：

| 平台 | 官方页面 |
|---|---|
| Windows、Linux 桌面 | https://sing-box.sagernet.org/en/docs/clients/desktop/ |
| Android | https://sing-box.sagernet.org/en/docs/clients/android/ |
| iPhone、iPad、macOS | https://sing-box.sagernet.org/en/docs/clients/apple/ |
| Linux 软件源、Homebrew | https://sing-box.sagernet.org/en/docs/installation/package-manager/ |

商店的版本号会比 GitHub 早或晚，页面上不写死。系统要求以商店页面和发布页为准，和文档不一致时两个都写。

## 用官方核心检查示例

从官方发布页下载目标版本，核对 SHA-256，解压到项目外面，然后运行：

```sh
npm run check:core -- <sing-box 可执行文件> --write
```

脚本只调用 `version` 和 `check`，不启动核心。它检查全部模板、迁移新旧写法、文章里的完整 JSON，以及本站写到的几条核心行为，全部符合预期才写入 `src/data/core-check.json`。

- 改过模板、迁移示例或文章里的完整 JSON，都要重新运行。`check:templates` 和 `check:content` 会提醒。
- 只支持 Linux 的示例在 Windows 上检查不了，会列为提醒。在 Linux 上运行可以补齐。
- 升级目标版本后，旧记录会让 `check:templates` 报错，重新运行即可。

## 机场资料

- 每家一个文件：`src/data/providers/<slug>.json`。适配证据在 `src/data/provider-evidence.json`。
- 价格照抄服务商页面，更新 `planCheckedAt`。月付、折月价和实付由程序计算。
- `evidenceStatus` 只有拿到证据才能上调：公开文档用 `documented`，有版本、系统和脱敏记录的实测用 `hands-on`，站长核实但没有这些记录的用 `owner-verified`（名单在 `ownerVerified.slugs`）。证据里不要放订阅地址、账号或节点信息。
- 有了依据的品牌页会自动可索引。`/providers/native-json/` 和 `/providers/budget/` 是草稿：目前内容会和 `/providers/` 重复，有独立内容后再发布。
- 默认顺序写在 `src/data/provider-order.ts`，移动行就能调整。页面写明顺序由本站编排；只要自营品牌排在第一，说明里会自动点名。
- U1S1 不在前 20 家资料库里，更新时用 34 家资料库：`npm run import:providers -- <34 家资料库.md> --only=U1S1`。
- `relationship` 要如实填写。灵动云是本站运营方自营，所有出现位置都会显示。
- `npm run import:providers -- <资料库.md>` 会按资料库重写全部机场文件，手工改动会丢失，运行前先备份。
- 改完运行 `npm run check:providers` 和 `npm run gen:seo-map`。

## 测速图

- 图片放在 `src/assets/speed/<slug>.webp`，读数和解说写在 `src/data/speed-tests.ts`。首页、`/providers/speed-tests/` 和品牌页都从这里读取。
- 读数逐项抄自图片，合计和中位数由程序计算。换图后同步改 `tests/speed-tests.test.ts` 里图上印的合计。
- 三类图测法不同，不要合在一起排名。图上没写的时间、运营商和版本，写“没有写”。
- 灵动云的晚高峰记录写在 `evening` 里，首页、解读文章和品牌页会一起显示。`check:providers` 会核对日期、网络和速度有没有漏掉。
- 数字自相矛盾的图用 `kind: 'unreadable'`，写明原因，不录读数。飞猫云的图目前就是这样，拿到原始截图后改成 `robot` 并补上读数。
- 第一推荐写在 `src/data/provider-order.ts` 的 `SITE_PICK`。它是自营品牌，`check:providers` 会核对出现推荐的页面有没有写明自营。
- 发布前确认图片里没有订阅地址、账号和二维码。

## 首次部署（Cloudflare Pages）

以下步骤都由站长操作。

1. 把项目放进自己的 Git 仓库并推送。`.gitignore` 已排除依赖、构建结果、缓存和 `.env`。
2. 在 Cloudflare Pages 新建项目并连接仓库。构建命令 `npm run build`，输出目录 `dist`，环境变量 `NODE_VERSION` 设为 `24`。
3. 先看预览地址：首页、一篇文章、检查器、`/sitemap.xml`、一个不存在的网址（应返回 404）。
4. 在项目的 Custom domains 里添加 `sing-box.blog`。`www` 用 Redirect Rules 做 301 到主域名。
5. 证书生效后，在 SSL/TLS 里打开 Always Use HTTPS。
6. 关闭会往页面插入脚本的功能（Rocket Loader、Email Obfuscation、自动注入的 Web Analytics）。站点的 CSP 会拦下第三方脚本，Email Obfuscation 会让联系页的邮箱失效。
7. 用 `curl -I https://sing-box.blog/tools/config-check/` 确认响应头里有 `connect-src 'none'`。
8. 用 `curl -I` 确认 `<项目>.pages.dev` 的响应头有 `x-robots-tag: noindex`，而 `sing-box.blog` 没有。

9. 网站能打开后，改 README 最后一节：去掉“没有上线”，把 sing-box.blog 换成可点的链接。

`_headers` 里的 HSTS 有效期是一年。HTTPS 确认稳定之前，可以先把 `max-age` 改小。

回退：在 Cloudflare Pages 的 Deployments 里选上一个版本，点 Rollback。

## Bing

1. 在 Bing Webmaster Tools 添加站点。DNS 验证最省事，不用改代码。
2. 提交 `https://sing-box.blog/sitemap.xml`。
3. 用 URL Inspection 看首页、`/windows/`、`/migration/` 是否能抓取。

## IndexNow

1. 生成一个 8–128 位的 key（字母、数字、连字符），把 `<key>.txt` 放进 `public/`，文件内容就是 key，然后部署。
2. 运行 `npm run indexnow:dry-run`，看将要提交的 URL。这一步不发请求。
3. 设置环境变量 `INDEXNOW_KEY`，运行 `npm run indexnow:submit`。只提交新增、变化和已移除的 URL。

200 和 202 只表示已接收，不表示已收录。没有实际变化就不要提交。

## 定期检查

| 频率 | 内容 |
|---|---|
| 每周 | 官方有没有新版本；`node scripts/check-versions.mjs --online` |
| 每月 | `npm run check:links:external`；抽查机场价格和链接；看 Bing 的抓取错误 |
| 每季度 | 重新核对下载页、客户端系统要求和弃用计划 |

## 不能做的事

- 不收集、不记录用户在检查器里输入的内容。不要给检查器页面加统计或错误上报脚本。
- 不把订阅地址、真实配置、二维码、账号放进仓库。提交前运行 `npm run check:privacy`。
- 不托管安装包，下载链接只指向官方发布页、应用商店和官方文档列出的 Homebrew 页面。
