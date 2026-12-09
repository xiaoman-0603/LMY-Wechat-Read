/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
 * 说明：AI 问书路由
 */
const express = require('express');
const lmy_ai_controller = require('../controllers/lmy_ai_controller');

const lmy_router = express.Router();

// 围绕书籍向大模型提问（流式返回）
lmy_router.post('/chat', lmy_ai_controller.lmy_chat);

module.exports = lmy_router;
