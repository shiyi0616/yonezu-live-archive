# 米津玄師 ライブ・レシート — 非公式 LIVE ARCHIVE

**线上地址：<https://shiyi0616.github.io/yonezu-live-archive/>**
**代码仓库：<https://github.com/shiyi0616/yonezu-live-archive>**（public，归属 shiyi0616）

一份「把米津玄師历年巡演、曲目、场次收进一册」的单页站点，核心功能是**小票生成器**：勾选你去过的公演 → 生成一张属于你的热敏小票 → 存图 / 发 X。

风格上刻意做成生成り纸 + 墨 + 朱印的印刷物，而不是普通网页：纸纹底、明朝体标题、点阵字、判子、竖排日文。纯静态、零依赖、离线可用。

## 四个视图

| 视图 | 内容 |
|---|---|
| 首页 | 总览数字（159 公演 / 19 巡演 / 112 曲 / 23 会場）、最近一场、演奏最多的一首、数据说明 |
| 演出 | 按年份 → 巡演分组；2026 TOUR / GHOST 可展开 12 场逐场曲序，老巡演点「セトリ」看基本曲序 |
| 歌曲 | 按专辑分组，含演奏次数条形图与最后被演奏的日期 |
| 小票 | 生成器本体 |

## 小票怎么玩

1. 左边勾选你去过的公演（可按演出名 / 场馆 / 都道府县搜索）；
2. 右侧实时生成小票：点阵 logo、`LIVE RECEIPT`、`NO.`（按所选场次 + 名字 hash，永远同一个号）、`SELECT YOUR LIVES`、`ONE-MAN / FES` 回数、`SONGS HEARD / UNIQUE SONGS / REGIONS`、勾「附上歌单」追加 `SETLIST`（前 2 场 × 前 10 曲）、`TOTAL = PRICELESS`、朱印、条码、`NAME`；
3. 「保存图片」导出 2 倍图；「分享到 X」复制图片并打开 X 发帖页（桌面端 Ctrl+V）。

选择存 `localStorage`，关掉再开还在。

## 怎么改、怎么上线

```powershell
cd anich\yonezu-receipt
# 改完文件后
git add -A; git commit -m "改点什么"
$env:HTTPS_PROXY='http://127.0.0.1:7897'; git push   # 推完 Pages 约 1 分钟自动重建
```

本地预览：双击 `start.cmd`（起 8181 端口），或直接开 `index.html`。
部署脚本：`.\deploy-github.ps1 -Repo <仓库地址>`。

> 当前网络直连 github.com 会被重置，命令行操作需要代理；`gh` 已登录 shiyi0616，`git` 走同一凭据。

## 数据

`data.js` → `window.YZ = { meta, ghost, tours, albums }`：

- `ghost`：2026 TOUR / GHOST 的 12 场**逐场**曲序（main + encore）；
- `tours`：18 个巡演，各带一条「基本セトリ」+ 公演数与参考公演；
- `albums`：9 张专辑、112 首曲目及演奏次数 / 最后演奏日；
- `meta`：总公演数 159、站点名、版权人（十一）、抓取日期。

来源：OTO SQUARE（makeitmetal.jp）公开的米津玄師セトリ汇总，抓取于 2026-12-13。

### 加一个新巡演

```js
{
  id: '2027-xxx',
  title: '米津玄師 2027 TOUR / XXX',
  dateFrom: '2027-01-10', dateTo: '2027-03-20',
  shows: 12, venues: 6,
  main: ['曲名1', '曲名2'],
  encore: ['ENCORE 曲名'],
  sample: { date: '2027-01-10', venue: '会場名', region: '東京都' }
}
```

### 加一场逐场数据

往 `ghost` 里塞 `{ date, time, venue, region, main: [...], encore: [...] }`，演出年表与小票都会自动带上。

## 目录

```
index.html   页面骨架 + 全部样式
app.js       路由、演出年表、歌曲表、canvas 小票渲染
data.js      数据（ghost / tours / albums / meta）
start.cmd    本地起站（8181）
deploy-github.ps1  GitHub Pages 一键部署
shots/       截图（含线上版本）
```

## 已知取舍

- 159 场里只有 2026 GHOST 的 12 场是逐场曲序，其余巡演用「基本セトリ」代指——公开资料里同一巡演绝大多数公演曲序相同；
- 小票的 SETLIST 只印前 2 场 × 10 首，为了一张图能发出去；
- 歌曲次数沿用 OTO SQUARE 的汇总口径（一场多次也只算一次）。

## 免责

非官方粉丝作品，与米津玄師本人、所属事务所、Sony Music 无关。数据为公开资料整理，可能有误；生成的图片请勿商用。
