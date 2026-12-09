/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 说明：书架页，登录后读取后端书架数据，未登录展示空书架引导（对应设计图 p2）
 */
(function () {
  'use strict';

  var lmy_list_el = document.getElementById('lmy-shelf-list');
  var lmy_empty_el = document.getElementById('lmy-shelf-empty');
  var lmy_search_el = document.querySelector('.lmy_search-input');
  var lmy_shelf_books = [];
  var lmy_search_timer = null;
  if (!lmy_list_el || !lmy_empty_el) {
    return;
  }

  function lmy_show_empty() {
    lmy_list_el.hidden = true;
    lmy_empty_el.hidden = false;
  }

  function lmy_render_books(lmy_books) {
    var lmy_html = '';

    lmy_books.forEach(function (lmy_book) {
      lmy_html +=
        '<a class="lmy_book-item" href="reader.html?lmy_id=' + Number(lmy_book.lmy_book_id) + '">' +
        '<div class="lmy_book-cover-wrap">' +
        '<img class="lmy_book-cover" src="' + window.lmyApi.lmy_image_url(lmy_book.lmy_cover) + '" alt="' + window.lmyApi.lmy_escape(lmy_book.lmy_title) + '">' +
        (Number(lmy_book.lmy_finished) === 1 ? '<div class="lmy_finish-tag">读完</div>' : '') +
        '</div>' +
        '<div class="lmy_book-title">' + window.lmyApi.lmy_escape(lmy_book.lmy_title) + '</div>' +
        '</a>';
    });

    lmy_list_el.innerHTML = lmy_html;
    lmy_list_el.hidden = false;
    lmy_empty_el.hidden = true;
  }

  // 在当前账号的书架范围内按书名、作者、分类搜索
  function lmy_apply_search(lmy_value) {
    if (lmy_shelf_books.length === 0) {
      return;
    }

    var lmy_keyword = String(lmy_value || '').trim().toLowerCase();
    var lmy_filtered = lmy_shelf_books.filter(function (lmy_book) {
      if (!lmy_keyword) {
        return true;
      }
      var lmy_title = String(lmy_book.lmy_title || '').toLowerCase();
      var lmy_author = String(lmy_book.lmy_author || '').toLowerCase();
      var lmy_category = String(lmy_book.lmy_category || '').toLowerCase();
      return (
        lmy_title.indexOf(lmy_keyword) !== -1 ||
        lmy_author.indexOf(lmy_keyword) !== -1 ||
        lmy_category.indexOf(lmy_keyword) !== -1
      );
    });

    if (lmy_filtered.length === 0) {
      lmy_list_el.innerHTML = '<p class="lmy_empty-tip">书架里没有找到相关书籍</p>';
      lmy_list_el.hidden = false;
      lmy_empty_el.hidden = true;
      return;
    }

    lmy_render_books(lmy_filtered);
  }

  function lmy_load_shelf() {
    if (!window.lmyApi.lmy_get_token()) {
      console.log('[书架] 未登录，展示空书架引导');
      lmy_shelf_books = [];
      lmy_show_empty();
      return;
    }

    window.lmyApi.lmy_request('/api/shelf', { lmy_auth: true }).then(function (lmy_result) {
      if (lmy_result.code === 0 && lmy_result.data) {
        var lmy_books = lmy_result.data.lmy_list || [];
        lmy_shelf_books = lmy_books;
        if (lmy_books.length === 0) {
          console.log('[书架] 当前账号书架为空');
          lmy_show_empty();
          return;
        }
        lmy_apply_search(lmy_search_el ? lmy_search_el.value : '');
      } else {
        console.warn('[书架] 加载失败，展示空书架：' + lmy_result.msg);
        lmy_shelf_books = [];
        lmy_show_empty();
      }
    });
  }

  // 搜索栏提示书名随机取一本
  function lmy_load_random_placeholder() {
    if (!lmy_search_el) {
      return;
    }

    window.lmyApi.lmy_request('/api/books').then(function (lmy_result) {
      if (lmy_result.code === 0 && lmy_result.data && lmy_result.data.lmy_list.length > 0) {
        var lmy_books = lmy_result.data.lmy_list;
        var lmy_book = lmy_books[Math.floor(Math.random() * lmy_books.length)];
        lmy_search_el.placeholder = lmy_book.lmy_title;
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    lmy_load_shelf();
    lmy_load_random_placeholder();

    if (lmy_search_el) {
      lmy_search_el.addEventListener('input', function () {
        window.clearTimeout(lmy_search_timer);
        lmy_search_timer = window.setTimeout(function () {
          lmy_apply_search(lmy_search_el.value);
        }, 250);
      });
    }
  });
})();
