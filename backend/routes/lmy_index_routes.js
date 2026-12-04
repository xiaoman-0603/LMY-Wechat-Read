/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 */
const express = require('express');
const lmy_health_controller = require('../controllers/lmy_health_controller');

const lmy_router = express.Router();

// 服务健康检查
lmy_router.get('/health', lmy_health_controller.lmy_health);

module.exports = lmy_router;
