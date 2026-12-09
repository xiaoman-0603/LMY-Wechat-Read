/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-06 | 大模型：DeepSeek-V4.1-Flash
 * 说明：阅读页逻辑，字号设置、按页分页翻动、段评面板与工具栏交互
 */
(function () {
  'use strict';

  var lmy_page_el = document.getElementById('lmy-reader-page');
  var lmy_scroll_el = document.getElementById('lmy-reader-scroll');
  var lmy_back_el = document.getElementById('lmy-reader-back');
  var lmy_settings_el = document.getElementById('lmy-reader-settings');
  var lmy_font_btn_el = document.getElementById('lmy-reader-font-btn');
  var lmy_font_value_el = document.getElementById('lmy-font-value');
  var lmy_font_minus_el = document.getElementById('lmy-font-minus');
  var lmy_font_plus_el = document.getElementById('lmy-font-plus');
  var lmy_margin_seg_el = document.getElementById('lmy-margin-segment');
  var lmy_lineheight_seg_el = document.getElementById('lmy-lineheight-segment');
  var lmy_indent_btn_el = document.getElementById('lmy-indent-btn');
  var lmy_quote_mask_el = document.getElementById('lmy-quote-mask');
  var lmy_quote_panel_el = document.getElementById('lmy-quote-panel');
  var lmy_quote_text_el = document.getElementById('lmy-quote-text');
  var lmy_quote_count_el = document.getElementById('lmy-quote-count');
  var lmy_quote_toggle_el = document.getElementById('lmy-quote-toggle');
  var lmy_quote_comments_el = document.getElementById('lmy-quote-comments');
  var lmy_quote_close_el = document.getElementById('lmy-quote-close');

  // 已提供的试读页内容（春雪·第五章）
  var lmy_excerpts = {
    5: {
      chapter: '五',
      startPage: 45,
      totalPages: 476,
      paragraphs: [
        '新制的木盆盛满水，置于庭院之中，使月亮映入水里，摆上各种供品。十五岁那年夏季这天要是碰上阴雨天，就预示着一生都是厄运。',
        '听到父母一席话，清显心中清晰地浮现出当年那个夜晚的情景。',
        '夜露瀼瀼、虫声唧唧的草地中央，放着储满清水的新制木盆，他身穿印着家徽的礼服，站在父母之间。特意关掉灯火的庭院，圆形木盆的水面映着周围的树木和远方的屋脊以及红叶山，将这些富于凹凸的景物紧缩而统括为一体。这只明净的桧木板箍成的水盆边缘，既是这个世界的终结，又是另一世界入口的起点。正因为关系着祝贺自己十五岁时的吉凶，所以对于清显来说，那仿佛就是自己灵魂的造型，赤裸裸摆在露水淋漓的草地上。这木盆的内缘展露着自己的内心，外缘则是自己外部的开始……',
        '没有人出声，满院子的虫鸣显得格外聒耳。眼睛一个劲儿盯着水盆中央。起初，盆里的水是黑的，闭锁在海藻般的云层里。海藻渐渐弥散了，渗透着微微的光亮，旋即又消泯了。',
        '长久的等待，不一会儿，凝结在水里的模糊的黑暗破裂了，小巧而明丽的满月出现于水盆的正中。人们欢声四起，母亲放下心来，这才摇动扇子，驱赶衣裾边的蚊子。',
        '但是，这面灵魂的捕网网眼粗大，一度捕到的蝴蝶，会不会又立即飞走呢？十五岁的他，却及早地害怕丧失。一旦得到又害怕丧失，这种心情成为这位少年性格的特征。既然获得月亮，今后如果住在没有月亮的世界，那是多么令人恐怖的事情。尽管他憎恨那月亮……'
      ],
      highlights: [
        {
          id: 'basin',
          text: '这只明净的桧木板箍成的水盆边缘，既是这个世界的终结，又是另一世界入口的起点。'
        },
        {
          id: 'butterfly',
          text: '但是，这面灵魂的捕网网眼粗大，一度捕到的蝴蝶，会不会又立即飞走呢？十五岁的他，却及早地害怕丧失。一旦得到又害怕丧失，这种心情成为这位少年性格的特征。'
        }
      ]
    }
  };

  var lmy_quotes = {
    basin: {
      text: '这只明净的桧木板箍成的水盆边缘，既是这个世界的终结，又是另一世界入口的起点。',
      people: 32
    },
    butterfly: {
      text: '但是，这面灵魂的捕网网眼粗大，一度捕到的蝴蝶，会不会又立即飞走呢？十五岁的他，却及早地害怕丧失。一旦得到又害怕丧失，这种心情成为这位少年性格的特征。',
      people: 80
    }
  };

  var lmy_font_size = 17;
  var lmy_margin = 32;
  var lmy_line_height = 1.95;
  var lmy_current_config = null;
  var lmy_resize_timer = null;
  var lmy_wheel_lock = false;
  var lmy_quote_request_seq = 0;

  function lmy_escape(lmy_text) {
    return window.lmyApi.lmy_escape(lmy_text);
  }

  // 创建一页：正文盒子 + 页码盒子
  function lmy_create_sheet(lmy_show_chapter, lmy_config) {
    var lmy_sheet = document.createElement('section');
    lmy_sheet.className = 'lmy_reader-sheet';

    var lmy_inner = document.createElement('div');
    lmy_inner.className = 'lmy_reader-sheet-inner';

    if (lmy_show_chapter) {
      var lmy_chapter = document.createElement('p');
      lmy_chapter.className = 'lmy_reader-chapter';
      lmy_chapter.textContent = lmy_config.chapter;
      lmy_inner.appendChild(lmy_chapter);
    }

    var lmy_text = document.createElement('div');
    lmy_text.className = 'lmy_reader-sheet-text';
    lmy_inner.appendChild(lmy_text);

    var lmy_num = document.createElement('div');
    lmy_num.className = 'lmy_reader-sheet-num';
    lmy_inner.appendChild(lmy_num);

    lmy_sheet.appendChild(lmy_inner);
    lmy_scroll_el.appendChild(lmy_sheet);

    return {
      sheet: lmy_sheet,
      text: lmy_text,
      num: lmy_num
    };
  }

  // 为段落逐字标记所属划线句（null 表示普通正文）
  function lmy_quote_map(lmy_text, lmy_highlights) {
    var lmy_map = [];
    for (var lmy_i = 0; lmy_i < lmy_text.length; lmy_i++) {
      lmy_map.push(null);
    }

    (lmy_highlights || []).forEach(function (lmy_item) {
      var lmy_index = lmy_text.indexOf(lmy_item.text);
      if (lmy_index === -1) {
        return;
      }
      for (var lmy_k = lmy_index; lmy_k < lmy_index + lmy_item.text.length; lmy_k++) {
        lmy_map[lmy_k] = lmy_item.id;
      }
    });

    return lmy_map;
  }

  // 生成段落中 [from, to) 范围的 HTML，保留划线句灰色虚线
  function lmy_range_html(lmy_text, lmy_map, lmy_from, lmy_to) {
    var lmy_html = '';
    var lmy_i = lmy_from;

    while (lmy_i < lmy_to) {
      var lmy_quote_id = lmy_map[lmy_i];
      var lmy_j = lmy_i;
      while (lmy_j < lmy_to && lmy_map[lmy_j] === lmy_quote_id) {
        lmy_j += 1;
      }
      var lmy_piece = lmy_escape(lmy_text.slice(lmy_i, lmy_j));
      if (lmy_quote_id) {
        lmy_html +=
          '<span class="lmy_reader-mark" data-quote="' + lmy_quote_id + '">' +
          lmy_piece +
          '</span>';
      } else {
        lmy_html += lmy_piece;
      }
      lmy_i = lmy_j;
    }

    return lmy_html;
  }

  function lmy_page_fits(lmy_page) {
    return lmy_page.text.scrollHeight <= lmy_page.text.clientHeight + 1;
  }

  // 按正文盒子的实际高度分页：逐字填充，段落可跨页拆分
  function lmy_paginate(lmy_config) {
    lmy_scroll_el.innerHTML = '';

    var lmy_page = lmy_create_sheet(true, lmy_config);
    var lmy_page_count = 1;

    // 试放一段文字并测量，无论是否放得下都移除测试节点
    function lmy_measure_place(lmy_text, lmy_map, lmy_from, lmy_to) {
      var lmy_p = document.createElement('p');
      if (lmy_from > 0) {
        lmy_p.className = 'lmy_reader-cont';
      }
      lmy_p.innerHTML = lmy_range_html(lmy_text, lmy_map, lmy_from, lmy_to);
      lmy_page.text.appendChild(lmy_p);

      var lmy_ok = lmy_page_fits(lmy_page);
      lmy_page.text.removeChild(lmy_p);
      return lmy_ok;
    }

    // 确认放入后保留节点
    function lmy_commit(lmy_text, lmy_map, lmy_from, lmy_to) {
      var lmy_p = document.createElement('p');
      if (lmy_from > 0) {
        lmy_p.className = 'lmy_reader-cont';
      }
      lmy_p.innerHTML = lmy_range_html(lmy_text, lmy_map, lmy_from, lmy_to);
      lmy_page.text.appendChild(lmy_p);
    }

    function lmy_next_page() {
      lmy_page = lmy_create_sheet(false, lmy_config);
      lmy_page_count += 1;
    }

    lmy_config.paragraphs.forEach(function (lmy_text) {
      var lmy_map = lmy_quote_map(lmy_text, lmy_config.highlights);
      var lmy_from = 0;

      while (lmy_from < lmy_text.length) {
        // 剩余内容能整段放下就直接放
        if (lmy_measure_place(lmy_text, lmy_map, lmy_from, lmy_text.length)) {
          lmy_commit(lmy_text, lmy_map, lmy_from, lmy_text.length);
          return;
        }

        // 放不下：二分出当前页还能容纳的字数，剩余部分留到下一页
        var lmy_fit = lmy_from;
        var lmy_low = lmy_from + 1;
        var lmy_high = lmy_text.length;
        while (lmy_low <= lmy_high) {
          var lmy_mid = Math.floor((lmy_low + lmy_high) / 2);
          if (lmy_measure_place(lmy_text, lmy_map, lmy_from, lmy_mid)) {
            lmy_fit = lmy_mid;
            lmy_low = lmy_mid + 1;
          } else {
            lmy_high = lmy_mid - 1;
          }
        }

        if (lmy_fit > lmy_from) {
          lmy_commit(lmy_text, lmy_map, lmy_from, lmy_fit);
          lmy_from = lmy_fit;
        } else if (!lmy_page.text.textContent.trim()) {
          // 空白页也放不下一个字时，强制放一个字避免死循环
          lmy_commit(lmy_text, lmy_map, lmy_from, lmy_from + 1);
          lmy_from += 1;
        }

        lmy_next_page();
      }
    });

    // 末尾多余的空页移除
    if (lmy_page_count > 1 && !lmy_page.text.textContent.trim()) {
      lmy_page.sheet.remove();
      lmy_page_count -= 1;
    }

    var lmy_sheets = lmy_scroll_el.querySelectorAll('.lmy_reader-sheet');
    for (var lmy_i = 0; lmy_i < lmy_sheets.length; lmy_i++) {
      var lmy_num_el = lmy_sheets[lmy_i].querySelector('.lmy_reader-sheet-num');
      if (lmy_config.totalPages > 0) {
        lmy_num_el.textContent = (lmy_config.startPage + lmy_i) + ' / ' + lmy_config.totalPages;
      } else {
        lmy_num_el.textContent = (lmy_i + 1) + ' / ' + lmy_page_count;
      }
    }

    lmy_scroll_el.scrollLeft = 0;
  }

  function lmy_apply_typography(lmy_repaginate) {
    lmy_page_el.style.setProperty('--lmy-reader-font-size', lmy_font_size + 'px');
    lmy_page_el.style.setProperty('--lmy-reader-margin', lmy_margin + 'px');
    lmy_page_el.style.setProperty('--lmy-reader-line-height', String(lmy_line_height));
    lmy_font_value_el.textContent = String(lmy_font_size);

    if (lmy_repaginate && lmy_current_config) {
      var lmy_page_index = Math.round(
        lmy_scroll_el.scrollLeft / (lmy_scroll_el.clientWidth || 1)
      );
      lmy_paginate(lmy_current_config);
      var lmy_max_index = lmy_scroll_el.children.length - 1;
      lmy_scroll_el.scrollLeft =
        Math.min(lmy_page_index, Math.max(lmy_max_index, 0)) * lmy_scroll_el.clientWidth;
    }
  }

  function lmy_render(lmy_config) {
    lmy_current_config = lmy_config;
    lmy_paginate(lmy_config);
  }

  // ===== 段评面板 =====
  function lmy_render_comments(lmy_list) {
    if (!lmy_list || lmy_list.length === 0) {
      lmy_quote_comments_el.innerHTML =
        '<p class="lmy_quote-loading">还没有段评，来写第一条吧</p>';
      return;
    }

    lmy_quote_comments_el.innerHTML = lmy_list
      .map(function (lmy_comment) {
        var lmy_avatar_html = '';
        if (lmy_comment.lmy_avatar) {
          lmy_avatar_html =
            '<img class="lmy_quote-avatar" src="' +
            window.lmyApi.lmy_image_url(lmy_comment.lmy_avatar) +
            '" alt="">';
        } else {
          lmy_avatar_html =
            '<span class="lmy_quote-avatar" style="background-color:#5c6bc0">' +
            lmy_escape(lmy_comment.lmy_nickname.slice(0, 1)) +
            '</span>';
        }

        return (
          '<div class="lmy_quote-comment">' +
          '<div class="lmy_quote-user">' +
          lmy_avatar_html +
          '<span class="lmy_quote-name">' + lmy_escape(lmy_comment.lmy_nickname) + '</span>' +
          '</div>' +
          '<p class="lmy_quote-comment-text">' + lmy_escape(lmy_comment.lmy_content) + '</p>' +
          '<div class="lmy_quote-comment-foot">' +
          '<button type="button">' +
          '<svg class="lmy_quote-like-icon" aria-hidden="true"><use xlink:href="#icon-aixin"></use></svg>' +
          '<span>' + Number(lmy_comment.lmy_like_count || 0) + '</span>' +
          '</button>' +
          '<button type="button" aria-label="回复">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"></path></svg>' +
          '</button>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');
  }

  function lmy_load_comments(lmy_id) {
    var lmy_request_id = ++lmy_quote_request_seq;
    lmy_quote_comments_el.innerHTML = '<p class="lmy_quote-loading">评论加载中...</p>';

    window.lmyApi.lmy_request(
      '/api/quotes/' + encodeURIComponent(lmy_id) + '/comments'
    ).then(function (lmy_result) {
      if (lmy_request_id !== lmy_quote_request_seq) {
        return;
      }
      if (lmy_result.code === 0 && lmy_result.data) {
        lmy_render_comments(lmy_result.data.lmy_list);
      } else {
        console.error('[段评] 加载失败：' + lmy_result.msg);
        lmy_quote_comments_el.innerHTML = '<p class="lmy_quote-loading">评论加载失败</p>';
      }
    });
  }

  function lmy_open_quote(lmy_id) {
    var lmy_quote = lmy_quotes[lmy_id];
    if (!lmy_quote) {
      return;
    }

    lmy_quote_text_el.textContent = lmy_quote.text;
    lmy_quote_count_el.textContent = lmy_quote.people + '人划线';
    lmy_load_comments(lmy_id);

    lmy_quote_panel_el.classList.remove('lmy_quote-panel--expanded');
    lmy_quote_panel_el.classList.add('lmy_quote-panel--open');
    lmy_quote_mask_el.classList.add('lmy_quote-mask--show');
    lmy_quote_close_el.classList.add('lmy_quote-close--show');
    lmy_page_el.classList.remove('lmy_reader-tools-open');
    lmy_settings_el.classList.remove('lmy_reader-settings-open');
    lmy_page_el.classList.add('lmy_reader-quote-open');

    window.requestAnimationFrame(function () {
      lmy_quote_toggle_el.hidden =
        lmy_quote_text_el.scrollHeight <= lmy_quote_text_el.clientHeight + 1;
    });
  }

  function lmy_close_quote() {
    lmy_quote_request_seq += 1;
    lmy_quote_panel_el.classList.remove('lmy_quote-panel--open');
    lmy_quote_panel_el.classList.remove('lmy_quote-panel--expanded');
    lmy_quote_mask_el.classList.remove('lmy_quote-mask--show');
    lmy_quote_close_el.classList.remove('lmy_quote-close--show');
    lmy_page_el.classList.remove('lmy_reader-quote-open');
  }

  lmy_quote_close_el.addEventListener('click', lmy_close_quote);
  lmy_quote_mask_el.addEventListener('click', lmy_close_quote);

  lmy_quote_toggle_el.addEventListener('click', function () {
    lmy_quote_panel_el.classList.add('lmy_quote-panel--expanded');
    lmy_quote_toggle_el.hidden = true;
  });

  // ===== 阅读设置 =====
  lmy_font_btn_el.addEventListener('click', function (lmy_event) {
    lmy_event.stopPropagation();
    var lmy_is_open = lmy_settings_el.classList.toggle('lmy_reader-settings-open');
    if (lmy_is_open) {
      lmy_page_el.classList.add('lmy_reader-tools-open');
    }
  });

  lmy_font_minus_el.addEventListener('click', function () {
    lmy_font_size = Math.max(14, lmy_font_size - 1);
    lmy_apply_typography(true);
  });

  lmy_font_plus_el.addEventListener('click', function () {
    lmy_font_size = Math.min(24, lmy_font_size + 1);
    lmy_apply_typography(true);
  });

  lmy_margin_seg_el.addEventListener('click', function (lmy_event) {
    var lmy_btn = lmy_event.target.closest('button');
    if (!lmy_btn) {
      return;
    }
    lmy_margin_seg_el.querySelectorAll('button').forEach(function (lmy_item) {
      lmy_item.classList.remove('lmy_active');
    });
    lmy_btn.classList.add('lmy_active');
    lmy_margin = Number(lmy_btn.getAttribute('data-lmy-margin'));
    lmy_apply_typography(true);
  });

  lmy_lineheight_seg_el.addEventListener('click', function (lmy_event) {
    var lmy_btn = lmy_event.target.closest('button');
    if (!lmy_btn) {
      return;
    }
    lmy_lineheight_seg_el.querySelectorAll('button').forEach(function (lmy_item) {
      lmy_item.classList.remove('lmy_active');
    });
    lmy_btn.classList.add('lmy_active');
    lmy_line_height = Number(lmy_btn.getAttribute('data-lmy-lineheight'));
    lmy_apply_typography(true);
  });

  lmy_indent_btn_el.addEventListener('click', function () {
    var lmy_no_indent = lmy_page_el.classList.toggle('lmy_reader-no-indent');
    lmy_indent_btn_el.classList.toggle('lmy_active', !lmy_no_indent);
  });

  // ===== 交互 =====
  document.addEventListener('click', function (lmy_event) {
    if (
      lmy_event.target.closest('.lmy_reader-topbar') ||
      lmy_event.target.closest('.lmy_reader-bottombar') ||
      lmy_event.target.closest('.lmy_reader-settings') ||
      lmy_event.target.closest('.lmy_quote-panel') ||
      lmy_event.target.closest('.lmy_quote-close') ||
      lmy_event.target.closest('.lmy_quote-mask')
    ) {
      return;
    }

    if (lmy_page_el.classList.contains('lmy_reader-quote-open')) {
      return;
    }

    lmy_page_el.classList.toggle('lmy_reader-tools-open');
    lmy_settings_el.classList.remove('lmy_reader-settings-open');
  });

  lmy_scroll_el.addEventListener('click', function (lmy_event) {
    var lmy_mark = lmy_event.target.closest('.lmy_reader-mark');
    if (!lmy_mark) {
      return;
    }
    lmy_event.stopPropagation();
    lmy_open_quote(lmy_mark.getAttribute('data-quote'));
  });

  lmy_back_el.addEventListener('click', function (lmy_event) {
    lmy_event.stopPropagation();
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = 'shelf.html';
    }
  });

  // 电脑端滚轮翻页；移动端使用原生左右滑动
  lmy_scroll_el.addEventListener(
    'wheel',
    function (lmy_event) {
      if (
        Math.abs(lmy_event.deltaY) <= Math.abs(lmy_event.deltaX) ||
        lmy_page_el.classList.contains('lmy_reader-quote-open')
      ) {
        return;
      }
      lmy_event.preventDefault();
      if (lmy_wheel_lock) {
        return;
      }
      lmy_wheel_lock = true;
      lmy_scroll_el.scrollBy({
        left: lmy_event.deltaY > 0 ? lmy_scroll_el.clientWidth : -lmy_scroll_el.clientWidth,
        behavior: 'smooth'
      });
      window.setTimeout(function () {
        lmy_wheel_lock = false;
      }, 420);
    },
    { passive: false }
  );

  // 屏幕尺寸变化后重新分页
  window.addEventListener('resize', function () {
    if (!lmy_current_config) {
      return;
    }
    window.clearTimeout(lmy_resize_timer);
    lmy_resize_timer = window.setTimeout(function () {
      lmy_paginate(lmy_current_config);
    }, 180);
  });

  // 阅读时长：进入阅读页开始计时，每分钟写入一次数据库
  var lmy_read_seconds = 0;
  var lmy_read_sent_minutes = 0;

  function lmy_send_reading_minutes(lmy_minutes) {
    if (!lmy_minutes || lmy_minutes < 1) {
      return;
    }
    var lmy_token = window.lmyApi.lmy_get_token();
    if (!lmy_token) {
      return;
    }
    fetch('/api/reading/record', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + lmy_token
      },
      body: JSON.stringify({ lmy_minutes: lmy_minutes }),
      keepalive: true
    })
      .then(function (lmy_response) {
        return lmy_response.json();
      })
      .then(function (lmy_data) {
        console.log('[阅读时长] 本次记录 ' + lmy_minutes + ' 分钟', lmy_data);
      })
      .catch(function (lmy_err) {
        console.error('[阅读时长] 记录失败', lmy_err);
      });
  }

  // 把未上报的整分钟数写入数据库
  function lmy_flush_reading() {
    var lmy_minutes = Math.floor(lmy_read_seconds / 60) - lmy_read_sent_minutes;
    if (lmy_minutes > 0) {
      lmy_read_sent_minutes += lmy_minutes;
      lmy_send_reading_minutes(lmy_minutes);
    }
  }

  function lmy_start_reading_timer() {
    window.setInterval(function () {
      if (document.visibilityState === 'visible') {
        lmy_read_seconds += 1;
      }
      lmy_flush_reading();
    }, 1000);

    window.addEventListener('pagehide', lmy_flush_reading);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') {
        lmy_flush_reading();
      }
    });
  }

  lmy_start_reading_timer();

  var lmy_params = new URLSearchParams(window.location.search);
  var lmy_book_id = Number(lmy_params.get('lmy_id')) || 5;

  // 右上角“更多”按钮：进入当前书籍的详情页
  var lmy_more_el = document.getElementById('lmy-reader-more');
  if (lmy_more_el) {
    lmy_more_el.addEventListener('click', function (lmy_event) {
      lmy_event.stopPropagation();
      window.location.href = 'book_detail.html?lmy_id=' + lmy_book_id;
    });
  }

  lmy_apply_typography(false);

  // 试读页的划线句优先从数据库读取，失败时使用本地兜底数据
  if (lmy_excerpts[lmy_book_id]) {
    var lmy_excerpt_cfg = lmy_excerpts[lmy_book_id];
    window.lmyApi.lmy_request('/api/books/' + lmy_book_id + '/quotes').then(function (lmy_result) {
      if (lmy_result.code === 0 && lmy_result.data && lmy_result.data.lmy_list.length > 0) {
        lmy_excerpt_cfg.highlights = lmy_result.data.lmy_list.map(function (lmy_row) {
          lmy_quotes[lmy_row.lmy_key] = {
            text: lmy_row.lmy_text,
            people: lmy_row.lmy_people
          };
          return { id: lmy_row.lmy_key, text: lmy_row.lmy_text };
        });
      }
      lmy_render(lmy_excerpt_cfg);
    });
  }

  window.lmyApi.lmy_request('/api/books/' + lmy_book_id).then(function (lmy_result) {
    if (lmy_result.code !== 0 || !lmy_result.data) {
      console.error('[阅读页] 书籍加载失败：' + lmy_result.msg);
      if (!lmy_excerpts[lmy_book_id]) {
        lmy_render({
          chapter: '试读',
          startPage: 1,
          totalPages: 0,
          paragraphs: ['书籍内容加载失败，请返回书架重试。'],
          highlights: []
        });
      }
      return;
    }

    var lmy_book = lmy_result.data;
    document.title = lmy_book.lmy_title + ' · 阅读 | 刘美怡';

    if (!lmy_excerpts[lmy_book_id]) {
      lmy_render({
        chapter: '试读',
        startPage: 1,
        totalPages: 0,
        paragraphs: [lmy_book.lmy_intro || '本书正文试读内容尚未导入。'],
        highlights: []
      });
    }
  });
})();
