/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 */
const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const lmy_index_routes = require('./routes/lmy_index_routes');

const lmy_app = express();
const lmy_port = 8211;

// 课程作业：开放全部跨域访问
lmy_app.use(cors());
lmy_app.use(express.json());
lmy_app.use(express.urlencoded({ extended: true }));

// 所有接口统一以 /api/ 为前缀
lmy_app.use('/api', lmy_index_routes);

// 托管前端静态资源
lmy_app.use(express.static(path.join(__dirname, '../frontend')));

// 未匹配到接口
lmy_app.use((lmy_req, lmy_res) => {
  lmy_res.status(404).json({ code: 1, msg: '接口或资源不存在', data: null });
});

// 统一错误处理
lmy_app.use((lmy_err, lmy_req, lmy_res, lmy_next) => {
  console.error('[服务端错误]', lmy_err);
  lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
});

lmy_app.listen(lmy_port, () => {
  console.log(`服务已启动：http://localhost:${lmy_port}`);
});
