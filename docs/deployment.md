# 构建、测试与部署

## 本地运行

```powershell
cd anich\yonezu-receipt
python -m http.server 8181
# 打开 http://127.0.0.1:8181/
```

也可直接打开 `index.html`。链接均为 hash 路由；静态预渲染详情页位于 `live/`、`songs/`、`news/`、`x/`、`record/`、`updates/`。

## 校验与构建

```powershell
node scripts/validate-data.mjs      # 数据一致性（含唱片目录）
node scripts/check-links.mjs        # 内部链接与本地资源引用
node scripts/prerender.mjs          # 生成/更新静态详情页与 sitemap.xml
node scripts/prerender.mjs --check  # CI 模式：只校验不写盘
```

`index.html` 中所有带版本的 CSS/JS 引用统一使用 `?v=<日期+字母>`；修改资源后同步递增（当前 `20261224a`）。

## 测试

见 `docs/testing.md`。仓库内测试脚本：

- `scripts/validate-data.mjs`
- `scripts/prerender.mjs --check`
- `scripts/check-links.mjs`
- 验收时使用临时 headless Chrome 同源 iframe 回归夹具（`_v8_sup.html`、`_v8_extra.html`、`_v8_resp2.html` 等，验收后已清理，不随站发布）。

## 部署

- 线上地址：https://shiyi0616.github.io/yonezu-live-archive/
- 方式：提交到 `master` 后由 GitHub Pages 构建；站点为纯静态，无需构建步骤。
- 发布前建议：数据校验、预渲染检查、本地路由检查全部通过。
- 检查工作流位于 `.github/workflows/pages.yml`：依次执行 JS/MJS 语法检查、`validate-data.mjs`、`check-links.mjs`、`prerender.mjs`、`prerender.mjs --check`，任一失败即中止，通过后才上传并部署 Pages；`fetch-news.yml` 为资讯抓取。
- 工作流已在仓库跟踪并启用：push `master` 会触发 `pages.yml`，检查全部通过后通过 `actions/deploy-pages` 发布。仓库 Pages 设置当前仍保留 legacy 分支构建（`master` 根目录），推送后仍会同时触发 legacy 构建；两种方式都要求本地提交前先运行上述校验命令。
- 发布后检查线上 `index.html` 的版本号与关键 JS/CSS 内容是否已更新。
