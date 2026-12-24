/* ═══════════════════════════════════════════════════════════
   ライブ・レシート v7 — core
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const YZ = window.YZ || {};
  const ADD = window.YZ_ADD || {};
  const VEN = window.YZ_VEN || {};
  const LINKS = window.YZ_LINKS || [];
  const UPDATES = (window.YZ_UPDATES || []).slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const NEWS = (window.YZ_NEWS || []).slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const XDATA = window.YZ_X || null;
  const XPOSTS = ((XDATA && XDATA.posts) || []).slice().sort((a, b) => ((a.date + (a.time || '')) < (b.date + (b.time || '')) ? 1 : -1));
  const XACC = (XDATA && XDATA.accounts) || {};
  const MVS = (window.YZ_MV || []).slice();
  (window.YZ_MV_NEWS_ADDED || []).forEach(m => { if (!MVS.some(x => x.u === m.u || x.t === m.t)) MVS.push(m); });
  const LAND = window.YZ_LAND || '';
  /* V8: stable public IDs built from date, never array index. */
  const idSeq = {};
  const stableId = (kind, date) => {
    const base = kind + '-' + (date || 'unknown');
    const n = (idSeq[base] = (idSeq[base] || 0) + 1);
    return n === 1 ? base : base + '-' + n;
  };
  const GHOST_SHOWS = (YZ.ghost || []).map(x => Object.assign({}, x, { id: stableId('ghost', x.d), kind: 'ghost', city: x.r, country: '日本', status: '已确认', verified: true }));
  const WORLD_SHOWS = (YZ.world || []).map(x => Object.assign({}, x, { id: stableId('world', x.d), kind: 'world', city: x.city, country: String(x.r || '').split('・')[0], status: x.verified ? '已确认' : '推定' }));
  const SHOWS = GHOST_SHOWS.concat(WORLD_SHOWS).sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0));
  const BY_ID = new Map(SHOWS.map(s => [s.id, s]));
  /* Legacy v7 ids (g0/w0 array index) → v8 stable ids. Keeps old picks/favorites/backups alive. */
  const LEGACY_IDS = new Map();
  (YZ.ghost || []).forEach((x, i) => LEGACY_IDS.set('g' + i, GHOST_SHOWS[i].id));
  (YZ.world || []).forEach((x, i) => LEGACY_IDS.set('w' + i, WORLD_SHOWS[i].id));
  const resolveId = id => BY_ID.has(id) ? id : (LEGACY_IDS.get(id) || id);
  const ALBUMS = YZ.albums || [];
  const DISCO = window.YZ_DISCO || [];
  const TOURS = YZ.tours || [];
  const GHOST_NAME = '米津玄師 2026 TOUR / GHOST';
  const WORLD_NAME = 'KENSHI YONEZU 2025 WORLD TOUR / JUNK';

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const fmt = d => String(d || '').replace(/-/g, '.');
  const yr = d => String(d || '').slice(0, 4);
  const uniq = a => Array.from(new Set(a));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const art = (n, o) => {
    const A = window.YZArt;
    if (!A || typeof A[n] !== 'function') return '';
    try { return A[n](o || {}); } catch (e) { return ''; }
  };
  const toast = (msg) => {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('on'), 2400);
  };

  /* ── 数据派生 ── */
  const songBy = new Map();
  ALBUMS.forEach(a => (a.songs || []).forEach(t => {
    let o = songBy.get(t.n);
    if (!o) { o = { name: t.n, plays: t.c || 0, last: t.last || '', albums: [] }; songBy.set(t.n, o); }
    else {
      o.plays = Math.max(o.plays, t.c || 0);
      if (t.last && t.last > o.last) o.last = t.last;
    }
    if (o.albums.indexOf(a.name) < 0) o.albums.push(a.name);
  }));
  const SONGS = Array.from(songBy.values()).sort((a, b) => b.plays - a.plays || a.name.localeCompare(b.name));
  const SONG_SHOWS = new Map();
  SHOWS.forEach(s => uniq([...(s.s || []), ...(s.e || [])]).forEach(n => {
    if (!SONG_SHOWS.has(n)) SONG_SHOWS.set(n, []);
    SONG_SHOWS.get(n).push(s);
  }));
  SONG_SHOWS.forEach((list, n) => {
    const o = songBy.get(n);
    if (!o) return;
    const ds = list.map(x => x.d).sort();
    o.liveFirst = ds[0] || '';
    o.liveLast = ds[ds.length - 1] || '';
    o.liveCount = list.length;
    o.liveTours = uniq(list.map(x => x.tour));
    o.liveYears = uniq(list.map(x => yr(x.d)));
  });
  SONGS.forEach(n => { if (n.liveCount == null) { n.liveFirst = ''; n.liveLast = ''; n.liveCount = 0; } });
  const TOUR_BY_NAME = new Map();
  [GHOST_SHOWS].forEach(list => {
    const t = { id: 'ghost', name: GHOST_NAME, jp: '2026 TOUR / GHOST', year: '2026', yearStart: 2026, yearEnd: 2026,
      from: list.reduce((a, s) => (a && a < s.d) ? a : s.d, ''), to: list.reduce((a, s) => (a && a > s.d) ? a : s.d, ''),
      shows: list, ref: false, note: '' };
    TOUR_BY_NAME.set(t.name, t);
  });
  {
    const list = WORLD_SHOWS.slice().sort((a, b) => a.d < b.d ? -1 : 1);
    const t = { id: 'world', name: WORLD_NAME, jp: '2025 WORLD TOUR / JUNK', year: '2025', yearStart: 2025, yearEnd: 2025,
      from: list[0] && list[0].d, to: list[list.length - 1] && list[list.length - 1].d, shows: list, ref: false, note: '7 都市 10 公演' };
    TOUR_BY_NAME.set(t.name, t);
  }
  const REF_TOURS = TOURS.filter(t => t.name !== WORLD_NAME && t.name !== '米津玄師 2025 WORLD TOUR / JUNK').map(t => {
    const y1 = parseInt(yr(t.from), 10) || 0, y2 = parseInt(yr(t.to), 10) || y1;
    return Object.assign({}, t, { year: String(y1 || y2), yearStart: y1, yearEnd: y2, ref: true, shows: [] });
  });
  const ALL_TOURS = [TOUR_BY_NAME.get(GHOST_NAME), TOUR_BY_NAME.get(WORLD_NAME)].filter(Boolean).concat(REF_TOURS)
    .sort((a, b) => (b.yearStart - a.yearStart) || (b.from < a.from ? -1 : 1));

  const stats = {
    shows: (YZ.meta && YZ.meta.showsTotal) || 161,
    tours: ALL_TOURS.length,
    rec: SHOWS.length,
    songs: SONGS.length,
    venues: uniq(SHOWS.map(s => s.v)).length
  };
  const YEARS = uniq(
    SHOWS.map(s => yr(s.d)).concat(TOURS.map(t => yr(t.from)), TOURS.map(t => yr(t.to))),
  ).filter(Boolean).sort().reverse();

  const CITY_COORD = {};
  Object.keys(ADD.cities || {}).forEach(k => { CITY_COORD[k] = ADD.cities[k]; });

  /* ── state ── */
  const state = {
    sel: new Set((store.get('yz7.sel', []) || []).map(resolveId).filter(id => BY_ID.has(id))),
    fav: new Set((store.get('yz7.fav', []) || []).map(resolveId).filter(id => BY_ID.has(id))),
    rc: Object.assign({ template: 'receipt', attach: true, setMode: 'full', name: '', message: '', place: '', tour: '', dateLabel: '', seat: '', exportScale: 2,
      title: '', paper: 'ivory', theme: '#D65345', signature: '' }, store.get('yz7.rc', null) || {}),
    tabs: { live: 'archive', record: 'news', more: 'compare' },
    live: { q: '', year: 'all', tour: 'all', city: 'all', status: 'all', song: '' },
    tk: { q: '', year: 'all', tour: 'all', city: 'all', venue: 'all', country: 'all', status: 'all', bulkTour: 'all' },
    songs: { album: 'all', tour: 'all', year: 'all', sort: 'plays', q: '', limit: 40 },
    disco: { cat: 'all', q: '' },
    natalie: { order: 'desc', year: 'all', limit: 8 },
    news: { cat: 'all', q: '' },
    x: { acct: 'all' },
    cmp: ['ghost', 'world'],
    reportYear: null,
    city: null,
    route: 'home',
    postId: null,
    personalNotes: (store.get('yz9.notes', {}) && typeof store.get('yz9.notes', {}) === 'object' && !Array.isArray(store.get('yz9.notes', {}))) ? store.get('yz9.notes', {}) : {},
    personalFav: new Set(Array.isArray(store.get('yz9.pfav', [])) ? store.get('yz9.pfav', []).filter(x => typeof x === 'string' && /^(song|album|disco|post|natalie):/.test(x)) : []),
    playlists: Array.isArray(store.get('yz9.playlists', [])) ? store.get('yz9.playlists', []).filter(pl => pl && typeof pl.name === 'string').map(pl => ({ id: String(pl.id || ''), name: pl.name.slice(0, 60), songs: Array.isArray(pl.songs) ? pl.songs.filter(x => typeof x === 'string') : [] })) : []
  };
  const persistPersonalNotes = () => store.set('yz9.notes', state.personalNotes);
  const persistPersonalFav = () => store.set('yz9.pfav', Array.from(state.personalFav));
  const persistPlaylists = () => store.set('yz9.playlists', state.playlists);
  const persistSel = () => store.set('yz7.sel', Array.from(state.sel));
  const persistFav = () => store.set('yz7.fav', Array.from(state.fav));
  const persistRc = () => store.set('yz7.rc', state.rc);
  /* rewrite legacy IDs once so future visits stay on stable IDs */
  if (state.sel.size || state.fav.size) { try { persistSel(); persistFav(); } catch (e) {} }

  /* ── overlay / modal ── */
  let lastFocus = null;
  function openModal(html, label) {
    const ov = $('#ov');
    if (!ov) return;
    lastFocus = document.activeElement;
    ov.innerHTML = '<div class="ov__box" role="dialog" aria-modal="true" aria-label="' + esc(label || '详情') + '">' +
      '<button class="ov__x" data-act="close-modal" aria-label="关闭">✕</button><div class="ov__b">' + html + '</div></div>';
    ov.classList.add('on');
    document.body.style.overflow = 'hidden';
    const x = ov.querySelector('.ov__x');
    if (x) x.focus();
  }
  function closeModal() {
    const ov = $('#ov');
    if (!ov) return;
    ov.classList.remove('on');
    ov.innerHTML = '';
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
  }

  /* ── search ── */
  let searchItems = null, searchSel = -1, searchCat = 'all';
  const SEARCH_CATS = [['all', '全部'], ['show', '现场'], ['song', '曲目'], ['album', '作品'], ['post', '资讯'], ['x', 'X'], ['natalie', 'ナタリー'], ['venue', '场馆'], ['tour', '巡演'], ['mv', '影像'], ['update', '本站更新']];
  function buildSearchIndex() {
    const items = [];
    SHOWS.forEach(s => items.push({ k: '场次', t: fmt(s.d) + ' ' + s.v, s: (s.city || '') + ' · ' + s.tour, u: '#/live', q: [s.d, s.v, s.city, s.country, s.tour].join(' '), act: 'show', cat: 'show', id: s.id }));
    SONGS.forEach(n => items.push({ k: '曲目', t: n.name, s: n.albums.join(' / ') + ' · ' + n.plays + ' 回', u: '#/songs', q: n.name + ' ' + n.albums.join(' ') + ' ' + n.plays, act: 'song', cat: 'song', id: n.name }));
    ALBUMS.forEach(a => items.push({ k: '作品', t: a.name, s: a.jp + ' · ' + a.year, u: '#/works', q: [a.name, a.jp, a.key, a.year, a.story].join(' '), act: 'album', cat: 'album', id: a.key }));
    DISCO.forEach(d => items.push({ k: '作品', t: d.title, s: fmt(d.dateKey) + ' · ' + (d.kindLabel || d.tag || ''), u: '#/works', q: [d.title, d.cat, d.tag, d.kindLabel || '', (d.intro || []).join(' '), (d.tracks || []).join(' '), (d.pkg || []).join(' ')].join(' '), act: 'disco', cat: 'album', id: d.id }));
    NEWS.forEach(n => items.push({ k: '记录', t: n.title, s: fmt(n.date) + ' · ' + (n.cat || ''), u: '#/record', q: [n.title, n.summary, (n.tags || []).join(' '), n.bodyText || ''].join(' '), act: 'post', cat: 'post', id: n.id }));
    XPOSTS.forEach(p => items.push({ k: 'X', t: String(p.text || '').split('\n')[0].slice(0, 48), s: '@' + p.acct + ' · ' + fmt(p.date), u: p.url, q: [p.text, p.zh, (p.tags || []).join(' '), p.acct].join(' '), act: 'x', cat: 'x', id: p.id }));
    const NAT = window.YZ_NATALIE && Array.isArray(window.YZ_NATALIE.articles) ? window.YZ_NATALIE.articles : [];
    NAT.forEach(a => items.push({ k: 'ナタリー', t: a.title || '媒体报道', s: fmt(a.date) + ' · ナタリー', u: a.url, q: [a.title, a.desc, a.date, a.cat, a.id].join(' '), act: 'url', cat: 'natalie', id: a.id }));
    UPDATES.forEach(u => items.push({ k: '本站更新', t: u.title || '档案更新', s: fmt(u.date) + ' · 更新日志', u: '#/updates', q: [u.title, u.date, (u.items || []).join(' ')].join(' '), act: 'updates', cat: 'update', id: u.date }));
    Object.keys(VEN).forEach(v => items.push({ k: '会场', t: v, s: VEN[v][0] + ' · ' + VEN[v][1], u: '#/live', q: [v, VEN[v][0], VEN[v][1]].join(' '), act: 'venue', cat: 'venue', id: v }));
    ALL_TOURS.forEach(t => items.push({ k: '巡演', t: t.name, s: (t.year || '') + ' · ' + ((t.shows || []).length ? (t.shows || []).length + ' 场' : '参考歌单'), u: '#/live', q: [t.name, t.jp, t.year, t.note || ''].join(' '), act: 'tour', cat: 'tour', id: t.name }));
    (MVS || []).forEach(m => items.push({ k: '影像', t: m.t, s: (m.d || '') + ' · ' + (m.sub || ''), u: m.u, q: [m.t, m.sub, m.d].join(' '), act: 'mv', cat: 'mv', id: m.u }));
    return items;
  }
  function normalizeSearchText(value) {
    return String(value == null ? '' : value).toLowerCase().normalize('NFKC').replace(/[\u30a1-\u30f6]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x60)).replace(/[\s\u3000・「」『』【】（）()［］\[\]{}.,，。!！?？:：;；'"`~～_—–-]+/g, '');
  }
  const SEARCH_ALIASES = {
    '米津玄師': ['kenshi yonezu', 'kenshiyonezu', 'よねづけんし', '요네즈켄시'],
    'ハチ': ['hachi', 'はち'], 'diorama': ['ディオラマ'], 'YANKEE': ['ヤンキー'],
    'BOOTLEG': ['ブートレグ'], 'STRAY SHEEP': ['ストレイシープ'], 'LOST CORNER': ['ロストコーナー'],
    'Lemon': ['レモン'], 'KICK BACK': ['キックバック'], 'IRIS OUT': ['アイリスアウト'],
    'M八七': ['m87', 'エムハチジュウナナ'], '地球儀': ['ちきゅうぎ', 'chikyugi'],
    '馬と鹿': ['うまとしか', 'umatoshika'], '感電': ['かんでん', 'kanden'],
    '春雷': ['しゅんらい', 'shunrai'], 'LOSER': ['ルーザー'], 'Flamingo': ['フラミンゴ']
  };
  function searchList(t) {
    if (!searchItems) searchItems = buildSearchIndex();
    const text = String(t || '').trim().toLowerCase();
    const normalized = normalizeSearchText(text);
    const aliasTerms = Object.keys(SEARCH_ALIASES).filter(k => SEARCH_ALIASES[k].some(a => normalizeSearchText(a) === normalized)).concat(Object.keys(SEARCH_ALIASES).filter(k => normalizeSearchText(k) === normalized));
    const pool = searchCat === 'all' ? searchItems : searchItems.filter(i => i.cat === searchCat);
    if (!text) {
      if (searchCat !== 'all') return pool.slice(0, 20);
      return pool.filter(i => i.k === '场次').slice(0, 4)
        .concat(pool.filter(i => i.k === '曲目').slice(0, 3), pool.filter(i => i.k === '作品').slice(0, 3));
    }
    return pool.filter(i => {
      const hay = normalizeSearchText([i.t, i.s, i.q, ...(SEARCH_ALIASES[i.t] || []), ...(SEARCH_ALIASES[i.id] || [])].join(' '));
      return hay.includes(normalized) || aliasTerms.some(a => hay.includes(normalizeSearchText(a)));
    }).slice(0, 30);
  }
  function searchHL(text, q) {
    const t = String(text == null ? '' : text), raw = String(q || '').trim();
    if (!raw) return esc(t);
    const lt = t.toLowerCase(), lq = raw.toLowerCase();
    let out = '', pos = 0, idx;
    while ((idx = lt.indexOf(lq, pos)) >= 0) {
      out += esc(t.slice(pos, idx)) + '<mark>' + esc(t.slice(idx, idx + lq.length)) + '</mark>';
      pos = idx + lq.length;
    }
    return out + esc(t.slice(pos));
  }
  let searchLastFocus = null;
  function openSearch(pre) {
    const el = $('#search');
    if (!el) return;
    if (!el.classList.contains('on')) searchLastFocus = document.activeElement;
    el.classList.add('on');
    document.body.style.overflow = 'hidden';
    searchCat = 'all';
    const inp = $('#search-q');
    if (inp) { inp.value = pre || ''; inp.focus(); renderSearch(inp.value); }
  }
  function closeSearch() {
    const el = $('#search');
    if (!el) return;
    const was = el.classList.contains('on');
    el.classList.remove('on');
    document.body.style.overflow = '';
    if (was && searchLastFocus && searchLastFocus.focus) {
      try { searchLastFocus.focus(); } catch (e) {}
    }
    searchLastFocus = null;
  }
  function setSearchCat(c) {
    searchCat = c || 'all';
    const inp = $('#search-q');
    renderSearch(inp ? inp.value : '');
  }
  function renderSearch(q) {
    const box = $('#search-res');
    if (!box) return;
    const cats = $('#search-cats');
    if (cats) cats.innerHTML = SEARCH_CATS.map(([k, l]) =>
      '<button type="button" class="chip' + (searchCat === k ? ' on' : '') + '" data-act="search-cat" data-cat="' + k + '" aria-pressed="' + (searchCat === k) + '">' + l + '</button>').join('');
    const t = String(q || '').trim();
    const list = searchList(t);
    if (!t) {
      box.innerHTML = '<div class="search__hint" style="border:0">' + (searchCat === 'all' ? '可搜场次、曲名、专辑、日文假名或常见罗马音' : '在「' + esc((SEARCH_CATS.find(c => c[0] === searchCat) || ['', ''])[1]) + '」里搜点什么') + '</div>' +
        list.map((i, idx) => searchRow(i, idx, t)).join('');
      searchSel = list.length ? 0 : -1;
      return;
    }
    searchSel = list.length ? 0 : -1;
    box.innerHTML = list.length ? list.map((i, idx) => searchRow(i, idx, t)).join('') : '<div class="empty">没有找到。换个词或换个分类试试。</div>';
  }
  function searchRow(i, idx, q) {
    return '<div class="search__item' + (idx === 0 ? ' on' : '') + '" data-act="search-go" data-idx="' + idx + '" role="option">' +
      '<i>' + esc(i.k) + '</i><span>' + searchHL(i.t, q) + '</span><em>' + searchHL(i.s || '', q) + '</em></div>';
  }
  function searchGo(idx) {
    const inp = $('#search-q');
    const list = searchList(inp ? inp.value : '');
    const it = list[idx];
    if (!it) return;
    closeSearch();
    doAct(it);
  }
  function doAct(it) {
    const A = window.V7 || {};
    if (it.act === 'show') { if (A.openShow) A.openShow(it.id); }
    else if (it.act === 'song') { if (A.openSong) A.openSong(it.id); }
    else if (it.act === 'album') { if (A.openAlbum) A.openAlbum(it.id); }
    else if (it.act === 'disco') { if (A.openDisco) A.openDisco(it.id); }
    else if (it.act === 'post') { location.hash = '#/post/' + encodeURIComponent(it.id); }
    else if (it.act === 'venue') { if (A.openVenue) A.openVenue(it.id); else { location.hash = '#/live'; state.tabs.live = 'venues'; if (A.go) A.go(); } }
    else if (it.act === 'tour') { const tk = (it.u || '').replace(/^#\/tour\//, '') || (A.tourKey ? A.tourKey(ALL_TOURS.find(x => x.name === it.id || x.id === it.id) || { name: it.id }) : it.id); location.hash = '#/tour/' + encodeURIComponent(tk); }
    else if (it.act === 'mv') { window.open(it.u, '_blank', 'noopener'); }
    else if (it.act === 'x' || it.act === 'url') { if (it.u) window.open(it.u, '_blank', 'noopener'); }
    else if (it.act === 'updates') { location.hash = '#/updates'; }
  }

  /* ── 路由 ── */
  const NAV = [
    ['', '首页', 'HOME'], ['live', '看', '見る'], ['works', '听', '聴く'], ['ticket', '玩', '遊ぶ'], ['more', '关于', 'この館']
  ];
  const DOCK = [['', '扉', '首页'], ['live', '現場', '现场'], ['works', '作品', '作品'], ['songs', '歌', '曲库'], ['more', 'その他', '更多']];
  const META = {
    home: ['LIVE RECEIPT｜米津玄师现场与作品档案', '整理米津玄师的现场演出、音乐作品和公开记录。可按巡演查场次，也可从歌曲、唱片和媒体报道查找相关资料。'],
    works: ['作品｜LIVE RECEIPT', '整理专辑、单曲、早期ハチ名义作品、合作与唱片目录；版本和价格以对应来源页面为准。'],
    live: ['现场｜LIVE RECEIPT', '按年份、巡演和城市查找演出。逐场曲序与参考歌单会分别标注。'],
    songs: ['曲库｜LIVE RECEIPT', '查看歌曲所属作品、公开汇总演唱次数，以及本站已收录的逐场现场记录。'],
    record: ['公开记录｜LIVE RECEIPT', '整理官网公告、公开账号动态、媒体报道和相关原文链接，并区分发布日期与本站收录日期。'],
    natalie: ['ナタリー报道索引｜LIVE RECEIPT', 'ナタリー（natalie.mu）自 2012 年以来的米津玄師相关报道索引，按时间顺序收录标题、日期、摘要与原文链接，不转载图片。'],
    ticket: ['小票工房｜LIVE RECEIPT', '勾选你去过的现场，生成一张属于自己的小票。数据只存在这台设备上。'],
    more: ['关于｜LIVE RECEIPT', '巡演对比、观演年报、附录与关于这份档案。'],
    post: ['资讯｜LIVE RECEIPT', '官方资讯原文与出处。'],
    tour: ['巡演｜LIVE RECEIPT', '一轮巡演的场次、会场与曲序覆盖。'],
    my: ['我的现场记录｜LIVE RECEIPT', '去过的现场与收藏，只存在这台设备上。'],
    studio: ['档案工作台｜LIVE RECEIPT V10', '查看现场、歌曲、作品和公开记录之间的关系，以及资料覆盖与来源可追溯性。'],
    updates: ['更新日志｜LIVE RECEIPT', '站点更新、数据校对与工程变更记录。']
  };
  window.V7 = { YZ, ADD, VEN, LINKS, NEWS, XDATA, XPOSTS, XACC, MVS, LAND, GHOST_SHOWS, WORLD_SHOWS, SHOWS, BY_ID, LEGACY_IDS, resolveId, ALBUMS, TOURS, ALL_TOURS, REF_TOURS, TOUR_BY_NAME, SONGS, SONG_SHOWS, UPDATES, SEARCH_CATS, stats, YEARS, CITY_COORD, GHOST_NAME, WORLD_NAME,
    DISCO, $, $$, esc, fmt, yr, uniq, store, art, toast, state, persistSel, persistFav, persistRc, openModal, closeModal, openSearch, closeSearch, renderSearch, setSearchCat, searchGo, searchHL, doAct, normalizeSearchText, SEARCH_ALIASES, persistPersonalNotes, persistPersonalFav, persistPlaylists, NAV, DOCK, META };
})();
