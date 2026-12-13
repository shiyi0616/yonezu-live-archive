# 米津玄師 ライブ・レシート · LIVE RECEIPT

把米津玄師历年巡演、公演与曲目收进一册的独立小站，核心是**小票生成器**：勾选你去过的公演 → 生成一张属于你的热敏小票 → 存图 / 发 X。

纯静态站：三份文件（`index.html` / `app.js` / `data.js`）+ 几张站点图标，零依赖、可离线、放哪都能跑。

![首页](shots/home.png)

## 谁的站

- **站点（设计、代码、内容编排）**：© 2026 十一，保留一切权利，见 [LICENSE](LICENSE)。
- **数据**：整理自 OTO SQUARE（makeitmetal.jp）公开的米津玄師セトリ汇总。
- **米津玄師 / KENSHI YONEZU**：名称、作品与形象的权利归本人、所属事务所及 Sony Music 所有；本站为非官方粉丝作品，两者无关联，站内不含任何音源或影像。

想让站点显示成别的署名：改 `data.js` 里的 `meta.owner`（和 `meta.ownerUrl`，可选），页脚会自动跟着变；同时改一下 `index.html` 的 `<meta name="author">` 与 `LICENSE` 里的版权人。

## 本地打开

**双击 `start.cmd`**：会在 8181 端口起一个本地服务并打开浏览器（`http://127.0.0.1:8181/`）。桌面上已经放了一个「LIVE RECEIPT」快捷方式指向它。

也可以直接双击 `index.html`（file:// 协议能跑，只是分享链接、`404.html` 这些用不上）。

想换端口：编辑 `start.cmd` 里的 `PORT`。

## 部署成一个真正的网站

这个目录已经是一个 git 仓库（初始提交就是你的）。三选一：

### GitHub Pages（免费、最省事）

1. 在 GitHub 网页新建空仓库（别勾 README），例如 `live-receipt`；
2. 在仓库目录打开终端执行：

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\deploy-github.ps1 -Repo https://github.com/<你的用户名>/live-receipt.git
   ```

3. 仓库 → Settings → Pages → Source 选 `Deploy from a branch` → `main` / `(root)` → Save；
4. 1–2 分钟后访问 `https://<你的用户名>.github.io/live-receipt/`。

想绑自己的域名：在仓库根目录加一个 `CNAME` 文件写域名，再把 DNS 的 CNAME 指到 `<用户名>.github.io`。

### Vercel / Netlify / Cloudflare Pages

都是纯静态：把仓库连上去，构建命令留空、输出目录填 `/`（根目录）即可。没有构建步骤，改完推上去就生效。

### 自己的服务器（Nginx）

```nginx
server {
  listen 80;
  server_name live-receipt.example.com;
  root /var/www/live-receipt;
  index index.html;
  error_page 404 /404.html;
}
```

`scp` 上去或 `git pull` 都行——整站没有后端。

## 站点结构

| 视图 | 内容 |
|---|---|
| 首页 | 159 公演 / 19 巡演 / 112 曲 / 23 会場 总览、最近一场、演奏最多的一首 |
| 演出 | 按年份 → 巡演分组；2026 GHOST 可展开 12 场逐场曲序，其余巡演看「基本セトリ」 |
| 歌曲 | 按专辑分组的曲目表，含演奏次数条形图与最后演奏日 |
| 小票 | 生成器本体：点阵 logo、NO. 编号、SELECT YOUR LIVES、SONGS HEARD / UNIQUE / REGIONS、SETLIST、TOTAL = PRICELESS、朱印、条码 |

![演出年表](shots/shows.png)
![小票](shots/receipt.png)

## 数据怎么加

`data.js` 里是 `window.YZ = { meta, ghost, tours, albums }`：

- `ghost`：2026 TOUR / GHOST 的 12 场逐场曲序（`main` + `encore`）；
- `tours`：18 条巡演，各带一条「基本セトリ」、公演数、参考公演；
- `albums`：9 张专辑 / 112 首曲目 + 演奏次数与最后演奏日；
- `meta`：站点名、署名、总公演数、抓取日期。

**加一场逐场数据** → 往 `ghost` 里塞：

```js
{ "d": "2027-01-10", "w": "日", "time": "18:00", "v": "会場名", "r": "東京都",
  "tour": "米津玄師 2027 TOUR / XXX", "s": ["曲1", "曲2"], "e": ["ENCORE 曲"] }
```

**加一条巡演** → 往 `tours` 里塞 `{ id, title, dateFrom, dateTo, shows, venues, main, encore, sample }`。

改完刷新即可，没有构建步骤。

## 目录

```
index.html   页面骨架 + 全部样式（纸纹、排版、四视图）
app.js       路由、演出年表、歌曲表、canvas 小票渲染、页脚署名
data.js      数据
favicon.svg  朱印图标    og.png  社交分享图
404.html     兜底页      robots.txt
start.cmd    本地起站      deploy-github.ps1  推 GitHub Pages
LICENSE      站点版权说明
```
