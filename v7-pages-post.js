/* v7 post page — 资讯详情 */
(function () {
  'use strict';
  const V7 = window.V7;
  const { $, $$, esc, fmt, yr, uniq, art, toast, state, SHOWS, BY_ID, ALBUMS, SONGS, SONG_SHOWS, NEWS, XPOSTS, XACC, XDATA, MVS, LINKS, ADD, ALL_TOURS, TOUR_BY_NAME, GHOST_SHOWS, WORLD_SHOWS, stats, store, persistSel, persistRc, persistFav, opt, coverSrc, imgFail, openShow, openAlbum, openSong, optAll, num, setlistHTML, mvFor, openCity, togglePick, catName, xAva, xMiniCard, newsCard, xHomeStrip, newsHome, newsImg , CAT_NAME, newsRow, newsListHTML, xPostCard, xListHTML, mediaHTML, visualHTML, linksHTML, compareHTML, tourKey, tourSets, reportSet, drawReport, reportHTML, extraHTML, aboutHTML, ticketPicked, tkFilter, tkRows, tkTabs, tkDraw, tkRender, backupExport, backupImport, localClear, longPreview, canvasBlob, downloadBlob, exportSel, fldVal, archiveHTML, songTable, liveFiltered, regionSVG, mapSVG, venuesHTML, JP_CITIES, EA_CITIES } = V7;
  const P = V7.page = V7.page || {};
  const A = V7.after = V7.after || {};

  /* ───────── post detail ───────── */
  P.post = function () {
    const n = NEWS.find(x => x.id === state.postId);
    if (!n) return '<div class="wrap empty" style="padding:60px 0">这篇记录不在档案里。<a href="#/record" style="color:var(--shu)">回到记录 →</a></div>';
    const bodyStr = (n.body && n.body.length ? n.body.join('\n\n') : (n.bodyText || (window.YZ_NEWS_BODY && window.YZ_NEWS_BODY[n.id]) || ''));
    const paras = bodyStr.split(/\n+/).filter(Boolean);
    const rel = [];
    const refs = Array.isArray(n.refs) ? n.refs : Object.keys(n.refs || {}).map(k => ({ type: k, value: String(n.refs[k]), label: String(n.refs[k]) }));
    refs.forEach(r => {
      if (r.type === 'song' && SONGS.some(s => s.name === r.label || s.name === r.value)) rel.push('<a href="#/songs" data-act="song" data-name="' + esc(r.value || r.label) + '">曲目 · ' + esc(r.label || r.value) + '</a>');
      else if (r.type === 'album') rel.push('<a href="#/works" data-act="album" data-key="' + esc(r.value || r.label) + '">作品 · ' + esc(r.label) + '</a>');
      else if (r.type === 'tour') rel.push('<a href="#/live">巡演 · ' + esc(r.label) + '</a>');
      else if (r.type === 'venue') rel.push('<a href="#/live">会場 · ' + esc(r.label) + '</a>');
      else if (r.label || r.value) rel.push('<span style="font:400 11px/1 var(--sans);color:var(--ink3);padding:8px 12px;border:1px dashed var(--line2)">相关 · ' + esc(r.label || r.value) + '</span>');
    });
    return '<article class="artp paper"><div class="wrap"><div class="artp__b">' +
      '<div class="pageh__jp">RECORD / 記録</div>' +
      '<h1>' + esc(n.title) + '</h1>' +
      '<div class="ov__acts"><button class="btn btn--sm btn--ghost" type="button" data-pfav="post" data-pid="' + esc(n.id) + '" aria-pressed="' + (V7.state.personalFav.has('post:' + n.id) ? 'true' : 'false') + '">' + (V7.state.personalFav.has('post:' + n.id) ? '★ 已收藏' : '☆ 收藏资讯') + '</button></div>' +
      '<div class="artp__m"><span>' + fmt(n.date) + '</span><span>' + esc(CAT_NAME[n.cat] || n.cat || '') + '</span><span>' + esc(n.sourceName || '') + '</span><span>状态：' + esc(n.status === 'published' ? '已发布' : (n.status || '已发布')) + '</span></div>' +
      (n.image ? '<figure class="artp__img"><img src="' + esc(n.image) + '" alt="' + esc(n.title) + '" loading="lazy"></figure>' : '') +
      '<div class="artp__body">' + (paras.length ? paras.map(p => '<p>' + esc(p) + '</p>').join('') : '<p class="note">正在加载原文…</p>') + '</div>' +
      '<div class="artp__tags">' + (n.tags || []).map(t => '<span>#' + esc(t) + '</span>').join('') + '</div>' +
      (rel.length ? '<div class="artp__rel">' + rel.join('') + '</div>' : '') +
      '<div class="artp__src">来源：' + (n.sourceUrl ? '<a href="' + esc(n.sourceUrl) + '" target="_blank" rel="noopener">' + esc(n.sourceName || '官方原文') + ' ↗</a>' : esc(n.sourceName || '—')) +
      '　本站收录 / 核对：' + esc(n.updated || '未单独记录') + '<br>非官方粉丝档案；原文版权归权利人所有。</div>' +
      '<div style="margin-top:20px"><a class="btn btn--sm btn--ghost" href="#/record">← 回记录列表</a></div>' +
      '</div></div></article>';
  };


})();
