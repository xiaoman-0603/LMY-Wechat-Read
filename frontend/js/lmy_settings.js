/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
 * 说明：设置页逻辑，开关状态本地保存，退出登录返回登录页
 */
(function () {
  'use strict';

  var lmy_store_key = 'lmy_settings';
  var lmy_state = {};

  try {
    lmy_state = JSON.parse(window.localStorage.getItem(lmy_store_key)) || {};
  } catch (lmy_err) {
    console.error('[设置] 本地设置读取失败', lmy_err);
    lmy_state = {};
  }

  function lmy_save_state() {
    window.localStorage.setItem(lmy_store_key, JSON.stringify(lmy_state));
  }

  function lmy_set_switch(lmy_row, lmy_on) {
    lmy_row.classList.toggle('lmy_setting-on', lmy_on);
    lmy_row.setAttribute('aria-checked', lmy_on ? 'true' : 'false');
  }

  var lmy_rows = document.querySelectorAll('[data-lmy-toggle]');
  for (var lmy_i = 0; lmy_i < lmy_rows.length; lmy_i++) {
    (function (lmy_row) {
      var lmy_key = lmy_row.getAttribute('data-lmy-toggle');
      var lmy_default = lmy_row.getAttribute('data-lmy-default') === '1';
      var lmy_on = Object.prototype.hasOwnProperty.call(lmy_state, lmy_key)
        ? Boolean(lmy_state[lmy_key])
        : lmy_default;

      lmy_set_switch(lmy_row, lmy_on);

      lmy_row.addEventListener('click', function () {
        lmy_on = !lmy_row.classList.contains('lmy_setting-on');
        lmy_set_switch(lmy_row, lmy_on);
        lmy_state[lmy_key] = lmy_on;
        lmy_save_state();
      });
    })(lmy_rows[lmy_i]);
  }

  var lmy_logout = document.getElementById('lmy-setting-logout');
  if (lmy_logout) {
    lmy_logout.addEventListener('click', function () {
      window.lmyApi.lmy_clear_auth();
      window.location.href = 'login.html';
    });
  }
})();
