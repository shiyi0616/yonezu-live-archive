/* v7 shared — helpers, overlays, option builders (split from v7-pages.js) */
(function () {
  'use strict';
  const V7 = window.V7;
  const { $, $$, esc, fmt, yr, uniq, art, toast, state, SHOWS, BY_ID, ALBUMS, SONGS, SONG_SHOWS, NEWS, XPOSTS, XACC, XDATA, MVS, ALL_TOURS, REF_TOURS, TOUR_BY_NAME, CITY_COORD, VEN, ADD, stats, GHOST_SHOWS, WORLD_SHOWS, YEARS, GHOST_NAME, WORLD_NAME, LAND } = V7;
  const P = V7.page = V7.page || {};

  /* ───────── shared bits ───────── */
  const coverSrc = (key, size) => size ? 'img/albums/' + key + '-' + size + '.webp' : 'img/albums/' + key + '.jpg';
  const imgFail = ' onerror="this.onerror=null;this.parentNode.classList.add(\'noimg\');this.remove()"';
  const num = n => String(n).padStart(2, '0');

  function setlistHTML(s) {
    const main = (s.s || []).slice(), enc = (s.e || []).slice();
    const li = (arr, cls) => arr.map((n, i) => '<li class="' + cls + '"><i>' + num(i + 1) + '</i><span>' + esc(n) + '</span></li>').join('');
    return '<div class="sethead"><h4>本編</h4><span>' + main.length + ' 曲</span></div>' +
      '<ol class="setlist">' + li(main, '') + '</ol>' +
      (enc.length ? '<div class="sethead"><h4>アンコール</h4><span>' + enc.length + ' 曲</span></div><ol class="setlist">' + li(enc, 'is-enc') + '</ol>' : '');
  }

  function mvFor(name) {
    return (MVS || []).find(m => m.t === name) || (MVS || []).find(m => name.indexOf(m.t) >= 0) || null;
  }

  /* ───────── overlays ───────── */
  function openShow(id) {
    const s = BY_ID.get(id);
    if (!s) return;
    const picked = state.sel.has(s.id);
    const isEst = s.status === '推定';
    V7.openModal(
      '<div class="ov__k">公演 / ' + esc(s.kind === 'ghost' ? '2026 TOUR / GHOST' : '2025 WORLD TOUR / JUNK') + '</div>' +
      '<h2>' + esc(s.v) + '</h2>' +
      '<div class="ov__sub">' + fmt(s.d) + '（' + esc(s.w || '') + '）' + esc(s.time || '') + ' · ' + esc(s.city) + ' · ' + esc(s.country) + '</div>' +
      '<div class="ov__meta"><span>' + esc(s.tour) + '</span><span>曲序 <b>' + esc(s.status) + '</b></span>' +
      '<span><b>' + (s.s || []).length + '</b> 本編 + <b>' + (s.e || []).length + '</b> 返场</span>' +
      '<span><b>' + ((s.s || []).length + (s.e || []).length) + '</b> 曲</span></div>' +
      setlistHTML(s) +
      (isEst ? '<div class="ov__note">这一场的逐曲顺序来自公开报道与现场记录，其中个别轮换位仍属推定；后续若有更准确的记录会更正。</div>' : '') +
      (s.note ? '<div class="ov__note">' + esc(s.note) + '</div>' : '') +
      '<div class="ov__note">出典：OTO SQUARE（makeitmetal.jp）「米津玄師のライブ・セトリ一覧」。逐场记录以 2026 GHOST 与 2025 WORLD TOUR 为准。最后核对：' + esc(s.verified ? '已逐场确认' : '推定 / 参考') + '。</div>' +
      '<div class="ov__acts"><button class="btn btn--fill btn--sm" data-act="pick" data-id="' + s.id + '">' + (picked ? '✓ 已加入小票' : '加入我的小票') + '</button>' +
      '<a class="btn btn--sm btn--ghost" href="#/show/' + encodeURIComponent(s.id) + '" data-act="open-show" data-id="' + esc(s.id) + '">独立详情页</a>' +
      '<button class="btn btn--sm btn--ghost" type="button" data-act="copy-link" data-url="' + esc(location.origin + location.pathname + '#/show/' + encodeURIComponent(s.id)) + '">复制链接</button>' +
      '<a class="btn btn--sm btn--ghost" href="#/live">回到年鑑</a></div>', '公演详情'
    );
  }

  /* V8: a stable deep-linkable show page (#/show/<stable-id>). File-based static pages stay in /live/<date>/. */
  function showDetailHTML(id) {
    const s = BY_ID.get(V7.resolveId ? V7.resolveId(id) : id);
    if (!s) {
      return '<header class="pageh"><div class="wrap pageh__in"><div class="pageh__jp">NOT FOUND</div><h1>这场演出没找到</h1><p class="pageh__p">链接可能已经变了。回到现场年鑑继续翻。</p><div class="pageh__no" aria-hidden="true">参</div></div></header>' +
        '<section class="paper sec"><div class="wrap"><a class="btn btn--shu" href="#/live">回到现场年鑑 →</a></div></section>';
    }
    const idx = SHOWS.findIndex(x => x.id === s.id);
    const newer = idx > 0 ? SHOWS[idx - 1] : null;
    const older = idx >= 0 && idx < SHOWS.length - 1 ? SHOWS[idx + 1] : null;
    const picked = state.sel.has(s.id);
    const songs = (s.s || []).concat(s.e || []);
    return '<header class="pageh"><div class="wrap pageh__in">' +
      '<div class="pageh__jp">LIVE / 現場記録</div>' +
      '<h1>' + fmt(s.d) + ' ' + esc(s.v) + '</h1>' +
      '<p class="pageh__p">' + esc(s.tour || '') + ' · ' + esc(s.city || '') + ' · ' + esc(s.country || '') + ' · 曲序' + esc(s.status || '') + '</p>' +
      '<div class="pageh__no" aria-hidden="true">参</div></div></header>' +
      '<section class="paper sec"><div class="wrap showpage">' +
        '<div class="showpage__meta">' +
          '<span><b>' + fmt(s.d) + '</b>（' + esc(s.w || '') + '）' + esc(s.time || '') + '</span>' +
          '<span>本編 <b>' + (s.s || []).length + '</b> 曲 · 返场 <b>' + (s.e || []).length + '</b> 曲 · 共 <b>' + songs.length + '</b> 曲</span>' +
          '<span>记录状态：<b>' + esc(s.status || '') + '</b></span>' +
        '</div>' +
        (s.note ? '<div class="ov__note">' + esc(s.note) + '</div>' : '') +
        '<div class="showpage__box showpage__personal"><h3>我的观演备注</h3><p class="note">只保存在当前浏览器，不会公开。</p><textarea data-show-note="' + esc(s.id) + '" rows="3" maxlength="1200" placeholder="写下这场演出的个人记忆……">' + esc((V7.state.personalNotes || {})[s.id] || '') + '</textarea><button class="btn btn--sm btn--fill" type="button" data-act="save-show-note" data-id="' + esc(s.id) + '">保存备注</button></div>' +
        '<div class="showpage__grid">'+
          '<div class="showpage__main">' + setlistHTML(s) + '</div>' +
          '<aside class="showpage__side">' +
            '<div class="showpage__box"><h3>操作</h3>' +
              '<button class="btn btn--fill btn--sm" data-act="pick" data-id="' + esc(s.id) + '" type="button">' + (picked ? '✓ 已加入小票' : '加入我的小票') + '</button>' +
              '<button class="btn btn--sm btn--ghost" type="button" data-act="copy-link" data-url="' + esc(location.origin + location.pathname + '#/show/' + encodeURIComponent(s.id)) + '">复制链接</button>' +
              '<button class="btn btn--sm btn--ghost" type="button" data-fav="' + esc(s.id) + '" aria-pressed="' + (state.fav.has(s.id) ? 'true' : 'false') + '">' + (state.fav.has(s.id) ? '★ 已收藏' : '☆ 收藏这场') + '</button>' +
              '<a class="btn btn--sm btn--ghost" href="#/venue/' + encodeURIComponent(s.v) + '" data-act="venue-link">场馆详情</a>' +
              '<a class="btn btn--sm btn--ghost" href="#/tour/' + encodeURIComponent(V7.tourKey ? V7.tourKey((V7.ALL_TOURS || []).find(x => x.name === s.tour) || { name: s.tour }) : s.tour) + '" data-act="tour-link">巡演详情</a>' +
              '<a class="btn btn--sm btn--ghost" href="#/more/compare" data-act="close-and-go">同巡演对比</a>' +
              '<a class="btn btn--sm btn--ghost" href="#/live" data-act="close-and-go">回到现场年鑑</a>' +
            '</div>' +
            '<div class="showpage__box"><h3>相邻场次</h3>' +
              (newer ? '<a class="showpage__adj" href="#/show/' + encodeURIComponent(newer.id) + '"><i>下一场 →</i><b>' + fmt(newer.d) + '</b><span>' + esc(newer.v) + '</span></a>' : '') +
              (older ? '<a class="showpage__adj" href="#/show/' + encodeURIComponent(older.id) + '"><i>← 上一场</i><b>' + fmt(older.d) + '</b><span>' + esc(older.v) + '</span></a>' : '') +
            '</div>' +
            '<div class="showpage__box"><h3>这一场唱的歌</h3><div class="rchips">' + songs.map(n => '<button class="rchip" type="button" data-act="song" data-name="' + esc(n) + '">' + esc(n) + '</button>').join('') + '</div></div>' +
            '<div class="showpage__box"><h3>来源与口径</h3><p class="v8-note">OTO SQUARE（makeitmetal.jp）「米津玄師のライブ・セトリ一覧」；逐场记录以本站收录曲序为准。' + esc(s.tour || '') + ' 属于 ' + (s.verified ? '已确认逐场记录' : '推定 / 参考记录') + '。</p></div>' +
          '</aside>' +
        '</div>' +
      '</div></section>';
  }
  P.show = function () { return showDetailHTML(state.showId); };

  function openAlbum(key) {
    const a = ALBUMS.find(x => x.key === key);
    if (!a) return;
    const songs = (a.songs || []).slice().sort((x, y) => (y.c || 0) - (x.c || 0));
    V7.openModal(
      '<div class="ov__k">作品 / ' + esc(a.year || '') + '</div>' +
      '<div style="display:flex;gap:22px;align-items:flex-start;flex-wrap:wrap">' +
      '<div style="flex:0 0 190px;max-width:190px" class="noimg"><img src="' + coverSrc(a.key, 480) + '" alt="' + esc(a.name) + '" style="width:100%;display:block;box-shadow:0 8px 24px rgba(0,0,0,.25)"' + imgFail + '></div>' +
      '<div style="flex:1 1 280px;min-width:0"><h2 style="padding:0">' + esc(a.name) + '</h2>' +
      '<div class="ov__sub">' + esc(a.jp || '') + ' · ' + esc(a.date || a.year || '') + ' · ' + (a.count || (a.songs || []).length) + ' 曲' + (a.total ? ' · 汇总演唱 ' + a.total + ' 次' : '') + '</div>' +
      '<p style="font-size:12.5px;line-height:2;color:var(--ink2)">' + esc(a.story || '') + '</p></div></div>' +
      ((a.tracks || []).length ? '<div class="reflabel">代表曲</div><div class="rchips">' + a.tracks.map(t => '<span class="rchip">' + esc(t) + '</span>').join('') + '</div>' : '') +
      '<div class="sethead" style="margin-top:22px"><h4>收录曲目</h4><span>' + songs.length + ' 首</span></div>' +
      '<ol class="setlist" style="margin-top:6px">' + songs.map(t => '<li><i>—</i><button type="button" data-act="song" data-name="' + esc(t.n) + '" class="setlist__songlink">' + esc(t.n) + '</button><i style="margin-left:auto;color:var(--ink3)">' + (t.c || 0) + '×</i></li>').join('') + '</ol>' +
      '<div class="ov__acts"><button class="btn btn--sm btn--ghost" type="button" data-pfav="album" data-pid="' + esc(a.key) + '" aria-pressed="' + (V7.state.personalFav.has('album:' + a.key) ? 'true' : 'false') + '">' + (V7.state.personalFav.has('album:' + a.key) ? '★ 已收藏' : '☆ 收藏作品') + '</button><a class="btn btn--sm btn--ghost" href="#/songs" data-act="go-album" data-key="' + a.key + '">在曲库筛选这张专辑</a>' +
      '<a class="btn btn--sm btn--ghost" href="#/live" data-act="close-and-go">看现场记录</a>' +
      '<button class="btn btn--sm btn--ghost" type="button" data-act="copy-link" data-url="' + esc(location.origin + location.pathname + '#/album/' + encodeURIComponent(a.key)) + '">复制详情链接</button></div>', a.name
    );
  }

  function openSong(name) {
    const s = SONGS.find(x => x.name === name);
    if (!s) return;
    const shows = (SONG_SHOWS.get(name) || []).slice().sort((a, b) => a.d < b.d ? 1 : -1);
    const mv = mvFor(name);
    V7.openModal(
      '<div class="ov__k">曲目 / ' + esc(s.albums.join(' · ')) + '</div>' +
      '<h2>' + esc(s.name) + '</h2>' +
      '<div class="ov__acts"><button class="btn btn--sm btn--ghost" type="button" data-pfav="song" data-pid="' + esc(s.name) + '" aria-pressed="' + (V7.state.personalFav.has('song:' + s.name) ? 'true' : 'false') + '">' + (V7.state.personalFav.has('song:' + s.name) ? '★ 已收藏' : '☆ 收藏歌曲') + '</button><button class="btn btn--sm btn--ghost" type="button" data-playlist-add="' + esc(s.name) + '">添加到我的歌单</button></div>' +
      '<div class="ov__meta"><span>收录 <b>' + esc(s.albums.join(' / ')) + '</b></span><span>演唱次数（161 场汇总）<b>' + s.plays + '</b></span>' + (s.last ? '<span>汇总资料最近记录 <b>' + fmt(s.last) + '</b></span>' : '') + (s.liveFirst ? '<span>本站逐场最早记录 <b>' + fmt(s.liveFirst) + '</b></span><span>本站逐场最近记录 <b>' + fmt(s.liveLast) + '</b></span>' : '<span>本站逐场记录 <b>暂无</b></span>') + '</div>' +
      (mv ? '<div class="ov__note" style="border-left-color:var(--ink)">官方 MV：<a href="' + esc(mv.u) + '" target="_blank" rel="noopener" style="color:var(--shu)">' + esc(mv.t) + ' ↗</a>　' + esc(mv.sub || '') + '</div>' : '') +
      (shows.length ? '<div class="sethead" style="margin-top:18px"><h4>收录的逐场曲序里出现</h4><span>' + shows.length + ' 场</span></div><div style="margin-top:8px">' +
        shows.map(sh => '<button class="showrow" style="grid-template-columns:140px 1fr;border-bottom:1px dashed var(--line)" data-act="show" data-id="' + sh.id + '"><span class="showrow__d">' + fmt(sh.d) + '</span><span class="showrow__v">' + esc(sh.v) + '<small>' + esc(sh.city) + '</small></span></button>').join('') + '</div>'
        : '<div class="ov__note">这首歌出现在了专辑统计里，但在本站收录逐曲的 24 场中没有记录。</div>') +
      (function () { const nat = (((window.YZ_NATALIE || {}).articles) || []).filter(a => ((a.title || '') + ' ' + (a.desc || '')).includes(s.name)).slice(0, 5); return nat.length ? '<div class="sethead" style="margin-top:18px"><h4>提及这首歌的ナタリー报道</h4><span>' + nat.length + ' 篇</span></div><div class="rchips">' + nat.map(a => '<a class="rchip" href="' + esc(a.url) + '" target="_blank" rel="noopener">' + esc(a.title) + ' ↗</a>').join('') + '</div>' : ''; })() +
      '<div class="ov__note">演奏次数来自 OTO SQUARE 的公开汇总（161 场口径），具体场次只统计本站收录逐曲的 24 场。</div>' +
      '<div class="ov__acts"><a class="btn btn--sm btn--ghost" href="#/live" data-act="live-song" data-name="' + esc(s.name) + '">在现场年表筛选这首歌</a><a class="btn btn--sm btn--ghost" href="#/songs" data-act="close-and-go">回到曲库</a><a class="btn btn--sm btn--ghost" href="#/ticket" data-act="close-and-go">去做一张小票</a>' +
      '<button class="btn btn--sm btn--ghost" type="button" data-act="copy-link" data-url="' + esc(location.origin + location.pathname + '#/song/' + encodeURIComponent(s.name)) + '">复制详情链接</button></div>', s.name
    );
  }

  function openVenue(name) {
    const info = VEN[name];
    if (!info) return;
    const list = SHOWS.filter(s => s.v === name).sort((a, b) => a.d < b.d ? 1 : -1);
    const city = info[0] || '', country = info[1] || '';
    const shows = list.length ? '<div class="sethead" style="margin-top:18px"><h4>在册场次</h4><span>' + list.length + ' 场</span></div><div style="margin-top:8px">' +
      list.map(sh => '<button class="showrow" style="grid-template-columns:140px 1fr;border-bottom:1px dashed var(--line)" data-act="show" data-id="' + sh.id + '"><span class="showrow__d">' + fmt(sh.d) + '</span><span class="showrow__v">' + esc(sh.tour || '') + '<small>' + esc(sh.status || '') + ' · ' + ((sh.s || []).length + (sh.e || []).length) + ' 曲</small></span></button>').join('') + '</div>' :
      '<div class="ov__note">这个会场暂时没有在册场次记录。</div>';
    V7.openModal(
      '<div class="ov__k">会場 / ' + esc(city) + ' · ' + esc(country) + '</div>' +
      '<h2>' + esc(name) + '</h2>' +
      '<div class="ov__meta"><span>城市 <b>' + esc(city) + '</b></span><span>国家 / 地区 <b>' + esc(country) + '</b></span><span>容量（约） <b>' + (info[4] ? Number(info[4]).toLocaleString('en-US') + ' 人' : '—') + '</b></span><span>在册 <b>' + list.length + '</b> 场</span></div>' +
      '<div class="ov__note"><b>交通：</b>' + esc(info[5] || '—') + '<br>容量为参考值；交通与入场信息请以场馆官网最新公告为准。本站在册场次仅统计已收录逐场曲序的 24 场，不代表该场馆完整演出史。</div>' +
      shows +
      '<div class="ov__acts">' +
        (info[6] ? '<a class="btn btn--sm btn--fill" href="' + esc(info[6]) + '" target="_blank" rel="noopener">场馆官网 ↗</a>' : '') +
        '<button class="btn btn--sm btn--ghost" type="button" data-act="copy-link" data-url="' + esc(location.origin + location.pathname + '#/venue/' + encodeURIComponent(name)) + '">复制详情链接</button>' +
        '<a class="btn btn--sm btn--ghost" href="#/live/venues" data-act="venue-list">回场馆列表</a>' +
      '</div>', name);
  }

  function openCity(city) {
    const list = SHOWS.filter(s => s.city === city).sort((a, b) => a.d < b.d ? 1 : -1);
    if (!list.length) return;
    const info = CITY_COORD[city] || {};
    V7.openModal(
      '<div class="ov__k">城市 / ' + esc(info.cn || '') + '</div><h2>' + esc(city) + '</h2>' +
      '<div class="ov__meta"><span><b>' + list.length + '</b> 场</span><span><b>' + uniq(list.map(s => s.v)).length + '</b> 个会场</span></div>' +
      list.map(sh => '<button class="showrow" data-act="show" data-id="' + sh.id + '"><span class="showrow__d">' + fmt(sh.d) + '（' + esc(sh.w || '') + '）</span><span class="showrow__v">' + esc(sh.v) + '<small>' + esc(sh.tour) + '</small></span><span class="showrow__st">' + esc(sh.status) + '</span><span class="showrow__c">' + ((sh.s || []).length + (sh.e || []).length) + ' 曲</span></button>').join('') +
      '<div class="ov__note">这里的场次仅来自本站已收录的 24 场逐场曲序，不代表这座城市全部演出；其他年份的逐场记录暂缺。</div>', city
    );
  }

  function togglePick(id) {
    if (state.sel.has(id)) state.sel.delete(id); else state.sel.add(id);
    V7.persistSel();
    return state.sel.has(id);
  }


  function catName(cat) {
    return ({ release: '发行', tour: '巡演', media: '媒体', interview: '采访', goods: '周边' })[cat] || (cat || '');
  }

  /* helpers */
  function opt(pairs, cur) {
    return pairs.map(([v, l]) => '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + esc(l) + '</option>').join('');
  }
  function optAll(cur, label, list) {
    return opt([['all', label]].concat(list.map(x => [x, x])), cur);
  }

  Object.assign(V7, { coverSrc, imgFail, num, setlistHTML, mvFor, openShow, showDetailHTML, openAlbum, openSong, openCity, openVenue, togglePick, catName, opt, optAll });
})();
