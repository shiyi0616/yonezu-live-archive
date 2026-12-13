# 米津玄師 ライブ・レシート — 非公式 LIVE ARCHIVE

**线上地址：<https://shiyi0616.github.io/yonezu-live-archive/>**
**代码仓库：<https://github.com/shiyi0616/yonezu-live-archive>**（public，归属 shiyi0616）

一份「把米津玄師历年巡演、曲目、场次收进一册」的单页站点，核心功能是**小票生成器**：勾选你去过的公演 → 生成一张属于你的热敏小票 → 存图 / 发 X。

风格上刻意做成生成り纸 + 墨 + 朱印的印刷物，而不是普通网页：纸纹底、明朝体标题、点阵字、判子、竖排日文。纯静态、零依赖、离线可用。

## 怎么改、怎么上线

```powershell
cd anich\yonezu-receipt
# 改完文件后
git add -A; git commit -m "改点什么"
$env:HTTPS_PROXY='http://127.0.0.1:7897'; git push   # 推完 Pages 约 1 分钟自动重建
```

本地预览：双击 `start.cmd`（起 8181 端口）或直接开 `index.html`。
部署脚本：`.\deploy-github.ps1 -Repo <仓库地址>`（推代码 + 提示开 Pages）。

> 当前网络环境直连 github.com 会被重置，命令行操作需要代理；`gh` 已登录 shiyi0616，`git` 走同一凭据。
