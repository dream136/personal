#!/bin/bash
# 服务器端自动部署脚本
# 用法: ./deploy.sh 或 bash deploy.sh

set -e

# 项目目录 - 修改为你的服务器实际路径
PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"

echo "=== 开始部署 ==="
echo "时间: $(date)"

cd "$PROJECT_DIR"

# 拉取最新代码
echo ">>> 拉取最新代码..."
git pull origin master

# 安装依赖
echo ">>> 安装依赖..."
npm install

# 构建前端
echo ">>> 构建前端..."
npm run build

# 重启服务
echo ">>> 重启服务..."
if command -v pm2 &> /dev/null; then
    pm2 restart all
    echo ">>> pm2 服务已重启"
else
    echo ">>> 请手动重启服务，或安装 pm2: npm install -g pm2"
fi

echo "=== 部署完成 ==="