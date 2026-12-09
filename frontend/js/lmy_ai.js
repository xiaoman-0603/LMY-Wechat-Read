/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
 * 说明：AI 问书页交互：按书籍展示预设问题，流式调用硅基流动大模型并支持随时暂停
 */
(function () {
  'use strict';

  // 大模型由后端代理调用，前端不接触 API Key
  var lmy_ai_url = '/api/ai/chat';

  var lmy_book_id = Number(new URLSearchParams(window.location.search).get('lmy_id'));
  var lmy_book = null;
  var lmy_history = [];
  var lmy_streaming = false;
  var lmy_controller = null;

  var lmy_chat = document.getElementById('lmy-ai-chat');
  var lmy_suggest = document.getElementById('lmy-ai-suggest');
  var lmy_input = document.getElementById('lmy-ai-input');
  var lmy_send = document.getElementById('lmy-ai-send');

  // ===== 按书名预设的三个问题 =====
  var lmy_question_sets = {
    '春雪': [
      '月修寺为何成为清显人生转折点?',
      '书中如何通过“私奔”情节反抗传统爱情束缚?',
      '三岛由纪夫如何用“优雅的犯规”诠释主人公清显的悲剧选择?'
    ],
    '献给阿尔吉侬的花束': [
      '查理变聪明后为何反而更加孤独?',
      '阿尔吉侬的命运暗示了什么?',
      '智力提升真的能带来幸福吗?'
    ],
    '蛇结': [
      '男主人公为何把爱一点点变成怨恨?',
      '书名中的“蛇结”象征了什么?',
      '这个家族的悲剧根源在哪里?'
    ],
    '余光中散文': [
      '余光中笔下的“乡愁”究竟指什么?',
      '他的散文为什么被称为“诗化散文”?',
      '他为何如此珍视中文的表达?'
    ],
    '窄门': [
      '阿莉莎为何选择放弃爱情?',
      '“窄门”在书中象征着什么?',
      '纪德如何看待禁欲与幸福的关系?'
    ],
    '克林索尔的最后夏天': [
      '“最后的夏天”象征着什么?',
      '克林索尔为何如此沉迷于色彩?',
      '黑塞如何书写孤独与告别?'
    ],
    '呼啸山庄': [
      '希斯克利夫的复仇为何走向毁灭?',
      '荒原意象在书中有什么意义?',
      '凯瑟琳为何选择嫁给林顿?'
    ],
    '你的夏天还好吗？': [
      '书名中的“夏天”隐喻了什么?',
      '金爱烂笔下的人物为何总在忍耐?',
      '哪个故事最打动你，为什么?'
    ],
    '我身上有个不可战胜的夏天': [
      '加缪所说的“夏天”象征着什么?',
      '人如何在苦难中保持反抗?',
      '这句话与《局外人》有什么关联?'
    ],
    '倾城之恋': [
      '白流苏与范柳原为何反复试探彼此?',
      '战争如何“成全”了这段爱情?',
      '张爱玲的爱情观残忍在哪里?'
    ],
    '假面的告白': [
      '书名中的“假面”指什么?',
      '主人公为何迷恋美与死亡?',
      '这部作品带有多少自传色彩?'
    ],
    '树犹如此': [
      '文中的“树”象征着什么?',
      '白先勇如何书写告别?',
      '这本书为何被称为至情之书?'
    ]
  };

  var lmy_default_questions = [
    '这本书最核心的主题是什么?',
    '书中哪个人物最值得深入分析?',
    '作者写下这本书想表达什么?'
  ];

  var lmy_quick_prompts = {
    people: '请介绍《{title}》的主要人物，并梳理他们之间的关系。',
    background: '请介绍《{title}》的创作背景、时代背景和核心主题。',
    quotes: '请整理《{title}》中具有代表性的金句，并简要解析它们的含义。'
  };

  function lmy_book_title() {
    return lmy_book && lmy_book.lmy_title ? lmy_book.lmy_title : '这本书';
  }

  // ===== 界面工具 =====
  function lmy_scroll_bottom() {
    lmy_chat.scrollTop = lmy_chat.scrollHeight;
  }

  function lmy_set_streaming(lmy_state) {
    lmy_streaming = lmy_state;
    if (lmy_state) {
      lmy_send.classList.add('lmy_ai-sending');
      lmy_send.disabled = false;
      lmy_send.setAttribute('aria-label', '暂停回答');
    } else {
      lmy_send.classList.remove('lmy_ai-sending');
      lmy_send.disabled = lmy_input.value.trim() === '';
      lmy_send.setAttribute('aria-label', '发送');
    }
  }

  function lmy_add_user_message(lmy_text) {
    var lmy_node = document.createElement('div');
    lmy_node.className = 'lmy_ai-msg-user';
    lmy_node.textContent = lmy_text;
    lmy_chat.appendChild(lmy_node);
    lmy_scroll_bottom();
  }

  function lmy_add_ai_message() {
    var lmy_node = document.createElement('div');
    lmy_node.className = 'lmy_ai-msg-ai';

    var lmy_tag = document.createElement('span');
    lmy_tag.className = 'lmy_ai-msg-tag';
    lmy_tag.textContent = 'AI 问书';

    var lmy_text = document.createElement('span');
    lmy_text.className = 'lmy_ai-msg-text';

    var lmy_thinking = document.createElement('span');
    lmy_thinking.className = 'lmy_ai-thinking';
    lmy_thinking.innerHTML = '<i></i><i></i><i></i>';

    lmy_node.appendChild(lmy_tag);
    lmy_node.appendChild(lmy_thinking);
    lmy_node.appendChild(lmy_text);
    lmy_chat.appendChild(lmy_node);
    lmy_scroll_bottom();

    return { lmy_node: lmy_node, lmy_text: lmy_text, lmy_thinking: lmy_thinking };
  }

  function lmy_hide_suggest() {
    lmy_suggest.classList.add('lmy_ai-hide');
  }

  // 去掉模型偶尔输出的 Markdown 记号，保持纯文本排版
  function lmy_clean_text(lmy_text) {
    return lmy_text.replace(/\*\*/g, '').replace(/^#{1,6}\s*/gm, '');
  }

  // ===== 组装请求 =====
  function lmy_system_prompt() {
    var lmy_title = lmy_book_title();
    var lmy_author = lmy_book && lmy_book.lmy_author ? lmy_book.lmy_author : '未知';
    var lmy_intro = lmy_book && lmy_book.lmy_intro ? lmy_book.lmy_intro : '';
    return (
      '你是微信读书的“AI 问书”助手，正在和读者讨论《' + lmy_title + '》（作者：' + lmy_author + '）。' +
      (lmy_intro ? '书籍简介：' + lmy_intro + '。' : '') +
      '请围绕这本书回答，语言简洁有条理，控制在 350 字以内；使用纯文本，不要使用 Markdown 标题和加粗；' +
      '不确定的内容不要编造。'
    );
  }

  function lmy_request_messages(lmy_question) {
    var lmy_messages = [{ role: 'system', content: lmy_system_prompt() }];
    lmy_messages = lmy_messages.concat(lmy_history);
    lmy_messages.push({ role: 'user', content: lmy_question });
    return lmy_messages;
  }

  // ===== 流式解析 =====
  async function lmy_stream_answer(lmy_question, lmy_ui) {
    lmy_controller = new AbortController();

    var lmy_response = await fetch(lmy_ai_url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        lmy_messages: lmy_request_messages(lmy_question)
      }),
      signal: lmy_controller.signal
    });

    console.log('[AI 问书] 接口状态', lmy_response.status);

    if (!lmy_response.ok) {
      var lmy_error_text = '';
      try {
        var lmy_error_json = await lmy_response.json();
        lmy_error_text = lmy_error_json.message || lmy_error_json.msg || '';
      } catch (lmy_err) {
        lmy_error_text = '';
      }
      throw new Error('AI 服务返回错误（' + lmy_response.status + '）' + (lmy_error_text ? '：' + lmy_error_text : ''));
    }

    var lmy_reader = lmy_response.body.getReader();
    var lmy_decoder = new TextDecoder('utf-8');
    var lmy_buffer = '';
    var lmy_answer = '';
    var lmy_first_chunk = true;

    while (true) {
      var lmy_chunk = await lmy_reader.read();
      if (lmy_chunk.done) {
        break;
      }

      lmy_buffer += lmy_decoder.decode(lmy_chunk.value, { stream: true });
      var lmy_lines = lmy_buffer.split('\n');
      lmy_buffer = lmy_lines.pop();

      for (var lmy_i = 0; lmy_i < lmy_lines.length; lmy_i++) {
        var lmy_line = lmy_lines[lmy_i].trim();
        if (lmy_line.indexOf('data:') !== 0) {
          continue;
        }

        var lmy_payload = lmy_line.slice(5).trim();
        if (!lmy_payload || lmy_payload === '[DONE]') {
          continue;
        }

        var lmy_json;
        try {
          lmy_json = JSON.parse(lmy_payload);
        } catch (lmy_err) {
          continue;
        }

        var lmy_delta =
          lmy_json.choices &&
          lmy_json.choices[0] &&
          lmy_json.choices[0].delta &&
          lmy_json.choices[0].delta.content;

        if (!lmy_delta) {
          continue;
        }

        if (lmy_first_chunk) {
          lmy_first_chunk = false;
          lmy_ui.lmy_thinking.remove();
        }
        lmy_answer += lmy_delta;
        lmy_ui.lmy_text.textContent = lmy_clean_text(lmy_answer);
        lmy_scroll_bottom();
      }
    }

    if (!lmy_answer) {
      lmy_ui.lmy_thinking.remove();
      lmy_ui.lmy_text.textContent = '这次没有收到回答，请再问一次。';
      return;
    }

    lmy_history.push({ role: 'user', content: lmy_question });
    lmy_history.push({ role: 'assistant', content: lmy_answer });
    if (lmy_history.length > 6) {
      lmy_history = lmy_history.slice(-6);
    }
  }

  // ===== 发送问题 =====
  async function lmy_send_question(lmy_raw) {
    if (lmy_streaming) {
      return;
    }

    var lmy_question = (lmy_raw || '').trim();
    if (!lmy_question) {
      return;
    }

    lmy_input.value = '';
    lmy_hide_suggest();
    lmy_add_user_message(lmy_question);

    var lmy_ui = lmy_add_ai_message();
    lmy_set_streaming(true);
    lmy_scroll_bottom();

    try {
      await lmy_stream_answer(lmy_question, lmy_ui);
    } catch (lmy_err) {
      lmy_ui.lmy_thinking.remove();
      if (lmy_err && lmy_err.name === 'AbortError') {
        if (!lmy_ui.lmy_text.textContent) {
          lmy_ui.lmy_text.textContent = '已暂停，你可以继续问我。';
        }
      } else {
        console.error('[AI 问书] 调用失败', lmy_err);
        lmy_ui.lmy_text.textContent =
          '连接 AI 服务失败，请检查网络后重试。' + (lmy_err && lmy_err.message ? '（' + lmy_err.message + '）' : '');
        lmy_ui.lmy_text.classList.add('lmy_ai-msg-error');
      }
    } finally {
      if (lmy_ui.lmy_thinking.parentNode) {
        lmy_ui.lmy_thinking.remove();
      }
      lmy_controller = null;
      lmy_set_streaming(false);
      lmy_scroll_bottom();
    }
  }

  // ===== 预设问题渲染 =====
  function lmy_render_suggestions() {
    var lmy_title = lmy_book ? lmy_book.lmy_title : '';
    var lmy_list = lmy_question_sets[lmy_title] || lmy_default_questions;

    lmy_suggest.innerHTML = '';
    lmy_list.forEach(function (lmy_question) {
      var lmy_btn = document.createElement('button');
      lmy_btn.className = 'lmy_ai-suggest-btn';
      lmy_btn.type = 'button';
      lmy_btn.textContent = lmy_question;
      lmy_btn.addEventListener('click', function () {
        lmy_send_question(lmy_question);
      });
      lmy_suggest.appendChild(lmy_btn);
    });
  }

  function lmy_render_book() {
    var lmy_title = lmy_book_title();
    var lmy_book_node = document.getElementById('lmy-ai-book');
    lmy_book_node.textContent = '《' + lmy_title + '》';
    document.title = 'AI 问书 · ' + lmy_title + ' | 刘美怡';
  }

  // ===== 事件绑定 =====
  lmy_input.addEventListener('input', function () {
    if (!lmy_streaming) {
      lmy_send.disabled = lmy_input.value.trim() === '';
    }
  });

  lmy_input.addEventListener('keydown', function (lmy_event) {
    if (lmy_event.key === 'Enter') {
      lmy_event.preventDefault();
      lmy_send_question(lmy_input.value);
    }
  });

  lmy_send.addEventListener('click', function () {
    if (lmy_streaming) {
      if (lmy_controller) {
        lmy_controller.abort();
      }
      return;
    }
    lmy_send_question(lmy_input.value);
  });

  document.querySelectorAll('.lmy_ai-quick-btn').forEach(function (lmy_btn) {
    lmy_btn.addEventListener('click', function () {
      var lmy_template = lmy_quick_prompts[lmy_btn.getAttribute('data-lmy-quick')];
      if (!lmy_template) {
        return;
      }
      lmy_send_question(lmy_template.replace('{title}', lmy_book_title()));
    });
  });

  document.getElementById('lmy-ai-back').addEventListener('click', function () {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = lmy_book_id ? 'book_detail.html?lmy_id=' + lmy_book_id : 'discover.html';
    }
  });

  // ===== 初始化 =====
  lmy_render_suggestions();

  if (lmy_book_id) {
    window.lmyApi.lmy_request('/api/books/' + lmy_book_id).then(function (lmy_result) {
      if (lmy_result.code === 0 && lmy_result.data) {
        lmy_book = lmy_result.data;
        lmy_render_book();
        lmy_render_suggestions();
      }
    });
  }
})();
