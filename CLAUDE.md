# 项目说明

个人作品集网站，React + Express 全栈项目。

## 项目结构

```
├── src/           # 前端源码 (React + Tailwind)
│   ├── pages/     # 页面组件
│   ├── hooks/     # 自定义 hooks
│   └── types/     # TypeScript 类型
├── server/        # 后端 API (Express)
│   └── routes/    # API 路由
├── data/          # JSON 数据文件
├── uploads/       # 上传的图片
├── scripts/       # 工具脚本
│   ├── deploy.sh       # 服务器部署脚本
│   └── compress-images.js  # 图片压缩脚本
└── dist/          # 构建产物
```

## 常用命令

```bash
# 开发
npm run dev          # 前端开发服务器 (端口 3000)
npm run server       # 启动后端 API
npm run dev:full     # 同时启动前后端

# 构建
npm run build        # 构建前端

# 图片压缩 (确保每张 < 500KB)
node scripts/compress-images.js
```

## 部署流程

### 本地推送
```bash
git add .
git commit -m "描述"
git push
```

### 服务器更新
```bash
cd /www/wwwroot/personal
bash scripts/deploy.sh
```

脚本自动执行：`git pull` → `npm install` → `npm run build` → `pm2 restart`

## Git 仓库

- GitHub: https://github.com/dream136/personal
- 用户名: dream136
- 使用 SSH 方式推送

## 服务器信息

- 路径: `/www/wwwroot/personal`
- 用户: root
- 进程管理: pm2

## 注意事项

- `.env` 文件不上传，只有 `.env.example`
- `uploads/` 目录的图片压缩后再提交
- 图片压缩限制: 最大 500KB，分辨率 800x800