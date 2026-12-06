/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台管理交互：权限校验、仪表盘图表、四实体增删改查、搜索与分页
 */
(function () {
  'use strict';

  var lmyApi = window.lmyApi;
  var lmy_palette = ['#2a7fff', '#5fa4f4', '#7c5cff', '#ff8a4c', '#3ccf91', '#ffc53d', '#f2643d', '#8fa0bd'];

  var lmy_state = {
    view: 'dashboard',
    books: { page: 1, page_size: 8, keyword: '', total: 0, list: [] },
    users: { page: 1, page_size: 8, keyword: '', total: 0, list: [] },
    posts: { page: 1, page_size: 8, keyword: '', total: 0, list: [] },
    shelves: { page: 1, page_size: 8, keyword: '', total: 0, list: [] },
    shelf_detail: { user: null, page: 1, page_size: 8, total: 0, list: [] },
  };

  var lmy_view_meta = {
    dashboard: { title: '仪表盘', desc: '站点内容与阅读数据的实时概览' },
    books: { title: '书籍管理', desc: '管理书籍信息，支持搜索、新增、编辑与删除' },
    users: { title: '用户管理', desc: '管理用户账号与管理员权限' },
    posts: { title: '动态管理', desc: '管理书友发布的动态内容' },
    shelves: { title: '书架管理', desc: '选择用户查看其书架藏书，并添加或移除书籍' },
  };

  var lmy_form_configs = {
    books: {
      label: '书籍',
      fields: [
        { key: 'lmy_title', label: '书名', type: 'text', required: true },
        { key: 'lmy_author', label: '作者', type: 'text', required: true },
        { key: 'lmy_cover', label: '封面文件名', type: 'text', placeholder: '如 book1.jpg（对应 images 目录）' },
        { key: 'lmy_category', label: '分类', type: 'text', placeholder: '如 文学 / 科幻 / 散文' },
        { key: 'lmy_rating', label: '推荐值（0-10）', type: 'number', step: '0.1', min: '0', max: '10' },
        { key: 'lmy_word_count', label: '字数（万字）', type: 'number', step: '0.1', min: '0' },
        { key: 'lmy_intro', label: '简介', type: 'textarea' },
      ],
    },
    users: {
      label: '用户',
      fields: [
        { key: 'lmy_phone', label: '手机号', type: 'text', required: true },
        { key: 'lmy_nickname', label: '昵称', type: 'text', required: true },
        { key: 'lmy_avatar', label: '头像文件名', type: 'text', placeholder: '如 头像.jpg' },
        {
          key: 'lmy_role',
          label: '角色',
          type: 'select',
          options: [
            ['user', '普通用户'],
            ['admin', '管理员'],
          ],
        },
        {
          key: 'lmy_status',
          label: '状态',
          type: 'select',
          options: [
            ['1', '正常'],
            ['0', '禁用'],
          ],
        },
        { key: 'lmy_password', label: '密码', type: 'password', tip: '新增时留空默认 123456；编辑时留空表示不修改' },
      ],
    },
    posts: {
      label: '动态',
      fields: [
        { key: 'lmy_user_id', label: '作者', type: 'user-select', required: true },
        { key: 'lmy_content', label: '动态内容', type: 'textarea', required: true },
        { key: 'lmy_topic', label: '话题', type: 'text', placeholder: '如 书友 / 阅读学习交流互助' },
        { key: 'lmy_like_count', label: '点赞数', type: 'number', min: '0' },
        { key: 'lmy_comment_count', label: '评论数', type: 'number', min: '0' },
      ],
    },
    shelves: {
      label: '书架书籍',
      fields: [
        { key: 'lmy_user_id', label: '用户', type: 'user-select', required: true },
        { key: 'lmy_book_id', label: '书籍', type: 'book-select', required: true },
        {
          key: 'lmy_progress',
          label: '阅读进度（%）',
          type: 'number',
          step: '0.1',
          min: '0',
          max: '100',
          tip: '留空默认 0；填 100 会自动记为已读完',
        },
      ],
    },
  };

  var lmy_editing = { type: '', id: 0 };
  var lmy_user_options = [];
  var lmy_book_options = [];
  var lmy_stats_data = null;
  var lmy_toast_timer = null;

  // ---------- 通用工具 ----------
  function lmy_el(lmy_id) {
    return document.getElementById(lmy_id);
  }

  function lmy_escape(lmy_value) {
    return lmyApi.lmy_escape(lmy_value);
  }

  function lmy_toast(lmy_msg) {
    var lmy_box = lmy_el('lmy-toast');
    lmy_box.textContent = lmy_msg;
    lmy_box.hidden = false;
    window.clearTimeout(lmy_toast_timer);
    lmy_toast_timer = window.setTimeout(function () {
      lmy_box.hidden = true;
    }, 2200);
  }

  function lmy_date_text(lmy_date) {
    var lmy_week = ['日', '一', '二', '三', '四', '五', '六'];
    return (
      lmy_date.getFullYear() + '-' +
      String(lmy_date.getMonth() + 1).padStart(2, '0') + '-' +
      String(lmy_date.getDate()).padStart(2, '0') +
      ' 星期' + lmy_week[lmy_date.getDay()]
    );
  }

  // 统一处理接口失败：401 回登录页，403 显示无权限，其余提示信息
  function lmy_handle_fail(lmy_result) {
    if (lmy_result.code === 401) {
      lmyApi.lmy_clear_auth();
      window.location.replace('login.html?lmy_redirect=admin.html');
      return;
    }
    if (lmy_result.code === 403) {
      lmy_el('lmy-admin-app').hidden = true;
      lmy_el('lmy-admin-forbidden').hidden = false;
      return;
    }
    lmy_toast(lmy_result.msg || '操作失败，请稍后重试');
  }

  // 搜索防抖
  function lmy_debounce(lmy_fn) {
    var lmy_timer = null;
    return function () {
      var lmy_args = arguments;
      window.clearTimeout(lmy_timer);
      lmy_timer = window.setTimeout(function () {
        lmy_fn.apply(null, lmy_args);
      }, 300);
    };
  }

  // ---------- 权限校验 ----------
  function lmy_check_admin() {
    if (!lmyApi.lmy_get_token()) {
      window.location.replace('login.html?lmy_redirect=admin.html');
      return;
    }

    lmyApi.lmy_request('/api/auth/me', { lmy_auth: true }).then(function (lmy_result) {
      if (lmy_result.code === 401) {
        lmyApi.lmy_clear_auth();
        window.location.replace('login.html?lmy_redirect=admin.html');
        return;
      }
      if (lmy_result.code !== 0 || !lmy_result.data || lmy_result.data.lmy_role !== 'admin') {
        lmy_el('lmy-admin-forbidden').hidden = false;
        return;
      }

      var lmy_user = lmyApi.lmy_get_user() || {};
      lmy_user.lmy_role = 'admin';
      lmyApi.lmy_set_auth(lmyApi.lmy_get_token(), lmy_user);

      lmy_el('lmy-admin-app').hidden = false;
      lmy_el('lmy-admin-name').textContent = (lmy_result.data.lmy_nickname || '管理员') + ' · ' + (lmy_result.data.lmy_phone || '');
      lmy_el('lmy-today').textContent = '今天是 ' + lmy_date_text(new Date());

      lmy_bind_events();
      lmy_switch_view('dashboard');
    });
  }

  // ---------- 视图切换 ----------
  function lmy_switch_view(lmy_view) {
    lmy_state.view = lmy_view;

    document.querySelectorAll('.lmy_menu-item').forEach(function (lmy_btn) {
      lmy_btn.classList.toggle('lmy_active', lmy_btn.getAttribute('data-view') === lmy_view);
    });
    document.querySelectorAll('.lmy_admin-view').forEach(function (lmy_section) {
      lmy_section.classList.toggle('lmy_active', lmy_section.id === 'lmy-view-' + lmy_view);
    });

    lmy_el('lmy-view-title').textContent = lmy_view_meta[lmy_view].title;
    lmy_el('lmy-view-desc').textContent = lmy_view_meta[lmy_view].desc;

    if (lmy_view === 'dashboard') {
      lmy_load_stats();
    } else if (lmy_view === 'books') {
      lmy_load_list('books');
    } else if (lmy_view === 'users') {
      lmy_load_list('users');
    } else if (lmy_view === 'posts') {
      lmy_load_list('posts');
    } else if (lmy_view === 'shelves') {
      lmy_el('lmy-shelf-detail-panel').hidden = true;
      lmy_el('lmy-shelf-users-panel').hidden = false;
      lmy_state.shelf_detail.user = null;
      lmy_load_list('shelves');
    }
  }

  // ---------- 列表加载与渲染 ----------
  function lmy_load_list(lmy_key) {
    var lmy_s = lmy_state[lmy_key];
    var lmy_api_key = lmy_key === 'shelves' ? 'users' : lmy_key;
    var lmy_url =
      '/api/admin/' + lmy_api_key +
      '?lmy_page=' + lmy_s.page +
      '&lmy_page_size=' + lmy_s.page_size +
      '&lmy_keyword=' + encodeURIComponent(lmy_s.keyword);

    lmyApi.lmy_request(lmy_url, { lmy_auth: true }).then(function (lmy_result) {
      if (lmy_result.code !== 0 || !lmy_result.data) {
        lmy_handle_fail(lmy_result);
        return;
      }
      lmy_s.total = lmy_result.data.lmy_total;
      lmy_s.list = lmy_result.data.lmy_list || [];
      lmy_s.page = lmy_result.data.lmy_page;

      // 删除末页最后一条后自动回退到有效页
      var lmy_pages = Math.max(1, Math.ceil(lmy_s.total / lmy_s.page_size));
      if (lmy_s.page > lmy_pages) {
        lmy_s.page = lmy_pages;
        lmy_load_list(lmy_key);
        return;
      }

      if (lmy_key === 'books') {
        lmy_render_books();
      } else if (lmy_key === 'users') {
        lmy_render_users();
      } else if (lmy_key === 'posts') {
        lmy_render_posts();
      } else {
        lmy_render_shelves();
      }
      lmy_render_pager(lmy_key);
    });
  }

  function lmy_empty_row(lmy_colspan) {
    return '<tr><td colspan="' + lmy_colspan + '" class="lmy_table-empty">暂无数据</td></tr>';
  }

  function lmy_action_cell(lmy_key, lmy_id) {
    return (
      '<td data-label="操作" class="lmy_col-actions"><div class="lmy_row-actions">' +
      '<button type="button" class="lmy_link-btn" data-act="edit" data-id="' + lmy_id + '">编辑</button>' +
      '<button type="button" class="lmy_link-btn lmy_link-btn--danger" data-act="del" data-id="' + lmy_id + '">删除</button>' +
      '</div></td>'
    );
  }

  function lmy_render_books() {
    var lmy_s = lmy_state.books;
    var lmy_body = lmy_el('lmy-books-body');
    lmy_el('lmy-books-total').textContent = '共 ' + lmy_s.total + ' 条';

    if (lmy_s.list.length === 0) {
      lmy_body.innerHTML = lmy_empty_row(8);
      return;
    }

    lmy_body.innerHTML = lmy_s.list.map(function (lmy_book) {
      return (
        '<tr>' +
        '<td class="lmy_col-id">' + lmy_book.lmy_id + '</td>' +
        '<td data-label="封面"><img class="lmy_table-cover" src="' + lmyApi.lmy_image_url(lmy_book.lmy_cover) + '" alt="' + lmy_escape(lmy_book.lmy_title) + '"></td>' +
        '<td data-label="书名" class="lmy_col-main"><span class="lmy_table-title">' + lmy_escape(lmy_book.lmy_title) + '</span>' +
        (lmy_book.lmy_intro ? '<span class="lmy_table-intro">' + lmy_escape(lmy_book.lmy_intro) + '</span>' : '') +
        '</td>' +
        '<td data-label="作者">' + lmy_escape(lmy_book.lmy_author) + '</td>' +
        '<td data-label="分类">' + lmy_escape(lmy_book.lmy_category) + '</td>' +
        '<td data-label="推荐值">' + Number(lmy_book.lmy_rating).toFixed(1) + '</td>' +
        '<td data-label="字数（万）">' + Number(lmy_book.lmy_word_count).toFixed(1) + '</td>' +
        lmy_action_cell('books', lmy_book.lmy_id) +
        '</tr>'
      );
    }).join('');
  }

  function lmy_render_users() {
    var lmy_s = lmy_state.users;
    var lmy_body = lmy_el('lmy-users-body');
    lmy_el('lmy-users-total').textContent = '共 ' + lmy_s.total + ' 条';

    if (lmy_s.list.length === 0) {
      lmy_body.innerHTML = lmy_empty_row(8);
      return;
    }

    lmy_body.innerHTML = lmy_s.list.map(function (lmy_user) {
      var lmy_role_tag =
        lmy_user.lmy_role === 'admin'
          ? '<span class="lmy_tag lmy_tag--admin">管理员</span>'
          : '<span class="lmy_tag lmy_tag--user">普通用户</span>';
      var lmy_status_tag =
        Number(lmy_user.lmy_status) === 1
          ? '<span class="lmy_tag lmy_tag--on">正常</span>'
          : '<span class="lmy_tag lmy_tag--off">禁用</span>';

      return (
        '<tr>' +
        '<td class="lmy_col-id">' + lmy_user.lmy_id + '</td>' +
        '<td data-label="手机号">' + lmy_escape(lmy_user.lmy_phone) + '</td>' +
        '<td data-label="昵称">' + lmy_escape(lmy_user.lmy_nickname) + '</td>' +
        '<td data-label="角色">' + lmy_role_tag + '</td>' +
        '<td data-label="状态">' + lmy_status_tag + '</td>' +
        '<td data-label="阅读时长（分）">' + Number(lmy_user.lmy_read_minutes) + '</td>' +
        '<td data-label="注册时间">' + lmy_escape(lmy_user.lmy_created_at || '-') + '</td>' +
        lmy_action_cell('users', lmy_user.lmy_id) +
        '</tr>'
      );
    }).join('');
  }

  function lmy_render_posts() {
    var lmy_s = lmy_state.posts;
    var lmy_body = lmy_el('lmy-posts-body');
    lmy_el('lmy-posts-total').textContent = '共 ' + lmy_s.total + ' 条';

    if (lmy_s.list.length === 0) {
      lmy_body.innerHTML = lmy_empty_row(8);
      return;
    }

    lmy_body.innerHTML = lmy_s.list.map(function (lmy_post) {
      return (
        '<tr>' +
        '<td class="lmy_col-id">' + lmy_post.lmy_id + '</td>' +
        '<td data-label="作者">' + lmy_escape(lmy_post.lmy_nickname) + '</td>' +
        '<td data-label="内容" class="lmy_col-content"><div class="lmy_table-content">' + lmy_escape(lmy_post.lmy_content) + '</div></td>' +
        '<td data-label="话题">' + lmy_escape(lmy_post.lmy_topic || '-') + '</td>' +
        '<td data-label="点赞">' + Number(lmy_post.lmy_like_count) + '</td>' +
        '<td data-label="评论">' + Number(lmy_post.lmy_comment_count) + '</td>' +
        '<td data-label="发布时间">' + lmy_escape(lmy_post.lmy_created_at || '-') + '</td>' +
        lmy_action_cell('posts', lmy_post.lmy_id) +
        '</tr>'
      );
    }).join('');
  }

  function lmy_render_shelves() {
    var lmy_s = lmy_state.shelves;
    var lmy_body = lmy_el('lmy-shelves-body');
    lmy_el('lmy-shelves-total').textContent = '共 ' + lmy_s.total + ' 位用户';

    if (lmy_s.list.length === 0) {
      lmy_body.innerHTML = lmy_empty_row(6);
      return;
    }

    lmy_body.innerHTML = lmy_s.list.map(function (lmy_user) {
      return (
        '<tr>' +
        '<td class="lmy_col-id">' + lmy_user.lmy_id + '</td>' +
        '<td data-label="用户" class="lmy_col-main"><span class="lmy_table-title">' + lmy_escape(lmy_user.lmy_nickname) + '</span>' +
        '<span class="lmy_table-intro">@' + lmy_escape(lmy_user.lmy_username) + '</span></td>' +
        '<td data-label="手机号">' + lmy_escape(lmy_user.lmy_phone) + '</td>' +
        '<td data-label="书架藏书">' + Number(lmy_user.lmy_shelf_count) + ' 本</td>' +
        '<td data-label="注册时间">' + lmy_escape(lmy_user.lmy_created_at || '-') + '</td>' +
        '<td data-label="操作" class="lmy_col-actions"><div class="lmy_row-actions">' +
        '<button type="button" class="lmy_link-btn" data-act="view" data-id="' + lmy_user.lmy_id + '">查看书架</button>' +
        '</div></td>' +
        '</tr>'
      );
    }).join('');
  }

  // ---------- 某用户的书架详情 ----------
  function lmy_open_shelf_detail(lmy_user) {
    lmy_state.shelf_detail.user = lmy_user;
    lmy_state.shelf_detail.page = 1;
    lmy_el('lmy-shelf-users-panel').hidden = true;
    lmy_el('lmy-shelf-detail-panel').hidden = false;
    lmy_el('lmy-view-desc').textContent = '正在查看用户「' + lmy_user.lmy_nickname + '」的书架';
    lmy_load_shelf_detail(1);
  }

  function lmy_close_shelf_detail() {
    lmy_state.shelf_detail.user = null;
    lmy_el('lmy-shelf-detail-panel').hidden = true;
    lmy_el('lmy-shelf-users-panel').hidden = false;
    lmy_el('lmy-view-desc').textContent = lmy_view_meta.shelves.desc;
    lmy_load_list('shelves');
  }

  function lmy_load_shelf_detail(lmy_page) {
    var lmy_d = lmy_state.shelf_detail;
    if (!lmy_d.user) {
      return;
    }
    lmy_d.page = lmy_page || lmy_d.page;

    lmyApi.lmy_request(
      '/api/admin/shelves?lmy_page=' + lmy_d.page +
        '&lmy_page_size=' + lmy_d.page_size +
        '&lmy_user_id=' + lmy_d.user.lmy_id,
      { lmy_auth: true }
    ).then(function (lmy_result) {
      if (lmy_result.code !== 0 || !lmy_result.data) {
        lmy_handle_fail(lmy_result);
        return;
      }
      lmy_d.total = lmy_result.data.lmy_total;
      lmy_d.list = lmy_result.data.lmy_list || [];
      lmy_d.page = lmy_result.data.lmy_page;

      // 删除末页最后一条后自动回退到有效页
      var lmy_pages = Math.max(1, Math.ceil(lmy_d.total / lmy_d.page_size));
      if (lmy_d.page > lmy_pages) {
        lmy_d.page = lmy_pages;
        lmy_load_shelf_detail();
        return;
      }

      lmy_render_shelf_detail();
    });
  }

  function lmy_render_shelf_detail() {
    var lmy_d = lmy_state.shelf_detail;
    var lmy_user = lmy_d.user;
    var lmy_grid = lmy_el('lmy-shelf-books');

    lmy_el('lmy-shelf-user-name').textContent = lmy_user.lmy_nickname + ' 的书架';
    lmy_el('lmy-shelf-user-meta').textContent =
      lmy_user.lmy_phone + ' · 共 ' + lmy_d.total + ' 本藏书';

    if (lmy_d.list.length === 0) {
      lmy_grid.innerHTML = '<div class="lmy_shelf-empty">该用户书架暂无书籍</div>';
    } else {
      lmy_grid.innerHTML = lmy_d.list.map(function (lmy_shelf) {
        var lmy_status = Number(lmy_shelf.lmy_finished) === 1 ? '已读完' : '在读';
        return (
          '<article class="lmy_shelf-book">' +
          '<img class="lmy_shelf-book-cover" src="' + lmyApi.lmy_image_url(lmy_shelf.lmy_cover) + '" alt="' + lmy_escape(lmy_shelf.lmy_title) + '">' +
          '<div class="lmy_shelf-book-info">' +
          '<p class="lmy_shelf-book-title">' + lmy_escape(lmy_shelf.lmy_title) + '</p>' +
          '<p class="lmy_shelf-book-author">' + lmy_escape(lmy_shelf.lmy_author) + '</p>' +
          '<p class="lmy_shelf-book-meta">进度 ' + Number(lmy_shelf.lmy_progress).toFixed(1) + '% · ' + lmy_status + '</p>' +
          '</div>' +
          '<button type="button" class="lmy_link-btn lmy_link-btn--danger lmy_shelf-book-remove" data-act="del" data-id="' + lmy_shelf.lmy_id + '">移除</button>' +
          '</article>'
        );
      }).join('');
    }

    var lmy_pages = Math.max(1, Math.ceil(lmy_d.total / lmy_d.page_size));
    lmy_el('lmy-shelf-detail-pager').innerHTML =
      '<span>第 ' + lmy_d.page + ' / ' + lmy_pages + ' 页</span>' +
      '<button type="button" data-shelf-pager="prev"' + (lmy_d.page <= 1 ? ' disabled' : '') + '>上一页</button>' +
      '<button type="button" data-shelf-pager="next"' + (lmy_d.page >= lmy_pages ? ' disabled' : '') + '>下一页</button>';
  }

  function lmy_render_pager(lmy_key) {
    var lmy_s = lmy_state[lmy_key];
    var lmy_pages = Math.max(1, Math.ceil(lmy_s.total / lmy_s.page_size));
    if (lmy_s.page > lmy_pages) {
      lmy_s.page = lmy_pages;
    }

    lmy_el('lmy-' + lmy_key + '-pager').innerHTML =
      '<span>第 ' + lmy_s.page + ' / ' + lmy_pages + ' 页</span>' +
      '<button type="button" data-pager="prev"' + (lmy_s.page <= 1 ? ' disabled' : '') + '>上一页</button>' +
      '<button type="button" data-pager="next"' + (lmy_s.page >= lmy_pages ? ' disabled' : '') + '>下一页</button>';
  }

  function lmy_find_row(lmy_key, lmy_id) {
    return lmy_state[lmy_key].list.filter(function (lmy_row) {
      return Number(lmy_row.lmy_id) === Number(lmy_id);
    })[0];
  }

  // ---------- 弹窗表单 ----------
  function lmy_open_modal(lmy_key, lmy_row) {
    lmy_editing.type = lmy_key;
    lmy_editing.id = lmy_row ? Number(lmy_row.lmy_id) : 0;

    if (lmy_key === 'posts') {
      lmyApi.lmy_request('/api/admin/users?lmy_page=1&lmy_page_size=50', { lmy_auth: true }).then(function (lmy_result) {
        lmy_user_options = lmy_result.code === 0 && lmy_result.data ? lmy_result.data.lmy_list || [] : [];
        lmy_build_modal(lmy_key, lmy_row);
      });
      return;
    }

    if (lmy_key === 'shelves') {
      var lmy_target_user = lmy_state.shelf_detail.user;
      lmyApi.lmy_request('/api/admin/books?lmy_page=1&lmy_page_size=50', { lmy_auth: true }).then(function (lmy_result) {
        lmy_user_options = lmy_target_user ? [lmy_target_user] : [];
        lmy_book_options =
          lmy_result.code === 0 && lmy_result.data ? lmy_result.data.lmy_list || [] : [];
        lmy_build_modal(lmy_key, lmy_row);
      });
      return;
    }

    lmy_build_modal(lmy_key, lmy_row);
  }

  function lmy_field_value(lmy_field, lmy_row) {
    if (lmy_row && lmy_row[lmy_field.key] !== undefined && lmy_row[lmy_field.key] !== null) {
      return String(lmy_row[lmy_field.key]);
    }
    if (lmy_field.key === 'lmy_role') {
      return 'user';
    }
    if (lmy_field.key === 'lmy_status') {
      return '1';
    }
    if (lmy_field.key === 'lmy_like_count' || lmy_field.key === 'lmy_comment_count') {
      return '0';
    }
    return '';
  }

  function lmy_field_html(lmy_field, lmy_value) {
    var lmy_html = '<div class="lmy_field"><label class="lmy_field-label">' + lmy_escape(lmy_field.label) +
      (lmy_field.required ? '<span style="color:#d93025;"> *</span>' : '') + '</label>';

    if (lmy_field.type === 'textarea') {
      lmy_html +=
        '<textarea class="lmy_field-input" name="' + lmy_field.key + '" placeholder="' +
        lmy_escape(lmy_field.placeholder || '') + '">' + lmy_escape(lmy_value) + '</textarea>';
    } else if (lmy_field.type === 'select') {
      lmy_html += '<select class="lmy_field-input" name="' + lmy_field.key + '">';
      lmy_html += lmy_field.options.map(function (lmy_option) {
        return '<option value="' + lmy_option[0] + '"' + (lmy_value === lmy_option[0] ? ' selected' : '') + '>' +
          lmy_escape(lmy_option[1]) + '</option>';
      }).join('');
      lmy_html += '</select>';
    } else if (lmy_field.type === 'user-select') {
      lmy_html += '<select class="lmy_field-input" name="' + lmy_field.key + '">';
      if (lmy_user_options.length === 0) {
        lmy_html += '<option value="">暂无可用用户</option>';
      } else {
        var lmy_selected = lmy_value || String(lmy_user_options[0].lmy_id);
        var lmy_found = false;
        lmy_html += lmy_user_options.map(function (lmy_user) {
          if (Number(lmy_user.lmy_id) === Number(lmy_selected)) {
            lmy_found = true;
          }
          return '<option value="' + lmy_user.lmy_id + '"' +
            (Number(lmy_user.lmy_id) === Number(lmy_selected) ? ' selected' : '') + '>' +
            lmy_escape(lmy_user.lmy_nickname) + '（' + lmy_escape(lmy_user.lmy_phone) + '）</option>';
        }).join('');
        if (!lmy_found && lmy_selected) {
          lmy_html += '<option value="' + lmy_escape(lmy_selected) + '" selected>当前作者 ID ' + lmy_escape(lmy_selected) + '</option>';
        }
      }
      lmy_html += '</select>';
    } else if (lmy_field.type === 'book-select') {
      lmy_html += '<select class="lmy_field-input" name="' + lmy_field.key + '">';
      if (lmy_book_options.length === 0) {
        lmy_html += '<option value="">暂无可用书籍</option>';
      } else {
        var lmy_book_selected = lmy_value || String(lmy_book_options[0].lmy_id);
        lmy_html += lmy_book_options.map(function (lmy_book) {
          return '<option value="' + lmy_book.lmy_id + '"' +
            (Number(lmy_book.lmy_id) === Number(lmy_book_selected) ? ' selected' : '') + '>' +
            lmy_escape(lmy_book.lmy_title) + '（' + lmy_escape(lmy_book.lmy_author) + '）</option>';
        }).join('');
      }
      lmy_html += '</select>';
    } else {
      lmy_html +=
        '<input class="lmy_field-input" type="' + lmy_field.type + '" name="' + lmy_field.key + '" value="' +
        lmy_escape(lmy_value) + '" placeholder="' + lmy_escape(lmy_field.placeholder || '') + '"' +
        (lmy_field.step ? ' step="' + lmy_field.step + '"' : '') +
        (lmy_field.min !== undefined ? ' min="' + lmy_field.min + '"' : '') +
        (lmy_field.max !== undefined ? ' max="' + lmy_field.max + '"' : '') +
        '>';
    }

    if (lmy_field.tip) {
      lmy_html += '<p class="lmy_field-tip">' + lmy_escape(lmy_field.tip) + '</p>';
    }
    return lmy_html + '</div>';
  }

  function lmy_build_modal(lmy_key, lmy_row) {
    var lmy_config = lmy_form_configs[lmy_key];
    var lmy_form = lmy_el('lmy-modal-form');

    lmy_el('lmy-modal-title').textContent = (lmy_row ? '编辑' : '新增') + lmy_config.label;
    lmy_editing.type = lmy_key;
    lmy_editing.id = lmy_row ? Number(lmy_row.lmy_id) : 0;

    lmy_form.innerHTML =
      lmy_config.fields.map(function (lmy_field) {
        return lmy_field_html(lmy_field, lmy_field_value(lmy_field, lmy_row));
      }).join('') +
      '<div class="lmy_modal-actions">' +
      '<button type="button" class="lmy_btn lmy_btn--ghost" data-close="1">取消</button>' +
      '<button type="submit" class="lmy_btn lmy_btn--primary" id="lmy-modal-submit">保存</button>' +
      '</div>';

    lmy_form.onsubmit = function (lmy_event) {
      lmy_event.preventDefault();
      lmy_submit_modal();
    };

    lmy_el('lmy-modal').hidden = false;
  }

  function lmy_submit_modal() {
    var lmy_key = lmy_editing.type;
    var lmy_config = lmy_form_configs[lmy_key];
    var lmy_form = lmy_el('lmy-modal-form');
    var lmy_body = {};
    var lmy_valid = true;

    lmy_config.fields.forEach(function (lmy_field) {
      var lmy_input = lmy_form.querySelector('[name="' + lmy_field.key + '"]');
      var lmy_value = lmy_input ? lmy_input.value : '';
      if (lmy_field.required && !String(lmy_value).trim()) {
        lmy_toast(lmy_field.label + '不能为空');
        if (lmy_input) {
          lmy_input.focus();
        }
        lmy_valid = false;
        return;
      }
      lmy_body[lmy_field.key] = lmy_value;
    });

    if (!lmy_valid) {
      return;
    }

    var lmy_submit = lmy_el('lmy-modal-submit');
    lmy_submit.disabled = true;
    lmy_submit.textContent = '保存中...';

    var lmy_is_edit = lmy_editing.id > 0;
    var lmy_url = '/api/admin/' + lmy_key + (lmy_is_edit ? '/' + lmy_editing.id : '');
    var lmy_method = lmy_is_edit ? 'PUT' : 'POST';

    lmyApi
      .lmy_request(lmy_url, { lmy_auth: true, lmy_method: lmy_method, lmy_body: lmy_body })
      .then(function (lmy_result) {
        if (lmy_result.code !== 0) {
          lmy_handle_fail(lmy_result);
          lmy_submit.disabled = false;
          lmy_submit.textContent = '保存';
          return;
        }
        lmy_toast(lmy_result.msg || '保存成功');
        lmy_el('lmy-modal').hidden = true;
        if (lmy_key === 'shelves' && lmy_state.shelf_detail.user) {
          lmy_load_shelf_detail();
        } else {
          lmy_load_list(lmy_key);
        }
      });
  }

  function lmy_close_modal() {
    lmy_el('lmy-modal').hidden = true;
  }

  function lmy_delete_row(lmy_key, lmy_id) {
    var lmy_labels = { books: '书籍', users: '用户', posts: '动态', shelves: '书架记录' };
    if (!window.confirm('确定删除这条' + lmy_labels[lmy_key] + '吗？删除后不可恢复。')) {
      return;
    }

    lmyApi
      .lmy_request('/api/admin/' + lmy_key + '/' + lmy_id, { lmy_auth: true, lmy_method: 'DELETE' })
      .then(function (lmy_result) {
        if (lmy_result.code !== 0) {
          lmy_handle_fail(lmy_result);
          return;
        }
        lmy_toast(lmy_result.msg || '删除成功');
        if (lmy_key === 'shelves' && lmy_state.shelf_detail.user) {
          lmy_load_shelf_detail();
        } else {
          lmy_load_list(lmy_key);
        }
      });
  }

  // ---------- 仪表盘图表 ----------
  function lmy_load_stats() {
    lmyApi.lmy_request('/api/admin/stats', { lmy_auth: true }).then(function (lmy_result) {
      if (lmy_result.code !== 0 || !lmy_result.data) {
        lmy_handle_fail(lmy_result);
        return;
      }

      lmy_stats_data = lmy_result.data;
      var lmy_cards = lmy_result.data.lmy_cards;
      lmy_el('lmy-stat-books').textContent = lmy_cards.lmy_book_total;
      lmy_el('lmy-stat-users').textContent = lmy_cards.lmy_user_total;
      lmy_el('lmy-stat-posts').textContent = lmy_cards.lmy_post_total;
      lmy_el('lmy-stat-likes').textContent = lmy_cards.lmy_like_total;

      lmy_draw_donut(lmy_result.data.lmy_categories || []);
      lmy_draw_bar(lmy_result.data.lmy_read_ranking || []);
    });
  }

  function lmy_setup_canvas(lmy_canvas, lmy_css_height) {
    var lmy_width = lmy_canvas.clientWidth || 320;
    var lmy_height = lmy_css_height;
    var lmy_dpr = window.devicePixelRatio || 1;

    lmy_canvas.width = Math.round(lmy_width * lmy_dpr);
    lmy_canvas.height = Math.round(lmy_height * lmy_dpr);

    var lmy_ctx = lmy_canvas.getContext('2d');
    lmy_ctx.setTransform(lmy_dpr, 0, 0, lmy_dpr, 0, 0);
    lmy_ctx.clearRect(0, 0, lmy_width, lmy_height);

    return { ctx: lmy_ctx, width: lmy_width, height: lmy_height };
  }

  function lmy_draw_donut(lmy_items) {
    var lmy_canvas = lmy_el('lmy-donut-canvas');
    var lmy_box = lmy_setup_canvas(lmy_canvas, 230);
    var lmy_ctx = lmy_box.ctx;
    var lmy_legend = lmy_el('lmy-donut-legend');

    var lmy_total = lmy_items.reduce(function (lmy_sum, lmy_item) {
      return lmy_sum + Number(lmy_item.lmy_value);
    }, 0);

    var lmy_cx = lmy_box.width / 2;
    var lmy_cy = lmy_box.height / 2;
    var lmy_outer = Math.min(lmy_box.width, lmy_box.height) / 2 - 12;
    var lmy_inner = lmy_outer * 0.62;

    if (lmy_total <= 0) {
      lmy_ctx.beginPath();
      lmy_ctx.arc(lmy_cx, lmy_cy, lmy_outer, 0, Math.PI * 2);
      lmy_ctx.arc(lmy_cx, lmy_cy, lmy_inner, Math.PI * 2, 0, true);
      lmy_ctx.fillStyle = '#eef2f9';
      lmy_ctx.fill();
      lmy_ctx.fillStyle = '#9aa4b2';
      lmy_ctx.font = '13px "Noto Serif SC", serif';
      lmy_ctx.textAlign = 'center';
      lmy_ctx.fillText('暂无数据', lmy_cx, lmy_cy + 5);
      lmy_legend.innerHTML = '';
      return;
    }

    var lmy_start = -Math.PI / 2;
    lmy_items.forEach(function (lmy_item, lmy_index) {
      var lmy_angle = (Number(lmy_item.lmy_value) / lmy_total) * Math.PI * 2;
      lmy_ctx.beginPath();
      lmy_ctx.arc(lmy_cx, lmy_cy, lmy_outer, lmy_start, lmy_start + lmy_angle);
      lmy_ctx.arc(lmy_cx, lmy_cy, lmy_inner, lmy_start + lmy_angle, lmy_start, true);
      lmy_ctx.closePath();
      lmy_ctx.fillStyle = lmy_palette[lmy_index % lmy_palette.length];
      lmy_ctx.fill();
      lmy_start += lmy_angle;
    });

    lmy_ctx.fillStyle = '#111827';
    lmy_ctx.font = '600 24px "Noto Serif SC", serif';
    lmy_ctx.textAlign = 'center';
    lmy_ctx.fillText(String(lmy_total), lmy_cx, lmy_cy + 2);
    lmy_ctx.fillStyle = '#9aa4b2';
    lmy_ctx.font = '12px "Noto Serif SC", serif';
    lmy_ctx.fillText('本书', lmy_cx, lmy_cy + 20);

    lmy_legend.innerHTML = lmy_items.map(function (lmy_item, lmy_index) {
      var lmy_percent = Math.round((Number(lmy_item.lmy_value) / lmy_total) * 100);
      return (
        '<li><span class="lmy_legend-dot" style="background:' + lmy_palette[lmy_index % lmy_palette.length] + '"></span>' +
        '<span class="lmy_legend-name">' + lmy_escape(lmy_item.lmy_name) + '</span>' +
        '<span class="lmy_legend-value">' + Number(lmy_item.lmy_value) + ' 本 · ' + lmy_percent + '%</span></li>'
      );
    }).join('');
  }

  function lmy_draw_bar(lmy_items) {
    var lmy_canvas = lmy_el('lmy-bar-canvas');
    var lmy_box = lmy_setup_canvas(lmy_canvas, 300);
    var lmy_ctx = lmy_box.ctx;

    if (lmy_items.length === 0) {
      lmy_ctx.fillStyle = '#9aa4b2';
      lmy_ctx.font = '13px "Noto Serif SC", serif';
      lmy_ctx.textAlign = 'center';
      lmy_ctx.fillText('暂无数据', lmy_box.width / 2, lmy_box.height / 2);
      return;
    }

    var lmy_max = Math.max.apply(
      null,
      lmy_items.map(function (lmy_item) {
        return Number(lmy_item.lmy_value);
      })
    );
    lmy_max = lmy_max > 0 ? lmy_max : 1;

    var lmy_label_width = Math.min(120, lmy_box.width * 0.24);
    var lmy_right_pad = 70;
    var lmy_top_pad = 12;
    var lmy_row_height = (lmy_box.height - lmy_top_pad * 2) / lmy_items.length;
    var lmy_bar_height = Math.min(16, lmy_row_height * 0.5);
    var lmy_max_bar = lmy_box.width - lmy_label_width - lmy_right_pad;

    lmy_items.forEach(function (lmy_item, lmy_index) {
      var lmy_y = lmy_top_pad + lmy_index * lmy_row_height + lmy_row_height / 2;
      var lmy_name = String(lmy_item.lmy_name || '');
      if (lmy_name.length > 8) {
        lmy_name = lmy_name.slice(0, 8) + '…';
      }

      lmy_ctx.fillStyle = '#4b5563';
      lmy_ctx.font = '12px "Noto Serif SC", serif';
      lmy_ctx.textAlign = 'right';
      lmy_ctx.fillText(lmy_name, lmy_label_width - 10, lmy_y + 4);

      lmy_ctx.fillStyle = '#eef2f9';
      lmy_ctx.fillRect(lmy_label_width, lmy_y - lmy_bar_height / 2, lmy_max_bar, lmy_bar_height);

      var lmy_width = Math.max(6, (Number(lmy_item.lmy_value) / lmy_max) * lmy_max_bar);
      lmy_ctx.fillStyle = lmy_palette[lmy_index % lmy_palette.length];
      lmy_ctx.fillRect(lmy_label_width, lmy_y - lmy_bar_height / 2, lmy_width, lmy_bar_height);

      lmy_ctx.fillStyle = '#6b7280';
      lmy_ctx.textAlign = 'left';
      lmy_ctx.fillText(Number(lmy_item.lmy_value) + ' 分钟', lmy_label_width + lmy_width + 8, lmy_y + 4);
    });
  }

  // ---------- 事件绑定 ----------
  function lmy_bind_events() {
    document.querySelectorAll('.lmy_menu-item').forEach(function (lmy_btn) {
      lmy_btn.addEventListener('click', function () {
        lmy_switch_view(lmy_btn.getAttribute('data-view'));
      });
    });

    ['books', 'users', 'posts', 'shelves'].forEach(function (lmy_key) {
      var lmy_s = lmy_state[lmy_key];

      lmy_el('lmy-' + lmy_key + '-search').addEventListener(
        'input',
        lmy_debounce(function (lmy_event) {
          lmy_s.keyword = lmy_event.target.value.trim();
          lmy_s.page = 1;
          lmy_load_list(lmy_key);
        })
      );

      if (lmy_key !== 'shelves') {
        lmy_el('lmy-' + lmy_key + '-add').addEventListener('click', function () {
          lmy_open_modal(lmy_key, null);
        });
      }

      lmy_el('lmy-' + lmy_key + '-body').addEventListener('click', function (lmy_event) {
        var lmy_btn = lmy_event.target.closest('button[data-act]');
        if (!lmy_btn) {
          return;
        }
        var lmy_id = Number(lmy_btn.getAttribute('data-id'));
        if (lmy_key === 'shelves') {
          if (lmy_btn.getAttribute('data-act') === 'view') {
            lmy_open_shelf_detail(lmy_find_row('shelves', lmy_id));
          }
          return;
        }
        if (lmy_btn.getAttribute('data-act') === 'edit') {
          lmy_open_modal(lmy_key, lmy_find_row(lmy_key, lmy_id));
        } else {
          lmy_delete_row(lmy_key, lmy_id);
        }
      });

      lmy_el('lmy-' + lmy_key + '-pager').addEventListener('click', function (lmy_event) {
        var lmy_btn = lmy_event.target.closest('button[data-pager]');
        if (!lmy_btn || lmy_btn.disabled) {
          return;
        }
        if (lmy_btn.getAttribute('data-pager') === 'prev') {
          lmy_s.page = Math.max(1, lmy_s.page - 1);
        } else {
          lmy_s.page = lmy_s.page + 1;
        }
        lmy_load_list(lmy_key);
      });
    });

    // 书架详情：返回、添加书籍、移除书籍、翻页
    lmy_el('lmy-shelf-back').addEventListener('click', lmy_close_shelf_detail);

    lmy_el('lmy-shelf-add-btn').addEventListener('click', function () {
      lmy_open_modal('shelves', null);
    });

    lmy_el('lmy-shelf-books').addEventListener('click', function (lmy_event) {
      var lmy_btn = lmy_event.target.closest('button[data-act="del"]');
      if (!lmy_btn) {
        return;
      }
      lmy_delete_row('shelves', Number(lmy_btn.getAttribute('data-id')));
    });

    lmy_el('lmy-shelf-detail-pager').addEventListener('click', function (lmy_event) {
      var lmy_btn = lmy_event.target.closest('button[data-shelf-pager]');
      if (!lmy_btn || lmy_btn.disabled) {
        return;
      }
      var lmy_d = lmy_state.shelf_detail;
      var lmy_page =
        lmy_btn.getAttribute('data-shelf-pager') === 'prev'
          ? Math.max(1, lmy_d.page - 1)
          : lmy_d.page + 1;
      lmy_load_shelf_detail(lmy_page);
    });

    lmy_el('lmy-modal').addEventListener('click', function (lmy_event) {
      if (lmy_event.target.getAttribute('data-close') === '1') {
        lmy_close_modal();
      }
    });

    document.addEventListener('keydown', function (lmy_event) {
      if (lmy_event.key === 'Escape' && !lmy_el('lmy-modal').hidden) {
        lmy_close_modal();
      }
    });

    document.querySelectorAll('.lmy_admin-logout').forEach(function (lmy_btn) {
      lmy_btn.addEventListener('click', function () {
        lmyApi.lmy_clear_auth();
        window.location.href = 'login.html';
      });
    });

    window.addEventListener(
      'resize',
      lmy_debounce(function () {
        if (lmy_state.view === 'dashboard' && lmy_stats_data) {
          lmy_draw_donut(lmy_stats_data.lmy_categories || []);
          lmy_draw_bar(lmy_stats_data.lmy_read_ranking || []);
        }
      })
    );
  }

  // ---------- 启动 ----------
  document.addEventListener('DOMContentLoaded', lmy_check_admin);
})();
