# 上傳到 GitHub 的 PowerShell 腳本
# 倉庫: emily1977726/qa-frontend

Write-Host "開始上傳到 GitHub..." -ForegroundColor Green

# 檢查 Git 是否安裝
try {
    $gitVersion = git --version
    Write-Host "Git 版本: $gitVersion" -ForegroundColor Cyan
} catch {
    Write-Host "錯誤: 未找到 Git，請先安裝 Git" -ForegroundColor Red
    Write-Host "下載地址: https://git-scm.com/download/win" -ForegroundColor Yellow
    exit 1
}

# 檢查是否已初始化 Git 倉庫
if (-not (Test-Path .git)) {
    Write-Host "初始化 Git 倉庫..." -ForegroundColor Yellow
    git init
}

# 添加所有文件
Write-Host "添加文件到暫存區..." -ForegroundColor Yellow
git add .

# 檢查是否有更改
$status = git status --porcelain
if ([string]::IsNullOrWhiteSpace($status)) {
    Write-Host "沒有需要提交的更改" -ForegroundColor Yellow
} else {
    Write-Host "提交更改..." -ForegroundColor Yellow
    git commit -m "Initial commit: RAG 智能助手前端"
}

# 設置遠程倉庫
Write-Host "設置遠程倉庫..." -ForegroundColor Yellow
$remoteExists = git remote get-url origin 2>$null
if ($LASTEXITCODE -ne 0) {
    git remote add origin https://github.com/emily1977726/qa-frontend.git
    Write-Host "已添加遠程倉庫: https://github.com/emily1977726/qa-frontend.git" -ForegroundColor Green
} else {
    Write-Host "遠程倉庫已存在: $remoteExists" -ForegroundColor Cyan
    git remote set-url origin https://github.com/emily1977726/qa-frontend.git
    Write-Host "已更新遠程倉庫地址" -ForegroundColor Green
}

# 設置 main 分支
Write-Host "設置 main 分支..." -ForegroundColor Yellow
git branch -M main

# 推送到 GitHub
Write-Host "推送到 GitHub..." -ForegroundColor Yellow
Write-Host "注意: 如果這是第一次推送，可能需要輸入 GitHub 認證資訊" -ForegroundColor Yellow
git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n成功上傳到 GitHub!" -ForegroundColor Green
    Write-Host "倉庫地址: https://github.com/emily1977726/qa-frontend" -ForegroundColor Cyan
} else {
    Write-Host "`n推送失敗，請檢查錯誤訊息" -ForegroundColor Red
    Write-Host "可能需要:" -ForegroundColor Yellow
    Write-Host "1. 確認 GitHub 認證（使用 Personal Access Token 或 SSH）" -ForegroundColor Yellow
    Write-Host "2. 確認遠程倉庫是否存在" -ForegroundColor Yellow
    Write-Host "3. 如果倉庫已有內容，可能需要先執行: git pull origin main --allow-unrelated-histories" -ForegroundColor Yellow
}
