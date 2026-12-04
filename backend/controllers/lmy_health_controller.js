/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 */

// 健康检查接口
const lmy_health = (lmy_req, lmy_res) => {
  lmy_res.json({
    code: 0,
    msg: '服务运行正常',
    data: {
      service: 'lmy_wechat_reading_backend',
      serverTime: new Date().toISOString(),
    },
  });
};

module.exports = {
  lmy_health,
};
