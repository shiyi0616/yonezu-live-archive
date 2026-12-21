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
      return '<img src="' + src + '" srcset="' + cand + '" sizes="' + esc(sizes) + '" alt="" loading="lazy" decoding="async"' + imgFail + '>';
    }
    return '<img src="' + src + '" alt="" loading="lazy" decoding="async"' + imgFail + '>';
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
    const latest = NEWS.slice(0, 3);
    const top = SONGS.slice(0, 5);
    const maxC = top[0] ? top[0].plays : 1;
    const marq = 'ライブ・レシート <i>◆</i> 米津玄師 <i>◆</i> LIVE RECEIPT <i>◆</i> 歌と現場と街の記憶 <i>◆</i> ';
    const rooms = [
      ['works', '弐', '作品', 'WORKS', '专辑、单曲、影像，和那些他自己画的封面。', art('halftone', { w: 150, cols: 10, rows: 8, gap: 9 })],
      ['live', '参', '現場', 'LIVE', '按年份翻开的演出记录，和一张张还没标完的地图。', art('pole', { w: 150 })]
    ];
return '' +
      '<section class="hero" id="hero">' +
        '<div class="hero__bg" aria-hidden="true">' +
          '<div class="hero__moon"></div>' +
          '<div class="hero__dust">' + art('dust', { n: 40 }) + '</div>' +
          '<div class="hero__rain">' + art('rain', { w: 400, n: 26 }) + '</div>' +
          '<div class="hero__ht">' + art('halftone', { w: 420, cols: 18, rows: 16, gap: 10 }) + '</div>' +
        '</div>' +
        '<div class="hero__in wrap">' +
          '<div class="hero__copy">' +
            '<div class="hero__kicker">UNOFFICIAL FAN ARCHIVE · 2010–2026</div>' +
            '<h1><small>Kenshi Yonezu / Live Receipt</small>ライブ・レシート</h1>' +
            '<div class="hero__jp"><i></i>米津玄師 非公式 現場の記憶</div>' +
            '<p class="hero__p">听过的歌、去过的城市、<span>站在身边的那个人</span>——都收进一张能存下来的纸里。<br>这里把 2010 年至今的巡演、场次、曲序，和散落在角落里的画，整理在一起。</p>' +
            '<div class="hero__cta"><a class="btn btn--shu" href="#/ticket">做一张自己的小票 <span>→</span></a><a class="btn" href="#/live">翻开现场年鑑</a></div>' +
            '<div class="hero__search" role="search"><label class="hero__search-in"><span aria-hidden="true">⌕</span><input id="hero-q" type="search" placeholder="搜现场、曲名、场馆、资讯…" autocomplete="off" aria-label="搜索现场、曲名、场馆或资讯"></label><button class="btn btn--sm" type="button" data-act="hero-search">搜索</button></div>' +
            (NEWS[0] ? '<a class="hero__news" href="#/post/' + encodeURIComponent(NEWS[0].id) + '"><span class="hero__news-k">NEW</span><span>' + fmt(NEWS[0].date) + '</span><span class="hero__news-t">' + esc(NEWS[0].title) + '</span><span>→</span></a>' : '') +
            '<div class="hero__meta"><span>' + stats.shows + ' 场公演</span><span>' + stats.tours + ' 轮巡演</span><span>' + stats.rec + ' 场逐曲记录</span><span>' + stats.songs + ' 首现场曲目</span></div>' +
          '</div>' +
          '<div class="hero__art">' +
            '<div class="hero__wire" aria-hidden="true">' + art('wires', { w: 1200 }) + '</div>' +
            '<div class="hero__cat" aria-hidden="true">' + art('cat', { w: 150 }) + '</div>' +
            '<div class="hero__ghost" aria-hidden="true">' + art('ghost', { w: 96 }) + '</div>' +
            '<div class="hero__paper"><canvas id="hero-rc" role="img" aria-label="小票示例"></canvas></div>' +
          '</div>' +
        '</div>' +
        '<div class="hero__scroll" aria-hidden="true">SCROLL</div>' +
      '</section>' +
      '<div class="marq" aria-hidden="true"><div class="marq__t">' + marq + marq + '</div></div>' +
      '<section class="paper"><div class="wrap" style="padding-top:46px"><div class="stats">' +
        [['shows', '场公演', '公开可查的全部场次'], ['tours', '轮巡演 / 活动', '含世界巡演、单独公演'], ['rec', '场逐场曲序', '有逐场曲序的场次'], ['songs', '首收录曲目', '曲库里能查到的歌'], ['venues', '个逐曲场馆', '有逐场曲序的 24 场涉及']]
          .map(([k, l, d]) => '<div class="stat"><b>' + stats[k] + '</b><span>' + l + '</span><em>' + d + '</em></div>').join('') +
      '</div><p class="stats-note">到 2026-12-17 为止，公开可查的公演共 161 场；其中 24 场有逐场曲序（2026 GHOST 与 2025 WORLD TOUR），其余按巡演收录「基本セットリスト」，标为参考。曲库里的「場次」也只统计这 24 场。</p></div></section>' +
      newsHome() +
      updatesHome() +
      '<section class="paper sec" style="padding-top:8px"><div class="wrap sec__in">' +
        '<div class="sec__head"><div><div class="sec__jp">ROOMS</div><h2>从哪一间走进去</h2></div><a class="sec__more" href="#/works">全部作品 →</a></div>' +
        '<div class="rooms">' + rooms.map(([href, no, name, en, desc, svg]) =>
          '<a class="room" href="#/' + href + '"><div class="room__art">' + svg + '</div><div class="room__k">' + no + ' / ' + en + '</div><h3>' + name + '</h3><p>' + desc + '</p><span class="room__go">→</span></a>').join('') +
        '</div></div></section>' +
      '<section class="paper sec" style="padding-top:0"><div class="wrap sec__in">' +
        '<div class="sec__head"><div><div class="sec__jp">SONGS</div><h2>被唱得最多的几首</h2><p class="sec__p">按 161 场公演统计的演奏次数，完整列表在曲库。</p></div><a class="sec__more" href="#/songs">进曲库 →</a></div>' +
        '<div class="toplist">' + top.map((s, i) =>
          '<button class="toprow" data-act="song" data-name="' + esc(s.name) + '"><span class="toprow__n">' + num(i + 1) + '</span>' +
          '<span class="toprow__t">' + esc(s.name) + '</span><span class="toprow__c">' + s.plays + ' 次</span>' +
          '<span class="toprow__bar" style="width:' + Math.max(6, Math.round(s.plays / maxC * 100)) + '%"></span></button>').join('') +
      '</div></div></section>' +
      '<section class="night sec"><div class="wrap sec__in"><div class="teaser">' +
        '<div><div class="sec__jp">MY RECEIPT</div><h2>你去过的那几场，<br>收进一张纸里。</h2>' +
        '<p>勾选看过的公演，小票会按你的名字长出来：年份、城市、唱过的歌、站过的场馆。它只留在这台设备上，不会被传到任何地方。</p>' +
        '<a class="btn btn--shu" href="#/ticket">打开小票工房 →</a></div>' +
        '<div class="teaser__receipt"><div class="teaser__cat" aria-hidden="true">' + art('cat', { w: 118 }) + '</div><canvas id="teaser-rc" role="img" aria-label="小票示例"></canvas></div>' +
      '</div></div></section>';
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
