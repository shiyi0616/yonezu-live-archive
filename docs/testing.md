# 测试记录与验收（V8）

## 本地环境

- 静态服务：`python -m http.server 8791`（仓库根目录）
- 浏览器：Chromium headless（Chrome），同源 iframe 夹具做真实路由切换、点击、Canvas/文件对象拦截与视口检查。
- Node.js：语法检查 `node --check`。

## 实际运行命令与结果（2026-12-23）

```powershell
node --check <每个 *.js / scripts/*.mjs>       # 全部通过
node scripts/validate-data.mjs                 # 通过：161 场 / 19 巡演 / 24 逐曲 / 112 曲 / 13 馆 / 90 资讯 / 9 X / 6 更新 / 45 唱片
node scripts/prerender.mjs                     # 重新生成静态详情页与 sitemap
node scripts/prerender.mjs --check             # 246 个文件一致，通过
node scripts/check-links.mjs                   # 全部内部链接与本地资源目标通过
```

`.github/workflows/pages.yml` 在 push/PR 时运行语法检查、数据校验、链接检查、预渲染生成与 `prerender --check`；任一失败不上传/不部署 Pages。

## 真实浏览器交互回归（headless Chrome）

测试夹具不随站发布；下列项目均以 DOM 实际交互验证，不是静态存在性检查。

- **全站搜索**：顶栏打开搜索、输入 `2026` 出现结果；关键词高亮；分类筛选（`song` 分类只显示对应命中）；键盘方向键/Enter 路径（验证于 `_v8_e2e.html`）。
- **现场**：4 个标签（年鑑/地图/会場/巡演）；24 场年鑑渲染；选城市「大阪府」后仅剩 2 场（参考巡演仅在城市为全部时出现）；地图路线与 `g.hit` 城市点击打开弹窗；13 个场馆；19 张巡演卡；巡演详情 `ghost` 14 场、`world` 10 场，参考巡演可见。
- **场次/曲目/专辑/唱片目录**：`#/show/ghost-2026-11-06` 详情页渲染 24 曲；场馆/专辑/歌曲/唱片目录弹窗；歌曲列表 40 行、专辑筛选 15 行、歌曲弹窗打开；地图、对比表。
- **记录与资讯**：记录页资讯/X/媒体/视觉/链接标签；X 13 条卡（2026-12-23 增补 4 条）；分类筛选；资讯详情深链与正文；来源链接渲染。
- **巡演对比**：取消勾选 `ghost` 后提示「选两轮巡演」，重新勾选后对比表恢复。
- **小票工房**：4 个模板（热敏纸/票根/素纸/年度长票）切换（`aria-pressed` 状态正确）；整轮勾选 14 场；字段输入；`#rc-save` 实测 Canvas → Blob PNG；`#rep-save` 年报 PNG 导出（Blob 生成）；长图预览、复制/分享入口保留（系统剪贴板/系统分享面板受 headless 限制，未做原生确认）。
- **收藏**：独立演出详情页 `.showpage__box [data-fav]` 点击收藏（aria-pressed=true）→ 取消（false）。
- **备份/恢复**：导出 JSON 实际生成 `version:8`（sel/fav/rc）；`localClear()` 清空，再导入备份恢复；含旧 ID `g0/w0` 的备份自动迁移（如 `g0 → ghost-2026-12-17`），无效 ID 忽略。
- **我的现场记录**：进入页面，14 条已选；移除一条后 13 条。
- **更新日志**：`#/updates` 直达显示 7 条更新（含 2026-12-24 V9.1 合并条目）。
- **深链接/刷新**：直接新开 iframe 加载 `show/…`、`tour/ghost`、`venue/…`、`album/lost-corner`、`song/Lemon`、`disco/r04`、`my`、`updates`、`more/report`、`more/about`、`record/x` 均渲染且 `<title>` 正确。
- **响应式**：360 / 390 / 768 / 1024 / 1440 px × 12 个主要路由无横向溢出；390px 移动底栏 5 项显示；移动菜单可打开且 `aria-expanded` 更新；移动端视口 `scrollWidth <= innerWidth`。
- **触控目标**：390px 下首页/作品/小票/更多/年报等主要按钮、输入、标签已补 44px 最小高度；移动端小票列表复选框/收藏星标 44px 可点击区域。

## 已知限制 / 未验证项

- Lighthouse 分数、真实移动设备上的系统字体渲染未做量化评分。
- 原生系统分享、剪贴板写入、浏览器真实文件下载落盘未在 headless 中人工确认；已验证 Canvas 生成、Blob 与下载触发路径。
- 部分历史巡演无逐场官方曲序，页面标注「参考 / 推定」，不编造。
- 唱片目录个别数字单曲官方页无曲目/实体包装，如实留白或缺省。
- 自动化脚本中的部分历史测试夹具（`_v8_*.html`）为验收临时文件，验收完成已删除；如需复跑，可按 `docs/deployment.md` 启动本地服务并重建同源 iframe 测试。

## 复现

```powershell
cd anich\yonezu-receipt
node scripts/validate-data.mjs
node scripts/prerender.mjs --check
node scripts/check-links.mjs
python -m http.server 8791
```
