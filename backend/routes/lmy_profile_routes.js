/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 */
const express = require('express');
const lmy_profile_controller = require('../controllers/lmy_profile_controller');
const lmy_auth = require('../middleware/lmy_auth_middleware');

const lmy_router = express.Router();

lmy_router.get('/', lmy_auth, lmy_profile_controller.lmy_profile);

module.exports = lmy_router;
