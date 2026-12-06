/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 说明：个人中心页，根据后端账号数据渲染登录/游客两种状态
 */
(function () {
  'use strict';

  function lmy_set_text(lmy_id, lmy_text) {
    var lmy_el = document.getElementById(lmy_id);
    if (lmy_el) {
      lmy_el.textContent = lmy_text;
    }
  }

  function lmy_show_guest_avatar(lmy_is_guest) {
    var lmy_img = document.getElementById('lmy-profile-avatar');
    var lmy_guest = document.getElementById('lmy-profile-avatar-guest');
    if (lmy_img) {
      lmy_img.hidden = lmy_is_guest;
    }
    if (lmy_guest) {
      lmy_guest.hidden = !lmy_is_guest;
    }
  }

  function lmy_set_badge(lmy_src) {
    var lmy_badge = document.getElementById('lmy-profile-badge');
    if (lmy_badge) {
      lmy_badge.src = lmy_src;
    }
  }

  // 会员状态：已开通显示到期日期，未开通/未登录保持首月特惠
  function lmy_render_vip(lmy_vip) {
    if (!lmy_vip || !lmy_vip.lmy_active) {
      return;
    }

    lmy_set_text('lmy-vip-title', '付费会员');

    var lmy_detail = document.getElementById('lmy-vip-detail');
    if (lmy_detail) {
      lmy_detail.classList.add('lmy_vip-detail-active');
      lmy_detail.textContent = lmy_vip.lmy_days_left <= 0
        ? '今日到期'
        : lmy_vip.lmy_expire_at + ' 到期';
    }
  }

  function lmy_reset_vip() {
    lmy_set_text('lmy-vip-title', '成为付费会员');
    var lmy_detail = document.getElementById('lmy-vip-detail');
    if (lmy_detail) {
      lmy_detail.classList.remove('lmy_vip-detail-active');
      lmy_detail.innerHTML = '首月特惠 <span class="lmy_vip-price">9</span> 元/月';
    }
  }

  // 未登录：游客样态（对应设计图 p1）
  function lmy_render_guest() {
    lmy_set_text('lmy-profile-name', '游客');
    lmy_show_guest_avatar(true);
    lmy_set_badge('images/33.png');
    lmy_reset_vip();

    lmy_set_text('lmy-coin-balance', '0.00');
    lmy_set_text('lmy-welfare-days', '0天');
    lmy_set_text('lmy-gift-coin', '0.00');

    var lmy_login_entry = document.getElementById('lmy-profile-login');
    if (lmy_login_entry) {
      lmy_login_entry.hidden = false;
    }

    lmy_set_text('lmy-rank-note', '本周尚未开始阅读');
    lmy_set_text('lmy-stat-hours', '0');
    lmy_set_text('lmy-stat-minutes', '0');
    lmy_set_text('lmy-stat-month', '本月 0 分钟');
    lmy_set_text('lmy-stat-reading', '暂无在读的书');
    lmy_set_text('lmy-stat-finished', '暂无读完的书');
    lmy_set_text('lmy-stat-notes', '尚未留下笔记');
    lmy_set_text('lmy-stat-subscribe', '尚未上架');
    lmy_set_text('lmy-stat-booklist', '0');
    lmy_set_text('lmy-stat-follow', '0');
    lmy_set_text('lmy-stat-friends', '0');
  }

  // 已登录：使用后端返回的用户资料与统计
  function lmy_render_user(lmy_data) {
    var lmy_user = lmy_data.lmy_user;
    var lmy_stats = lmy_data.lmy_stats;
    var lmy_hours = Math.floor(lmy_stats.lmy_read_minutes / 60);
    var lmy_minutes = lmy_stats.lmy_read_minutes % 60;

    lmy_set_text('lmy-profile-name', lmy_user.lmy_nickname);
    lmy_set_badge('images/2.png');

    var lmy_avatar = document.getElementById('lmy-profile-avatar');
    if (lmy_avatar) {
      lmy_avatar.src = window.lmyApi.lmy_image_url(lmy_user.lmy_avatar) || 'images/头像.jpg';
      lmy_avatar.hidden = false;
    }
    lmy_show_guest_avatar(false);

    var lmy_login_entry = document.getElementById('lmy-profile-login');
    if (lmy_login_entry) {
      lmy_login_entry.hidden = true;
    }

    lmy_set_text('lmy-rank-note', lmy_stats.lmy_week_minutes > 0 ? '本周已阅读 ' + lmy_stats.lmy_week_minutes + ' 分钟' : '本周尚未开始阅读');
    lmy_set_text('lmy-stat-hours', String(lmy_hours));
    lmy_set_text('lmy-stat-minutes', String(lmy_minutes));
    lmy_set_text('lmy-stat-month', '本月 ' + lmy_stats.lmy_week_minutes + ' 分钟');
    lmy_set_text('lmy-stat-reading', lmy_stats.lmy_reading > 0 ? '累计 ' + lmy_stats.lmy_reading + ' 本' : '暂无在读的书');
    lmy_set_text('lmy-stat-finished', lmy_stats.lmy_finished > 0 ? '累计 ' + lmy_stats.lmy_finished + ' 本' : '暂无读完的书');
    lmy_set_text('lmy-stat-notes', lmy_stats.lmy_notes > 0 ? '累计 ' + lmy_stats.lmy_notes + ' 个' : '尚未留下笔记');
    lmy_set_text('lmy-stat-subscribe', '尚未上架');
    lmy_set_text('lmy-stat-booklist', String(lmy_stats.lmy_booklist));
    lmy_set_text('lmy-stat-follow', String(lmy_stats.lmy_follow));
    lmy_set_text('lmy-stat-friends', String(lmy_stats.lmy_friends));
    lmy_set_text('lmy-coin-balance', lmy_stats.lmy_coin);
    lmy_set_text('lmy-welfare-days', lmy_stats.lmy_welfare_days + '天');
    lmy_set_text('lmy-gift-coin', lmy_stats.lmy_gift_coin);
    lmy_render_vip(lmy_data.lmy_vip);

    window.localStorage.setItem('lmy_user', JSON.stringify(lmy_user));
  }

  function lmy_load_profile() {
    if (!window.lmyApi.lmy_get_token()) {
      console.log('[个人中心] 未登录，渲染游客状态');
      lmy_render_guest();
      return;
    }

    window.lmyApi.lmy_request('/api/profile', { lmy_auth: true }).then(function (lmy_result) {
      if (lmy_result.code === 0 && lmy_result.data) {
        lmy_render_user(lmy_result.data);
      } else {
        console.warn('[个人中心] 登录态失效，渲染游客状态：' + lmy_result.msg);
        lmy_render_guest();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', lmy_load_profile);
})();
