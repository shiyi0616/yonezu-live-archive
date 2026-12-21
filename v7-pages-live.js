/* v7 live page — 现场（年鑑/地图/场馆） */
(function () {
  'use strict';
  const V7 = window.V7;
  const { $, $$, esc, fmt, yr, uniq, art, toast, state, SHOWS, BY_ID, ALBUMS, SONGS, SONG_SHOWS, NEWS, XPOSTS, XACC, XDATA, MVS, ALL_TOURS, REF_TOURS, TOUR_BY_NAME, CITY_COORD, VEN, ADD, stats, GHOST_SHOWS, WORLD_SHOWS, YEARS, GHOST_NAME, WORLD_NAME, LAND , opt, optAll, coverSrc, imgFail, num, setlistHTML, mvFor, openShow, openAlbum, openSong, openCity, togglePick, catName, xAva, xMiniCard, newsCard, xHomeStrip, newsHome, newsImg , CAT_NAME, newsRow, newsListHTML, xPostCard, xListHTML, mediaHTML, visualHTML, linksHTML, compareHTML, tourKey, tourSets, reportSet, drawReport, reportHTML, extraHTML, aboutHTML, ticketPicked, tkFilter, tkRows, tkTabs, tkDraw, tkRender, backupExport, backupImport, localClear, longPreview, canvasBlob, downloadBlob, exportSel, fldVal, songTable } = V7;
  const P = V7.page = V7.page || {};
  const A = V7.after = V7.after || {};

  /* ───────── live ───────── */
  function liveFiltered() {
    const f = state.live, q = f.q.trim().toLowerCase();
    const fs = SHOWS.filter(s =>
      (f.year === 'all' || yr(s.d) === f.year) &&
      (f.tour === 'all' || s.tour === f.tour) &&
      (f.city === 'all' || s.city === f.city) &&
      (f.status === 'all' || s.status === f.status) &&
      (!f.song || f.song === 'all' || (s.s || []).includes(f.song) || (s.e || []).includes(f.song)) &&
      (!q || [s.d, s.v, s.city, s.country, s.tour].join(' ').toLowerCase().includes(q)));
    const refOn = f.status === 'all' || f.status === '参考';
    const ft = !refOn ? [] : REF_TOURS.filter(t =>
      (f.year === 'all' || t.year === f.year) &&
      (f.tour === 'all' || t.name === f.tour) &&
      (!f.song || f.song === 'all' || (t.main || []).includes(f.song) || (t.encore || []).includes(f.song)) &&
      (!q || [t.name, t.note, t.from, t.to, (t.main || []).join(' '), (t.encore || []).join(' ')].join(' ').toLowerCase().includes(q)));
    return { fs, ft };
  }

  function archiveHTML() {
    const { fs, ft } = liveFiltered();
    const f = state.live;
    const byYear = new Map();
    fs.forEach(s => {
      const y = yr(s.d);
      if (!byYear.has(y)) byYear.set(y, { shows: [], refs: [] });
      byYear.get(y).shows.push(s);
    });
    ft.forEach(t => {
      const y = t.year;
      if (!byYear.has(y)) byYear.set(y, { shows: [], refs: [] });
      byYear.get(y).refs.push(t);
    });
    let ys = Array.from(byYear.keys()).sort().reverse();
    if (f.year !== 'all') ys = ys.filter(y => y === f.year);
    if (!ys.length) return '<div class="empty"><div class="art" aria-hidden="true">' + art('ghost', { w: 84 }) + '</div>没有符合条件的记录。</div>';
    const tl = YZ.timeline || [];
    return ys.map(y => {
      const info = byYear.get(y);
      const notes = tl.filter(t => String(t.y) === y);
      const albs = ALBUMS.filter(a => yr(a.date) === y);
      const toursIn = [];
      uniq(info.shows.map(s => s.tour)).forEach(name => toursIn.push(TOUR_BY_NAME.get(name)));
      const blocks = [];
      toursIn.forEach(t => {
        const list = info.shows.filter(s => s.tour === t.name).sort((a, b) => a.d < b.d ? -1 : 1);
        blocks.push('<div class="tblock"><div class="tblock__h"><h3>' + esc(t.name) + '</h3>' +
          '<span class="tmeta">' + fmt(t.from) + ' – ' + fmt(t.to) + ' · ' + list.length + ' 场 / ' + uniq(list.map(x => x.v)).length + ' 会场' + (t.shows && t.shows.length ? ' · 已收录 ' + list.length + '/' + t.shows.length + ' 场（' + Math.round(list.length / t.shows.length * 100) + '%）' : '') + '</span>' +
          '<span class="badge">逐场曲序</span></div>' +
          list.map(s => '<button class="showrow" data-act="show" data-id="' + s.id + '"><span class="showrow__d">' + fmt(s.d) + '（' + esc(s.w || '') + '）' + esc(s.time || '') + '</span>' +
            '<span class="showrow__v">' + esc(s.v) + '<small>' + esc(s.city) + '</small></span>' +
            '<span class="showrow__st">' + esc(s.status) + '</span><span class="showrow__c">' + ((s.s || []).length + (s.e || []).length) + ' 曲</span></button>').join('') + '</div>');
      });
      info.refs.forEach(t => {
        blocks.push('<div class="tblock"><div class="tblock__h"><h3>' + esc(t.name) + '</h3>' +
          '<span class="tmeta">' + fmt(t.from) + ' – ' + fmt(t.to) + ' · ' + t.shows + ' 场 / ' + t.venues + ' 会场</span>' +
          '<span class="badge badge--mut">基本セットリスト（参考）</span></div>' +
          (t.main && t.main.length ? '<div class="refbox"><div class="reflabel">本編 · 参考 ' + t.main.length + ' 曲</div><div class="rchips">' + t.main.map(n => '<span class="rchip">' + esc(n) + '</span>').join('') + '</div>' : '') +
          (t.encore && t.encore.length ? '<div class="reflabel">アンコール · 参考 ' + t.encore.length + ' 曲</div><div class="rchips">' + t.encore.map(n => '<span class="rchip rchip--enc">' + esc(n) + '</span>').join('') + '</div>' : '') +
          (t.note ? '<p class="note" style="margin-top:10px">' + esc(t.note) + '</p>' : '') +
          (!(t.main || []).length ? '<p class="note" style="margin-top:8px">開催前 / 曲序尚未公开。</p>' : '') + '</div>' +
          '</div>');
      });
      return '<div class="yblock"><div class="ynum"><b>' + y + '</b><span>YEAR</span></div><div>' +
        (notes.map(t => '<p class="ynote"><b>' + esc(t.t) + '</b> — ' + esc(t.b) + '</p>').join('')) +
        (albs.length ? '<div class="rchips" style="margin-top:10px">' + albs.map(a => '<button class="rchip" data-act="album" data-key="' + a.key + '">' + esc(a.name) + '</button>').join('') + '</div>' : '') +
        '<div style="margin-top:14px">' + blocks.join('') + '</div>' +
        '</div></div>';
    }).join('');
  }

  function coordOf(city) {
    return CITY_COORD[city] || null;
  }
  const projWorld = (lon, lat) => [(lon + 180) / 360 * 1000, (90 - lat) / 180 * 500];

  function mapSVG() {
    const worldCities = ['上海', '台北', 'ソウル', 'ロンドン', 'パリ', 'ニューヨーク', 'ロサンゼルス'];
    const count = {};
    SHOWS.forEach(s => { count[s.city] = (count[s.city] || 0) + 1; });
    let route = '';
    {
      const seen = [];
      WORLD_SHOWS.slice().sort((a, b) => a.d < b.d ? -1 : 1).forEach(s => { if (seen.indexOf(s.city) < 0) seen.push(s.city); });
      route = seen.map(c => { const c0 = coordOf(c); if (!c0) return ''; const p = projWorld(c0.lon, c0.lat); return (route ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('');
    }
    const grid = [0, 90, 180, 270, 360].map(x => '<line class="grid" x1="' + x + '" y1="0" x2="' + x + '" y2="500"/>').join('') +
      [0, 125, 250, 375, 500].map(y => '<line class="grid" x1="0" y1="' + y + '" x2="1000" y2="' + y + '"/>').join('');
    const marks = worldCities.map(c => {
      const c0 = coordOf(c); if (!c0) return '';
      const p = projWorld(c0.lon, c0.lat);
      const n = count[c] || 0;
      const anchor = c === 'ロサンゼルス' ? 'end' : 'start';
      const dx = c === 'ロサンゼルス' ? -12 : 12;
      return '<g class="hit" tabindex="0" role="button" aria-label="' + esc(c + ' ' + n + ' 场') + '" data-act="city" data-city="' + esc(c) + '">' +
        '<circle class="cd" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="6"/>' +
        '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="13" fill="transparent"/>' +
        '<text class="cl" x="' + (p[0] + dx).toFixed(1) + '" y="' + (p[1] - 8).toFixed(1) + '" text-anchor="' + anchor + '">' + esc(c) + '</text>' +
        '<text class="cc" x="' + (p[0] + dx).toFixed(1) + '" y="' + (p[1] + 8).toFixed(1) + '" text-anchor="' + anchor + '">' + n + ' 场</text></g>';
    }).join('');
    return '<svg viewBox="0 0 1000 500" role="img" aria-label="世界巡演地图">' +
      grid +
      '<path class="land" d="' + LAND + '" fill-rule="evenodd"/>' +
      (route ? '<path class="route" d="' + route + '"/>' : '') +
      marks + '</svg>';
  }

  function regionSVG(cities, lon0, lon1, lat0, lat1, label) {
    const W = 360, H = 320;
    const proj = (lon, lat) => [(lon - lon0) / (lon1 - lon0) * W, (lat1 - lat) / (lat1 - lat0) * H];
    const grid = [1, 2, 3].map(i => '<line class="grid" x1="' + (W * i / 4) + '" y1="0" x2="' + (W * i / 4) + '" y2="' + H + '"/><line class="grid" x1="0" y1="' + (H * i / 4) + '" x2="' + W + '" y2="' + (H * i / 4) + '"/>').join('');
    const count = {};
    SHOWS.forEach(s => { count[s.city] = (count[s.city] || 0) + 1; });
    const marks = cities.map(c => {
      const c0 = coordOf(c); if (!c0) return '';
      const p = proj(c0.lon, c0.lat);
      const n = count[c] || 0;
      return '<g class="hit" tabindex="0" role="button" aria-label="' + esc(c + ' ' + n + ' 场') + '" data-act="city" data-city="' + esc(c) + '">' +
        '<circle class="cd cd--jp" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4"/>' +
        '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="11" fill="transparent"/>' +
        '<text class="cl" x="' + (p[0] + 9).toFixed(1) + '" y="' + (p[1] + 5).toFixed(1) + '" font-size="12" text-anchor="start">' + esc(c) + '</text>' +
        '<text class="cc" x="' + (p[0] + 9).toFixed(1) + '" y="' + (p[1] + 19).toFixed(1) + '" text-anchor="start">' + n + ' 场</text></g>';
    }).join('');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label) + '">' + grid + marks + '</svg>';
  }

  const JP_CITIES = ['愛知県', '宮城県', '福岡県', '大阪府', '神奈川県', '長野県'];
  const EA_CITIES = ['ソウル', '上海', '台北'];

  function venuesHTML() {
    const list = uniq(SHOWS.map(s => s.v));
    return '<div class="vgrid">' + list.map(v => {
      const info = VEN[v] || ['', '', 0, 0, 0, '', ''];
      const sh = SHOWS.filter(s => s.v === v).sort((a, b) => a.d < b.d ? 1 : -1);
      return '<div class="vcard"><div class="vcard__h"><h3>' + esc(v) + '</h3><span>' + esc(info[0]) + ' · ' + esc(info[1]) + '</span></div>' +
        '<dl><dt>容量</dt><dd>约 ' + (info[4] ? Number(info[4]).toLocaleString('en-US') : '—') + ' 人</dd>' +
        '<dt>在册场次</dt><dd>' + sh.length + ' 场</dd>' +
        '<dt>怎么去</dt><dd>' + esc(info[5] || '—') + '</dd></dl>' +
        '<div class="vcard__sh">' + sh.map(s => '<button data-act="show" data-id="' + s.id + '"><i>' + fmt(s.d) + '</i>' + esc(s.tour) + '</button>').join('') + '</div>' +
        (info[6] ? '<a class="vcard__a" href="' + esc(info[6]) + '" target="_blank" rel="noopener">场馆官网 ↗</a>' : '') +
        '</div>';
    }).join('') + '</div>';
  }

  P.live = function () {
    const f = state.live, tab = state.tabs.live;
    let body;
    if (tab === 'map') {
      body = '<section class="paper sec" style="padding-top:22px"><div class="wrap">' +
        '<div class="mapplate">' + mapSVG() +
          '<div class="maplegend"><span><i></i>世界巡演</span><span><i class="jp"></i>日本国内</span><span>点城市看那一站的场次</span><span style="margin-left:auto">等距圆柱投影</span></div>' +
        '</div>' +
        '<div class="mapinsets">' +
          '<div class="inset"><div class="inset__t"><span>東アジア三城 / EAST ASIA</span><span>20°–42°N · 116°–130°E</span></div>' + regionSVG(EA_CITIES, 116, 130, 20, 42, '东亚三城') + '</div>' +
          '<div class="inset"><div class="inset__t"><span>日本国内 / JAPAN</span><span>30°–45°N · 130°–142°E</span></div>' + regionSVG(JP_CITIES, 130, 142, 30, 45, '日本国内') + '</div>' +
        '</div>' +
        '<p class="note" style="margin-top:16px">地图为等距圆柱投影，仅示意位置，不是精确地理图。站位按场馆所在城市；2025 WORLD TOUR 的日本以外站位为世界巡演，2026 GHOST 为日本国内。</p>' +
        '</div></section>';
    } else if (tab === 'venues') {
      body = '<section class="paper sec" style="padding-top:22px"><div class="wrap">' + venuesHTML() +
        '<p class="note" style="margin-top:16px">容量为公开资料整理的参考值（标注「约」），交通信息以场馆官网为准；在册场次只统计本站收录的 24 场。</p></div></section>';
    } else {
      const recN = SHOWS.filter(s => s.status === '已确认' || s.status === '推定').length;
      const covPct = SHOWS.length ? Math.round(recN / SHOWS.length * 100) : 0;
      body = '<section class="paper sec" style="padding-top:20px"><div class="wrap">' +
        '<div class="coverage"><b>逐场曲序覆盖 ' + recN + ' / ' + SHOWS.length + ' 场（' + covPct + '%）</b><span>2026 GHOST 14 场 + 2025 WORLD TOUR 10 场</span></div>' +
        '<div class="flt" id="live-flt">' +
          '<label class="fld"><span>年份</span><select data-flt="year">' + optAll(f.year, '全部年份', YEARS) + '</select></label>' +
          '<label class="fld"><span>巡演</span><select data-flt="tour">' + optAll(f.tour, '全部巡演', ALL_TOURS.map(t => t.name)) + '</select></label>' +
          '<label class="fld"><span>城市</span><select data-flt="city">' + optAll(f.city, '全部城市', uniq(SHOWS.map(s => s.city))) + '</select></label>' +
          '<label class="fld"><span>曲序</span><select data-flt="status">' + opt([['all', '全部'], ['已确认', '已确认'], ['推定', '推定'], ['参考', '基本セット（参考）']], f.status) + '</select></label>' +
          '<label class="fld"><span>曲目</span><select data-flt="song">' + opt([['all', '全部曲目']].concat(SONGS.map(n => [n.name, n.name])), f.song || 'all') + '</select></label>' +
          '<label class="fld fld--grow"><span>搜索</span><input type="search" data-flt="q" value="' + esc(f.q) + '" placeholder="场馆 / 城市 / 巡演 / 日期"></label>' +
        '</div>' +
        '<div id="live-list">' + archiveHTML() + '</div>' +
        '<p class="note" style="margin-top:20px">有逐场曲序的只有 2026 GHOST 与 2025 WORLD TOUR 共 24 场；更早的巡演收的是「基本セットリスト」，标为参考。逐场来源：OTO SQUARE（makeitmetal.jp）。</p>' +
        '</div></section>';
    }
    return '<header class="pageh"><div class="wrap pageh__in">' +
      '<div class="pageh__jp">LIVE ARCHIVE / 現場</div><h1>現場</h1>' +
      '<p class="pageh__p">按年份翻开的演出记录。2026 GHOST 与 2025 WORLD TOUR 是逐场曲序；更早的巡演收「基本セットリスト」，标为参考。地图上的城市，点开就是那一站。</p>' +
      '<div class="pageh__no" aria-hidden="true">参</div><div class="pageh__art" aria-hidden="true">' + art('pole', { w: 110 }) + '</div>' +
      '</div></header>' +
      '<section class="paper" style="padding-top:8px"><div class="wrap"><div class="tabs" role="tablist">' +
        [['archive', '年鑑'], ['map', '地図'], ['venues', '会場']].map(([k, l]) => '<button role="tab" aria-selected="' + (tab === k) + '" data-act="tab" data-group="live" data-key="' + k + '">' + l + '</button>').join('') +
      '</div></div></section>' + body;
  };


  Object.assign(V7, { liveFiltered, archiveHTML, regionSVG, mapSVG, venuesHTML, JP_CITIES, EA_CITIES });
})();
