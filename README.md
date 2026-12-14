# ライブ・レシート — 米津玄師 现场档案

一个非官方、面向中文粉丝的米津玄師现场档案：**小票生成器 + 巡演年表 + 逐场曲序 + 曲库 + 巡演对比 + 年度报告 + 资讯与视觉档案**。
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

## 页面结构

| 路由 | 内容 |
|---|---|
| `#/` | 杂志式首页：当期重点、最新资讯、最近收录的现场、曲库 top5、作品、工具 |
| `#/live` | 现场 hub：小票 / 年表 / 巡演 / 曲库 / 对比 / 年报 六个入口 |
| `#/receipt` | 我的小票：六维筛选、批量选择、收藏、三种模板、留言、导出与分享 |
| `#/archive` | 年表：按年份倒序，年份注记 + 每场曲序状态（已确认 / 推定） |
| `#/tour` | 巡演与地图：世界盘 + 东亚三城 + 国内十二县，可点城市联动场次 |
| `#/songs` | 曲库：现场必听榜 + 全曲表（次数 / 首演 / 最近 / 巡演 / MV） |
| `#/compare` | 巡演对比：两轮并排，固定曲 / 轮换曲 / 共同曲 |
| `#/report` | 年度观演报告：可存长图；本机备份导出 / 清空 |
| `#/works` | 作品：专辑、单曲与未收录曲、影像、提供曲 |
| `#/album/:key` | 专辑详情：故事、曲目、场次统计、相关 MV 与资讯 |
| `#/song/:id` | 歌曲详情：所属专辑、次数、首演 / 最近、逐场记录 |
| `#/news` | 资讯：分类与标签筛选、列表版式 |
| `#/news/:id` | 资讯详情：原文要点、相关场次 / 专辑 / 曲目、来源与校对日期 |
| `#/visual` | 视觉：封面墙 + 标识与角色图鉴（含官方名、俗称、来源与版权备注） |
| `#/person` | 人物：ハチ → GHOST 的时间线 |
| `#/links` `#/extra` `#/about` | 资源入口、冷知识与术语、关于 |

## 数据

所有内容都是静态数据文件，改完刷新即可：

- `data.js`：场次（`YZ.ghost` / `YZ.world`）、巡演（`YZ.tours`）、专辑与曲目（`YZ.albums`）、时间线（`YZ.timeline`）、元信息（`YZ.meta`）。
- `data-add.js`：冷知识、术语表、城市、媒体出镜、入坑推荐。
- `data-venues.js`：场馆坐标 / 容量 / 交通 / 官网（`YZ_VEN`）+ 官方资源链接（`YZ_LINKS`）。
- `data-news.js`：官方资讯（`YZ_NEWS`）与分类（`YZ_NEWS_CATS`）。
- `data-creatives.js`：标识与角色图鉴（`YZ_CREATIVES`）。
- `data-yonezeu.js`：首页当期重点与曲库统计用到的歌曲元信息。

每条场次都有稳定 `id`；曲序状态分「已确认（逐场）/ 推定（参考基本セットリスト）」，界面与代码里都不混用。

## 资讯抓取（待审，不自动上线）

```powershell
node scripts/fetch-news.mjs   # 需要能访问 reissuerecords.net
```

产出 `news-inbox.json`（只含数据里还没有的条目，`status: "pending"`）。
`.github/workflows/fetch-news.yml` 每周一自动跑一次并开 PR；审核后手工补进 `data-news.js` 再合并。

## 目录

```
index.html  style.css  theme.css        页面骨架、基础样式、视觉系统
app.js                                  路由与各视图渲染
receipt-core.js                         小票绘制（热敏纸 / 票根 / 素纸）
art.js                                  手绘线条元素（幽灵 / 鱼 / 月亮 / 网点 / 猫爪）
data*.js                                全部数据
img/                                    封面、资讯配图、站点图标
scripts/                                抓取脚本
docs/architecture-v6.md                 七区 IA、路由表、数据结构与视觉规范
CHANGELOG.md                            更新日志
```

## 版权与边界

非官方粉丝作品，与米津玄師本人、所属事务所、Sony Music 及 REISSUE RECORDS、官方商店均无隶属关系。
封面、Logo、角色形象、资讯配图的版权归原权利人所有，这里只作非商业展示。
不转载完整歌词；不卖票，也不提供任何代抢或违规票务服务。

发现曲序、日期、场馆或链接有误，欢迎开 Issue：https://github.com/shiyi0616/yonezu-live-archive/issues

## 免责

数据来自公开资料（OTO SQUARE、官方公告与公演报道、Apple Music、REISSUE RECORDS），可能有误；「推定」条目不等于官方确认。生成的图片可自由保存，请勿商用。
