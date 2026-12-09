/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 */
const express = require('express');
const lmy_book_controller = require('../controllers/lmy_book_controller');

const lmy_router = express.Router();

lmy_router.get('/', lmy_book_controller.lmy_book_list);
lmy_router.get('/:lmy_id/reviews', lmy_book_controller.lmy_book_reviews);
lmy_router.get('/:lmy_id/quotes', lmy_book_controller.lmy_book_quotes);
lmy_router.get('/:lmy_id', lmy_book_controller.lmy_book_detail);

module.exports = lmy_router;
