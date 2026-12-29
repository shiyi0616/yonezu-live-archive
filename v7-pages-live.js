/* v7 live page — 现场（年鑑/地图/场馆） */
(function () {
  'use strict';
  const V7 = window.V7;
  const { $, $$, esc, fmt, yr, uniq, art, toast, state, SHOWS, BY_ID, ALBUMS, SONGS, SONG_SHOWS, NEWS, XPOSTS, XACC, XDATA, MVS, ALL_TOURS, REF_TOURS, TOUR_BY_NAME, CITY_COORD, VEN, ADD, stats, GHOST_SHOWS, WORLD_SHOWS, YEARS, GHOST_NAME, WORLD_NAME, LAND , opt, optAll, coverSrc, imgFail, num, setlistHTML, mvFor, openShow, openAlbum, openSong, openCity, togglePick, catName, xAva, xMiniCard, newsCard, xHomeStrip, newsHome, newsImg , CAT_NAME, newsRow, newsListHTML, xPostCard, xListHTML, mediaHTML, visualHTML, linksHTML, compareHTML, tourSets, reportSet, drawReport, reportHTML, extraHTML, aboutHTML, ticketPicked, tkFilter, tkRows, tkTabs, tkDraw, tkRender, backupExport, backupImport, localClear, longPreview, canvasBlob, downloadBlob, exportSel, fldVal, songTable } = V7;
  const P = V7.page = V7.page || {};
  const tourKey = t => (t.id === 'ghost' || t.id === 'world') ? t.id : 't:' + t.name;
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
    const refOn = (f.status === 'all' || f.status === '参考') && f.city === 'all';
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
        blocks.push('<div class="tblock"><div class="tblock__h"><h3><a href="#/tour/' + encodeURIComponent(tourKey(t)) + '">' + esc(t.name) + '</a></h3>' +
          '<span class="tmeta">' + fmt(t.from) + ' – ' + fmt(t.to) + ' · ' + list.length + ' 场 / ' + uniq(list.map(x => x.v)).length + ' 会场' + (t.shows && t.shows.length ? ' · 已收录 ' + list.length + '/' + t.shows.length + ' 场（' + Math.round(list.length / t.shows.length * 100) + '%）' : '') + '</span>' +
          '<span class="badge">逐场曲序</span></div>' +
          list.map(s => '<button class="showrow" data-act="show" data-id="' + s.id + '"><span class="showrow__d">' + fmt(s.d) + '（' + esc(s.w || '') + '）' + esc(s.time || '') + '</span>' +
            '<span class="showrow__v">' + esc(s.v) + '<small>' + esc(s.city) + '</small></span>' +
            '<span class="showrow__st">' + esc(s.status) + '</span><span class="showrow__c">' + ((s.s || []).length + (s.e || []).length) + ' 曲</span></button>').join('') + '</div>');
      });
      info.refs.forEach(t => {
        const rMain = t.main || [], rEnc = t.encore || [];
        const refBox = (rMain.length || rEnc.length) ? '<div class="refbox">' +
          (rMain.length ? '<div class="reflabel">本編 · 参考 ' + rMain.length + ' 曲</div><div class="rchips">' + rMain.map(n => '<span class="rchip">' + esc(n) + '</span>').join('') + '</div>' : '') +
          (rEnc.length ? '<div class="reflabel">アンコール · 参考 ' + rEnc.length + ' 曲</div><div class="rchips">' + rEnc.map(n => '<span class="rchip rchip--enc">' + esc(n) + '</span>').join('') + '</div>' : '') +
          '</div>' : '';
        const scheduleHTML = Array.isArray(t.schedule) && t.schedule.length ? '<div class="refbox"><div class="reflabel">官方公布日程 · ' + t.schedule.length + ' 场</div><div class="world-schedule">' +
          t.schedule.map(item => {
            const setlistHTML = Array.isArray(item.setlist) ? '<details class="world-setlist"><summary>' + esc(item.setlistStatus || '媒体报道曲序') + ' · 查看曲序（' + (item.setlist.length + (item.encore || []).length) + ' 曲）</summary><ol>' + item.setlist.map(song => '<li>' + esc(song) + '</li>').join('') + '</ol>' +
              ((item.encore || []).length ? '<b>ENCORE</b><ol>' + item.encore.map(song => '<li>' + esc(song) + '</li>').join('') + '</ol>' : '') + '</details>' : '';
            const changeHTML = item.reportedChange ? '<p class="world-setlist__note">' + esc(item.reportedChange) + '</p>' : '';
            return '<div class="world-schedule__row"><b>' + fmt(item.date) + '（' + esc(item.weekday) + '）</b><span>' + esc(item.city) + ' · ' + esc(item.venue) + '</span><small>' + esc(item.status) + '</small>' +
              (item.venueUrl ? '<a href="' + esc(item.venueUrl) + '" target="_blank" rel="noopener">场馆官网 ↗</a>' : '') +
              (item.ticketUrl ? '<a href="' + esc(item.ticketUrl) + '" target="_blank" rel="noopener">' + (item.status === '已举行' ? '主办方页面 ↗' : '票务入口 ↗') + '</a>' : '') +
              (item.reportUrl ? '<a href="' + esc(item.reportUrl) + '" target="_blank" rel="noopener">演出报道 ↗</a>' : '') +
              (setlistHTML || changeHTML ? '<div class="world-schedule__detail">' + setlistHTML + changeHTML + '</div>' : '') + '</div>';
          }).join('') +
          '</div><p class="note">日程以官方巡演页面为准。台北曲序来自注明主办方供图的媒体报道，并非唱片公司官方 setlist；12/27 仅录入报道明确指出的曲目变更，不推测未逐项刊出的曲序。</p></div>' : '';
        blocks.push('<div class="tblock"><div class="tblock__h"><h3><a href="#/tour/' + encodeURIComponent(tourKey(t)) + '">' + esc(t.name) + '</a></h3>' +
          '<span class="tmeta">' + fmt(t.from) + ' – ' + fmt(t.to) + ' · ' + t.shows + ' 场 / ' + t.venues + ' 会场</span>' +
          '<span class="badge badge--mut">' + (scheduleHTML ? '官方日程' : '参考歌单') + '</span></div>' + refBox + scheduleHTML +
          (t.note ? '<p class="note" style="margin-top:10px">' + esc(t.note) + '</p>' : '') +
          (!rMain.length && !scheduleHTML ? '<p class="note" style="margin-top:8px">開催前 / 曲序尚未公开。</p>' : '') + '</div>');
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
    const worldCities = ['上海', '台北', 'ソウル', 'シンガポール', 'オークランド', 'ロサンゼルス', 'メキシコシティ', 'ニューアーク', 'トロント', 'ロンドン', 'パリ', 'アムステルダム'];
    const count = {};
    SHOWS.forEach(s => { count[s.city] = (count[s.city] || 0) + 1; });
    const worldGhost = ALL_TOURS.find(t => t.id === '2026-2027-world-ghost');
    const worldSchedule = worldGhost && Array.isArray(worldGhost.schedule) ? worldGhost.schedule : [];
    worldSchedule.forEach(s => { count[s.city] = (count[s.city] || 0) + 1; });
    let route = '', ghostRoute = '';
    {
      const seen = [];
      WORLD_SHOWS.slice().sort((a, b) => a.d < b.d ? -1 : 1).forEach(s => { if (seen.indexOf(s.city) < 0) seen.push(s.city); });
      route = seen.map(c => { const c0 = coordOf(c); if (!c0) return ''; const p = projWorld(c0.lon, c0.lat); return (route ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('');
      const seenGhost = [];
      worldSchedule.forEach(s => { if (seenGhost.indexOf(s.city) < 0) seenGhost.push(s.city); });
      ghostRoute = seenGhost.map(c => { const c0 = coordOf(c); if (!c0) return ''; const p = projWorld(c0.lon, c0.lat); return (ghostRoute ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('');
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
      (ghostRoute ? '<path class="route route--ghost" d="' + ghostRoute + '"/>' : '') +
      marks + '</svg>';
  }

  function regionSVG(cities, lon0, lon1, lat0, lat1, label) {
    const W = 360, H = 320;
    const proj = (lon, lat) => [(lon - lon0) / (lon1 - lon0) * W, (lat1 - lat) / (lat1 - lat0) * H];
    const grid = [1, 2, 3].map(i => '<line class="grid" x1="' + (W * i / 4) + '" y1="0" x2="' + (W * i / 4) + '" y2="' + H + '"/><line class="grid" x1="0" y1="' + (H * i / 4) + '" x2="' + W + '" y2="' + (H * i / 4) + '"/>').join('');
    const count = {};
    SHOWS.forEach(s => { count[s.city] = (count[s.city] || 0) + 1; });
    ALL_TOURS.forEach(t => (Array.isArray(t.schedule) ? t.schedule : []).forEach(s => { count[s.city] = (count[s.city] || 0) + 1; }));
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
    const scheduled = ALL_TOURS.flatMap(t => (Array.isArray(t.schedule) ? t.schedule.map(item => Object.assign({ tourName: t.name }, item)) : []));
    const list = uniq(SHOWS.map(s => s.v).concat(scheduled.map(s => s.venue)));
    return '<div class="vgrid">' + list.map(v => {
      const info = VEN[v] || ['', '', 0, 0, 0, '', ''];
      const sh = SHOWS.filter(s => s.v === v).sort((a, b) => a.d < b.d ? 1 : -1);
      const future = scheduled.filter(s => s.venue === v);
      return '<div class="vcard"><div class="vcard__h"><h3>' + esc(v) + '</h3><span>' + esc(info[0]) + ' · ' + esc(info[1]) + '</span></div>' +
        '<dl><dt>容量</dt><dd>约 ' + (info[4] ? Number(info[4]).toLocaleString('en-US') : '—') + ' 人</dd>' +
        '<dt>在册场次</dt><dd>' + (sh.length + future.length) + ' 场（逐场档案 ' + sh.length + ' / 官方日程 ' + future.length + '）</dd>' +
        '<dt>怎么去</dt><dd>' + esc(info[5] || '—') + '</dd></dl>' +
        '<div class="vcard__sh">' + sh.map(s => '<button data-act="show" data-id="' + s.id + '"><i>' + fmt(s.d) + '</i>' + esc(s.tour) + '</button>').join('') +
        future.map(s => '<div class="vcard__scheduled"><i>' + fmt(s.date) + '</i>' + esc(s.tourName) + ' · ' + esc(s.status) + '</div>').join('') + '</div>' +
        '<div class="vcard__links">' +
        '<a class="vcard__a" href="#/venue/' + encodeURIComponent(v) + '">场馆详情 →</a>' +
        (info[6] ? '<a class="vcard__a" href="' + esc(info[6]) + '" target="_blank" rel="noopener">场馆官网 ↗</a>' : '') +
        '</div></div>';
    }).join('') + '</div>';
  }

  function tourCardsHTML() {
    return '<div class="tourgrid">' + ALL_TOURS.map(t => {
      const arr = Array.isArray(t.shows) ? t.shows : [];
      const total = arr.length ? arr.length : (typeof t.shows === 'number' ? t.shows : 0);
      const vn = arr.length ? uniq(arr.map(x => x.v)).length : (t.venues || 0);
      const rec = arr.length;
      const pct = total ? Math.round(rec / total * 100) : 0;
      return '<a class="tourcard" href="#/tour/' + encodeURIComponent(tourKey(t)) + '">' +
        '<div class="tourcard__y">' + esc(t.year || '') + '</div>' +
        '<h3>' + esc(t.name) + '</h3>' +
        '<div class="tourcard__m">' + fmt(t.from) + ' – ' + fmt(t.to) + ' · ' + total + ' 场 · ' + vn + ' 会场</div>' +
        (rec ? '<div class="tourcard__bar"><i style="width:' + pct + '%"></i></div><div class="tourcard__b">逐场曲序已收录 ' + rec + ' / ' + total + ' 场 · ' + pct + '% →</div>' :
          '<div class="tourcard__b">参考歌单→</div>') +
        '</a>';
    }).join('') + '</div>';
  }

  function tourDetailHTML(key) {
    const t = ALL_TOURS.find(x => tourKey(x) === key || x.id === key || x.name === key || tourKey(x) === 't:' + key);
    if (!t) return '<header class="pageh"><div class="wrap pageh__in"><div class="pageh__jp">TOUR / 巡演</div><h1>没有找到这一轮巡演</h1><p class="pageh__p">可能是链接写错了。回到现场年鑑再选一次。</p></div></header><section class="paper sec"><div class="wrap"><a class="btn btn--ghost" href="#/live">回到现场年鑑</a></div></section>';
    const arr = Array.isArray(t.shows) ? t.shows.slice().sort((a, b) => a.d < b.d ? -1 : 1) : [];
    const schedule = Array.isArray(t.schedule) ? t.schedule : [];
    const total = arr.length ? arr.length : (typeof t.shows === 'number' ? t.shows : 0);
    const vn = arr.length ? uniq(arr.map(x => x.v)).length : (t.venues || 0);
    const cn = arr.length ? uniq(arr.map(x => x.city)).length : uniq(schedule.map(x => x.city)).length;
    const rec = arr.length;
    const pct = total ? Math.round(rec / total * 100) : 0;
    let body = '<div class="tourpage__meta"><span>年份 <b>' + esc(t.year || '') + '</b></span><span>期间 <b>' + fmt(t.from) + ' – ' + fmt(t.to) + '</b></span>' +
      '<span>公开场次 <b>' + total + ' 场</b></span><span>会场 <b>' + vn + ' 个</b></span>' +
      (rec ? '<span>城市 <b>' + cn + ' 座</b></span><span>逐场曲序 <b>' + rec + ' / ' + total + ' 场（' + pct + '%）</b></span>' : '') + '</div>' +
      (t.note ? '<div class="ov__note">' + esc(t.note) + '</div>' : '');
    if (schedule.length) {
      body += '<div class="sethead"><h4>官方公布日程</h4><span>' + schedule.length + ' 场 · ' + cn + ' 城</span></div><div class="world-schedule">' +
        schedule.map(item => {
          const setlistHTML = Array.isArray(item.setlist) ? '<details class="world-setlist"><summary>' + esc(item.setlistStatus || '媒体报道曲序') + ' · 查看曲序（' + (item.setlist.length + (item.encore || []).length) + ' 曲）</summary><ol>' + item.setlist.map(song => '<li>' + esc(song) + '</li>').join('') + '</ol>' +
            ((item.encore || []).length ? '<b>ENCORE</b><ol>' + item.encore.map(song => '<li>' + esc(song) + '</li>').join('') + '</ol>' : '') + '</details>' : '';
          return '<div class="world-schedule__row"><b>' + fmt(item.date) + '（' + esc(item.weekday) + '）</b><span>' + esc(item.city) + ' · ' + esc(item.venue) + '</span><small>' + esc(item.status) + '</small>' +
            (item.venueUrl ? '<a href="' + esc(item.venueUrl) + '" target="_blank" rel="noopener">场馆官网 ↗</a>' : '') +
            (item.ticketUrl ? '<a href="' + esc(item.ticketUrl) + '" target="_blank" rel="noopener">' + (item.status === '已举行' ? '主办方页面 ↗' : '票务入口 ↗') + '</a>' : '') +
            (item.reportUrl ? '<a href="' + esc(item.reportUrl) + '" target="_blank" rel="noopener">演出报道 ↗</a>' : '') +
            (setlistHTML || item.reportedChange ? '<div class="world-schedule__detail">' + setlistHTML + (item.reportedChange ? '<p class="world-setlist__note">' + esc(item.reportedChange) + '</p>' : '') + '</div>' : '') + '</div>';
        }).join('') +
        '</div><p class="note">台北曲序来自注明主办方供图的媒体报道，并非唱片公司官方 setlist；12/27 仅录入报道明确指出的曲目变更。</p>';
    }
    if (rec) {
      body += '<div class="sethead"><h4>收录场次</h4><span>' + rec + ' 场</span></div><div class="tourpage__shows">' +
        arr.map(s => '<button class="showrow" type="button" data-act="show" data-id="' + esc(s.id) + '"><span class="showrow__d">' + fmt(s.d) + '（' + esc(s.w || '') + '）</span>' +
          '<span class="showrow__v">' + esc(s.v) + '<small>' + esc(s.city) + ' · ' + esc(s.tour || t.name) + '</small></span>' +
          '<span class="showrow__st">' + esc(s.status || '') + '</span><span class="showrow__c">' + ((s.s || []).length + (s.e || []).length) + ' 曲</span></button>').join('') + '</div>';
    } else {
      const main = t.main || [], encore = t.encore || [];
      body += '<div class="sethead"><h4>参考歌单</h4><span>' + (main.length + encore.length) + ' 曲</span></div>' +
        '<div class="ov__note">这一轮没有逐场曲序，以下是巡演收录的参考歌单，只作参考，不算成逐场记录。</div>' +
        (main.length ? '<div class="reflabel">本編 · 参考 ' + main.length + ' 曲</div><div class="rchips">' + main.map(n => '<button class="rchip" type="button" data-act="song" data-name="' + esc(n) + '">' + esc(n) + '</button>').join('') + '</div>' : '') +
        (encore.length ? '<div class="reflabel">アンコール · 参考 ' + encore.length + ' 曲</div><div class="rchips">' + encore.map(n => '<button class="rchip" type="button" data-act="song" data-name="' + esc(n) + '">' + esc(n) + '</button>').join('') + '</div>' : '') +
        (!main.length && !encore.length && !schedule.length ? '<p class="note">曲序尚未公开。</p>' : '');
    }
    body += '<div class="ov__acts" style="margin-top:22px"><a class="btn btn--sm btn--ghost" href="#/live">现场年鑑</a><a class="btn btn--sm btn--ghost" href="#/more/compare">巡演对比</a></div>';
    return '<header class="pageh"><div class="wrap pageh__in">' +
      '<div class="pageh__jp">TOUR / 巡演</div><h1>' + esc(t.name) + '</h1>' +
      '<p class="pageh__p">' + fmt(t.from) + ' – ' + fmt(t.to) + ' · ' + total + ' 场公开记录' + (rec ? ' · 逐场曲序 ' + rec + ' 场' : (schedule.length ? ' · 官方日程' : ' · 参考歌单')) + '</p>' +
      '<div class="pageh__no" aria-hidden="true">巡</div></div></header>' +
      '<section class="paper sec"><div class="wrap tourpage">' + body + '</div></section>';
  }

  P.tour = function () { return tourDetailHTML(state.tourKey); };

  P.live = function () {
    const f = state.live, tab = state.tabs.live;
    let body;
    if (tab === 'map') {
      body = '<section class="paper sec" style="padding-top:22px"><div class="wrap">' +
        '<div class="mapplate">' + mapSVG() +
          '<div class="maplegend"><span><i></i>2025 JUNK 世界巡演</span><span><i class="jp"></i>日本国内</span><span><i class="ghost"></i>2026–2027 GHOST 世界巡演</span><span>点城市查看站点</span><span style="margin-left:auto">等距圆柱投影</span></div>' +
        '</div>' +
        '<div class="mapinsets">' +
          '<div class="inset"><div class="inset__t"><span>東アジア三城 / EAST ASIA</span><span>20°–42°N · 116°–130°E</span></div>' + regionSVG(EA_CITIES, 116, 130, 20, 42, '东亚三城') + '</div>' +
          '<div class="inset"><div class="inset__t"><span>日本国内 / JAPAN</span><span>30°–45°N · 130°–142°E</span></div>' + regionSVG(JP_CITIES, 130, 142, 30, 45, '日本国内') + '</div>' +
        '</div>' +
        '<p class="note" style="margin-top:16px">地图为等距圆柱投影，仅示意城市位置。实线为 2025 WORLD TOUR / JUNK，虚线为 2026–2027 WORLD TOUR / GHOST；城市旁场次数包含已录演出与官方公布日程，不能直接理解为已完成场次。</p>' +
        '</div></section>';
    } else if (tab === 'tours') {
      body = '<section class="paper sec" style="padding-top:20px"><div class="wrap">' +
        '<div class="sec__head"><div><div class="sec__jp">TOURS · 巡演展览</div><h2>按巡演查看演出</h2><p class="sec__p">' + ALL_TOURS.length + ' 轮巡演 / 活动。2026 GHOST 与 2025 WORLD TOUR 有逐场曲序；更早的巡演目前以参考歌单为主。</p></div>' +
        '<a class="btn btn--sm btn--ghost" href="#/more/compare">巡演对比 →</a></div>' +
        tourCardsHTML() +
        '<p class="note" style="margin-top:16px">点一轮巡演查看期间、场次、会场与曲序覆盖；有逐场记录的巡演可以逐场打开歌单。</p></div></section>';
    } else if (tab === 'venues') {
      body = '<section class="paper sec" style="padding-top:22px"><div class="wrap">' + venuesHTML() +
        '<p class="note" style="margin-top:16px">容量为公开资料整理的参考值（标注「约」）；新世界巡演场馆未核实的容量与交通信息留空或以官网为准。卡片分别列出已录逐场档案与官方公布日程。</p></div></section>';
    } else {
      const recN = SHOWS.filter(s => s.status === '已确认' || s.status === '推定').length;
      const covPct = SHOWS.length ? Math.round(recN / SHOWS.length * 100) : 0;
      body = '<section class="paper sec" style="padding-top:20px"><div class="wrap">' +
        '<div class="coverage"><b>逐场曲序覆盖 ' + recN + ' / ' + SHOWS.length + ' 场（' + covPct + '%）</b><span>已收录曲序：2026 日本 GHOST 14 场 + 2025 WORLD TOUR 10 场；2026–2027 WORLD TOUR 官方日程另列 15 场</span></div>' +
        '<div class="flt" id="live-flt">' +
          '<label class="fld"><span>年份</span><select data-flt="year">' + optAll(f.year, '全部年份', YEARS) + '</select></label>' +
          '<label class="fld"><span>巡演</span><select data-flt="tour">' + optAll(f.tour, '全部巡演', ALL_TOURS.map(t => t.name)) + '</select></label>' +
          '<label class="fld"><span>城市</span><select data-flt="city">' + optAll(f.city, '全部城市', uniq(SHOWS.map(s => s.city))) + '</select></label>' +
          '<label class="fld"><span>曲序</span><select data-flt="status">' + opt([['all', '全部'], ['已确认', '已确认'], ['推定', '推定'], ['参考', '参考歌单']], f.status) + '</select></label>' +
          '<label class="fld"><span>曲目</span><select data-flt="song">' + opt([['all', '全部曲目']].concat(SONGS.map(n => [n.name, n.name])), f.song || 'all') + '</select></label>' +
          '<label class="fld fld--grow"><span>搜索</span><input type="search" data-flt="q" value="' + esc(f.q) + '" placeholder="场馆 / 城市 / 巡演 / 日期"></label>' +
        '</div>' +
        '<div id="live-list">' + archiveHTML() + '</div>' +
        '<p class="note" style="margin-top:20px">有逐场曲序的只有 2026 GHOST 与 2025 WORLD TOUR 共 24 场；更早的巡演收的是「参考歌单」，标为参考。逐场来源：OTO SQUARE（makeitmetal.jp）。</p>' +
        '</div></section>';
    }
    return '<header class="pageh"><div class="wrap pageh__in">' +
      '<div class="pageh__jp">LIVE ARCHIVE / 現場</div><h1>現場</h1>' +
      '<p class="pageh__p">按年份、巡演或城市查找演出。2026 GHOST 与 2025 WORLD TOUR 有逐场曲序；更早的巡演以参考歌单为主，不代表每场都使用同一曲序。</p>' +
      '<div class="pageh__no" aria-hidden="true">参</div><div class="pageh__art" aria-hidden="true">' + art('pole', { w: 110 }) + '</div>' +
      '</div></header>' +
      '<section class="paper" style="padding-top:8px"><div class="wrap"><div class="tabs" role="tablist">' +
        [['archive', '年鑑'], ['tours', '巡演'], ['map', '地図'], ['venues', '会場']].map(([k, l]) => '<button role="tab" aria-selected="' + (tab === k) + '" data-act="tab" data-group="live" data-key="' + k + '">' + l + '</button>').join('') +
      '</div></div></section>' + body;
  };


  Object.assign(V7, { liveFiltered, archiveHTML, regionSVG, mapSVG, venuesHTML, JP_CITIES, EA_CITIES, tourCardsHTML, tourDetailHTML });
})();
