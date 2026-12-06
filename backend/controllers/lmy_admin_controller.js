/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台管理控制器（书籍 / 用户 / 动态 / 用户书架 的增删改查、搜索、分页与仪表盘统计）
 */
const bcrypt = require('bcryptjs');
const lmy_pool = require('../config/lmy_db');

// 读取分页参数（默认第 1 页，每页 8 条）
const lmy_read_paging = (lmy_req) => {
  const lmy_page = Math.max(1, Number(lmy_req.query.lmy_page) || 1);
  const lmy_page_size = Math.min(50, Math.max(1, Number(lmy_req.query.lmy_page_size) || 8));
  return { lmy_page, lmy_page_size, lmy_offset: (lmy_page - 1) * lmy_page_size };
};

// 统一失败响应
const lmy_fail = (lmy_res, lmy_msg) => lmy_res.json({ code: 1, msg: lmy_msg, data: null });

// 取字符串并去掉首尾空格
const lmy_text = (lmy_value) => (lmy_value === undefined || lmy_value === null ? '' : String(lmy_value).trim());

// 取数字（非法值回退为 0）
const lmy_number = (lmy_value) => {
  const lmy_num = Number(lmy_value);
  return Number.isFinite(lmy_num) ? lmy_num : 0;
};

// ================= 仪表盘 =================
// GET /api/admin/stats
const lmy_admin_stats = async (lmy_req, lmy_res) => {
  try {
    const [[lmy_book_row]] = await lmy_pool.query('SELECT COUNT(*) AS lmy_count FROM lmy_book');
    const [[lmy_user_row]] = await lmy_pool.query('SELECT COUNT(*) AS lmy_count FROM lmy_user');
    const [[lmy_post_row]] = await lmy_pool.query('SELECT COUNT(*) AS lmy_count FROM lmy_post');
    const [[lmy_like_row]] = await lmy_pool.query('SELECT COALESCE(SUM(lmy_like_count), 0) AS lmy_count FROM lmy_post');

    const [lmy_categories] = await lmy_pool.query(
      `SELECT lmy_category AS lmy_name, COUNT(*) AS lmy_value
       FROM lmy_book
       GROUP BY lmy_category
       ORDER BY lmy_value DESC, lmy_category ASC`
    );

    const [lmy_reading] = await lmy_pool.query(
      `SELECT lmy_nickname AS lmy_name, lmy_read_minutes AS lmy_value
       FROM lmy_user
       ORDER BY lmy_read_minutes DESC, lmy_id ASC
       LIMIT 8`
    );

    return lmy_res.json({
      code: 0,
      msg: '获取成功',
      data: {
        lmy_cards: {
          lmy_book_total: Number(lmy_book_row.lmy_count),
          lmy_user_total: Number(lmy_user_row.lmy_count),
          lmy_post_total: Number(lmy_post_row.lmy_count),
          lmy_like_total: Number(lmy_like_row.lmy_count),
        },
        lmy_categories: lmy_categories.map((lmy_item) => ({
          lmy_name: lmy_item.lmy_name,
          lmy_value: Number(lmy_item.lmy_value),
        })),
        lmy_read_ranking: lmy_reading.map((lmy_item) => ({
          lmy_name: lmy_item.lmy_name,
          lmy_value: Number(lmy_item.lmy_value),
        })),
      },
    });
  } catch (lmy_err) {
    console.error('[仪表盘统计失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

// ================= 书籍管理 =================
// GET /api/admin/books
const lmy_admin_book_list = async (lmy_req, lmy_res) => {
  try {
    const { lmy_page, lmy_page_size, lmy_offset } = lmy_read_paging(lmy_req);
    const lmy_keyword = lmy_text(lmy_req.query.lmy_keyword);
    const lmy_where = [];
    const lmy_params = [];

    if (lmy_keyword) {
      lmy_where.push('(lmy_title LIKE ? OR lmy_author LIKE ? OR lmy_category LIKE ?)');
      lmy_params.push('%' + lmy_keyword + '%', '%' + lmy_keyword + '%', '%' + lmy_keyword + '%');
    }

    const lmy_where_sql = lmy_where.length ? ' WHERE ' + lmy_where.join(' AND ') : '';
    const [[lmy_count_row]] = await lmy_pool.query(
      'SELECT COUNT(*) AS lmy_total FROM lmy_book' + lmy_where_sql,
      lmy_params
    );
    const [lmy_rows] = await lmy_pool.query(
      `SELECT lmy_id, lmy_title, lmy_author, lmy_cover, lmy_category, lmy_rating,
              lmy_word_count, lmy_intro, DATE_FORMAT(lmy_created_at, '%Y-%m-%d %H:%i') AS lmy_created_at
       FROM lmy_book` + lmy_where_sql + ' ORDER BY lmy_id DESC LIMIT ? OFFSET ?',
      lmy_params.concat([lmy_page_size, lmy_offset])
    );

    return lmy_res.json({
      code: 0,
      msg: '获取成功',
      data: {
        lmy_total: Number(lmy_count_row.lmy_total),
        lmy_page,
        lmy_page_size,
        lmy_list: lmy_rows,
      },
    });
  } catch (lmy_err) {
    console.error('[后台书籍列表失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

// POST /api/admin/books
const lmy_admin_book_create = async (lmy_req, lmy_res) => {
  try {
    const lmy_body = lmy_req.body || {};
    const lmy_title = lmy_text(lmy_body.lmy_title);
    const lmy_author = lmy_text(lmy_body.lmy_author);

    if (!lmy_title || !lmy_author) {
      return lmy_fail(lmy_res, '书名和作者不能为空');
    }

    const [lmy_result] = await lmy_pool.query(
      `INSERT INTO lmy_book (lmy_title, lmy_author, lmy_cover, lmy_category, lmy_rating, lmy_word_count, lmy_intro)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        lmy_title,
        lmy_author,
        lmy_text(lmy_body.lmy_cover) || 'book1.jpg',
        lmy_text(lmy_body.lmy_category) || '文学',
        lmy_number(lmy_body.lmy_rating),
        lmy_number(lmy_body.lmy_word_count),
        lmy_text(lmy_body.lmy_intro),
      ]
    );

    return lmy_res.json({ code: 0, msg: '新增成功', data: { lmy_id: lmy_result.insertId } });
  } catch (lmy_err) {
    console.error('[后台新增书籍失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

// PUT /api/admin/books/:lmy_id
const lmy_admin_book_update = async (lmy_req, lmy_res) => {
  try {
    const lmy_id = Number(lmy_req.params.lmy_id);
    const [lmy_rows] = await lmy_pool.query('SELECT * FROM lmy_book WHERE lmy_id = ? LIMIT 1', [lmy_id]);

    if (lmy_rows.length === 0) {
      return lmy_fail(lmy_res, '书籍不存在');
    }

    const lmy_body = lmy_req.body || {};
    const lmy_cur = lmy_rows[0];
    const lmy_title = lmy_body.lmy_title === undefined ? lmy_cur.lmy_title : lmy_text(lmy_body.lmy_title);
    const lmy_author = lmy_body.lmy_author === undefined ? lmy_cur.lmy_author : lmy_text(lmy_body.lmy_author);

    if (!lmy_title || !lmy_author) {
      return lmy_fail(lmy_res, '书名和作者不能为空');
    }

    await lmy_pool.query(
      `UPDATE lmy_book
       SET lmy_title = ?, lmy_author = ?, lmy_cover = ?, lmy_category = ?, lmy_rating = ?, lmy_word_count = ?, lmy_intro = ?
       WHERE lmy_id = ?`,
      [
        lmy_title,
        lmy_author,
        lmy_body.lmy_cover === undefined ? lmy_cur.lmy_cover : lmy_text(lmy_body.lmy_cover) || lmy_cur.lmy_cover,
        lmy_body.lmy_category === undefined ? lmy_cur.lmy_category : lmy_text(lmy_body.lmy_category) || lmy_cur.lmy_category,
        lmy_body.lmy_rating === undefined ? lmy_cur.lmy_rating : lmy_number(lmy_body.lmy_rating),
        lmy_body.lmy_word_count === undefined ? lmy_cur.lmy_word_count : lmy_number(lmy_body.lmy_word_count),
        lmy_body.lmy_intro === undefined ? lmy_cur.lmy_intro : lmy_text(lmy_body.lmy_intro),
        lmy_id,
      ]
    );

    return lmy_res.json({ code: 0, msg: '修改成功', data: null });
  } catch (lmy_err) {
    console.error('[后台修改书籍失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

// DELETE /api/admin/books/:lmy_id
const lmy_admin_book_delete = async (lmy_req, lmy_res) => {
  try {
    const lmy_id = Number(lmy_req.params.lmy_id);
    const [lmy_rows] = await lmy_pool.query('SELECT lmy_id FROM lmy_book WHERE lmy_id = ? LIMIT 1', [lmy_id]);

    if (lmy_rows.length === 0) {
      return lmy_fail(lmy_res, '书籍不存在');
    }

    await lmy_pool.query('DELETE FROM lmy_shelf WHERE lmy_book_id = ?', [lmy_id]);
    await lmy_pool.query('DELETE FROM lmy_book WHERE lmy_id = ?', [lmy_id]);

    return lmy_res.json({ code: 0, msg: '删除成功', data: null });
  } catch (lmy_err) {
    console.error('[后台删除书籍失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

// ================= 用户管理 =================
// GET /api/admin/users
const lmy_admin_user_list = async (lmy_req, lmy_res) => {
  try {
    const { lmy_page, lmy_page_size, lmy_offset } = lmy_read_paging(lmy_req);
    const lmy_keyword = lmy_text(lmy_req.query.lmy_keyword);
    const lmy_where = [];
    const lmy_params = [];

    if (lmy_keyword) {
      lmy_where.push('(lmy_phone LIKE ? OR lmy_nickname LIKE ? OR lmy_username LIKE ?)');
      lmy_params.push('%' + lmy_keyword + '%', '%' + lmy_keyword + '%', '%' + lmy_keyword + '%');
    }

    const lmy_where_sql = lmy_where.length ? ' WHERE ' + lmy_where.join(' AND ') : '';
    const [[lmy_count_row]] = await lmy_pool.query(
      'SELECT COUNT(*) AS lmy_total FROM lmy_user' + lmy_where_sql,
      lmy_params
    );
    const [lmy_rows] = await lmy_pool.query(
      `SELECT lmy_id, lmy_phone, lmy_username, lmy_nickname, lmy_avatar, lmy_role, lmy_status,
              lmy_read_minutes, lmy_week_minutes, lmy_note_count,
              (SELECT COUNT(*) FROM lmy_shelf s WHERE s.lmy_user_id = lmy_user.lmy_id) AS lmy_shelf_count,
              DATE_FORMAT(lmy_created_at, '%Y-%m-%d %H:%i') AS lmy_created_at
       FROM lmy_user` + lmy_where_sql + ' ORDER BY lmy_id DESC LIMIT ? OFFSET ?',
      lmy_params.concat([lmy_page_size, lmy_offset])
    );

    return lmy_res.json({
      code: 0,
      msg: '获取成功',
      data: {
        lmy_total: Number(lmy_count_row.lmy_total),
        lmy_page,
        lmy_page_size,
        lmy_list: lmy_rows,
      },
    });
  } catch (lmy_err) {
    console.error('[后台用户列表失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

// POST /api/admin/users
const lmy_admin_user_create = async (lmy_req, lmy_res) => {
  try {
    const lmy_body = lmy_req.body || {};
    const lmy_phone = lmy_text(lmy_body.lmy_phone);

    if (!/^\d{6,20}$/.test(lmy_phone)) {
      return lmy_fail(lmy_res, '请输入正确的手机号');
    }

    const [lmy_exists] = await lmy_pool.query('SELECT lmy_id FROM lmy_user WHERE lmy_phone = ? LIMIT 1', [lmy_phone]);
    if (lmy_exists.length > 0) {
      return lmy_fail(lmy_res, '该手机号已存在');
    }

    const lmy_username = lmy_text(lmy_body.lmy_username) || 'lmy_' + lmy_phone;
    const lmy_nickname = lmy_text(lmy_body.lmy_nickname) || '书友' + lmy_phone.slice(-4);
    const lmy_password = lmy_text(lmy_body.lmy_password) || '123456';
    const lmy_role = lmy_text(lmy_body.lmy_role) === 'admin' ? 'admin' : 'user';
    const lmy_status = Number(lmy_body.lmy_status) === 0 ? 0 : 1;
    const lmy_hash = await bcrypt.hash(lmy_password, 10);

    const [lmy_result] = await lmy_pool.query(
      `INSERT INTO lmy_user (lmy_phone, lmy_username, lmy_nickname, lmy_password, lmy_avatar, lmy_status, lmy_role)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [lmy_phone, lmy_username, lmy_nickname, lmy_hash, lmy_text(lmy_body.lmy_avatar) || '头像.jpg', lmy_status, lmy_role]
    );

    return lmy_res.json({ code: 0, msg: '新增成功', data: { lmy_id: lmy_result.insertId } });
  } catch (lmy_err) {
    console.error('[后台新增用户失败]', lmy_err.message);
    if (lmy_err.code === 'ER_DUP_ENTRY') {
      return lmy_fail(lmy_res, '用户名或手机号已存在');
    }
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

// PUT /api/admin/users/:lmy_id
const lmy_admin_user_update = async (lmy_req, lmy_res) => {
  try {
    const lmy_id = Number(lmy_req.params.lmy_id);
    const [lmy_rows] = await lmy_pool.query('SELECT * FROM lmy_user WHERE lmy_id = ? LIMIT 1', [lmy_id]);

    if (lmy_rows.length === 0) {
      return lmy_fail(lmy_res, '用户不存在');
    }

    const lmy_body = lmy_req.body || {};
    const lmy_cur = lmy_rows[0];
    const lmy_phone = lmy_body.lmy_phone === undefined ? lmy_cur.lmy_phone : lmy_text(lmy_body.lmy_phone);
    const lmy_nickname = lmy_body.lmy_nickname === undefined ? lmy_cur.lmy_nickname : lmy_text(lmy_body.lmy_nickname);
    const lmy_role = lmy_body.lmy_role === undefined ? lmy_cur.lmy_role : lmy_text(lmy_body.lmy_role) === 'admin' ? 'admin' : 'user';
    const lmy_status = lmy_body.lmy_status === undefined ? lmy_cur.lmy_status : Number(lmy_body.lmy_status) === 0 ? 0 : 1;

    if (!/^\d{6,20}$/.test(lmy_phone)) {
      return lmy_fail(lmy_res, '请输入正确的手机号');
    }
    if (!lmy_nickname) {
      return lmy_fail(lmy_res, '昵称不能为空');
    }
    if (lmy_id === 1 && lmy_role !== 'admin') {
      return lmy_fail(lmy_res, '不能取消唯一管理员的管理权限');
    }
    if (lmy_id === 1 && lmy_status !== 1) {
      return lmy_fail(lmy_res, '不能禁用唯一管理员账号');
    }

    const [lmy_dup] = await lmy_pool.query(
      'SELECT lmy_id FROM lmy_user WHERE lmy_phone = ? AND lmy_id <> ? LIMIT 1',
      [lmy_phone, lmy_id]
    );
    if (lmy_dup.length > 0) {
      return lmy_fail(lmy_res, '该手机号已被其他账号使用');
    }

    const lmy_password = lmy_text(lmy_body.lmy_password);
    const lmy_hash = lmy_password ? await bcrypt.hash(lmy_password, 10) : lmy_cur.lmy_password;

    await lmy_pool.query(
      `UPDATE lmy_user
       SET lmy_phone = ?, lmy_nickname = ?, lmy_avatar = ?, lmy_role = ?, lmy_status = ?, lmy_password = ?
       WHERE lmy_id = ?`,
      [
        lmy_phone,
        lmy_nickname,
        lmy_body.lmy_avatar === undefined ? lmy_cur.lmy_avatar : lmy_text(lmy_body.lmy_avatar) || lmy_cur.lmy_avatar,
        lmy_role,
        lmy_status,
        lmy_hash,
        lmy_id,
      ]
    );

    return lmy_res.json({ code: 0, msg: '修改成功', data: null });
  } catch (lmy_err) {
    console.error('[后台修改用户失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

// DELETE /api/admin/users/:lmy_id
const lmy_admin_user_delete = async (lmy_req, lmy_res) => {
  try {
    const lmy_id = Number(lmy_req.params.lmy_id);
    const [lmy_rows] = await lmy_pool.query('SELECT lmy_id, lmy_role FROM lmy_user WHERE lmy_id = ? LIMIT 1', [lmy_id]);

    if (lmy_rows.length === 0) {
      return lmy_fail(lmy_res, '用户不存在');
    }
    if (lmy_id === lmy_req.lmy_user.lmy_id || lmy_id === 1) {
      return lmy_fail(lmy_res, '不能删除当前管理员账号');
    }

    await lmy_pool.query(
      'DELETE pl FROM lmy_post_like pl JOIN lmy_post p ON p.lmy_id = pl.lmy_post_id WHERE p.lmy_user_id = ?',
      [lmy_id]
    );
    await lmy_pool.query('DELETE FROM lmy_post_like WHERE lmy_user_id = ?', [lmy_id]);
    await lmy_pool.query('DELETE FROM lmy_post WHERE lmy_user_id = ?', [lmy_id]);
    await lmy_pool.query('DELETE FROM lmy_shelf WHERE lmy_user_id = ?', [lmy_id]);
    await lmy_pool.query('DELETE FROM lmy_user WHERE lmy_id = ?', [lmy_id]);

    return lmy_res.json({ code: 0, msg: '删除成功', data: null });
  } catch (lmy_err) {
    console.error('[后台删除用户失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

// ================= 书友动态管理 =================
// GET /api/admin/posts
const lmy_admin_post_list = async (lmy_req, lmy_res) => {
  try {
    const { lmy_page, lmy_page_size, lmy_offset } = lmy_read_paging(lmy_req);
    const lmy_keyword = lmy_text(lmy_req.query.lmy_keyword);
    const lmy_where = [];
    const lmy_params = [];

    if (lmy_keyword) {
      lmy_where.push('(p.lmy_content LIKE ? OR p.lmy_topic LIKE ? OR u.lmy_nickname LIKE ?)');
      lmy_params.push('%' + lmy_keyword + '%', '%' + lmy_keyword + '%', '%' + lmy_keyword + '%');
    }

    const lmy_where_sql = lmy_where.length ? ' WHERE ' + lmy_where.join(' AND ') : '';
    const [[lmy_count_row]] = await lmy_pool.query(
      'SELECT COUNT(*) AS lmy_total FROM lmy_post p JOIN lmy_user u ON u.lmy_id = p.lmy_user_id' + lmy_where_sql,
      lmy_params
    );
    const [lmy_rows] = await lmy_pool.query(
      `SELECT p.lmy_id, p.lmy_user_id, p.lmy_content, p.lmy_topic, p.lmy_like_count, p.lmy_comment_count,
              DATE_FORMAT(p.lmy_created_at, '%Y-%m-%d %H:%i') AS lmy_created_at,
              u.lmy_nickname, u.lmy_avatar
       FROM lmy_post p
       JOIN lmy_user u ON u.lmy_id = p.lmy_user_id` + lmy_where_sql +
        ' ORDER BY p.lmy_created_at DESC, p.lmy_id DESC LIMIT ? OFFSET ?',
      lmy_params.concat([lmy_page_size, lmy_offset])
    );

    return lmy_res.json({
      code: 0,
      msg: '获取成功',
      data: {
        lmy_total: Number(lmy_count_row.lmy_total),
        lmy_page,
        lmy_page_size,
        lmy_list: lmy_rows,
      },
    });
  } catch (lmy_err) {
    console.error('[后台动态列表失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

// POST /api/admin/posts
const lmy_admin_post_create = async (lmy_req, lmy_res) => {
  try {
    const lmy_body = lmy_req.body || {};
    const lmy_user_id = Number(lmy_body.lmy_user_id);
    const lmy_content = lmy_text(lmy_body.lmy_content);

    if (!lmy_user_id) {
      return lmy_fail(lmy_res, '请选择动态作者');
    }
    if (!lmy_content) {
      return lmy_fail(lmy_res, '动态内容不能为空');
    }

    const [lmy_users] = await lmy_pool.query('SELECT lmy_id FROM lmy_user WHERE lmy_id = ? LIMIT 1', [lmy_user_id]);
    if (lmy_users.length === 0) {
      return lmy_fail(lmy_res, '作者不存在');
    }

    const [lmy_result] = await lmy_pool.query(
      `INSERT INTO lmy_post (lmy_user_id, lmy_content, lmy_topic, lmy_like_count, lmy_comment_count)
       VALUES (?, ?, ?, ?, ?)`,
      [
        lmy_user_id,
        lmy_content,
        lmy_text(lmy_body.lmy_topic),
        Math.max(0, Math.round(lmy_number(lmy_body.lmy_like_count))),
        Math.max(0, Math.round(lmy_number(lmy_body.lmy_comment_count))),
      ]
    );

    return lmy_res.json({ code: 0, msg: '新增成功', data: { lmy_id: lmy_result.insertId } });
  } catch (lmy_err) {
    console.error('[后台新增动态失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

// PUT /api/admin/posts/:lmy_id
const lmy_admin_post_update = async (lmy_req, lmy_res) => {
  try {
    const lmy_id = Number(lmy_req.params.lmy_id);
    const [lmy_rows] = await lmy_pool.query('SELECT * FROM lmy_post WHERE lmy_id = ? LIMIT 1', [lmy_id]);

    if (lmy_rows.length === 0) {
      return lmy_fail(lmy_res, '动态不存在');
    }

    const lmy_body = lmy_req.body || {};
    const lmy_cur = lmy_rows[0];
    const lmy_content = lmy_body.lmy_content === undefined ? lmy_cur.lmy_content : lmy_text(lmy_body.lmy_content);
    const lmy_user_id = lmy_body.lmy_user_id === undefined ? lmy_cur.lmy_user_id : Number(lmy_body.lmy_user_id);

    if (!lmy_content) {
      return lmy_fail(lmy_res, '动态内容不能为空');
    }

    const [lmy_users] = await lmy_pool.query('SELECT lmy_id FROM lmy_user WHERE lmy_id = ? LIMIT 1', [lmy_user_id]);
    if (lmy_users.length === 0) {
      return lmy_fail(lmy_res, '作者不存在');
    }

    await lmy_pool.query(
      `UPDATE lmy_post
       SET lmy_user_id = ?, lmy_content = ?, lmy_topic = ?, lmy_like_count = ?, lmy_comment_count = ?
       WHERE lmy_id = ?`,
      [
        lmy_user_id,
        lmy_content,
        lmy_body.lmy_topic === undefined ? lmy_cur.lmy_topic : lmy_text(lmy_body.lmy_topic),
        lmy_body.lmy_like_count === undefined
          ? lmy_cur.lmy_like_count
          : Math.max(0, Math.round(lmy_number(lmy_body.lmy_like_count))),
        lmy_body.lmy_comment_count === undefined
          ? lmy_cur.lmy_comment_count
          : Math.max(0, Math.round(lmy_number(lmy_body.lmy_comment_count))),
        lmy_id,
      ]
    );

    return lmy_res.json({ code: 0, msg: '修改成功', data: null });
  } catch (lmy_err) {
    console.error('[后台修改动态失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

// DELETE /api/admin/posts/:lmy_id
const lmy_admin_post_delete = async (lmy_req, lmy_res) => {
  try {
    const lmy_id = Number(lmy_req.params.lmy_id);
    const [lmy_rows] = await lmy_pool.query('SELECT lmy_id FROM lmy_post WHERE lmy_id = ? LIMIT 1', [lmy_id]);

    if (lmy_rows.length === 0) {
      return lmy_fail(lmy_res, '动态不存在');
    }

    await lmy_pool.query('DELETE FROM lmy_post_like WHERE lmy_post_id = ?', [lmy_id]);
    await lmy_pool.query('DELETE FROM lmy_post WHERE lmy_id = ?', [lmy_id]);

    return lmy_res.json({ code: 0, msg: '删除成功', data: null });
  } catch (lmy_err) {
    console.error('[后台删除动态失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

// ================= 用户书架管理 =================
// GET /api/admin/shelves
const lmy_admin_shelf_list = async (lmy_req, lmy_res) => {
  try {
    const { lmy_page, lmy_page_size, lmy_offset } = lmy_read_paging(lmy_req);
    const lmy_keyword = lmy_text(lmy_req.query.lmy_keyword);
    const lmy_user_id = Number(lmy_req.query.lmy_user_id) || 0;
    const lmy_where = [];
    const lmy_params = [];

    if (lmy_keyword) {
      lmy_where.push('(u.lmy_nickname LIKE ? OR u.lmy_phone LIKE ? OR b.lmy_title LIKE ? OR b.lmy_author LIKE ?)');
      lmy_params.push('%' + lmy_keyword + '%', '%' + lmy_keyword + '%', '%' + lmy_keyword + '%', '%' + lmy_keyword + '%');
    }
    if (lmy_user_id) {
      lmy_where.push('s.lmy_user_id = ?');
      lmy_params.push(lmy_user_id);
    }

    const lmy_where_sql = lmy_where.length ? ' WHERE ' + lmy_where.join(' AND ') : '';
    const lmy_join_sql =
      ' FROM lmy_shelf s JOIN lmy_user u ON u.lmy_id = s.lmy_user_id JOIN lmy_book b ON b.lmy_id = s.lmy_book_id';

    const [[lmy_count_row]] = await lmy_pool.query(
      'SELECT COUNT(*) AS lmy_total' + lmy_join_sql + lmy_where_sql,
      lmy_params
    );
    const [lmy_rows] = await lmy_pool.query(
      `SELECT s.lmy_id, s.lmy_user_id, s.lmy_book_id, s.lmy_progress, s.lmy_finished,
              DATE_FORMAT(s.lmy_last_read_at, '%Y-%m-%d %H:%i') AS lmy_last_read_at,
              DATE_FORMAT(s.lmy_created_at, '%Y-%m-%d %H:%i') AS lmy_created_at,
              u.lmy_nickname, u.lmy_phone,
              b.lmy_title, b.lmy_author, b.lmy_cover` +
        lmy_join_sql + lmy_where_sql +
        ' ORDER BY s.lmy_created_at DESC, s.lmy_id DESC LIMIT ? OFFSET ?',
      lmy_params.concat([lmy_page_size, lmy_offset])
    );

    return lmy_res.json({
      code: 0,
      msg: '获取成功',
      data: {
        lmy_total: Number(lmy_count_row.lmy_total),
        lmy_page,
        lmy_page_size,
        lmy_list: lmy_rows,
      },
    });
  } catch (lmy_err) {
    console.error('[后台书架列表失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

// POST /api/admin/shelves
const lmy_admin_shelf_create = async (lmy_req, lmy_res) => {
  try {
    const lmy_body = lmy_req.body || {};
    const lmy_user_id = Number(lmy_body.lmy_user_id);
    const lmy_book_id = Number(lmy_body.lmy_book_id);

    if (!lmy_user_id || !lmy_book_id) {
      return lmy_fail(lmy_res, '请选择用户和书籍');
    }

    const [lmy_users] = await lmy_pool.query('SELECT lmy_id FROM lmy_user WHERE lmy_id = ? LIMIT 1', [lmy_user_id]);
    if (lmy_users.length === 0) {
      return lmy_fail(lmy_res, '用户不存在');
    }

    const [lmy_books] = await lmy_pool.query('SELECT lmy_id FROM lmy_book WHERE lmy_id = ? LIMIT 1', [lmy_book_id]);
    if (lmy_books.length === 0) {
      return lmy_fail(lmy_res, '书籍不存在');
    }

    const lmy_progress = Math.min(100, Math.max(0, lmy_number(lmy_body.lmy_progress)));
    const lmy_finished = lmy_progress >= 100 ? 1 : 0;
    const [lmy_result] = await lmy_pool.query(
      'INSERT INTO lmy_shelf (lmy_user_id, lmy_book_id, lmy_progress, lmy_finished) VALUES (?, ?, ?, ?)',
      [lmy_user_id, lmy_book_id, lmy_progress, lmy_finished]
    );

    return lmy_res.json({ code: 0, msg: '添加成功', data: { lmy_id: lmy_result.insertId } });
  } catch (lmy_err) {
    console.error('[后台添加书架失败]', lmy_err.message);
    if (lmy_err.code === 'ER_DUP_ENTRY') {
      return lmy_fail(lmy_res, '该用户书架中已添加这本书');
    }
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

// DELETE /api/admin/shelves/:lmy_id
const lmy_admin_shelf_delete = async (lmy_req, lmy_res) => {
  try {
    const lmy_id = Number(lmy_req.params.lmy_id);
    const [lmy_rows] = await lmy_pool.query('SELECT lmy_id FROM lmy_shelf WHERE lmy_id = ? LIMIT 1', [lmy_id]);

    if (lmy_rows.length === 0) {
      return lmy_fail(lmy_res, '书架记录不存在');
    }

    await lmy_pool.query('DELETE FROM lmy_shelf WHERE lmy_id = ?', [lmy_id]);
    return lmy_res.json({ code: 0, msg: '已从书架移除', data: null });
  } catch (lmy_err) {
    console.error('[后台删除书架记录失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

module.exports = {
  lmy_admin_stats,
  lmy_admin_book_list,
  lmy_admin_book_create,
  lmy_admin_book_update,
  lmy_admin_book_delete,
  lmy_admin_user_list,
  lmy_admin_user_create,
  lmy_admin_user_update,
  lmy_admin_user_delete,
  lmy_admin_post_list,
  lmy_admin_post_create,
  lmy_admin_post_update,
  lmy_admin_post_delete,
  lmy_admin_shelf_list,
  lmy_admin_shelf_create,
  lmy_admin_shelf_delete,
};
