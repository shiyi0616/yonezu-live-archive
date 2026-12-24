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
      var xposts = V.XPOSTS || [], natalie = (window.YZ_NATALIE && window.YZ_NATALIE.articles) || [];
      var updates = V.UPDATES || [];
      var latest = shows[0], featuredSongs = songs.slice(0, 5);
      var releases = albums.filter(function (a) { return a.date; }).slice().sort(function (a,b) { return a.date < b.date ? 1 : -1; }).slice(0,3);
      var safe = function (x) { return esc(String(x == null ? '' : x)); };
      var showLink = latest ? '#/show/' + encodeURIComponent(latest.id) : '#/live';
      function recentItems() {
        var items = [];
        news.forEach(function (n) { items.push({ date:n.date || '', label:'官网资讯', title:n.title || '公开资讯', desc:n.summary || '', href:'#/post/' + encodeURIComponent(n.id), external:false, order:1 }); });
        xposts.forEach(function (x) { items.push({ date:x.date || '', time:x.time || '', label:'X 公开动态', title:String(x.text || '').replace(/\s+/g,' ').trim().slice(0,72) || '公开动态', desc:x.zh || '', href:x.url || '#/record/x', external:!!x.url, order:2 }); });
        natalie.forEach(function (a) { items.push({ date:a.date || '', label:'ナタリー报道', title:a.title || '媒体报道', desc:a.desc || '', href:a.url || '#/natalie', external:!!a.url, order:3 }); });
        updates.forEach(function (u) { items.push({ date:u.date || '', label:'本站更新', title:u.title || '档案更新', desc:(u.items || []).slice(0,1).join(''), href:'#/updates', external:false, order:4 }); });
        return items.sort(function(a,b) { return (String(b.date)+String(b.time||'')).localeCompare(String(a.date)+String(a.time||'')) || a.order-b.order; }).slice(0,5);
      }
      function latestDate(list, key) { return (list || []).map(function(x){return x[key] || '';}).filter(Boolean).sort().slice(-1)[0] || '暂无'; }
      var recent = recentItems();
      var fresh = [
        ['最近一场演出', latest && latest.d ? latest.d : '暂无'],
        ['官网资讯', latestDate(news, 'date')],
        ['X 动态', latestDate(xposts, 'date')],
        ['ナタリー', latestDate(natalie, 'date')],
        ['本站更新', latestDate(updates, 'date')]
      ];
      return '' +
      '<section class="living-cover">' +
        '<div class="living-cover__noise" aria-hidden="true"></div>' +
        '<div class="living-cover__inner wrap">' +
          '<div class="living-cover__copy">' +
            '<div class="living-eyebrow"><span>THE LIVING ARCHIVE</span><i></i><span>UNOFFICIAL FAN ARCHIVE</span></div>' +
            '<p class="living-jp">歌と、記憶と、その夜の余韻。</p>' +
            '<h1>LIVE<span>RECEIPT</span><em>米津玄师 · 非官方粉丝档案</em></h1>' +
            '<p class="living-intro">这里整理米津玄师的现场演出、音乐作品和公开记录。你可以按巡演查找场次，也可以从一首歌开始，看看它收录在哪张作品里、出现过哪些现场。能找到出处的资料会尽量附上原始来源。</p>' +
            '<div class="living-actions"><a class="living-button living-button--primary" href="#/live">查看现场 <b>↗</b></a><a class="living-button" href="#/works">进入音乐档案 <b>↗</b></a></div>' +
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
        '<div><small>ARCHIVE INDEX / 01</small><b>' + (stats.shows || shows.length) + '</b><span>巡演汇总公演数</span></div>' +
        '<div><small>ARCHIVE INDEX / 02</small><b>' + (stats.tours || tours.length) + '</b><span>巡演与活动</span></div>' +
        '<div><small>ARCHIVE INDEX / 03</small><b>' + (stats.songs || songs.length) + '</b><span>曲库收录曲目</span></div>' +
        '<div><small>ARCHIVE INDEX / 04</small><b>' + (stats.rec || 0) + '</b><span>有逐场曲序的场次</span></div>' +
      '</div><p class="living-index__note wrap">口径说明：公演总数来自巡演汇总；目前有逐场曲序的资料为 24 场。曲库汇总次数与逐场可核对记录不是同一统计范围。</p></section>' +
      '<section class="living-section wrap"><div class="living-section__head"><div><small>01 / ENTER THE ARCHIVE</small><h2>想从哪一部分看起？</h2><p>现场、作品、歌曲和公开记录都可以从这里进入。</p></div><span>DISCOVER<br>YOUR ROUTE ↘</span></div>' +
        '<div class="living-doors">' +
          '<a class="living-door living-door--live" href="#/live"><span>01 — LIVE ARCHIVE</span><b>现场年鉴</b><p>按年份和巡演查日期、城市、场馆与曲序；逐场资料和参考歌单会分开标注。</p><i>打开现场档案 ↗</i></a>' +
          '<a class="living-door living-door--music" href="#/works"><span>02 — MUSIC LIBRARY</span><b>音乐展览</b><p>查看专辑、单曲、参与制作和不同发行版本。</p><i>浏览作品目录 ↗</i></a>' +
          '<a class="living-door living-door--songs" href="#/songs"><span>03 — SONG INDEX</span><b>歌曲索引</b><p>查看歌曲所属作品、汇总演唱次数，以及本站已收录的现场记录。</p><i>进入曲库 ↗</i></a>' +
          '<a class="living-door living-door--journal" href="#/record"><span>04 — JOURNAL</span><b>公开记录</b><p>整理官网公告、本人及官方账号动态、媒体报道和原文链接。</p><i>阅读记录 ↗</i></a>' +
        '</div></section>' +
      '<section class="living-feature"><div class="wrap living-feature__grid"><div><small>FEATURED RECORD / LATEST</small><h2>查看每一场演出的资料。</h2><p>从巡演年鉴进入具体场次，查看日期、城市、场馆、曲序状态和可追溯来源。参考歌单与逐场确认记录会明确区分。</p><a class="living-textlink" href="#/live">翻开现场年鉴 ↗</a></div>' +
        '<a class="living-showcard" href="' + showLink + '"><span>最近一场已收录演出 / ' + (latest ? fmt(latest.d) : 'LIVE ARCHIVE') + '</span><b>' + (latest ? safe(latest.v) : '现场档案') + '</b><i>' + (latest ? safe(latest.city) + ' · ' + safe(latest.tour) : '查看所有演出') + '</i><strong>' + (latest ? ((latest.s || []).length + (latest.e || []).length) + ' TRACKS' : 'EXPLORE') + '</strong><em>↗</em></a></div></section>' +
      '<section class="living-section wrap"><div class="living-section__head"><div><small>02 / MUSIC OBJECTS</small><h2>从唱片和歌曲开始看。</h2><p>这里收录专辑、单曲和合作作品，也能从作品继续查到相关歌曲。</p></div><a class="living-textlink" href="#/works">全部作品 ↗</a></div>' +
        '<div class="living-release-grid">' + releases.map(function(a){return '<a class="living-release" href="#/album/' + encodeURIComponent(a.key) + '"><div><img src="' + safe(V.coverSrc ? V.coverSrc(a.key,480) : '') + '" alt="' + safe(a.name) + ' 封面" loading="lazy" decoding="async"' + (V.imgFail || '') + '><span>' + safe(a.year || '') + '</span></div><b>' + safe(a.name) + '</b><small>' + safe(a.jp || '') + '</small></a>';}).join('') + '</div>' +
        '<div class="living-song-strip"><div><small>SONG INDEX / SELECTED</small><h3>曲库里的几首歌</h3><p>统计数字来自已收录资料；逐场覆盖范围以档案说明为准。</p></div><div class="living-song-list">' + featuredSongs.map(function(s,i){return '<button type="button" data-act="song" data-name="' + safe(s.name) + '"><i>0' + (i+1) + '</i><b>' + safe(s.name) + '</b><span>' + safe(s.plays) + ' 次</span><em>↗</em></button>';}).join('') + '</div></div>' +
      '</section>' +
      '<section class="living-journal"><div class="wrap"><div class="living-section__head"><div><small>03 / JOURNAL & UPDATES</small><h2>最近补进来的资料</h2><p>这里合并显示官网资讯、公开动态、媒体报道和本站更新。原文日期与本站更新日期不会混在一起。</p></div><a class="living-textlink" href="#/record">查看全部记录 ↗</a></div>' +
      '<div class="living-recent-list" aria-label="最近更新">' + recent.map(function(item){return '<article class="living-recent"><div class="living-recent__meta"><time datetime="' + safe(item.date) + '">' + safe(fmt(item.date)) + '</time><span>' + safe(item.label) + '</span></div><div class="living-recent__body"><b>' + (item.external ? '<a href="' + safe(item.href) + '" target="_blank" rel="noopener noreferrer">' + safe(item.title) + '</a>' : '<a href="' + safe(item.href) + '">' + safe(item.title) + '</a>') + '</b><p>' + safe(item.desc) + '</p></div><a class="living-recent__go" href="' + safe(item.href) + '"' + (item.external ? ' target="_blank" rel="noopener noreferrer"' : '') + ' aria-label="打开：' + safe(item.title) + '">↗</a></article>';}).join('') + '</div>' +
      '<div class="living-freshness">' + fresh.map(function(item){return '<div><small>' + safe(item[0]) + '</small><b>' + safe(fmt(item[1])) + '</b></div>';}).join('') + '</div>' +
      '<div class="living-journal__links"><a href="#/record/x">X 公开动态 · ' + xposts.length + ' 条 ↗</a><a href="#/natalie">ナタリー报道索引 · ' + (window.YZ_NATALIE ? window.YZ_NATALIE.articleCount : '') + ' 篇 ↗</a><a href="#/updates">查看本站更新日志 ↗</a></div></div></section>' +
      '<section class="living-personal wrap"><div><small>YOUR OWN ARCHIVE / RECEIPT WORKSHOP</small><h2>把看过的现场记下来。</h2><p>把自己看过的场次加入记录，也可以制作一张纪念小票。选择只保存在当前浏览器里，可以随时导出备份。</p><div class="living-actions"><a class="living-button living-button--primary" href="#/my">打开我的现场记录 ↗</a><a class="living-button" href="#/ticket">制作我的小票 ↗</a><a class="living-button" href="#/studio">档案工作台 ↗</a></div></div><div class="living-personal__paper"><span>MY LIVE RECEIPT</span><b>KEEP<br>THE NIGHT.</b><i>YOUR MEMORY, YOUR ARCHIVE.</i><small>LOCAL · PRIVATE · PERSONAL</small></div></section>' +
      '<section class="living-about"><div class="wrap"><div><small>ABOUT THIS ARCHIVE</small><h2>资料从哪里来</h2></div><p>这是一个非官方粉丝档案项目，与艺人本人、事务所及唱片公司无关。资料根据公开页面整理，能逐场核对的曲序与参考歌单会分开标注。个人收藏和小票设置只保存在当前浏览器；图片及其他素材的版权归各自权利人所有。</p><a href="#/more">数据来源、口径与项目说明 ↗</a></div></section>';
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