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

`index.html` 中所有带版本的 CSS/JS 引用统一使用 `?v=<日期+字母>`；修改资源后同步递增（当前 `20261223a`）。

## 测试

见 `docs/testing.md`。仓库内测试脚本：

- `scripts/validate-data.mjs`
- `scripts/prerender.mjs --check`
- `scripts/check-links.mjs`
- 可选本地自动化脚本（不随站发布）：CDP 路由/交互测试与响应式宽度检查。

## 部署

- 线上地址：https://shiyi0616.github.io/yonezu-live-archive/
- 方式：提交到 `master` 后由 GitHub Pages 构建；站点为纯静态，无需构建步骤。
- 发布前建议：数据校验、预渲染检查、本地路由检查全部通过。
- CI 工作流位于 `.github/workflows/`（本地有 `pages.yml`、`fetch-news.yml`）；若推送凭据缺少 `workflow` scope，工作流文件不会入库，但站点仍可通过 Pages legacy 构建发布。
- 发布后检查线上 `index.html` 的版本号与关键 JS/CSS 内容是否已更新。
