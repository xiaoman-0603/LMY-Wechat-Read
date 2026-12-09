/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 */
const express = require('express');
const lmy_auth_controller = require('../controllers/lmy_auth_controller');
const lmy_auth = require('../middleware/lmy_auth_middleware');

const lmy_router = express.Router();

// 手机号 + 密码登录
lmy_router.post('/login', lmy_auth_controller.lmy_login);

// 获取当前登录用户（需携带 token）
lmy_router.get('/me', lmy_auth, lmy_auth_controller.lmy_me);

module.exports = lmy_router;
