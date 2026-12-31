/* LIVE RECEIPT V11 — NOCTURNE visual system and editorial home. */
(function () {
  'use strict';
  function boot() {
    const V = window.V7;
    if (!V) return;
    const P = V.page || (V.page = {});
    const esc = V.esc || (x => String(x == null ? '' : x));
    const fmt = V.fmt || (x => String(x || '').replace(/-/g, '.'));
    const shows = (V.SHOWS || []).slice().sort((a, b) => String(b.d || '').localeCompare(String(a.d || '')));
    const songs = V.SONGS || [];
    const albums = V.ALBUMS || [];
    const tours = V.ALL_TOURS || [];
    const news = V.NEWS || [];
    const xposts = V.XPOSTS || [];
    const updates = V.UPDATES || [];
    const natalie = ((window.YZ_NATALIE || {}).articles || []);
    const stats = V.stats || {};
    const safe = x => esc(String(x == null ? '' : x));
    const latest = shows[0] || null;
    const featuredAlbums = albums.filter(a => a && a.key && a.date).slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 5);
    const topSongs = songs.slice(0, 6);
    const hotTours = tours.slice(0, 4);
    const dateOf = x => String(x && (x.date || x.d) || '');
    const recent = [];
    news.slice(0, 80).forEach(n => recent.push({ date: dateOf(n), label: '官网资讯', title: n.title || '公开资讯', desc: n.summary || '', href: '#/post/' + encodeURIComponent(n.id || ''), external: false, rank: 1 }));
    xposts.slice(0, 80).forEach(x => recent.push({ date: dateOf(x), label: 'X 公开动态', title: String(x.text || '').replace(/\s+/g, ' ').trim().slice(0, 76) || '公开动态', desc: x.zh || '', href: x.url || '#/record/x', external: !!x.url, rank: 2 }));
    natalie.slice(0, 80).forEach(a => recent.push({ date: dateOf(a), label: 'ナタリー报道', title: a.title || '媒体报道', desc: a.desc || '', href: a.url || '#/natalie', external: !!a.url, rank: 3 }));
    updates.forEach(u => recent.push({ date: dateOf(u), label: '本站更新', title: u.title || '档案更新', desc: (u.items || []).slice(0, 2).join('；'), href: '#/updates', external: false, rank: 4 }));
    recent.sort((a, b) => b.date.localeCompare(a.date) || a.rank - b.rank);
    const latestBy = list => (list || []).map(dateOf).filter(Boolean).sort().slice(-1)[0] || '—';
    const cover = key => V.coverSrc ? V.coverSrc(key, 960) : '';
    const imageFail = V.imgFail || '';

    function home() {
      const albumHero = featuredAlbums.find(a => a.key === 'lost-corner') || featuredAlbums[0];
      const heroImage = albumHero ? cover(albumHero.key) : '';
      const showHref = latest ? '#/show/' + encodeURIComponent(latest.id) : '#/live';
      const showTracks = latest ? (latest.s || []).length + (latest.e || []).length : 0;
      const releaseHtml = featuredAlbums.map((a, i) =>
        '<a class="n11-release" href="#/album/' + encodeURIComponent(a.key) + '">' +
          '<div class="n11-release__art"><img src="' + safe(cover(a.key)) + '" alt="' + safe(a.name) + ' 封面" loading="lazy" decoding="async"' + imageFail + '><span>0' + (i + 1) + '</span></div>' +
          '<b>' + safe(a.name) + '</b><small>' + safe(a.jp || '') + '</small><em>' + safe(a.date || a.year || '') + '</em>' +
        '</a>').join('');
      const songHtml = topSongs.map((s, i) =>
        '<button class="n11-song" type="button" data-act="song" data-name="' + safe(s.name) + '"><i>0' + (i + 1) + '</i><span><b>' + safe(s.name) + '</b><small>' + safe((s.albums || []).slice(0, 2).join(' / ')) + '</small></span><strong>' + safe(s.plays || 0) + '<small>次</small></strong><em>↗</em></button>').join('');
      const recentHtml = recent.slice(0, 5).map((item, i) =>
        '<article class="n11-entry"><span class="n11-entry__no">0' + (i + 1) + '</span><div><small>' + safe(item.label) + ' · ' + safe(fmt(item.date)) + '</small><b>' + (item.external ? '<a href="' + safe(item.href) + '" target="_blank" rel="noopener noreferrer">' + safe(item.title) + '</a>' : '<a href="' + safe(item.href) + '">' + safe(item.title) + '</a>') + '</b><p>' + safe(item.desc) + '</p></div><span class="n11-entry__arrow">↗</span></article>').join('');
      const tourHtml = hotTours.map((t, i) =>
        '<a class="n11-tour" href="#/tour/' + encodeURIComponent(t.id || t.name || '') + '"><span>0' + (i + 1) + ' / ' + safe(t.year || '') + '</span><b>' + safe(t.name || '巡演档案') + '</b><small>' + (t.ref ? '参考歌单' : ((t.shows || []).length + ' 场逐场记录')) + '</small><i>↗</i></a>').join('');
      return '' +
      '<section class="n11-cover" aria-labelledby="n11-title">' +
        '<div class="n11-cover__grid" aria-hidden="true"></div><div class="n11-cover__orb n11-cover__orb--a" aria-hidden="true"></div><div class="n11-cover__orb n11-cover__orb--b" aria-hidden="true"></div>' +
        '<div class="wrap n11-cover__inner"><div class="n11-cover__copy">' +
          '<div class="n11-eyebrow"><span>NOCTURNE ARCHIVE</span><i></i><span>UNOFFICIAL FAN PROJECT</span></div>' +
          '<p class="n11-kana">夜が明けても、残るもの。</p>' +
          '<h1 id="n11-title">LIVE<br><em>RECEIPT</em></h1>' +
          '<p class="n11-subtitle">米津玄师现场与作品档案</p>' +
          '<p class="n11-intro">把一场演出、一张唱片和一首歌留下的线索，慢慢整理在这里。可以从巡演进入某个夜晚，也可以从熟悉的旋律，找到它出现过的地方。</p>' +
          '<div class="n11-actions"><a class="n11-btn n11-btn--light" href="#/live">翻开现场年鉴 <span>↗</span></a><a class="n11-btn n11-btn--line" href="#/works">浏览音乐作品 <span>↗</span></a></div>' +
          '<form class="n11-search" role="search" onsubmit="return false"><span aria-hidden="true">⌕</span><input id="hero-q" type="search" placeholder="搜索歌曲、巡演、场馆或公开记录…" aria-label="搜索档案"><button type="button" data-act="hero-search">开始查找 ↗</button></form>' +
        '</div><div class="n11-cover__visual"><div class="n11-visual-label">ARCHIVE OBJECT / 001</div><div class="n11-vinyl"><div class="n11-vinyl__groove"></div><div class="n11-vinyl__label">LR<span>11</span></div></div>' +
          (heroImage ? '<div class="n11-sleeve"><img src="' + safe(heroImage) + '" alt="' + safe(albumHero.name) + ' 专辑封面"' + imageFail + '></div>' : '<div class="n11-sleeve n11-sleeve--empty">LIVE<br>RECEIPT</div>') +
          '<div class="n11-visual-caption"><b>THE NIGHT<br>REMAINS.</b><span>2010 — 2026<br>YONEZU KENSHI</span></div><div class="n11-visual-index">音楽と記憶を、ここに。</div></div></div>' +
        '<div class="wrap n11-cover__foot"><span>米津玄师 · 非官方粉丝档案</span><span>SCROLL TO EXPLORE ↓</span><span>EDITION 11 / NOCTURNE</span></div>' +
      '</section>' +
      '<section class="n11-ledger"><div class="wrap n11-ledger__grid">' +
        '<div><small>LIVE ARCHIVE</small><b>' + safe(stats.shows || shows.length) + '</b><span>巡演汇总公演</span></div>' +
        '<div><small>TOUR INDEX</small><b>' + safe(stats.tours || tours.length) + '</b><span>巡演与活动</span></div>' +
        '<div><small>SONG INDEX</small><b>' + safe(stats.songs || songs.length) + '</b><span>曲库收录曲目</span></div>' +
        '<div><small>SETLIST FILES</small><b>' + safe(stats.rec || shows.length) + '</b><span>逐场曲序记录</span></div>' +
      '</div><p class="wrap n11-ledger__note">资料口径：公演汇总与逐场曲序不是同一统计范围。未能逐场核对的巡演会标注为参考歌单，不会当作已确认曲序。</p></section>' +
      '<section class="n11-section wrap"><header class="n11-section__head"><div><small>01 / FIND YOUR WAY</small><h2>从这里开始。</h2><p>想查哪一部分，直接进入对应的档案。</p></div><span>FOUR WAYS<br>INTO THE ARCHIVE ↘</span></header>' +
        '<div class="n11-doors"><a class="n11-door n11-door--live" href="#/live"><span>01 / LIVE</span><b>现场年鉴</b><p>按巡演、年份和城市查找公演。逐场曲序、参考歌单和场馆资料各自标明。</p><i>进入现场档案 ↗</i><em>夜</em></a>' +
          '<a class="n11-door n11-door--works" href="#/works"><span>02 / WORKS</span><b>音乐作品</b><p>专辑、单曲、合作与发行版本。从一张唱片继续认识它的曲目。</p><i>浏览作品目录 ↗</i><em>音</em></a>' +
          '<a class="n11-door n11-door--songs" href="#/songs"><span>03 / SONGS</span><b>歌曲索引</b><p>查歌曲所属作品、汇总演唱次数，以及本站已经收录的现场记录。</p><i>打开曲库 ↗</i><em>歌</em></a>' +
          '<a class="n11-door n11-door--journal" href="#/record"><span>04 / JOURNAL</span><b>公开记录</b><p>官网公告、公开账号动态与媒体报道，尽可能保留原始出处。</p><i>查看公开记录 ↗</i><em>録</em></a></div></section>' +
      '<section class="n11-latest"><div class="wrap n11-latest__inner"><div><small>02 / THE LIVE INDEX</small><h2>每一场现场，<br>都有自己的位置。</h2><p>从巡演年鉴进入具体场次，查看日期、城市、场馆、曲序状态与来源。这里会把已经逐场收录的资料，与尚以参考歌单整理的历史巡演分开。</p><a class="n11-inline-link" href="#/live">打开现场年鉴 ↗</a></div>' +
        '<a class="n11-show" href="' + showHref + '"><span class="n11-show__top">LATEST FILE <i>NO. ' + safe(String(shows.length).padStart(3, '0')) + '</i></span><div class="n11-show__date">' + safe(latest ? fmt(latest.d) : 'LIVE ARCHIVE') + '</div><b>' + safe(latest ? latest.v : '现场档案') + '</b><span>' + safe(latest ? [latest.city, latest.tour].filter(Boolean).join(' · ') : '浏览全部公演') + '</span><div class="n11-show__bottom"><strong>' + safe(showTracks) + ' TRACKS</strong><i>查看这场记录 ↗</i></div></a></div>' +
        '<div class="wrap n11-tour-list">' + tourHtml + '</div></section>' +
      '<section class="n11-section wrap n11-music"><header class="n11-section__head"><div><small>03 / MUSIC OBJECTS</small><h2>唱片与歌曲。</h2><p>从作品的封面和曲目，进入音乐档案的另一条路径。</p></div><a class="n11-inline-link" href="#/works">查看全部作品 ↗</a></header>' +
        '<div class="n11-release-grid">' + releaseHtml + '</div>' +
        '<div class="n11-song-panel"><div><small>SONG INDEX / SELECTED</small><h3>被反复听见的歌。</h3><p>现场次数来自站内收录的公开汇总；逐场记录覆盖范围另行标注。</p><a class="n11-inline-link" href="#/songs">进入完整曲库 ↗</a></div><div class="n11-song-list">' + songHtml + '</div></div></section>' +
      '<section class="n11-journal"><div class="wrap"><header class="n11-section__head"><div><small>04 / JOURNAL & TRACE</small><h2>最近补进来的记录。</h2><p>把不同来源的公开资料放在同一条时间线上，方便继续追到原文。</p></div><a class="n11-inline-link" href="#/record">查看全部公开记录 ↗</a></header>' +
        '<div class="n11-journal__grid"><div class="n11-recent">' + (recentHtml || '<p>目前没有可展示的近期记录。</p>') + '</div><aside class="n11-freshness"><small>COLLECTION CHECKPOINTS</small><h3>资料日期</h3><div><span>最近收录演出</span><b>' + safe(latest ? fmt(latest.d) : '—') + '</b></div><div><span>官网资讯</span><b>' + safe(fmt(latestBy(news))) + '</b></div><div><span>X 动态</span><b>' + safe(fmt(latestBy(xposts))) + '</b></div><div><span>ナタリー报道</span><b>' + safe(fmt(latestBy(natalie))) + '</b></div><div><span>本站更新</span><b>' + safe(fmt(latestBy(updates))) + '</b></div><a href="#/updates">查看项目更新日志 ↗</a></aside></div>' +
        '<div class="n11-journal__links"><a href="#/record/x">X 公开动态 · ' + safe(xposts.length) + ' 条 ↗</a><a href="#/natalie">ナタリー报道索引 · ' + safe((window.YZ_NATALIE || {}).articleCount || natalie.length) + ' 篇 ↗</a><a href="#/studio">档案工作台 · 数据关系与覆盖情况 ↗</a></div></div></section>' +
      '<section class="n11-personal"><div class="wrap n11-personal__inner"><div><small>05 / YOUR OWN RECEIPT</small><h2>有些夜晚，<br>值得自己留一份。</h2><p>把看过的演出加入个人记录，写下只属于自己的备注，或者制作一张纪念小票。选择保存在当前浏览器，不会上传到网站。</p><div class="n11-actions"><a class="n11-btn n11-btn--light" href="#/my">我的现场记录 ↗</a><a class="n11-btn n11-btn--line" href="#/ticket">制作纪念小票 ↗</a></div></div><div class="n11-personal__ticket"><span>PERSONAL ARCHIVE / LOCAL ONLY</span><b>KEEP<br>THE NIGHT.</b><i>YOUR MEMORY, YOUR RECEIPT.</i><small>LIVE RECEIPT · 2026</small><div class="n11-barcode">▌▌ ▌▌▌ ▌ ▌▌ ▌▌▌ ▌</div></div></div></section>' +
      '<section class="n11-about"><div class="wrap"><div><small>ABOUT THIS ARCHIVE</small><h2>这份档案，<br>也有它的边界。</h2></div><div><p>LIVE RECEIPT 是非官方粉丝整理项目，与米津玄师本人、所属事务所及唱片公司无关。站内资料根据公开来源整理；图片、文字与其他素材的版权归各自权利人所有。本站不将媒体报道图库称为官方授权图库。</p><p>个人记录只保存在当前设备。遇到尚未核实的曲序、日期或来源时，会保留资料状态，不把推测写成事实。</p><a href="#/more">数据来源、统计口径与项目说明 ↗</a></div></div></section>';
    }

    P.home = home;
    if (V.render && !V.__v11wrapped) {
      const previousRender = V.render;
      V.render = function () {
        const result = previousRender.apply(this, arguments);
        document.body.classList.add('v9', 'v11');
        return result;
      };
      V.__v11wrapped = true;
    }
    document.body.classList.add('v9', 'v11');
    const view = document.getElementById('view');
    if (view && view.getAttribute('data-route') === 'home') view.innerHTML = home();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
