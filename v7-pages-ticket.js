/* v7 ticket page — 小票工房 */
(function () {
  'use strict';
  const V7 = window.V7;
  const { $, $$, esc, fmt, yr, uniq, art, toast, state, SHOWS, BY_ID, ALBUMS, SONGS, SONG_SHOWS, NEWS, XPOSTS, XACC, XDATA, MVS, LINKS, ADD, ALL_TOURS, TOUR_BY_NAME, GHOST_SHOWS, WORLD_SHOWS, stats, store, persistSel, persistRc, persistFav, opt, coverSrc, imgFail, openShow, openAlbum, openSong, optAll, num, setlistHTML, mvFor, openCity, togglePick, catName, xAva, xMiniCard, newsCard, xHomeStrip, newsHome, newsImg , CAT_NAME, newsRow, newsListHTML, xPostCard, xListHTML, mediaHTML, visualHTML, linksHTML, compareHTML, tourKey, tourSets, reportSet, drawReport, reportHTML, extraHTML, aboutHTML, archiveHTML, songTable, liveFiltered, regionSVG, mapSVG, venuesHTML, JP_CITIES, EA_CITIES } = V7;
  const P = V7.page = V7.page || {};
  const A = V7.after = V7.after || {};

  /* ───────── ticket ───────── */
  function ticketPicked() {
    return Array.from(state.sel).map(id => BY_ID.get(id)).filter(Boolean).sort((a, b) => a.d < b.d ? 1 : -1);
  }
  function tkFilterBy(f) {
    const q = (f.q || '').trim().toLowerCase();
    return SHOWS.filter(s =>
      (f.year === 'all' || yr(s.d) === f.year) &&
      (f.tour === 'all' || s.tour === f.tour) &&
      (f.city === 'all' || s.city === f.city) &&
      (f.venue === 'all' || s.v === f.venue) &&
      (f.country === 'all' || s.country === f.country) &&
      (f.status === 'all' || s.status === f.status) &&
      (!q || [s.d, s.v, s.city, s.country, s.tour].join(' ').toLowerCase().includes(q)));
  }
  function tkFilter() { return tkFilterBy(state.tk); }
  function tkBulkList() {
    const f = Object.assign({}, state.tk, { tour: state.tk.bulkTour === 'all' ? state.tk.tour : state.tk.bulkTour });
    return tkFilterBy(f);
  }
  function tkRows() {
    const list = tkFilter();
    if (!list.length) return '<div class="empty">没有符合条件的场次。</div>';
    return list.map(s => '<label class="pk' + (state.sel.has(s.id) ? ' on' : '') + '" data-pk="' + s.id + '">' +
      '<input type="checkbox" data-sel="' + s.id + '"' + (state.sel.has(s.id) ? ' checked' : '') + ' aria-label="' + esc(fmt(s.d) + ' ' + s.v) + '">' +
      '<span class="pk__d">' + fmt(s.d) + '（' + esc(s.w || '') + '）<small>' + esc(s.time || '') + '</small></span>' +
      '<span class="pk__t"><b>' + esc(s.v) + '</b><small>' + esc(s.city) + ' · ' + esc(s.tour) + ' · 曲序' + esc(s.status) + '</small></span>' +
      '<button class="pk__star' + (state.fav.has(s.id) ? ' on' : '') + '" data-fav="' + s.id + '" title="收藏" aria-label="收藏" aria-pressed="' + (state.fav.has(s.id)) + '">' + (state.fav.has(s.id) ? '★' : '☆') + '</button>' +
      '<span class="pk__c">' + ((s.s || []).length + (s.e || []).length) + ' 曲</span></label>').join('');
  }
  function tkTabs() {
    const filterId = state.tk.tab || 'all';
    const fav = SHOWS.filter(s => state.fav.has(s.id)), sel = SHOWS.filter(s => state.sel.has(s.id));
    const defs = [['all', '全部', SHOWS.length], ['fav', '收藏', fav.length], ['sel', '已选', sel.length]];
    return defs.map(([k, l, n]) => '<button class="chip' + (filterId === k ? ' on' : '') + '" data-act="tk-tab" data-key="' + k + '" aria-pressed="' + (filterId === k) + '">' + l + ' <span>' + n + '</span></button>').join('');
  }
  function tkParams() {
    const r = state.rc;
    return {
      picks: ticketPicked(), name: r.name || '', message: r.message || '',
      template: r.template || 'receipt', attach: !!r.attach, setMode: r.setMode || 'full',
      place: r.place || '', tour: r.tour || '', dateLabel: r.dateLabel || '',
      seat: r.seat || '', scale: r.exportScale || 2,
      title: r.title || '', paper: r.paper || 'ivory', theme: r.theme || '#D65345',
      signature: r.signature || '', annualYear: r.annualYear || ''
    };
  }
  function tkDraw() {
    const cv = $('#rc-canvas');
    if (!cv || !window.YZReceipt) return null;
    const res = window.YZReceipt.draw(cv, tkParams());
    if (!res) return null;
    const st = res.stats;
    const set = (id, html) => { const el = $(id); if (el) el.innerHTML = html; };
    set('#rc-stats', [['shows', '场'], ['cities', '城市'], ['venues', '场馆'], ['tours', '巡演'], ['songs', '曲（含返场）']]
      .map(([k, l]) => '<div><b>' + (k === 'songs' ? st.songs + st.encores : st[k]) + '</b><span>' + l + '</span></div>').join(''));
    const top = st.top || [];
    set('#rc-freq', top.length ? '最常听到的是：' + top.map(([n, c]) => esc(n) + '（' + c + ' 次）').join('、') : '勾几场，这里会写下你最常听到的歌。');
    const cnt = $('#rc-n'); if (cnt) cnt.textContent = st.shows + ' 场';
    return res;
  }
  function tkRender() {
    const box = $('#tk-list'); if (box) box.innerHTML = tkRows();
    const tabs = $('#tk-tabs'); if (tabs) tabs.innerHTML = tkTabs();
    const bar = $('#tkbar-t'); if (bar) bar.textContent = '已选 ' + state.sel.size + ' 场';
    const open = $('#tk-open'); if (open) open.textContent = state.sel.size ? '看小票 · ' + state.sel.size + ' 场' : '看小票预览';
    tkDraw();
  }
  function fldVal(id) { const el = $(id); return el ? el.value : ''; }

  P.ticket = function () {
    const f = state.tk, r = state.rc;
    return '<header class="pageh"><div class="wrap pageh__in">' +
      '<div class="pageh__jp">MY RECEIPT / 小票</div><h1>一张属于你的<br>观演小票</h1>' +
      '<p class="pageh__p">勾选自己看过的场次，选择版式并生成一张可保存的小票。记录只保存在当前浏览器，不会上传到网站。</p>' +
      '<div class="pageh__no" aria-hidden="true">壱</div><div class="pageh__art" aria-hidden="true">' + art('cat', { w: 120 }) + '</div>' +
      '</div></header>' +
      '<section class="paper sec" style="padding-top:0"><div class="wrap"><div class="tk">' +
        '<div class="tk__left">' +
          '<div class="chips" id="tk-tabs" role="group" aria-label="场次列表"></div>' +
          '<div class="flt" style="margin-top:14px">' +
            '<label class="fld"><span>年份</span><select data-tk="year">' + opt([['all', '全部年份']].concat(uniq(SHOWS.map(s => yr(s.d))).sort().reverse().map(y => [y, y])), f.year) + '</select></label>' +
            '<label class="fld"><span>巡演</span><select data-tk="tour">' + opt([['all', '全部巡演']].concat(uniq(SHOWS.map(s => s.tour)).map(t => [t, t])), f.tour) + '</select></label>' +
            '<label class="fld"><span>城市</span><select data-tk="city">' + opt([['all', '全部城市']].concat(uniq(SHOWS.map(s => s.city)).map(c => [c, c])), f.city) + '</select></label>' +
            '<label class="fld"><span>场馆</span><select data-tk="venue">' + opt([['all', '全部场馆']].concat(uniq(SHOWS.map(s => s.v)).map(v => [v, v])), f.venue) + '</select></label>' +
            '<label class="fld"><span>国家</span><select data-tk="country">' + opt([['all', '全部国家']].concat(uniq(SHOWS.map(s => s.country)).map(c => [c, c])), f.country) + '</select></label>' +
            '<label class="fld"><span>曲序</span><select data-tk="status">' + opt([['all', '全部'], ['已确认', '已确认'], ['推定', '推定']], f.status) + '</select></label>' +
            '<label class="fld fld--grow"><span>搜索</span><input type="search" data-tk="q" value="' + esc(f.q || '') + '" placeholder="演出名 / 场馆 / 城市 / 年份"></label>' +
          '</div>' +
          '<div class="fld" style="margin-top:12px"><span>整轮勾选</span><select data-tk="bulkTour">' +
            opt([['all', '当前筛选的全部巡演']].concat(uniq(SHOWS.map(s => s.tour)).map(t => [t, t])), f.bulkTour || 'all') + '</select></div>' +
          '<div class="tk__ops" style="margin-top:12px">' +
            '<button class="btn btn--xs" data-act="tk-add-bulk">整轮勾选</button>' +
            '<button class="btn btn--xs" data-act="tk-add-filtered">加入筛选结果</button>' +
            '<button class="btn btn--xs btn--ghost" data-act="tk-clear">清空选择</button>' +
            '<button class="btn btn--xs btn--ghost" data-act="backup-export">导出备份</button>' +
            '<button class="btn btn--xs btn--ghost" data-act="backup-import">导入备份</button>' +
          '</div>' +
          '<div class="tk__list" id="tk-list">' + tkRows() + '</div>' +
        '</div>' +
        '<div class="tk__right" id="tk-right">' +
          '<div class="rcpanel">' +
            '<div class="rcpanel__h"><span>PREVIEW</span><span id="rc-n">0 场</span></div>' +
            '<div class="rcpanel__cv"><canvas id="rc-canvas" role="img" aria-label="小票预览"></canvas></div>' +
            '<div class="rcstats" id="rc-stats"></div>' +
            '<div class="rcfreq" id="rc-freq"></div>' +
            '<div class="seg" data-seg="template">' +
              '<button type="button" data-seg="template" data-val="receipt" aria-pressed="' + (r.template === 'receipt') + '">热敏纸</button>' +
              '<button type="button" data-seg="template" data-val="stub" aria-pressed="' + (r.template === 'stub') + '">纪念票</button>' +
              '<button type="button" data-seg="template" data-val="plain" aria-pressed="' + (r.template === 'plain') + '">收藏卡</button>' +
              '<button type="button" data-seg="template" data-val="annual" aria-pressed="' + (r.template === 'annual') + '">年度长票</button></div>' +
            '<div class="seg" data-seg="setMode">' +
              '<button type="button" data-seg="setMode" data-val="full" aria-pressed="' + (r.setMode === 'full') + '">全曲</button>' +
              '<button type="button" data-seg="setMode" data-val="cut" aria-pressed="' + (r.setMode === 'cut') + '">节选</button></div>' +
            '<label style="display:flex;gap:8px;align-items:center;margin-top:10px;font-size:11.5px;color:var(--ink2)"><input type="checkbox" id="rc-attach"' + (r.attach ? ' checked' : '') + '> 附上歌单</label>' +
            '<div class="tk__fields">' +
              '<label class="fld fld--full"><span>自定义标题</span><input id="rc-title" maxlength="28" value="' + esc(r.title || '') + '" placeholder="LIVE RECEIPT ／ ライブ・レシート"></label>' +
              '<label class="fld"><span>纸张颜色</span><select id="rc-paper">' + opt([['ivory', '象牙白'], ['white', '纯白'], ['blue', '雾蓝'], ['warm', '暖黄']], r.paper || 'ivory') + '</select></label>' +
              '<label class="fld"><span>主题色</span><select id="rc-theme">' + opt([['#D65345', '朱砂红'], ['#C5A36A', '旧金色'], ['#6FA9B5', '舞台青'], ['#7A8871', '苔绿'], ['#20232B', '墨黑']], r.theme || '#D65345') + '</select></label>' +
              '<label class="fld"><span>年度长票年份</span><select id="rc-year">' + opt(uniq(SHOWS.map(s => yr(s.d))).sort().reverse().map(y => [y, y]), r.annualYear || yr(SHOWS[0].d)) + '</select></label>' +
              '<label class="fld"><span>落款</span><input id="rc-signature" maxlength="22" value="' + esc(r.signature || '') + '" placeholder="ありがとうございました"></label>' +
              '<label class="fld fld--full"><span>名字</span><input id="rc-name" maxlength="18" value="' + esc(r.name || '') + '" placeholder="YONEZU FAN"></label>' +
              '<label class="fld fld--full"><span>留言</span><input id="rc-msg" maxlength="60" value="' + esc(r.message || '') + '" placeholder="写一句当天想说的话"></label>' +
              '<label class="fld"><span>地名</span><input id="rc-place" maxlength="14" value="' + esc(r.place || '') + '" placeholder="上海"></label>' +
              '<label class="fld"><span>巡演</span><input id="rc-tour" maxlength="22" value="' + esc(r.tour || '') + '" placeholder="2026 TOUR / GHOST"></label>' +
              '<label class="fld fld--full"><span>日期标签</span><input id="rc-date" maxlength="18" value="' + esc(r.dateLabel || '') + '" placeholder="留空则用第一场的日期"></label>' +
              '<label class="fld"><span>座位</span><input id="rc-seat" maxlength="24" value="' + esc(r.seat || '') + '" placeholder="A 4 列 12 号"></label>' +
              '<label class="fld"><span>导出倍率</span><select id="rc-scale">' + opt([['1', '1× 标准'], ['2', '2× 高清'], ['3', '3× 超清'], ['4', '4× 印刷']], String(r.exportScale || 2)) + '</select></label>' +
            '</div>' +
            '<div class="tk__btns">' +
              '<button class="btn btn--fill btn--sm" id="rc-save">保存图片</button>' +
              '<button class="btn btn--sm" id="rc-share">分享</button>' +
              '<button class="btn btn--sm" id="rc-copy">复制图片</button>' +
              '<button class="btn btn--sm btn--ghost" id="rc-long">长图预览</button>' +
            '</div>' +
            '<p class="tk__note">导出的图片会带上「非官方粉丝作品」的标识，请不要当作官方票务凭证。分享在手机上会调系统分享面板；桌面上会复制图片并打开 X。点图里的作品名能看详情。</p>' +
          '</div>' +
        '</div>' +
      '</div></div></section>' +
      '<div class="tkbar" id="tkbar"><span id="tkbar-t">已选 0 场</span><button type="button" data-act="tk-open" id="tk-open">看小票预览</button></div>' +
      '<div class="longbox" id="longbox" role="dialog" aria-modal="true" aria-label="长图预览"><button class="longbox__x" type="button" data-act="close-long" aria-label="关闭">✕</button><img id="longbox-img" alt="小票长图预览"></div>';
  };

  function canvasBlob(cv) {
    return new Promise(res => cv.toBlob(b => res(b), 'image/png'));
  }
  function downloadBlob(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  function exportSel() {
    return { app: 'yonezu-live-archive', version: 10, exportedAt: new Date().toISOString(), sel: Array.from(state.sel), fav: Array.from(state.fav), rc: state.rc, personalNotes: state.personalNotes || {}, personalFav: Array.from(state.personalFav || []), playlists: state.playlists || [] };
  }
  function backupExport() {
    const blob = new Blob([JSON.stringify(exportSel(), null, 2)], { type: 'application/json' });
    downloadBlob(blob, 'yonezu-live-backup-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '.json');
    toast('备份已导出，换设备时用「导入备份」带回去');
  }
  function backupImport() {
    let inp = $('#backup-file');
    if (!inp) {
      inp = document.createElement('input');
      inp.type = 'file'; inp.accept = 'application/json,.json'; inp.id = 'backup-file';
      inp.style.display = 'none';
      inp.addEventListener('change', () => {
        const f = inp.files && inp.files[0];
        if (!f) return;
        const rd = new FileReader();
        rd.onload = () => {
          try {
            const d = JSON.parse(String(rd.result || '{}'));
            if (!d || d.app !== 'yonezu-live-archive' || ![7, 8, 9, 10].includes(Number(d.version))) throw new Error('unsupported backup');
            const incomingSel = Array.isArray(d.sel) ? d.sel : [];
            const incomingFav = Array.isArray(d.fav) ? d.fav : [];
            const noteCount = d.personalNotes && typeof d.personalNotes === 'object' ? Object.keys(d.personalNotes).length : 0;
            const personalCount = Array.isArray(d.personalFav) ? d.personalFav.length : 0;
            const playlistCount = Array.isArray(d.playlists) ? d.playlists.length : 0;
            if (!window.confirm('备份预览\n现场勾选：' + incomingSel.length + ' 项\n场次收藏：' + incomingFav.length + ' 项\n私人备注：' + noteCount + ' 条\n跨栏目收藏：' + personalCount + ' 项\n歌单：' + playlistCount + ' 个\n\n将采用合并方式导入：已有内容保留，重复项目不会重复添加。继续吗？')) { inp.value = ''; return; }
            let n = 0;
            incomingSel.forEach(id => { const rid = V7.resolveId ? V7.resolveId(id) : id; if (BY_ID.has(rid)) { state.sel.add(rid); n++; } });
            incomingFav.forEach(id => { const rid = V7.resolveId ? V7.resolveId(id) : id; if (BY_ID.has(rid)) state.fav.add(rid); });
            if (d.personalNotes && typeof d.personalNotes === 'object') Object.keys(d.personalNotes).forEach(k => { if (BY_ID.has(V7.resolveId ? V7.resolveId(k) : k) && typeof d.personalNotes[k] === 'string') state.personalNotes[V7.resolveId ? V7.resolveId(k) : k] = d.personalNotes[k].slice(0, 1200); });
            (Array.isArray(d.personalFav) ? d.personalFav : []).forEach(k => { if (/^(song|album|disco|post|natalie):/.test(k)) state.personalFav.add(k); });
            (Array.isArray(d.playlists) ? d.playlists : []).forEach(pl => { if (pl && typeof pl.name === 'string') { const old = state.playlists.find(x => x.name === pl.name); const songs = Array.isArray(pl.songs) ? pl.songs.filter(x => typeof x === 'string' && SONGS.some(s => s.name === x)) : []; if (old) old.songs = Array.from(new Set((old.songs || []).concat(songs))); else state.playlists.push({ id: pl.id || ('pl-' + Date.now() + Math.random()), name: pl.name.slice(0, 60), songs: Array.from(new Set(songs)) }); } });
            if (d.rc && typeof d.rc === 'object') {
              Object.keys(state.rc).forEach(k => { if (d.rc[k] !== undefined) state.rc[k] = d.rc[k]; });
              persistRc();
            }
            persistSel(); persistFav(); V7.persistPersonalNotes(); V7.persistPersonalFav(); V7.persistPlaylists();
            V7.render && V7.render();
            toast('已导入 ' + n + ' 场勾选');
          } catch (e) { toast('这个文件读不出来，可能不是本站的备份'); }
          inp.value = '';
        };
        rd.readAsText(f, 'utf-8');
      });
      document.body.appendChild(inp);
    }
    inp.click();
  }
  function localClear() {
    if (!window.confirm('这会清空本机保存的现场勾选、收藏、观演备注、歌单和小票设置。建议先导出备份。确定继续吗？')) return;
    state.sel.clear(); state.fav.clear(); state.personalNotes = {}; state.personalFav.clear(); state.playlists = [];
    V7.persistPersonalNotes(); V7.persistPersonalFav(); V7.persistPlaylists();
    state.rc = { template: 'receipt', attach: true, setMode: 'full', name: '', message: '', place: '', tour: '', dateLabel: '', seat: '', exportScale: 2, title: '', paper: 'ivory', theme: '#D65345', signature: '', annualYear: yr(SHOWS[0].d) };
    persistSel(); persistFav(); persistRc();
    V7.render && V7.render();
    toast('本机记录已清空');
  }
  function longPreview() {
    const cv = $('#rc-canvas');
    const img = $('#longbox-img');
    const box = $('#longbox');
    if (!cv || !img || !box) return;
    // 长图：把小票 + 完整曲单 + 页脚拼成一张
    const W = cv.width;
    const ctx0 = cv.getContext('2d');
    const picks = ticketPicked();
    const tmp = document.createElement('canvas');
    tmp.width = W; tmp.height = cv.height;
    tmp.getContext('2d').drawImage(cv, 0, 0);
    const S = cv._S || 2;
    const H0 = cv.height / S;
    const lw = W / S;
    const measure = document.createElement('canvas').getContext('2d');
    measure.font = '400 5.6px "Noto Serif JP","Noto Serif SC","Yu Mincho",serif';
    const lines = [];
    if (picks.length) {
      lines.push({ t: '—  全曲リスト  /  SETLIST  —', c: '#8a8073', sz: 5.2, al: 'center', gap: 9 });
      picks.forEach(s => {
        lines.push({ t: fmt(s.d) + '  ' + s.v, c: '#15120e', sz: 5.6, al: 'left', gap: 6 });
        const arr = (s.s || []).concat(s.e || []);
        arr.forEach((n, i) => lines.push({ t: String(i + 1).padStart(2, '0') + '  ' + n, c: 'rgba(21,18,14,.72)', sz: 5.2, al: 'left', gap: 5.2 }));
        lines.push({ t: '', c: '#000', sz: 3, al: 'left', gap: 3 });
      });
    }
    lines.push({ t: 'UNOFFICIAL FAN RECEIPT ／ 非官方粉丝作品 ・ 数据只存本机', c: '#8a8073', sz: 4.2, al: 'center', gap: 6 });
    lines.push({ t: 'shiyi0616.github.io/yonezu-live-archive', c: '#a39a8c', sz: 3.8, al: 'center', gap: 9 });
    const total = lines.reduce((a, l) => a + l.gap + 2.6, 0) + 16;
    const out = document.createElement('canvas');
    out.width = W; out.height = Math.ceil((H0 + total) * S);
    const c = out.getContext('2d');
    c.fillStyle = '#fbf7ee'; c.fillRect(0, 0, out.width, out.height);
    c.drawImage(tmp, 0, 0);
    // 长图继续带斜向水印，避免裁掉小票顶部水印后丢失标记
    c.save();
    c.globalAlpha = 1;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let yy = 60; yy < out.height; yy += 150) {
      for (let xx = -40; xx < out.width + 170; xx += 220) {
        c.save(); c.translate(xx, yy); c.rotate(-Math.PI / 7);
        c.font = '600 ' + (7.4 * S) + 'px "Cascadia Mono", ui-monospace, monospace';
        c.fillStyle = 'rgba(21,18,14,.045)';
        c.fillText('ライブ・レシート · 非官方粉丝作品', 0, 0);
        c.font = '600 ' + (6.6 * S) + 'px "Cascadia Mono", ui-monospace, monospace';
        c.fillStyle = 'rgba(178,56,44,.05)';
        c.fillText('shiyi0616.github.io/yonezu-live-archive', 0, 10 * S);
        c.restore();
      }
    }
    c.restore();
    c.scale(S, S);
    let y = H0 + 14;
    lines.forEach(l => {
      if (l.t) {
        c.fillStyle = l.c; c.textAlign = l.al || 'left'; c.textBaseline = 'alphabetic';
        c.font = '400 ' + l.sz + 'px "Noto Serif JP","Noto Serif SC","Yu Mincho",serif';
        c.fillText(l.t, l.al === 'center' ? lw / 2 : 15, y);
      }
      y += l.gap;
    });
    img.src = out.toDataURL('image/png');
    box.classList.add('on');
    img.alt = '小票长图预览';
  }

  A.ticket = function () {
    const page = $('#v-ticket');
    if (page) page.classList.add('tkpage-on');
    tkRender();
  };


  V7.P = V7.P || {};
  V7.P.repaint = function () {
    const r = state.route;
    if (r === 'ticket') tkRender();
    if (r === 'more' && state.tabs.more === 'report') {
      const cv = $('#rep-canvas');
      if (cv) { const s = reportSet(); drawReport(cv, s.y, s.picks, s.fallback); }
    }
  };

  Object.assign(V7, { ticketPicked, tkFilter, tkBulkList, tkRows, tkTabs, tkDraw, tkRender, backupExport, backupImport, localClear, longPreview, canvasBlob, downloadBlob, exportSel, fldVal });
})();
