/* LIVE RECEIPT V10 — archive intelligence, relationship index and maintenance studio. */
(function () {
  'use strict';
  const V = window.V7;
  if (!V) return;
  const P = V.page = V.page || {};
  const $ = V.$, esc = V.esc, uniq = V.uniq;
  const SHOWS = V.SHOWS || [], SONGS = V.SONGS || [], ALBUMS = V.ALBUMS || [], DISCO = V.DISCO || [];
  const NEWS = V.NEWS || [], XPOSTS = V.XPOSTS || [], NATALIE = ((window.YZ_NATALIE || {}).articles || []);
  const VENUES = V.VEN || {};
  const SOURCE_KEYS = /^(url|href|sourceUrl|source|originalUrl|permalink|link)$/i;
  const validUrl = s => { try { const raw = String(s || '').trim(); if (!/^https?:\/\//i.test(raw)) return false; const u = new URL(raw); return /^https?:$/.test(u.protocol); } catch (_) { return false; } };
  const normalize = s => String(s || '').normalize('NFKC').trim().toLocaleLowerCase();

  function buildGraph() {
    const songShows = new Map(), albumSongs = new Map(), venueShows = new Map(), tourShows = new Map();
    SHOWS.forEach(show => {
      const venue = show.v || '未命名场馆';
      if (!venueShows.has(venue)) venueShows.set(venue, []);
      venueShows.get(venue).push(show);
      if (!tourShows.has(show.tour)) tourShows.set(show.tour, []);
      tourShows.get(show.tour).push(show);
      [...(show.s || []), ...(show.e || [])].forEach(song => {
        if (!songShows.has(song)) songShows.set(song, []);
        songShows.get(song).push(show);
      });
    });
    ALBUMS.forEach(album => (album.songs || []).forEach(track => {
      if (!albumSongs.has(track.n)) albumSongs.set(track.n, []);
      albumSongs.get(track.n).push(album);
    }));
    const missingVenue = [...venueShows.keys()].filter(name => !VENUES[name]);
    const songsWithoutShow = SONGS.filter(song => !songShows.has(song.name));
    const setlistUnknownSongs = [...songShows.keys()].filter(name => !SONGS.some(song => song.name === name));
    const orphanRefs = [];
    const allSources = [];
    const seenObjects = new WeakSet();
    function walk(value, path) {
      if (!value || typeof value !== 'object' || seenObjects.has(value)) return;
      seenObjects.add(value);
      if (Array.isArray(value)) { value.forEach((x, i) => walk(x, path + '[' + i + ']')); return; }
      Object.keys(value).forEach(key => {
        const val = value[key];
        if (SOURCE_KEYS.test(key) && typeof val === 'string' && /^https?:\/\//i.test(val.trim())) allSources.push({ url: val.trim(), path: path + '.' + key });
        else if (val && typeof val === 'object') walk(val, path + '.' + key);
      });
    }
    ['YZ','YZ_NEWS','YZ_X','YZ_ADD','YZ_VEN','YZ_LINKS','YZ_MV','YZ_MV_NEWS_ADDED','YZ_UPDATES','YZ_DISCO','YZ_NATALIE','YZ_NEWS_BODY'].forEach(key => walk(window[key], key));
    const sourceMap = new Map();
    allSources.forEach(item => { if (!validUrl(item.url)) orphanRefs.push(item); else { const canonical = new URL(item.url).href; sourceMap.set(canonical, (sourceMap.get(canonical) || 0) + 1); } });
    const domains = new Map();
    [...sourceMap.keys()].forEach(url => { const host = new URL(url).hostname.replace(/^www\./, ''); domains.set(host, (domains.get(host) || 0) + 1); });
    return {
      songShows, albumSongs, venueShows, tourShows, missingVenue, songsWithoutShow, setlistUnknownSongs,
      sources: { refs: allSources.length, unique: sourceMap.size, repeated: [...sourceMap.values()].filter(n => n > 1).length, invalid: orphanRefs.length, domains: [...domains.entries()].sort((a,b) => b[1]-a[1]) },
      counts: { shows: SHOWS.length, songs: SONGS.length, albums: ALBUMS.length, disco: DISCO.length, news: NEWS.length, x: XPOSTS.length, natalie: NATALIE.length, venues: venueShows.size, tours: tourShows.size }
    };
  }
  const graph = buildGraph();
  function metric(value, label, note) {
    return '<article class="v10-metric"><b>' + esc(value) + '</b><span>' + esc(label) + '</span><small>' + esc(note) + '</small></article>';
  }
  function barRows(rows, max) {
    return rows.map(row => '<div class="v10-barrow"><div><span>' + esc(row[0]) + '</span><b>' + esc(row[1]) + '</b></div><i><em style="width:' + (max ? Math.max(2, Math.round(row[1] / max * 100)) : 0) + '%"></em></i></div>').join('');
  }
  function storageStatus() {
    try {
      const key = '__lr_v10_probe__'; localStorage.setItem(key, '1'); localStorage.removeItem(key);
      return { ok: true, bytes: new Blob(Object.keys(localStorage).map(k => k + localStorage.getItem(k))).size };
    } catch (e) { return { ok: false, bytes: 0, error: e && e.name || 'StorageError' }; }
  }
  function csvDownload() {
    const rows = [['type','id','title','date','related_count','related'],
      ...SHOWS.map(s => ['show',s.id,s.v,s.d,(s.s||[]).length+(s.e||[]).length,[...(s.s||[]),...(s.e||[])].join('|')]),
      ...SONGS.map(s => ['song',s.name,s.name,'', (graph.songShows.get(s.name)||[]).length, (graph.songShows.get(s.name)||[]).map(x=>x.id).join('|')]),
      ...ALBUMS.map(a => ['album',a.key,a.name,a.date||a.year||'',(a.songs||[]).length,(a.songs||[]).map(x=>x.n).join('|')]),
      ...NEWS.map(n => ['news',n.id,n.title,n.date,(n.refs||[]).length,(n.refs||[]).join('|')]),
      ...NATALIE.map(n => ['natalie',n.id,n.title,n.date,'',n.url||''])];
    const csv = '\ufeff' + rows.map(row => row.map(v => '"' + String(v == null ? '' : v).replace(/"/g,'""') + '"').join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'live-receipt-v10-entity-index.csv'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    V.toast('关系索引 CSV 已生成');
  }
  function refreshAudit() {
    const s = storageStatus();
    const el = $('#v10-storage-result');
    if (el) el.innerHTML = s.ok ? '<b>可用</b><span>localStorage 可写 · 当前存储约 ' + (s.bytes / 1024).toFixed(1) + ' KB</span>' : '<b>不可用</b><span>浏览器拒绝本机存储（' + esc(s.error) + '）</span>';
    V.toast(s.ok ? '本机存储检查通过' : '本机存储不可用');
  }
  P.studio = function () {
    const storage = storageStatus();
    const yearRows = [...new Set(SHOWS.map(s => String(s.d || '').slice(0,4)))].filter(Boolean).sort().reverse().map(y => [y, SHOWS.filter(s => String(s.d).startsWith(y)).length]);
    const domainRows = graph.sources.domains.slice(0, 7);
    const coverage = [
      ['场馆基础资料', graph.counts.venues - graph.missingVenue.length, graph.counts.venues],
      ['歌曲关联现场', SONGS.length - graph.songsWithoutShow.length, SONGS.length],
      ['逐场曲序歌曲命中', graph.counts.songs - graph.setlistUnknownSongs.length, graph.counts.songs]
    ];
    const issues = [
      { n: graph.missingVenue.length, title: '场馆尚无独立资料卡', desc: '这些场馆出现在逐场记录中，但 data-venues.js 尚未建立对应条目。', link: '#/live/venues' },
      { n: graph.songsWithoutShow.length, title: '歌曲尚未关联逐场记录', desc: '可能是正常情况，也可能是逐场曲序覆盖不足；不代表歌曲没有现场演出。', link: '#/songs' },
      { n: graph.setlistUnknownSongs.length, title: '逐场曲序出现曲库未收录名称', desc: '需要核对曲名写法或补充作品目录，不自动改写原始曲序。', link: '#/songs' },
      { n: graph.sources.invalid, title: '来源字段格式异常', desc: '来源 URL 不符合 http/https 格式；需人工复核数据字段。', link: '#/more' }
    ];
    return '<div class="v10-studio"><header class="v10-hero"><div><small>LIVE RECEIPT / V10 · ARCHIVE INTELLIGENCE</small><h1>档案工作台</h1><p>把分散的现场、歌曲、作品与公开记录连接起来。这里展示当前数据之间可计算的关系、资料覆盖和需要人工复核的缺口。</p></div><div class="v10-hero__stamp">V10<br><span>THE LIVING<br>ARCHIVE</span></div></header>' +
      '<section class="v10-section"><div class="v10-head"><div><small>01 / COLLECTION MAP</small><h2>档案规模</h2><p>来自当前站内数据文件，不包含未录入或无法确认的资料。</p></div><button class="btn btn--sm btn--ghost" type="button" data-v10="csv">导出实体关系 CSV</button></div>' +
      '<div class="v10-metrics">' + metric(graph.counts.shows,'逐场演出','已录入日期与场馆') + metric(graph.counts.songs,'歌曲索引','与作品目录及曲序关联') + metric(graph.counts.albums + graph.counts.disco,'作品与唱片条目','专辑索引 + 完整唱片目录') + metric(graph.counts.venues,'逐场涉及场馆','按场馆名称归并') + metric(graph.counts.news + graph.counts.x + graph.counts.natalie,'公开记录条目','官网资讯、X 与媒体索引') + metric(graph.counts.tours,'巡演/活动','汇总与逐场数据分开统计') + '</div></section>' +
      '<section class="v10-section"><div class="v10-head"><div><small>02 / RELATIONSHIP GRAPH</small><h2>内容关联</h2><p>按当前数据中明确存在的关系构建索引，不凭空推断艺人、城市或报道的关联。</p></div></div><div class="v10-relgrid">' +
      '<a href="#/live"><b>' + graph.counts.shows + '</b><span>演出场次</span><small>日期 → 巡演 → 场馆 → 曲序</small></a><a href="#/songs"><b>' + graph.songShows.size + '</b><span>有逐场关联的歌曲</span><small>歌曲 → 场次 → 巡演</small></a><a href="#/works"><b>' + graph.albumSongs.size + '</b><span>作品关联歌曲</span><small>专辑 → 曲目 → 现场记录</small></a><a href="#/record"><b>' + graph.counts.news + '</b><span>官网资讯</span><small>资讯详情与原始来源字段</small></a><a href="#/natalie"><b>' + graph.counts.natalie + '</b><span>ナタリー报道</span><small>标题、摘要与原文索引</small></a><a href="#/live/venues"><b>' + graph.venueShows.size + '</b><span>场馆关联</span><small>场馆 → 已收录逐场记录</small></a></div></section>' +
      '<section class="v10-section v10-two"><div><div class="v10-head"><div><small>03 / TIMELINE</small><h2>逐场资料年份分布</h2></div></div><div class="v10-bars">' + barRows(yearRows, Math.max(...yearRows.map(x=>x[1]),1)) + '</div><p class="v10-footnote">这里只统计已录入逐场曲序的演出，不代表全部历史公演年份分布。</p></div>' +
      '<div><div class="v10-head"><div><small>04 / SOURCE TRACEABILITY</small><h2>来源可追溯性</h2></div></div><div class="v10-source-stats"><b>' + graph.sources.unique + '</b><span>运行时 URL 候选</span><small>' + graph.sources.refs + ' 个来源字段引用 · ' + graph.sources.domains.length + ' 个域名</small><small>' + graph.sources.repeated + ' 个候选 URL 被多处引用 · ' + graph.sources.invalid + ' 个格式异常</small></div><div class="v10-bars">' + barRows(domainRows, Math.max(...domainRows.map(x=>x[1]),1)) + '</div><p class="v10-footnote">来源数量衡量链接索引覆盖，不代表网页当前可访问，也不等于内容已经人工核实。</p></div></section>' +
      '<section class="v10-section"><div class="v10-head"><div><small>05 / DATA QUALITY QUEUE</small><h2>资料缺口与复核队列</h2><p>这是自动规则发现的候选项，不是错误判决；请打开相应栏目结合来源核对。</p></div></div><div class="v10-issues">' + issues.map(x=>'<a href="'+x.link+'"><b>'+x.n+'</b><span><strong>'+esc(x.title)+'</strong><small>'+esc(x.desc)+'</small></span><i>↗</i></a>').join('') + '</div></section>' +
      '<section class="v10-section v10-personal"><div><small>06 / PERSONAL DATA · LOCAL ONLY</small><h2>个人空间状态</h2><p>个人观演记录、收藏、备注和歌单只保存在当前浏览器。本站没有账号、云端同步或服务器个人档案。</p><div class="v10-personal__actions"><a class="btn btn--shu" href="#/my">打开我的现场</a><a class="btn btn--ghost" href="#/ticket">小票工房</a></div></div><div class="v10-storage" id="v10-storage-result"><b>'+(storage.ok?'可用':'不可用')+'</b><span>'+(storage.ok?'localStorage 可写 · 当前存储约 '+(storage.bytes/1024).toFixed(1)+' KB':'浏览器拒绝本机存储')+'</span><button class="btn btn--xs btn--ghost" type="button" data-v10="storage">重新检查</button></div></section>' +
      '<section class="v10-footer"><p>V10 数据边界：自动关联只使用当前数据文件中存在的名称、ID、曲序和来源字段。场馆别名、报道与歌曲的语义关系仍需人工标注；来源在线状态需单独联网复核。</p><a href="#/more/about">项目说明与数据口径 ↗</a><a href="#/updates">更新日志 ↗</a></section></div>';
  };
  document.addEventListener('click', function (event) {
    const target = event.target.closest('[data-v10]');
    if (!target) return;
    const action = target.getAttribute('data-v10');
    if (action === 'csv') csvDownload();
    if (action === 'storage') refreshAudit();
  });
  V.V10 = { graph, csvDownload, refreshAudit, storageStatus };
})();
