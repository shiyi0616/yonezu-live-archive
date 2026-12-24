# 构建、测试与部署

## 本地运行

```bash
python -m http.server 8181
# 打开 http://127.0.0.1:8181/
```

也可双击 `start.cmd`。推荐使用本地 HTTP 服务，不建议直接使用 `file://`。

## 校验与构建

```bash
node scripts/validate-data.mjs
node scripts/v10-smoke.mjs
node scripts/audit-sources.mjs
node scripts/check-links.mjs
node scripts/prerender.mjs
node scripts/prerender.mjs --check
```

修改 JS / CSS 后，递增 `index.html` 中 CSS / JS 引用的资源版本号（当前 `20261224v10`），再重新运行预渲染与检查。

## GitHub Pages

- 线上地址：https://shiyi0616.github.io/yonezu-live-archive/
- 仓库：https://github.com/shiyi0616/yonezu-live-archive
- 发布工作流：`.github/workflows/pages.yml`
- 当前工作流使用 `actions/deploy-pages`。请在 GitHub 仓库 Settings → Pages → Build and deployment → Source 中选择 **GitHub Actions**。
- 不要同时依赖 `master` 根目录的 legacy branch build；同一仓库只保留一条明确的发布路径。
- 推送前运行上方四项检查；GitHub Actions 会再次运行校验，全部通过后才发布。

## 发布后检查

1. 打开线上首页，确认页面标题、导航和首页最近动态正常。
2. 使用全站搜索测试歌曲、ナタリー报道标题和更新日志。
3. 打开现场、作品、曲库、记录、我的现场和小票工房。
4. 检查移动端导航、横向溢出和主要交互。
5. 检查浏览器控制台是否有脚本错误。
6. 确认线上资源 URL 带有最新版本号 `20261224v10`。

详细测试记录见 `docs/testing.md`。
