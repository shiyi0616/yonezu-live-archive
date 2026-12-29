# LIVE RECEIPT · THE LIVING ARCHIVE

米津玄师非官方粉丝档案，整理现场演出、音乐作品和公开记录。可以按巡演查找场次，也可以从歌曲、唱片、场馆或媒体报道进入相关资料。

本站与米津玄师本人、事务所及唱片公司无关。项目为纯静态网站（原生 HTML / CSS / JavaScript），没有账号系统、后端或云端同步。

- 线上：https://shiyi0616.github.io/yonezu-live-archive/
- 仓库：https://github.com/shiyi0616/yonezu-live-archive

## 本地运行

```bash
python -m http.server 8181
# 打开 http://127.0.0.1:8181/
```

也可以双击 `start.cmd`。推荐使用本地 HTTP 服务，不建议直接用 `file://` 打开，以免浏览器对本地资源和下载行为作出限制。

## 页面与路由

| 路由 | 内容 |
| --- | --- |
| `#/` | 首页、全站搜索、最近动态与资料覆盖说明 |
| `#/live` | 现场年表、地图、场馆和巡演目录 |
| `#/show/:id` | 单场演出、曲序、来源状态、收藏和相关曲目 |
| `#/tour/:key` | 巡演详情、场次与曲序覆盖 |
| `#/venue/:name` | 场馆资料与本站收录的相关演出 |
| `#/works` | 专辑、单曲、合作作品、唱片目录和影像 |
| `#/album/:key` | 专辑详情 |
| `#/disco/:id` | 唱片目录条目、版本资料与来源 |
| `#/songs` | 曲库、汇总演唱次数和逐场记录 |
| `#/song/:name` | 歌曲详情与关联作品/现场 |
| `#/record` | 官网资讯、X 公开动态、视觉与链接 |
| `#/post/:id` | 资讯详情 |
| `#/natalie` | ナタリー报道索引（仅标题、日期、摘要和原文链接） |
| `#/my` | 本机保存的观演记录、跨栏目收藏、备注与歌单 |
| `#/studio` | V10 档案工作台：实体关系、资料覆盖、来源索引与维护候选项 |
| `#/ticket` | 小票制作与本机记录选择 |
| `#/more` | 巡演对比、观演年报、附录与项目说明 |
| `#/updates` | 网站更新日志 |

## 数据规模与统计口径

当前项目数据校验结果：

- 162 场：巡演目录累计公演数（含 2026–2027 WORLD TOUR / GHOST 官方公布的未来场次）。
- 18 轮：巡演 / 活动。
- 24 场：已结构化的逐场曲序记录（2026 日本 GHOST 14 场、2025 WORLD TOUR 10 场）；另收录台北 12/26 的媒体报道曲序与 12/27 已报道曲目变更，单独标注来源状态。
- 112 首：曲库收录曲目。
- 13 个：原有 24 场逐场记录涉及的场馆；世界巡演日程另列 11 城 15 场及对应场馆。
- 92 条：官网资讯。
- 14 条：截至 2026-12-27 已人工整理的 X 公开动态（账号入口已扩充；不将无法核验的游客页内容自动发布）。
- 713 篇：ナタリー报道索引。
- 45 条：唱片目录。
- 8 条：本站更新日志。

**巡演目录的 162 场与曲库演奏次数的 161 场统计不是同一口径；2026–2027 WORLD TOUR 的 15 场日程单独标注，未把未核实曲序计入演奏次数。** 曲库中的汇总演唱次数来自公开巡演汇总资料；歌曲的逐场首次/最近演唱等信息，只能依据本站目前收录的 24 场曲序计算。更早巡演的参考歌单不会被当成每场都确认的曲序。

各栏目更新日期也分别显示：演出日期不等于本站核对日期，媒体发布日期不等于本站收录日期。

## 资料来源与版权

- 现场曲序与巡演：参考公开曲序汇总、巡演公告及演出报道；具体来源和状态以对应页面标注为准。
- 作品与唱片：参考 REISSUE RECORDS、公开发行目录和 Apple Music 等页面；价格可能随时间和店铺变化。
- 官网资讯：REISSUE RECORDS。
- X 动态：相关公开账号页面。
- 媒体报道：保留原媒体标题、摘要、日期和原文链接。ナタリー栏目不转载原站图片。
- 图片与其他素材版权归各自权利人。本站不提供完整歌词、商业音源或票务服务。

如果发现日期、曲序、译名或来源有误，可以通过 [GitHub Issues](https://github.com/shiyi0616/yonezu-live-archive/issues) 提交更正线索。

## 本机数据与隐私

观演选择、场次收藏和小票设置保存在当前浏览器的 `localStorage`（`yz7.sel`、`yz7.fav`、`yz7.rc`）。本站没有账号登录、云同步或跨设备自动恢复。清理浏览器数据可能导致本机记录丢失；需要迁移时请先导出 JSON 备份。

## 项目文件

- `index.html`：全站入口、导航、搜索和弹层。
- `v7.js`、`v7-boot.js`：数据派生、搜索、路由和交互。
- `v7-pages-*.js`：各栏目页面。
- `v7.css`、`v8.css`、`v9.css`、`v10.css`：基础组件、设计系统、首页与 V10 工作台。
- `v10.js`：运行时实体关系索引、资料覆盖工作台与 CSV 导出。
- `data*.js`：现场、作品、资讯、X、场馆、唱片、媒体索引和更新数据。
- `scripts/`：数据校验、静态预渲染、内部资源检查和抓取脚本。
- `docs/`：当前架构、数据模型、测试、部署和产品路线。

## 校验与构建

```bash
node --check v7.js
node --check v9.js
node --check v10.js
node scripts/v10-smoke.mjs
node scripts/validate-data.mjs
node scripts/prerender.mjs
node scripts/prerender.mjs --check
node scripts/check-links.mjs
```

`index.html` 中 CSS / JS 资源版本目前为 `20261229v10`。修改静态资源后请同步递增版本号，并重新运行预渲染和检查。

GitHub Pages 工作流位于 `.github/workflows/pages.yml`。如果使用 `actions/deploy-pages`，请在仓库 Settings → Pages → Build and deployment 中将 Source 设为 **GitHub Actions**，不要同时依赖分支根目录发布。

## 文档

- `docs/architecture-v10.md`：V10 当前架构。
- `docs/architecture-v9.md`：V9 历史架构。
- `docs/v10-implementation.md`：V10 实现说明。
- `docs/data-schema.md`：数据结构。
- `docs/testing.md`：当前实际测试记录与限制。
- `docs/deployment.md`：本地运行和 GitHub Pages 部署。
- `docs/v9.3-remediation.md`：本轮整改说明。

代码许可见 `LICENSE`；数据和图片仍受各自权利人的版权与使用条件约束。


## V10 档案工作台与个人档案

- 搜索支持日文假名归一化与部分常见别名。
- 歌曲/作品/资讯/ナタリー报道可跨栏目收藏。
- 我的现场支持私密观演备注与自建歌单。
- JSON 备份升级为 V10，包含个人备注、收藏与歌单，继续兼容 V7/V8/V9 备份。
- 新增档案工作台，提供歌曲—现场、歌曲—作品、场馆—现场、巡演—现场关系索引。
- 可导出实体关系 CSV，查看来源可追溯性与自动识别的资料缺口候选项。
- 提供本机 localStorage 可写性检查；所有个人数据仍只保存在当前浏览器。
- 所有个人数据只保存在当前浏览器；请定期导出备份。

## 来源审计

站内外部来源索引见 [`docs/source-audit.md`](docs/source-audit.md)。运行 `node scripts/audit-sources.mjs --write` 更新；如需可选连通性探测，运行 `node scripts/audit-sources.mjs --check`。连通性结果可能受反爬与网络环境影响，需人工复核。

## 2026-12-29 资料更新

- 2026–2027 WORLD TOUR / GHOST：官方日程为 11 城 15 场，2026-12-26、12-27 台北两场已举行；其余日期以官方巡演页面为准。
- 台北报道入口收录主办方供图媒体报道；曲序仍按逐场来源核对，不把媒体汇总直接等同本站已验证曲序。
- 官方入口新增本人 TikTok、REISSUE RECORDS 工作人员 Instagram、官方商店及官网各主要栏目。
