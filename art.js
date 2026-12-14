/* ══════════════════════════════════════════════════════════════
   art.js — 手绘线条元素库（幽灵 / 鱼 / 月亮 / 电线杆 / 雨 / 网点 / 猫爪）
   全部原创 SVG 线稿，用 currentColor 描边，跟随主题色。
   ══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const A = {};

  function mount() {
    const bg = document.querySelector('.art-bg');
    if (bg && !bg.dataset.ready) {
      bg.dataset.ready = '1';
      bg.innerHTML =
        '<span class="art-bg__moon">' + A.moon({ w: 420 }) + '</span>' +
        '<span class="art-bg__halftone">' + A.halftone({ w: 260, cols: 16, rows: 14, gap: 9 }) + '</span>' +
        '<span class="art-bg__dust">' + A.dust({ n: 46 }) + '</span>' +
        '<span class="art-bg__rain">' + A.rain({ w: 240, n: 22 }) + '</span>';
    }
    document.querySelectorAll('[data-art]').forEach(el => {
      if (el.dataset.artDone) return;
      const kind = el.dataset.art;
      const w = Number(el.dataset.artW || 0) || undefined;
      if (typeof A[kind] === 'function') {
        el.innerHTML = A[kind]({ w: w, wave: el.dataset.wave !== '0' });
        el.dataset.artDone = '1';
      }
    });
  }

  /* 幽灵（とんがりくん）：一个带尖角的无脚小幽灵 */
  A.ghost = function (o) {
    o = o || {};
    const w = o.w || 120;
    return '<svg viewBox="0 0 120 150" width="' + w + '" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M20 138V58c0-22 18-40 40-40s40 18 40 40v80l-13-10-13 10-14-10-13 10-14-10z"/>' +
      '<circle cx="47" cy="62" r="3.2" fill="currentColor" stroke="none"/>' +
      '<circle cx="73" cy="62" r="3.2" fill="currentColor" stroke="none"/>' +
      (o.wave === false ? '<path d="M55 76c2.5 2.6 7.5 2.6 10 0"/>' : '<path d="M53 78c3 3.2 3.6 3.2 6.6 0 3 3.2 3.6 3.2 6.6 0"/>') +
      '</svg>';
  };

  /* 一条鱼：两笔弧线 + 尾巴 */
  A.fish = function (o) {
    o = o || {};
    const w = o.w || 120;
    return '<svg viewBox="0 0 120 60" width="' + w + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">' +
      '<path d="M14 30c14-14 40-16 58-8 8 4 14 8 20 8-6 0-12 4-20 8-18 8-44 6-58-8z"/>' +
      '<path d="M92 30l16-10v20z"/>' +
      '<circle cx="34" cy="27" r="2" fill="currentColor" stroke="none"/>' +
      '<path d="M46 30c4 3 10 3 14 0"/>' +
      '</svg>';
  };

  /* 月亮：一弯勾月 + 几粒星 */
  A.moon = function (o) {
    o = o || {};
    const w = o.w || 260;
    return '<svg viewBox="0 0 260 260" width="' + w + '" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">' +
      '<path d="M172 26c-46 8-80 48-80 96 0 54 44 98 98 98 18 0 35-5 50-13-58-10-102-60-102-121 0-24 7-46 19-64z"/>' +
      '<path d="M96 52l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" stroke-width="1.4"/>' +
      '<path d="M206 176l2.4 6 6 2.4-6 2.4-2.4 6-2.4-6-6-2.4 6-2.4z" stroke-width="1.2"/>' +
      '</svg>';
  };

  /* 电线杆与电线 */
  A.pole = function (o) {
    o = o || {};
    const w = o.w || 220;
    return '<svg viewBox="0 0 240 160" width="' + w + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">' +
      '<path d="M60 156V22"/><path d="M38 44h44M44 62h32"/>' +
      '<path d="M60 34c40 10 90 10 150-2"/><path d="M60 50c46 12 96 12 158 0"/>' +
      '<path d="M96 156V96c0-8 6-14 14-14h26c8 0 14 6 14 14v60" stroke-width="1.6" stroke-dasharray="2 6"/>' +
      '</svg>';
  };

  /* 稀疏的雨 / 划痕 */
  A.rain = function (o) {
    o = o || {};
    const w = o.w || 200, n = o.n || 18;
    let g = '';
    for (let i = 0; i < n; i++) {
      const x = (i * 37) % 220, y = (i * 53) % 150, l = 10 + (i % 4) * 6;
      g += '<path d="M' + x + ' ' + y + 'l-4 ' + l + '"/>';
    }
    return '<svg viewBox="0 0 240 160" width="' + w + '" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".5" aria-hidden="true">' + g + '</svg>';
  };

  /* 网点：印刷感的小圆点阵 */
  A.halftone = function (o) {
    o = o || {};
    const cols = o.cols || 12, rows = o.rows || 10, gap = o.gap || 10, w = o.w || 200;
    let g = '';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const rad = 0.8 + ((r + c) % 4) * 0.55;
        g += '<circle cx="' + (c * gap + gap / 2) + '" cy="' + (r * gap + gap / 2) + '" r="' + rad.toFixed(2) + '"/>';
      }
    }
    return '<svg viewBox="0 0 ' + cols * gap + ' ' + rows * gap + '" width="' + w + '" fill="currentColor" aria-hidden="true">' + g + '</svg>';
  };

  /* 纸屑 / 尘点 */
  A.dust = function (o) {
    o = o || {};
    const n = o.n || 40;
    let g = '';
    for (let i = 0; i < n; i++) {
      const x = (i * 89) % 600, y = (i * 37) % 300, r = (i % 3) * 0.5 + 0.5;
      g += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"/>';
    }
    return '<svg viewBox="0 0 600 300" fill="currentColor" aria-hidden="true">' + g + '</svg>';
  };

  /* 三根垂下来的电线（章节抬头用） */
  A.wires = function (o) {
    o = o || {};
    const w = o.w || 90;
    return '<svg viewBox="0 0 120 80" width="' + w + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">' +
      '<path d="M2 14c30 16 60 16 116 2"/><path d="M2 30c34 18 66 18 116 4"/><path d="M2 46c26 14 52 14 78 2"/>' +
      '<circle cx="34" cy="18" r="2" fill="currentColor" stroke="none"/><circle cx="86" cy="20" r="2" fill="currentColor" stroke="none"/>' +
      '</svg>';
  };

  /* 那只猫（用真实线稿位图，保持原样） */
  A.cat = function (o) {
    o = o || {};
    return '<img src="img/logo/cat-ink.png" alt="" loading="lazy" style="width:' + (o.w || 64) + 'px;height:auto">';
  };

  /* 一串猫爪 */
  A.paws = function (o) {
    o = o || {};
    const n = o.n || 6, gap = 16;
    let g = '';
    for (let i = 0; i < n; i++) {
      const x = 6 + i * gap, y = 12 + Math.sin(i * 1.1) * 2.4;
      g += '<g transform="translate(' + x + ' ' + y + ')">' +
        '<ellipse cx="0" cy="3" rx="3.4" ry="4.1" fill="currentColor"/>' +
        '<circle cx="-4.2" cy="-3.4" r="1.5" fill="currentColor"/>' +
        '<circle cx="-0.4" cy="-5.2" r="1.5" fill="currentColor"/>' +
        '<circle cx="3.6" cy="-3.8" r="1.5" fill="currentColor"/></g>';
    }
    return '<svg viewBox="0 0 ' + (6 + n * gap) + ' 20" width="' + (o.w || 120) + '" aria-hidden="true">' + g + '</svg>';
  };

  /* 朱印：方形红章 */
  A.stamp = function (o) {
    o = o || {};
    const w = o.w || 44;
    return '<svg viewBox="0 0 44 44" width="' + w + '" aria-hidden="true">' +
      '<rect x="1.5" y="1.5" width="41" height="41" fill="none" stroke="currentColor" stroke-width="2"/>' +
      '<path d="M15 15h14M22 15v16M15 31h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' +
      '</svg>';
  };

  /* ティースくん（牙齿君）：一颗长着两条腿的小臼齿 */
  A.teeth = function (o) {
    o = o || {};
    const w = o.w || 120;
    return '<svg viewBox="0 0 120 150" width="' + w + '" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M28 30c0-10 14-16 32-16s32 6 32 16c0 14-6 22-6 40 0 12 6 18 2 34-3 12-12 8-16-4l-6-20c-2-6-10-6-12 0l-6 20c-4 12-13 16-16 4-4-16 2-22 2-34 0-18-6-26-6-40z"/>' +
      '<path d="M40 46c3-4 9-4 12 0M68 46c3-4 9-4 12 0"/>' +
      '<path d="M52 62c4 4 12 4 16 0"/>' +
      '<path d="M46 112l-8 22M74 112l8 22"/>' +
      '</svg>';
  };

  A.mount = mount;
  global.YZArt = A;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})(window);
