# LIVE RECEIPT V8 — AFTERGLOW ARCHIVE / 夜行档案馆

米津玄師非官方现场档案馆：现场年表与逐场曲序、演出地图、曲库统计、完整唱片展览、官方资讯与 X 动态、迷你小票工房、巡演对比与观演年报。
纯静态站（原生 HTML/CSS/JS、无后端、无数据库），部署在 GitHub Pages。

- 线上：https://shiyi0616.github.io/yonezu-live-archive/
- 仓库：https://github.com/shiyi0616/yonezu-live-archive

## 本地跑

```powershell
cd anich\yonezu-receipt
python -m http.server 8181
# 打开 http://127.0.0.1:8181
```

或双击 `start.cmd`。功能全部在浏览器端运行，`file://` 下基本可用。

## 页面结构（V8）

| 路由 | 内容 |
| --- | --- |
| `#/` | 首页：AFTERGLOW 杂志式 hero（热敏小票、月光、搜索）、统计、最近收录现场、巡演面板、作品精选、曲库排行、资讯、更新日志、小票工房展示、创作时间线、数据来源 |
| `#/works` | 作品：原有专辑/单曲/影像/提供曲 + 完整官方唱片目录（45 条；分类、年份、搜索，详情含全部图片、包装、特典、曲目与价格） |
| `#/live` | 现场：年鑑（逐场/参考、覆盖率、筛选）、地图、会場、巡演（4 个标签） |
| `#/show/:id` | 演出详情页：曲序、备注、来源状态、收藏、复制链接、相邻场次、相关曲目、场馆与对比入口 |
| `#/tour/:key` | 巡演详情：该巡演全部场次、逐曲/参考标注与对比入口 |
| `#/venue/:name` | 场馆详情：容量、交通、官网与在该场地的演出 |
| `#/album/:key` | 原有专辑详情（保留原卡片入口） |
| `#/song/:name` | 歌曲详情：逐场次数、首次/最近演唱与关联专辑 |
| `#/disco/:id` | 完整官方唱片目录条目：全部官方图片、包装/特典、价格与来源 |
| `#/my` | 我的现场记录：已选场次、收藏与汇总 |
| `#/natalie` | ナタリー官图专栏：ナタリー（natalie.mu）米津玄師相关报道 713 篇、官方图片 5798 张（标题或摘要含「米津玄師」/「ハチ」），按年份/时间排序、分页加载、大图图注与原文/图库链接 |
| `#/songs` | 曲库：现场必听榜、全部曲目（专辑/巡演/年份/排序/搜索）、逐曲首末演、未收录标记、歌曲详情 |
| `#/record` | 記録：资讯、X、视觉、链接 |
| `#/ticket` | 小票工房：热敏纸 / 票根 / 素纸 / 年度回忆长票、纸张与主题色、标题/落款/署名、整轮勾选、导出倍率、长图预览、备份 |
| `#/more` | その他：巡演对比、观演年报、附录、关于 |
| `#/post/:id` | 资讯详情 |
| `#/updates` | 更新日志（独立页） |

## 文件

```
index.html            V8 壳：刊头、导航、5 项移动底栏、搜索/弹层/长图（资源版本 20261223i）
v7.css                基础全站样式；v8.css AFTERGLOW 令牌/栏目配色/hero/showpage/响应式
v8.js                 滚动入场与渲染后观察（reduced-motion 兼容）
v7.js                 数据归一、稳定 ID 与旧 ID 迁移、状态/localStorage、搜索、路由辅助、导出 API
v7-boot.js            启动、hash 路由、事件委托、meta/og/canonical、show 详情
v7-pages-*.js         按页拆分：home/works/live/songs/record/post/more/ticket/updates/my/natalie/shared
art.js                线描装饰（月亮、电线、幽灵、猫、爪印、半调、印章等）
receipt-core.js       小票 Canvas 绘制（热敏纸/票根/素纸/年度长票；纸张/主题/标题/落款/署名/座位/倍率）
data.js               场次/专辑/曲目/巡演/时间线（YZ）
data-news.js          资讯（YZ_NEWS / YZ_NEWS_CATS）；data-news-body.js 正文按需加载
data-x.js             官方 X 推文；data-venues.js 场馆与链接；data-land.js 世界地名
data-add.js           冷知识/术语/媒体/城市注记；data-updates.js 站点更新日志
data-disco.js         完整官方唱片目录（YZ_DISCO：45 条，含专辑/单曲/参与制作/ハチ，RADWIMPS Tribute《Dear Jubilee》，以及全部官方图片、包装特典、价格）
data-natalie.js       ナタリー报道与官方图库归档（YZ_NATALIE：713 篇 / 5798 图，含图注、日期、原文与图库链接）
img/                  封面、包装特典、资讯配图与线描装饰（WebP）
docs/                 architecture-v8 / design-system / data-schema / testing / deployment
scripts/              validate-data.mjs 数据校验、prerender.mjs 静态详情页与 sitemap、check-links.mjs 资源检查、抓取脚本
```

## 数据与口径

- 161 场公演、19 巡演/活动、24 场逐场曲序（GHOST 14 + WORLD 10）、112 首曲目、13 个逐曲场馆、90 条资讯、9 条 X、45 条唱片目录。
- 场次与曲序：OTO SQUARE（makeitmetal.jp）セトリ一覧；逐场与「基本セットリスト（参考）」分开标注，不编造曲目。
- 专辑/唱片目录/配图：REISSUE RECORDS 官方页与各官方发行页、Apple Music 公开页；价格随店铺与时间变化，以官方最新信息为准。
- 校对日期：2026-12-18（演出数据）；唱片目录为 2026-12-21 官方页面存档。
- 不转载完整歌词；不售票、不代抢；图片版权归各权利人，仅作非商业展示。
- 本地记录只保存在浏览器 `localStorage`（`yz7.sel`、`yz7.fav`、`yz7.rc`），支持备份导出/导入，旧版 `g0/w0` ID 自动迁移。

## 校验与构建

```powershell
node scripts/validate-data.mjs      # 数据一致性与唱片目录检查
node scripts/prerender.mjs          # 更新静态详情页与 sitemap
node scripts/prerender.mjs --check  # 只校验不写盘（CI）
```

`.github/workflows/pages.yml` 在发布前运行 JS/MJS 语法检查、数据校验、内部链接检查、预渲染生成与 `prerender --check`，任一失败即阻止发布。

文档：`docs/architecture-v8.md`、`docs/design-system.md`、`docs/data-schema.md`、`docs/testing.md`、`docs/deployment.md`；变更见 `CHANGELOG.md`。

许可：代码 MIT（见 `LICENSE`）；数据与图片版权归原权利人。
