/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
 * 说明：阅读时长控制器（需要登录），进入阅读页后按分钟累计
 */
const lmy_pool = require('../config/lmy_db');

// POST /api/reading/record 记录本次阅读时长（分钟）
const lmy_reading_record = async (lmy_req, lmy_res) => {
  try {
    const lmy_user_id = lmy_req.lmy_user.lmy_id;
    const lmy_minutes = Math.floor(Number(lmy_req.body.lmy_minutes));

    if (!Number.isFinite(lmy_minutes) || lmy_minutes <= 0) {
      return lmy_res.status(400).json({ code: 1, msg: '阅读时长参数不合法', data: null });
    }

    // 单次最多按 600 分钟累计，避免异常参数刷数据
    const lmy_add = Math.min(lmy_minutes, 600);

    await lmy_pool.query(
      `UPDATE lmy_user
       SET lmy_read_minutes = lmy_read_minutes + ?,
           lmy_week_minutes = lmy_week_minutes + ?
       WHERE lmy_id = ?`,
      [lmy_add, lmy_add, lmy_user_id]
    );

    const [lmy_rows] = await lmy_pool.query(
      'SELECT lmy_read_minutes, lmy_week_minutes FROM lmy_user WHERE lmy_id = ? LIMIT 1',
      [lmy_user_id]
    );

    const lmy_row = lmy_rows[0] || {};

    return lmy_res.json({
      code: 0,
      msg: '阅读时长已记录',
      data: {
        lmy_added: lmy_add,
        lmy_read_minutes: lmy_row.lmy_read_minutes || 0,
        lmy_week_minutes: lmy_row.lmy_week_minutes || 0,
      },
    });
  } catch (lmy_err) {
    console.error('[记录阅读时长失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

module.exports = {
  lmy_reading_record,
};
