/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台管理路由，全部接口需登录且为管理员
 */
const express = require('express');
const lmy_admin_controller = require('../controllers/lmy_admin_controller');
const lmy_auth = require('../middleware/lmy_auth_middleware');
const lmy_admin = require('../middleware/lmy_admin_middleware');

const lmy_router = express.Router();

// 统一校验登录态与管理员角色
lmy_router.use(lmy_auth, lmy_admin);

// 仪表盘统计
lmy_router.get('/stats', lmy_admin_controller.lmy_admin_stats);

// 书籍管理
lmy_router.get('/books', lmy_admin_controller.lmy_admin_book_list);
lmy_router.post('/books', lmy_admin_controller.lmy_admin_book_create);
lmy_router.put('/books/:lmy_id', lmy_admin_controller.lmy_admin_book_update);
lmy_router.delete('/books/:lmy_id', lmy_admin_controller.lmy_admin_book_delete);

// 用户管理
lmy_router.get('/users', lmy_admin_controller.lmy_admin_user_list);
lmy_router.post('/users', lmy_admin_controller.lmy_admin_user_create);
lmy_router.put('/users/:lmy_id', lmy_admin_controller.lmy_admin_user_update);
lmy_router.delete('/users/:lmy_id', lmy_admin_controller.lmy_admin_user_delete);

// 书友动态管理
lmy_router.get('/posts', lmy_admin_controller.lmy_admin_post_list);
lmy_router.post('/posts', lmy_admin_controller.lmy_admin_post_create);
lmy_router.put('/posts/:lmy_id', lmy_admin_controller.lmy_admin_post_update);
lmy_router.delete('/posts/:lmy_id', lmy_admin_controller.lmy_admin_post_delete);

// 用户书架管理
lmy_router.get('/shelves', lmy_admin_controller.lmy_admin_shelf_list);
lmy_router.post('/shelves', lmy_admin_controller.lmy_admin_shelf_create);
lmy_router.delete('/shelves/:lmy_id', lmy_admin_controller.lmy_admin_shelf_delete);

module.exports = lmy_router;
