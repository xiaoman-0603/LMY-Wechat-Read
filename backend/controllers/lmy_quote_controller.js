/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-06 | 大模型：DeepSeek-V4.1-Flash
 * 说明：段评控制器，按划线句标识读取数据库中的用户评论
 */
const lmy_pool = require('../config/lmy_db');

// GET /api/quotes/:lmy_key/comments
const lmy_quote_comments = async (lmy_req, lmy_res) => {
  const lmy_key = String(lmy_req.params.lmy_key || '').trim();

  if (!lmy_key) {
    return lmy_res.json({ code: 1, msg: '划线句参数错误', data: null });
  }

  try {
    const [lmy_rows] = await lmy_pool.query(
      `SELECT q.lmy_id, q.lmy_quote_key, q.lmy_content, q.lmy_like_count, q.lmy_created_at,
              u.lmy_id AS lmy_user_id, u.lmy_nickname, u.lmy_avatar
       FROM lmy_quote_comment q
       JOIN lmy_user u ON u.lmy_id = q.lmy_user_id
       WHERE q.lmy_quote_key = ?
       ORDER BY q.lmy_created_at DESC, q.lmy_id DESC`,
      [lmy_key]
    );

    return lmy_res.json({
      code: 0,
      msg: '获取成功',
      data: {
        lmy_total: lmy_rows.length,
        lmy_list: lmy_rows,
      },
    });
  } catch (lmy_err) {
    console.error('[段评获取失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

module.exports = {
  lmy_quote_comments,
};
