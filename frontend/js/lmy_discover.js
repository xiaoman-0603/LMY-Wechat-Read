/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 说明：阅读/发现页，书籍推荐、搜索与阅读数据均由后端接口提供
 */
(function () {
  'use strict';

  var lmy_grid_el = document.getElementById('lmy-recommend-list');
  var lmy_recent_el = document.getElementById('lmy-recent-books');
  var lmy_week_el = document.getElementById('lmy-week-minutes');
  var lmy_search_el = document.querySelector('.lmy_search-input');
  var lmy_books = [];
  var lmy_keyword = '';
  var lmy_search_timer = null;
  var lmy_current_books = [];
  var lmy_flip_timer = null;

  // 洗牌：每次进入页面或换一批都重新随机
  function lmy_shuffle(lmy_list) {
    var lmy_copy = lmy_list.slice();
    for (var lmy_i = lmy_copy.length - 1; lmy_i > 0; lmy_i--) {
      var lmy_j = Math.floor(Math.random() * (lmy_i + 1));
      var lmy_temp = lmy_copy[lmy_i];
      lmy_copy[lmy_i] = lmy_copy[lmy_j];
      lmy_copy[lmy_j] = lmy_temp;
    }
    return lmy_copy;
  }

  // 单本书封（供正面与翻转背面复用）
  function lmy_book_cover_html(lmy_book) {
    var lmy_tag = '';
    if (Number(lmy_book.lmy_rating) >= 9) {
      lmy_tag = '<div class="lmy_book-tag lmy_tag-green">高分神作</div>';
    } else if (Number(lmy_book.lmy_word_count) <= 10) {
      lmy_tag = '<div class="lmy_book-tag lmy_tag-blue">1小时读完</div>';
    }

    return (
      '<div class="lmy_book-cover-wrap">' +
      '<img class="lmy_book-cover" src="' + window.lmyApi.lmy_image_url(lmy_book.lmy_cover) + '" alt="' + window.lmyApi.lmy_escape(lmy_book.lmy_title) + '">' +
      lmy_tag +
      '</div>'
    );
  }

  // 书籍卡片：正面当前书，背面预留给“换一批”翻转使用
  function lmy_book_card(lmy_book) {
    return (
      '<a class="lmy_book-item" href="book_detail.html?lmy_id=' + Number(lmy_book.lmy_id) + '">' +
      '<div class="lmy_flip-inner">' +
      '<div class="lmy_flip-face lmy_flip-face--front">' + lmy_book_cover_html(lmy_book) + '</div>' +
      '<div class="lmy_flip-face lmy_flip-face--back"></div>' +
      '</div>' +
      '</a>'
    );
  }

  function lmy_render_grid() {
    if (lmy_books.length === 0) {
      lmy_grid_el.innerHTML = '<p class="lmy_empty-tip">没有找到相关书籍</p>';
      return;
    }

    var lmy_view;
    if (lmy_keyword) {
      lmy_view = lmy_books;
    } else {
      if (lmy_current_books.length === 0) {
        lmy_current_books = lmy_shuffle(lmy_books).slice(0, 6);
      }
      lmy_view = lmy_current_books;
    }

    lmy_grid_el.innerHTML = lmy_view.map(lmy_book_card).join('');
  }

  function lmy_render_recent(lmy_list) {
    lmy_recent_el.innerHTML = lmy_list
      .map(function (lmy_book) {
        return (
          '<div class="lmy_recent-book-cover">' +
          '<img class="lmy_book-cover" src="' + window.lmyApi.lmy_image_url(lmy_book.lmy_cover) + '" alt="' + window.lmyApi.lmy_escape(lmy_book.lmy_title) + '">' +
          '</div>'
        );
      })
      .join('');
  }

  function lmy_randomize_placeholder() {
    if (!lmy_search_el || lmy_books.length === 0) {
      return;
    }
    var lmy_book = lmy_books[Math.floor(Math.random() * lmy_books.length)];
    lmy_search_el.placeholder = lmy_book.lmy_title;
  }

  function lmy_load_books(lmy_keyword_value) {
    var lmy_url = '/api/books';
    if (lmy_keyword_value) {
      lmy_url += '?lmy_keyword=' + encodeURIComponent(lmy_keyword_value);
    }

    window.lmyApi.lmy_request(lmy_url).then(function (lmy_result) {
      if (lmy_result.code === 0 && lmy_result.data) {
        lmy_books = lmy_result.data.lmy_list || [];
        lmy_randomize_placeholder();
        lmy_render_grid();
      } else {
        console.error('[阅读页] 书籍加载失败：' + lmy_result.msg);
        lmy_grid_el.innerHTML = '<p class="lmy_empty-tip">书籍加载失败，请确认后端服务已启动</p>';
      }
    });
  }

  function lmy_load_personal_data() {
    if (!window.lmyApi.lmy_get_token()) {
      return;
    }

    window.lmyApi.lmy_request('/api/profile', { lmy_auth: true }).then(function (lmy_result) {
      if (lmy_result.code === 0 && lmy_result.data) {
        lmy_week_el.textContent = String(lmy_result.data.lmy_stats.lmy_week_minutes);
      }
    });

    window.lmyApi.lmy_request('/api/shelf', { lmy_auth: true }).then(function (lmy_result) {
      if (lmy_result.code === 0 && lmy_result.data && lmy_result.data.lmy_list.length > 0) {
        lmy_render_recent(lmy_result.data.lmy_list);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    lmy_load_books('');
    lmy_load_personal_data();

    var lmy_refresh_btn = document.getElementById('lmy-refresh-books');
    lmy_refresh_btn.addEventListener('click', function () {
      lmy_refresh_btn.classList.remove('lmy_flash-white');
      void lmy_refresh_btn.offsetWidth;
      lmy_refresh_btn.classList.add('lmy_flash-white');
      lmy_randomize_placeholder();

      if (lmy_flip_timer) {
        return;
      }

      if (lmy_keyword || lmy_books.length === 0) {
        lmy_render_grid();
        return;
      }

      var lmy_next = lmy_shuffle(lmy_books).slice(0, 6);
      var lmy_cards = lmy_grid_el.querySelectorAll('.lmy_book-item');

      if (lmy_cards.length !== 6) {
        lmy_current_books = lmy_next;
        lmy_render_grid();
        return;
      }

      lmy_cards.forEach(function (lmy_card, lmy_index) {
        var lmy_book = lmy_next[lmy_index];
        lmy_card.querySelector('.lmy_flip-face--back').innerHTML = lmy_book_cover_html(lmy_book);
        lmy_card.setAttribute('href', 'book_detail.html?lmy_id=' + Number(lmy_book.lmy_id));
        lmy_card.querySelector('.lmy_flip-inner').classList.add('lmy_flip-active');
      });

      // 翻转结束后落位为新书，再还原成可再次翻转的正面
      lmy_flip_timer = window.setTimeout(function () {
        lmy_current_books = lmy_next;
        lmy_render_grid();
        lmy_flip_timer = null;
      }, 900);
    });

    if (lmy_search_el) {
      lmy_search_el.addEventListener('input', function () {
        window.clearTimeout(lmy_search_timer);
        lmy_search_timer = window.setTimeout(function () {
          window.clearTimeout(lmy_flip_timer);
          lmy_flip_timer = null;
          lmy_keyword = lmy_search_el.value.trim();
          lmy_load_books(lmy_keyword);
        }, 300);
      });
    }
  });
})();
