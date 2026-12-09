/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 说明：登录页交互（协议弹窗、表单校验、账密登录）
 */
(function () {
  'use strict';

  var lmy_login_view = document.getElementById('lmy-login-view');
  var lmy_form_view = document.getElementById('lmy-form-view');
  var lmy_popup = document.getElementById('lmy-popup');
  var lmy_agree = document.getElementById('lmy-agree');
  var lmy_phone = document.getElementById('lmy-phone');
  var lmy_password = document.getElementById('lmy-password');
  var lmy_phone_error = document.getElementById('lmy-phone-error');
  var lmy_password_error = document.getElementById('lmy-password-error');
  var lmy_form_error = document.getElementById('lmy-form-error');
  var lmy_submit = document.getElementById('lmy-submit');
  var lmy_pending_action = null;

  // ---------- 视图切换 ----------
  function lmy_show_form() {
    lmy_login_view.hidden = true;
    lmy_form_view.hidden = false;
    lmy_phone.focus();
  }

  function lmy_show_home() {
    lmy_form_view.hidden = true;
    lmy_login_view.hidden = false;
    lmy_form_error.textContent = '';
  }

  // ---------- 协议提示弹窗（p2 样式） ----------
  function lmy_open_popup() {
    lmy_popup.hidden = false;
  }

  function lmy_close_popup() {
    lmy_popup.hidden = true;
  }

  // 未勾选协议时先弹窗，同意后继续原操作
  function lmy_require_agreement(lmy_action) {
    if (lmy_agree.checked) {
      lmy_action();
      return;
    }
    console.warn('[登录] 尚未勾选用户协议，弹出提示');
    lmy_pending_action = lmy_action;
    lmy_open_popup();
  }

  // ---------- 表单校验 ----------
  function lmy_validate() {
    var lmy_ok = true;
    var lmy_phone_value = lmy_phone.value.trim();
    var lmy_password_value = lmy_password.value;

    lmy_phone_error.textContent = '';
    lmy_password_error.textContent = '';

    if (!lmy_phone_value) {
      lmy_phone_error.textContent = '请输入手机号';
      lmy_ok = false;
    } else if (!/^1[3-9]\d{9}$/.test(lmy_phone_value)) {
      lmy_phone_error.textContent = '请输入正确的 11 位手机号';
      lmy_ok = false;
    }

    if (!lmy_password_value) {
      lmy_password_error.textContent = '请输入密码';
      lmy_ok = false;
    } else if (lmy_password_value.length < 6) {
      lmy_password_error.textContent = '密码长度不能少于 6 位';
      lmy_ok = false;
    }

    if (!lmy_ok) {
      console.error('[登录] 表单校验未通过');
    }
    return lmy_ok;
  }

  // ---------- 提交登录 ----------
  function lmy_do_login() {
    var lmy_phone_value = lmy_phone.value.trim();
    var lmy_password_value = lmy_password.value;

    lmy_submit.disabled = true;
    lmy_submit.textContent = '登录中...';
    lmy_form_error.textContent = '';

    window.lmyApi
      .lmy_request('/api/auth/login', {
        lmy_method: 'POST',
        lmy_body: { lmy_phone: lmy_phone_value, lmy_password: lmy_password_value },
      })
      .then(function (lmy_result) {
        if (lmy_result.code === 0 && lmy_result.data) {
          window.lmyApi.lmy_set_auth(lmy_result.data.lmy_token, lmy_result.data.lmy_user);
          console.log('[登录成功] 当前用户', lmy_result.data.lmy_user);
          var lmy_redirect = new URLSearchParams(window.location.search).get('lmy_redirect') || '';
          window.location.href = /^[a-z0-9_]+\.html$/i.test(lmy_redirect) ? lmy_redirect : 'shelf.html';
          return;
        }
        console.error('[登录失败]', lmy_result.msg);
        lmy_form_error.textContent = lmy_result.msg || '登录失败，请稍后重试';
        lmy_submit.disabled = false;
        lmy_submit.textContent = '登录';
      });
  }

  function lmy_submit_login() {
    if (!lmy_validate()) {
      return;
    }
    lmy_require_agreement(lmy_do_login);
  }

  // ---------- 事件绑定 ----------
  document.getElementById('lmy-wechat-login').addEventListener('click', function () {
    lmy_require_agreement(lmy_show_form);
  });

  document.getElementById('lmy-wechat-scan').addEventListener('click', function () {
    // 无法接入微信，保持按钮样式，点击后同样使用账密登录
    lmy_require_agreement(lmy_show_form);
  });

  document.getElementById('lmy-account-login').addEventListener('click', lmy_show_form);

  // 直接试用：清除本地登录状态，以游客身份进入
  document.getElementById('lmy-try').addEventListener('click', function () {
    console.log('[登录] 直接试用，清除本地登录状态，以游客身份进入');
    window.lmyApi.lmy_clear_auth();
  });

  document.getElementById('lmy-back').addEventListener('click', lmy_show_home);
  lmy_submit.addEventListener('click', lmy_submit_login);

  document.getElementById('lmy-popup-agree').addEventListener('click', function () {
    lmy_agree.checked = true;
    lmy_close_popup();
    var lmy_action = lmy_pending_action;
    lmy_pending_action = null;
    if (typeof lmy_action === 'function') {
      lmy_action();
    }
  });

  document.getElementById('lmy-popup-cancel').addEventListener('click', function () {
    lmy_pending_action = null;
    lmy_close_popup();
  });

  lmy_popup.addEventListener('click', function (lmy_event) {
    if (lmy_event.target === lmy_popup) {
      lmy_pending_action = null;
      lmy_close_popup();
    }
  });

  lmy_phone.addEventListener('input', function () {
    lmy_phone_error.textContent = '';
    lmy_form_error.textContent = '';
  });

  lmy_password.addEventListener('input', function () {
    lmy_password_error.textContent = '';
    lmy_form_error.textContent = '';
  });

  lmy_password.addEventListener('keydown', function (lmy_event) {
    if (lmy_event.key === 'Enter') {
      lmy_submit_login();
    }
  });
})();
