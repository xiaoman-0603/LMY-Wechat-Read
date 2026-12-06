/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 说明：图书详情页交互：读取书籍详情，登录后展示该书在书架中的阅读进度
 */
(function () {
  'use strict';

  var lmy_book_id = Number(new URLSearchParams(window.location.search).get('lmy_id'));

  function lmy_el(lmy_id) {
    return document.getElementById(lmy_id);
  }

  function lmy_show_error(lmy_msg) {
    lmy_el('lmy-detail-loading').textContent = lmy_msg;
    lmy_el('lmy-detail-loading').hidden = false;
  }

  function lmy_render_book(lmy_book) {
    lmy_el('lmy-detail-cover').src = window.lmyApi.lmy_image_url(lmy_book.lmy_cover);
    lmy_el('lmy-detail-cover').alt = lmy_book.lmy_title;
    lmy_el('lmy-detail-title').textContent = lmy_book.lmy_title;
    lmy_el('lmy-detail-author').textContent = lmy_book.lmy_author;
    lmy_el('lmy-detail-rating').textContent = Number(lmy_book.lmy_rating).toFixed(1);

    lmy_el('lmy-detail-tags').innerHTML =
      '<span class="lmy_detail-tag">' + window.lmyApi.lmy_escape(lmy_book.lmy_category) + '</span>' +
      '<span class="lmy_detail-tag">' + Number(lmy_book.lmy_word_count).toFixed(1) + ' 万字</span>';

    lmy_el('lmy-detail-intro').textContent = lmy_book.lmy_intro || '暂无简介';
    lmy_el('lmy-detail-section').hidden = false;
    lmy_el('lmy-detail-hero').hidden = false;
    lmy_el('lmy-detail-loading').hidden = true;
  }

  // 已登录时读取书架，展示当前书籍的阅读进度
  function lmy_load_progress() {
    if (!window.lmyApi.lmy_get_token()) {
      return;
    }

    window.lmyApi.lmy_request('/api/shelf', { lmy_auth: true }).then(function (lmy_result) {
      if (lmy_result.code !== 0 || !lmy_result.data) {
        return;
      }

      var lmy_item = (lmy_result.data.lmy_list || []).filter(function (lmy_row) {
        return Number(lmy_row.lmy_book_id) === lmy_book_id;
      })[0];

      if (!lmy_item) {
        return;
      }

      var lmy_progress = Math.max(0, Math.min(100, Number(lmy_item.lmy_progress)));
      lmy_el('lmy-detail-progress-text').textContent = lmy_progress.toFixed(0) + '%';
      lmy_el('lmy-detail-progress-fill').style.width = lmy_progress + '%';
      lmy_el('lmy-detail-progress').hidden = false;
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!lmy_book_id) {
      lmy_show_error('缺少书籍参数，请从阅读页进入');
      return;
    }

    window.lmyApi.lmy_request('/api/books/' + lmy_book_id).then(function (lmy_result) {
      if (lmy_result.code !== 0 || !lmy_result.data) {
        lmy_show_error(lmy_result.msg || '书籍加载失败');
        return;
      }
      lmy_render_book(lmy_result.data);
      lmy_load_progress();
    });
  });
})();
