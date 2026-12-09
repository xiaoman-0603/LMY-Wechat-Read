/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 说明：管理员权限中间件，需在登录鉴权之后使用
 */
const lmy_pool = require('../config/lmy_db');

const lmy_admin = async (lmy_req, lmy_res, lmy_next) => {
  try {
    const [lmy_rows] = await lmy_pool.query(
      'SELECT lmy_role, lmy_status FROM lmy_user WHERE lmy_id = ? LIMIT 1',
      [lmy_req.lmy_user.lmy_id]
    );

    if (lmy_rows.length === 0) {
      return lmy_res.status(401).json({ code: 401, msg: '账号不存在', data: null });
    }

    if (lmy_rows[0].lmy_status !== 1) {
      return lmy_res.status(403).json({ code: 403, msg: '账号已被禁用', data: null });
    }

    if (lmy_rows[0].lmy_role !== 'admin') {
      console.error('[后台拦截] 非管理员访问：' + lmy_req.method + ' ' + lmy_req.originalUrl);
      return lmy_res.status(403).json({ code: 403, msg: '无管理员权限', data: null });
    }

    return lmy_next();
  } catch (lmy_err) {
    console.error('[管理员校验失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

module.exports = lmy_admin;
