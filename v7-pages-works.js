/* v7 works page — 作品 */
(function () {
  'use strict';
  const V7 = window.V7;
  const { $, $$, esc, fmt, yr, uniq, art, toast, state, SHOWS, BY_ID, ALBUMS, SONGS, SONG_SHOWS, NEWS, XPOSTS, XACC, XDATA, MVS, ALL_TOURS, REF_TOURS, TOUR_BY_NAME, CITY_COORD, VEN, ADD, stats, GHOST_SHOWS, WORLD_SHOWS, YEARS, GHOST_NAME, WORLD_NAME, LAND , opt, optAll, coverSrc, imgFail, num, setlistHTML, mvFor, openShow, openAlbum, openSong, openCity, togglePick, catName, xAva, xMiniCard, newsCard, xHomeStrip, newsHome, newsImg , CAT_NAME, newsRow, newsListHTML, xPostCard, xListHTML, mediaHTML, visualHTML, linksHTML, compareHTML, tourKey, tourSets, reportSet, drawReport, reportHTML, extraHTML, aboutHTML, ticketPicked, tkFilter, tkRows, tkTabs, tkDraw, tkRender, backupExport, backupImport, localClear, longPreview, canvasBlob, downloadBlob, exportSel, fldVal, archiveHTML, songTable, liveFiltered, regionSVG, mapSVG, venuesHTML, JP_CITIES, EA_CITIES } = V7;
  const P = V7.page = V7.page || {};
  const A = V7.after = V7.after || {};

  /* ── full official discography ── */
  const DISCO = window.YZ_DISCO || [];
  const D_CATS = [['all', '全部'], ['album', '专辑'], ['single', '单曲'], ['participate', '参与制作'], ['hachi', 'ハチ']];
  const D_KIND = { album: '专辑', single: '单曲', participate: '参与制作', hachi: 'ハチ' };
  const dstate = () => {
    if (!state.disco) state.disco = { cat: 'all', q: '', year: 'all' };
    return state.disco;
  };
  function discoFiltered() {
    const st = dstate();
    const q = String(st.q || '').trim().toLowerCase();
    return DISCO.filter(d => {
      if (st.cat !== 'all' && d.kind !== st.cat) return false;
      if (st.year && st.year !== 'all' && String(d.dateKey || '').slice(0, 4) !== st.year) return false;
      if (!q) return true;
      const hay = [d.title, d.cat, d.tag, d.kindLabel || '', (d.intro || []).join(' '), (d.tracks || []).join(' '),
        (d.pkg || []).join(' '), (d.prices || []).join(' '), fmt(d.dateKey)].join(' ').toLowerCase();
      return hay.indexOf(q) >= 0;
    });
  }
  function discoTabsHTML() {
    const st = dstate();
    return D_CATS.map(([k, label]) => {
      const n = k === 'all' ? DISCO.length : DISCO.filter(d => d.kind === k).length;
      return '<button class="chip" type="button" data-act="disco-cat" data-key="' + k + '" aria-pressed="' + (st.cat === k) + '">' +
        label + '<em>' + n + '</em></button>';
    }).join('');
  }
  function discoCard(d) {
    const pics = d.local || [];
    const cover = d.cover || pics[0] || '';
    const prices = (d.prices || []).filter(Boolean);
    const price = prices.length > 1 ? ('共 ' + prices.length + ' 种版本价格') :
      (prices[0] || '官方页面未标价格');
    const sub = [D_KIND[d.kind] || d.kindLabel || '', d.cat || ''].filter(Boolean).join(' · ');
    return '<button class="dscard" type="button" data-act="disco" data-id="' + esc(d.id) + '">' +
      '<div class="dscard__cv">' +
        (cover ? '<img src="' + esc(cover) + '" alt="' + esc(d.title) + ' 封面" loading="lazy"' + imgFail + '>' :
          '<span class="dscard__ph">' + esc(String(d.title || '').slice(0, 1)) + '</span>') +
        '<span class="dscard__n">' + pics.length + ' 图</span>' +
      '</div>' +
      '<div class="dscard__b">' +
        '<div class="dscard__d">' + esc(fmt(d.dateKey)) + '</div>' +
        '<h3>' + esc(d.title) + '</h3>' +
        '<div class="dscard__sub">' + esc(sub) + '</div>' +
        '<div class="dscard__m">' + esc(price) + '</div>' +
      '</div></button>';
  }
  function discoSectionHTML() {
    const list = discoFiltered();
    return '<section class="paper sec" id="disco-sec" style="padding-top:0"><div class="wrap sec__in">' +
      '<div class="sec__head"><div><div class="sec__jp">FULL DISCOGRAPHY · OFFICIAL</div><h2>完整唱片目录</h2>' +
      '<p class="sec__p">单曲、专辑、早期ハチ名义与合作、参与制作，共 ' + DISCO.length + ' 条。封面、版本包装、特典与价格按官方页面收录；点击卡片查看全部图片、曲目介绍与特典内容。</p></div>' +
      '<span class="tagline" id="disco-count">' + list.length + ' / ' + DISCO.length + ' 条</span></div>' +
      '<div class="disco__head"><div class="chips" id="disco-tabs">' + discoTabsHTML() + '</div>' +
      '<div class="disco__filters"><label class="disco__search"><span class="sr-only">搜索完整唱片目录</span><input id="disco-q" type="search" placeholder="搜标题 / 专辑 / 曲目 / 特典…" autocomplete="off" value="' + esc(dstate().q || '') + '"></label>' +
      '<select id="disco-year" aria-label="按年份筛选"><option value="all">全部年份</option>' + uniq(DISCO.map(d => String(d.dateKey || '').slice(0, 4)).filter(Boolean)).sort().reverse().map(y => '<option value="' + y + '"' + (dstate().year === y ? ' selected' : '') + '>' + y + '</option>').join('') + '</select></div></div>' +
      '<div class="discogrid" id="disco-list">' + (list.length ? list.map(discoCard).join('') : '<div class="empty">没有匹配的唱片。换个关键词或分类。</div>') + '</div>' +
      '<p class="note" style="margin-top:14px">完整目录的来源是 REISSUE RECORDS 官方ディスコグラフィ与各官方发行页；价格为页面标价，可能随店铺、版本与时间变化，以官方最新信息为准。</p>' +
      '</div></section>';
  }
  function refreshDisco() {
    const tabs = $('#disco-tabs'), list = $('#disco-list'), cnt = $('#disco-count');
    if (tabs) tabs.innerHTML = discoTabsHTML();
    const arr = discoFiltered();
    if (cnt) cnt.textContent = arr.length + ' / ' + DISCO.length + ' 条';
    if (list) list.innerHTML = arr.length ? arr.map(discoCard).join('') : '<div class="empty">没有匹配的唱片。换个关键词或分类。</div>';
  }
  function openDisco(id) {
    const d = DISCO.find(x => String(x.id) === String(id)) || DISCO.find(x => String(x.idx) === String(id));
    if (!d) return;
    const pics = (d.local || []).filter(Boolean);
    const cover = d.cover || pics[0] || '';
    const images = Array.from(new Set([cover].concat(pics).filter(Boolean)));
    const prices = (d.prices || []).filter(Boolean);
    const links = (d.links || []).filter(l => l && l.href).filter((l, i, arr) => arr.findIndex(x => x.href === l.href) === i);
    const intro = (d.intro || []).filter(Boolean);
    const tracks = (d.tracks || []).filter(Boolean);
    const pkg = (d.pkg || []).filter(Boolean);
    let h = '<div class="dov">';
    h += '<div class="dov__hd"><div class="dov__cv">' + (cover ? '<img src="' + esc(cover) + '" alt="' + esc(d.title) + '"' + imgFail + '>' : '') + '</div>' +
      '<div class="dov__info"><div class="dov__k">' + esc(D_KIND[d.kind] || d.kindLabel || '') + ' · ' + esc(fmt(d.dateKey)) + '</div>' +
      '<h2>' + esc(d.title) + '</h2>' +
      '<div class="dov__sub">' + esc([d.cat, d.tag].filter(Boolean).join(' · ')) + '</div>' +
      (prices.length ? '<div class="dov__price"><span class="dov__pl">价格</span>' + prices.map(p => '<span class="rchip">' + esc(p) + '</span>').join('') + '</div>' : '') +
      '<div class="dov__links"><button class="btn btn--sm btn--ghost" type="button" data-pfav="disco" data-pid="' + esc(d.id) + '" aria-pressed="' + (V7.state.personalFav.has('disco:' + d.id) ? 'true' : 'false') + '">' + (V7.state.personalFav.has('disco:' + d.id) ? '★ 已收藏' : '☆ 收藏作品') + '</button>' + (d.source ? '<a class="btn btn--sm btn--fill" href="' + esc(d.source) + '" target="_blank" rel="noopener">官方页面 ↗</a>' : '') +
      links.map(l => {
        const label = (l.text && !/^https?:\/\//i.test(l.text)) ? l.text : '官方链接';
        return '<a class="btn btn--sm btn--ghost" href="' + esc(l.href) + '" target="_blank" rel="noopener">' + esc(label) + ' ↗</a>';
      }).join('') +
      '<button class="btn btn--sm btn--ghost" type="button" data-act="copy-link" data-url="' + esc(location.origin + location.pathname + '#/disco/' + encodeURIComponent(d.id)) + '">复制详情链接</button></div></div></div>';
    if (intro.length) h += '<div class="dov__sec"><h3>作品介绍</h3>' + intro.map(p => '<p>' + esc(p) + '</p>').join('') + '</div>';
    if (tracks.length) {
      h += '<div class="dov__sec"><h3>曲目 <em>' + tracks.length + ' 首</em></h3><ol class="setlist dov__tracks">' + tracks.map(line => {
        let nm = '', txt = String(line);
        const m = txt.match(/^\s*(\d{1,3})\s*[.．、:：]?\s+(.+)$/);
        if (m) { nm = m[1].padStart(2, '0'); txt = m[2]; }
        return '<li><i>' + esc(nm) + '</i><span>' + esc(txt) + '</span></li>';
      }).join('') + '</ol></div>';
    } else {
      h += '<div class="dov__sec"><h3>曲目</h3><p class="note">官方页面未刊载曲目列表（数字发行或页面未登载曲序）；收录内容与版本请见下方包装信息与官方页面。</p></div>';
    }
    if (pkg.length) h += '<div class="dov__sec"><h3>版本・包装・特典 <em>' + pkg.length + ' 条</em></h3><ul class="dov__pkg">' + pkg.map(l => '<li>' + esc(l) + '</li>').join('') + '</ul></div>';
    if (images.length) {
      h += '<div class="dov__sec"><h3>全部图片 <em>' + images.length + ' 张</em></h3><div class="dov__gal">' + images.map((src, i) =>
        '<a href="' + esc(src) + '" target="_blank" rel="noopener"><img src="' + esc(src) + '" alt="' + esc(d.title + ' 图片 ' + (i + 1)) + '" loading="lazy"' + imgFail + '></a>').join('') +
        '</div><p class="note">图片均来自官方页面；包含封面、版本包装、特典与关联图。</p></div>';
    }
    h += '</div>';
    V7.openModal(h, d.title);
  }

  /* ───────── works ───────── */
  P.works = function () {
    const orig = ALBUMS.filter(a => a.date).slice().sort((a, b) => a.date < b.date ? 1 : -1);
    const singles = ALBUMS.filter(a => a.key === 'singles');
    const others = ALBUMS.filter(a => a.key === 'others');
    const card = a => '<button class="albcard" data-act="album" data-key="' + esc(a.key) + '">' +
      '<div class="albcard__cv"><span class="albcard__yr">' + esc(a.year) + '</span>' +
      '<img src="' + coverSrc(a.key, 480) + '" alt="' + esc(a.name) + ' 封面" loading="lazy"' + imgFail + '></div>' +
      '<div class="albcard__b"><h3>' + esc(a.name) + '</h3><div class="albcard__jp">' + esc(a.jp || '') + '</div>' +
      '<p>' + esc(a.story || '') + '</p><div class="albcard__m">' + (a.count || (a.songs || []).length) + ' 曲 · 汇总演唱 ' + (a.total || 0) + ' 次</div></div></button>';
    const credits = DISCO.filter(d => d.kind === 'participate').slice().sort((a, b) => a.dateKey < b.dateKey ? 1 : -1);
    return '<header class="pageh"><div class="wrap pageh__in">' +
      '<div class="pageh__jp">DISCOGRAPHY / 作品</div><h1>作品</h1>' +
      '<p class="pageh__p">整理正式专辑、早期作品、单曲、合作与参与制作记录。下方唱片目录按发行日期查看；歌曲的现场演唱次数另列在曲库中。</p>' +
      '<div class="pageh__no" aria-hidden="true">参</div><div class="pageh__art" aria-hidden="true">' + art('moon', { w: 110 }) + '</div>' +
      '</div></header>' +
      '<section class="paper sec"><div class="wrap sec__in">' +
      '<div class="sec__head"><div><div class="sec__jp">ALBUMS</div><h2>专辑</h2></div><span class="tagline">' + orig.length + ' 张</span></div>' +
      '<div class="albgrid">' + orig.map(card).join('') + '</div>' +
      '</div></section>' +
      discoSectionHTML() +
      '<section class="paper sec" style="padding-top:0"><div class="wrap sec__in">' +
      '<div class="sec__head"><div><div class="sec__jp">SINGLES & OTHERS</div><h2>单曲与未收录</h2></div></div>' +
      (singles.concat(others)).map(a => '<div style="margin-bottom:24px"><div class="tblock__h"><h3>' + esc(a.name) + '</h3><span class="tmeta">' + (a.count || (a.songs || []).length) + ' 曲 · ' + esc(a.jp || '') + '</span><button class="btn btn--xs btn--ghost" data-act="album" data-key="' + esc(a.key) + '">展开</button></div>' +
        '<div class="singlerows">' + (a.songs || []).slice().sort((x, y) => (y.c || 0) - (x.c || 0)).map(t => '<button class="srow" data-act="song" data-name="' + esc(t.n) + '"><i>' + (t.c || 0) + ' 次</i><b>' + esc(t.n) + '</b><em>' + (t.last ? '最近 ' + fmt(t.last) : '') + '</em></button>').join('') + '</div></div>').join('') +
      '</div></section>' +
      '<section class="paper sec" style="padding-top:0"><div class="wrap sec__in">' +
      '<div class="sec__head"><div><div class="sec__jp">MUSIC VIDEO</div><h2>影像</h2><p class="sec__p">官方 YouTube 公开的 MV 与影像。</p></div><a class="sec__more" href="https://www.youtube.com/@KenshiYonezu" target="_blank" rel="noopener">YouTube 频道 ↗</a></div>' +
      '<div class="mvgrid">' + (MVS || []).map(m => '<a class="mvcard" href="' + esc(m.u) + '" target="_blank" rel="noopener"><div class="mvcard__t"><img src="' + esc(m.img) + '" alt="' + esc(m.t) + '" loading="lazy"' + imgFail + '><span class="mvcard__play" aria-hidden="true">▶</span></div><div class="mvcard__b"><h3>' + esc(m.t) + '</h3><p>' + esc(m.sub || '') + '</p><span class="mvcard__d">' + esc(m.d || '') + ' · YouTube ↗</span></div></a>').join('') + '</div>' +
      '</div></section>' +
      '<section class="paper sec" id="credits-sec" style="padding-top:0"><div class="wrap sec__in">' +
      '<div class="sec__head"><div><div class="sec__jp">OFFERED WORKS</div><h2>提供曲</h2><p class="sec__p">根据唱片公司公开目录整理的参与制作与提供作品；点击条目可查看版本信息、曲目和来源。</p></div><span class="tagline">' + credits.length + ' 条</span></div>' +
      '<div class="singlerows">' + credits.map(c => '<button class="srow" data-act="disco" data-id="' + esc(c.id) + '"><i>' + esc(yr(c.dateKey)) + '</i><b>' + esc(c.title) + '<small style="color:var(--ink3);font-family:var(--sans);font-size:11px;margin-left:10px">' + esc(c.cat || '') + '</small></b><em>' + esc(c.tag || c.kindLabel || '') + '</em></button>').join('') + '</div>' +
      '<p class="note" style="margin-top:12px">包含合作、提供曲与制作参与；完整版本、特典与价格见上方完整唱片目录与官方页面。</p>' +
      '</div></section>';
  };

  Object.assign(V7, { openDisco, refreshDisco, DISCO });
})();
