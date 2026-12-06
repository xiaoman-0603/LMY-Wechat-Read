/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 说明：用户书架控制器（需要登录）
 */
const lmy_pool = require('../config/lmy_db');

// GET /api/shelf 当前登录用户的书架
const lmy_shelf_list = async (lmy_req, lmy_res) => {
  try {
    const lmy_user_id = lmy_req.lmy_user.lmy_id;
    const [lmy_rows] = await lmy_pool.query(
      `SELECT s.lmy_id, s.lmy_book_id, s.lmy_progress, s.lmy_finished, s.lmy_last_read_at,
              b.lmy_title, b.lmy_author, b.lmy_cover, b.lmy_category, b.lmy_rating
       FROM lmy_shelf s
       JOIN lmy_book b ON b.lmy_id = s.lmy_book_id
       WHERE s.lmy_user_id = ?
       ORDER BY s.lmy_last_read_at DESC`,
      [lmy_user_id]
    );

    return lmy_res.json({ code: 0, msg: '获取成功', data: { lmy_total: lmy_rows.length, lmy_list: lmy_rows } });
  } catch (lmy_err) {
    console.error('[书架列表失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

module.exports = {
  lmy_shelf_list,
};
