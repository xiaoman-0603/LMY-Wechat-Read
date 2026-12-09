/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：图书详情页交互：书籍信息、推荐值、书评（默认三条）与热门划线（默认四条）
 */
(function () {
  'use strict';

  var lmy_book_id = Number(new URLSearchParams(window.location.search).get('lmy_id'));

  function lmy_el(lmy_id) {
    return document.getElementById(lmy_id);
  }

  function lmy_escape(lmy_text) {
    return window.lmyApi.lmy_escape(lmy_text);
  }

  function lmy_show_error(lmy_msg) {
    var lmy_loading = lmy_el('lmy-bd-loading');
    lmy_loading.textContent = lmy_msg;
    lmy_loading.hidden = false;
  }

  // ===== 顶部书籍信息 =====
  function lmy_render_book(lmy_book) {
    document.title = lmy_book.lmy_title + ' · 图书详情 | 刘美怡';
    lmy_el('lmy-bd-title').textContent = lmy_book.lmy_title;

    // 国籍与「译」为灰色，作者、译者为蓝色；国籍为「中」或没有译者时只写作者
    var lmy_author_html = '';
    var lmy_is_chinese = lmy_book.lmy_country === '中';
    if (lmy_book.lmy_country && !lmy_is_chinese) {
      lmy_author_html +=
        '<span class="lmy_bd-author-muted">[' + lmy_escape(lmy_book.lmy_country) + ']</span>';
    }
    lmy_author_html +=
      '<span class="lmy_bd-author-name">' + lmy_escape(lmy_book.lmy_author) + '</span>';
    if (!lmy_is_chinese && lmy_book.lmy_translator) {
      lmy_author_html += '<span class="lmy_bd-author-muted"> / </span>';
      lmy_author_html +=
        '<span class="lmy_bd-author-name">' + lmy_escape(lmy_book.lmy_translator) + '</span>';
      lmy_author_html += '<span class="lmy_bd-author-muted"> 译</span>';
    }
    lmy_el('lmy-bd-author').innerHTML = lmy_author_html;

    var lmy_cover = lmy_el('lmy-bd-cover');
    lmy_cover.src = window.lmyApi.lmy_image_url(lmy_book.lmy_cover);
    lmy_cover.alt = lmy_book.lmy_title;

    lmy_el('lmy-bd-intro').textContent = lmy_book.lmy_intro || '暂无简介';
    lmy_el('lmy-bd-words').innerHTML =
      '<span class="lmy_bd-stat-num">' + Number(lmy_book.lmy_word_count).toFixed(1) +
      '</span><span class="lmy_bd-stat-unit">万字</span>';

    var lmy_read_count = Number(lmy_book.lmy_read_count) || 0;
    var lmy_read_num = lmy_read_count >= 10000
      ? (lmy_read_count / 10000).toFixed(1)
      : String(lmy_read_count);
    lmy_el('lmy-bd-readers').innerHTML =
      '<span class="lmy_bd-stat-num">' + lmy_read_num +
      '</span><span class="lmy_bd-stat-unit">' + (lmy_read_count >= 10000 ? '万人' : '人') + '</span>';

    var lmy_reader_url = 'reader.html?lmy_id=' + lmy_book_id;
    lmy_el('lmy-bd-cover-link').href = lmy_reader_url;
    lmy_el('lmy-bd-read-btn').href = lmy_reader_url;

    lmy_el('lmy-bd-content').hidden = false;
    lmy_el('lmy-bd-loading').hidden = true;
  }

  // ===== 微信读书推荐值 =====
  function lmy_render_rating(lmy_book) {
    var lmy_rating = Math.min(10, Math.max(0, Number(lmy_book.lmy_rating) || 0));
    var lmy_total = 408;
    var lmy_rec = Math.round(lmy_rating * 10);
    var lmy_mid = Math.round((100 - lmy_rec) * 0.75);
    var lmy_bad = 100 - lmy_rec - lmy_mid;

    lmy_el('lmy-bd-score').textContent = (lmy_rating * 10).toFixed(1) + '%';
    lmy_el('lmy-bd-bar-rec').style.width = lmy_rec + '%';
    lmy_el('lmy-bd-bar-mid').style.width = lmy_mid + '%';
    lmy_el('lmy-bd-bar-bad').style.width = lmy_bad + '%';

    var lmy_rec_count = Math.round((lmy_total * lmy_rating) / 10);
    var lmy_mid_count = Math.round((lmy_total - lmy_rec_count) * 0.85);
    var lmy_bad_count = lmy_total - lmy_rec_count - lmy_mid_count;

    var lmy_fixed_chips = [
      '全部(' + lmy_total + ')',
      '推荐(' + lmy_rec_count + ')',
      '一般(' + lmy_mid_count + ')',
      '不行(' + lmy_bad_count + ')'
    ];

    // 额外标签按书区分，样式统一；只有这一行可横向滑动
    var lmy_extra_tag_map = {
      1: ['科幻经典(31)', '人性思考(24)', '成长(18)', '悲剧结局(12)'],
      2: ['家族纠葛(22)', '爱恨(17)', '心理描写(14)', '宗教(8)'],
      3: ['乡愁(35)', '散文诗(27)', '回忆(16)', '文字之美(11)'],
      4: ['克制之爱(26)', '信仰(19)', '悲剧(13)', '经典(9)'],
      5: ['细腻唯美(28)', '悲剧人物(13)', '心生哀愁(12)', '悲剧故事(9)'],
      6: ['夏日(21)', '孤独(18)', '色彩(15)', '自我救赎(10)'],
      7: ['复仇(33)', '荒原(24)', '爱情(20)', '家族(14)'],
      8: ['现实(19)', '女性(16)', '孤独(12)', '短篇(8)'],
      9: ['夏天(23)', '哲思(18)', '苦难(13)', '希望(10)']
    };
    var lmy_extra_chips = lmy_extra_tag_map[lmy_book_id] || [
      '文学经典(28)',
      '人物命运(19)',
      '情感共鸣(15)',
      '值得一读(9)'
    ];

    function lmy_render_chips(lmy_id, lmy_list) {
      lmy_el(lmy_id).innerHTML = lmy_list
        .map(function (lmy_text) {
          return '<span class="lmy_bd-chip">' + lmy_escape(lmy_text) + '</span>';
        })
        .join('');
    }

    lmy_render_chips('lmy-bd-chips-fixed', lmy_fixed_chips);
    lmy_render_chips('lmy-bd-chips-extra', lmy_extra_chips);
  }

  // ===== 书评 =====
  function lmy_avatar_html(lmy_user) {
    if (lmy_user.lmy_avatar) {
      return (
        '<img class="lmy_bd-avatar" src="' +
        window.lmyApi.lmy_image_url(lmy_user.lmy_avatar) +
        '" alt="">'
      );
    }
    return (
      '<span class="lmy_bd-avatar">' +
      lmy_escape(String(lmy_user.lmy_nickname || '书').slice(0, 1)) +
      '</span>'
    );
  }

  function lmy_review_card(lmy_review, lmy_index) {
    var lmy_badge = Number(lmy_review.lmy_recommend) === 1 ? '读完推荐' : '读过';
    return (
      '<article class="lmy_bd-review-card"' + (lmy_index >= 3 ? ' hidden' : '') + '>' +
      '<div class="lmy_bd-review-head">' +
      lmy_avatar_html(lmy_review) +
      '<span class="lmy_bd-review-name">' + lmy_escape(lmy_review.lmy_nickname) + '</span>' +
      '<span class="lmy_bd-review-badge">' + lmy_badge + '</span>' +
      '</div>' +
      '<p class="lmy_bd-review-text">' + lmy_escape(lmy_review.lmy_content) + '</p>' +
      '<div class="lmy_bd-review-foot">' +
      '<button type="button">' +
      '<svg aria-hidden="true"><use xlink:href="#icon-aixin"></use></svg>' +
      '<span>' + Number(lmy_review.lmy_like_count || 0) + '</span>' +
      '</button>' +
      '<button type="button" aria-label="回复">' +
      '<svg class="lmy_bd-reply-icon" viewBox="0 0 24 24" aria-hidden="true">' +
      '<path d="M4 5h16v11H9l-5 4z"></path>' +
      '</svg>' +
      '<span>' + Number(lmy_review.lmy_comment_count || 0) + '</span>' +
      '</button>' +
      '</div>' +
      '</article>'
    );
  }

  function lmy_render_reviews(lmy_list) {
    lmy_el('lmy-bd-reviews').innerHTML = lmy_list.map(lmy_review_card).join('');

    var lmy_more = lmy_el('lmy-bd-review-more');
    if (lmy_list.length <= 3) {
      lmy_more.hidden = true;
      return;
    }

    lmy_more.hidden = false;
    lmy_more.textContent = '查看更多精彩点评';
    lmy_more.onclick = function () {
      var lmy_cards = lmy_el('lmy-bd-reviews').querySelectorAll('.lmy_bd-review-card');
      var lmy_expand = lmy_more.textContent.indexOf('更多') !== -1;
      for (var lmy_i = 3; lmy_i < lmy_cards.length; lmy_i++) {
        lmy_cards[lmy_i].hidden = !lmy_expand;
      }
      lmy_more.textContent = lmy_expand ? '收起精彩点评' : '查看更多精彩点评';
    };
  }

  // ===== 热门划线：默认展示四条，其余通过按钮展开 =====
  function lmy_render_quotes(lmy_list) {
    if (lmy_list.length === 0) {
      lmy_el('lmy-bd-quote-scroll').innerHTML =
        '<p class="lmy_bd-loading">暂无热门划线</p>';
      return;
    }

    lmy_el('lmy-bd-quote-scroll').innerHTML = lmy_list
      .map(function (lmy_quote, lmy_index) {
        return (
          '<article class="lmy_bd-quote-card"' + (lmy_index >= 4 ? ' hidden' : '') + '>' +
          '<p class="lmy_bd-quote-text">' + lmy_escape(lmy_quote.lmy_text) + '</p>' +
          '<span class="lmy_bd-quote-foot">' + Number(lmy_quote.lmy_people) + '人划线</span>' +
          '</article>'
        );
      })
      .join('');

    var lmy_more = lmy_el('lmy-bd-quote-more');
    if (lmy_list.length <= 4) {
      lmy_more.hidden = true;
      return;
    }

    lmy_more.hidden = false;
    lmy_more.textContent = '查看全部 ' + lmy_list.length + ' 个热门划线';
    lmy_more.onclick = function () {
      var lmy_cards = lmy_el('lmy-bd-quote-scroll').querySelectorAll('.lmy_bd-quote-card');
      var lmy_expand = lmy_more.textContent.indexOf('查看全部') !== -1;
      for (var lmy_i = 4; lmy_i < lmy_cards.length; lmy_i++) {
        lmy_cards[lmy_i].hidden = !lmy_expand;
      }
      lmy_more.textContent = lmy_expand
        ? '收起热门划线'
        : '查看全部 ' + lmy_list.length + ' 个热门划线';
    };
  }

  // ===== 书架状态与我的阅读进度 =====
  var lmy_in_shelf = false;

  function lmy_set_shelf_state(lmy_state) {
    lmy_in_shelf = lmy_state;
    var lmy_bottom = lmy_el('lmy-bd-bottom');
    if (lmy_state) {
      lmy_bottom.classList.add('lmy_bd-in-shelf');
    } else {
      lmy_bottom.classList.remove('lmy_bd-in-shelf');
    }
  }

  function lmy_toggle_shelf() {
    if (!window.lmyApi.lmy_get_token()) {
      window.location.href = 'login.html';
      return;
    }

    var lmy_target = !lmy_in_shelf;
    var lmy_btn_add = lmy_el('lmy-bd-shelf-add');
    var lmy_btn_icon = lmy_el('lmy-bd-shelf-icon');
    lmy_btn_add.disabled = true;
    lmy_btn_icon.disabled = true;

    var lmy_options = lmy_target
      ? { lmy_auth: true, lmy_method: 'POST', lmy_body: { lmy_book_id: lmy_book_id } }
      : { lmy_auth: true, lmy_method: 'DELETE' };

    window.lmyApi
      .lmy_request(lmy_target ? '/api/shelf' : '/api/shelf/' + lmy_book_id, lmy_options)
      .then(function (lmy_result) {
        lmy_btn_add.disabled = false;
        lmy_btn_icon.disabled = false;

        if (lmy_result.code !== 0) {
          console.error('[书架操作失败]', lmy_result.msg);
          return;
        }
        lmy_set_shelf_state(lmy_target);
      });
  }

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

      lmy_set_shelf_state(true);

      var lmy_progress = Math.max(0, Math.min(100, Number(lmy_item.lmy_progress)));
      lmy_el('lmy-bd-progress').innerHTML =
        '<span class="lmy_bd-stat-num">' + lmy_progress.toFixed(0) +
        '</span><span class="lmy_bd-stat-unit">%</span>';
      lmy_el('lmy-bd-progress-sub').textContent = '已读到';
    });
  }

  lmy_el('lmy-bd-shelf-add').addEventListener('click', lmy_toggle_shelf);
  lmy_el('lmy-bd-shelf-icon').addEventListener('click', lmy_toggle_shelf);

  // 第一个按钮：进入 AI 问书页
  lmy_el('lmy-bd-ai').addEventListener('click', function () {
    if (!lmy_book_id) {
      return;
    }
    window.location.href = 'ai.html?lmy_id=' + lmy_book_id;
  });

  lmy_el('lmy-bd-back').addEventListener('click', function () {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = 'discover.html';
    }
  });

  document.addEventListener('DOMContentLoaded', function () {
    window.setTimeout(function () {
      lmy_el('lmy-bd-bottom').classList.remove('lmy_bd-no-anim');
    }, 500);

    if (!lmy_book_id) {
      lmy_show_error('缺少书籍参数，请从发现页进入');
      return;
    }

    window.lmyApi.lmy_request('/api/books/' + lmy_book_id).then(function (lmy_result) {
      if (lmy_result.code !== 0 || !lmy_result.data) {
        lmy_show_error(lmy_result.msg || '书籍加载失败');
        return;
      }
      lmy_render_book(lmy_result.data);
      lmy_render_rating(lmy_result.data);
      lmy_load_progress();
    });

    window.lmyApi.lmy_request('/api/books/' + lmy_book_id + '/reviews').then(function (lmy_result) {
      if (lmy_result.code === 0 && lmy_result.data) {
        lmy_render_reviews(lmy_result.data.lmy_list || []);
      }
    });

    window.lmyApi
      .lmy_request('/api/books/' + lmy_book_id + '/quotes')
      .then(function (lmy_result) {
        if (lmy_result.code !== 0 || !lmy_result.data) {
          return;
        }
        var lmy_list = lmy_result.data.lmy_list || [];
        lmy_render_quotes(lmy_list);
        if (lmy_list.length > 0) {
          lmy_el('lmy-bd-tagline').textContent = lmy_list[0].lmy_text;
        }
      });
  });
})();
