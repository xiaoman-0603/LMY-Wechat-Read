/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-06 | 大模型：DeepSeek-V4.1-Flash
 * 说明：段评接口路由
 */
const express = require('express');
const lmy_quote_controller = require('../controllers/lmy_quote_controller');

const lmy_router = express.Router();

// 按划线句 key 获取用户段评
lmy_router.get('/:lmy_key/comments', lmy_quote_controller.lmy_quote_comments);

module.exports = lmy_router;
