# LIVE RECEIPT V8 — AFTERGLOW ARCHIVE 架构文档

> 注：本文记录 V8 阶段实现；当前 V9.1 合并版见 `docs/architecture-v9.md`（V9 首页/六入口导航/6 项移动底栏、92 资讯/13 X/713 ナタリー报道索引/45 唱片目录、246 预渲染文件、768 资源目标）。


## 1. 技术栈与原则

- 原生 HTML / CSS / JavaScript，静态托管（GitHub Pages），无后端、无数据库。
- 保留全部数据文件与原有功能；V8 在 v7 之上做渐进增强，不迁移框架。
- 数据由 `scripts/validate-data.mjs` 校验，详情页由 `scripts/prerender.mjs` 预渲染。

## 2. 入口与文件

| 文件 | 作用 |
| --- | --- |
| `index.html` | 页面壳：刊头、5 项移动底栏、搜索/弹层/长图容器，按顺序加载数据与脚本（`?v=20261223j`） |
| `v7.css` | 原有全站基础样式与组件 |
| `v8.css` | AFTERGLOW ARCHIVE 设计令牌、栏目配色、首页 hero、showpage、唱片筛选与响应式补充 |
| `v7.js` | 数据归一、稳定 ID 与旧 ID 迁移、状态/localStorage、搜索索引、路由辅助、导出 API |
| `v7-boot.js` | 启动、hash 路由、事件委托、meta/og/canonical、show 详情路由 |
| `v7-pages-*.js` | 按页面拆分的视图：home / works / live / songs / record / post / more / ticket / updates / my / shared |
| `receipt-core.js` | Canvas 小票绘制（热敏纸 / 票根 / 素纸 / 年度回忆长票；纸张、主题色、标题、落款、署名、座位、导出倍率） |
| `v8.js` | V8 渐进增强：滚动入场（`prefers-reduced-motion` 兼容）与渲染后重新观察 |
| `data-*.js` | 数据层：场次、曲目、巡演、场馆、资讯、X、更新日志、完整官方唱片目录（45 条） |

## 3. 路由

- `#/` 首页：V8 hero、hero 搜索、统计、最近现场、巡演面板、精选作品、曲库排行、官方资讯、更新日志、小票工房展示、音乐时间线、来源说明。
- `#/works` 作品：原有专辑/单曲/影像/提供曲 + 完整官方唱片目录（分类、年份、搜索、详情弹层与全部图片/包装/特典/价格）。
- `#/live` 現場年鑑/地图/会場（筛选、覆盖率）；`#/show/<stable-id>` 演出详情页。
- `#/tour/<key>` 巡演详情页；`#/venue/<name>`、`#/album/<key>`、`#/song/<name>`、`#/disco/<rNN>` 独立深链接，刷新/直达时分别打开对应详情页或弹窗；`#/my` 我的现场记录。
- `#/songs` 曲库（筛选、逐曲首次/最近、未收录标记、歌曲详情）；`#/record` 記録；`#/ticket` 小票工房；`#/more` 对比/年报/附录/关于；`#/updates`；`#/post/:id`。
- 旧 ID（`g0`/`w0`）通过 `resolveId()` 映射到稳定 ID `ghost-YYYY-MM-DD` / `world-YYYY-MM-DD`。

## 4. 状态与本地存储

- `localStorage` 键前缀 `yz7.`：仅 `yz7.sel`、`yz7.fav`、`yz7.rc`；其余筛选状态只保留在内存。
- V8 扩展 `state.rc`：`template`（receipt/stub/plain/annual）、`paper`、`theme`、`title`、`signature`、`annualYear` 等。
- 导入旧备份时自动通过 `resolveId()` 迁移 ID；导出备份版本为 8（app / sel / fav / rc）。

## 5. 不改动的边界

- 原始数据文件保持可读；派生字段（稳定 ID、状态、城市等）在运行时归一。
- 删除的 V7 角色图鉴模块不恢复。
- 静态预渲染页保持 `live/`、`songs/`、`news/`、`x/`、`record/`、`updates/` 输出（240 个文件）。

## 6. 验收

见 `docs/testing.md`；本地语法、数据、链接、预渲染检查与 headless 浏览器交互/响应式测试均通过（未在无授权条件推送线上）。
