@echo off
chcp 65001 >nul
echo 開始上傳到 GitHub...
echo.

REM 檢查是否已初始化 Git 倉庫
if not exist .git (
    echo 初始化 Git 倉庫...
    git init
)

REM 添加所有文件
echo 添加文件到暫存區...
git add .

REM 提交更改
echo 提交更改...
git commit -m "Initial commit: RAG 智能助手前端"

REM 設置遠程倉庫
echo 設置遠程倉庫...
git remote remove origin 2>nul
git remote add origin https://github.com/emily1977726/qa-frontend.git

REM 設置 main 分支
echo 設置 main 分支...
git branch -M main

REM 推送到 GitHub
echo 推送到 GitHub...
echo 注意: 如果這是第一次推送，可能需要輸入 GitHub 認證資訊
git push -u origin main

if %ERRORLEVEL% EQU 0 (
    echo.
    echo 成功上傳到 GitHub!
    echo 倉庫地址: https://github.com/emily1977726/qa-frontend
) else (
    echo.
    echo 推送失敗，請檢查錯誤訊息
    echo 可能需要:
    echo 1. 確認 GitHub 認證（使用 Personal Access Token 或 SSH）
    echo 2. 確認遠程倉庫是否存在
    echo 3. 如果倉庫已有內容，可能需要先執行: git pull origin main --allow-unrelated-histories
)

pause
