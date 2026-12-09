/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 */
const express = require('express');
const lmy_shelf_controller = require('../controllers/lmy_shelf_controller');
const lmy_auth = require('../middleware/lmy_auth_middleware');

const lmy_router = express.Router();

lmy_router.get('/', lmy_auth, lmy_shelf_controller.lmy_shelf_list);
lmy_router.post('/', lmy_auth, lmy_shelf_controller.lmy_shelf_add);
lmy_router.delete('/:lmy_book_id', lmy_auth, lmy_shelf_controller.lmy_shelf_remove);

module.exports = lmy_router;
