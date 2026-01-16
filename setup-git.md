# 上傳到 GitHub 的步驟

## 前置需求
確保已安裝 Git。如果未安裝，請從 https://git-scm.com/download/win 下載安裝。

## 執行步驟

在專案根目錄執行以下命令：

### 1. 初始化 Git 倉庫（如果尚未初始化）
```bash
git init
```

### 2. 添加所有文件
```bash
git add .
```

### 3. 提交更改
```bash
git commit -m "Initial commit: RAG 智能助手前端"
```

### 4. 添加遠程倉庫
```bash
git remote add origin https://github.com/emily1977726/qa-frontend.git
```

### 5. 推送到 main 分支
```bash
git branch -M main
git push -u origin main
```

## 注意事項
- `.env.local` 文件已被 `.gitignore` 排除，不會被上傳（這是正確的）
- 如果遠程倉庫已存在且有內容，可能需要先執行 `git pull origin main --allow-unrelated-histories`
