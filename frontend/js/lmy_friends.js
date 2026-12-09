/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 说明：书友页，动态列表由后端接口渲染
 */
(function () {
  'use strict';

  var lmy_list_el = document.getElementById('lmy-post-list');
  if (!lmy_list_el) {
    return;
  }

  function lmy_format_date(lmy_value) {
    var lmy_date = new Date(lmy_value);
    if (isNaN(lmy_date.getTime())) {
      return '';
    }
    var lmy_month = String(lmy_date.getMonth() + 1);
    var lmy_day = String(lmy_date.getDate());
    return lmy_month + '/' + lmy_day;
  }

  function lmy_post_card(lmy_post) {
    var lmy_avatar = window.lmyApi.lmy_image_url(lmy_post.lmy_avatar) || 'images/头像.jpg';
    var lmy_topic = lmy_post.lmy_topic
      ? '<a href="#" class="lmy_post-tag"># ' + window.lmyApi.lmy_escape(lmy_post.lmy_topic) + ' ›</a>'
      : '';

    return (
      '<div class="lmy_post-card">' +
      '<div class="lmy_post-header">' +
      '<div class="lmy_avatar"><img src="' + lmy_avatar + '" alt="用户头像" style="width:100%;height:100%;object-fit:cover;"></div>' +
      '<div class="lmy_post-meta">' +
      '<div class="lmy_post-author">' + window.lmyApi.lmy_escape(lmy_post.lmy_nickname) +
      ' <span class="lmy_post-time">' + lmy_format_date(lmy_post.lmy_created_at) + '</span></div>' +
      '</div>' +
      '</div>' +
      '<div class="lmy_post-content">' + window.lmyApi.lmy_escape(lmy_post.lmy_content) + '</div>' +
      '<div class="lmy_post-tags">' +
      '<a href="#" class="lmy_post-tag">' +
      '<svg class="lmy_post-tag-icon" aria-hidden="true"><use xlink:href="#icon-a-505054309"></use></svg>' +
      '书友 ›</a>' + lmy_topic +
      '</div>' +
      '<div class="lmy_post-footer">' +
      '<a href="#" class="lmy_action-btn"><svg class="lmy_action-icon" aria-hidden="true"><use xlink:href="#icon-zhuanfa"></use></svg></a>' +
      '<a href="#" class="lmy_action-btn"><svg class="lmy_action-icon" aria-hidden="true"><use xlink:href="#icon-xin"></use></svg><span class="lmy_action-count">' + lmy_post.lmy_comment_count + '</span></a>' +
      '<a href="#" class="lmy_action-btn lmy_like-btn' + (Number(lmy_post.lmy_liked) === 1 ? ' lmy_liked' : '') + '" data-lmy-post-id="' + lmy_post.lmy_id + '"><svg class="lmy_action-icon" aria-hidden="true"><use xlink:href="#icon-aixin"></use></svg><span class="lmy_action-count">' + lmy_post.lmy_like_count + '</span></a>' +
      '</div>' +
      '</div>'
    );
  }

  // 点赞 / 取消点赞（事件委托，动态渲染后仍生效）
  lmy_list_el.addEventListener('click', function (lmy_event) {
    var lmy_btn = lmy_event.target.closest('.lmy_like-btn');
    if (!lmy_btn) {
      return;
    }
    lmy_event.preventDefault();

    if (!window.lmyApi.lmy_get_token()) {
      window.location.href = 'login.html';
      return;
    }

    var lmy_post_id = lmy_btn.getAttribute('data-lmy-post-id');
    window.lmyApi.lmy_request('/api/posts/' + lmy_post_id + '/like', { lmy_method: 'POST', lmy_auth: true }).then(function (lmy_result) {
      if (lmy_result.code === 0 && lmy_result.data) {
        lmy_btn.classList.toggle('lmy_liked', Number(lmy_result.data.lmy_liked) === 1);
        var lmy_count = lmy_btn.querySelector('.lmy_action-count');
        if (lmy_count) {
          lmy_count.textContent = lmy_result.data.lmy_like_count;
        }
      } else {
        console.warn('[书友页] 点赞失败：' + lmy_result.msg);
      }
    });
  });

  window.lmyApi.lmy_request('/api/posts', { lmy_auth: true }).then(function (lmy_result) {
    if (lmy_result.code !== 0 || !lmy_result.data) {
      console.error('[书友页] 动态加载失败：' + lmy_result.msg);
      lmy_list_el.innerHTML = '<p class="lmy_empty-tip">动态加载失败，请确认后端服务已启动</p>';
      return;
    }

    var lmy_posts = lmy_result.data.lmy_list || [];
    if (lmy_posts.length === 0) {
      lmy_list_el.innerHTML = '<p class="lmy_empty-tip">还没有书友动态</p>';
      return;
    }

    lmy_list_el.innerHTML = lmy_posts.map(lmy_post_card).join('');
  });
})();
