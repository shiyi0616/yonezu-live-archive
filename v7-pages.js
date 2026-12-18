/* ═══════════════════════════════════════════════════════════
   v7 pages — home / works / live / songs
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const V7 = window.V7;
  const { $, $$, esc, fmt, yr, uniq, art, toast, state, SHOWS, BY_ID, ALBUMS, SONGS, SONG_SHOWS, NEWS, XPOSTS, XACC, XDATA, MVS, ALL_TOURS, REF_TOURS, TOUR_BY_NAME, CITY_COORD, VEN, ADD, stats, GHOST_SHOWS, WORLD_SHOWS, YEARS, GHOST_NAME, WORLD_NAME, LAND } = V7;
  const P = V7.page = V7.page || {};
  const A = V7.after = V7.after || {};

  /* ───────── shared bits ───────── */
  const coverSrc = (key, size) => size ? 'img/albums/' + key + '-' + size + '.webp' : 'img/albums/' + key + '.jpg';
  const imgFail = ' onerror="this.onerror=null;this.parentNode.classList.add(\'noimg\');this.remove()"';
  const num = n => String(n).padStart(2, '0');

  function setlistHTML(s) {
    const main = (s.s || []).slice(), enc = (s.e || []).slice();
    const li = (arr, cls) => arr.map((n, i) => '<li class="' + cls + '"><i>' + num(i + 1) + '</i><span>' + esc(n) + '</span></li>').join('');
    return '<div class="sethead"><h4>本編</h4><span>' + main.length + ' 曲</span></div>' +
      '<ol class="setlist">' + li(main, '') + '</ol>' +
      (enc.length ? '<div class="sethead"><h4>アンコール</h4><span>' + enc.length + ' 曲</span></div><ol class="setlist">' + li(enc, 'is-enc') + '</ol>' : '');
  }

  function mvFor(name) {
    return (MVS || []).find(m => m.t === name) || (MVS || []).find(m => name.indexOf(m.t) >= 0) || null;
  }

  /* ───────── overlays ───────── */
  function openShow(id) {
    const s = BY_ID.get(id);
    if (!s) return;
    const picked = state.sel.has(s.id);
    const isEst = s.status === '推定';
    V7.openModal(
      '<div class="ov__k">公演 / ' + esc(s.kind === 'ghost' ? '2026 TOUR / GHOST' : '2025 WORLD TOUR / JUNK') + '</div>' +
      '<h2>' + esc(s.v) + '</h2>' +
      '<div class="ov__sub">' + fmt(s.d) + '（' + esc(s.w || '') + '）' + esc(s.time || '') + ' · ' + esc(s.city) + ' · ' + esc(s.country) + '</div>' +
      '<div class="ov__meta"><span>' + esc(s.tour) + '</span><span>曲序 <b>' + esc(s.status) + '</b></span>' +
      '<span><b>' + (s.s || []).length + '</b> 本編 + <b>' + (s.e || []).length + '</b> 返场</span>' +
      '<span><b>' + ((s.s || []).length + (s.e || []).length) + '</b> 曲</span></div>' +
      setlistHTML(s) +
      (isEst ? '<div class="ov__note">这一场的逐曲顺序来自公开报道与现场记录，其中个别轮换位仍属推定；后续若有更准确的记录会更正。</div>' : '') +
      (s.note ? '<div class="ov__note">' + esc(s.note) + '</div>' : '') +
      '<div class="ov__note">出典：OTO SQUARE（makeitmetal.jp）「米津玄師のライブ・セトリ一覧」。逐场记录以 2026 GHOST 与 2025 WORLD TOUR 为准。</div>' +
      '<div class="ov__acts"><button class="btn btn--fill btn--sm" data-act="pick" data-id="' + s.id + '">' + (picked ? '✓ 已加入小票' : '加入我的小票') + '</button>' +
      '<a class="btn btn--sm btn--ghost" href="#/live">回到年鑑</a></div>', '公演详情'
    );
  }

  function openAlbum(key) {
    const a = ALBUMS.find(x => x.key === key);
    if (!a) return;
    const songs = (a.songs || []).slice().sort((x, y) => (y.c || 0) - (x.c || 0));
    V7.openModal(
      '<div class="ov__k">作品 / ' + esc(a.year || '') + '</div>' +
      '<div style="display:flex;gap:22px;align-items:flex-start;flex-wrap:wrap">' +
      '<div style="flex:0 0 190px;max-width:190px" class="noimg"><img src="' + coverSrc(a.key, 480) + '" alt="' + esc(a.name) + '" style="width:100%;display:block;box-shadow:0 8px 24px rgba(0,0,0,.25)"' + imgFail + '></div>' +
      '<div style="flex:1 1 280px;min-width:0"><h2 style="padding:0">' + esc(a.name) + '</h2>' +
      '<div class="ov__sub">' + esc(a.jp || '') + ' · ' + esc(a.date || a.year || '') + ' · ' + (a.count || (a.songs || []).length) + ' 曲' + (a.total ? ' · 现场演奏 ' + a.total + ' 次' : '') + '</div>' +
      '<p style="font-size:12.5px;line-height:2;color:var(--ink2)">' + esc(a.story || '') + '</p></div></div>' +
      ((a.tracks || []).length ? '<div class="reflabel">代表曲</div><div class="rchips">' + a.tracks.map(t => '<span class="rchip">' + esc(t) + '</span>').join('') + '</div>' : '') +
      '<div class="sethead" style="margin-top:22px"><h4>收录曲目</h4><span>' + songs.length + ' 首</span></div>' +
      '<ol class="setlist" style="margin-top:6px">' + songs.map(t => '<li><i>—</i><span>' + esc(t.n) + '</span><i style="margin-left:auto;color:var(--ink3)">' + (t.c || 0) + '×</i></li>').join('') + '</ol>' +
      '<div class="ov__acts"><a class="btn btn--sm btn--ghost" href="#/songs" data-act="go-album" data-key="' + a.key + '">在曲库筛选这张专辑</a>' +
      '<a class="btn btn--sm btn--ghost" href="#/live">看现场记录</a></div>', a.name
    );
  }

  function openSong(name) {
    const s = SONGS.find(x => x.name === name);
    if (!s) return;
    const shows = (SONG_SHOWS.get(name) || []).slice().sort((a, b) => a.d < b.d ? 1 : -1);
    const mv = mvFor(name);
    V7.openModal(
      '<div class="ov__k">曲目 / ' + esc(s.albums.join(' · ')) + '</div>' +
      '<h2>' + esc(s.name) + '</h2>' +
      '<div class="ov__meta"><span>收录 <b>' + esc(s.albums.join(' / ')) + '</b></span><span>被唱过 <b>' + s.plays + '</b> 次</span>' + (s.last ? '<span>最近 <b>' + fmt(s.last) + '</b></span>' : '') + '</div>' +
      (mv ? '<div class="ov__note" style="border-left-color:var(--ink)">官方 MV：<a href="' + esc(mv.u) + '" target="_blank" rel="noopener" style="color:var(--shu)">' + esc(mv.t) + ' ↗</a>　' + esc(mv.sub || '') + '</div>' : '') +
      (shows.length ? '<div class="sethead" style="margin-top:18px"><h4>收录的逐场曲序里出现</h4><span>' + shows.length + ' 场</span></div><div style="margin-top:8px">' +
        shows.map(sh => '<button class="showrow" style="grid-template-columns:140px 1fr;border-bottom:1px dashed var(--line)" data-act="show" data-id="' + sh.id + '"><span class="showrow__d">' + fmt(sh.d) + '</span><span class="showrow__v">' + esc(sh.v) + '<small>' + esc(sh.city) + '</small></span></button>').join('') + '</div>'
        : '<div class="ov__note">这首歌出现在了专辑统计里，但在本站收录逐曲的 24 场中没有记录。</div>') +
      '<div class="ov__note">演奏次数来自 OTO SQUARE 的公开汇总（161 场口径），具体场次只统计本站收录逐曲的 24 场。</div>' +
      '<div class="ov__acts"><a class="btn btn--sm btn--ghost" href="#/songs">回到曲库</a><a class="btn btn--sm btn--ghost" href="#/ticket">去做一张小票</a></div>', s.name
    );
  }

  function openChar(id) {
    const c = (V7.CRE || []).find(x => x.id === id);
    if (!c) return;
    const big = c.motif === 'cat' ? '<img src="img/logo/cat-ink.png" alt="' + esc(c.officialName) + '" style="width:220px;max-width:100%;height:auto;display:block">' : art(c.motif, { w: 220 });
    V7.openModal(
      '<div class="ov__k">キャラクター / ' + esc(c.type || '') + '</div>' +
      '<div style="display:flex;gap:22px;flex-wrap:wrap;align-items:center">' +
      '<div class="art" style="flex:0 0 170px;color:var(--ink)">' + big + '</div>' +
      '<div style="flex:1 1 260px"><h2 style="padding:0">' + esc(c.officialName) + '</h2>' +
      '<div class="ov__sub">' + esc(c.nickname || '') + ' · ' + esc(c.year || '') + '</div>' +
      '<p style="font-size:12.5px;line-height:2;color:var(--ink2)">' + esc(c.desc || '') + '</p></div></div>' +
      '<div class="ov__note">出典：' + (c.sourceUrl ? '<a href="' + esc(c.sourceUrl) + '" target="_blank" rel="noopener" style="color:var(--shu)">' + esc(c.sourceName || 'source') + ' ↗</a>' : esc(c.sourceName || '')) + '<br>' + esc(c.copyright || '') + '</div>', c.officialName
    );
  }

  function openCity(city) {
    const list = SHOWS.filter(s => s.city === city).sort((a, b) => a.d < b.d ? 1 : -1);
    if (!list.length) return;
    const info = CITY_COORD[city] || {};
    V7.openModal(
      '<div class="ov__k">城市 / ' + esc(info.cn || '') + '</div><h2>' + esc(city) + '</h2>' +
      '<div class="ov__meta"><span><b>' + list.length + '</b> 场</span><span><b>' + uniq(list.map(s => s.v)).length + '</b> 个会场</span></div>' +
      list.map(sh => '<button class="showrow" data-act="show" data-id="' + sh.id + '"><span class="showrow__d">' + fmt(sh.d) + '（' + esc(sh.w || '') + '）</span><span class="showrow__v">' + esc(sh.v) + '<small>' + esc(sh.tour) + '</small></span><span class="showrow__st">' + esc(sh.status) + '</span><span class="showrow__c">' + ((sh.s || []).length + (sh.e || []).length) + ' 曲</span></button>').join('') +
      '<div class="ov__note">逐场数据以本站收录的 24 场为准；其他年份的逐场记录暂缺。</div>', city
    );
  }

  function togglePick(id) {
    if (state.sel.has(id)) state.sel.delete(id); else state.sel.add(id);
    V7.persistSel();
    return state.sel.has(id);
  }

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
    const marq = 'ライブ・レシート <i>◆</i> 米津玄師 <i>◆</i> LIVE RECEIPT <i>◆</i> とんがりくん <i>◆</i> リイシューねこちゃん <i>◆</i> 歌と現場と街の記憶 <i>◆</i> ';
    const rooms = [
      ['works', '弐', '作品', 'WORKS', '专辑、单曲、影像，和那些他自己画的封面。', art('halftone', { w: 150, cols: 10, rows: 8, gap: 9 })],
      ['live', '参', '現場', 'LIVE', '按年份翻开的演出记录，和一张张还没标完的地图。', art('pole', { w: 150 })],
      ['characters', '伍', 'キャラ', 'CHARACTERS', 'とんがりくん、绒绒、ティースくん——住在这里的小家伙们。', art('ghost', { w: 110 })]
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
        [['shows', '场公演', '收录的全部场次'], ['tours', '轮巡演 / 活动', '含世界巡演、单独公演'], ['rec', '场逐场曲序', '有较完整曲序的场次'], ['songs', '首收录曲目', '曲库里能查到的歌'], ['venues', '个场馆', '同一场馆只算一次']]
          .map(([k, l, d]) => '<div class="stat"><b>' + stats[k] + '</b><span>' + l + '</span><em>' + d + '</em></div>').join('') +
      '</div><p class="stats-note">到 2026-12-17 为止，公开可查的公演共 161 场；其中 24 场有逐场曲序（2026 GHOST 与 2025 WORLD TOUR），其余按巡演收录「基本セットリスト」，标为参考。曲库里的「場次」也只统计这 24 场。</p></div></section>' +
      newsHome() +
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

  function catName(cat) {
    return ({ release: '发行', tour: '巡演', media: '媒体', interview: '采访', goods: '周边' })[cat] || (cat || '');
  }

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

  /* ───────── live ───────── */
  function liveFiltered() {
    const f = state.live, q = f.q.trim().toLowerCase();
    const fs = SHOWS.filter(s =>
      (f.year === 'all' || yr(s.d) === f.year) &&
      (f.tour === 'all' || s.tour === f.tour) &&
      (f.city === 'all' || s.city === f.city) &&
      (f.status === 'all' || s.status === f.status) &&
      (!q || [s.d, s.v, s.city, s.country, s.tour].join(' ').toLowerCase().includes(q)));
    const refOn = f.status === 'all' || f.status === '参考';
    const ft = !refOn ? [] : REF_TOURS.filter(t =>
      (f.year === 'all' || t.year === f.year) &&
      (f.tour === 'all' || t.name === f.tour) &&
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
        blocks.push('<div class="tblock"><div class="tblock__h"><h3>' + esc(t.name) + '</h3>' +
          '<span class="tmeta">' + fmt(t.from) + ' – ' + fmt(t.to) + ' · ' + list.length + ' 场 / ' + uniq(list.map(x => x.v)).length + ' 会场</span>' +
          '<span class="badge">逐场曲序</span></div>' +
          list.map(s => '<button class="showrow" data-act="show" data-id="' + s.id + '"><span class="showrow__d">' + fmt(s.d) + '（' + esc(s.w || '') + '）' + esc(s.time || '') + '</span>' +
            '<span class="showrow__v">' + esc(s.v) + '<small>' + esc(s.city) + '</small></span>' +
            '<span class="showrow__st">' + esc(s.status) + '</span><span class="showrow__c">' + ((s.s || []).length + (s.e || []).length) + ' 曲</span></button>').join('') + '</div>');
      });
      info.refs.forEach(t => {
        blocks.push('<div class="tblock"><div class="tblock__h"><h3>' + esc(t.name) + '</h3>' +
          '<span class="tmeta">' + fmt(t.from) + ' – ' + fmt(t.to) + ' · ' + t.shows + ' 场 / ' + t.venues + ' 会场</span>' +
          '<span class="badge badge--mut">基本セットリスト（参考）</span></div>' +
          (t.main && t.main.length ? '<div class="refbox"><div class="reflabel">本編 · 参考 ' + t.main.length + ' 曲</div><div class="rchips">' + t.main.map(n => '<span class="rchip">' + esc(n) + '</span>').join('') + '</div>' : '') +
          (t.encore && t.encore.length ? '<div class="reflabel">アンコール · 参考 ' + t.encore.length + ' 曲</div><div class="rchips">' + t.encore.map(n => '<span class="rchip rchip--enc">' + esc(n) + '</span>').join('') + '</div>' : '') +
          (t.note ? '<p class="note" style="margin-top:10px">' + esc(t.note) + '</p>' : '') +
          (!(t.main || []).length ? '<p class="note" style="margin-top:8px">開催前 / 曲序尚未公开。</p>' : '') + '</div>' +
          '</div>');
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
    const worldCities = ['上海', '台北', 'ソウル', 'ロンドン', 'パリ', 'ニューヨーク', 'ロサンゼルス'];
    const count = {};
    SHOWS.forEach(s => { count[s.city] = (count[s.city] || 0) + 1; });
    let route = '';
    {
      const seen = [];
      WORLD_SHOWS.slice().sort((a, b) => a.d < b.d ? -1 : 1).forEach(s => { if (seen.indexOf(s.city) < 0) seen.push(s.city); });
      route = seen.map(c => { const c0 = coordOf(c); if (!c0) return ''; const p = projWorld(c0.lon, c0.lat); return (route ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('');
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
      marks + '</svg>';
  }

  function regionSVG(cities, lon0, lon1, lat0, lat1, label) {
    const W = 360, H = 320;
    const proj = (lon, lat) => [(lon - lon0) / (lon1 - lon0) * W, (lat1 - lat) / (lat1 - lat0) * H];
    const grid = [1, 2, 3].map(i => '<line class="grid" x1="' + (W * i / 4) + '" y1="0" x2="' + (W * i / 4) + '" y2="' + H + '"/><line class="grid" x1="0" y1="' + (H * i / 4) + '" x2="' + W + '" y2="' + (H * i / 4) + '"/>').join('');
    const count = {};
    SHOWS.forEach(s => { count[s.city] = (count[s.city] || 0) + 1; });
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
    const list = uniq(SHOWS.map(s => s.v));
    return '<div class="vgrid">' + list.map(v => {
      const info = VEN[v] || ['', '', 0, 0, 0, '', ''];
      const sh = SHOWS.filter(s => s.v === v).sort((a, b) => a.d < b.d ? 1 : -1);
      return '<div class="vcard"><div class="vcard__h"><h3>' + esc(v) + '</h3><span>' + esc(info[0]) + ' · ' + esc(info[1]) + '</span></div>' +
        '<dl><dt>容量</dt><dd>约 ' + (info[4] ? Number(info[4]).toLocaleString('en-US') : '—') + ' 人</dd>' +
        '<dt>在册场次</dt><dd>' + sh.length + ' 场</dd>' +
        '<dt>怎么去</dt><dd>' + esc(info[5] || '—') + '</dd></dl>' +
        '<div class="vcard__sh">' + sh.map(s => '<button data-act="show" data-id="' + s.id + '"><i>' + fmt(s.d) + '</i>' + esc(s.tour) + '</button>').join('') + '</div>' +
        (info[6] ? '<a class="vcard__a" href="' + esc(info[6]) + '" target="_blank" rel="noopener">场馆官网 ↗</a>' : '') +
        '</div>';
    }).join('') + '</div>';
  }

  P.live = function () {
    const f = state.live, tab = state.tabs.live;
    let body;
    if (tab === 'map') {
      body = '<section class="paper sec" style="padding-top:22px"><div class="wrap">' +
        '<div class="mapplate">' + mapSVG() +
          '<div class="maplegend"><span><i></i>世界巡演</span><span><i class="jp"></i>日本国内</span><span>点城市看那一站的场次</span><span style="margin-left:auto">等距圆柱投影</span></div>' +
        '</div>' +
        '<div class="mapinsets">' +
          '<div class="inset"><div class="inset__t"><span>東アジア三城 / EAST ASIA</span><span>20°–42°N · 116°–130°E</span></div>' + regionSVG(EA_CITIES, 116, 130, 20, 42, '东亚三城') + '</div>' +
          '<div class="inset"><div class="inset__t"><span>日本国内 / JAPAN</span><span>30°–45°N · 130°–142°E</span></div>' + regionSVG(JP_CITIES, 130, 142, 30, 45, '日本国内') + '</div>' +
        '</div>' +
        '<p class="note" style="margin-top:16px">地图为等距圆柱投影，仅示意位置，不是精确地理图。站位按场馆所在城市；2025 WORLD TOUR 的日本以外站位为世界巡演，2026 GHOST 为日本国内。</p>' +
        '</div></section>';
    } else if (tab === 'venues') {
      body = '<section class="paper sec" style="padding-top:22px"><div class="wrap">' + venuesHTML() +
        '<p class="note" style="margin-top:16px">容量为公开资料整理的参考值（标注「约」），交通信息以场馆官网为准；在册场次只统计本站收录的 24 场。</p></div></section>';
    } else {
      body = '<section class="paper sec" style="padding-top:20px"><div class="wrap">' +
        '<div class="flt" id="live-flt">' +
          '<label class="fld"><span>年份</span><select data-flt="year">' + optAll(f.year, '全部年份', YEARS) + '</select></label>' +
          '<label class="fld"><span>巡演</span><select data-flt="tour">' + optAll(f.tour, '全部巡演', ALL_TOURS.map(t => t.name)) + '</select></label>' +
          '<label class="fld"><span>城市</span><select data-flt="city">' + optAll(f.city, '全部城市', uniq(SHOWS.map(s => s.city))) + '</select></label>' +
          '<label class="fld"><span>曲序</span><select data-flt="status">' + opt([['all', '全部'], ['已确认', '已确认'], ['推定', '推定'], ['参考', '基本セット（参考）']], f.status) + '</select></label>' +
          '<label class="fld fld--grow"><span>搜索</span><input type="search" data-flt="q" value="' + esc(f.q) + '" placeholder="场馆 / 城市 / 巡演 / 日期"></label>' +
        '</div>' +
        '<div id="live-list">' + archiveHTML() + '</div>' +
        '<p class="note" style="margin-top:20px">有逐场曲序的只有 2026 GHOST 与 2025 WORLD TOUR 共 24 场；更早的巡演收的是「基本セットリスト」，标为参考。逐场来源：OTO SQUARE（makeitmetal.jp）。</p>' +
        '</div></section>';
    }
    return '<header class="pageh"><div class="wrap pageh__in">' +
      '<div class="pageh__jp">LIVE ARCHIVE / 現場</div><h1>現場</h1>' +
      '<p class="pageh__p">按年份翻开的演出记录。2026 GHOST 与 2025 WORLD TOUR 是逐场曲序；更早的巡演收「基本セットリスト」，标为参考。地图上的城市，点开就是那一站。</p>' +
      '<div class="pageh__no" aria-hidden="true">参</div><div class="pageh__art" aria-hidden="true">' + art('pole', { w: 110 }) + '</div>' +
      '</div></header>' +
      '<section class="paper" style="padding-top:8px"><div class="wrap"><div class="tabs" role="tablist">' +
        [['archive', '年鑑'], ['map', '地図'], ['venues', '会場']].map(([k, l]) => '<button role="tab" aria-selected="' + (tab === k) + '" data-act="tab" data-group="live" data-key="' + k + '">' + l + '</button>').join('') +
      '</div></div></section>' + body;
  };

  /* ───────── songs ───────── */
  function songRows() {
    const s = state.songs, q = s.q.trim().toLowerCase();
    let list = SONGS.filter(n =>
      (s.album === 'all' || n.albums.some(a => { const al = ALBUMS.find(x => x.name === a); return al && al.key === s.album; })) &&
      (!q || n.name.toLowerCase().includes(q) || n.albums.join(' ').toLowerCase().includes(q)));
    if (s.sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    else if (s.sort === 'last') list.sort((a, b) => (a.last < b.last ? 1 : -1));
    else list.sort((a, b) => b.plays - a.plays || a.name.localeCompare(b.name));
    return list;
  }

  function songTable() {
    const list = songRows();
    const s = state.songs;
    const shown = list.slice(0, s.limit);
    return '<div class="songtbl">' +
      '<div class="songhead"><span>#</span><span>曲名</span><span>收录</span><span>现场</span><span>最近</span><span></span></div>' +
      shown.map((n, i) => '<button class="songrow" data-act="song" data-name="' + esc(n.name) + '"><i>' + num(i + 1) + '</i><b>' + esc(n.name) + '</b><em>' + esc(n.albums.join(' / ')) + '</em><span>' + n.plays + ' 次</span><span>' + (n.last ? fmt(n.last) : '—') + '</span><span class="' + (mvFor(n.name) ? 'mvtag' : '') + '">' + (mvFor(n.name) ? 'MV' : '') + '</span></button>').join('') +
      '</div>' +
      (list.length > shown.length ? '<div class="songs-more"><button class="btn btn--sm btn--ghost" data-act="more-songs">再看 ' + Math.min(40, list.length - shown.length) + ' 首</button></div>' : '');
  }

  P.songs = function () {
    const top = SONGS.slice(0, 10);
    const maxC = top[0] ? top[0].plays : 1;
    return '<header class="pageh"><div class="wrap pageh__in">' +
      '<div class="pageh__jp">SONG DATABASE / 歌</div><h1>歌</h1>' +
      '<p class="pageh__p">每一首歌被唱过几次、最近一次在哪、收在哪张专辑。数字来自 OTO SQUARE 的 161 场汇总；逐场出现记录只覆盖本站收录的 24 场。</p>' +
      '<div class="pageh__no" aria-hidden="true">四</div><div class="pageh__art" aria-hidden="true">' + art('fish', { w: 110 }) + '</div>' +
      '</div></header>' +
      '<section class="paper sec" style="padding-top:26px"><div class="wrap">' +
      '<div class="sec__head"><div><div class="sec__jp">PLAYED LIVE</div><h2>现场必听榜</h2></div><span class="tagline">TOP 10</span></div>' +
      '<div class="bars">' + top.map(n => '<button class="bar" data-act="song" data-name="' + esc(n.name) + '" style="text-align:left;width:100%"><i>' + esc(n.name) + '</i><u style="width:' + Math.max(5, Math.round(n.plays / maxC * 100)) + '%"></u><em>' + n.plays + ' 次</em></button>').join('') + '</div>' +
      '</div></section>' +
      '<section class="paper sec" style="padding-top:0"><div class="wrap">' +
      '<div class="sec__head"><div><div class="sec__jp">ALL SONGS</div><h2>全部曲目</h2><p class="sec__p">点一首歌，看它出现在哪些场次、有没有官方 MV。</p></div></div>' +
      '<div class="flt">' +
        '<label class="fld"><span>专辑</span><select data-sflt="album">' + opt([['all', '全部']].concat(ALBUMS.map(a => [a.key, a.name])), state.songs.album) + '</select></label>' +
        '<label class="fld"><span>排序</span><select data-sflt="sort">' + opt([['plays', '现场次数'], ['name', '名字'], ['last', '最近演奏']], state.songs.sort) + '</select></label>' +
        '<label class="fld fld--grow"><span>搜索</span><input type="search" data-sflt="q" value="' + esc(state.songs.q) + '" placeholder="曲名 / 专辑"></label>' +
      '</div>' +
      '<div id="song-table">' + songTable() + '</div>' +
      '<p class="note" style="margin-top:18px">「場次」指这 161 场里被演奏过几次，不是只在 24 场里数的；逐场曲序页里能点开具体场次。</p>' +
      '</div></section>';
  };

  /* helpers */
  function opt(pairs, cur) {
    return pairs.map(([v, l]) => '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + esc(l) + '</option>').join('');
  }
  function optAll(cur, label, list) {
    return opt([['all', label]].concat(list.map(x => [x, x])), cur);
  }

  /* expose */
  Object.assign(V7, { openShow, openAlbum, openSong, openChar, openCity, togglePick, catName, archiveHTML, songTable, opt, optAll, coverSrc, imgFail, mvFor, setlistHTML, regionSVG, mapSVG, venuesHTML, JP_CITIES, EA_CITIES, liveFiltered, newsImg });
})();
