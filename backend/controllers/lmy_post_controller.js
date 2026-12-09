/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 说明：书友动态控制器
 */
const jwt = require('jsonwebtoken');
const lmy_pool = require('../config/lmy_db');

// 可选登录：有 token 时解析出用户，用于返回当前用户的点赞状态
const lmy_read_user_id = (lmy_req) => {
  const lmy_header = lmy_req.headers.authorization || '';
  const lmy_token = lmy_header.startsWith('Bearer ') ? lmy_header.slice(7) : '';
  if (!lmy_token) {
    return 0;
  }
  try {
    return jwt.verify(lmy_token, process.env.JWT_SECRET).lmy_id || 0;
  } catch (lmy_err) {
    return 0;
  }
};

// GET /api/posts 书友动态列表
const lmy_post_list = async (lmy_req, lmy_res) => {
  try {
    const lmy_user_id = lmy_read_user_id(lmy_req);
    const [lmy_rows] = await lmy_pool.query(
      `SELECT p.lmy_id, p.lmy_content, p.lmy_topic, p.lmy_like_count, p.lmy_comment_count, p.lmy_created_at,
              u.lmy_nickname, u.lmy_avatar,
              EXISTS(SELECT 1 FROM lmy_post_like pl WHERE pl.lmy_post_id = p.lmy_id AND pl.lmy_user_id = ?) AS lmy_liked
       FROM lmy_post p
       JOIN lmy_user u ON u.lmy_id = p.lmy_user_id
       ORDER BY p.lmy_created_at DESC`,
      [lmy_user_id]
    );

    return lmy_res.json({ code: 0, msg: '获取成功', data: { lmy_total: lmy_rows.length, lmy_list: lmy_rows } });
  } catch (lmy_err) {
    console.error('[动态列表失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

// POST /api/posts/:lmy_id/like 点赞 / 取消点赞（需登录）
const lmy_post_like = async (lmy_req, lmy_res) => {
  const lmy_post_id = Number(lmy_req.params.lmy_id);
  const lmy_user_id = lmy_req.lmy_user.lmy_id;

  if (!lmy_post_id) {
    return lmy_res.json({ code: 1, msg: '动态参数错误', data: null });
  }

  try {
    const [lmy_posts] = await lmy_pool.query('SELECT lmy_id FROM lmy_post WHERE lmy_id = ? LIMIT 1', [lmy_post_id]);
    if (lmy_posts.length === 0) {
      return lmy_res.json({ code: 1, msg: '动态不存在', data: null });
    }

    const [lmy_likes] = await lmy_pool.query(
      'SELECT lmy_id FROM lmy_post_like WHERE lmy_post_id = ? AND lmy_user_id = ? LIMIT 1',
      [lmy_post_id, lmy_user_id]
    );

    let lmy_liked = 0;
    if (lmy_likes.length > 0) {
      await lmy_pool.query('DELETE FROM lmy_post_like WHERE lmy_id = ?', [lmy_likes[0].lmy_id]);
      await lmy_pool.query(
        'UPDATE lmy_post SET lmy_like_count = GREATEST(CAST(lmy_like_count AS SIGNED) - 1, 0) WHERE lmy_id = ?',
        [lmy_post_id]
      );
    } else {
      await lmy_pool.query('INSERT INTO lmy_post_like (lmy_post_id, lmy_user_id) VALUES (?, ?)', [lmy_post_id, lmy_user_id]);
      await lmy_pool.query('UPDATE lmy_post SET lmy_like_count = lmy_like_count + 1 WHERE lmy_id = ?', [lmy_post_id]);
      lmy_liked = 1;
    }

    const [lmy_counts] = await lmy_pool.query('SELECT lmy_like_count FROM lmy_post WHERE lmy_id = ?', [lmy_post_id]);

    return lmy_res.json({
      code: 0,
      msg: lmy_liked === 1 ? '点赞成功' : '已取消点赞',
      data: {
        lmy_liked,
        lmy_like_count: Number(lmy_counts[0].lmy_like_count),
      },
    });
  } catch (lmy_err) {
    console.error('[点赞失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

module.exports = {
  lmy_post_list,
  lmy_post_like,
};
