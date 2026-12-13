/* 米津玄師 ライブ・レシート — 站点逻辑
   data.js 提供 window.YZ = { ghost:[…], tours:[…], albums:[…] } */

(function () {
  window.onerror = (m, s, l) => { const p=document.createElement('pre'); p.style.cssText='position:fixed;left:0;bottom:0;z-index:9999;background:#fff3cd;color:#a00;font:12px monospace;padding:10px;margin:0;white-space:pre-wrap;max-width:100%'; p.textContent='JSERR '+m+' @'+l; document.body.appendChild(p); };
  const YZ = window.YZ || { ghost: [], tours: [], albums: [] };
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const WD = ['日', '月', '火', '水', '木', '金', '土'];

  /* ---- 站点署名（改 data.js 的 meta.owner 即可） ---- */
  (function owner() {
    const m = (window.YZ && window.YZ.meta) || {};
    const y = document.getElementById('foot-year');
    const o = document.getElementById('foot-owner');
    if (y) y.textContent = m.year || new Date().getFullYear();
    if (o) {
      o.textContent = m.owner || '本站';
      if (m.ownerUrl) {
        const a = document.createElement('a');
        a.href = m.ownerUrl; a.textContent = o.textContent;
        a.style.borderBottom = '1px solid rgba(23,20,15,.3)';
        o.textContent = ''; o.appendChild(a);
      }
    }
    if (m.siteName) document.title = document.title;
  })();

  const pad = n => String(n).padStart(2, '0');
  const fmt = d => String(d || '').replace(/-/g, '.');
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  }

  /* ---------------- 数据整理 ---------------- */
  const events = [];
  YZ.ghost.forEach(g => {
    events.push({
      id: 'g-' + g.d,
      date: g.d,
      weekday: g.w || WD[new Date(g.d + 'T00:00:00').getDay()],
      time: g.time || '',
      venue: g.v,
      region: g.r,
      tour: g.tour || '米津玄師 2026 TOUR / GHOST',
      kind: 'oneman',
      main: g.s || [],
      encore: g.e || [],
      single: true
    });
  });
  YZ.tours.forEach(t => {
    const n = t.name || '';
    if (!(t.main || []).length) return;           // まだ開催前 → 小票不可选
    events.push({
      id: 't-' + t.id,
      date: t.from,
      dateTo: t.to,
      weekday: '',
      time: '',
      venue: t.refVenue || '',
      region: '',
      tour: n,
      kind: /Event|LIVE \//.test(n) ? 'special' : 'oneman',
      main: t.main || [],
      encore: t.encore || [],
      note: t.note || '',
      shows: t.shows || 1,
      venues: t.venues || 1,
      single: (t.shows || 1) === 1
    });
  });
  events.sort((a, b) => (a.date < b.date ? 1 : -1));

  const allSongs = new Set();
  YZ.albums.forEach(a => a.songs.forEach(s => allSongs.add(s.n)));

  /* ---------------- 视图切换 ---------------- */
  function show(view, scroll) {
    $$('#nav button').forEach(x => x.classList.toggle('on', x.dataset.v === view));
    $$('.view').forEach(v => v.classList.toggle('on', v.id === 'v-' + view));
    if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  $$('#nav button').forEach(b => b.addEventListener('click', () => {
    history.replaceState(null, '', '#' + b.dataset.v);
    show(b.dataset.v, true);
  }));
  const initial = (location.hash || '#home').slice(1);
  if (['home', 'shows', 'songs', 'receipt'].includes(initial)) show(initial, false);

  /* ---------------- 首页 ---------------- */
  const venues = new Set(events.map(e => e.venue).filter(Boolean));
  $('#s-shows').textContent = (YZ.meta && YZ.meta.showsTotal) || 159;
  $('#s-tours').textContent = 19;
  $('#s-songs').textContent = allSongs.size;
  $('#s-venues').textContent = venues.size;

  const latest = events[0];
  const top = YZ.albums.flatMap(a => a.songs).sort((a, b) => b.c - a.c)[0];
  $('#home-cards').innerHTML = [
    ['最近公演', latest.tour, `${latest.date.replace(/-/g, '.')}　${latest.venue}`],
    ['演奏最多', top ? top.n : '—', `${top ? top.c : 0} 场上演`],
    ['巡演总数', YZ.tours.length + 1 + ' 本', '2014 — 2026 · 含 2026 GHOST']
  ].map(([t, h, p]) => `
    <div class="card">
      <span class="tag">${t}</span>
      <h4>${esc(h)}</h4>
      <p>${esc(p)}</p>
    </div>`).join('');

  /* ---------------- 演出年表 ---------------- */
  const byYear = {};
  events.forEach(e => { (byYear[e.date.slice(0, 4)] ||= []).push(e); });

  const upcoming = YZ.tours.filter(t => !(t.main || []).length);
  const KIND = { oneman: '专场', special: '活动', tour: '巡演' };

  function groupOf(list) {
    const gs = [];
    list.forEach(e => {
      const g = gs.find(x => x.tour === e.tour);
      if (g) g.items.push(e);
      else gs.push({ tour: e.tour, items: [e] });
    });
    return gs;
  }

  $('#shows-list').innerHTML = Object.keys(byYear).sort((a, b) => b - a).map(y => {
    const groups = groupOf(byYear[y]);
    const rows = groups.map((g, gi) => {
      const first = g.items[0], last = g.items[g.items.length - 1];
      const period = g.items.length > 1
        ? `${fmt(last.date)} — ${fmt(first.date)}`
        : fmt(first.date);
      const venues = new Set(g.items.map(x => x.venue).filter(Boolean));
      const total = g.items.reduce((a, x) => a + x.main.length + x.encore.length, 0);
      const many = g.items.length > 1;

      const head = `
        <div class="tour">
          <div>
            <p class="tname">${esc(g.tour)}${many ? `<em class="cnt">${g.items.length} 公演</em>` : ''}</p>
            <div class="meta">${esc(period)}${many ? '　·　' + venues.size + ' 会場' : '　·　' + esc(first.venue || '') + (first.region ? ' · ' + esc(first.region) : '')}${many ? '' : (first.kind === 'special' ? '　·　' + KIND.special : '')}</div>
          </div>
          ${many ? `<span class="tot">合計 ${total} 曲</span>`
                 : `<button class="btn-s" data-sl="${first.id}">セトリ ${total} 曲</button>`}
        </div>`;

      if (!many) {
        return head + setlistBlock(first, first.id);
      }
      const sub = g.items.map(x => `
        <div class="sub">
          <div class="sub-d">${fmt(x.date)}${x.weekday ? `<i>（${x.weekday}）</i>` : ''}${x.time ? `<i> ${x.time}</i>` : ''}</div>
          <div class="sub-v">${esc(x.venue)}${x.region ? ' · ' + esc(x.region) : ''}</div>
          <button class="btn-t" data-sl="${x.id}">${x.main.length + x.encore.length} 曲</button>
        </div>
        ${setlistBlock(x, x.id)}`).join('');
      return head + `<div class="subs">${sub}</div>`;
    }).join('');
    return `<div class="year">${y}<small>${byYear[y].length} 条记录</small></div>${rows}`;
  }).join('') + (upcoming.length ? `
    <div class="year">開催前<small>UPCOMING</small></div>
    ${upcoming.map(t => `
      <div class="tour">
        <div>
          <p class="tname">${esc(t.name)}</p>
          <div class="meta">${esc(fmt(t.from) + ' — ' + fmt(t.to))}　·　${t.shows} 公演　·　${t.venues} 会場　·　セトリ未公開</div>
        </div>
        <span class="btn-s" style="opacity:.55;cursor:default">開催前</span>
      </div>`).join('')}` : '');

  function setlistBlock(e, id) {
    return `
      <div class="setlist" id="sl-${id}">
        <p class="k">本編</p>
        <div class="songs2"><ol>${e.main.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>
        ${e.encore.length ? `<p class="k" style="margin-top:12px">アンコール</p>
          <div class="songs2"><ol>${e.encore.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>` : ''}
      </div>`;
  }

  $$('[data-sl]').forEach(b => b.addEventListener('click', ev => {
    ev.preventDefault();
    const el = $('#sl-' + b.dataset.sl);
    if (el) el.classList.toggle('on');
  }));

  /* ---------------- 歌曲 ---------------- */
  const maxCount = Math.max(...YZ.albums.flatMap(a => a.songs.map(s => s.c)), 1);
  $('#songs-list').innerHTML = YZ.albums.map(al => `
    <div class="album">
      <div class="ah">
        <h3>${esc(al.name)}</h3>
        <span>延べ ${al.total} 回 · ${al.songs.length} 曲</span>
      </div>
      ${al.songs.map((s, i) => `
        <div class="track">
          <span class="no">${String(i + 1).padStart(2, '0')}</span>
          <span>${esc(s.n)}</span>
          <span class="bar" style="width:${Math.round(s.c / maxCount * 100)}%"></span>
          <span class="c">${s.c} 回</span>
          <span class="last">${s.last ? s.last.replace(/-/g, '.') : ''}</span>
        </div>`).join('')}
    </div>`).join('');

  /* ---------------- 小票：选择 ---------------- */
  const STORE = 'yz-receipt-v1';
  let state = { sel: new Set(), attach: true, name: '' };
  try {
    const raw = JSON.parse(localStorage.getItem(STORE) || '{}');
    if (raw.sel) state.sel = new Set(raw.sel);
    if (typeof raw.attach === 'boolean') state.attach = raw.attach;
    if (raw.name) state.name = raw.name;
  } catch (e) { /* ignore */ }

  const save = () => localStorage.setItem(STORE, JSON.stringify({
    sel: [...state.sel], attach: state.attach, name: state.name
  }));

  if (location.search.indexOf('demo') >= 0 && !state.sel.size) {
    events.slice(0, 3).forEach(e => state.sel.add(e.id));
  }
  let filter = 'all', query = '';
  const kinds = {
    all: e => true,
    oneman: e => e.kind === 'oneman',
    special: e => e.kind === 'special',
    picked: e => state.sel.has(e.id)
  };
  const chipsEl = $('#chips');

  function renderChips() {
    const defs = [['all', '全部'], ['oneman', '专场'], ['special', '活动 · 单场'], ['picked', '已选演出']];
    chipsEl.innerHTML = defs.map(([k, label]) => {
      const n = k === 'all' ? events.length : events.filter(kinds[k]).length;
      return `<button class="chip ${filter === k ? 'on' : ''}" data-k="${k}">${label}<i>${n}</i></button>`;
    }).join('');
    $$('.chip', chipsEl).forEach(b => b.addEventListener('click', () => {
      filter = b.dataset.k; renderChips(); renderPick();
    }));
  }

  function matched() {
    const q = query.trim().toLowerCase();
    return events.filter(e => kinds[filter](e) && (!q ||
      (e.tour + e.venue + e.region + e.date).toLowerCase().includes(q)));
  }

  function renderPick() {
    const list = matched();
    const groups = {};
    list.forEach(e => { (groups[e.date.slice(0, 4)] ||= []).push(e); });
    $('#pick').innerHTML = Object.keys(groups).sort((a, b) => b - a).map(y => `
      <div class="pick-year">${y}</div>
      ${groups[y].map(e => `
        <div class="row ${state.sel.has(e.id) ? 'on' : ''}" data-id="${e.id}">
          <span class="box">✓</span>
          <div>
            <div class="d">${e.date.replace(/-/g, '.')}${e.dateTo && e.dateTo !== e.date ? ' — ' + e.dateTo.replace(/-/g, '.') : ''}${e.weekday ? '（' + e.weekday + '）' + (e.time ? ' ' + e.time : '') : ''}</div>
            <div class="n">${esc(e.tour)}${!e.single ? `<span class="k">巡演 ${e.shows} 場</span>` : ''}</div>
            <div class="v">${esc(e.venue || '—')}${e.region ? ' · ' + esc(e.region) : ''}</div>
          </div>
        </div>`).join('')}`).join('') || `<p class="hint">没有匹配的公演。</p>`;

    $$('.row', $('#pick')).forEach(r => r.addEventListener('click', () => {
      const id = r.dataset.id;
      state.sel.has(id) ? state.sel.delete(id) : state.sel.add(id);
      save(); renderPick(); renderChips(); draw();
    }));
  }

  $('#q').addEventListener('input', e => { query = e.target.value; renderPick(); });
  $('#clear').addEventListener('click', () => {
    state.sel.clear(); save(); renderPick(); renderChips(); draw();
  });
  $('#attach').addEventListener('change', e => { state.attach = e.target.checked; save(); draw(); });
  $('#name').addEventListener('input', e => { state.name = e.target.value; save(); draw(); });

  /* ---------------- 小票：绘制 ---------------- */
  const cv = $('#rc'), ctx = cv.getContext('2d');
  const INK = '#17140f', INK2 = '#4a4239', INK3 = '#8a7f70', SHU = '#a8342a', PAPER = '#fbf7ee';
  const S = 2;                    // 输出倍率
  const W = 320;                  // 逻辑宽度
  const M = 20;                   // 左右留白
  const R = W - M;

  /* 点阵字：用圆点 pattern 填充文字，输出像点阵印刷 */
  function dotText(txt, x, y, maxW, size, color) {
    const probe = document.createElement('canvas').getContext('2d');
    let fs = size;
    probe.font = `700 ${fs}px ui-monospace, "Cascadia Mono", monospace`;
    const w0 = probe.measureText(txt).width || 1;
    fs = Math.min(fs * maxW / w0, size * 2.2);
    const off = document.createElement('canvas');
    off.width = Math.ceil(maxW);
    off.height = Math.ceil(fs * 1.6);
    const o = off.getContext('2d');
    o.font = `700 ${fs}px ui-monospace, "Cascadia Mono", monospace`;
    o.textBaseline = 'alphabetic';
    o.fillStyle = '#000';
    o.fillText(txt, 0, fs * 1.15);
    const data = o.getImageData(0, 0, off.width, off.height).data;
    const step = 3, r = 1.15;
    ctx.fillStyle = color;
    for (let yy = 0; yy < off.height; yy += step) {
      for (let xx = 0; xx < off.width; xx += step) {
        let on = false;
        for (let dy = 0; dy < step && !on; dy++) {
          for (let dx = 0; dx < step && !on; dx++) {
            const px = Math.min(off.width - 1, xx + dx), py = Math.min(off.height - 1, yy + dy);
            if (data[(py * off.width + px) * 4 + 3] > 96) on = true;
          }
        }
        if (on) {
          ctx.beginPath();
          ctx.arc(x + xx + 1.5, y + yy + 1.5, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    return off.height;
  }

  function hash(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0);
  }

  function fit(t, maxW) {
    if (ctx.measureText(t).width <= maxW) return t;
    let s = t;
    while (s.length > 1 && ctx.measureText(s + '…').width > maxW) s = s.slice(0, -1);
    return s + '…';
  }

  let lastY = 0;
  function draw() {
    paint();
    const h = Math.max(420, Math.ceil(lastY + 26));
    if (cv.height !== h * S) {
      cv.height = h * S;
      paint();
    }
  }

  function paint() {
    const picks = events.filter(e => state.sel.has(e.id)).sort((a, b) => (a.date < b.date ? 1 : -1));

    /* ---- 先算总高：内容多的时候把画布拉长 ---- */
    if (!cv.width) cv.width = W * S;
    cv.style.height = 'auto';

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.scale(S, S);
    ctx.textBaseline = 'alphabetic';

    let y = 26;
    const rule = (yy, alpha) => {
      ctx.save();
      ctx.strokeStyle = `rgba(23,20,15,${alpha || 0.3})`;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      ctx.beginPath(); ctx.moveTo(M, yy); ctx.lineTo(R, yy); ctx.stroke();
      ctx.restore();
    };

    /* ---- 店头 ---- */
    y += dotText('KENSHI YONEZU', M, y, R - M, 15, INK);
    y += 12;
    ctx.textAlign = 'center';
    ctx.fillStyle = INK3;
    ctx.font = '600 7px ui-monospace, monospace';
    ctx.fillText('L I V E   R E C E I P T   ·   ラ イ ブ レ シ ー ト', W / 2, y);
    y += 14;

    rule(y); y += 16;

    const no = hash(picks.map(p => p.id).join('|') + state.name) % 900000 + 100000;
    const d = new Date();
    ctx.textAlign = 'left'; ctx.fillStyle = INK;
    ctx.font = '600 9px ui-monospace, monospace';
    ctx.fillText('NO.' + no, M, y);
    ctx.textAlign = 'right';
    ctx.fillText(`${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`, R, y);
    y += 11;
    ctx.textAlign = 'left'; ctx.fillStyle = INK3; ctx.font = '600 7px ui-monospace, monospace';
    ctx.fillText('ITEMS', M, y);
    ctx.textAlign = 'right'; ctx.fillStyle = INK;
    ctx.fillText(picks.length + ' LIVES', R, y);
    y += 14;

    rule(y); y += 18;

    /* ---- 选择的场次 ---- */
    ctx.textAlign = 'center'; ctx.fillStyle = INK3;
    ctx.font = '600 7px ui-monospace, monospace';
    ctx.fillText('S E L E C T   Y O U R   L I V E S', W / 2, y);
    y += 16;

    if (!picks.length) {
      ctx.textAlign = 'center'; ctx.fillStyle = INK3;
      ctx.font = '9px "Yu Mincho", serif';
      ctx.fillText('— 还没有勾选公演 —', W / 2, y + 4);
      y += 22;
    } else {
      picks.slice(0, 5).forEach(pk => {
        ctx.textAlign = 'left';
        ctx.fillStyle = INK;
        ctx.font = '600 8px ui-monospace, monospace';
        ctx.fillText(pk.date.replace(/-/g, '.') + (pk.time ? '  ' + pk.time : ''), M, y);
        ctx.textAlign = 'right';
        ctx.fillStyle = INK3;
        ctx.font = '7px sans-serif';
        ctx.fillText(fit(pk.tour.replace('米津玄師 ', ''), 120), R, y);
        y += 9;
        ctx.textAlign = 'left';
        ctx.fillStyle = INK3;
        ctx.font = '7.2px sans-serif';
        ctx.fillText(fit(pk.venue + (pk.region ? ' · ' + pk.region : ''), R - M), M, y);
        y += 10;
      });
      if (picks.length > 5) {
        ctx.fillStyle = INK3; ctx.font = '7px sans-serif';
        ctx.fillText(`… ほか ${picks.length - 5} 場`, M, y); y += 10;
      }
    }

    y += 4; rule(y); y += 16;

    /* ---- 统计 ---- */
    const oneman = picks.filter(p => p.kind === 'oneman').length;
    const special = picks.length - oneman;
    const heard = picks.reduce((a, p) => a + p.main.length + p.encore.length, 0);
    const uniq = new Set(picks.flatMap(p => p.main.concat(p.encore))).size;
    const regions = new Set(picks.map(p => p.region).filter(Boolean)).size;

    const rowOf = (l, jp, v) => {
      ctx.textAlign = 'left'; ctx.fillStyle = INK2;
      ctx.font = '600 7.6px ui-monospace, monospace';
      ctx.fillText(l, M, y);
      const w = ctx.measureText(l).width;
      ctx.fillStyle = INK3; ctx.font = '7.4px sans-serif';
      ctx.fillText('  ' + jp, M + w, y);
      ctx.textAlign = 'right'; ctx.fillStyle = INK;
      ctx.font = '600 7.6px ui-monospace, monospace';
      ctx.fillText(v, R, y);
      y += 12;
    };
    rowOf('ONE-MAN', 'ワンマン', oneman + ' 回');
    rowOf('FES / EVENT', 'フェス', special + ' 回');

    y += 6; rule(y); y += 14;
    rowOf('SONGS HEARD', '聴いた曲', String(heard));
    rowOf('UNIQUE SONGS', '被った曲', String(uniq));
    rowOf('REGIONS', '地域', String(regions));

    /* ---- 歌单附录 ---- */
    if (state.attach && picks.length) {
      y += 8; rule(y); y += 16;
      ctx.textAlign = 'center'; ctx.fillStyle = INK3;
      ctx.font = '600 7px ui-monospace, monospace';
      ctx.fillText('S E T L I S T   /   セ ッ ト リ ス ト', W / 2, y);
      y += 14;
      picks.slice(0, 2).forEach(pk => {
        ctx.textAlign = 'left'; ctx.fillStyle = INK2;
        ctx.font = '600 7.2px ui-monospace, monospace';
        ctx.fillText(pk.date.replace(/-/g, '.'), M, y);
        ctx.font = '7px sans-serif'; ctx.fillStyle = INK3;
        ctx.fillText(fit(pk.venue, 150), M + 62, y);
        y += 10;
        const all = pk.main.concat(pk.encore);
        all.slice(0, 10).forEach((s, i) => {
          ctx.fillStyle = INK3; ctx.font = '6.8px ui-monospace, monospace';
          ctx.fillText(String(i + 1).padStart(2, '0'), M, y);
          ctx.fillStyle = INK2; ctx.font = '7.4px sans-serif';
          ctx.fillText(fit(s, R - M - 14), M + 14, y);
          y += 9;
        });
        if (all.length > 10) {
          ctx.fillStyle = INK3; ctx.font = '6.8px sans-serif';
          ctx.fillText(`… ほか ${all.length - 10} 曲`, M + 14, y); y += 10;
        }
        y += 6;
      });
      ctx.fillStyle = INK3; ctx.font = '6.6px sans-serif';
      ctx.fillText('※ 曲目只印前 2 场（各前 10 曲）', M, y);
      y += 8;
    }

    /* ---- 合计 ---- */
    y += 8; rule(y); y += 18;
    ctx.textAlign = 'left'; ctx.fillStyle = INK;
    ctx.font = '700 10px ui-monospace, monospace';
    ctx.fillText('TOTAL', M, y);
    ctx.textAlign = 'right'; ctx.fillStyle = SHU;
    ctx.font = '700 11px ui-monospace, monospace';
    ctx.fillText('PRICELESS', R, y);
    y += 15;
    ctx.textAlign = 'left'; ctx.fillStyle = INK3; ctx.font = '7px sans-serif';
    ctx.fillText(`${picks.length} 公演 / 約 ${(picks.length * 2.5).toFixed(1)} 時間`, M, y);

    /* ---- 结尾 ---- */
    y += 24;
    ctx.textAlign = 'center'; ctx.fillStyle = INK2;
    ctx.font = '9.5px "Yu Mincho", serif';
    ctx.fillText('あ り が と う ご ざ い ま し た', W / 2, y);
    ctx.fillStyle = INK3; ctx.font = '6.6px ui-monospace, monospace';
    ctx.fillText('THANK YOU FOR THE LIVE.', W / 2, y + 9);
    hanko(R - 16, y - 2, 13);

    y += 26;
    barcode(M, y, R - M, 18, no);
    y += 28;
    ctx.textAlign = 'center'; ctx.fillStyle = INK3;
    ctx.font = '6.6px ui-monospace, monospace';
    ctx.fillText('2026 GHOST / ' + String(no).padStart(6, '0'), W / 2, y);
    y += 12;
    ctx.textAlign = 'left'; ctx.fillStyle = INK2; ctx.font = '7px sans-serif';
    ctx.fillText('NAME:', M, y);
    ctx.textAlign = 'right'; ctx.fillStyle = INK;
    ctx.font = '9.5px "Yu Mincho", serif';
    ctx.fillText(state.name || '—', R, y);
    y += 10;
    ctx.textAlign = 'left'; ctx.fillStyle = INK3; ctx.font = '6.4px sans-serif';
    ctx.fillText('NOT FOR SALE ・ 非売品', M, y);

    lastY = y;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  function barcode(x, yy, w, h, seed) {
    let s = seed || 7, cx = x, i = 0;
    ctx.fillStyle = INK;
    while (cx < x + w - 1) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      const bw = 1 + (s % 2);
      const on = ((s >>> 7) & 1) === 1 || i % 3 === 0;
      if (on && cx + bw <= x + w) ctx.fillRect(cx, yy, bw, h);
      cx += bw + 1;
      i++;
    }
  }

  function hanko(cx, cy, r) {
    ctx.save();
    ctx.strokeStyle = SHU; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = SHU; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '600 11px "Yu Mincho", serif';
    ctx.fillText('米', cx, cy + 1);
    ctx.restore();
  }

  /* ---------------- 导出 / 分享 ---------------- */
  $('#save').addEventListener('click', () => {
    const a = document.createElement('a');
    a.download = `yonezu-receipt-${Date.now()}.png`;
    a.href = cv.toDataURL('image/png');
    a.click();
  });

  $('#share').addEventListener('click', async () => {
    const text = '米津玄師 ライブ・レシート';
    try {
      const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
      if (navigator.canShare && navigator.canShare({ files: [new File([blob], 'receipt.png', { type: 'image/png' })] })) {
        await navigator.share({ files: [new File([blob], 'receipt.png', { type: 'image/png' })], text });
        return;
      }
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    } catch (e) { /* 忽略，仍然打开 X */ }
    window.open('https://twitter.com/intent/tweet?text=' + encodeURIComponent(text), '_blank');
  });

  /* ---------------- 启动 ---------------- */
  $('#attach').checked = state.attach;
  $('#name').value = state.name;
  renderChips();
  renderPick();
  draw();
})();
