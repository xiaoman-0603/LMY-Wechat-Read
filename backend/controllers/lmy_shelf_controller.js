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

// POST /api/shelf 加入书架
const lmy_shelf_add = async (lmy_req, lmy_res) => {
  try {
    const lmy_user_id = lmy_req.lmy_user.lmy_id;
    const lmy_book_id = Number(lmy_req.body.lmy_book_id);

    if (!lmy_book_id) {
      return lmy_res.status(400).json({ code: 1, msg: '缺少书籍参数', data: null });
    }

    const [lmy_books] = await lmy_pool.query('SELECT lmy_id FROM lmy_book WHERE lmy_id = ? LIMIT 1', [lmy_book_id]);
    if (lmy_books.length === 0) {
      return lmy_res.status(404).json({ code: 1, msg: '书籍不存在', data: null });
    }

    await lmy_pool.query(
      'INSERT IGNORE INTO lmy_shelf (lmy_user_id, lmy_book_id, lmy_progress, lmy_finished) VALUES (?, ?, 0, 0)',
      [lmy_user_id, lmy_book_id]
    );

    return lmy_res.json({ code: 0, msg: '已加入书架', data: { lmy_in_shelf: 1 } });
  } catch (lmy_err) {
    console.error('[加入书架失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

// DELETE /api/shelf/:lmy_book_id 移出书架
const lmy_shelf_remove = async (lmy_req, lmy_res) => {
  try {
    const lmy_user_id = lmy_req.lmy_user.lmy_id;
    const lmy_book_id = Number(lmy_req.params.lmy_book_id);

    if (!lmy_book_id) {
      return lmy_res.status(400).json({ code: 1, msg: '缺少书籍参数', data: null });
    }

    await lmy_pool.query('DELETE FROM lmy_shelf WHERE lmy_user_id = ? AND lmy_book_id = ?', [
      lmy_user_id,
      lmy_book_id,
    ]);

    return lmy_res.json({ code: 0, msg: '已移出书架', data: { lmy_in_shelf: 0 } });
  } catch (lmy_err) {
    console.error('[移出书架失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

module.exports = {
  lmy_shelf_list,
  lmy_shelf_add,
  lmy_shelf_remove,
};
