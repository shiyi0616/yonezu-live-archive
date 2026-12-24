# LIVE RECEIPT · THE LIVING ARCHIVE — 当前架构

历史版本：V9.4（已由 V10 扩展）

## 1. 项目定位

LIVE RECEIPT 是米津玄师非官方粉丝档案。THE LIVING ARCHIVE 是项目定位/副标题，不是另一个并列品牌。网站整理现场演出、音乐作品、官网资讯、公开账号动态和媒体报道索引。

本站为原生 HTML / CSS / JavaScript 静态项目，无账号、无后端、无云同步。

## 2. 页面与启动顺序

`index.html` 负责基础 HTML、导航、搜索层、弹层、页脚和脚本加载。脚本使用 `defer`，顺序如下：

1. 数据文件：`data.js`、`data-news.js`、`data-x.js`、`data-add.js`、`data-venues.js`、`data-land.js`、`data-updates.js`、`data-disco.js`、`data-natalie.js`。
2. 视觉/工具：`art.js`、`receipt-core.js`。
3. 核心：`v7.js`（数据派生、状态、搜索索引、路由元信息）。
4. 页面模块：`v7-pages-shared.js`、`v7-pages-natalie.js`、`v7-pages-home.js`、`v7-pages-works.js`、`v7-pages-live.js`、`v7-pages-songs.js`、`v7-pages-record.js`、`v7-pages-post.js`、`v7-pages-more.js`、`v7-pages-updates.js`、`v7-pages-ticket.js`、`v7-pages-my.js`。
5. 启动与增强：`v7-boot.js`、`v8.js`、`v9.js`。

`v9.js` 接管首页，不替换现有路由引擎和数据层。其他栏目继续使用原有页面模块。

## 3. 视觉层

- `v7.css`：基础组件与旧页面结构。
- `v8.css`：设计令牌、栏目样式、表单、详情页和响应式组件。
- `v9.css`：V9 首页、导航、最近动态列表和首页信息口径说明。

V9.3 保留夜蓝、纸白、朱砂和旧金的混合视觉语言，但品牌文字统一为 LIVE RECEIPT；AFTERGLOW ARCHIVE 只作为历史设计版本名称，不再与主品牌并列。

## 4. 信息架构

| 栏目 | 路由 | 主要职责 |
|---|---|---|
| 首页 | `#/` | 搜索、内容入口、资料统计、最近多来源动态、来源说明 |
| 现场 | `#/live` | 年表、筛选、地图、场馆、巡演 |
| 演出详情 | `#/show/:id` | 单场曲序、来源状态、收藏、相邻场次 |
| 巡演详情 | `#/tour/:key` | 巡演场次和逐场覆盖 |
| 场馆 | `#/venue/:name` | 场馆基础资料与关联演出 |
| 音乐 | `#/works`、`#/album/:key`、`#/disco/:id` | 专辑、唱片目录、单曲、合作和影像 |
| 曲库 | `#/songs`、`#/song/:name` | 歌曲、汇总演唱次数和已收录逐场记录 |
| 公开记录 | `#/record`、`#/post/:id`、`#/natalie` | 官网资讯、X 动态、媒体索引 |
| 我的现场 | `#/my`、`#/ticket` | 本机观演记录、收藏与小票 |
| 关于 | `#/more`、`#/updates` | 巡演对比、年报、附录、来源与更新日志 |

## 5. 数据口径

当前自动校验结果：161 场巡演汇总、19 轮巡演/活动、24 场逐场曲序、112 首曲目、13 个逐场记录涉及场馆、92 条官网资讯、13 条 X 动态、713 篇ナタリー报道索引、45 条唱片目录、7 条更新日志。

161 场是巡演汇总口径；24 场是本站具备逐场曲序的范围。曲库汇总演唱次数与逐场记录不应混为一个统计值。参考歌单不能作为“每场都有”的证据。

## 6. 搜索

全站搜索索引包含：
- 场次、歌曲、专辑与唱片目录；
- 官网资讯、X 动态；
- ナタリー报道标题/摘要；
- 场馆、巡演、MV；
- 本站更新日志。

ナタリー报道和 X 结果通过原文 URL 打开；本站页面使用 hash 路由。搜索只索引已载入的元数据，不是全文搜索引擎。

## 7. 本机数据

`yz7.sel`、`yz7.fav`、`yz7.rc` 保存在浏览器 localStorage。没有账号、服务器存储或云同步。用户需自行导出 JSON 迁移备份。

## 8. 构建和发布

- `scripts/validate-data.mjs`：数据结构、唯一性和关联检查。
- `scripts/prerender.mjs`：生成详情页和 sitemap。
- `scripts/check-links.mjs`：检查内部链接和本地资源目标。
- `.github/workflows/pages.yml`：发布前校验并使用 GitHub Actions 发布。

如果采用 `actions/deploy-pages`，仓库 Pages Source 应设为 GitHub Actions。


## V9.4 个人档案能力

个人页现支持跨栏目收藏、观演私密备注与自建歌单。个人数据使用浏览器 localStorage 保存；JSON 备份版本为 9，导入前会展示数据数量并以合并方式恢复。搜索增加日文假名/片假名归一化与有限别名表，检索范围仍为站内元数据。
