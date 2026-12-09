/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
 * 说明：AI 问书接口，由服务端调用硅基流动大模型并流式转发；API Key 仅保存在 backend/.env
 */
const dns = require('dns');
const lmy_ai_url = 'https://api.siliconflow.cn/v1/chat/completions';
const lmy_ai_model = process.env.SILICONFLOW_MODEL || 'Qwen/Qwen2.5-7B-Instruct';

// 部分网络环境 IPv6 不可达，优先使用 IPv4，避免流式请求长时间挂起
dns.setDefaultResultOrder('ipv4first');

// 只透传必要字段，避免把超长或非法内容转给大模型
function lmy_normalize_messages(lmy_raw) {
  if (!Array.isArray(lmy_raw)) {
    return null;
  }

  const lmy_list = lmy_raw
    .slice(0, 10)
    .filter((lmy_item) => lmy_item && typeof lmy_item.content === 'string' && lmy_item.content.trim())
    .map((lmy_item) => ({
      role: ['system', 'user', 'assistant'].indexOf(lmy_item.role) !== -1 ? lmy_item.role : 'user',
      content: lmy_item.content.slice(0, 2000),
    }));

  return lmy_list.length ? lmy_list : null;
}

const lmy_chat = async (lmy_req, lmy_res) => {
  const lmy_key = process.env.SILICONFLOW_API_KEY;
  if (!lmy_key) {
    return lmy_res.status(500).json({
      code: 1,
      msg: '未配置 SILICONFLOW_API_KEY，请检查 backend/.env',
      data: null,
    });
  }

  const lmy_messages = lmy_normalize_messages(lmy_req.body && lmy_req.body.lmy_messages);
  if (!lmy_messages) {
    return lmy_res.status(400).json({ code: 1, msg: '请求参数 lmy_messages 不合法', data: null });
  }

  const lmy_abort = new AbortController();
  // 仅当客户端提前断开（响应尚未结束）时中止上游请求
  lmy_res.on('close', () => {
    if (!lmy_res.writableEnded) {
      lmy_abort.abort();
    }
  });

  let lmy_upstream;
  try {
    lmy_upstream = await fetch(lmy_ai_url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + lmy_key,
      },
      body: JSON.stringify({
        model: lmy_ai_model,
        messages: lmy_messages,
        stream: true,
        temperature: 0.7,
        max_tokens: 1200,
      }),
      signal: lmy_abort.signal,
    });
  } catch (lmy_err) {
    if (lmy_err.name === 'AbortError') {
      return;
    }
    console.error('[AI 问书] 请求硅基流动失败', lmy_err.message);
    return lmy_res.status(502).json({ code: 1, msg: 'AI 服务连接失败，请稍后重试', data: null });
  }

  if (!lmy_upstream.ok) {
    let lmy_detail = '';
    try {
      const lmy_error_json = await lmy_upstream.json();
      lmy_detail = lmy_error_json.message || lmy_error_json.msg || '';
    } catch (lmy_err) {
      lmy_detail = '';
    }
    console.error('[AI 问书] 硅基流动返回错误', lmy_upstream.status, lmy_detail);
    return lmy_res.status(502).json({
      code: 1,
      msg: 'AI 服务返回错误（' + lmy_upstream.status + '）' + (lmy_detail ? '：' + lmy_detail : ''),
      data: null,
    });
  }

  // 以 SSE 流式转发给前端，便于实现“边输出边显示”和随时暂停
  lmy_res.status(200);
  lmy_res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  lmy_res.setHeader('Cache-Control', 'no-cache');
  lmy_res.setHeader('Connection', 'keep-alive');
  lmy_res.setHeader('X-Accel-Buffering', 'no');
  if (typeof lmy_res.flushHeaders === 'function') {
    lmy_res.flushHeaders();
  }

  const lmy_reader = lmy_upstream.body.getReader();
  try {
    while (true) {
      const lmy_chunk = await lmy_reader.read();
      if (lmy_chunk.done) {
        break;
      }
      lmy_res.write(Buffer.from(lmy_chunk.value));
    }
  } catch (lmy_err) {
    if (lmy_err.name !== 'AbortError') {
      console.error('[AI 问书] 流式转发中断', lmy_err.message);
    }
  } finally {
    lmy_res.end();
  }
};

module.exports = {
  lmy_chat,
};
