/* 米津玄師 ライブ・レシート — app.js
 * 结构：工具 → 数据模型 → 状态 → 路由 → 各视图渲染 → 小票画布 → 绑定
 * 依赖：data.js（window.YZ / YZ_NEWS / YZ_MV）、data-add.js（window.YZ_ADD）
 */
(() => {
  'use strict';

  const YZ = window.YZ || {};
  const NEWS = window.YZ_NEWS || [];
  const MVS = window.YZ_MV || [];
  const ADD = window.YZ_ADD || { trivia: [], glossary: [], cities: {}, media: [], picks: [] };

  /* ── 工具 ───────────────────────────────────────── */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const pad = n => String(n).padStart(2, '0');
  const fmt = d => String(d || '').replace(/-/g, '.');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const cut = (s, n) => { const t = String(s || ''); return t.length > n ? t.slice(0, n - 1) + '…' : t; };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  if (document.documentElement) {
    window.addEventListener('error', () => {
      const n = $('#err-note');
      if (n) n.hidden = false;
    });
  }

  /* webp + srcset + 懒加载，失败时回落到占位字 */
  function pic(src, alt, size, ratio) {
    const base = src.replace(/\.(jpg|jpeg|png)$/i, '');
    const h = Math.round(size / (ratio || 1));
    return `<picture>
      <source type="image/webp" srcset="${base}-480.webp 480w, ${base}-960.webp 960w"
        sizes="(max-width: 680px) 45vw, 300px">
      <img src="${src}" alt="${esc(alt)}" loading="lazy" decoding="async"
        width="${size}" height="${h}"
        onerror="this.closest('.th,.cv,.thumb').classList.add('imgfail')">
    </picture>`;
  }

  /* ── 数据模型 ───────────────────────────────────── */
  const shows = [];
  (YZ.ghost || []).forEach(s => {
    shows.push({
      id: 'g' + s.d + s.v, d: s.d, w: s.w, time: s.time, v: s.v, r: s.r, city: '',
      kind: 'ghost', tour: s.tour || '米津玄師 2026 TOUR / GHOST',
      s: s.s || [], e: s.e || [], verified: true
    });
  });
  (YZ.world || []).forEach(w => {
    shows.push({
      id: 'w' + w.d + w.v, d: w.d, w: w.w, time: w.time, v: w.v, r: w.r, city: w.city || '',
      kind: 'world', tour: w.tour || 'KENSHI YONEZU 2025 WORLD TOUR / JUNK',
      s: w.s || [], e: w.e || [],
      verified: !!w.verified || ['上海', '台北'].indexOf(w.city) >= 0
    });
  });
  shows.sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0));

  const songCount = s => (s.s ? s.s.length : 0) + (s.e ? s.e.length : 0);
  const allSongs = new Set();
  shows.forEach(s => (s.s || []).concat(s.e || []).forEach(x => allSongs.add(x)));
  (YZ.albums || []).forEach(a => (a.songs || []).forEach(x => allSongs.add(x.n)));
  const venues = new Set(shows.map(s => s.v));

  /* ── 状态 ───────────────────────────────────────── */
  const KEY = 'yz.live.v2';
  const state = {
    sel: new Set(),
    fav: new Set(),
    q: '',
    filter: 'all',
    attach: true,
    setMode: 'full',
    name: '',
    rot: true,
    tlOpen: false
  };

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (Array.isArray(raw.sel)) state.sel = new Set(raw.sel);
      if (Array.isArray(raw.fav)) state.fav = new Set(raw.fav);
      if (typeof raw.attach === 'boolean') state.attach = raw.attach;
      if (raw.setMode) state.setMode = raw.setMode;
      if (typeof raw.name === 'string') state.name = raw.name;
      if (typeof raw.rot === 'boolean') state.rot = raw.rot;
    } catch (e) { /* 存储坏了就当空 */ }
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        sel: [...state.sel], fav: [...state.fav],
        attach: state.attach, setMode: state.setMode, name: state.name, rot: state.rot
      }));
    } catch (e) { /* 隐私模式下忽略 */ }
  }

  const picked = () => shows.filter(s => state.sel.has(s.id)).sort((a, b) => (a.d > b.d ? 1 : -1));

  /* ── 路由 ───────────────────────────────────────── */
  const VIEWS = {
    home: 'v-home', receipt: 'v-receipt', archive: 'v-archive',
    works: 'v-works', tour: 'v-tour', news: 'v-news', extra: 'v-extra', about: 'v-about'
  };
  let current = 'home';

  function route() {
    const raw = (location.hash || '#/').replace(/^#\/?/, '').split('?')[0] || 'home';
    const name = VIEWS[raw] ? raw : 'home';
    current = name;
    Object.keys(VIEWS).forEach(k => {
      const el = document.getElementById(VIEWS[k]);
      if (el) el.classList.toggle('on', k === name);
    });
    $$('.nav a').forEach(a => {
      if (a.dataset.nav === name) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    document.title = (name === 'home'
      ? '米津玄師 ライブ・レシート｜粉丝档案 · 小票生成'
      : ({ receipt: '小票生成', archive: '年表', works: '作品', tour: '巡演与地图', news: '资讯与媒体', extra: '冷知识与术语', about: '关于' }[name] || '') + '｜米津玄師 ライブ・レシート');
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    if (name === 'receipt') requestAnimationFrame(() => { redrawReceipt(); });
  }

  /* ── 首页 ───────────────────────────────────────── */
  function renderHome() {
    const st = [
      ['shows', YZ.meta && YZ.meta.showsTotal ? YZ.meta.showsTotal : shows.length],
      ['tours', (YZ.tours || []).length],
      ['songs', allSongs.size],
      ['venues', venues.size]
    ];
    st.forEach(([k, v]) => {
      const el = document.querySelector(`[data-c="${k}"]`);
      if (el) el.textContent = v;
    });

    const picks = $('#picks');
    if (picks) {
      picks.innerHTML = (ADD.picks || []).map(p => `<a href="${p.href}">
        <em>${esc(p.k)}</em><b>${esc(p.t)}</b><p>${esc(p.b)}</p></a>`).join('');
    }

    const tl = $('#home-timeline');
    if (tl) {
      tl.innerHTML = (YZ.timeline || []).slice(-5).reverse().map(x => `
        <div class="tour" style="border-left-width:1px">
          <header><span class="mono small muted">${esc(x.y)}</span><h3>${esc(x.t)}</h3></header>
          <p class="note" style="margin-top:6px">${esc(x.b)}</p>
        </div>`).join('');
    }

    const hn = $('#home-news');
    if (hn) hn.innerHTML = NEWS.slice(0, 3).map(newsCard).join('');

    const ht = $('#home-trivia');
    if (ht) ht.innerHTML = (ADD.trivia || []).slice(0, 3).map(triviaCard).join('');
  }

  /* ── 资讯 ───────────────────────────────────────── */
  function newsCard(n) {
    const link = n.u ? `<a href="${esc(n.u)}" target="_blank" rel="noopener noreferrer">` : '<span>';
    const close = n.u ? '</a>' : '</span>';
    return `<article class="nw">
      <div class="th">${n.img ? pic(n.img, n.t, 240, 4 / 3) : ''}</div>
      <div>
        <time datetime="${esc(n.d)}">${esc(fmt(n.d))}</time>
        <h3>${link}${esc(n.t)}${close}</h3>
        <p>${esc(n.b)}</p>
      </div>
    </article>`;
  }

  function renderNews() {
    const box = $('#news');
    if (box) box.innerHTML = NEWS.map(newsCard).join('');

    const m = $('#media');
    if (m) {
      m.innerHTML = (ADD.media || []).map(x => {
        const body = x.u
          ? `<a href="${esc(x.u)}" target="_blank" rel="noopener noreferrer">${esc(x.t)}</a>`
          : esc(x.t);
        return `<li><time datetime="${esc(x.d)}">${esc(x.d)}</time>
          <span class="kind">${esc(x.kind)}</span>
          <div><b>${body}</b><p class="small muted" style="margin:2px 0 0">${esc(x.b)}</p></div></li>`;
      }).join('');
    }
  }

  /* ── 年表 ───────────────────────────────────────── */
  function renderTimeline() {
    const box = $('#timeline');
    if (!box) return;
    const list = (YZ.timeline || []).slice().reverse();
    const limit = state.tlOpen ? list.length : 6;
    box.innerHTML = list.slice(0, limit).map(x => `
      <div class="tour" style="border-left-width:1px">
        <header><span class="mono small" style="color:var(--shu-deep)">${esc(x.y)}</span><h3>${esc(x.t)}</h3></header>
        <p class="note" style="margin-top:6px">${esc(x.b)}</p>
      </div>`).join('');
    const btn = $('#tl-toggle');
    if (btn) {
      btn.textContent = state.tlOpen ? '收起' : `展开全部（${list.length} 条）`;
      btn.setAttribute('aria-pressed', String(state.tlOpen));
      btn.hidden = list.length <= 6;
    }
  }

  function rotationBox(tourShows) {
    if (!state.rot || tourShows.length < 3) return '';
    const counts = new Map();
    tourShows.forEach(s => (s.s || []).forEach(x => counts.set(x, (counts.get(x) || 0) + 1)));
    const arr = [...counts.entries()].sort((a, b) => b[1] - a[1]);
    if (!arr.length) return '';
    const max = arr[0][1];
    const rows = arr.slice(0, 12).map(([n, c]) => {
      const rotating = c < tourShows.length;
      return `<div class="bar${rotating ? ' rotating' : ''}">
        <span>${esc(cut(n, 18))}</span>
        <span class="fill" style="width:${Math.round(c / max * 100)}%"></span>
        <span>${c}/${tourShows.length}</span>
      </div>`;
    }).join('');
    const rot = arr.filter(([, c]) => c < tourShows.length).length;
    return `<div class="rot">
      <h4>曲目统计 · ${tourShows.length} 场 · 固定 ${arr.length - rot} 首 / 轮换 ${rot} 首</h4>
      ${rows}
    </div>`;
  }

  function showRow(s, opts) {
    const est = s.verified ? '' : ' <span class="est">推定</span>';
    if (opts && opts.compact) {
      return `<li><span class="d">${esc(fmt(s.d))}${s.w ? '（' + esc(s.w) + '）' : ''}<br><span class="muted">${esc(s.time || '')}</span></span>
        <span class="v">${esc(s.v)}${est}</span>
        <span class="r">${esc(s.r || '')}</span>
        <span class="n">${songCount(s)} 曲</span></li>`;
    }
    return `<li><span class="d">${esc(fmt(s.d))}（${esc(s.w || '')}）${esc(s.time || '')}</span>
      <span class="v">${esc(s.v)}${est}</span>
      <span class="r">${esc(s.r || '')}</span>
      <span class="n">${songCount(s)} 曲</span></li>`;
  }

  function renderTours() {
    const box = $('#tours');
    if (!box) return;
    const groups = [
      { id: 'ghost', name: '2026 TOUR / GHOST', list: shows.filter(s => s.kind === 'ghost') },
      { id: 'world', name: '2025 WORLD TOUR / JUNK', list: shows.filter(s => s.kind === 'world').slice().sort((a, b) => (a.d < b.d ? -1 : 1)) }
    ];
    let html = '';
    groups.forEach(g => {
      if (!g.list.length) return;
      const total = g.list.reduce((a, s) => a + songCount(s), 0);
      html += `<div class="year">${esc(g.name)}—— 逐场曲序（全 ${g.list.length} 场 / ${total} 曲）</div>
        <div class="tour">
          <ul class="shows">${g.list.map(s => showRow(s)).join('')}</ul>
          ${rotationBox(g.list)}
        </div>`;
    });

    (YZ.tours || []).filter(t => (t.main || []).length).forEach(t => {
      html += `<div class="year">${esc(String(t.from || '').slice(0, 4))} · ${esc(t.name)}</div>
        <div class="tour">
          <header><h3>${esc(t.name)}</h3>
            <span class="tag">${esc(String(t.from || '').slice(0, 4))}–${esc(String(t.to || '').slice(2, 4))}</span>
            <span class="meta">${esc(fmt(t.from))} — ${esc(fmt(t.to))} · ${t.shows} 场 · ${t.venues} 会場</span></header>
          ${t.note ? `<p class="note">${esc(t.note)}</p>` : ''}
          <p class="small muted" style="margin-top:8px">本巡演收录基本セットリスト（${t.main.length} 曲${t.encore && t.encore.length ? ' + 返场 ' + t.encore.length : ''}），参考公演：${esc(t.refVenue || '—')}${t.refDate ? '（' + esc(fmt(t.refDate)) + '）' : ''}</p>
        </div>`;
    });

    const up = (YZ.tours || []).filter(t => !(t.main || []).length);
    if (up.length) {
      html += `<div class="year">即将开始</div>`;
      up.forEach(t => {
        html += `<div class="tour" style="border-left-color:var(--shu)">
          <header><h3>${esc(t.name)}</h3><span class="tag shu">開催前</span></header>
          <p class="meta">${esc(fmt(t.from))} — ${esc(fmt(t.to))} · ${t.shows} 场 · ${t.venues} 会場</p>
          ${t.note ? `<p class="note">${esc(t.note)}</p>` : ''}
        </div>`;
      });
    }
    box.innerHTML = html;
  }

  /* ── 作品 ───────────────────────────────────────── */
  function renderWorks() {
    const box = $('#albums');
    if (!box) return;
    const albums = YZ.albums || [];
    box.innerHTML = albums.map(a => `
      <article class="work">
        <div class="cv">
          ${pic(`img/albums/${a.key}.jpg`, `${a.name} 封面`, 300, 1)}
          <span class="fallback" aria-hidden="true">米</span>
          <span class="yr">${esc(a.year || '')}</span>
        </div>
        <h3 lang="ja">${esc(a.name)}</h3>
        <div class="jp" lang="ja">${esc(a.jp || '')}</div>
        <p class="story">${esc(a.story || '')}</p>
        <p class="tr">${esc((a.tracks || []).slice(0, 4).join(' / '))}</p>
        <p class="small muted" style="margin-top:4px">${a.count || 0} 曲 · 现场被演奏 ${a.total || 0} 回</p>
      </article>`).join('');
    const c = $('#alb-count');
    if (c) c.textContent = `${albums.length} 张`;

    const mvBox = $('#mvs');
    if (mvBox) {
      mvBox.innerHTML = MVS.map(m => `
        <article class="mv">
          <a href="${esc(m.u)}" target="_blank" rel="noopener noreferrer">
            <div class="thumb">${pic(m.img, m.t + ' 封面', 320, 16 / 9)}<span class="play" aria-hidden="true">▶ PLAY</span></div>
            <h3 lang="ja">${esc(m.t)}</h3>
            <p lang="ja">${esc(m.sub || '')}</p>
          </a>
        </article>`).join('');
    }
  }

  /* ── 巡演与地图 ─────────────────────────────────── */
  const P = (lat, lon) => [Math.round((lon + 180) / 360 * 1000), Math.round((90 - lat) / 180 * 500)];

  function renderMap() {
    const svg = $('#map');
    if (!svg) return;
    const g = $('.grid', svg);
    if (g) {
      let lines = '';
      for (let lon = -150; lon <= 150; lon += 30) {
        const x = (lon + 180) / 360 * 1000;
        lines += `<line x1="${x}" y1="0" x2="${x}" y2="500"/>`;
      }
      for (let lat = -60; lat <= 60; lat += 30) {
        const y = (90 - lat) / 180 * 500;
        lines += `<line x1="0" y1="${y}" x2="1000" y2="${y}"/>`;
      }
      // 经纬刻度：坐标纸的感觉
      const tx = (lon) => (lon + 180) / 360 * 1000;
      const ty = (lat) => (90 - lat) / 180 * 500;
      [-150, -90, -30, 30, 90, 150].forEach(lon => {
        lines += `<text x="${tx(lon) + 4}" y="14" font-size="9" fill="#8a8073" font-family="ui-monospace, monospace">${Math.abs(lon)}°${lon < 0 ? 'W' : 'E'}</text>`;
      });
      [60, 30, 0, -30].forEach(lat => {
        lines += `<text x="6" y="${ty(lat) - 5}" font-size="9" fill="#8a8073" font-family="ui-monospace, monospace">${Math.abs(lat)}°${lat < 0 ? 'S' : 'N'}</text>`;
      });
      g.innerHTML = lines;
    }

    const world = (YZ.world || []).slice().sort((a, b) => (a.d < b.d ? -1 : 1));
    const dots = $('#map-dots'), arcs = $('#map-arcs');
    let dotHtml = '', arcHtml = '', prev = null;
    world.forEach((w, i) => {
      const c = ADD.cities[w.city];
      if (!c) return;
      const [x, y] = P(c.lat, c.lon);
      if (prev) {
        const mx = (prev[0] + x) / 2, my = (prev[1] + y) / 2 - 38;
        arcHtml += `<path class="arc" d="M${prev[0]} ${prev[1]} Q${mx} ${my} ${x} ${y}"/>`;
      }
      prev = [x, y];
      const dy = (w.city === 'パリ' || w.city === '台北') ? -8 : 4;
      const dx = (w.city === 'ロンドン' || w.city === 'ソウル') ? -10 : 9;
      const anchor = dx < 0 ? 'end' : 'start';
      dotHtml += `<g tabindex="0" role="button" aria-label="${esc(w.city)}：${esc(fmt(w.d))} ${esc(w.v)}" data-city="${esc(w.city)}" class="city">
        <circle class="dot w" cx="${x}" cy="${y}" r="${i === 0 ? 5 : 4}"/>
        <circle class="focus" cx="${x}" cy="${y}" r="10" opacity="0"/>
        <text class="lbl" x="${x + dx}" y="${y + dy}" text-anchor="${anchor}" lang="ja">${esc(w.city)}</text>
      </g>`;
    });
    if (dots) dots.innerHTML = dotHtml;
    if (arcs) arcs.innerHTML = arcHtml;

    $$('#map-dots .city').forEach(node => {
      const show = () => {
        const city = node.dataset.city;
        const list = shows.filter(s => s.city === city).sort((a, b) => (a.d < b.d ? -1 : 1));
        const d = $('#map-detail');
        if (!d) return;
        d.innerHTML = `<b lang="ja">${esc(city)}</b> · ${list.length} 场<br>` + list.map(s =>
          `${esc(fmt(s.d))}（${esc(s.w || '')}）${esc(s.time || '')} · ${esc(s.v)} · ${songCount(s)} 曲`).join('<br>');
      };
      node.addEventListener('click', show);
      node.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } });
      node.addEventListener('focus', () => { const f = node.querySelector('.focus'); if (f) f.setAttribute('opacity', '.9'); node.setAttribute('aria-pressed', 'true'); });
      node.addEventListener('blur', () => { const f = node.querySelector('.focus'); if (f) f.setAttribute('opacity', '0'); });
    });
  }

  function renderTourLists() {
    const w = $('#tour-world'), g = $('#tour-ghost');
    const world = shows.filter(s => s.kind === 'world').sort((a, b) => (a.d < b.d ? -1 : 1));
    const ghost = shows.filter(s => s.kind === 'ghost').sort((a, b) => (a.d > b.d ? -1 : 1));
    if (w) w.innerHTML = `<div class="tour"><ul class="shows">${world.map(s => showRow(s, { compact: true })).join('')}</ul></div>`;
    if (g) g.innerHTML = `<div class="tour"><ul class="shows">${ghost.map(s => showRow(s, { compact: true })).join('')}</ul></div>`;
  }

  /* ── 附录 ───────────────────────────────────────── */
  function triviaCard(t) {
    return `<article class="tc">
      <span class="y">${esc(t.y || '')}</span>
      <h3 lang="ja">${esc(t.t)}</h3>
      <p>${esc(t.b)}</p>
      <p class="src">依据：${esc(t.src || '站内资料')}</p>
    </article>`;
  }

  function renderExtra() {
    const t = $('#trivia');
    if (t) t.innerHTML = (ADD.trivia || []).map(triviaCard).join('');
    const g = $('#gloss');
    if (g) {
      g.innerHTML = (ADD.glossary || []).map(x => `<div>
        <b lang="ja">${esc(x.k)}</b><i>${esc(x.r || '')}</i>
        <p>${esc(x.d)}</p></div>`).join('');
    }
  }

  /* ── 关于 ───────────────────────────────────────── */
  function renderAbout() {
    const u = $('#about-updated');
    if (u) u.textContent = fmt(YZ.meta && YZ.meta.updated) || '—';
    const s = $('#about-shows');
    if (s) s.textContent = (YZ.meta && YZ.meta.showsTotal) || shows.length;
  }

  /* ── 小票画布 ───────────────────────────────────── */
  const C = { paper: '#fffdf8', ink: '#15120e', red: '#b2382c', grey: '#6f6557', gold: '#a9834b' };
  const W = 252, S = 2;
  let DOT_PAT = null;

  function dotPattern() {
    if (DOT_PAT) return DOT_PAT;
    const p = document.createElement('canvas');
    p.width = 3; p.height = 3;
    const pc = p.getContext('2d');
    pc.fillStyle = '#000';
    pc.beginPath(); pc.arc(1.5, 1.5, 1.05, 0, Math.PI * 2); pc.fill();
    DOT_PAT = p;
    return DOT_PAT;
  }

  function drawReceipt(cv, picks, opt) {
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const name = opt.name || '';
    const attach = opt.attach;
    const mode = opt.setMode || 'full';
    let lastY = 0;

    const dotText = (text, x, y, maxW, size) => {
      let fs = size;
      const fontOf = s => `700 ${s}px "Yu Mincho", "Songti SC", serif`;
      ctx.font = fontOf(fs);
      while (ctx.measureText(text).width > maxW && fs > 5) { fs -= 0.5; ctx.font = fontOf(fs); }
      ctx.save();
      ctx.fillStyle = ctx.createPattern(dotPattern(), 'repeat');
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillText(text, x, y + fs * 0.92);
      ctx.restore();
    };

    const barcode = (x, yy, w, h, seed) => {
      let s = seed || 7, cx = x, i = 0;
      ctx.fillStyle = C.ink;
      while (cx < x + w - 1) {
        s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
        const bw = 1 + (s % 2);
        if (((s >>> 7) & 1) === 1 || i % 3 === 0) ctx.fillRect(cx, yy, bw, h);
        cx += bw + 1; i++;
      }
    };

    const hanko = (x, y, d) => {
      ctx.save();
      ctx.strokeStyle = C.red; ctx.lineWidth = 1.2;
      ctx.strokeRect(x, y, d, d);
      ctx.fillStyle = C.red;
      ctx.font = '600 13px "Yu Mincho", serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('米', x + d / 2, y + d / 2 - 2);
      ctx.font = '4px ui-monospace, monospace';
      ctx.fillText('LIVE', x + d / 2, y + d - 5);
      ctx.restore();
    };

    function paint() {
      if (!cv.width) cv.width = W * S;
      cv.style.height = 'auto';
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.fillStyle = C.paper;
      ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.scale(S, S);

      const M = 15, R = W - 15;
      const rule = (yy, dash) => {
        ctx.save();
        ctx.strokeStyle = 'rgba(21,18,14,.26)';
        ctx.lineWidth = 1;
        if (dash) ctx.setLineDash([2, 2]);
        ctx.beginPath(); ctx.moveTo(M, yy); ctx.lineTo(R, yy); ctx.stroke();
        ctx.restore();
      };
      const txt = (t, x, yy, size, color, align, font) => {
        ctx.save();
        ctx.fillStyle = color;
        ctx.font = font || `600 ${size}px ui-monospace, "Cascadia Mono", monospace`;
        ctx.textAlign = align || 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(String(t), x, yy);
        ctx.restore();
      };

      let y = 18;
      const LOGO_W = 178;
      dotText('米津玄師', (W - LOGO_W) / 2, y, LOGO_W, 22);
      y += 26;
      txt('LIVE RECEIPT ／ ライブ・レシート', W / 2, y, 4.8, C.grey, 'center');
      y += 5.4;
      txt('UNOFFICIAL FAN ARCHIVE', W / 2, y, 3.6, 'rgba(21,18,14,.4)', 'center');
      y += 7;
      rule(y, true); y += 11;

      const no = 100000 + (String(picks.map(p => p.id).join('') + name)
        .split('').reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 899999, 7));
      txt('NO. ' + no, M, y, 7.2, C.ink);
      txt(fmt(YZ.meta && YZ.meta.updated), R, y, 6, C.grey, 'right');
      y += 7;
      txt('ITEMS', M, y, 4.6, C.grey);
      txt(picks.length + ' LIVES', R, y, 4.6, C.grey, 'right');
      y += 6;
      rule(y, false); y += 10;

      txt(picks.length ? 'SELECT YOUR LIVES ／ みた公演' : 'まだ何も選ばれていません', W / 2, y, 4.8, C.grey, 'center');
      y += 9;
      if (!picks.length) {
        txt('—', W / 2, y + 28, 10, 'rgba(21,18,14,.25)', 'center');
        y += 40;
      }

      picks.slice(0, 5).forEach(p => {
        const tourJp = String(p.tour || '').replace('KENSHI YONEZU ', '').replace('米津玄師 ', '');
        txt(fmt(p.d) + (p.w ? '（' + p.w + '）' : ''), M, y, 6.4, C.ink);
        if (p.time) txt(p.time, M + 62, y, 6, C.grey);
        txt(cut(p.v, 22), R, y, 6, C.ink, 'right');
        y += 7.2;
        txt(cut((p.r || '') + '　' + tourJp, 34), M + 2, y, 4.8, C.grey);
        if (!p.verified) txt('推定', R, y, 4.4, C.gold, 'right');
        y += 8.6;
      });
      if (picks.length > 5) { txt('… ほか ' + (picks.length - 5) + ' 公演', M, y, 4.8, C.grey); y += 8; }

      y += 2; rule(y, true); y += 10;
      const kinds = picks.reduce((a, p) => { a[p.kind] = (a[p.kind] || 0) + 1; return a; }, {});
      const songsN = picks.reduce((a, p) => a + songCount(p), 0);
      const uniq = new Set();
      picks.forEach(p => (p.s || []).concat(p.e || []).forEach(x => uniq.add(x)));
      const regions = new Set(picks.map(p => (p.r || '').split('・')[0])).size;
      const rows = [
        ['ONE-MAN', 'ワンマン', (kinds.ghost || 0) + ' 回'],
        ['FES / EVENT', 'フェス・イベント', (kinds.world || 0) + ' 回'],
        ['SONGS HEARD', '聴いた曲', songsN + ' 曲'],
        ['UNIQUE SONGS', '被った曲', uniq.size + ' 曲'],
        ['REGIONS', 'まわった地域', regions + ' 区']
      ];
      rows.forEach((r, i) => {
        txt(r[0], M, y, 5.4, i < 2 ? C.ink : C.grey);
        txt(r[1], M + 64, y, 4.8, C.grey, 'left', '400 4.8px "Yu Mincho", serif');
        txt(r[2], R, y, 5.6, C.ink, 'right');
        y += 8.6;
      });

      if (attach && picks.length) {
        y += 2; rule(y, true); y += 10;
        txt(mode === 'cut' ? 'SETLIST ／ セットリスト（抜粋）' : 'SETLIST ／ セットリスト（全曲）', W / 2, y, 4.8, C.grey, 'center');
        y += 9;
        picks.slice(0, 3).forEach(p => {
          txt(cut(fmt(p.d) + '　' + p.v, 34), M, y, 5.2, C.ink);
          y += 7;
          const LIMIT = mode === 'cut' ? 10 : 999;
          (p.s || []).slice(0, LIMIT).forEach((s, i) => {
            txt(pad(i + 1), M + 2, y, 4.6, C.grey);
            txt(cut(s, 26), M + 15, y, 5.2, 'rgba(21,18,14,.88)', 'left', '400 5.2px "Yu Mincho", serif');
            y += 6.2;
          });
          if (LIMIT !== 999 && (p.s || []).length > 10) {
            txt('（ほか ' + ((p.s || []).length - 10) + ' 曲）', M + 15, y, 4.4, C.grey);
            y += 6.2;
          }
          if ((p.e || []).length) {
            txt('— ENCORE — ' + cut((p.e || []).join(' / '), 40), M + 15, y, 4.4, C.grey);
            y += 6.6;
          }
          y += 2.4;
        });
      }

      y = Math.max(y + 6, picks.length ? 250 : 300);
      rule(y, false); y += 12;
      txt('TOTAL', M, y, 7, C.ink);
      txt('PRICELESS', R, y, 10, C.red, 'right');
      y += 7.4;
      txt(picks.length + ' 公演 ／ 約 ' + (Math.max(picks.length, 1) * 2.5).toFixed(1) + ' 時間 ／ 非売品', M, y, 4.6, C.grey);
      y += 13;
      txt('ありがとうございました', W / 2, y, 5.6, C.ink, 'center', '400 5.6px "Yu Mincho", serif');
      y += 6.2;
      txt('THANK YOU FOR THE LIVE.', W / 2, y, 3.8, C.grey, 'center');
      y += 10;
      hanko(R - 17, y - 3, 15);
      barcode(M, y + 6, 132, 13, no);
      y += 24;
      txt('NAME:', M, y, 4.4, C.grey);
      txt(name || 'YONEZU FAN', M + 18, y, 5.2, name ? C.ink : C.grey, 'left', '400 5.2px "Yu Mincho", serif');
      txt('NOT FOR SALE ／ ふぁんめいど', R, y + 6, 3.6, 'rgba(21,18,14,.35)', 'right');
      lastY = y + 14;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }

    paint();
    const h = Math.max(380, Math.ceil(lastY + 18));
    if (cv.height !== h * S) { cv.height = h * S; paint(); }
  }

  function redrawReceipt() {
    const cv = $('#rc');
    if (!cv) return;
    drawReceipt(cv, picked(), { name: state.name, attach: state.attach, setMode: state.setMode });
    const c = $('#rc-count');
    if (c) c.textContent = picked().length + ' 场';
  }

  function drawSample() {
    const cv = $('#rc-sample');
    if (!cv) return;
    const demo = shows.filter(s => s.kind === 'ghost').slice(0, 2)
      .concat(shows.filter(s => s.kind === 'world').slice(0, 1));
    drawReceipt(cv, demo, { name: 'YONEZU FAN', attach: true, setMode: 'cut' });
  }

  /* ── 小票页：列表 ───────────────────────────────── */
  function visibleShows() {
    const q = state.q.trim().toLowerCase();
    return shows.filter(s => {
      if (state.filter === 'ghost' && s.kind !== 'ghost') return false;
      if (state.filter === 'world' && s.kind !== 'world') return false;
      if (state.filter === 'fav' && !state.fav.has(s.id)) return false;
      if (!q) return true;
      return [s.d, s.v, s.r, s.city, s.tour].join(' ').toLowerCase().includes(q);
    });
  }

  function renderPicker() {
    const box = $('#picker');
    if (!box) return;
    const list = visibleShows();
    box.innerHTML = list.map(s => {
      const on = state.sel.has(s.id);
      const fav = state.fav.has(s.id);
      return `<div class="pick">
        <input type="checkbox" id="p-${s.id}" data-id="${s.id}" ${on ? 'checked' : ''}
          aria-label="选择 ${esc(fmt(s.d))} ${esc(s.v)}">
        <label class="d" for="p-${s.id}">${esc(fmt(s.d))}（${esc(s.w || '')}）${esc(s.time || '')}</label>
        <label class="t" for="p-${s.id}">${esc(s.tour.replace('KENSHI YONEZU ', '').replace('米津玄師 ', ''))}
          <small>${esc(s.v)}${s.city ? ' · ' + esc(s.city) : ''}${s.r ? ' · ' + esc(s.r) : ''}${s.verified ? '' : ' · 推定'}</small></label>
        <div class="n">
          <button class="btn sm" type="button" data-fav="${s.id}" aria-pressed="${fav}"
            aria-label="${fav ? '取消收藏' : '收藏'} ${esc(fmt(s.d))}">${fav ? '★' : '☆'}</button>
          <span>${songCount(s)} 曲</span>
        </div>
      </div>`;
    }).join('') || '<p class="small muted" style="padding:18px 0">没有匹配的场次。</p>';

    $$('#picker input[type=checkbox]').forEach(cb => {
      cb.addEventListener('change', () => {
        if (cb.checked) state.sel.add(cb.dataset.id); else state.sel.delete(cb.dataset.id);
        save(); redrawReceipt(); updateNavCounts();
      });
    });
    $$('#picker [data-fav]').forEach(b => {
      b.addEventListener('click', () => {
        const id = b.dataset.fav;
        if (state.fav.has(id)) state.fav.delete(id); else state.fav.add(id);
        save(); renderPicker(); updateNavCounts();
      });
    });
  }

  function updateNavCounts() {
    $$('[data-fc]').forEach(el => {
      const k = el.dataset.fc;
      el.textContent = k === 'fav' ? state.fav.size : shows.filter(s => k === 'all' ? true : s.kind === k).length;
    });
  }

  /* ── 小票页：导出 / 分享 / 打印 ─────────────────── */
  function canvasBlob() {
    return new Promise(res => { const cv = $('#rc'); if (cv) cv.toBlob(b => res(b), 'image/png'); else res(null); });
  }
  function fileName() {
    return `yonezu-receipt-${(picked()[0] || {}).d || 'blank'}-${picked().length}.png`;
  }

  async function savePng() {
    const cv = $('#rc');
    if (!cv) return;
    const a = document.createElement('a');
    a.href = cv.toDataURL('image/png');
    a.download = fileName();
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function sharePng() {
    const hint = $('#rc-hint');
    const blob = await canvasBlob();
    if (!blob) return;
    try {
      const file = new File([blob], fileName(), { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: '我的 米津玄師 小票', text: '勾选去过的公演，生成属于你的一张纸。' });
        return;
      }
      if (navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        if (hint) hint.textContent = '图片已复制到剪贴板，去聊天窗口粘贴即可。';
        return;
      }
      await savePng();
      if (hint) hint.textContent = '这个浏览器不支持带图分享，已改为下载图片。';
    } catch (e) {
      if (hint) hint.textContent = '分享被取消，或浏览器不支持带图分享。';
    }
  }

  /* ── 绑定 ───────────────────────────────────────── */
  function bind() {
    document.querySelectorAll('.filters input#q').forEach(el => {
      el.addEventListener('input', e => { state.q = e.target.value; renderPicker(); });
    });
    $$('[data-filter]').forEach(b => {
      b.addEventListener('click', () => {
        state.filter = b.dataset.filter;
        $$('[data-filter]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        renderPicker();
      });
    });
    const clr = $('#clear');
    if (clr) clr.addEventListener('click', () => { state.sel.clear(); save(); renderPicker(); redrawReceipt(); });

    const nm = $('#rc-name');
    if (nm) {
      nm.value = state.name;
      nm.addEventListener('input', e => { state.name = e.target.value.trim(); save(); redrawReceipt(); });
    }
    const sl = $('#rc-setlist');
    if (sl) {
      sl.checked = state.attach;
      sl.addEventListener('change', e => { state.attach = e.target.checked; save(); redrawReceipt(); });
    }
    $$('[data-setmode]').forEach(b => {
      b.setAttribute('aria-pressed', String(b.dataset.setmode === state.setMode));
      b.addEventListener('click', () => {
        state.setMode = b.dataset.setmode;
        $$('[data-setmode]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        save(); redrawReceipt();
      });
    });
    const saveBtn = $('#rc-save'); if (saveBtn) saveBtn.addEventListener('click', savePng);
    const shareBtn = $('#rc-share'); if (shareBtn) shareBtn.addEventListener('click', sharePng);
    const printBtn = $('#rc-print');
    if (printBtn) printBtn.addEventListener('click', () => {
      const w = window.open('', '_blank');
      const cv = $('#rc');
      if (!w || !cv) return;
      w.document.write('<title>LIVE RECEIPT</title><body style="margin:24px;display:grid;place-items:center;background:#fff"><img src="' +
        cv.toDataURL('image/png') + '" style="max-width:100%"></body>');
      w.document.close();
      w.focus();
      setTimeout(() => w.print(), 300);
    });

    const tl = $('#tl-toggle');
    if (tl) tl.addEventListener('click', () => { state.tlOpen = !state.tlOpen; renderTimeline(); });
    const rot = $('#rot-toggle');
    if (rot) rot.addEventListener('click', () => {
      state.rot = !state.rot; save();
      rot.setAttribute('aria-pressed', String(state.rot));
      rot.textContent = state.rot ? '隐藏曲目统计' : '显示曲目统计';
      renderTours();
    });
    const sh = $('#trivia-shuffle');
    if (sh) sh.addEventListener('click', () => {
      const list = ADD.trivia || [];
      if (!list.length) return;
      const one = list[Math.floor(Math.random() * list.length)];
      const box = $('#trivia');
      if (box) box.innerHTML = triviaCard(one);
    });

    window.addEventListener('hashchange', route);

    document.addEventListener('keydown', e => {
      if (e.key === '/' && current !== 'receipt') {
        const inp = $('#q');
        if (inp) { e.preventDefault(); location.hash = '#/receipt'; setTimeout(() => inp.focus(), 60); }
      }
      if (e.key === 'Escape') {
        const inp = $('#q');
        if (inp && document.activeElement === inp) { inp.value = ''; state.q = ''; renderPicker(); }
      }
    });
  }

  /* ── 启动 ───────────────────────────────────────── */
  function init() {
    load();
    if (location.search.indexOf('demo') >= 0 && !state.sel.size) {
      shows.filter(s => s.kind === 'ghost').slice(0, 2)
        .concat(shows.filter(s => s.kind === 'world').slice(0, 1))
        .forEach(s => state.sel.add(s.id));
    }
    renderHome();
    renderTimeline();
    renderTours();
    renderWorks();
    renderMap();
    renderTourLists();
    renderNews();
    renderExtra();
    renderAbout();
    renderPicker();
    updateNavCounts();
    redrawReceipt();
    drawSample();
    bind();
    route();
  }

  function boot() {
    try { init(); }
    catch (e) {
      const n = document.getElementById('err-note');
      if (n) n.hidden = false;
      if (window.console) console.error(e);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
