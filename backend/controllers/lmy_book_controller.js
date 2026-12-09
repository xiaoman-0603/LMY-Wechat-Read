/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 说明：书籍控制器（公开接口）
 */
const lmy_pool = require('../config/lmy_db');

// GET /api/books 书籍列表，支持关键词搜索与分类筛选
const lmy_book_list = async (lmy_req, lmy_res) => {
  try {
    const lmy_keyword = (lmy_req.query.lmy_keyword || '').trim();
    const lmy_category = (lmy_req.query.lmy_category || '').trim();
    const lmy_where = [];
    const lmy_params = [];

    if (lmy_keyword) {
      lmy_where.push('(lmy_title LIKE ? OR lmy_author LIKE ?)');
      lmy_params.push('%' + lmy_keyword + '%', '%' + lmy_keyword + '%');
    }
    if (lmy_category) {
      lmy_where.push('lmy_category = ?');
      lmy_params.push(lmy_category);
    }

    const lmy_sql =
      'SELECT lmy_id, lmy_title, lmy_author, lmy_cover, lmy_category, lmy_rating, lmy_word_count, lmy_intro FROM lmy_book' +
      (lmy_where.length ? ' WHERE ' + lmy_where.join(' AND ') : '') +
      ' ORDER BY lmy_id ASC';

    const [lmy_rows] = await lmy_pool.query(lmy_sql, lmy_params);
    return lmy_res.json({ code: 0, msg: '获取成功', data: { lmy_total: lmy_rows.length, lmy_list: lmy_rows } });
  } catch (lmy_err) {
    console.error('[书籍列表失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

// GET /api/books/:lmy_id 书籍详情
const lmy_book_detail = async (lmy_req, lmy_res) => {
  try {
    const [lmy_rows] = await lmy_pool.query(
      'SELECT lmy_id, lmy_title, lmy_author, lmy_country, lmy_translator, lmy_cover, lmy_category, lmy_rating, lmy_word_count, lmy_read_count, lmy_intro FROM lmy_book WHERE lmy_id = ? LIMIT 1',
      [lmy_req.params.lmy_id]
    );

    if (lmy_rows.length === 0) {
      return lmy_res.status(404).json({ code: 1, msg: '书籍不存在', data: null });
    }
    return lmy_res.json({ code: 0, msg: '获取成功', data: lmy_rows[0] });
  } catch (lmy_err) {
    console.error('[书籍详情失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

// GET /api/books/:lmy_id/reviews 书籍书评（关联用户昵称与头像）
const lmy_book_reviews = async (lmy_req, lmy_res) => {
  try {
    const [lmy_rows] = await lmy_pool.query(
      'SELECT r.lmy_id, r.lmy_content, r.lmy_like_count, r.lmy_comment_count, r.lmy_recommend, r.lmy_created_at, ' +
        'u.lmy_id AS lmy_user_id, u.lmy_nickname, u.lmy_avatar ' +
        'FROM lmy_book_review r JOIN lmy_user u ON u.lmy_id = r.lmy_user_id ' +
        'WHERE r.lmy_book_id = ? ORDER BY r.lmy_like_count DESC, r.lmy_id DESC',
      [lmy_req.params.lmy_id]
    );
    return lmy_res.json({ code: 0, msg: '获取成功', data: { lmy_total: lmy_rows.length, lmy_list: lmy_rows } });
  } catch (lmy_err) {
    console.error('[书籍书评失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

// GET /api/books/:lmy_id/quotes 书籍热门划线
const lmy_book_quotes = async (lmy_req, lmy_res) => {
  try {
    const [lmy_rows] = await lmy_pool.query(
      'SELECT lmy_id, lmy_key, lmy_text, lmy_people, lmy_created_at FROM lmy_quote WHERE lmy_book_id = ? ORDER BY lmy_people DESC, lmy_id ASC',
      [lmy_req.params.lmy_id]
    );
    return lmy_res.json({ code: 0, msg: '获取成功', data: { lmy_total: lmy_rows.length, lmy_list: lmy_rows } });
  } catch (lmy_err) {
    console.error('[热门划线失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

module.exports = {
  lmy_book_list,
  lmy_book_detail,
  lmy_book_reviews,
  lmy_book_quotes,
};
