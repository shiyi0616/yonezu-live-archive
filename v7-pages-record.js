/* v7 record page — 记录（资讯/取材/视觉/链接/X） */
(function () {
  'use strict';
  const V7 = window.V7;
  const { $, $$, esc, fmt, yr, uniq, art, toast, state, SHOWS, BY_ID, ALBUMS, SONGS, SONG_SHOWS, NEWS, XPOSTS, XACC, XDATA, MVS, LINKS, ADD, ALL_TOURS, TOUR_BY_NAME, GHOST_SHOWS, WORLD_SHOWS, stats, store, persistSel, persistRc, persistFav, opt, coverSrc, imgFail, openShow, openAlbum, openSong, optAll, num, setlistHTML, mvFor, openCity, togglePick, catName, xAva, xMiniCard, newsCard, xHomeStrip, newsHome, newsImg , compareHTML, tourKey, tourSets, reportSet, drawReport, reportHTML, extraHTML, aboutHTML, ticketPicked, tkFilter, tkRows, tkTabs, tkDraw, tkRender, backupExport, backupImport, localClear, longPreview, canvasBlob, downloadBlob, exportSel, fldVal, archiveHTML, songTable, liveFiltered, regionSVG, mapSVG, venuesHTML, JP_CITIES, EA_CITIES } = V7;
  const P = V7.page = V7.page || {};
  const A = V7.after = V7.after || {};
  const newsChecked = NEWS.map(n => n.updated || '').filter(Boolean).sort().slice(-1)[0] || '暂无';

  /* ───────── record ───────── */
  const CAT_NAME = { release: '发行', tour: '巡演', media: '媒体', interview: '采访', goods: '周边' };

  function newsRow(n) {
    return '<button class="nrow" data-act="post" data-id="' + esc(n.id) + '">' +
      '<div class="nrow__im' + (n.image ? '' : ' noimg') + '">' + (n.image ? (V7.newsImg ? V7.newsImg(n, '(max-width:640px) 120px, 190px') : '<img src="' + esc(n.image) + '" alt="" loading="lazy"' + imgFail + '>') : '') + '</div>' +
      '<div class="nrow__b"><div class="nrow__d"><span>' + fmt(n.date) + '</span><span class="tag">' + esc(CAT_NAME[n.cat] || n.cat || '') + '</span>' +
      (n.status && n.status !== 'published' && n.status !== '已发布' ? '<span class="tag">' + esc(n.status) + '</span>' : '') + '</div>' +
      '<h3>' + esc(n.title) + '</h3><p>' + esc(n.summary || '') + '</p>' +
      '<div class="nrow__g">' + (n.tags || []).map(t => '#' + esc(t)).join(' ') + (n.sourceName ? '　出典：' + esc(n.sourceName) : '') + '</div></div></button>';
  }

  function newsListHTML() {
    const f = state.news, q = (f.q || '').trim().toLowerCase();
    let list = NEWS.filter(n => (f.cat === 'all' || n.cat === f.cat) &&
      (!q || [n.title, n.summary, (n.tags || []).join(' ')].join(' ').toLowerCase().includes(q)));
    if (!list.length) return '<div class="empty"><div class="art" aria-hidden="true">' + art('ghost', { w: 84 }) + '</div>这个分类下还没有条目。</div>';
    return list.map(newsRow).join('');
  }

  /* ───────── X timeline ───────── */
  function xPostCard(p) {
    const a = XACC[p.acct] || { name: p.acct, handle: p.acct };
    const imgs = (p.images || []).map(im =>
      '<a class="xcard__im" href="' + esc(p.url) + '" target="_blank" rel="noopener"><img src="' + esc(im.src) + '"' +
      (im.srcset ? ' srcset="' + esc(im.srcset) + '" sizes="(max-width:640px) 92vw, 420px"' : '') +
      ' alt="' + esc(p.zh ? String(p.zh).slice(0, 60) : 'X 推文配图') + '" loading="lazy" decoding="async"></a>').join('');
    const st = p.stats || {};
    return '<article class="xcard">' +
      '<div class="xcard__t">' +
        '<span class="xava xava--' + esc(p.acct) + '" aria-hidden="true">' + (p.acct === 'reissuerecords' ? '绒' : '米') + '</span>' +
        '<span class="xcard__who"><b>' + esc(a.name) + '</b><span>@' + esc(a.handle) + (a.role ? ' · ' + esc(a.role) : '') + '</span></span>' +
        '<time>' + fmt(p.date) + (p.time ? ' ' + esc(p.time) : '') + '</time>' +
      '</div>' +
      (imgs ? '<div class="xcard__imgs xcard__imgs--' + Math.min(p.images.length, 2) + '">' + imgs + '</div>' : '') +
      '<div class="xcard__body">' +
        '<p class="xcard__zh">' + esc(p.zh || '') + '</p>' +
        '<details class="xcard__orig"><summary>原文（日本語）</summary><p>' + esc(p.text) + '</p></details>' +
        (p.link ? '<a class="xcard__link" href="' + esc(p.link) + '" target="_blank" rel="noopener">' + esc(p.linkLabel || '链接') + ' ↗</a>' : '') +
      '</div>' +
      '<div class="xcard__g">' + (p.tags || []).map(t => '#' + esc(t)).join(' ') +
        (p.stats ? '<span class="xcard__st">♡ ' + (st.love || 0).toLocaleString() + ' · ↻ ' + (st.rt || 0).toLocaleString() + '</span>' : '') +
        '<a href="' + esc(p.url) + '" target="_blank" rel="noopener">在 X 上打开 ↗</a></div>' +
      '</article>';
  }

  function xListHTML() {
    const acct = state.x.acct || 'all';
    const list = XPOSTS.filter(p => acct === 'all' || p.acct === acct);
    if (!list.length) return '<div class="empty">这个账号下还没有收录到条目。</div>';
    return list.map(xPostCard).join('');
  }

  function mediaHTML() {
    const media = (ADD.media || []);
    if (!media.length) return '<div class="empty">暂时还没有收录采访与出镜。</div>';
    return media.map(m => '<div class="nrow" style="cursor:default"><div class="nrow__im' + (m.img ? '' : ' noimg') + '">' + (m.img ? '<img src="' + esc(m.img) + '" alt="' + esc(m.t || '媒体图片') + '" loading="lazy"' + imgFail + '>' : '') + '</div>' +
      '<div class="nrow__b"><div class="nrow__d"><span>' + fmt(m.d) + '</span><span class="tag">' + esc(m.k || '媒体') + '</span></div>' +
      '<h3>' + esc(m.t || '') + '</h3><p>' + esc(m.b || '') + '</p>' +
      (m.u ? '<div class="nrow__g"><a href="' + esc(m.u) + '" target="_blank" rel="noopener" style="color:var(--shu)">原文 ↗</a></div>' : '') + '</div></div>').join('');
  }

  function visualHTML() {
    const orig = ALBUMS.filter(a => a.date).slice().sort((a, b) => a.date < b.date ? 1 : -1);
    return '<div class="vwall">' + orig.concat(ALBUMS.filter(a => !a.date)).map(a => '<div class="vw' + (a.date ? '' : ' noimg') + '">' +
      (a.date ? '<img src="' + coverSrc(a.key, 480) + '" alt="' + esc(a.name) + ' 封面" loading="lazy"' + imgFail + '>' : '') +
      '<span>' + esc(a.name) + ' · ' + esc(a.year || '') + '</span></div>').join('') + '</div>' +
      '<div class="sec__head" style="margin-top:34px"><div><div class="sec__jp">MOTION</div><h2>影像</h2></div><a class="sec__more" href="https://www.youtube.com/@KenshiYonezu" target="_blank" rel="noopener">YouTube 频道 ↗</a></div>' +
      '<div class="mvgrid">' + (MVS || []).map(m => '<a class="mvcard" href="' + esc(m.u) + '" target="_blank" rel="noopener"><div class="mvcard__t"><img src="' + esc(m.img) + '" alt="' + esc(m.t) + '" loading="lazy"' + imgFail + '><span class="mvcard__play" aria-hidden="true">▶</span></div>' +
        '<div class="mvcard__b"><h3>' + esc(m.t) + '</h3><p>' + esc(m.sub || '') + '</p><span class="mvcard__d">' + esc(m.d || '') + ' · YouTube ↗</span></div></a>').join('') + '</div>' +
      '<p class="note" style="margin-top:16px">封面来自 Apple Music 公开页，影像缩略来自官方 YouTube 频道；版权归权利人所有，仅作非商业展示。</p>';
  }

  function linksHTML() {
    const groups = {};
    (LINKS || []).forEach(l => { (groups[l.group || '其他'] = groups[l.group || '其他'] || []).push(l); });
    return Object.keys(groups).map(g => '<div class="lgroup"><h3>' + esc(g) + '</h3>' +
      groups[g].map(l => '<a class="lrow" href="' + esc(l.url) + '" target="_blank" rel="noopener"><b>' + esc(l.name) + '<span class="mono" style="margin-left:10px;font-size:9px;color:var(--ink3)">' + (l.type || '').toUpperCase() + '</span></b>' +
        '<p>' + esc(l.desc || '') + '</p><span>' + (l.url ? '↗' : '') + '</span></a>').join('') + '</div>').join('');
  }

  P.record = function () {
    const tab = state.tabs.record;
    let body;
    if (tab === 'media') {
      body = '<section class="paper sec" style="padding-top:22px"><div class="wrap">' + mediaHTML() +
        '<p class="note" style="margin-top:16px">只收录能对上原文的采访、出镜与报道。</p></div></section>';
    } else if (tab === 'visual') {
      body = '<section class="paper sec" style="padding-top:22px"><div class="wrap">' + visualHTML() + '</div></section>';
    } else if (tab === 'links') {
      body = '<section class="paper sec" style="padding-top:22px"><div class="wrap">' + linksHTML() + '</div></section>';
    } else if (tab === 'x') {
      const accs = [['all', '全部'], ['hachi_08', '米津玄師 本人'], ['reissuerecords', 'REISSUE RECORDS（绒绒）']];
      const cur = state.x.acct || 'all';
      body = '<section class="paper sec" style="padding-top:22px"><div class="wrap">' +
        '<div class="chips" role="group" aria-label="X 账号">' + accs.map(([k, l]) => '<button class="chip' + (cur === k ? ' on' : '') + '" data-act="x-acct" data-key="' + k + '" aria-pressed="' + (cur === k) + '">' + l + ' <span>' + (k === 'all' ? XPOSTS.length : XPOSTS.filter(p => p.acct === k).length) + '</span></button>').join('') + '</div>' +
        '<div id="x-list" class="xlist">' + xListHTML() + '</div>' +
        '<p class="note" style="margin-top:18px">来自 X 上的 @hachi_08（米津玄師 本人）与 @reissuerecords（REISSUE RECORDS 公式 / 绒绒）公开推文：保留日文原文并配中文大意，时间、图片与点赞数抓取于 ' + esc((XDATA && XDATA.updated) || '2026-12-17') + '。未登录浏览时 X 只展示最近 5 条左右，不代表全部历史推文；原文版权归权利人所有。</p>' +
        '</div></section>';
    } else {
      const cats = [['all', '全部'], ['release', '发行'], ['tour', '巡演'], ['media', '媒体'], ['interview', '采访'], ['goods', '周边']];
      body = '<section class="paper sec" style="padding-top:22px"><div class="wrap">' +
        '<div class="chips" role="group" aria-label="资讯分类">' + cats.map(([k, l]) => '<button class="chip' + (state.news.cat === k ? ' on' : '') + '" data-act="news-cat" data-key="' + k + '" aria-pressed="' + (state.news.cat === k) + '">' + l + ' <span>' + (k === 'all' ? NEWS.length : NEWS.filter(n => n.cat === k).length) + '</span></button>').join('') + '</div>' +
        '<div class="flt" style="margin-top:12px"><label class="fld fld--grow"><span>搜索</span><input type="search" id="news-q" value="' + esc(state.news.q) + '" placeholder="标题 / 摘要 / 标签"></label></div>' +
        '<div id="news-list">' + newsListHTML() + '</div>' +
        '<p class="note" style="margin-top:18px">资讯主要来自 REISSUE RECORDS 公开页面；页面日期是原文发布日期，本站收录/核对日期以各条数据字段为准。当前数据中最近的核对日期：' + fmt(newsChecked) + '。</p>' +
        '</div></section>';
    }
    return '<header class="pageh"><div class="wrap pageh__in">' +
      '<div class="pageh__jp">RECORD / 記録</div><h1>記録</h1>' +
      '<p class="pageh__p">整理官网公告、公开账号动态、媒体报道和相关资料。页面会尽量保留原文链接，并区分原文发布日期与本站收录日期。</p>' +
      '<div class="pageh__no" aria-hidden="true">陸</div><div class="pageh__art" aria-hidden="true">' + art('fish', { w: 110 }) + '</div>' +
      '</div></header>' +
      '<section class="paper" style="padding-top:8px"><div class="wrap"><div class="tabs" role="tablist">' +
      [['news', '記録'], ['media', '取材'], ['visual', '写真'], ['links', 'リンク'], ['x', 'X']].map(([k, l]) => '<button role="tab" aria-selected="' + (tab === k) + '" data-act="tab" data-group="record" data-key="' + k + '">' + l + '</button>').join('') +
      '</div></div></section>' + body;
  };


  Object.assign(V7, { CAT_NAME, newsRow, newsListHTML, xPostCard, xListHTML, mediaHTML, visualHTML, linksHTML });
})();
