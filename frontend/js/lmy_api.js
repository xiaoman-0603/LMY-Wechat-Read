/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 说明：前端接口封装、登录状态管理与通用工具
 */
(function () {
  'use strict';

  var lmy_token_key = 'lmy_token';
  var lmy_user_key = 'lmy_user';

  function lmy_get_token() {
    return window.localStorage.getItem(lmy_token_key) || '';
  }

  function lmy_get_user() {
    var lmy_raw = window.localStorage.getItem(lmy_user_key);
    if (!lmy_raw) {
      return null;
    }
    try {
      return JSON.parse(lmy_raw);
    } catch (lmy_err) {
      console.error('[登录状态] 本地用户信息解析失败', lmy_err);
      return null;
    }
  }

  function lmy_set_auth(lmy_token, lmy_user) {
    window.localStorage.setItem(lmy_token_key, lmy_token);
    window.localStorage.setItem(lmy_user_key, JSON.stringify(lmy_user));
  }

  function lmy_clear_auth() {
    window.localStorage.removeItem(lmy_token_key);
    window.localStorage.removeItem(lmy_user_key);
  }

  // 统一请求封装：自动携带 token，并输出接口响应
  async function lmy_request(lmy_path, lmy_options) {
    var lmy_opts = lmy_options || {};
    var lmy_headers = { 'Content-Type': 'application/json' };
    var lmy_token = lmy_get_token();

    if (lmy_opts.lmy_auth && lmy_token) {
      lmy_headers.Authorization = 'Bearer ' + lmy_token;
    }

    var lmy_fetch_options = {
      method: lmy_opts.lmy_method || 'GET',
      headers: lmy_headers,
    };

    if (lmy_opts.lmy_body) {
      lmy_fetch_options.body = JSON.stringify(lmy_opts.lmy_body);
    }

    try {
      var lmy_response = await fetch(lmy_path, lmy_fetch_options);
      var lmy_data = await lmy_response.json();
      console.log('[接口响应] ' + lmy_path, lmy_data);

      if (lmy_response.status === 401) {
        lmy_clear_auth();
      }
      return lmy_data;
    } catch (lmy_err) {
      console.error('[接口请求失败] ' + lmy_path, lmy_err);
      return { code: -1, msg: '网络请求失败，请确认后端服务已启动', data: null };
    }
  }

  // 图片路径补全：数据库存文件名，页面统一走 images/
  function lmy_image_url(lmy_name) {
    if (!lmy_name) {
      return '';
    }
    if (lmy_name.indexOf('images/') === 0 || lmy_name.indexOf('http') === 0) {
      return lmy_name;
    }
    return 'images/' + lmy_name;
  }

  // 防止后端文本直接拼接到 HTML 时破坏结构
  function lmy_escape(lmy_text) {
    return String(lmy_text == null ? '' : lmy_text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // 主页面底部导航：按下微微放大，松开恢复，再执行跳转
  document.addEventListener('pointerdown', function (lmy_event) {
    var lmy_link = lmy_event.target.closest ? lmy_event.target.closest('.lmy_glass-page .lmy_bottom-nav a') : null;
    if (!lmy_link) {
      return;
    }
    var lmy_nav = lmy_link.closest('.lmy_bottom-nav');
    if (lmy_nav) {
      lmy_nav.classList.add('lmy_nav-press');
    }
  });

  function lmy_release_nav() {
    var lmy_navs = document.querySelectorAll('.lmy_bottom-nav.lmy_nav-press');
    for (var lmy_i = 0; lmy_i < lmy_navs.length; lmy_i++) {
      lmy_navs[lmy_i].classList.remove('lmy_nav-press');
    }
  }

  document.addEventListener('pointerup', lmy_release_nav);
  document.addEventListener('pointercancel', lmy_release_nav);

  document.addEventListener('click', function (lmy_event) {
    var lmy_link = lmy_event.target.closest ? lmy_event.target.closest('.lmy_glass-page .lmy_bottom-nav a') : null;
    if (!lmy_link) {
      return;
    }

    var lmy_nav = lmy_link.closest('.lmy_bottom-nav');
    if (!lmy_nav) {
      return;
    }

    lmy_event.preventDefault();
    lmy_nav.classList.remove('lmy_nav-press');

    if (lmy_link.classList.contains('lmy_active')) {
      return;
    }

    var lmy_href = lmy_link.getAttribute('href');
    if (lmy_href) {
      window.setTimeout(function () {
        window.location.href = lmy_href;
      }, 300);
    }
  });

  window.lmyApi = {
    lmy_get_token: lmy_get_token,
    lmy_get_user: lmy_get_user,
    lmy_set_auth: lmy_set_auth,
    lmy_clear_auth: lmy_clear_auth,
    lmy_request: lmy_request,
    lmy_image_url: lmy_image_url,
    lmy_escape: lmy_escape,
  };
})();
