/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
 */
const express = require('express');
const lmy_reading_controller = require('../controllers/lmy_reading_controller');
const lmy_auth = require('../middleware/lmy_auth_middleware');

const lmy_router = express.Router();

lmy_router.post('/record', lmy_auth, lmy_reading_controller.lmy_reading_record);

module.exports = lmy_router;
