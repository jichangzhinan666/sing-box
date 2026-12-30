# sing-box 中文指南

https://sing-box.blog/ 的源码。独立的 sing-box 中文学习与下载指引站，不是官方站点，不存放软件安装包。

Astro 静态站点，没有后端、数据库和第三方脚本。

## 本地运行

需要 Node.js 22.23.4 或更高版本。

```sh
npm install
npm run dev
```

生产构建输出到 `dist/`：

```sh
npm run build
node scripts/serve.mjs
```

第二条命令在 http://127.0.0.1:4329 预览构建结果，并套用 `public/_headers` 里的响应头。

## 检查

`npm run verify` 依次运行构建、lint、类型检查、单元测试和全部内容检查。浏览器验收单独运行，需要本机装有 Chrome 或 Edge：

```sh
npm run check:browser
```

需要新的页面截图时，构建后运行 `npm run screenshots`，图片存到 `audit/screens/`。

## 更新 sing-box 版本

页面上的版本号都读取 `src/data/releases.json`，这是一份带核对日期的快照。网站不会自动更新，也没有定时任务。

1. 运行 `npm run update:releases`，看官方发布页和快照的差别。这一步不改文件。
2. 确认后运行 `npm run update:releases -- --write`，写入新版本号、日期和核对日期。取不到数据时，文件保持原样，页面继续显示上次的核对日期。
3. 读官方更新日志，给新条目补上 `points`（改了什么）、`impact`（对用户的影响）和 `who`（适合谁升级，可不写）。不确定就留空，不要猜。
4. 更新 `src/data/clients.ts` 里的文件名和 SHA-256。
5. 按[维护说明](docs/MAINTENANCE.md)更新 schema 索引，重新检查示例。
6. 运行 `npm run check:versions -- --online` 和 `npm run verify`。

## 更新其他内容

| 内容 | 改哪里 |
|---|---|
| 下载渠道 | `src/data/clients.ts`，见维护说明“核对下载渠道” |
| 配置字段 | `.cache/` 里换新 schema，运行 `npm run gen:schema-index` |
| 原创图 | `src/components/HeroJourney.astro`、`src/data/journey.ts`；分享图用 `npm run gen:og` |
| 文章 | `src/content/articles/` 和 `src/data/routes.ts`，改完记入 [更改记录](docs/CHANGELOG.md) |
| Bing 提交 | 维护说明的“Bing”和“IndexNow”，都要站长操作 |

## 目录

| 位置 | 内容 |
|---|---|
| `src/content/articles/` | 教程文章（Markdown） |
| `src/data/` | 版本、客户端、字段、弃用条目、模板、机场资料 |
| `src/lib/` | 配置检查、脱敏、价格换算、搜索 |
| `src/pages/` | 页面与 sitemap |
| `scripts/` | 检查脚本、预览服务、IndexNow |
| `tests/` | 单元测试 |
| `docs/` | 规划、来源核查、维护说明、最终审计 |
| `audit/` | 2026-12-29 改版的前后对照和页面截图 |

## 文档

- [维护说明](docs/MAINTENANCE.md)：更新版本、文章、机场资料和部署
- [最终审计](docs/FINAL_AUDIT.md)：检查结果、已知缺口、上线步骤
- [改版前审计](audit/before.md)、[改版结果](audit/after.md)
- [更改记录](docs/CHANGELOG.md)
- [编辑规范](docs/EDITORIAL_GUIDE.md)
- [配置兼容依据](docs/CONFIG_COMPATIBILITY.md)
- [来源核查](docs/REFERENCE_AUDIT.md)
