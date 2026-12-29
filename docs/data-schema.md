# 数据模型与更新说明（V8）

所有数据为纯静态 JS，写入 `window.YZ*`；由 `scripts/validate-data.mjs` 校验。

## data.js — `window.YZ`

- `ghost[]`：2026 TOUR / GHOST 逐场数据，字段：`d`（日期）、`w`（星期）、`time`、`v`（场馆）、`r`（都道府县）、`tour`、`s[]`（本编曲目）、`e[]`（返场曲目）、`note`。
- `world[]`：2025 WORLD TOUR / JUNK 逐场，字段同上并含 `city`、`verified`。
- `tours[]`：巡演目录（含参考歌单巡演）。
- `meta`：概览统计与数据说明；`albums[]`：6 张正式专辑；`timeline[]`：音乐时间线。

## 运行时稳定 ID（`v7.js`）

- 演出：`ghost-YYYY-MM-DD`、`world-YYYY-MM-DD`。
- 兼容旧版 `g0`/`w0`（数组下标 ID）；`LEGACY_IDS` 映射并自动写回迁移后的 `yz7.sel` / `yz7.fav`；搜索与备份导入同样经 `V7.resolveId()`。

## 其他数据文件

- `data-news.js` (`YZ_NEWS`, `YZ_NEWS_CATS`)：`id,date,cat,tags,title,summary,body,sourceName,sourceUrl,image,refs,status`。
- `data-x.js` (`YZ_X`, `YZ_X_ACCOUNTS`)：官方 X 账号推文与中文大意。
- `data-venues.js` (`YZ_VEN`, `YZ_LINKS`)：场馆、城市、坐标、交通、链接。
- `data-add.js` (`YZ_ADD`)：冷知识、术语表、媒体与城市注记。
- `data-updates.js` (`YZ_UPDATES`)：站点更新日志。
- `data-disco.js` (`YZ_DISCO`)：45 条完整官方唱片目录：
  - `id`（`rNN`，稳定）、`idx`、`kind`（album/single/participate/hachi）、`kindLabel`、`title`、`cat`、`tag`、`dateKey`、`date`、`price`、`prices[]`；
  - `cover`、`local[]`（封面与包装/特典/关联图 WebP）、`total`；
  - `intro[]`、`tracks[]`、`pkg[]`（版本、包装、特典内容与价格）；
  - `links[]`（`{text, href}` 官方页/试听/购买链接）、`sourceName`、`sourceUrl`、`note`。
- 图片位于 `img/disco/`，页内路径与文件校验由 `scripts/validate-data.mjs` 完成。
- `data-land.js` (`YZ_LAND`)：世界地名（Natural Earth 公有领域）。

## 本地状态（localStorage，前缀 `yz7.`）

- `yz7.sel` / `yz7.fav`：已选场次 / 收藏场次（稳定 ID；旧 `g0`/`w0` 经 `LEGACY_IDS` 自动迁移）。
- `yz7.rc`：小票选项（template/paper/theme/title/signature/seat/exportScale/attach 等）。
- 其余筛选状态（songs/live/news/tk/disco）只保存在当前页面内存中，不写入 localStorage，刷新后回到默认值。
- 备份导出为 `version: 8` 的 JSON；导入兼容旧 ID 迁移。

## 数据口径

- 161 场公演、19 巡演/活动、24 场逐场曲序（GHOST 14 + WORLD 10）、112 首曲目、13 个逐曲场馆、92 条资讯、13 条 X、45 条唱片目录。
- 逐场曲序与参考歌单区分：`verified` / `status`；不编造未收录场次的曲目。
- 所有改动请运行 `node scripts/validate-data.mjs` 与 `node scripts/prerender.mjs --check`。


## 2026-12-29：2026–2027 WORLD TOUR / GHOST schedule

- `data.js` 的巡演条目 `id: 2026-2027-world-ghost` 保存官方公布的 15 场日程，`schedule[]` 每项包含 `date`、`weekday`、`city`、`venue`、`status`、`venueUrl`、`ticketUrl`。
- 台北 12/26 项额外包含 `setlistStatus`、`setlist[]`、`encore[]`、`reportUrl`：标注为媒体报道整理（主办方供图），不代表唱片公司官方曲序。
- 台北 12/27 项仅保存报道明确指出的 `reportedChange`，不复制推测出来的完整歌单。
- 世界巡演城市坐标位于 `data-add.js`；场馆资料位于 `data-venues.js`。未核实的容量、交通不填猜测值。
- 票务链接尽量使用官方巡演公告所链接的本地 promoter / ticketing event URL；演出报道与票务链接分别存储。
