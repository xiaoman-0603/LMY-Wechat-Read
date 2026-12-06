/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 说明：登录相关控制器
 */
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const lmy_pool = require('../config/lmy_db');

// 生成登录令牌
const lmy_sign_token = (lmy_user) => {
  return jwt.sign(
    { lmy_id: lmy_user.lmy_id, lmy_phone: lmy_user.lmy_phone },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// 返回给前端的安全用户信息（不含密码）
const lmy_to_safe_user = (lmy_user) => ({
  lmy_id: lmy_user.lmy_id,
  lmy_phone: lmy_user.lmy_phone,
  lmy_nickname: lmy_user.lmy_nickname,
  lmy_avatar: lmy_user.lmy_avatar,
  lmy_role: lmy_user.lmy_role || 'user',
  lmy_level: 1,
});

// POST /api/auth/login 手机号 + 密码登录
const lmy_login = async (lmy_req, lmy_res) => {
  const { lmy_phone, lmy_password } = lmy_req.body || {};

  if (!lmy_phone || !lmy_password) {
    return lmy_res.json({ code: 1, msg: '手机号和密码不能为空', data: null });
  }

  try {
    const [lmy_rows] = await lmy_pool.query(
      'SELECT lmy_id, lmy_phone, lmy_nickname, lmy_avatar, lmy_password, lmy_status, lmy_role FROM lmy_user WHERE lmy_phone = ? LIMIT 1',
      [lmy_phone]
    );

    if (lmy_rows.length === 0) {
      return lmy_res.json({ code: 1, msg: '手机号或密码错误', data: null });
    }

    const lmy_user = lmy_rows[0];

    if (lmy_user.lmy_status !== 1) {
      return lmy_res.json({ code: 1, msg: '该账号已被禁用', data: null });
    }

    const lmy_matched = await bcrypt.compare(lmy_password, lmy_user.lmy_password);
    if (!lmy_matched) {
      return lmy_res.json({ code: 1, msg: '手机号或密码错误', data: null });
    }

    return lmy_res.json({
      code: 0,
      msg: '登录成功',
      data: {
        lmy_token: lmy_sign_token(lmy_user),
        lmy_user: lmy_to_safe_user(lmy_user),
      },
    });
  } catch (lmy_err) {
    console.error('[登录失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

// GET /api/auth/me 获取当前登录用户
const lmy_me = async (lmy_req, lmy_res) => {
  try {
    const [lmy_rows] = await lmy_pool.query(
      'SELECT lmy_id, lmy_phone, lmy_nickname, lmy_avatar, lmy_status, lmy_role FROM lmy_user WHERE lmy_id = ? LIMIT 1',
      [lmy_req.lmy_user.lmy_id]
    );

    if (lmy_rows.length === 0) {
      return lmy_res.status(401).json({ code: 401, msg: '账号不存在', data: null });
    }

    return lmy_res.json({ code: 0, msg: '获取成功', data: lmy_to_safe_user(lmy_rows[0]) });
  } catch (lmy_err) {
    console.error('[获取用户失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

module.exports = {
  lmy_login,
  lmy_me,
};
