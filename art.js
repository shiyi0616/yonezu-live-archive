/* ══════════════════════════════════════════════════════════════
   art.js — 手绘线条元素库
   幽灵、猫、鱼、月亮、电线杆、雨、网点。全部原创 SVG 线稿，
   只用 currentColor 描边，方便跟随主题色。
   ══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  /* 轻微手抖：把坐标抖 0.6px，让线条不那么"机器" */
  const j = (n, seed) => {
    const x = Math.sin((n + 1) * 12.9898 + (seed || 1) * 78.233) * 43758.5453;
    return n + ((x - Math.floor(x)) - 0.5) * 0.9;
  };

  const A = {
    /* 幽灵：圆头 + 波浪下摆 + 两点眼 */
    ghost(o) {
      o = o || {};
      const w = o.w || 120, eye = o.eye === false ? '' :
        `<circle cx="44" cy="52" r="3.4" fill="currentColor" stroke="none"/>
         <circle cx="76" cy="52" r="3.4" fill="currentColor" stroke="none"/>`;
      const mouth = o.mouth === false ? '' :
        `<path d="M53 66c3.2 3.4 8 3.4 11.2 0" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>`;
      const bottom = o.wave === false ? 'L22 92' : 'q7 10 14 0 t14 0 t14 0 t14 0 t14 0 t14 0 L98 92';
      return `<svg viewBox="0 0 120 116" width="${w}" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M22 92 22 44a38 38 0 0 1 76 0v48 ${bottom}" />
        ${eye}${mouth}
      </svg>`;
    },

    /* 猫：坐姿，尾巴卷，耳朵两根线 */
    cat(o) {
      o = o || {};
      const w = o.w || 120;
      return `<svg viewBox="0 0 120 120" width="${w}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M38 40 30 22l16 8M78 40l8-18-16 8"/>
        <path d="M34 44c0-12 11-20 26-20s26 8 26 20c0 14-4 24-4 34 0 8 3 12 3 18H35c0-6 3-10 3-18 0-10-4-20-4-34z"/>
        <circle cx="47" cy="46" r="2.6" fill="currentColor" stroke="none"/>
        <circle cx="73" cy="46" r="2.6" fill="currentColor" stroke="none"/>
        <path d="M57 54v5M57 59c-2 2.4-5 2.6-7 .8M57 59c2 2.4 5 2.6 7 .8"/>
        <path d="M92 92c8 2 12 8 10 14s-10 8-16 4"/>
        <path d="M35 74c-6-2-10-8-10-14"/>
        <path d="M44 72h26M44 79h26"/>
      </svg>`;
    },

    /* 电线：三条下垂的弧线 */
    wires(o) {
      const w = (o && o.w) || 240;
      let s = '';
      for (let i = 0; i < 3; i++) {
        const y = 26 + i * 15;
        s += `<path d="M2 ${y}c${w * 0.25} 16 ${w * 0.42} 16 ${w * 0.5} 2s${w * 0.25} -14 ${w * 0.48} 2" stroke-width="${1.6 - i * 0.2}" opacity="${0.9 - i * 0.18}"/>`;
      }
      return `<svg viewBox="0 0 ${w} 90" width="${w}" fill="none" stroke="currentColor" stroke-linecap="round" aria-hidden="true">${s}</svg>`;
    },

    /* 鱼：一首歌的隐喻 */
    fish(o) {
      const w = (o && o.w) || 90;
      return `<svg viewBox="0 0 100 60" width="${w}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M14 30c10-14 30-20 46-20 12 0 22 8 26 20-4 12-14 20-26 20-16 0-36-6-46-20z"/>
        <path d="M86 30l12-12v24z"/>
        <circle cx="38" cy="26" r="2.4" fill="currentColor" stroke="none"/>
        <path d="M50 20c4 6 4 14 0 20"/>
      </svg>`;
    },

    /* 月亮：弯月 + 一圈虚线光晕 */
    moon(o) {
      const w = (o && o.w) || 140;
      return `<svg viewBox="0 0 140 140" width="${w}" fill="none" stroke="currentColor" aria-hidden="true">
        <circle cx="70" cy="70" r="64" stroke-width="1.4" stroke-dasharray="2 7"/>
        <path d="M88 24a48 48 0 1 0 0 92 40 40 0 0 1 0-92z" stroke-width="2.6" fill="none"/>
      </svg>`;
    },

    /* 电线杆 + 垂线 */
    pole(o) {
      const w = (o && o.w) || 160;
      let lines = '';
      for (let i = 0; i < 4; i++) lines += `<path d="M${40 + i * 22} 26c14 10 30 10 44 0" stroke-width="1.6" opacity=".7"/>`;
      return `<svg viewBox="0 0 160 320" width="${w}" fill="none" stroke="currentColor" stroke-linecap="round" aria-hidden="true">
        <path d="M78 24v284" stroke-width="5"/>
        <path d="M46 52h64M52 76h52M58 100h40" stroke-width="3"/>
        ${lines}
      </svg>`;
    },

    /* 雨：斜虚线 */
    rain(o) {
      const w = (o && o.w) || 200, n = (o && o.n) || 26;
      let s = '';
      for (let i = 0; i < n; i++) {
        const x = j((i * 37) % 200, i), y = j((i * 53) % 300, i + 3);
        s += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}l-6 14" stroke-width="1.4" opacity="${(0.25 + (i % 4) * 0.12).toFixed(2)}"/>`;
      }
      return `<svg viewBox="0 0 200 300" width="${w}" fill="none" stroke="currentColor" aria-hidden="true">${s}</svg>`;
    },

    /* 网点：半调渐隐的圆点块 */
    halftone(o) {
      o = o || {};
      const cols = o.cols || 14, rows = o.rows || 10, gap = o.gap || 10;
      let s = '';
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const t = (r / rows) * (c / cols);
          const rad = Math.max(0.4, (1 - t) * 2.6);
          s += `<circle cx="${(c * gap + gap / 2).toFixed(1)}" cy="${(r * gap + gap / 2).toFixed(1)}" r="${rad.toFixed(2)}" fill="currentColor" stroke="none"/>`;
        }
      }
      return `<svg viewBox="0 0 ${cols * gap} ${rows * gap}" width="${(o.w || cols * gap)}" aria-hidden="true">${s}</svg>`;
    },

    /* 星星点：极浅的星尘 */
    dust(o) {
      o = o || {};
      const n = o.n || 40, w = o.w || 400, h = o.h || 200;
      let s = '';
      for (let i = 0; i < n; i++) {
        const x = j((i * 97) % w, i), y = j((i * 57) % h, i + 9);
        const r = (i % 5 === 0) ? 1.5 : 0.9;
        s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="currentColor" opacity="${(0.3 + (i % 3) * 0.2).toFixed(2)}"/>`;
      }
      return `<svg viewBox="0 0 ${w} ${h}" width="${w}" fill="currentColor" stroke="none" aria-hidden="true">${s}</svg>`;
    },

    /* 猫的脚印：走一行 */
    paws(o) {
      const n = (o && o.n) || 6, w = (o && o.w) || 260;
      let s = '';
      for (let i = 0; i < n; i++) {
        const x = 18 + i * (w - 36) / Math.max(1, n - 1);
        const y = 14 + Math.sin(i * 1.1) * 6;
        s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${i % 2 ? 6 : -6})">
          <ellipse cx="0" cy="4" rx="5" ry="6" fill="currentColor" stroke="none" opacity=".55"/>
          <circle cx="-5.5" cy="-3" r="1.9" fill="currentColor" stroke="none" opacity=".55"/>
          <circle cx="0" cy="-5" r="1.9" fill="currentColor" stroke="none" opacity=".55"/>
          <circle cx="5.5" cy="-3" r="1.9" fill="currentColor" stroke="none" opacity=".55"/>
        </g>`;
      }
      return `<svg viewBox="0 0 ${w} 30" width="${w}" aria-hidden="true">${s}</svg>`;
    }
  };

  /* 极简大陆轮廓：用经纬度写、按等经纬投影画。
     只求"看得出是地球"，不追求地理精度。 */
  const LANDS = [
    [[-168,66],[-150,70],[-125,72],[-100,74],[-80,72],[-62,60],[-55,48],[-66,44],[-75,35],[-81,26],[-97,26],[-105,22],[-114,30],[-124,40],[-130,54],[-140,60]],
    [[-92,16],[-83,9],[-77,8],[-70,11],[-60,10],[-50,0],[-35,-6],[-40,-22],[-55,-35],[-70,-52],[-75,-45],[-72,-20],[-80,-5],[-84,8]],
    [[-17,21],[-17,15],[0,5],[9,4],[12,-6],[14,-22],[18,-34],[27,-34],[33,-26],[40,-15],[43,-2],[51,11],[43,12],[35,22],[33,31],[20,32],[10,37],[-6,36]],
    [[-10,36],[0,44],[5,52],[10,58],[20,70],[35,72],[50,70],[70,73],[90,76],[110,74],[130,72],[143,60],[142,50],[135,44],[122,40],[120,32],[110,22],[100,10],[95,16],[88,22],[80,15],[74,20],[66,25],[58,28],[48,30],[36,36],[28,41],[20,38],[10,44]],
    [[68,24],[74,8],[88,22],[80,26]],
    [[113,-22],[130,-12],[142,-11],[150,-25],[146,-38],[135,-35],[118,-34]],
    [[130,32],[136,34],[141,40],[145,44],[141,42],[137,37],[132,33]],
    [[-6,50],[-2,58],[0,54],[-5,49]],
    [[43,-12],[50,-15],[48,-25],[43,-20]]
  ];
  const PX = lon => (lon + 180) / 360 * 1000;
  const PY = lat => (90 - lat) / 180 * 500;
  const toPath = pts => pts.map((p, i) => (i ? 'L' : 'M') + PX(p[0]).toFixed(1) + ' ' + PY(p[1]).toFixed(1)).join(' ') + ' Z';

  A.world = function (o) {
    o = o || {};
    const d = LANDS.map(toPath).join(' ');
    return `<svg viewBox="0 0 1000 500" width="${o.w || 1000}" aria-hidden="true">
      <path d="${d}" fill="currentColor" fill-opacity=".06" stroke="currentColor" stroke-opacity=".22" stroke-width="1" stroke-linejoin="round"/>
    </svg>`;
  };

  /* ── 把装饰挂上去 ─────────────────────────────────────────── */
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
