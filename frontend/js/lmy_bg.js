/*
 * 姓名：刘美怡 | 学号：24002120211 |
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 说明：首页 Canvas 背景动画（粒子连线）
 */
(function () {
  'use strict';

  var lmy_canvas = document.getElementById('lmy-bg-canvas');
  if (!lmy_canvas) {
    console.error('[首页] 未找到 canvas 元素，背景动画未启动');
    return;
  }

  var lmy_ctx = lmy_canvas.getContext('2d');
  var lmy_link_distance = 130;
  var lmy_pointer = { x: null, y: null, radius: 150 };
  var lmy_dpr = 1;
  var lmy_width = 0;
  var lmy_height = 0;
  var lmy_particles = [];
  var lmy_animation_id = null;
  var lmy_reduced_motion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 根据画布尺寸生成粒子
  function lmy_create_particles() {
    var lmy_count = Math.min(90, Math.max(36, Math.floor((lmy_width * lmy_height) / 18000)));
    lmy_particles = [];
    for (var i = 0; i < lmy_count; i++) {
      lmy_particles.push({
        x: Math.random() * lmy_width,
        y: Math.random() * lmy_height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: 1.2 + Math.random() * 1.8
      });
    }
  }

  // 适配屏幕像素比与窗口尺寸
  function lmy_resize() {
    lmy_dpr = Math.min(window.devicePixelRatio || 1, 2);
    lmy_width = window.innerWidth;
    lmy_height = window.innerHeight;

    lmy_canvas.width = Math.floor(lmy_width * lmy_dpr);
    lmy_canvas.height = Math.floor(lmy_height * lmy_dpr);
    lmy_canvas.style.width = lmy_width + 'px';
    lmy_canvas.style.height = lmy_height + 'px';

    lmy_ctx.setTransform(lmy_dpr, 0, 0, lmy_dpr, 0, 0);
    lmy_create_particles();
    lmy_draw();
  }

  // 更新粒子位置
  function lmy_update() {
    for (var i = 0; i < lmy_particles.length; i++) {
      var lmy_p = lmy_particles[i];
      lmy_p.x += lmy_p.vx;
      lmy_p.y += lmy_p.vy;

      if (lmy_p.x < -20) lmy_p.x = lmy_width + 20;
      if (lmy_p.x > lmy_width + 20) lmy_p.x = -20;
      if (lmy_p.y < -20) lmy_p.y = lmy_height + 20;
      if (lmy_p.y > lmy_height + 20) lmy_p.y = -20;

      // 鼠标附近的粒子轻微避让
      if (lmy_pointer.x !== null) {
        var lmy_dx = lmy_p.x - lmy_pointer.x;
        var lmy_dy = lmy_p.y - lmy_pointer.y;
        var lmy_dist = Math.sqrt(lmy_dx * lmy_dx + lmy_dy * lmy_dy);
        if (lmy_dist < lmy_pointer.radius && lmy_dist > 0.001) {
          var lmy_force = (lmy_pointer.radius - lmy_dist) / lmy_pointer.radius;
          lmy_p.x += (lmy_dx / lmy_dist) * lmy_force * 1.6;
          lmy_p.y += (lmy_dy / lmy_dist) * lmy_force * 1.6;
        }
      }
    }
  }

  // 绘制粒子与连线
  function lmy_draw() {
    lmy_ctx.clearRect(0, 0, lmy_width, lmy_height);

    for (var i = 0; i < lmy_particles.length; i++) {
      var lmy_p = lmy_particles[i];

      for (var j = i + 1; j < lmy_particles.length; j++) {
        var lmy_q = lmy_particles[j];
        var lmy_dx = lmy_p.x - lmy_q.x;
        var lmy_dy = lmy_p.y - lmy_q.y;
        var lmy_dist = Math.sqrt(lmy_dx * lmy_dx + lmy_dy * lmy_dy);

        if (lmy_dist < lmy_link_distance) {
          var lmy_alpha = (1 - lmy_dist / lmy_link_distance) * 0.3;
          lmy_ctx.strokeStyle = 'rgba(31, 157, 95, ' + lmy_alpha.toFixed(3) + ')';
          lmy_ctx.lineWidth = 1;
          lmy_ctx.beginPath();
          lmy_ctx.moveTo(lmy_p.x, lmy_p.y);
          lmy_ctx.lineTo(lmy_q.x, lmy_q.y);
          lmy_ctx.stroke();
        }
      }

      // 鼠标与粒子的连线
      if (lmy_pointer.x !== null) {
        var lmy_pdx = lmy_p.x - lmy_pointer.x;
        var lmy_pdy = lmy_p.y - lmy_pointer.y;
        var lmy_pdist = Math.sqrt(lmy_pdx * lmy_pdx + lmy_pdy * lmy_pdy);

        if (lmy_pdist < lmy_pointer.radius) {
          var lmy_palpha = (1 - lmy_pdist / lmy_pointer.radius) * 0.42;
          lmy_ctx.strokeStyle = 'rgba(18, 102, 61, ' + lmy_palpha.toFixed(3) + ')';
          lmy_ctx.lineWidth = 1;
          lmy_ctx.beginPath();
          lmy_ctx.moveTo(lmy_p.x, lmy_p.y);
          lmy_ctx.lineTo(lmy_pointer.x, lmy_pointer.y);
          lmy_ctx.stroke();
        }
      }

      lmy_ctx.fillStyle = 'rgba(31, 157, 95, 0.55)';
      lmy_ctx.beginPath();
      lmy_ctx.arc(lmy_p.x, lmy_p.y, lmy_p.r, 0, Math.PI * 2);
      lmy_ctx.fill();
    }
  }

  function lmy_loop() {
    lmy_update();
    lmy_draw();
    lmy_animation_id = window.requestAnimationFrame(lmy_loop);
  }

  function lmy_start() {
    if (lmy_animation_id === null) {
      lmy_animation_id = window.requestAnimationFrame(lmy_loop);
    }
  }

  // 尺寸变化时重新适配
  var lmy_resize_timer = null;
  window.addEventListener('resize', function () {
    window.clearTimeout(lmy_resize_timer);
    lmy_resize_timer = window.setTimeout(lmy_resize, 150);
  });

  window.addEventListener('mousemove', function (lmy_event) {
    lmy_pointer.x = lmy_event.clientX;
    lmy_pointer.y = lmy_event.clientY;
  });

  window.addEventListener('mouseout', function () {
    lmy_pointer.x = null;
    lmy_pointer.y = null;
  });

  window.addEventListener('touchmove', function (lmy_event) {
    if (lmy_event.touches.length > 0) {
      lmy_pointer.x = lmy_event.touches[0].clientX;
      lmy_pointer.y = lmy_event.touches[0].clientY;
    }
  }, { passive: true });

  window.addEventListener('touchend', function () {
    lmy_pointer.x = null;
    lmy_pointer.y = null;
  });

  lmy_resize();

  if (lmy_reduced_motion) {
    console.log('[首页] 检测到减少动态效果偏好，背景动画保持静态');
  } else {
    lmy_start();
  }
})();
