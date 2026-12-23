/* v7 home page — 首页 */
(function () {
  'use strict';
  const V7 = window.V7;
  const { $, $$, esc, fmt, yr, uniq, art, toast, state, SHOWS, BY_ID, ALBUMS, SONGS, SONG_SHOWS, NEWS, XPOSTS, XACC, XDATA, MVS, ALL_TOURS, REF_TOURS, TOUR_BY_NAME, CITY_COORD, VEN, ADD, stats, GHOST_SHOWS, WORLD_SHOWS, YEARS, GHOST_NAME, WORLD_NAME, LAND , opt, optAll, coverSrc, imgFail, num, setlistHTML, mvFor, openShow, openAlbum, openSong, openCity, togglePick, catName , CAT_NAME, newsRow, newsListHTML, xPostCard, xListHTML, mediaHTML, visualHTML, linksHTML, UPDATES, compareHTML, tourKey, tourSets, reportSet, drawReport, reportHTML, extraHTML, aboutHTML, ticketPicked, tkFilter, tkRows, tkTabs, tkDraw, tkRender, backupExport, backupImport, localClear, longPreview, canvasBlob, downloadBlob, exportSel, fldVal, archiveHTML, songTable, liveFiltered, regionSVG, mapSVG, venuesHTML, JP_CITIES, EA_CITIES } = V7;
  const P = V7.page = V7.page || {};
  const A = V7.after = V7.after || {};

  /* ───────── home ───────── */

  function newsImg(n, sizes) {
    if (!n || !n.image) return '';
    const src = esc(n.image);
    if (Array.isArray(n.resp) && n.resp.length) {
      const base = esc(String(n.image).replace(/\.jpg$/, ''));
      const cand = n.resp.map(w => base + '-' + w + '.webp ' + w + 'w').join(',');
      return '<img src="' + src + '" srcset="' + cand + '" sizes="' + esc(sizes) + '" alt="' + esc(n.title || '资讯配图') + '" loading="lazy" decoding="async"' + imgFail + '>';
    }
    return '<img src="' + src + '" alt="' + esc(n.title || '资讯配图') + '" loading="lazy" decoding="async"' + imgFail + '>';
  }

  function newsCard(n) { return  '<a class="ncard" href="#/post/' + encodeURIComponent(n.id) + '">' +
      '<div class="ncard__img' + (n.image ? '' : ' noimg') + '">' + (n.image ? newsImg(n, '(max-width:640px) 92vw, (max-width:1100px) 46vw, 360px') : '') + '</div>' +
      '<div class="ncard__b"><div class="ncard__d"><span>' + fmt(n.date) + '</span><span class="tag">' + esc(catName(n.cat)) + '</span></div>' +
      '<h3>' + esc(n.title) + '</h3><p>' + esc(n.summary || '') + '</p>' +
      '<div class="ncard__tags">' + (n.tags || []).map(t => '#' + esc(t)).join(' ') + '</div></div></a>'; }

  /* ───── X 近況（官网资讯之外的另一条线，安静地占一格） ───── */
  function xAva(acct) {
    return '<span class="xava xava--' + esc(acct) + '" aria-hidden="true">' + (acct === 'reissuerecords' ? '绒' : '米') + '</span>';
  }
  function xMiniCard(p) {
    const a = XACC[p.acct] || { name: p.acct, handle: p.acct };
    return '<a class="xmini" href="' + esc(p.url) + '" target="_blank" rel="noopener">' +
      '<span class="xmini__hd">' + xAva(p.acct) + '<span class="xmini__who"><b>' + esc(a.name) + '</b><span>@' + esc(a.handle) + (a.role ? ' · ' + esc(a.role) : '') + '</span></span><time>' + fmt(p.date) + '</time></span>' +
      '<span class="xmini__zh">' + esc(p.zh || p.text) + '</span>' +
      '<span class="xmini__g">' + (p.tags || []).slice(0, 2).map(t => '#' + esc(t)).join(' ') + ' ↗</span></a>';
  }
  function xHomeStrip() {
    const list = XPOSTS.slice(0, 3);
    if (!list.length) return '';
    return '<div class="xstrip" aria-label="X 官方账号最近动态">' +
      '<div class="xstrip__hd"><span class="xstrip__k" aria-hidden="true">X</span><span class="xstrip__t">官方账号在 X 上说了什么</span>' +
      '<span class="xstrip__s">@hachi_08 本人 · @reissuerecords 公式 / 绒绒</span>' +
      '<a class="sec__more" href="#/record/x">全部 ' + XPOSTS.length + ' 条 →</a></div>' +
      '<div class="xstrip__list">' + list.map(xMiniCard).join('') + '</div></div>';
  }

  function updatesHome() {
    const u = (UPDATES || [])[0];
    if (!u) return '';
    return '<section class="paper sec sec--upd"><div class="wrap"><a class="updline" href="#/updates">' +
      '<span class="updline__k">UPDATES</span><span class="updline__d">' + fmt(u.date) + '</span>' +
      '<span class="updline__t">' + esc(u.title || '') + '</span><span class="updline__more">更新日志 →</span></a></div></section>';
  }

  function newsHome() {
    const latest = NEWS.slice(0, 9);
    const feat = latest.slice(0, 2);
    const rest = latest.slice(2, 9);
    const cats = [['release', '发行'], ['tour', '巡演'], ['media', '媒体'], ['interview', '采访'], ['goods', '周边']];
    const counts = {};
    NEWS.forEach(n => { counts[n.cat] = (counts[n.cat] || 0) + 1; });
    const topId = NEWS[0] ? '#/post/' + encodeURIComponent(NEWS[0].id) : '#/record';
    return '' +
      '<section class="paper sec sec--news" id="news"><div class="wrap sec__in">' +
        '<div class="sec__head"><div><div class="sec__jp">RECORD</div><h2>最近在发生什么</h2>' +
        '<p class="sec__p">官网公开的近况：发行、巡演、电视与媒体。<span class="sec__upd">更新至 2026-12-16 · 共 ' + NEWS.length + ' 条</span></p></div>' +
        '<a class="sec__more" href="#/record">全部记录 →</a></div>' +
        '<div class="newsfeat">' +
          '<div class="newsgrid newsgrid--feat">' + feat.map(newsCard).join('') + '</div>' +
          '<aside class="newslist" aria-label="最新资讯">' +
            '<div class="newslist__hd"><span>最新</span><span>LATEST</span></div>' +
            '<ul>' + rest.map(n => '<li><a href="#/post/' + encodeURIComponent(n.id) + '">' +
              '<span class="nl__d">' + fmt(n.date) + '</span>' +
              '<span class="nl__t">' + esc(n.title) + '</span>' +
              '<span class="nl__c">' + esc(catName(n.cat)) + '</span></a></li>').join('') + '</ul>' +
            '<div class="newslist__cats">' + cats.map(([k, l]) => '<a href="#/record/' + k + '">' + l + ' <b>' + (counts[k] || 0) + '</b></a>').join('') + '</div>' +
          '</aside>' +
        '</div>' +
        xHomeStrip() +
      '</div></section>';
  }

  P.home = function () {
    const latestShow = SHOWS[0];
    const top = SONGS.slice(0, 6);
    const oldest = SONGS.filter(x => x.last).slice().sort((a, b) => a.last < b.last ? -1 : 1).slice(0, 5);
    const albs = ALBUMS.filter(a => a.date).slice().sort((a, b) => a.date < b.date ? 1 : -1).slice(0, 4);
    const TL = ((window.YZ && window.YZ.timeline) || []);
    const hotTours = ALL_TOURS.slice(0, 6);
    const marq = 'ライブ・レシート <i>◆</i> 米津玄師 <i>◆</i> AFTERGLOW ARCHIVE <i>◆</i> LIVE RECEIPT <i>◆</i> 歌と現場と街の記憶 <i>◆</i> ';
    const showRow = s => {
      const n = (s.s || []).length + (s.e || []).length;
      return '<a class="v8-show" href="#/show/' + encodeURIComponent(s.id) + '">' +
        '<span class="v8-show__d">' + fmt(s.d) + '<small>' + esc(s.w || '') + ' ' + esc(s.time || '') + '</small></span>' +
        '<span class="v8-show__v">' + esc(s.v) + '<small>' + esc(s.city || '') + ' · ' + esc(s.tour || '') + '</small></span>' +
        '<span class="v8-show__c"><b>' + n + ' 曲</b>' + esc(s.status || '') + '</span></a>';
    };
    const tourRow = t => '<button class="v8-tour" type="button" data-act="tour" data-key="' + esc(t.name) + '">' +
      '<b>' + esc(t.name) + '</b><span>' + esc(String(t.year || '')) + ' · ' + ((t.shows || []).length ? (t.shows || []).length + ' 场' : '参考歌单') + ' →</span></button>';
    return '' +
      '<section class="v8-hero" id="hero">' +
        '<div class="wrap v8-hero__in">' +
          '<div class="v8-hero__copy">' +
            '<div class="v8-kicker">LIVE RECEIPT · AFTERGLOW ARCHIVE · 2010–2026</div>' +
            '<h1 class="v8-h1"><small>Kenshi Yonezu / Live Receipt</small>AFTERGLOW<i>夜行档案馆 ／ ライブ・レシート</i></h1>' +
            '<div class="v8-rule"></div>' +
            '<p class="v8-lead">米津玄师非官方现场档案馆。听过的歌、去过的城市、<b>站在身边的那个人</b>——都收进一张能存下来的纸里。<br>2010 年至今的巡演、场次、曲序、唱片与公开资讯，按来源一条条整理在这里。</p>' +
            '<div class="v8-cta"><a class="btn btn--shu" href="#/live">EXPLORE LIVE／翻开现场 <span>→</span></a><a class="btn btn--ghost" href="#/ticket">CREATE RECEIPT／做一张小票</a><a class="btn btn--ghost" href="#/my">MY RECORD／我的记录</a></div>' +
            '<div class="v8-search" role="search"><label><span aria-hidden="true">⌕</span><input id="hero-q" type="search" placeholder="搜现场、曲名、巡演、场馆、资讯…" autocomplete="off" aria-label="搜索现场、曲名、巡演、场馆或资讯"></label><button class="btn btn--shu btn--sm" type="button" data-act="hero-search">搜索</button></div>' +
            (NEWS[0] ? '<a class="hero__news" href="#/post/' + encodeURIComponent(NEWS[0].id) + '"><span class="hero__news-k">NEWS</span><span>' + fmt(NEWS[0].date) + '</span><span class="hero__news-t">' + esc(NEWS[0].title) + '</span><span>→</span></a>' : '') +
            '<a class="hero__news hero__news--nat" href="#/natalie"><span class="hero__news-k">NATALIE</span><span>' + (window.YZ_NATALIE ? window.YZ_NATALIE.articleCount + ' 篇报道 · ' + window.YZ_NATALIE.imageCount + ' 枚官图' : '官方报道与全部官图') + '</span><span class="hero__news-t">ナタリー官图专栏</span><span>→</span></a>' +
            '<div class="v8-meta"><span><b>' + stats.shows + '</b> 场公演</span><span><b>' + stats.tours + '</b> 轮巡演 / 活动</span><span><b>' + stats.rec + '</b> 场逐曲记录</span><span><b>' + stats.songs + '</b> 首收录曲目</span></div>' +
          '</div>' +
          '<div class="v8-art">' +
            '<div class="v8-moon" aria-hidden="true"></div>' +
            '<div class="v8-art__cat" aria-hidden="true">' + art('cat', { w: 150 }) + '</div>' +
            '<div class="v8-art__ghost" aria-hidden="true">' + art('ghost', { w: 96 }) + '</div>' +
            '<div class="v8-art__canvas"><canvas id="hero-rc" role="img" aria-label="小票示例"></canvas></div>' +
            (latestShow ? '<a class="v8-latest" href="#/show/' + encodeURIComponent(latestShow.id) + '"><span class="v8-latest__n">' + num(SHOWS.length) + '</span><span><span class="v8-latest__d">LATEST ARCHIVE · ' + fmt(latestShow.d) + '</span><br><span class="v8-latest__t">' + esc(latestShow.v) + '</span><br><span class="v8-latest__s">' + esc(latestShow.tour || '') + ' · ' + esc(latestShow.city || '') + '</span></span></a>' : '') +
          '</div>' +
        '</div>' +
        '<div class="v8-scroll" aria-hidden="true">SCROLL ↓</div>' +
      '</section>' +
      '<div class="v8-marq marq" aria-hidden="true"><div class="marq__t">' + marq + marq + '</div></div>' +
      '<section class="paper v8-stats"><div class="wrap"><div class="stats">' +
        [['shows', '场公演', '公开可查的全部场次'], ['tours', '轮巡演 / 活动', '含世界巡演、单独公演'], ['rec', '场逐场曲序', '有逐场曲序的场次'], ['songs', '首收录曲目', '曲库里能查到的歌'], ['venues', '个逐曲场馆', '有逐场曲序的 ' + stats.rec + ' 场涉及']]
          .map(([k, l, d]) => '<div class="stat"><b>' + stats[k] + '</b><span>' + l + '</span><em>' + d + '</em></div>').join('') +
      '</div><p class="stats-note">统计读取自站内数据：到 2026-12-17 为止公开可查的公演共 ' + stats.shows + ' 场；其中 ' + stats.rec + ' 场有逐场曲序（2026 GHOST 与 2025 WORLD TOUR），其余按巡演收录「基本セットリスト」，标为参考。曲库里的「場次」只统计这 ' + stats.rec + ' 场，参考歌单不混算为逐场记录。</p></div></section>' +

      (V7.natalieHome ? V7.natalieHome() : '') +

      '<section class="paper v8-sec v8-reveal" id="recent"><div class="wrap">' +
        '<div class="sec__head"><div><div class="sec__jp">LIVE ARCHIVE · RECENT</div><h2>最近收录的现场</h2><p class="sec__p">逐场曲序与演出信息；点进去看完整歌单、来源和相邻场次。</p></div><a class="sec__more" href="#/live">现场年鑑 →</a></div>' +
        '<div class="v8-grid2">' +
          '<div class="v8-live-list">' + SHOWS.slice(0, 5).map(showRow).join('') + '</div>' +
          '<aside class="v8-tourpanel"><div class="v8-kicker">TOURS · 巡演展览</div><h3>按巡演走一遍现场</h3><div class="v8-tour__meta">' + stats.tours + ' 轮巡演 / 活动 · 点一轮进入现场年鑑<br>参考歌单会标注「参考」，不会算成逐场曲序。</div><div class="v8-tourstack">' + hotTours.map(tourRow).join('') + '</div></aside>' +
        '</div>' +
      '</div></section>' +

      '<section class="paper v8-sec v8-reveal" id="works-pick"><div class="wrap">' +
        '<div class="sec__head"><div><div class="sec__jp">WORKS · 唱片展览</div><h2>作品精选</h2><p class="sec__p">米津玄師自己画的封面，和封面里的故事。完整唱片目录在作品页。</p></div><a class="sec__more" href="#/works">进入作品展览馆 →</a></div>' +
        '<div class="v8-albs">' + albs.map(a => '<a class="v8-alb" href="#/works">' +
          '<div class="v8-alb__cv"><span class="v8-alb__yr">' + esc(a.year || '') + '</span><img src="' + coverSrc(a.key, 480) + '" alt="' + esc(a.name) + ' 封面" loading="lazy"' + imgFail + '></div>' +
          '<h3>' + esc(a.name) + '</h3><p>' + esc(a.jp || '') + '</p><span class="v8-alb__tag">' + (a.count || (a.songs || []).length) + ' 曲 · ' + (a.date || a.year || '') + '</span></a>').join('') + '</div>' +
      '</div></section>' +

      '<section class="paper v8-sec v8-reveal" id="songs-pick"><div class="wrap">' +
        '<div class="sec__head"><div><div class="sec__jp">SONGS · 音乐数据库</div><h2>曲库统计与长时间未唱</h2><p class="sec__p">演奏次数来自 ' + stats.shows + ' 场公开汇总，逐场记录只覆盖 ' + stats.rec + ' 场。</p></div><a class="sec__more" href="#/songs">进曲库探索 →</a></div>' +
        '<div class="v8-grid2">' +
          '<div><div class="v8-songstats"><div class="v8-statmini"><b>' + stats.songs + '</b><span>收录曲目</span></div><div class="v8-statmini"><b>' + SONGS[0].plays + '</b><span>最高现场次数 · ' + esc(SONGS[0].name) + '</span></div><div class="v8-statmini"><b>' + stats.rec + '</b><span>逐场有歌单的场次</span></div></div>' +
          '<div class="v8-songlist">' + top.map((s, i) => '<button class="v8-song" type="button" data-act="song" data-name="' + esc(s.name) + '"><i>' + num(i + 1) + '</i><span><b>' + esc(s.name) + '</b><em>' + esc(s.albums.join(' / ')) + ' · 逐曲 ' + (s.liveCount || 0) + ' 场</em></span><span class="v8-song__n">' + s.plays + ' 次</span></button>').join('') + '</div></div>' +
          '<aside><h3 style="font:400 16px/1.4 var(--serif);letter-spacing:.06em;margin-bottom:10px">长时间未演唱的曲目</h3><div class="v8-songlist">' + oldest.map(s => '<button class="v8-song" type="button" data-act="song" data-name="' + esc(s.name) + '"><i>—</i><span><b>' + esc(s.name) + '</b><em>最近一次 ' + fmt(s.last || '') + '</em></span><span class="v8-song__n">' + s.plays + ' 次</span></button>').join('') + '</div><p class="v8-note" style="margin-top:12px">「长时间未唱」按公开汇总的最近一次演奏日期排序。数字只是记录，不代表不会再唱。</p><a class="btn btn--sm btn--ghost" href="#/songs" style="margin-top:10px">查看全部曲库 →</a></aside>' +
        '</div>' +
      '</div></section>' +

      newsHome() + updatesHome() +

      '<section class="night v8-sec v8-reveal" id="ticket"><div class="wrap v8-ticket">' +
        '<div><div class="v8-kicker">RECEIPT WORKSHOP · 小票工房</div><h2>你去过的那几场，<br>收进一张纸里。</h2>' +
        '<p>勾选看过的公演，小票会按你的名字长出来：年份、城市、唱过的歌、站过的场馆。支持热敏纸、演出纪念票、档案收藏卡与年度回忆长票，可调纸张、主题色、落款与导出倍率。数据只存在这台设备上，不会被上传。</p>' +
        '<div class="v8-cta"><a class="btn btn--shu" href="#/ticket">打开小票工房 →</a><a class="btn btn--ghost" href="#/more">更多工具 / 年报</a></div></div>' +
        '<div class="v8-ticket__visual"><canvas id="teaser-rc" role="img" aria-label="小票示例"></canvas></div>' +
      '</div></section>' +

      '<section class="paper v8-sec v8-reveal" id="timeline"><div class="wrap">' +
        '<div class="sec__head"><div><div class="sec__jp">MUSIC TIMELINE · 创作时间线</div><h2>从ハチ到米津玄師</h2><p class="sec__p">一个人用两个名字写歌的时间线。</p></div><a class="sec__more" href="#/more/about">关于这份档案 →</a></div>' +
        '<div class="v8-timeline">' + TL.map(x => '<div class="v8-tl"><b>' + esc(x.y) + '</b><h3>' + esc(x.t) + '</h3><p>' + esc(x.b) + '</p></div>').join('') + '</div>' +
      '</div></section>' +

      '<section class="paper v8-sec v8-reveal" id="sources"><div class="wrap v8-sources">' +
        '<div><h3>关于这份档案</h3><p>这是米津玄師的非官方粉丝档案站，不是官方，也和本人、所属事务所、Sony Music、REISSUE RECORDS 及任何官方商店没有关系。站内数据只做记录和整理，曲目现场次数来自公开汇总，逐场曲序只统计有来源的场次，参考歌单一律标明「参考」，不会伪装成逐场确认。</p><p>这是一个纯静态站：没有后端，不上传你的勾选、收藏或小票；这些只保存在本机 localStorage，可随时导出备份或导入到另一台设备。</p></div>' +
        '<div><h3>数据来源与日期</h3><ul>' +
          '<li>巡演与逐场曲序 <span>OTO SQUARE（makeitmetal.jp）</span></li>' +
          '<li>唱片 / 单曲 / 封面 <span>REISSUE RECORDS · Apple Music</span></li>' +
          '<li>公开资讯与影像 <span>官网 · 官方 YouTube · X</span></li>' +
          '<li>最近收录场次 <span>' + (latestShow ? fmt(latestShow.d) + ' ' + esc(latestShow.v) : '—') + '</span></li>' +
          '<li>数据规模 <span>' + stats.shows + ' 公演 · ' + stats.rec + ' 逐场歌单 · ' + stats.songs + ' 曲目</span></li>' +
        '</ul><p class="v8-note" style="margin-top:10px">发现错漏欢迎在 GitHub Issue 留言，或直接查看仓库数据文件。完整来源与核对说明见「更多 → 关于」。</p></div>' +
      '</div></section>';
  };


  A.home = function () {
    const hero = $('#hero');
    const cv = $('#hero-rc');
    if (cv && window.YZReceipt) {
      const picks = [WORLD_SHOWS[0], GHOST_SHOWS[1], GHOST_SHOWS[0]].filter(Boolean);
      window.YZReceipt.draw(cv, { picks, name: 'LIVE RECEIPT', template: 'receipt', attach: false, setMode: 'cut' });
    }
    const tcv = $('#teaser-rc');
    if (tcv && window.YZReceipt) {
      const picks = [WORLD_SHOWS[0], GHOST_SHOWS[1], GHOST_SHOWS[0]].filter(Boolean);
      window.YZReceipt.draw(tcv, { picks, name: 'YONEZU FAN', template: 'receipt', attach: false, setMode: 'cut' });
    }
    if (hero) {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      hero.addEventListener('pointermove', e => {
        const r = hero.getBoundingClientRect();
        const mx = ((e.clientX - r.left) / r.width - .5) * 2;
        const my = ((e.clientY - r.top) / r.height - .5) * 2;
        hero.style.setProperty('--mx', mx.toFixed(3));
        hero.style.setProperty('--my', my.toFixed(3));
      });
      hero.addEventListener('pointerleave', () => {
        hero.style.setProperty('--mx', '0');
        hero.style.setProperty('--my', '0');
      });
    }
  };


  Object.assign(V7, { newsImg, newsCard, xAva, xMiniCard, xHomeStrip, newsHome, updatesHome, catName });
})();
