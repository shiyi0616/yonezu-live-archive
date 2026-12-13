/* ==========================================================
   米津玄師 ライブ・レシート — app.js
   四视图：首页 / 演出年表 / 专辑 / 小票
   ========================================================== */
(function () {
  'use strict';

  const YZ = window.YZ;
  window.addEventListener('error', function (e) { document.documentElement.setAttribute('data-err', (e.message || 'err') + ' @' + (e.lineno || 0)); });

  /* ---------- 小工具 ---------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const pad = n => String(n).padStart(2, '0');
  const fmt = d => String(d || '').replace(/-/g, '.');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

  /* ---------- 数据整理 ---------- */
  const shows = [];          // 全部公演（2026 GHOST + 2025 WORLD）
  (YZ.ghost || []).forEach((g, i) => {
    shows.push(Object.assign({}, g, {
      id: 'g' + i, kind: 'ghost', year: (+g.d.slice(0, 4)),
      s: g.s || [], e: g.e || [], verified: true
    }));
  });
  (YZ.world || []).forEach((w, i) => {
    shows.push(Object.assign({}, w, {
      id: 'w' + i, kind: 'world', year: (+w.d.slice(0, 4)),
      s: w.s || [], e: w.e || [],
      verified: !!w.verified || ['上海', '台北'].indexOf(w.city) >= 0
    }));
  });
  shows.sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0));

  const state = {
    sel: new Set(),
    name: '',
    attach: true,
    setMode: 'full',
    q: '',
    chip: 'all',
  };
  try {
    const saved = JSON.parse(localStorage.getItem('yz.picks') || '[]');
    saved.forEach(id => { if (shows.some(s => s.id === id)) state.sel.add(id); });
    state.name = localStorage.getItem('yz.name') || '';
    if (!state.name) state.name = '';
    state.attach = localStorage.getItem('yz.attach') !== '0';
    state.setMode = localStorage.getItem('yz.setmode') || 'full';
  } catch (e) { }

  if (/[?&]demo=1/.test(location.search)) {
    ['g0', 'g1', 'w0'].forEach(id => { if (shows.some(s => s.id === id)) state.sel.add(id); });
  }

  const saveState = () => {
    try {
      localStorage.setItem('yz.picks', JSON.stringify(Array.from(state.sel)));
      localStorage.setItem('yz.name', state.name);
      localStorage.setItem('yz.attach', state.attach ? '1' : '0');
      localStorage.setItem('yz.setmode', state.setMode);
    } catch (e) { }
  };

  const picked = () => shows.filter(s => state.sel.has(s.id)).sort((a, b) => (a.d < b.d ? -1 : 1));
  const songCount = s => (s.s ? s.s.length : 0) + (s.e ? s.e.length : 0);

  /* ---------- 路由 ---------- */
  const views = { home: '#v-home', archive: '#v-archive', albums: '#v-albums', receipt: '#v-receipt' };
  function route() {
    const raw = (location.hash || '#home').replace('#', '');
    const name = ['home', 'archive', 'albums', 'receipt'].indexOf(raw) >= 0 ? raw : 'home';
    Object.keys(views).forEach(k => $(views[k]).classList.toggle('on', k === name));
    $$('.nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + name));
    if (name === 'receipt') draw();
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }
  window.addEventListener('hashchange', route);

  /* ==========================================================
     首页
     ========================================================== */
  function renderHome() {
    const st = YZ.meta.stats || {};
    const statRows = [
      { n: YZ.meta.showsTotal, l: '公演 / SHOWS' },
      { n: (YZ.tours || []).length + 1, l: '巡演 / TOURS' },
      { n: (YZ.albums || []).reduce((a, b) => a + (b.songs ? b.songs.length : 0), 0), l: '曲 / TRACKS' },
      { n: st.worldCities ? 23 : 23, l: '会場 / VENUES' }
    ];
    $('#stats').innerHTML = statRows.map(s =>
      `<div class="st"><b>${s.n}</b><span>${s.l}</span></div>`).join('');

    // 2025 世界巡演城市带
    const cityOrder = ['上海', '台北', 'ソウル', 'ロンドン', 'パリ', 'ニューヨーク', 'ロサンゼルス'];
    const byCity = {};
    (YZ.world || []).forEach(w => { (byCity[w.city] = byCity[w.city] || []).push(w); });
    $('#worldm').innerHTML = `<div class="rail"></div><div class="row">` + cityOrder.filter(c => byCity[c]).map(c => {
      const arr = byCity[c].slice().sort((a, b) => (a.d < b.d ? -1 : 1));
      const dates = arr.map(x => fmt(x.d).slice(5)).join(' · ');
      return `<div class="ct${c === '上海' ? ' hk' : ''}">
        <b>${esc(c)}</b><i>${esc(arr[0].r)}</i>
        <u>${dates}</u>
      </div>`;
    }).join('') + `</div>`;

    // 专辑书架
    $('#shelf').innerHTML = (YZ.albums || []).slice(0, 6).map(a => `
      <a class="alb" href="#albums" data-key="${esc(a.key)}">
        <div class="cv"><span class="yr">${esc(a.year)}</span><img src="img/albums/${esc(a.key)}.jpg" alt="${esc(a.name)}" loading="lazy" onerror="this.remove()"></div>
        <h4>${esc(a.name)}</h4>
        <div class="jp">${esc(a.jp || '')}</div>
        <div class="tr"><b>${esc((a.tracks || []).slice(0, 2).join(' / '))}</b></div>
      </a>`).join('');

    // 时间轴
    $('#timeline').innerHTML = (YZ.timeline || []).map(t => `
      <div class="tl"><div class="y">${esc(t.y)}</div><h4>${esc(t.t)}</h4><p>${esc(t.b)}</p></div>`).join('');

    // 最新公演移入 hero 简报
    const latest = shows[0];
    const lp = $('#latest');
    if (lp && latest) {
      lp.innerHTML = `<span class="kicker">LATEST LIVE</span>
        <b>${esc(fmt(latest.d))}</b>　${esc(latest.v)}${latest.r ? ' · ' + esc(latest.r) : ''}
        <span class="gs">${esc(String(latest.tour).replace('米津玄師 ', ''))}</span>`;
    }
  }


  /* ---------- 官方资讯 / 影像 ---------- */
  function renderNews() {
    const list = window.YZ_NEWS || [];
    const el = $('#news');
    if (el) {
      el.innerHTML = list.map(n => `
        <a class="nw" href="${esc(n.u)}" target="_blank" rel="noopener">
          <div class="th">${n.img ? `<img src="${esc(n.img)}" alt="${esc(n.t)}" loading="lazy">` : '<span class="noimg">米</span>'}</div>
          <div class="tx">
            <div class="d">${esc(fmt(n.d))}</div>
            <h4>${esc(n.t)}</h4>
            <p>${esc(n.b || '')}</p>
          </div>
        </a>`).join('');
    }
    const mv = window.YZ_MV || [];
    const el2 = $('#mvs');
    if (el2) {
      el2.innerHTML = mv.map(m => `
        <a class="mv" href="${esc(m.u)}" target="_blank" rel="noopener">
          <div class="th"><img src="${esc(m.img)}" alt="${esc(m.t)}" loading="lazy"><span class="pl">▶</span></div>
          <h4>${esc(m.t)}</h4>
          <div class="sub">${esc(m.sub || '')}</div>
          <div class="d">${esc(m.d || '')}</div>
        </a>`).join('');
    }
  }

  /* ==========================================================
     演出年表
     ========================================================== */
  function showRow(s) {
    const songs = songCount(s);
    const flag = s.verified ? '' : '<span class="gs">推定</span>';
    return `<div class="show-r" data-id="${esc(s.id)}">
      <div class="dt">${fmt(s.d)}（${esc(s.w || '')}）${esc(s.time || '')}</div>
      <div class="vt">${esc(s.v)}</div>
      <div class="rg">${esc(s.r || '')}${flag}</div>
      <div class="set"><button data-songs="${esc(s.id)}">${songs} 曲 ▾</button></div>
    </div>
    <div class="songs-box" data-box="${esc(s.id)}">
      <ol>${(s.s || []).map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      ${(s.e || []).length ? `<div class="enc">— ENCORE —　${(s.e || []).map(esc).join(' / ')}</div>` : ''}
    </div>`;
  }


  function renderGallery() {
    const g = $('#gallery');
    if (!g) return;
    const PICK = [
      ['2026-tour-ghost.jpg', '2026 TOUR / GHOST', 'アリーナツアー キービジュアル'],
      ['harugatomori_jkt.jpg', '「春が灯り」', 'ジャケット'],
      ['2025-tour-junk.jpg', '2025 TOUR / JUNK', 'ツアー告知ビジュアル'],
      ['harugatomori_ntv.jpg', '「春が灯り」日本テレビ特番', '番組告知'],
      ['e3-80-8clemon-e3-80-8d_mv_1billion.jpg', '「Lemon」', 'MV 10 億再生'],
      ['media_yodaka.jpg', 'メディア出演情報', 'DayDay. 告知']
    ];
    g.innerHTML = PICK.map(([f, t, s2]) => `
      <figure>
        <img src="img/news/${f}" alt="${esc(t)}" loading="lazy">
        <figcaption><b>${esc(t)}</b><span>${esc(s2)}</span></figcaption>
      </figure>`).join('');
  }

  function renderArchive() {
    // 2026 GHOST
    const ghost = shows.filter(s => s.kind === 'ghost');
    const world = shows.filter(s => s.kind === 'world').slice().sort((a, b) => (a.d < b.d ? -1 : 1));
    const tours = (YZ.tours || []).filter(t => (t.main || []).length);

    let html = '';

    html += `<div class="yr-h"><b>2026</b><span>TOUR / GHOST — 逐场曲序（全 ${ghost.length} 场）</span></div>`;
    html += `<div class="tour open" data-tour="ghost26">
      <div class="hd">
        <h3>米津玄師 2026 TOUR / GHOST</h3>
        <span class="tag">逐场</span>
        <div class="meta">2026.11.06 — 2026.12.09　6 会场 / ${ghost.length} 场</div>
        <div class="acts"><span class="cnt">${ghost.reduce((a, b) => a + songCount(b), 0)} 曲</span>
        <button class="setlist-btn on" data-toggle="ghost26">セトリ</button></div>
      </div>
      <div class="shows">${ghost.map(showRow).join('')}</div>
    </div>`;

    html += `<div class="yr-h"><b>2025</b><span>WORLD TOUR / JUNK — 7 都市 10 场（上海・台北逐曲确认）</span></div>`;
    html += `<div class="tour open" data-tour="world25">
      <div class="hd">
        <h3>KENSHI YONEZU 2025 WORLD TOUR / JUNK</h3>
        <span class="tag">世界巡演</span>
        <div class="meta">2025.03.08 — 2025.04.06　7 都市 / ${world.length} 场 / 约 ${(YZ.meta.stats.worldAudience || 90000).toLocaleString()} 人</div>
        <div class="acts"><span class="cnt">${world.reduce((a, b) => a + songCount(b), 0)} 曲</span>
        <button class="setlist-btn on" data-toggle="world25">セトリ</button></div>
      </div>
      <div class="shows">${world.map(showRow).join('')}</div>
    </div>`;

    // 历巡（基本セットリスト）
    let curYear = null;
    tours.forEach(t => {
      const y = (t.from || '').slice(0, 4);
      if (y !== curYear) { curYear = y; html += `<div class="yr-h"><b>${y}</b><span>过去巡演 — 基本セットリスト</span></div>`; }
      const songs = (t.main || []).concat(t.encore || []);
      const key = 'tour-' + t.id;
      html += `<div class="tour" data-tour="${esc(key)}">
        <div class="hd">
          <h3>${esc(t.name)}</h3>
          <span class="tag">${(t.shows || 0)} 公演</span>
          <div class="meta">${esc(fmt(t.from))}${t.to && t.to !== t.from ? ' — ' + esc(fmt(t.to)) : ''}　${(t.venues || []).length} 会场${t.refVenue ? ' · 参考公演：' + esc(t.refVenue) : ''}</div>
          <div class="acts"><span class="cnt">${songs.length} 曲</span>
          <button class="setlist-btn" data-toggle="${esc(key)}">セトリ</button></div>
        </div>
        <div class="shows">
          <div class="show-r"><div class="dt">${esc(fmt(t.from))}</div><div class="vt">${esc(t.refVenue || '—')}</div><div class="rg">基本セットリスト</div><div class="set"><button data-songs="${esc(key)}">${songs.length} 曲 ▾</button></div></div>
          <div class="songs-box" data-box="${esc(key)}">
            <ol>${(t.main || []).map(x => `<li>${esc(x)}</li>`).join('')}</ol>
            ${(t.encore || []).length ? `<div class="enc">— ENCORE —　${(t.encore || []).map(esc).join(' / ')}</div>` : ''}
          </div>
        </div>
      </div>`;
    });

    $('#archive-list').innerHTML = html;
  }

  /* ==========================================================
     专辑
     ========================================================== */
  function renderAlbums() {
    $('#album-grid').innerHTML = (YZ.albums || []).map(a => `
      <div class="alx">
        <div class="c"><img src="img/albums/${esc(a.key)}.jpg" alt="${esc(a.name)}" loading="lazy" onerror="this.remove()"></div>
        <div>
          <div class="y">${esc(a.year)}　${esc(a.date || '')}</div>
          <h4>${esc(a.name)}</h4>
          <div class="t">${(a.count || (a.songs || []).length)} 曲　现场累计 ${(a.total || 0).toLocaleString()} 回</div>
          <p>${esc(a.story || '')}</p>
          <div class="t">${(a.tracks || []).map(esc).join(' / ')}</div>
        </div>
      </div>`).join('');

    $('#song-groups').innerHTML = (YZ.albums || []).map(a => {
      const list = (a.songs || []).slice(0, 12);
      const max = Math.max(1, ...list.map(x => x.c));
      return `<div class="gp">
        <h3>${esc(a.name)} <span>${esc(a.year)} · ${(a.songs || []).length} 曲上榜</span></h3>
        <div class="sub">现场演奏次数前 ${list.length} 首</div>
        ${list.map((s, i) => `<div class="trk">
          <div class="no">${pad(i + 1)}</div>
          <div class="nm2">${esc(s.n)}</div>
          <div class="bar"><i style="width:${Math.round(s.c / max * 100)}%"></i></div>
          <div class="c">${s.c} 回</div>
          <div class="l">${esc(fmt(s.last))}</div>
        </div>`).join('')}
      </div>`;
    }).join('');
  }

  /* ==========================================================
     小票
     ========================================================== */
  const CHIPS = [
    { k: 'all', n: '全部' },
    { k: 'ghost', n: '2026 GHOST' },
    { k: 'world', n: '2025 WORLD' },
    { k: 'picked', n: '已选' }
  ];

  function renderChips() {
    $('#rc-chips').innerHTML = CHIPS.map(c => {
      const n = c.k === 'all' ? shows.length : c.k === 'picked' ? state.sel.size : shows.filter(s => s.kind === c.k).length;
      return `<button class="chip${state.chip === c.k ? ' on' : ''}" data-chip="${c.k}">${esc(c.n)} ${n}</button>`;
    }).join('');
  }

  function renderPicker() {
    renderChips();
    const q = state.q.trim().toLowerCase();
    let list = shows.filter(s => {
      if (state.chip === 'picked' && !state.sel.has(s.id)) return false;
      if (state.chip === 'ghost' && s.kind !== 'ghost') return false;
      if (state.chip === 'world' && s.kind !== 'world') return false;
      if (!q) return true;
      return [s.d, s.v, s.r, s.city, s.tour].join(' ').toLowerCase().indexOf(q) >= 0;
    });

    let html = '', curYear = null;
    list.forEach(s => {
      if (s.year !== curYear) { curYear = s.year; html += `<div class="rc-yr">${curYear}</div>`; }
      html += `<div class="pk${state.sel.has(s.id) ? ' on' : ''}" data-pick="${esc(s.id)}">
        <div class="bx"></div>
        <div class="dt">${fmt(s.d)}（${esc(s.w || '')}）${esc(s.time || '')}</div>
        <div class="vt">${esc(s.tour.replace('KENSHI YONEZU ', '').replace('米津玄師 ', ''))}</div>
        <div><div class="nm2">${esc(s.v)}</div><div class="sub">${esc(s.r || '')}${s.verified ? '' : '　推定セトリ'}</div></div>
        <div class="ct">${songCount(s)} 曲</div>
      </div>`;
    });
    $('#rc-list').innerHTML = html || '<p class="tiny">没有符合条件的公演。</p>';
  }

  /* ---------- 画布 ---------- */
  const PAPER = '#fffdf8';
  const INK = '#15120e';
  const RED = '#b2382c';
  const GREY = '#6f6557';
  const GOLD = '#a9834b';
  const cv = $('#rc');
  const ctx = cv.getContext('2d');
  const W = 252;          // 逻辑宽（越小 → 字越大）
  const S = 2;            // 输出倍率
  let lastY = 0;

  // 点阵填充文字：用 3×3 圆点 pattern 填字形（热敏打印机的网点感）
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

  function dotText(text, x, y, maxW, size, color) {
    let fs = size;
    const fontOf = s => `700 ${s}px "Yu Mincho", "Songti SC", serif`;
    ctx.font = fontOf(fs);
    while (ctx.measureText(text).width > maxW && fs > 5) {
      fs -= 0.5;
      ctx.font = fontOf(fs);
    }
    ctx.save();
    let pat = ctx.createPattern(dotPattern(), 'repeat');
    ctx.fillStyle = pat;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(text, x, y + fs * 0.92);
    ctx.restore();
    return y + fs * 1.1;
  }

  function barcode(x, yy, w, h, seed) {
    let s = seed || 7, cx = x, i = 0;
    ctx.fillStyle = INK;
    while (cx < x + w - 1) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      const bw = 1 + (s % 2);
      if (((s >>> 7) & 1) === 1 || i % 3 === 0) ctx.fillRect(cx, yy, bw, h);
      cx += bw + 1; i++;
    }
  }

  function hanko(x, y, d) {
    ctx.save();
    ctx.strokeStyle = RED; ctx.lineWidth = 1.2;
    ctx.strokeRect(x, y, d, d);
    ctx.fillStyle = RED;
    ctx.font = '600 13px "Yu Mincho", serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('米', x + d / 2, y + d / 2 - 2);
    ctx.font = '4px ui-monospace, monospace';
    ctx.fillText('LIVE', x + d / 2, y + d - 5);
    ctx.restore();
  }

  function paint() {
    const picks = picked();
    if (!cv.width) cv.width = W * S;
    cv.style.height = 'auto';

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = PAPER;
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
    const cut = (t, n) => {
      const s = String(t || '');
      return s.length > n ? s.slice(0, n - 1) + '…' : s;
    };

    let y = 18;

    // ── 标题（点阵） ──────────────────────────────
    const LOGO_W = 178;
    dotText('米津玄師', (W - LOGO_W) / 2, y, LOGO_W, 22, INK);
    y += 26;
    txt('LIVE RECEIPT ／ ライブ・レシート', W / 2, y, 4.8, GREY, 'center');
    y += 5.4;
    txt('UNOFFICIAL FAN ARCHIVE', W / 2, y, 3.6, 'rgba(21,18,14,.4)', 'center');
    y += 7;

    rule(y, true);
    y += 11;

    // ── 编号 ──────────────────────────────────────
    const no = 100000 + (String(picks.map(p => p.id).join('') + state.name)
      .split('').reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 899999, 7));
    txt('NO. ' + no, M, y, 7.2, INK);
    txt(fmt(YZ.meta.updated), R, y, 6, GREY, 'right');
    y += 7;
    txt('ITEMS', M, y, 4.6, GREY);
    txt(picks.length + ' LIVES', R, y, 4.6, GREY, 'right');
    y += 6;

    rule(y, false);
    y += 10;

    // ── 所选公演 ──────────────────────────────────
    txt(picks.length ? 'SELECT YOUR LIVES ／ みた公演' : 'まだ何も選ばれていません', W / 2, y, 4.8, GREY, 'center');
    y += 9;

    if (!picks.length) {
      txt('—', W / 2, y + 28, 10, 'rgba(21,18,14,.25)', 'center');
      y += 40;
    }

    picks.slice(0, 5).forEach((p, i) => {
      const tourJp = String(p.tour).replace('KENSHI YONEZU ', '').replace('米津玄師 ', '');
      txt(fmt(p.d) + (p.w ? '（' + p.w + '）' : ''), M, y, 6.4, INK);
      if (p.time) txt(p.time, M + 62, y, 6, GREY);
      txt(cut(p.v, 22), R, y, 6, INK, 'right');
      y += 7.2;
      txt(cut((p.r || '') + '　' + tourJp, 34), M + 2, y, 4.8, GREY);
      if (!p.verified) txt('推定', R, y, 4.4, GOLD, 'right');
      y += 8.6;
    });
    if (picks.length > 5) {
      txt('… ほか ' + (picks.length - 5) + ' 公演', M, y, 4.8, GREY);
      y += 8;
    }

    // ── 统计 ──────────────────────────────────────
    y += 2;
    rule(y, true);
    y += 10;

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
      txt(r[0], M, y, 5.4, i < 2 ? INK : GREY);
      txt(r[1], M + 64, y, 4.8, GREY, 'left', '400 4.8px "Yu Mincho", serif');
      txt(r[2], R, y, 5.6, INK, 'right');
      y += 8.6;
    });

    // ── 歌单 ──────────────────────────────────────
    if (state.attach && picks.length) {
      y += 2;
      rule(y, true);
      y += 10;
      txt(state.setMode === 'cut' ? 'SETLIST ／ セットリスト（抜粋）' : 'SETLIST ／ セットリスト（全曲）', W / 2, y, 4.8, GREY, 'center');
      y += 9;

      picks.slice(0, 3).forEach(p => {
        txt(cut(fmt(p.d) + '　' + p.v, 34), M, y, 5.2, INK);
        y += 7;
        const LIMIT = state.setMode === 'cut' ? 10 : 999;
        (p.s || []).slice(0, LIMIT).forEach((s, i) => {
          txt(pad(i + 1), M + 2, y, 4.6, GREY);
          txt(cut(s, 26), M + 15, y, 5.2, 'rgba(21,18,14,.88)', 'left', '400 5.2px "Yu Mincho", serif');
          y += 6.2;
        });
        if (LIMIT !== 999 && (p.s || []).length > 10) {
          txt('（ほか ' + ((p.s || []).length - 10) + ' 曲）', M + 15, y, 4.4, GREY);
          y += 6.2;
        }
        if ((p.e || []).length) {
          txt('— ENCORE — ' + cut((p.e || []).join(' / '), 40), M + 15, y, 4.4, GREY);
          y += 6.6;
        }
        y += 2.4;
      });
    }

    // ── 页脚 ──────────────────────────────────────
    y = Math.max(y + 6, 300);
    rule(y, false);
    y += 12;

    txt('TOTAL', M, y, 7, INK);
    txt('PRICELESS', R, y, 10, RED, 'right');
    y += 7.4;
    txt(picks.length + ' 公演 ／ 約 ' + (Math.max(picks.length, 1) * 2.5).toFixed(1) + ' 時間 ／ 非売品',
      M, y, 4.6, GREY);
    y += 13;

    txt('ありがとうございました', W / 2, y, 5.6, INK, 'center', '400 5.6px "Yu Mincho", serif');
    y += 6.2;
    txt('THANK YOU FOR THE LIVE.', W / 2, y, 3.8, GREY, 'center');
    y += 10;

    hanko(R - 17, y - 3, 15);
    barcode(M, y + 6, 132, 13, no);
    y += 24;
    txt('NAME:', M, y, 4.4, GREY);
    txt(state.name || 'YONEZU FAN', M + 18, y, 5.2, state.name ? INK : GREY, 'left', '400 5.2px "Yu Mincho", serif');
    txt('NOT FOR SALE ／ ふぁんめいど', R, y + 6, 3.6, 'rgba(21,18,14,.35)', 'right');

    lastY = y + 14;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  function draw() {
    paint();
    const h = Math.max(360, Math.ceil(lastY + 18));
    if (cv.height !== h * S) {
      cv.height = h * S;
      paint();
    }
  }

  /* ---------- 交互 ---------- */
  const on = (sel, ev, fn) => {
    const el = $(sel);
    if (el) el.addEventListener(ev, fn);
  };

  function bind() {
    $$('#rc-mode [data-setmode]').forEach(btn => {
      btn.classList.toggle('on', btn.dataset.setmode === state.setMode);
    });

    // 年表：展开巡演 / 展开单场
    document.addEventListener('click', e => {
      const sm = e.target.closest('[data-setmode]');
      if (sm) {
        state.setMode = sm.dataset.setmode;
        saveState();
        $$('#rc-mode [data-setmode]').forEach(b => b.classList.toggle('on', b === sm));
        draw();
        return;
      }

      const t = e.target.closest('[data-toggle]');
      if (t) {
        const box = document.querySelector(`.tour[data-tour="${t.dataset.toggle}"]`);
        if (box) { box.classList.toggle('open'); t.classList.toggle('on', box.classList.contains('open')); }
        return;
      }
      const sb = e.target.closest('[data-songs]');
      if (sb) {
        const id = sb.dataset.songs;
        const row = sb.closest('.show-r');
        const box = document.querySelector(`[data-box="${id}"]`);
        if (box) {
          const on = box.style.display === 'block';
          box.style.display = on ? '' : 'block';
          row.classList.toggle('open', !on);
        }
        return;
      }
      const chip = e.target.closest('[data-chip]');
      if (chip) { state.chip = chip.dataset.chip; renderPicker(); return; }
      const pk = e.target.closest('[data-pick]');
      if (pk) {
        const id = pk.dataset.pick;
        if (state.sel.has(id)) state.sel.delete(id); else state.sel.add(id);
        saveState(); renderPicker(); draw();
      }
    });

    on('#rc-q', 'input', e => { state.q = e.target.value; renderPicker(); });
    on('#rc-clear', 'click', () => { state.sel.clear(); saveState(); renderPicker(); draw(); });
    on('#rc-attach', 'change', e => { state.attach = e.target.checked; saveState(); draw(); });
    on('#rc-name', 'input', e => { state.name = e.target.value.trim(); saveState(); draw(); });
    on('#rc-save', 'click', () => {
      const a = document.createElement('a');
      a.download = 'yonezu-live-receipt-' + Date.now() + '.png';
      a.href = cv.toDataURL('image/png');
      a.click();
    });
    on('#rc-share', 'click', async () => {
      const txt = '米津玄師 ライブ・レシート\n' + picked().map(p => fmt(p.d) + ' ' + p.v).join('\n');
      try {
        const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        window.open('https://x.com/intent/post?text=' + encodeURIComponent(txt), '_blank');
      } catch (err) {
        window.open('https://x.com/intent/post?text=' + encodeURIComponent(txt), '_blank');
      }
    });
  }

  /* ---------- 启动 ---------- */
  renderHome();
  renderArchive();
  renderAlbums();
  renderNews();
  renderGallery();
  renderPicker();
  const nameInput = $('#rc-name');
  if (nameInput) {
    nameInput.value = state.name;
    state.name = nameInput.value.trim();
  }
  if ($('#rc-setlist')) $('#rc-setlist').checked = state.attach;
  bind();
  route();
})();
