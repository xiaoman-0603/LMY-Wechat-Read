/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 说明：个人中心控制器（需要登录）
 */
const lmy_pool = require('../config/lmy_db');

// 由开通日期和会员类型计算到期日期（月卡 30 天、年卡 365 天）
const lmy_build_vip = (lmy_user) => {
  if (!lmy_user.lmy_vip_type || !lmy_user.lmy_vip_start_at) {
    return {
      lmy_active: 0,
      lmy_type: null,
      lmy_start_at: null,
      lmy_expire_at: null,
      lmy_days_left: 0,
    };
  }

  const lmy_days = lmy_user.lmy_vip_type === 'year' ? 365 : 30;
  const lmy_parts = lmy_user.lmy_vip_start_at.split('-').map(Number);
  const lmy_start_utc = Date.UTC(lmy_parts[0], lmy_parts[1] - 1, lmy_parts[2]);
  const lmy_expire_utc = lmy_start_utc + lmy_days * 24 * 60 * 60 * 1000;
  const lmy_expire_date = new Date(lmy_expire_utc);

  const lmy_expire_at =
    lmy_expire_date.getUTCFullYear() + '-' +
    String(lmy_expire_date.getUTCMonth() + 1).padStart(2, '0') + '-' +
    String(lmy_expire_date.getUTCDate()).padStart(2, '0');

  const lmy_now = new Date();
  const lmy_today_utc = Date.UTC(lmy_now.getFullYear(), lmy_now.getMonth(), lmy_now.getDate());
  const lmy_days_left = Math.round((lmy_expire_utc - lmy_today_utc) / (24 * 60 * 60 * 1000));

  return {
    lmy_active: lmy_days_left >= 0 ? 1 : 0,
    lmy_type: lmy_user.lmy_vip_type,
    lmy_start_at: lmy_user.lmy_vip_start_at,
    lmy_expire_at,
    lmy_days_left,
  };
};

// GET /api/profile 当前登录用户的资料与阅读统计
const lmy_profile = async (lmy_req, lmy_res) => {
  try {
    const lmy_user_id = lmy_req.lmy_user.lmy_id;
    const [lmy_users] = await lmy_pool.query(
      `SELECT lmy_id, lmy_phone, lmy_nickname, lmy_avatar, lmy_read_minutes, lmy_week_minutes,
              lmy_note_count, lmy_vip_type, DATE_FORMAT(lmy_vip_start_at, '%Y-%m-%d') AS lmy_vip_start_at,
              lmy_coin_balance, lmy_welfare_days, lmy_gift_coin,
              lmy_booklist_count, lmy_follow_count, lmy_friend_count
         FROM lmy_user WHERE lmy_id = ? LIMIT 1`,
      [lmy_user_id]
    );

    if (lmy_users.length === 0) {
      return lmy_res.status(401).json({ code: 401, msg: '账号不存在', data: null });
    }

    const [lmy_counts] = await lmy_pool.query(
      'SELECT SUM(lmy_finished = 1) AS lmy_finished, SUM(lmy_finished = 0) AS lmy_reading FROM lmy_shelf WHERE lmy_user_id = ?',
      [lmy_user_id]
    );

    const lmy_user = lmy_users[0];
    return lmy_res.json({
      code: 0,
      msg: '获取成功',
      data: {
        lmy_user: {
          lmy_id: lmy_user.lmy_id,
          lmy_phone: lmy_user.lmy_phone,
          lmy_nickname: lmy_user.lmy_nickname,
          lmy_avatar: lmy_user.lmy_avatar,
        },
        lmy_vip: lmy_build_vip(lmy_user),
        lmy_stats: {
          lmy_reading: Number(lmy_counts[0].lmy_reading || 0),
          lmy_finished: Number(lmy_counts[0].lmy_finished || 0),
          lmy_notes: Number(lmy_user.lmy_note_count || 0),
          lmy_subscribe: 0,
          lmy_read_minutes: Number(lmy_user.lmy_read_minutes || 0),
          lmy_week_minutes: Number(lmy_user.lmy_week_minutes || 0),
          lmy_booklist: Number(lmy_user.lmy_booklist_count || 0),
          lmy_follow: Number(lmy_user.lmy_follow_count || 0),
          lmy_friends: Number(lmy_user.lmy_friend_count || 0),
          lmy_coin: Number(lmy_user.lmy_coin_balance || 0).toFixed(2),
          lmy_welfare_days: Number(lmy_user.lmy_welfare_days || 0),
          lmy_gift_coin: Number(lmy_user.lmy_gift_coin || 0).toFixed(2),
        },
      },
    });
  } catch (lmy_err) {
    console.error('[个人中心失败]', lmy_err.message);
    return lmy_res.status(500).json({ code: 1, msg: '服务器内部错误', data: null });
  }
};

module.exports = {
  lmy_profile,
};
