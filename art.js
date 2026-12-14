/* ══════════════════════════════════════════════════════════════
   art.js — 手绘线条元素库
   幽灵、猫、鱼、月亮、电线杆、雨、网点。全部原创 SVG 线稿，
   只用 currentColor 描边，方便跟随主题色。
   ══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  function mount() {
    const bg = document.querySelector('.art-bg');
    if (bg && !bg.dataset.ready) {
      bg.dataset.ready = '1';
      bg.innerHTML = `
        <span class="art-bg__moon">${A.moon({ w: 420 })}</span>
        <span class="art-bg__halftone">${A.halftone({ w: 260, cols: 16, rows: 14, gap: 9 })}</span>
        <span class="art-bg__dust">${A.dust({ w: 600, h: 300, n: 46 })}</span>
        <span class="art-bg__rain">${A.rain({ w: 240, n: 22 })}</span>`;
    }
    document.querySelectorAll('[data-art]').forEach(el => {
      if (el.dataset.artDone) return;
      const kind = el.dataset.art;
      const w = Number(el.dataset.artW || 0) || undefined;
      if (A[kind]) { el.innerHTML = A[kind]({ w: w, wave: el.dataset.wave !== '0', eye: el.dataset.eye !== '0' }); el.dataset.artDone = '1'; }
    });
  }

  /* 一串猫爪 */
  A.paws = function (o) {
    o = o || {};
    const n = o.n || 6, gap = 16;
    let g = '';
    for (let i = 0; i < n; i++) {
      const x = 6 + i * gap, y = 12 + Math.sin(i * 1.1) * 2.4;
      g += `<g transform="translate(${x} ${y})">
        <ellipse cx="0" cy="3" rx="3.4" ry="4.1" fill="currentColor"/>
        <circle cx="-4.2" cy="-3.4" r="1.5" fill="currentColor"/>
        <circle cx="-0.4" cy="-5.2" r="1.5" fill="currentColor"/>
        <circle cx="3.6" cy="-3.8" r="1.5" fill="currentColor"/>
      </g>`;
    }
    return `<svg viewBox="0 0 ${6 + n * gap} 20" width="${o.w || 120}" aria-hidden="true">${g}</svg>`;
  };

  A.mount = mount;
  global.YZArt = A;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})(window);
