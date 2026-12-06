/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 */
const express = require('express');
const lmy_post_controller = require('../controllers/lmy_post_controller');
const lmy_auth = require('../middleware/lmy_auth_middleware');

const lmy_router = express.Router();

lmy_router.get('/', lmy_post_controller.lmy_post_list);
lmy_router.post('/:lmy_id/like', lmy_auth, lmy_post_controller.lmy_post_like);

module.exports = lmy_router;
