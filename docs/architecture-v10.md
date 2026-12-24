# LIVE RECEIPT V10｜架构说明

## 运行结构

项目继续采用原生 HTML/CSS/JavaScript 静态架构，GitHub Pages 可直接部署，不需要构建服务器或运行时 API。V10 保留旧版 hash 路由和数据文件以确保既有深链接、预渲染页面与本机备份兼容。

## 模块

- `data*.js`：原始公开资料与媒体索引。
- `v7.js`：兼容层、数据派生、旧 ID 映射、个人状态与搜索索引。
- `v7-pages-*.js`：既有栏目与详情页。
- `v7-boot.js`：路由、页面渲染、委托交互与无障碍焦点管理。
- `v9.js`：首页视觉与内容编排。
- `v10.js`：关系索引、来源可追溯性统计、档案工作台和 CSV 导出。
- `v10.css`：工作台专属样式。

## 新路由

`#/studio` 展示数据规模、实体关系、逐场记录年份分布、来源索引、资料缺口和本机存储状态。

## 关系模型

| 起点 | 关系 | 终点 | 依据 |
|---|---|---|---|
| 歌曲 | appears_in | 逐场演出 | 场次 `s/e` 曲序 |
| 歌曲 | track_of | 专辑 | 专辑 `songs[].n` |
| 场馆 | hosts | 逐场演出 | 场次 `v` 精确名称 |
| 巡演 | contains | 逐场演出 | 场次 `tour` 精确名称 |
| 公开资讯/媒体 | cites | URL | 数据记录中明确的来源字段 |

以上是运行时派生索引，不会覆盖或改写原始数据。

## 个人数据与备份

个人数据继续只保存在 localStorage。导出版本为 10，保留 V7、V8、V9 备份导入兼容；导入采用合并方式。本站没有账号、后端或云同步。

## 测试

```bash
node scripts/v10-smoke.mjs
node scripts/validate-data.mjs
node scripts/audit-sources.mjs
node scripts/prerender.mjs --write
node scripts/prerender.mjs --check
node scripts/check-links.mjs
```

真实浏览器视觉、键盘、触控和性能回归仍需在目标浏览器完成，自动化脚本不能代替这些验收。
