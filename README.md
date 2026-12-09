<!--
  姓名：刘美怡 | 学号：24002120211 |
  时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
-->
# 微信读书（模仿）—— 网页设计三级项目

- 学号：24002120211
- 姓名：刘美怡

## 项目简介

本项目仿照「微信读书」的视觉风格与功能结构，使用原生 HTML / CSS / JavaScript 完成前端，
Node.js + Express + MySQL 完成后端，属于课程作业性质的教学演示项目。

## 目录结构

```text
.
├── frontend/            # 前端静态资源（原生 HTML / CSS / JS）
│   ├── css/             # 样式文件
│   ├── js/              # 脚本文件
│   ├── fonts/           # iconfont 图标文件
│   ├── images/          # 图片资源
│   └── index.html       # 项目首页（页面导航入口）
├── backend/             # 后端服务（Node.js + Express）
│   ├── config/          # 数据库连接配置
│   ├── controllers/     # 控制器
│   ├── routes/          # 路由（统一 /api/ 前缀）
│   ├── app.js           # 服务入口（端口 8211）
│   └── .env             # 数据库凭据（不纳入版本管理）
├── AGENTS.md            # 项目开发规则
└── readme.md
```

## 本地运行

```bash
# 后端依赖安装
cd backend
npm i

# 启动服务（默认端口 8211）
npm start
```

启动后访问：

- 前端首页：<http://localhost:8211/index.html>
- 健康检查接口：<http://localhost:8211/api/health>

## 说明

- 数据库凭据保存在 `backend/.env`，未提交到仓库。
- 开发规范详见 [AGENTS.md](AGENTS.md)。
