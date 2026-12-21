# ライブ・レシート — 米津玄師 非公式ファンアーカイブ

一个非官方、面向中文粉丝的米津玄師现场档案：**小票工房 + 作品集 + 现场年表与地图 + 曲库 + 记录（资讯/取材/写真/链接）+ 对比/年报/附录**。
纯静态站（原生 HTML/CSS/JS、无后端、无数据库），部署在 GitHub Pages。

- 线上：https://shiyi0616.github.io/yonezu-live-archive/
- 仓库：https://github.com/shiyi0616/yonezu-live-archive

## 本地跑

```powershell
cd anich\yonezu-receipt
python -m http.server 8181
# 打开 http://127.0.0.1:8181
```

或双击 `start.cmd`。也可以直接开 `index.html`（`file://` 下功能都能用）。

## 页面结构（v7）

| 路由 | 内容 |
|---|---|
| `#/` | 封面：夜雨里的月亮、被猫压着的小票、时刻轮转带、五栏统计、音乐节式排版的各章入口 |
| `#/works` | 作品：专辑（点开专辑详情，含曲目与现场次数）、单曲与未收录曲、影像、提供曲与合作 |
| `#/live` | 现场：年鑑（按年份倒序，每场可点开曲序/来源/加入小票）、地图（世界 + 东亚 + 国内）、会場 |
| `#/songs` | 歌：现场必听榜、全部曲目（专辑/巡演/年份/排序/搜索，未收录逐场标记）、曲详情（逐场首次/最近） |
| `#/record` | 記録：記録（资讯，分类/搜索/详情）、取材、写真（封面与影像墙）、リンク |
| `#/more` | その他：巡演对比、观演年报、附录（冷知识/术语表）、关于 |
| `#/ticket` | 小票工房：多维筛选/批量选择/三种模板（热敏纸・票根・素纸）/留言/导出 PNG/分享/长图预览/备份 |
| `#/post/:id` | 资讯详情（已发布条目可深链；`?tab=` 可深链到各组标签页） |
| `#/updates` | 更新日志（`data-updates.js` 人工维护，与 CHANGELOG 同步） |
| `#/city/:name` | 城市弹层别名（由现场页调用） |

## 文件

```
index.html           v7 壳：刊头 / 章 / 幕 / 弹层 / 长图 / 搜索
v7.css               全站样式（夜色 / 纸面 / 朱印 / 刊头 / 各页）
v7.js                核心：数据归一、状态与落盘、搜索索引、路由、弹层、工具
v7-pages-shared.js   共享弹层/工具（openShow/openAlbum/openSong/openCity 等）
v7-pages-home.js     封面；v7-pages-works.js 作品；v7-pages-live.js 现场；v7-pages-songs.js 曲库
v7-pages-record.js   记录（资讯/X/视觉/链接）；v7-pages-post.js 资讯详情；v7-pages-more.js 更多
v7-pages-ticket.js   小票工房 + 导出与长图
v7-pages-updates.js  更新日志页
v7-boot.js           启动、幕布、路由、事件委托、meta/og
art.js               全部线描元素（月亮、电线、幽灵、猫、牙齿君、半调、印章……）
receipt-core.js      小票 Canvas 绘制核心（三种模板 + 状态统计 + 可加猫/爪印）
data.js              场次/专辑/曲目/巡演/时间线（YZ）
data-news.js         结构化资讯 + 资讯分类（YZ_NEWS / YZ_NEWS_CATS）
data-add.js          冷知识、术语、媒体、城市注记（YZ_ADD）
data-venues.js       场馆（YZ_VEN）
data-updates.js      站点更新日志（YZ_UPDATES）
data-disco.js        完整官方唱片目录（YZ_DISCO：45 条，含专辑/单曲/参与制作/ハチ名义）
data-land.js         世界地名（YZ_LAND，来自 Natural Earth 公有领域数据）
img/                 封面、资讯配图与线描装饰（WebP + 原图）
404.html             404（同一套视觉）
```

## 数据与更新

- 场次与曲序：OTO SQUARE（makeitmetal.jp）的セトリ一覧；2026 TOUR / GHOST 与 2025 WORLD TOUR 是逐场数据，更早巡演收「基本セットリスト」，标「推定」。
- 专辑与封面：Apple Music 公开页；资讯与配图：REISSUE RECORDS 官网，均注明出处与版权归权利人。
- 校对日期：2026-12-18。
- 不转载完整歌词；不售票、不代抢。封面/海报/配图版权归各权利人，仅作非商业展示。

## 改数据

- 加一场演出：改 `data.js` 里 `YZ.ghost` / `YZ.world`（字段 `d,w,time,v,r,s,e,tour`）。
- 加一条资讯：改 `data-news.js`（`id,date,cat,tags,title,summary,body,sourceName,sourceUrl,image,refs,status`）。
- 所有本地记录（已选场次、收藏、小票选项、备份）只保存在浏览器 `localStorage`（键前缀 `yz7.`），可在小票工房「导出备份 / 导入备份」迁移。

## 文档

- `docs/architecture-v7.md`：v7 信息架构、路由、数据模型、状态键、组件与验收清单。
- `CHANGELOG.md`：每次改动的记录。
- `scripts/validate-data.mjs`：数据一致性校验（CI 运行，含完整唱片目录的 id/图片/来源检查）。
- `scripts/prerender.mjs`：现场/曲库/资讯/X 详情静态预渲染与 sitemap 生成（`--check` 校验）。

许可：代码 MIT（见 `LICENSE`）；数据与图片版权归原权利人。
