# v6 信息架构与实现方案

> 目标：从「以现场档案为特色的工具站」升级为「**以现场档案为特色**的中文米津玄師资料档案站」。
> 小票、年表、逐场曲序、曲库、巡演对比、年度报告是差异化内核，保留并继续加强；新增的东西围绕**作品、资讯、视觉、角色周边、人物脉络**展开。

---

## 1. 信息架构（七区）

```
首页 (home)            杂志式入口：Hero → 最新资讯 → 最近场次 → 小票入口 → 曲库入口 → 封面墙 → 人物时间线 → 粉丝工具
现场 (live)            ├ 小票 receipt      ├ 年表 archive     ├ 巡演 tour（含地图）
                      ├ 曲库 songs        ├ 巡演对比 compare ├ 观演年报 report
作品 (works)           ├ 专辑总览 works    ├ 专辑详情 works/:albumId
                      ├ 单曲/提供曲        └ 影像 MV mv
资讯 (news)            ├ 时间线 news      ├ 分类 news?cat=     └ 详情 news/:id
视觉 (visual)          ├ 封面墙           ├ 官方标识 logo      ├ 角色图鉴 characters
                      └ 巡演视觉 keyvisual
人物 (person)          从 ハチ 到 GHOST 的创作时间线 + 合作者/提供曲
更多 (more)            资源 links · 冷知识 extra · 关于 about · 勘误（GitHub Issue）
```

导航规则：

- 顶栏 7 项，`更多` 用原生 `<details>` 折叠（资源 / 冷知识 / 关于 / 勘误），不依赖 JS；
- 移动端底部 Tab 4 项：首页 / 现场 / 作品 / 更多（其余进「更多」页）；
- 每个一级区有自己的**章节号**（壱…末）与**日文题签**，沿用现有 `CHAPTERS`。

## 2. 路由表

| 路由 | 视图 | 说明 | 优先级 |
|---|---|---|---|
| `#/`、`#/home` | v-home | 杂志式首页 | P0 |
| `#/live` | v-live | 现场 hub（六件工具） | P0 |
| `#/receipt` | v-receipt | 小票生成器 | 保留 |
| `#/archive` | v-archive | 年表 | 保留 |
| `#/tour` | v-tour | 巡演与地图 | 保留 |
| `#/songs` | v-songs | 曲库 | 保留 |
| `#/compare` | v-compare | 巡演对比 | 保留 |
| `#/report` | v-report | 观演年报 | 保留 |
| `#/works` | v-works | 专辑/单曲/影像总览 | 保留 |
| `#/works/:albumId` | v-album | 专辑详情（P0 基础） | P0 |
| `#/songs/:songId` | v-song | 歌曲详情（P0 基础） | P0 |
| `#/news` | v-news | 资讯时间线 + 分类 | 保留，扩展 |
| `#/news/:id` | v-newsitem | 资讯详情（P0 基础） | P0 |
| `#/visual` | v-visual | 封面墙 + 标识 + 角色图鉴 | P0 |
| `#/person` | v-person | 人物创作时间线 | P0 |
| `#/links`、`#/extra`、`#/about` | 原样 | 资源/冷知识/关于 | 保留 |

详情页统一用**哈希子路径**（`#/works/lost-corner`），刷新可用、可分享、可被搜索引擎索引（配合 `?` 兜底）。

## 3. 数据层

原则：**内容与视图解耦、稳定 ID、可交叉引用**。全部为静态 `window.YZ*` 文件（无构建、无后端）。

```
data/tours.js      YZ.tours[]        id, name, nameZh, from, to, shows[], venues[], refDate, refVenue, main[], encore[], note
data/shows.js      YZ.ghost[]        id, tourId, date, weekday, time, venueId, city, country, setlistId, status: confirmed|estimated, source[]
data/venues.js     YZ_VEN{}          id, name, city, country, lat, lon, capacity, access, url
data/songs.js      由 albums+setlists 聚合   id, name, albumId, year, mv, firstShowId, lastShowId, plays[]
data/albums.js     YZ.albums[]       id, name, nameJp, year, date, cover, label, tracks[{id,name,no}], story, credits
data/singles.js    YZ.singles[]      id, name, year, type: single|collab|provided, forWhom, tieIn
data/news.js       YZ_NEWS[]         id, date, category: official|media|interview|ticket|goods, title, summary, body, image, sourceUrl, sourceName, updatedAt, review: true|false
data/media.js      YZ_MV[]           id, title, type: mv|live|teaser, year, youtubeId, still, relatedAlbumId
data/creatives.js  YZ_CREATIVES[]    id, officialName, nickname, type: character|logo|series, year, desc, image, sourceUrl, copyright
data/timeline.js   YZ.timeline[]     id, year, key: event|release|tour, title, desc, links[]
```

关联字段（稳定 ID）示意：

```
show.tourId → tour.id
show.venueId → venue.id
song.albumId → album.id
news.relatedIds[] → show|tour|album|song|character 的 id
creative.relatedIds[] → album|tour|news 的 id
```

现状对照（已有 → 目标）：

- `data.js`：`YZ.ghost / YZ.tours / YZ.albums / meta` —— 已有雏形，按上面字段补 `id` 与 `source`；
- `data-add.js`：`YZ_ADD.trivia / glossary / cities / media / picks` —— 拆成 `timeline.js` + `extra.js`；
- `data-venues.js`：`YZ_VEN / YZ_LINKS` —— 已接近目标，补 `id`；
- 新增 `data-news.js`（分类 + 审核状态）与 `data-creatives.js`（角色/标识）。

**资讯先手动 JSON**：每条带 `review: true` 表示「已核对」，`false` 在页面上打「待核对」。第二阶段用 GitHub Actions 抓官方站 → 生成 `pending` PR，人工合并后才发布，不做自动上线。

## 4. 视觉规范（档案纸 × 舞台夜）

```
色板
  纸  #f4efe2 / #efe8da / #e6dcc6     内容底、卡片、小票
  墨  #15120e / #2e2820 / #6f6557     正文、次级、注释
  夜  #101725 / #0b1220                Hero、章节分隔、页脚
  朱  #b2382b（主强调）· #d4553c（描边）
  电光蓝 #2f6f8f · 青 #4f8a8b · 旧金 #b3852f（次强调，用于标签/链接）
  苔绿 #5d6f52（角色图鉴、植物/猫相关）

字体
  标题  Yu Mincho / Songti SC（衬线，字距 .08em，可竖排）
  正文  system-ui + PingFang SC，15–16px / 行高 2
  数据  ui-monospace（日期、场次、编号、统计）
  日文  题签用 Yu Mincho，可 writing-mode: vertical-rl

质感
  纸纹：4px 经纬网 + 1px 噪点（body::before，opacity ≤ .05）
  网点：halftone 点阵（章节装饰、封面墙背景）
  扫描线：Hero 与夜块用 repeating-linear-gradient，opacity ≤ .06
  票根边：锯齿/虚线（小票、卡片裁切）
  章节号：壱弐参肆伍陸漆捌玖拾末 + ローマ字 + 竖排题签
  光晕：封面背后 radial-gradient（专辑色），不超过 120px

可读性红线
  曲库/年表/小票：正文对比度 ≥ 4.5:1，纸纹与扫描线不叠在表格文字上；
  动画只用于 hover、章节切换、地图路线，respect prefers-reduced-motion。
```

## 5. 页面级要求

- **首页**：Hero（当期重点 + 定位 + 两个 CTA）→ 最新资讯 3 条 → 最近场次 3 条 → 小票入口（带示例票）→ 曲库入口（三个数字）→ 封面墙 5 张 → 人物时间线 4 个节点 → 粉丝工具（对比/年报/备份）。一节一屏，避免把全部模块摘要堆一起。
- **现场 hub**：六个入口卡片，每张写「是什么 / 你能做什么 / 现在有多少条」。
- **作品**：专辑详情含封面、曲目、现场演奏次数、关联 MV、巡演、资讯；歌曲详情含所属专辑、MV、现场统计、首次/最近、相关巡演与资讯。
- **资讯**：时间线 + 分类筛选 + 详情页（摘要、原文链接、来源、更新时间、审核状态）。
- **视觉**：封面墙（hover 出光晕）、官方标识、角色图鉴（官方名 / 粉丝俗称 / 类型 / 年份 / 说明 / 来源 / 版权备注）。
- **人物**：ハチ → diorama → YANKEE → BOOTLEG → Lemon → STRAY SHEEP → LOST CORNER → GHOST 的纵向时间线，节点可跳转专辑/资讯。
- **移动端**：导航折叠 + 底部 Tab；曲库表格 → 卡片列表；封面与资讯卡片单列；小票导出保留字体/纸纹/署名。

## 6. 版权与声明

- 全站标注「非官方粉丝档案，与本人、所属事务所、Sony Music、REISSUE RECORDS 及官方商店无隶属关系」；
- 图片、封面、Logo、巡演视觉版权归原权利人，仅非商业展示，附来源；
- 不收录完整歌词，不提供票务代购/黄牛信息；
- 页脚提供：来源说明、勘误入口（GitHub Issue 模板）、仓库地址。

## 7. 实施顺序

| 阶段 | 内容 | 状态 |
|---|---|---|
| **P0** | 导航重组（7 区 + 更多折叠）、现场 hub、杂志化首页、`data-news.js` 结构、专辑/歌曲/资讯详情基础路由、移动端适配、版权声明 | 进行中 |
| **P1** | 视觉系统（夜块 Hero、封面墙、光晕、票根边）、Logo/角色图鉴、专辑详情完整、小票样式升级、封面网格 | 待办 |
| **P2** | 资讯抓取 + 审核 PR、交叉关联、年度报告增强、个人收藏、搜索筛选、SEO/站点地图 | 待办 |

## 8. 验收清单

- [ ] 七个一级区都能从导航到达，`更多` 在无 JS 时也能展开；
- [ ] 每个详情路由刷新不 404（`404.html` 兜底 + 哈希）；
- [ ] 曲库/年表在手机上是卡片或可横滑，不出现竖排文字；
- [ ] 每条资讯有分类、日期、来源、审核状态；
- [ ] 每个角色/标识有条目页可引用；
- [ ] 页脚版权与勘误入口齐全；
- [ ] Lighthouse 移动端：可访问性 ≥ 95，性能 ≥ 85（静态页目标）。
