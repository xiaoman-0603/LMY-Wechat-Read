/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 说明：登录鉴权中间件，校验 Authorization: Bearer <token>
 */
const jwt = require('jsonwebtoken');

const lmy_auth = (lmy_req, lmy_res, lmy_next) => {
  const lmy_header = lmy_req.headers.authorization || '';
  const lmy_token = lmy_header.startsWith('Bearer ') ? lmy_header.slice(7) : '';

  if (!lmy_token) {
    console.error('[鉴权失败] 未携带 token');
    return lmy_res.status(401).json({ code: 401, msg: '未登录或登录已过期', data: null });
  }

  try {
    lmy_req.lmy_user = jwt.verify(lmy_token, process.env.JWT_SECRET);
    return lmy_next();
  } catch (lmy_err) {
    console.error('[鉴权失败] token 无效:', lmy_err.message);
    return lmy_res.status(401).json({ code: 401, msg: '未登录或登录已过期', data: null });
  }
};

module.exports = lmy_auth;
