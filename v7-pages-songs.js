/* v7 songs page — 曲库 */
(function () {
  'use strict';
  const V7 = window.V7;
  const { $, $$, esc, fmt, yr, uniq, art, toast, state, SHOWS, BY_ID, ALBUMS, SONGS, SONG_SHOWS, NEWS, XPOSTS, XACC, XDATA, MVS, ALL_TOURS, REF_TOURS, TOUR_BY_NAME, CITY_COORD, VEN, ADD, stats, GHOST_SHOWS, WORLD_SHOWS, YEARS, GHOST_NAME, WORLD_NAME, LAND , opt, optAll, coverSrc, imgFail, num, setlistHTML, mvFor, openShow, openAlbum, openSong, openCity, togglePick, catName, xAva, xMiniCard, newsCard, xHomeStrip, newsHome, newsImg , CAT_NAME, newsRow, newsListHTML, xPostCard, xListHTML, mediaHTML, visualHTML, linksHTML, compareHTML, tourKey, tourSets, reportSet, drawReport, reportHTML, extraHTML, aboutHTML, ticketPicked, tkFilter, tkRows, tkTabs, tkDraw, tkRender, backupExport, backupImport, localClear, longPreview, canvasBlob, downloadBlob, exportSel, fldVal, archiveHTML, liveFiltered, regionSVG, mapSVG, venuesHTML, JP_CITIES, EA_CITIES } = V7;
  const P = V7.page = V7.page || {};
  const A = V7.after = V7.after || {};

  /* ───────── songs ───────── */
  function songRows() {
    const s = state.songs, q = s.q.trim().toLowerCase();
    let list = SONGS.filter(n =>
      (s.album === 'all' || n.albums.some(a => { const al = ALBUMS.find(x => x.name === a); return al && al.key === s.album; })) &&
      (!s.tour || s.tour === 'all' || (n.liveTours || []).includes(s.tour)) &&
      (!s.year || s.year === 'all' || (n.liveYears || []).includes(String(s.year))) &&
      (!q || n.name.toLowerCase().includes(q) || n.albums.join(' ').toLowerCase().includes(q)));
    if (s.sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    else if (s.sort === 'last') list.sort((a, b) => (a.last < b.last ? 1 : -1));
    else if (s.sort === 'first') list.sort((a, b) => ((a.liveFirst || '9999') < (b.liveFirst || '9999') ? -1 : 1));
    else list.sort((a, b) => b.plays - a.plays || a.name.localeCompare(b.name));
    return list;
  }

  function songTable() {
    const list = songRows();
    const s = state.songs;
    const shown = list.slice(0, s.limit);
    return '<div class="songtbl">' +
      '<div class="songhead"><span>#</span><span>曲名</span><span>收录</span><span>现场</span><span>逐曲首次</span><span>逐曲最近</span><span></span></div>' +
      shown.map((n, i) => '<button class="songrow" data-act="song" data-name="' + esc(n.name) + '"><i>' + num(i + 1) + '</i><b>' + esc(n.name) + '</b><em>' + esc(n.albums.join(' / ')) + '</em><span>' + n.plays + ' 次</span><span>' + (n.liveCount ? fmt(n.liveFirst) : '<em class="unrec">未收录</em>') + '</span><span>' + (n.liveCount ? fmt(n.liveLast) : '<em class="unrec">未收录</em>') + '</span><span class="' + (mvFor(n.name) ? 'mvtag' : '') + '">' + (mvFor(n.name) ? 'MV' : '') + '</span></button>').join('') +
      '</div>' +
      (list.length > shown.length ? '<div class="songs-more"><button class="btn btn--sm btn--ghost" data-act="more-songs">再看 ' + Math.min(40, list.length - shown.length) + ' 首</button></div>' : '');
  }

  P.songs = function () {
    const top = SONGS.slice(0, 10);
    const maxC = top[0] ? top[0].plays : 1;
    return '<header class="pageh"><div class="wrap pageh__in">' +
      '<div class="pageh__jp">SONG DATABASE / 歌</div><h1>歌</h1>' +
      '<p class="pageh__p">查看每首歌所属作品、汇总演唱次数，以及本站能逐场核对到的演出。汇总次数采用 161 场公开资料口径；具体场次记录目前覆盖 24 场，两种范围分开显示。</p>' +
      '<div class="pageh__no" aria-hidden="true">四</div><div class="pageh__art" aria-hidden="true">' + art('fish', { w: 110 }) + '</div>' +
      '</div></header>' +
      '<section class="paper sec" style="padding-top:26px"><div class="wrap">' +
      '<div class="sec__head"><div><div class="sec__jp">PLAYED LIVE</div><h2>现场必听榜</h2></div><span class="tagline">TOP 10</span></div>' +
      '<div class="bars">' + top.map(n => '<button class="bar" data-act="song" data-name="' + esc(n.name) + '" style="text-align:left;width:100%"><i>' + esc(n.name) + '</i><u style="width:' + Math.max(5, Math.round(n.plays / maxC * 100)) + '%"></u><em>' + n.plays + ' 次</em></button>').join('') + '</div>' +
      '</div></section>' +
      '<section class="paper sec" style="padding-top:0"><div class="wrap">' +
      '<div class="sec__head"><div><div class="sec__jp">ALL SONGS</div><h2>全部曲目</h2><p class="sec__p">打开歌曲详情，查看所属作品、本站已收录的现场记录和相关影像。</p></div></div>' +
      '<div class="flt">' +
        '<label class="fld"><span>专辑</span><select data-sflt="album">' + opt([['all', '全部']].concat(ALBUMS.map(a => [a.key, a.name])), state.songs.album) + '</select></label>' +
        '<label class="fld"><span>巡演</span><select data-sflt="tour">' + opt([['all', '全部']].concat(uniq(SHOWS.map(x => x.tour)).map(t => [t, t])), state.songs.tour || 'all') + '</select></label>' +
        '<label class="fld"><span>年份</span><select data-sflt="year">' + opt([['all', '全部']].concat(uniq(SHOWS.map(x => yr(x.d))).map(y => [y, y])), state.songs.year || 'all') + '</select></label>' +
        '<label class="fld"><span>排序</span><select data-sflt="sort">' + opt([['plays', '现场次数'], ['name', '名字'], ['last', '最近演奏'], ['first', '首次演奏']], state.songs.sort) + '</select></label>' +
        '<label class="fld fld--grow"><span>搜索</span><input type="search" data-sflt="q" value="' + esc(state.songs.q) + '" placeholder="曲名 / 专辑"></label>' +
      '</div>' +
      '<div id="song-table">' + songTable() + '</div>' +
      '<p class="note" style="margin-top:18px">「場次」指这 161 场里被演奏过几次，不是只在 24 场里数的；逐场曲序页里能点开具体场次。</p>' +
      '</div></section>';
  };

  /* helpers */

  Object.assign(V7, { songTable, songRows });
})();
