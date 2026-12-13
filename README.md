# 米津玄師 ライブ・レシート · LIVE ARCHIVE

一个米津玄師的非公式档案站 + 小票生成器：**年表 · 专辑 · 小票** 四个入口，
勾选你去过的公演，右边实时长出一张热敏纸小票，可以存图或发到 X。

- 线上：<https://shiyi0616.github.io/yonezu-live-archive/>
- 仓库：<https://github.com/shiyi0616/yonezu-live-archive>
- 纯静态、零依赖、离线可用（双击 `index.html` 即可）

---

## 页面结构

| 视图 | 内容 |
|---|---|
| 首页 `#home` | 点阵标题 + 手绘幽灵、纸张质感、159 场 / 19 巡 / 112 曲 / 23 会场的统计、2025 WORLD TOUR 七城时间带、专辑书架、大事记时间轴、朱印「米津 NOT FOR SALE」 |
| 年表 `#archive` | 按年份倒序：**2026 TOUR / GHOST 12 场逐场曲序**、**2025 WORLD TOUR / JUNK 10 场（上海・台北逐曲已确认，其余城市标注「推定」）**、18 次历巡的基本セットリスト，点「セトリ」展开 |
| 专辑 `#albums` | 9 张（含单曲合集与 VOCALOID 时期）：封面、发行日、一句话背景、代表曲；下方按专辑分组的现场演奏次数条形图 |
| 官方视觉 | 6 张官方海报 / 封面 / 节目图，做成纸张压印的图墙 |
| 资讯 · 影像 | 抓自官方站 REISSUE RECORDS 的 10 条近况（含官方配图，点开可跳原文）、3 支官方 YouTube MV 的封面 |
| 小票 `#receipt` | 勾选 2022 场公演 → 生成小票：点阵「米津玄師」标题、NO. 编号、逐场明细、ONE-MAN / FES、SONGS HEARD / UNIQUE / REGIONS、歌单可切「完整 / 节选」（完整会把每场全部曲目都印上，纸会自动变长）、TOTAL = PRICELESS、朱印与条码；可存 PNG 或分享到 X |

选择会存 `localStorage`，下次打开还在。

## 数据从哪来

- 公演与曲序：OTO SQUARE（makeitmetal.jp）「米津玄師のライブ・セトリ一覧」，抓取日 2026-12-13
- 2025 世界巡演 10 场：USEN encore 报道；上海两场逐曲见腾讯新闻 2025-03-12 报道；台北见 setlist.fm / ELLE
- 专辑封面与曲目：iTunes Search API（`artworkUrl100` 换 `700x700bb` 下载，仅作品介绍用途）
- 官方资讯与 MV：`data.js` 里的 `window.YZ_NEWS` / `YZ_MV`，配图在 `img/news/`（© REISSUE RECORDS / 各版权人，仅非商业展示）
- 更新数据只需改 `data.js`（`ghost` / `world` / `tours` / `albums` / `timeline` / `meta`），刷新即生效

## 访问统计

用 [counter.dev](https://counter.dev)：

1. 用 GitHub 登录 counter.dev，Add website 填 `shiyi0616.github.io/yonezu-live-archive`；
2. 复制给出的站点 UUID，填进 `stats.js` 里的 `SITE_ID`；
3. 提交推送即可。

没填 ID 时 `stats.js` 什么都不做，站点不加载任何第三方脚本；填了以后数据只在你自己的 counter.dev 后台可见，页面上不显示任何数字。

## 本地跑

```powershell
cd anich\yonezu-receipt
.\start.cmd            # 起 8080 静态服务并打开浏览器
# 或者直接双击 index.html
```

## 改样式

- 配色/字体/纸纹：`style.css` 顶部 `:root`（`--paper` 生成り纸、`--ink` 墨、`--shu` 朱）
- 小票排版：`app.js` 的 `paint()`，单位是逻辑 px（画布按 2× 输出，`W = 252` 越小字越大）
- 点阵字：`dotText()` 用 3×3 圆点 pattern 填字形，模拟热敏打印
- 时间轴文案：`data.js` 的 `timeline`

## 已知取舍

- 2025 世界巡演除上海・台北外的城市，轮换位（第 4 / 10 / 15 首）未逐一确认，界面标「推定」
- 历巡只有「基本セットリスト」（同一巡演内多数公演共用），不逐场区分
- 封面版权归原权利人，仅作作品介绍；如需商用请自行替换
- 非官方粉丝作品，与米津玄師本人、所属事务所、Sony Music 均无关

## 许可

站点的页面设计、代码与内容编排：© 2026 十一，保留一切权利。
