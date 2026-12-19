/* v7 works page — 作品 */
(function () {
  'use strict';
  const V7 = window.V7;
  const { $, $$, esc, fmt, yr, uniq, art, toast, state, SHOWS, BY_ID, ALBUMS, SONGS, SONG_SHOWS, NEWS, XPOSTS, XACC, XDATA, MVS, ALL_TOURS, REF_TOURS, TOUR_BY_NAME, CITY_COORD, VEN, ADD, stats, GHOST_SHOWS, WORLD_SHOWS, YEARS, GHOST_NAME, WORLD_NAME, LAND , opt, optAll, coverSrc, imgFail, num, setlistHTML, mvFor, openShow, openAlbum, openSong, openChar, openCity, togglePick, catName, xAva, xMiniCard, newsCard, xHomeStrip, newsHome, newsImg , CAT_NAME, newsRow, newsListHTML, xPostCard, xListHTML, mediaHTML, visualHTML, linksHTML, compareHTML, tourKey, tourSets, reportSet, drawReport, reportHTML, extraHTML, aboutHTML, ticketPicked, tkFilter, tkRows, tkTabs, tkDraw, tkRender, backupExport, backupImport, localClear, longPreview, canvasBlob, downloadBlob, exportSel, fldVal, archiveHTML, songTable, liveFiltered, regionSVG, mapSVG, venuesHTML, JP_CITIES, EA_CITIES } = V7;
  const P = V7.page = V7.page || {};
  const A = V7.after = V7.after || {};

  /* ───────── works ───────── */
  P.works = function () {
    const orig = ALBUMS.filter(a => a.date).slice().sort((a, b) => a.date < b.date ? 1 : -1);
    const singles = ALBUMS.filter(a => a.key === 'singles');
    const others = ALBUMS.filter(a => a.key === 'others');
    const card = a => '<button class="albcard" data-act="album" data-key="' + esc(a.key) + '">' +
      '<div class="albcard__cv"><span class="albcard__yr">' + esc(a.year) + '</span>' +
      '<img src="' + coverSrc(a.key, 480) + '" alt="' + esc(a.name) + ' 封面" loading="lazy"' + imgFail + '></div>' +
      '<div class="albcard__b"><h3>' + esc(a.name) + '</h3><div class="albcard__jp">' + esc(a.jp || '') + '</div>' +
      '<p>' + esc(a.story || '') + '</p><div class="albcard__m">' + (a.count || (a.songs || []).length) + ' 曲 · 现场演奏 ' + (a.total || 0) + ' 次</div></div></button>';
    const credits = [
      { y: '2018', t: 'パプリカ', a: 'Foorin', r: '作词・作曲' },
      { y: '2019', t: 'まちがいさがし', a: '菅田将暉', r: '作词・作曲' }
    ];
    return '<header class="pageh"><div class="wrap pageh__in">' +
      '<div class="pageh__jp">DISCOGRAPHY / 作品</div><h1>作品</h1>' +
      '<p class="pageh__p">六张正式专辑 + 两张早期作品 + 未收录曲目。封面都是他自己画的，故事也写在里面。按现场被演奏的次数排。</p>' +
      '<div class="pageh__no" aria-hidden="true">参</div><div class="pageh__art" aria-hidden="true">' + art('moon', { w: 110 }) + '</div>' +
      '</div></header>' +
      '<section class="paper sec"><div class="wrap sec__in">' +
      '<div class="sec__head"><div><div class="sec__jp">ALBUMS</div><h2>专辑</h2></div><span class="tagline">' + orig.length + ' 张</span></div>' +
      '<div class="albgrid">' + orig.map(card).join('') + '</div>' +
      '</div></section>' +
      '<section class="paper sec" style="padding-top:0"><div class="wrap sec__in">' +
      '<div class="sec__head"><div><div class="sec__jp">SINGLES & OTHERS</div><h2>单曲与未收录</h2></div></div>' +
      (singles.concat(others)).map(a => '<div style="margin-bottom:24px"><div class="tblock__h"><h3>' + esc(a.name) + '</h3><span class="tmeta">' + (a.count || (a.songs || []).length) + ' 曲 · ' + esc(a.jp || '') + '</span><button class="btn btn--xs btn--ghost" data-act="album" data-key="' + esc(a.key) + '">展开</button></div>' +
        '<div class="singlerows">' + (a.songs || []).slice().sort((x, y) => (y.c || 0) - (x.c || 0)).map(t => '<button class="srow" data-act="song" data-name="' + esc(t.n) + '"><i>' + (t.c || 0) + ' 次</i><b>' + esc(t.n) + '</b><em>' + (t.last ? '最近 ' + fmt(t.last) : '') + '</em></button>').join('') + '</div></div>').join('') +
      '</div></section>' +
      '<section class="paper sec" style="padding-top:0"><div class="wrap sec__in">' +
      '<div class="sec__head"><div><div class="sec__jp">MUSIC VIDEO</div><h2>影像</h2><p class="sec__p">官方 YouTube 公开的 MV 与影像。</p></div><a class="sec__more" href="https://www.youtube.com/@KenshiYonezu" target="_blank" rel="noopener">YouTube 频道 ↗</a></div>' +
      '<div class="mvgrid">' + (MVS || []).map(m => '<a class="mvcard" href="' + esc(m.u) + '" target="_blank" rel="noopener"><div class="mvcard__t"><img src="' + esc(m.img) + '" alt="' + esc(m.t) + '" loading="lazy"' + imgFail + '><span class="mvcard__play" aria-hidden="true">▶</span></div><div class="mvcard__b"><h3>' + esc(m.t) + '</h3><p>' + esc(m.sub || '') + '</p><span class="mvcard__d">' + esc(m.d || '') + ' · YouTube ↗</span></div></a>').join('') + '</div>' +
      '</div></section>' +
      '<section class="paper sec" style="padding-top:0"><div class="wrap sec__in">' +
      '<div class="sec__head"><div><div class="sec__jp">OFFERED WORKS</div><h2>提供曲</h2><p class="sec__p">给别人写的歌，公开可查的两首。</p></div><span class="tagline">节选</span></div>' +
      '<div class="singlerows">' + credits.map(c => '<div class="srow" style="cursor:default"><i>' + c.y + '</i><b>' + esc(c.t) + '<small style="color:var(--ink3);font-family:var(--sans);font-size:11px;margin-left:10px">' + esc(c.a) + '</small></b><em>' + esc(c.r) + '</em></div>').join('') + '</div>' +
      '<p class="note" style="margin-top:12px">仅收录能对上公开来源的提供曲；更多协作与版权信息以官方为准。</p>' +
      '</div></section>';
  };


})();
