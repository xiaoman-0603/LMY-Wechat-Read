/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 */
const express = require('express');
const lmy_health_controller = require('../controllers/lmy_health_controller');
const lmy_auth_routes = require('./lmy_auth_routes');
const lmy_book_routes = require('./lmy_book_routes');
const lmy_shelf_routes = require('./lmy_shelf_routes');
const lmy_profile_routes = require('./lmy_profile_routes');
const lmy_post_routes = require('./lmy_post_routes');
const lmy_quote_routes = require('./lmy_quote_routes');
const lmy_reading_routes = require('./lmy_reading_routes');
const lmy_admin_routes = require('./lmy_admin_routes');
const lmy_ai_routes = require('./lmy_ai_routes');

const lmy_router = express.Router();

// 服务健康检查
lmy_router.get('/health', lmy_health_controller.lmy_health);

// 登录相关接口
lmy_router.use('/auth', lmy_auth_routes);

// 书籍（公开）
lmy_router.use('/books', lmy_book_routes);

// 书架（需登录）
lmy_router.use('/shelf', lmy_shelf_routes);

// 个人中心（需登录）
lmy_router.use('/profile', lmy_profile_routes);

// 书友动态（公开）
lmy_router.use('/posts', lmy_post_routes);

// 段评（公开）
lmy_router.use('/quotes', lmy_quote_routes);

// 阅读时长（需登录）
lmy_router.use('/reading', lmy_reading_routes);

// 后台管理（需登录且为管理员）
lmy_router.use('/admin', lmy_admin_routes);

// AI 问书（服务端代理调用硅基流动大模型）
lmy_router.use('/ai', lmy_ai_routes);

module.exports = lmy_router;
