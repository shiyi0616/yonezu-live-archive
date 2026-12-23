# 测试记录与验收（V8）

## 本地环境

- 静态服务：`python -m http.server 8791`（仓库根目录）
- 浏览器：Chromium headless（Chrome），通过本地 CDP 脚本做路由、交互和视口检查。
- Node.js：语法检查 `node --check`。

## 已执行

1. **JavaScript 语法检查**：所有 `*.js` 与 `scripts/*.mjs` 通过 `node --check`。
2. **数据校验**：`node scripts/validate-data.mjs` 通过；输出 161 场公演、19 巡演/活动、24 场逐场曲序（GHOST 14 + WORLD 10）、112 曲、13 场馆、90 资讯、9 条 X、6 条更新、45 条完整唱片目录。
3. **静态预渲染**：`node scripts/prerender.mjs --check` 通过（240 个文件）。
4. **内部链接与本地资源**：`node scripts/check-links.mjs` 通过（检查 747 个目标）。
4. **路由回归**：12 条路由（首页、作品、现场、曲库、记录、小票、更新日志、更多、更多/年报、更多/关于、`show/ghost-2026-11-06`、资讯详情）全部无 `data-err`，标题正确。
5. **响应式无横向溢出**：360 / 390 / 768 / 1024 / 1440 px 下 9 个主要路由检查通过（忽略装饰性 marquee）。
6. **触控目标与无障碍**：390px 下 5 个主要路由的按钮/输入/标签触控目标全部 ≥44px（`_v8_probe3.html` 检查为空列表）；弹窗焦点圈定/还原、键盘 Esc/方向键、跳转链接、表单关联标签已通过 `_v8_e2e.html` 回归。
7. **关键交互**：
   - 首页 hero 搜索输入 `Lemon` 回车 → 搜索层打开并显示命中结果。
   - 作品页完整唱片目录：年份 `2024` 过滤得到 4 条；叠加搜索 `LOST` 得到 1 条；点击卡片打开详情弹层（LOST CORNER，10 张图片）。
   - `#/show/ghost-2026-11-06` 详情页渲染 h1、曲序、复制链接、收藏、场馆与对比入口。
   - 现场页筛选 select 存在（year/tour/city/status/song）。
   - 小票工房：勾选场次、切换年度长票模板、签名输入后 canvas 生成（600×740，PNG data URL 约 107KB）。
8. **截图**：V8 首页（desktop/mobile）、V8 小票、完整唱片目录（desktop/mobile）、唱片详情弹层、年报等保存于 `shots/`（不入库）。
9. **小票四种模板绘制**：receipt 504×720、stub 600×562、plain 600×514、annual 600×698（2× 输出）。

## 未完成 / 已知限制

- Lighthouse / 真实 LCP、CLS、INP 数值未在本机跑分，未声称达到具体分数。
- 部分历史巡演没有逐场官方曲序，页面明确标注「推定 / 参考歌单」，不编造数据。
- 唱片目录部分数字单曲官方页无曲目列表与实体包装，页面如实显示封面/发行信息/价格；缺口以官方页面实际内容为准。
- `.github/workflows/pages.yml` 已入库并启用：2026-12-23 推送 `d7af8b3` 后 Actions run #1 成功（语法检查、数据校验、内部链接检查、预渲染与一致性检查全部通过）。
- 本地临时探针脚本 `_v8_e2e.html`、`_v8_resp.html`、`_v8_probe*.html` 仅用于验收，不随项目发布（验收后清理）。
- 自动化脚本验证了真实 DOM 交互与路由切换；浏览器原生下载/系统分享仍需人工确认。
- 小票导出下载、分享、剪贴板在 headless 环境仅验证到 canvas 生成与按钮路径，浏览器真实下载/系统分享需在桌面浏览器手动确认。

## 复现

```powershell
cd anich\yonezu-receipt
node scripts/validate-data.mjs
node scripts/prerender.mjs --check
node scripts/check-links.mjs
python -m http.server 8791
```
