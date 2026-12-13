# 把站点推到你的 GitHub（GitHub Pages）
# 用法：
#   1) 先在 GitHub 网页上新建一个空仓库（不要勾 README），名称随意，例如 live-receipt
#   2) 在本目录右键 → 在终端中打开 → 执行：
#        powershell -ExecutionPolicy Bypass -File .\deploy-github.ps1 -Repo https://github.com/你的用户名/live-receipt.git
#   3) 首次会要求登录（浏览器弹窗 / PAT），推完去仓库 Settings → Pages → Branch 选 main / root 保存
#   4) 一两分钟后访问 https://你的用户名.github.io/live-receipt/

param(
  [Parameter(Mandatory = $true)][string]$Repo,
  [string]$Branch = "main",
  [string]$Message = "deploy: update site"
)

$ErrorActionPreference = "Stop"
Set-Location -LiteralPath $PSScriptRoot

if (-not (Test-Path .git)) {
  Write-Host "没有 git 仓库，先初始化…" -ForegroundColor Yellow
  git init -q
  git config user.name "十一"
  git config user.email "shiyi@users.noreply.local"
}

git add -A
$changes = git status --porcelain
if ($changes) {
  git commit -q -m $Message
  Write-Host "已提交：$Message" -ForegroundColor Green
} else {
  Write-Host "没有改动，跳过提交。" -ForegroundColor DarkGray
}

$remotes = git remote
if ($remotes -notcontains "origin") {
  git remote add origin $Repo
} else {
  git remote set-url origin $Repo
}

git branch -M $Branch
git push -u origin $Branch

Write-Host ""
Write-Host "推送完成。下一步：" -ForegroundColor Green
Write-Host "  仓库 → Settings → Pages → Source: Deploy from a branch → $Branch / (root) → Save"
Write-Host "  访问 https://<你的用户名>.github.io/<仓库名>/"
