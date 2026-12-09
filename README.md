<!--
  姓名：刘美怡 | 学号：24002120211 |
  时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
-->
# 微信读书（模仿）—— 网页设计三级项目

- 学号：24002120211
- 姓名：刘美怡
- 发布仓库：<https://github.com/xiaoman-0603/LMY-Wechat-Read>

## 项目简介

本项目仿照「微信读书」的视觉风格与功能结构，使用原生 HTML / CSS / JavaScript 完成移动端前端，
Node.js + Express + MySQL 完成后端，属于课程作业性质的教学演示项目。
项目采用前后端分离结构，页面数据由后端接口以 JSON 返回，前端通过 `fetch` 异步渲染。

## 技术架构

| 层次 | 技术选型 | 说明 |
| --- | --- | --- |
| 前端 | HTML5 + CSS3 + 原生 JavaScript（ES6+） | 不使用任何框架、UI 库与 CDN，布局以 Flex/Grid 为主 |
| 动效 | CSS transition / animation + Canvas | 首页 Canvas 粒子背景、导航胶囊动画、按钮过渡等 |
| 后端 | Node.js + Express 5 | RESTful + MVC 结构，统一 `/api/` 前缀，端口固定 `8211` |
| 数据库 | MySQL（mysql2 连接池） | 书籍、用户、书架、动态、评论等数据表 |
| 鉴权 | JWT + bcryptjs | 登录后前端保存 token，管理接口校验登录态与管理员角色 |
| 大模型 | 硅基流动 `Qwen/Qwen2.5-7B-Instruct` | 后端代理调用并以 SSE 流式返回，API Key 仅保存在 `backend/.env` |

前后端统一响应格式：

```json
{ "code": 0, "msg": "提示信息", "data": {} }
```

`code = 0` 表示成功，非 0 表示失败。

## 功能与页面

前台共 10 个页面（后台管理页单独计算）：

| 页面 | 文件 | 主要功能 |
| --- | --- | --- |
| 项目导航（首页） | `frontend/index.html` | 全部页面入口，含 Canvas 背景动效 |
| 登录 | `frontend/login.html` | 手机号 + 密码登录、表单校验、登录态保持 |
| 书架 | `frontend/shelf.html` | 书架列表、搜索、分类筛选 |
| 阅读 / 发现（列表） | `frontend/discover.html` | 推荐列表、分类 tab、阅读数据卡片 |
| 书籍详情 | `frontend/book_detail.html` | URL 传参 `lmy_id` 加载详情、书评、热门划线 |
| 阅读页 | `frontend/reader.html` | 沉浸式正文分页、划线、段评、听书入口 |
| 书友 | `frontend/friends.html` | 书友动态列表、点赞 |
| 我的（个人中心） | `frontend/profile.html` | 用户信息、阅读时长、收藏与统计 |
| 设置 | `frontend/settings.html` | 阅读设置、账号与隐私设置、退出登录 |
| AI 问书 | `frontend/ai.html` | 基于当前书籍向大模型提问，流式输出、可暂停 |
| 后台管理 | `frontend/admin.html` | 仪表盘、书籍/用户/动态管理、搜索与分页 |

其中 `index.html` 为项目页面导航入口，微信读书业务首页可从导航进入 `discover.html`。

## 目录结构

```text
.
├── frontend/                 # 前端静态资源（原生 HTML / CSS / JS）
│   ├── css/                  # 样式文件（lmy_app.css、lmy_reader.css、lmy_ai.css 等）
│   ├── js/                   # 各页面脚本与公共请求封装
│   ├── fonts/                # 本地 iconfont 图标文件
│   ├── images/               # 本地图片素材
│   ├── index.html            # 项目首页（页面导航入口）
│   ├── login.html            # 登录页
│   ├── shelf.html            # 书架
│   ├── discover.html         # 阅读 / 发现（列表页）
│   ├── book_detail.html      # 书籍详情页
│   ├── reader.html           # 阅读页
│   ├── friends.html          # 书友
│   ├── profile.html          # 个人中心
│   ├── settings.html         # 设置
│   ├── ai.html               # AI 问书
│   └── admin.html            # 后台管理
├── backend/                  # 后端服务（Node.js + Express + MySQL）
│   ├── config/               # 数据库连接配置
│   ├── controllers/          # 控制器
│   ├── routes/               # 路由（统一 /api/ 前缀）
│   ├── middleware/           # 登录态与管理员鉴权中间件
│   ├── lmy_interface.md      # 接口文档（含请求参数与响应示例）
│   ├── lmy_database.md       # 数据库文档（建表 SQL 与测试数据）
│   ├── app.js                # 服务入口（端口 8211）
│   └── .env                  # 数据库与模型密钥（不纳入版本管理）
├── AGENTS.md                 # 项目开发规则
├── liumeiyi_prompt.md        # 提示词记录
└── README.md
```

## 本地运行

### 1. 环境要求

- Node.js 18 及以上
- MySQL 8 及以上

### 2. 初始化数据库

新建数据库后，按顺序执行 [backend/lmy_database.md](backend/lmy_database.md) 中的建表与测试数据 SQL，
即可重建全部数据表并写入测试数据。

### 3. 配置环境变量

在 `backend/` 下新建 `.env`（该文件已被 `.gitignore` 忽略）：

```text
DB_USER=数据库用户名
DB_PASSWORD=数据库密码
DB_HOST=127.0.0.1
DB_NAME=数据库名

JWT_SECRET=自定义令牌密钥
JWT_EXPIRES_IN=7d

SILICONFLOW_API_KEY=硅基流动 API Key
SILICONFLOW_MODEL=Qwen/Qwen2.5-7B-Instruct
```

### 4. 安装依赖并启动

```bash
cd backend
npm config set registry https://registry.npmmirror.com
npm i
npm start
```

启动后访问：

- 前端首页：<http://localhost:8211/index.html>
- 健康检查接口：<http://localhost:8211/api/health>
- 后台管理：<http://localhost:8211/admin.html>

## 接口与文档

- 接口文档：[backend/lmy_interface.md](backend/lmy_interface.md)
- 数据库文档：[backend/lmy_database.md](backend/lmy_database.md)
- 开发规范：[AGENTS.md](AGENTS.md)
- 提示词记录：[liumeiyi_prompt.md](liumeiyi_prompt.md)

## 说明

- 数据库凭据与大模型 API Key 均保存在 `backend/.env`，未提交到仓库。
- AI 问书由后端 `POST /api/ai/chat` 代理调用硅基流动模型，前端不接触密钥。
- 全部图片、图标、字体均为本地资源，未使用任何 CDN。
