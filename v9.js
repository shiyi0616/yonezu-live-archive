/* LIVE RECEIPT V9 — home and navigation experience */
(function () {
  'use strict';
  function boot() {
    var V = window.V7;
    if (!V) return;
    var P = V.page || (V.page = {});
    var esc = V.esc, fmt = V.fmt, stats = V.stats || {};
    function home() {
      var shows = V.SHOWS || [], songs = V.SONGS || [], albums = V.ALBUMS || [];
      var news = V.NEWS || [], tours = V.ALL_TOURS || [];
      var latest = shows[0], featuredSongs = songs.slice(0, 5);
      var releases = albums.filter(function (a) { return a.date; }).slice().sort(function (a,b) { return a.date < b.date ? 1 : -1; }).slice(0,3);
      var safe = function (x) { return esc(String(x == null ? '' : x)); };
      var showLink = latest ? '#/show/' + encodeURIComponent(latest.id) : '#/live';
      return '' +
      '<section class="living-cover">' +
        '<div class="living-cover__noise" aria-hidden="true"></div>' +
        '<div class="living-cover__inner wrap">' +
          '<div class="living-cover__copy">' +
            '<div class="living-eyebrow"><span>THE LIVING ARCHIVE</span><i></i><span>UNOFFICIAL FAN ARCHIVE</span></div>' +
            '<p class="living-jp">歌と、記憶と、その夜の余韻。</p>' +
            '<h1>AFTER<span>GLOW</span><em>ARCHIVE</em></h1>' +
            '<p class="living-intro">把米津玄师的现场、作品与公开记录，整理成一座可以慢慢探索的数字档案馆。<br>从一首歌、一场演出，走进更大的音乐宇宙。</p>' +
            '<div class="living-actions"><a class="living-button living-button--primary" href="#/live">探索现场 <b>↗</b></a><a class="living-button" href="#/works">进入音乐档案 <b>↗</b></a></div>' +
            '<form class="living-search" role="search" onsubmit="return false"><span>⌕</span><input id="hero-q" type="search" placeholder="搜索歌曲、演出、专辑、场馆与记录…" aria-label="搜索档案"><button type="button" data-act="hero-search">搜索 ↗</button><small>快捷键 /</small></form>' +
          '</div>' +
          '<div class="living-stage" aria-label="档案馆视觉封面">' +
            '<div class="living-orbit living-orbit--one"></div><div class="living-orbit living-orbit--two"></div>' +
            '<div class="living-moon"></div><div class="living-stage__line"></div>' +
            '<div class="living-ticket"><span>LIVE RECEIPT / ARCHIVE No. 001</span><b>THE NIGHT<br>REMAINS.</b><i>音楽と記憶を、ここに。</i><small>2010 — 2026 · YONEZU KENSHI</small><div class="living-ticket__barcode">||| || ||| | || ||| ||</div></div>' +
            '<span class="living-stage__note">A PLACE TO KEEP<br>WHAT MOVED US.</span>' +
          '</div>' +
        '</div>' +
        '<div class="living-cover__foot wrap"><span>米津玄師 · 非公式ファンアーカイブ</span><span>SCROLL TO EXPLORE ↓</span><span>EST. 2026</span></div>' +
      '</section>' +
      '<section class="living-index"><div class="wrap living-index__grid">' +
        '<div><small>ARCHIVE INDEX / 01</small><b>' + (stats.shows || shows.length) + '</b><span>公演记录</span></div>' +
        '<div><small>ARCHIVE INDEX / 02</small><b>' + (stats.tours || tours.length) + '</b><span>巡演与活动</span></div>' +
        '<div><small>ARCHIVE INDEX / 03</small><b>' + (stats.songs || songs.length) + '</b><span>收录曲目</span></div>' +
        '<div><small>ARCHIVE INDEX / 04</small><b>' + (stats.rec || 0) + '</b><span>逐场曲序记录</span></div>' +
      '</div></section>' +
      '<section class="living-section wrap"><div class="living-section__head"><div><small>01 / ENTER THE ARCHIVE</small><h2>从这里，开始探索。</h2><p>四条路径，通往不同的音乐记忆。</p></div><span>DISCOVER<br>YOUR ROUTE ↘</span></div>' +
        '<div class="living-doors">' +
          '<a class="living-door living-door--live" href="#/live"><span>01 — LIVE ARCHIVE</span><b>现场年鉴</b><p>巡演、场馆、日期与逐场曲序。回到那一晚。</p><i>打开现场档案 ↗</i></a>' +
          '<a class="living-door living-door--music" href="#/works"><span>02 — MUSIC LIBRARY</span><b>音乐展览</b><p>专辑、单曲、合作与作品背后的脉络。</p><i>浏览作品目录 ↗</i></a>' +
          '<a class="living-door living-door--songs" href="#/songs"><span>03 — SONG INDEX</span><b>歌曲索引</b><p>从演唱次数、专辑到现场历史，重新认识一首歌。</p><i>进入曲库 ↗</i></a>' +
          '<a class="living-door living-door--journal" href="#/record"><span>04 — JOURNAL</span><b>公开记录</b><p>官方资讯、采访、动态与持续更新的资料。</p><i>阅读记录 ↗</i></a>' +
        '</div></section>' +
      '<section class="living-feature"><div class="wrap living-feature__grid"><div><small>FEATURED RECORD / LATEST</small><h2>每一场现场，<br>都是独立的一页。</h2><p>从巡演年鉴进入具体场次，查看日期、城市、场馆、曲序状态和可追溯来源。参考歌单与逐场确认记录会明确区分。</p><a class="living-textlink" href="#/live">翻开现场年鉴 ↗</a></div>' +
        '<a class="living-showcard" href="' + showLink + '"><span>最新收录现场 / ' + (latest ? fmt(latest.d) : 'LIVE ARCHIVE') + '</span><b>' + (latest ? safe(latest.v) : '现场档案') + '</b><i>' + (latest ? safe(latest.city) + ' · ' + safe(latest.tour) : '查看所有演出') + '</i><strong>' + (latest ? ((latest.s || []).length + (latest.e || []).length) + ' TRACKS' : 'EXPLORE') + '</strong><em>↗</em></a></div></section>' +
      '<section class="living-section wrap"><div class="living-section__head"><div><small>02 / MUSIC OBJECTS</small><h2>声音留下的形状。</h2><p>唱片与歌曲，是进入音乐世界的另一种方式。</p></div><a class="living-textlink" href="#/works">全部作品 ↗</a></div>' +
        '<div class="living-release-grid">' + releases.map(function(a){return '<a class="living-release" href="#/album/' + encodeURIComponent(a.key) + '"><div><img src="' + safe(V.coverSrc ? V.coverSrc(a.key,480) : '') + '" alt="' + safe(a.name) + ' 封面" loading="lazy" decoding="async"' + (V.imgFail || '') + '><span>' + safe(a.year || '') + '</span></div><b>' + safe(a.name) + '</b><small>' + safe(a.jp || '') + '</small></a>';}).join('') + '</div>' +
        '<div class="living-song-strip"><div><small>SONG INDEX / SELECTED</small><h3>曲库里的几首歌</h3><p>统计数字来自已收录资料；逐场覆盖范围以档案说明为准。</p></div><div class="living-song-list">' + featuredSongs.map(function(s,i){return '<button type="button" data-act="song" data-name="' + safe(s.name) + '"><i>0' + (i+1) + '</i><b>' + safe(s.name) + '</b><span>' + safe(s.plays) + ' 次</span><em>↗</em></button>';}).join('') + '</div></div>' +
      '</section>' +
      '<section class="living-journal"><div class="wrap"><div class="living-section__head"><div><small>03 / JOURNAL & UPDATES</small><h2>档案仍在继续。</h2><p>公开记录与项目更新，持续补充这座档案馆。</p></div><a class="living-textlink" href="#/record">查看全部记录 ↗</a></div>' +
      '<div class="living-news-grid">' + news.slice(0,3).map(function(n,i){return '<a href="#/post/' + encodeURIComponent(n.id) + '"><small>' + fmt(n.date) + ' / ' + safe(V.catName ? V.catName(n.cat) : n.cat) + '</small><b>' + safe(n.title) + '</b><p>' + safe(n.summary || '') + '</p><i>READ RECORD ↗</i></a>';}).join('') + '</div>' + (V.xHomeStrip ? V.xHomeStrip() : '') + '<div class="living-journal__links"><a href="#/record/x">X 官方动态 · ' + ((V.XPOSTS || []).length) + ' 条 ↗</a><a href="#/natalie">ナタリー报道索引 · ' + (window.YZ_NATALIE ? window.YZ_NATALIE.articleCount : '') + ' 篇 ↗</a><a href="#/updates">查看档案更新日志 ↗</a></div></div></section>' +
      '<section class="living-personal wrap"><div><small>YOUR OWN ARCHIVE / RECEIPT WORKSHOP</small><h2>喜欢过的东西，<br>值得留下一点痕迹。</h2><p>选出看过的演出，制作一张属于自己的纪念小票。你的选择保存在当前设备中，可导出备份。</p><div class="living-actions"><a class="living-button living-button--primary" href="#/my">打开我的档案 ↗</a><a class="living-button" href="#/ticket">制作我的小票 ↗</a></div></div><div class="living-personal__paper"><span>MY LIVE RECEIPT</span><b>KEEP<br>THE NIGHT.</b><i>YOUR MEMORY, YOUR ARCHIVE.</i><small>LOCAL · PRIVATE · PERSONAL</small></div></section>' +
      '<section class="living-about"><div class="wrap"><div><small>ABOUT THIS ARCHIVE</small><h2>认真记录，也诚实标注。</h2></div><p>这是非官方粉丝档案项目。资料来自公开来源；已确认曲序、参考歌单与尚未收录的内容会区分呈现。个人收藏和小票数据只保存在你的浏览器中。图片与相关素材版权归各自权利人所有。</p><a href="#/more">数据来源、口径与项目说明 ↗</a></div></section>';
    }
    P.home = home;
    if (V.render && !V.__v91wrapped) {
      var previousRender = V.render;
      V.render = function () {
        var out = previousRender.apply(this, arguments);
        document.body.classList.add('v9');
        return out;
      };
      V.__v91wrapped = true;
    }
    // Alias-friendly labels are kept on existing routes to preserve all old deep links.
    document.body.classList.add('v9');
    var view = document.getElementById('view');
    if (view && view.getAttribute('data-route') === 'home') view.innerHTML = home();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once:true });
  else boot();
})();