/* app.js — 米津玄師 现场档案 v3 */
(() => {
  'use strict';

  const YZ = window.YZ;
  let IMG_CAT = null;
  (function loadCat() {
    const i = new Image();
    i.onload = function () { IMG_CAT = i; if (typeof drawReport === 'function') { try { drawReport(); } catch (e) {} } };
    i.src = 'img/logo/cat-ink.png';
  })();
  window.__yzReceiptCatReady = function () { try { drawAll(); } catch (e) {} };

  /* 章节抬头：把十一卷各自的开篇牌挂上去 */
  const CHAPTERS = {
    'v-receipt': { no: '壱', zh: '一张小票', jp: 'ライブ・レシート', art: 'ghost', desc: '勾你去过的现场，它会自己长成一张纸。' },
    'v-archive': { no: '弐', zh: '年表', jp: '年譜', art: 'fish', desc: '按年份排的开场记录；逐场曲序与参考曲序分开标。' },
    'v-works': { no: '参', zh: '作品', jp: '作品集', art: 'moon', desc: '专辑、单曲、影像。封面都是他自己画的。' },
    'v-tour': { no: '肆', zh: '巡演', jp: '巡り', art: 'wires', desc: '七城十场的那年，还有国内的十二场。' },
    'v-songs': { no: '伍', zh: '曲库', jp: '曲目', art: 'halftone', desc: '每首歌被唱过几次、第一次和最近一次在哪。' },
    'v-compare': { no: '陸', zh: '对比', jp: '対比', art: 'pole', desc: '把两轮巡演并排，看哪些曲固定、哪些在换。' },
    'v-report': { no: '漆', zh: '年报', jp: '年報', art: 'moon', desc: '一年里你去过的现场，做成一张可以存的长图。' },
    'v-news': { no: '捌', zh: '记录', jp: '記録', art: 'fish', desc: '官方公开的近况与出镜，附原文链接。' },
    'v-extra': { no: '玖', zh: '余白', jp: '余白', art: 'cat', desc: '冷知识与术语。看不懂年表的时候来这儿。' },
    'v-links': { no: '拾', zh: '入口', jp: '入口', art: 'wires', desc: '官方与平台，一处集中。' },
    'v-about': { no: '末', zh: '手引き', jp: '手引き', art: 'ghost', desc: '这份档案是什么、从哪里来、该怎么读。' },
    'v-live': { no: '壱', zh: '现场', jp: 'ステージ', art: 'ghost', desc: '六件工具，围着你真正去过的那几场。' },
    'v-visual': { no: '柒', zh: '视觉', jp: '図像', art: 'moon', desc: '封面、标识、角色与周边；版权归原权利人。' },
    'v-person': { no: '捌', zh: '人物', jp: 'ひと', art: 'cat', desc: '从 ハチ 到 GHOST：一个人用两个名字写歌。' }
  };

  /* 年表 / 曲库 / 对比 / 关于 顶部共用一行统计，避免各处数字打架 */
  function paintStatsLine() {
    const S = statsAll();
    const txt = '收录 ' + S.totalShows + ' 场 · ' + S.tours + ' 轮巡演/活动 · ' + S.setlistShows +
      ' 场逐场曲序 · ' + S.songs + ' 首曲目 · ' + S.venues + ' 个场馆';
    ['archive', 'songs', 'compare', 'about', 'tour'].forEach(k => {
      const view = $('#v-' + k);
      if (!view || view.querySelector('.view-stats')) return;
      const p = document.createElement('p');
      p.className = 'view-stats';
      p.textContent = txt;
      const chap = view.querySelector('.chap');
      if (chap && chap.nextSibling) view.insertBefore(p, chap.nextSibling);
      else view.insertBefore(p, view.firstChild);
    });
  }

  function mountChapter() {
    Object.keys(CHAPTERS).forEach(id => {
      const v = document.getElementById(id);
      if (!v || v.querySelector(':scope > .chap')) return;
      const c = CHAPTERS[id];
      const el = document.createElement('header');
      el.className = 'chap';
      el.innerHTML = '<div class="chap__no">' + c.no + '<small>CHAPTER</small></div>' +
        '<div class="chap__t"><h2>' + c.zh + '</h2><p>' + c.desc + '</p></div>' +
        '<div class="chap__jp">' + c.jp.split('').join(' ') + '</div>' +
        '<span class="chap__art" data-art="' + c.art + '" data-art-w="0" aria-hidden="true"></span>';
      v.insertBefore(el, v.firstChild);
    });
  }
  const ADD = window.YZ_ADD || {};
  const VEN = window.YZ_VEN || {};
  const LINKS = window.YZ_LINKS || [];
  const MVS = window.YZ_MV || [];
  const NEWS = window.YZ_NEWS || [];
  const NEWS_CATS = window.YZ_NEWS_CATS || [];
  if (!YZ) return;

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const cut = (s, n) => { const t = String(s || ''); return t.length > n ? t.slice(0, n - 1) + String.fromCharCode(8230) : t; };
  const fmt = d => String(d || '').replace(/-/g, '.');
  const pad2 = n => String(n).padStart(2, '0');
  const yearOf = d => String(d || '').slice(0, 4);
  const on = (sel, ev, fn) => { const el = $(sel); if (el) el.addEventListener(ev, fn); };
  const uniq = a => [...new Set(a)];
  const save = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const load = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const pic = (base, alt) =>
    '<img src="' + base + '-480.webp" srcset="' + base + '-480.webp 480w, ' + base + '-960.webp 960w" sizes="(max-width:760px) 45vw, 220px" alt="' + esc(alt) + '" loading="lazy" decoding="async" onerror="this.closest(\'figure,.thumb,.nw\').classList.add(\'imgfail\');this.remove()">';

  /* ── 数据 ── */
  const shows = []
    .concat((YZ.ghost || []).map(s => Object.assign({}, s, { kind: 'ghost', tour: '2026 TOUR / GHOST', verified: true })))
    .concat((YZ.world || []).map(s => Object.assign({}, s, {
      kind: 'world', tour: '2025 WORLD TOUR / JUNK',
      verified: !!s.verified || ['上海', '台北'].indexOf(s.city) >= 0
    })))
    .map(s => {
      const ven = VEN[s.v] || [];
      return Object.assign({}, s, {
        id: s.id || (s.d + '-' + String(s.v || '').replace(/\s/g, '')),
        city: s.city || ven[0] || s.r || '—',
        country: s.country || ven[1] || '',
        s: s.s || [], e: s.e || []
      });
    })
    .sort((a, b) => (a.d < b.d ? 1 : -1));

  const byId = new Map(shows.map(s => [s.id, s]));
  const tourInfo = [
    { key: 'ghost2026', name: '2026 TOUR / GHOST', jp: 'TOUR / GHOST', year: '2026' },
    { key: 'world2025', name: '2025 WORLD TOUR / JUNK', jp: 'WORLD TOUR / JUNK', year: '2025' }
  ].map(t => Object.assign(t, { shows: shows.filter(s => s.tour === t.name) }));

  const cities = uniq(shows.map(s => s.city));
  const venueList = uniq(shows.map(s => s.v));
  const countries = uniq(shows.map(s => s.country).filter(Boolean));
  const years = uniq(shows.map(s => yearOf(s.d))).sort().reverse();

  const songMap = new Map();
  const touchSong = n => {
    if (!songMap.has(n)) songMap.set(n, { name: n, albums: new Set(), plays: 0, first: null, last: null, tours: new Set() });
    return songMap.get(n);
  };
  (YZ.albums || []).forEach(a => (a.songs || []).forEach(t => touchSong(t.n).albums.add(a.key)));
  shows.forEach(s => uniq([...(s.s || []), ...(s.e || [])]).forEach(n => {
    const r = touchSong(n);
    r.plays++; r.tours.add(s.kind);
    if (!r.first || s.d < r.first) r.first = s.d;
    if (!r.last || s.d > r.last) r.last = s.d;
  }));
  const songs = [...songMap.values()].sort((a, b) => b.plays - a.plays || a.name.localeCompare(b.name));
  const mvFor = name => MVS.find(m => m.t === name) || null;

  /* ── 状态 ── */
  const KEY = 'yz.live.v3';
  const state = {
    sel: new Set(), fav: new Set(), q: '', filter: 'all',
    attach: true, setMode: 'full', name: '', message: '', template: 'receipt',
    place: '', tourLabel: '', dateLabel: '',
    year: 'all', tour: 'all', city: 'all', venue: 'all', country: 'all', status: 'all',
    aq: '', sAlbum: 'all', sYear: 'all', sSort: 'plays', sScope: 'all', sTour: 'all', newsTab: 'news', newsCat: 'all', newsTag: '', vSort: 'plays'
  };

  function loadState() {
    let raw = null;
    try { raw = JSON.parse(load(KEY) || 'null'); } catch (e) {}
    if (raw) {
      ['sel', 'fav'].forEach(k => { if (Array.isArray(raw[k])) raw[k].forEach(id => { if (byId.has(id)) state[k].add(id); }); });
      ['attach', 'name', 'message', 'template', 'place', 'tourLabel', 'dateLabel', 'setMode'].forEach(k => { if (raw[k] != null) state[k] = raw[k]; });
    }
    if ($('#rc-name')) $('#rc-name').value = state.name || '';
    if ($('#rc-msg')) $('#rc-msg').value = state.message || '';
    if ($('#rc-place')) $('#rc-place').value = state.place || '';
    if ($('#rc-tour')) $('#rc-tour').value = state.tourLabel || '';
    if ($('#rc-date')) $('#rc-date').value = state.dateLabel || '';
  }
  function persist() {
    save(KEY, JSON.stringify({
      sel: [...state.sel], fav: [...state.fav], attach: state.attach, name: state.name,
      message: state.message, template: state.template, place: state.place,
      tourLabel: state.tourLabel, dateLabel: state.dateLabel, setMode: state.setMode
    }));
  }
  const picked = () => [...state.sel].map(id => byId.get(id)).filter(Boolean).sort((a, b) => (a.d < b.d ? -1 : 1));

  /* ── 路由 ── */
  const VIEWS = { '': 'home', home: 'home', live: 'live', visual: 'visual', person: 'person', receipt: 'receipt', archive: 'archive', works: 'works', tour: 'tour', songs: 'songs', compare: 'compare', report: 'report', news: 'news', extra: 'extra', links: 'links', about: 'about', venues: 'venues' };
  const META = {
    home: ['米津玄師 现场档案｜把小票留给去过的现场', '米津玄師非官方现场档案：159 场公演、曲序、巡演地图，和一张可以保存的小票。'],
    receipt: ['我的小票｜米津玄師 现场档案', '勾选去过的公演，生成一张可以保存、分享的小票；记录只存在你的浏览器里。'],
    archive: ['年表｜米津玄師 现场档案', '按年份、巡演、城市、场馆筛选全部公演，逐场看曲序、返场与来源。'],
    works: ['作品｜米津玄師 现场档案', '专辑、单曲与影像，按现场被演奏的次数排列。'],
    tour: ['巡演与地图｜米津玄師 现场档案', '七城十场与国内巡演，点城市看那一站的场次与场馆。'],
    songs: ['曲库｜米津玄師 现场档案', '每首歌的专辑、现场次数、首次与最近一次被演奏、相关巡演与 MV。'],
    compare: ['巡演对比｜米津玄師 现场档案', '把两三轮巡演放在一起：场次、城市、固定曲与轮换曲。'],
    report: ['年度报告｜米津玄師 现场档案', '把一年的观演记录做成一张可以分享的长图。'],
    news: ['资讯｜米津玄師 现场档案', '官方资讯与采访出镜，附原文链接与抓取日期。'],
    extra: ['附录｜米津玄師 现场档案', '冷知识与演出术语，给第一次看年表的人。'],
    links: ['官方入口｜米津玄師 现场档案', '官网、音乐平台、社交、票务与周边的直链。'],
    about: ['关于｜米津玄師 现场档案', '非官方粉丝作品；数据来自公开资料，欢迎勘误。']
  };

  function repaintArt() {
    if (!window.YZArt) return;
    const now = Date.now();
    if (repaintArt._t && now - repaintArt._t < 60) return;
    repaintArt._t = now;
    YZArt.mount(document);
  }

  function route() {
    const raw = (location.hash || '').replace(/^#\/?/, '').split('?')[0];
    if (raw.indexOf('album/') === 0) {
      $$('.view').forEach(v => v.classList.toggle('on', v.id === 'v-album'));
      $$('.nav a').forEach(a2 => a2.setAttribute('aria-current', 'false'));
      renderAlbum(raw.slice(6));
      if (window.YZArt && YZArt.mount) YZArt.mount();
    window.scrollTo(0, 0);
      return;
    }
    if (raw.indexOf('song/') === 0) {
      $$('.view').forEach(v => v.classList.toggle('on', v.id === 'v-song'));
      $$('.nav a').forEach(a2 => a2.setAttribute('aria-current', 'false'));
      renderSong(raw.slice(5));
      if (window.YZArt && YZArt.mount) YZArt.mount();
    window.scrollTo(0, 0);
      return;
    }
    if (raw.indexOf('news/') === 0) {
      const id = raw.slice(5);
      $$('.view').forEach(v => v.classList.toggle('on', v.id === 'v-post'));
      $$('.nav a').forEach(a2 => a2.setAttribute('aria-current', 'false'));
      renderPost(id);
      document.title = '资讯｜' + (NEWS.find(x => x.id === id) || {}).title + '｜ライブ・レシート';
      if (window.YZArt && YZArt.mount) YZArt.mount();
    window.scrollTo(0, 0);
      return;
    }
    const name = VIEWS[raw] || 'home';
    $$('.view').forEach(v => v.classList.toggle('on', v.id === 'v-' + name));
    $$('.nav a').forEach(a => {
      const t = (a.getAttribute('href') || '').replace(/^#\/?/, '');
      a.setAttribute('aria-current', VIEWS[t] === name ? 'page' : 'false');
    });
    const m = META[name] || META.home;
    document.title = m[0];
    const d = $('meta[name="description"]'); if (d) d.setAttribute('content', m[1]);
    const og = $('meta[property="og:title"]'); if (og) og.setAttribute('content', m[0]);
    const ou = $('meta[property="og:url"]'); if (ou) ou.setAttribute('content', location.origin + location.pathname + '#/' + name);
    closeSheet();
    if (name === 'receipt') { renderReceiptFilters(); renderPicker(); drawAll(); }
    if (name === 'archive') renderArchive();
    if (name === 'works') renderWorks();
    if (name === 'tour') renderMap();
    if (name === 'songs') renderSongs();
    if (name === 'compare') renderCompare();
    if (name === 'report') renderReportIntro();
    if (name === 'news') renderNews();
    if (name === 'extra') renderExtra();
    if (name === 'links') renderLinks();
  }

  /* ── 首页 ── */
  function renderHome() {
    const latest = shows[0];
    const el = $('#latest');
    if (el) el.innerHTML = '最近收录 <b>' + fmt(latest.d) + '</b>　' + esc(latest.v) + '・' + esc(latest.city) + '　<a class="chip" href="#/archive">' + esc(latest.tour) + '</a>';
    const st = $('#stats');
    if (st) {
      const S = statsAll();
      st.innerHTML = [
        [S.totalShows, '场公演', '收录的全部场次'],
        [S.tours, '轮巡演 / 活动', '含世界巡演、单独公演'],
        [S.setlistShows, '场逐场曲序', '有较完整曲序的场次'],
        [S.songs, '首收录曲目', '曲库里能查到的歌'],
        [S.venues, '个场馆', '同一场馆只算一次']
      ].map(([n, l, d]) => '<div class="stat"><b>' + n + '</b><em>' + l + '</em><i>' + d + '</i></div>').join('');
      const note = $('#stats-note');
      if (note) note.innerHTML = '到 ' + ((YZ.meta && YZ.meta.updated) || '2026.12') + ' 为止，公开可查的公演共 ' + S.totalShows +
        ' 场；其中 ' + S.setlistShows + ' 场有逐场曲序（2026 GHOST 与 2025 WORLD TOUR），其余按巡演收录「基本セットリスト」，标为参考。曲库里的「场次」也只统计这 ' +
        S.setlistShows + ' 场。';
    }
    const tl = $('#home-timeline');
    if (tl) tl.innerHTML = (YZ.timeline || []).slice(0, 6).map(t =>
      '<li><span class="mono">' + esc(t.y || '') + '</span><b>' + esc(t.t || t.name || '') + '</b><p>' + esc(t.b || t.desc || '') + '</p></li>').join('');
    const ha = $('#home-albums');
    if (ha) ha.innerHTML = (YZ.albums || []).slice(0, 6).map(a =>
      '<a class="albmin" href="#/works"><span class="cv">' + pic('img/albums/' + a.key, a.name) + '</span>' +
      '<b>' + esc(a.name) + '</b><span class="mono">' + esc(String(a.year || '')) + '</span></a>').join('');
    const hn = $('#home-news');
    if (hn) hn.innerHTML = NEWS.slice(0, 3).map(n =>
      '<a class="nwmin" href="' + esc(n.u) + '" target="_blank" rel="noopener"><time class="mono">' + esc(fmt(n.d)) + '</time>' +
      '<b>' + esc(n.t) + '</b><span>' + esc(cut(n.b || '', 60)) + '</span></a>').join('');

    const cv = $('#sample-cv');
    if (cv) {
      const picks = shows.filter(s => s.kind === 'ghost').slice(0, 2);
      window.YZReceipt.draw(cv, { picks, template: 'stub', attach: false, name: 'YONEZU FAN', place: '上海・台北・東京' });
    }
  }

  /* 全站唯一的一套统计口径：首页、关于、年表、曲库、对比都从这里取 */
  function statsAll() {
    const tourN = (YZ.tours || []).length + ((YZ.ghost || []).length ? 1 : 0);
    const encore = shows.reduce((n, s) => n + (s.e || []).length, 0);
    const main = shows.reduce((n, s) => n + (s.s || []).length, 0);
    return {
      totalShows: tourShows(),
      tours: tourN,
      setlistShows: shows.length,
      songs: songMap.size,
      venues: venueList.length,
      cities: cities.length,
      mainSongs: main,
      encoreSongs: encore
    };
  }

  function tourShows() { return (YZ.tours || []).reduce((s, t) => s + (t.shows || 0), 0) + (YZ.ghost || []).length - 14; }

  /* ── 筛选 ── */
  const opt = (v, cur, label) => '<option value="' + esc(v) + '"' + (cur === v ? ' selected' : '') + '>' + esc(label || v) + '</option>';
  const selectFld = (id, label, cur, list, allLabel) =>
    '<label class="fld"><span>' + label + '</span><select id="' + id + '">' + opt('all', cur, allLabel || '全部' + label) + list.map(v => opt(v, cur)).join('') + '</select></label>';

  function matchShow(s) {
    if (state.filter === 'fav') return state.fav.has(s.id);
    if (state.filter === 'sel') return state.sel.has(s.id);
    if (state.filter === 'ghost') return s.kind === 'ghost';
    if (state.filter === 'world') return s.kind === 'world';
    return true;
  }
  const matchQuery = s => !state.q || [s.d, s.v, s.city, s.country, s.tour].join(' ').toLowerCase().includes(state.q.toLowerCase());
  const matchGeo = s =>
    (state.year === 'all' || yearOf(s.d) === state.year) &&
    (state.tour === 'all' || s.tour === state.tour) &&
    (state.city === 'all' || s.city === state.city) &&
    (state.venue === 'all' || s.v === state.venue) &&
    (state.country === 'all' || s.country === state.country) &&
    (state.status === 'all' || (state.status === 'verified' ? s.verified : !s.verified));
  const filtered = () => shows.filter(s => matchShow(s) && matchQuery(s) && matchGeo(s));

  function pickRow(s) {
    const on_ = state.sel.has(s.id), fav = state.fav.has(s.id);
    return '<li class="pick' + (on_ ? ' on' : '') + '" data-id="' + esc(s.id) + '">' +
      '<label class="pchk"><input type="checkbox" ' + (on_ ? 'checked' : '') + ' aria-label="' + fmt(s.d) + ' ' + esc(s.v) + ' 加入小票"></label>' +
      '<div class="pdate">' + fmt(s.d) + '<span>（' + (s.w || '—') + '）' + (s.time || '') + '</span></div>' +
      '<div class="ptour">' + esc(s.tour) + '</div>' +
      '<div class="pven">' + esc(s.v) + '<span>' + esc(s.city) + '・' + (s.verified ? '曲序已确认' : '曲序推定') + '</span></div>' +
      '<div class="pn"><button class="star' + (fav ? ' on' : '') + '" aria-pressed="' + fav + '" aria-label="收藏这一场">★</button><span class="mono">' + ((s.s || []).length + (s.e || []).length) + '</span>曲</div>' +
      '</li>';
  }

  function renderPicker() {
    const box = $('#pick-list');
    if (!box) return;
    const list = filtered();
    box.innerHTML = list.length ? list.map(pickRow).join('') : '<li class="picks-empty">这个条件下没有场次，把筛选放宽一点试试。</li>';
    ['#sel-count', '#rc-count', '#mob-count'].forEach(sel => { const el = $(sel); if (el) el.textContent = state.sel.size; });
    $$('.chip[data-filter]').forEach(c => c.classList.toggle('on', c.dataset.filter === state.filter));
  }

  function renderReceiptFilters() {
    const box = $('#rc-filters');
    if (!box) return;
    box.innerHTML = [
      selectFld('r-year', '年份', state.year, years),
      selectFld('r-tour', '巡演', state.tour, uniq(shows.map(s => s.tour))),
      selectFld('r-city', '城市', state.city, cities),
      selectFld('r-venue', '场馆', state.venue, venueList),
      selectFld('r-country', '国家', state.country, countries),
      '<label class="fld"><span>曲序</span><select id="r-status">' + opt('all', state.status, '全部') + opt('verified', state.status, '已确认') + opt('est', state.status, '推定') + '</select></label>'
    ].join('');
  }

  /* ── 小票 ── */
  function receiptOpts() {
    const picks = picked();
    return {
      picks, name: state.name, message: state.message, template: state.template,
      attach: state.attach, setMode: state.setMode,
      place: state.place || (picks.length ? picks[0].city + '・' + picks[0].v : ''),
      tour: state.tourLabel, dateLabel: state.dateLabel || (picks.length ? fmt(picks[0].d) : '')
    };
  }

  function drawAll() {
    const cv = $('#rc-cv');
    if (!cv) return;
    const res = window.YZReceipt.draw(cv, receiptOpts());
    const st = res && res.stats;
    if (st) {
      if ($('#rc-sum')) $('#rc-sum').innerHTML = [[st.shows, '场'], [st.cities, '城市'], [st.venues, '场馆'], [st.tours, '巡演'], [st.songs + st.encores, '曲（含返场）']]
        .map(([n, l]) => '<div><b>' + n + '</b><span>' + l + '</span></div>').join('');
      if ($('#rc-hi')) $('#rc-hi').textContent = st.top.length
        ? '最常听到的是：' + st.top.slice(0, 3).map(([n, c]) => n + '（' + c + ' 次）').join('、')
        : '勾几场，这里会写下你最常听到的歌。';
    }
    if ($('#preview-count')) $('#preview-count').textContent = state.sel.size;
  }

  const blobOf = cv => new Promise((res, rej) => cv.toBlob(b => (b ? res(b) : rej(new Error('empty'))), 'image/png'));

  async function doSave() {
    const tip = $('#rc-tip');
    try {
      const b = await blobOf($('#rc-cv'));
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b);
      a.download = 'yonezu-receipt-' + (state.sel.size || 0) + 'shows.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      tip.textContent = '存好了，在下载文件夹里。';
    } catch (e) { tip.textContent = '这个浏览器不给直接下载，长按小票另存也行。'; }
  }
  async function doShare() {
    const tip = $('#rc-tip');
    try {
      const b = await blobOf($('#rc-cv'));
      const file = new File([b], 'yonezu-receipt.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: '我的米津玄師小票', text: '去过的现场，收成一张小票。' });
        tip.textContent = '分享面板打开了。'; return;
      }
      throw new Error('no-share');
    } catch (e) { tip.textContent = '系统分享没打开——用「保存图片」或长按小票。'; }
  }
  async function doCopy() {
    const tip = $('#rc-tip');
    try {
      const b = await blobOf($('#rc-cv'));
      if (!navigator.clipboard || !window.ClipboardItem) throw new Error('no');
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]);
      tip.textContent = '复制好了，去聊天窗口 Ctrl+V。';
    } catch (e) { tip.textContent = '这个浏览器不给写剪贴板，用「保存图片」更稳。'; }
  }
  function longPreview() {
    const cv = $('#rc-cv'), box = $('#longbox');
    if (!cv || !box) return;
    box.innerHTML = '<img alt="小票长图预览" src="' + cv.toDataURL('image/png') + '"><button class="btn ghost" data-long-close>关闭</button>';
    box.classList.add('on'); box.focus();
  }
  function closeSheet() { const s = $('#sheet'); if (s) { s.classList.remove('on'); s.setAttribute('aria-hidden', 'true'); } }
  function openSheet() {
    const s = $('#sheet');
    const cv = $('#rc-cv');
    if (cv && $('#sheet-img')) $('#sheet-img').src = cv.toDataURL('image/png');
    if (s) { s.classList.add('on'); s.setAttribute('aria-hidden', 'false'); }
  }

  function archiveJSON() {
    return JSON.stringify({ app: 'yonezu-live-archive', version: 3, exportedAt: new Date().toISOString(), shows: [...state.sel], fav: [...state.fav], name: state.name, message: state.message, template: state.template }, null, 2);
  }
  function importJSON(text) {
    let d;
    try { d = JSON.parse(text); } catch (e) { return '这不是 JSON 文件。'; }
    if (!d || !Array.isArray(d.shows)) return '文件里没有 shows 字段。';
    const ok = d.shows.filter(id => byId.has(id));
    state.sel = new Set(ok);
    if (Array.isArray(d.fav)) state.fav = new Set(d.fav.filter(id => byId.has(id)));
    if (d.name) { state.name = d.name; if ($('#rc-name')) $('#rc-name').value = d.name; }
    if (d.message) { state.message = d.message; if ($('#rc-msg')) $('#rc-msg').value = d.message; }
    if (d.template) state.template = d.template;
    persist(); renderPicker(); drawAll();
    return '读进来 ' + ok.length + ' 场' + (d.shows.length - ok.length ? '，跳过 ' + (d.shows.length - ok.length) + ' 条对不上的' : '') + '。';
  }

  /* ── 年表 ── */
  const YEAR_NOTES = {
    '2010': '第一张自主制作盘，词曲编曲封面几乎一个人做完。',
    '2012': '用本名发行第一张专辑 diorama，同一双手换了一种活法。',
    '2014': 'YANKEE 拿到公信榜冠军，「アイネクライネ」开始被翻唱。',
    '2017': 'BOOTLEG 之后，他的歌出现在每条街上。',
    '2018': 'Lemon 成为这十年被播放最多的一首日语歌。',
    '2020': 'STRAY SHEEP 百万销量，也在 Fortnite 里办了一场演唱会。',
    '2022': 'KICK BACK 拿到 RIAA 金唱片认证。',
    '2023': '地球儀 写给宫崎骏，也是他名下的第 100 首作品。',
    '2024': 'LOST CORNER：二十首，把「告别」写成了整张唱片。',
    '2025': '第一次把专场开到上海与台北，七城十场。',
    '2026': 'GHOST 巡演从 11 月开始，把「幽灵」做成了舞台主题。'
  };

  function renderArchive() {
    const wrap = $('#archive-filters');
    if (wrap) {
      wrap.innerHTML = [
        selectFld('a-year', '年份', state.year, years),
        selectFld('a-tour', '巡演', state.tour, uniq(shows.map(s => s.tour))),
        selectFld('a-city', '城市', state.city, cities),
        selectFld('a-venue', '场馆', state.venue, venueList),
        selectFld('a-country', '国家', state.country, countries),
        '<label class="fld"><span>曲序</span><select id="a-status">' + opt('all', state.status, '全部') + opt('verified', state.status, '已确认') + opt('est', state.status, '推定') + '</select></label>',
        '<label class="fld grow"><span>搜索</span><input id="a-q" type="search" placeholder="场馆 / 城市 / 日期" value="' + esc(state.aq) + '"></label>'
      ].join('');
    }
    const box = $('#archive-list');
    if (!box) return;
    const q = state.aq.toLowerCase();
    const list = shows.filter(s =>
      (!q || [s.d, s.v, s.city, s.country, s.tour].join(' ').toLowerCase().includes(q)) &&
      (state.year === 'all' || yearOf(s.d) === state.year) &&
      (state.tour === 'all' || s.tour === state.tour) &&
      (state.city === 'all' || s.city === state.city) &&
      (state.venue === 'all' || s.v === state.venue) &&
      (state.country === 'all' || s.country === state.country) &&
      (state.status === 'all' || (state.status === 'verified' ? s.verified : !s.verified))
    );
    const groups = new Map();
    list.forEach(s => { if (!groups.has(s.tour)) groups.set(s.tour, []); groups.get(s.tour).push(s); });
    const yearNote = YEAR_NOTES;
    box.innerHTML = [...groups.entries()].map(([tour, arr]) => {
      const yk = String((arr[0] || {}).d || '').slice(0, 4);
      const note = yearNote[yk];
      return '<section class="tblock"><header class="tblock-h"><h2>' + esc(tour) + '</h2>' +
      '<span class="mono">' + arr.length + ' 场 / ' + uniq(arr.map(x => x.city)).length + ' 城</span></header>' +
      (note ? '<p class="tblock-note"><span class="mono">' + esc(yk) + '</span>' + esc(note) + '</p>' : '') +
      '<ol class="shows">' + arr.map(s => '<li><button class="show-row" data-show="' + esc(s.id) + '">' +
        '<span class="d">' + fmt(s.d) + '（' + (s.w || '—') + '）' + (s.time || '') + '</span>' +
        '<span class="v">' + esc(s.v) + '</span><span class="c">' + esc(s.city) + '</span>' +
        '<span class="k' + (s.verified ? '' : ' est') + '">' + (s.verified ? '已确认' : '推定') + '</span>' +
        '<span class="n mono">' + ((s.s || []).length + (s.e || []).length) + ' 曲</span></button></li>').join('') +
      '</ol></section>';
    }).join('') || '<p class="picks-empty">没有符合条件的场次。</p>';
  }

  function openDetail(id) {
    const s = byId.get(id);
    const box = $('#detail');
    if (!s || !box) return;
    const ven = VEN[s.v] || [];
    const li = (n, i, p) => '<li><span class="mono">' + p + pad2(i + 1) + '</span><span class="nm">' + esc(n) + '</span></li>';
    $('#detail-body').innerHTML =
      '<header class="dt-h"><p class="eyebrow">' + esc(s.tour) + '</p>' +
      '<h2>' + fmt(s.d) + '（' + (s.w || '—') + '）' + (s.time || '') + '</h2>' +
      '<p class="dt-ven"><a href="#/venues">' + esc(s.v) + '</a><span>' + esc(s.city) + (s.country ? '・' + esc(s.country) : '') + '</span></p></header>' +
      '<dl class="dt-meta">' +
      '<div><dt>曲序状态</dt><dd>' + (s.verified ? '逐场确认' : '推定（参考基本セットリスト）') + '</dd></div>' +
      '<div><dt>曲数</dt><dd>' + ((s.s || []).length + (s.e || []).length) + ' 首' +
        ((s.e || []).length ? '（正篇 ' + (s.s || []).length + ' ＋ 返场 ' + (s.e || []).length + '）' : '（正篇）') + '</dd></div>' +
      '<div><dt>数据更新</dt><dd>' + ((YZ.meta && YZ.meta.updated) || '2026-12-13') + '</dd></div>' +
      (ven[4] ? '<div><dt>容量（约）</dt><dd>' + Number(ven[4]).toLocaleString() + ' 人</dd></div>' : '') +
      (ven[5] ? '<div><dt>交通</dt><dd>' + esc(ven[5]) + '</dd></div>' : '') +
      '<div><dt>来源</dt><dd>' + (s.kind === 'ghost'
        ? '<a href="https://makeitmetal.jp/" target="_blank" rel="noopener">OTO SQUARE（セトリ一覧）</a>'
        : '<a href="https://reissuerecords.net/news/" target="_blank" rel="noopener">官方公告与公演报道</a>') +
      (s.verified ? '' : '・含推定') + '</dd></div></dl>' +
      (ven[6] ? '<p class="dt-link"><a class="btn ghost sm" href="' + esc(ven[6]) + '" target="_blank" rel="noopener">场馆官网</a></p>' : '') +
      '<p class="dt-xref">' +
      '<a href="#/archive">同年表其它场次</a>' +
      ((window.YZ_NEWS || []).filter(n => (n.refs || {}).tour && (YZ.tours || []).some(t => t.id === n.refs.tour && t.name === s.tour)).length
        ? '　·　<a href="#/news">相关资讯</a>' : '') +
      '　·　<a href="#/compare">巡演对比</a></p>' +
      ((s.s || []).length ? '<h3 class="dt-sub">本编</h3><ol class="dt-set">' + (s.s || []).map((n, i) => li(n, i, '')).join('') + '</ol>' : '') +
      ((s.e || []).length ? '<h3 class="dt-sub">返场 / ENCORE</h3><ol class="dt-set">' + (s.e || []).map((n, i) => li(n, i, 'E')).join('') + '</ol>' : '') +
      '<div class="dt-act"><button class="btn" data-detail-add="' + esc(s.id) + '">' + (state.sel.has(s.id) ? '已在小票里 · 再加一次' : '加入我的小票') + '</button>' +
      '<button class="btn ghost" data-detail-close>关闭</button></div>';
    box.classList.add('on');
    box.setAttribute('aria-hidden', 'false');
    const c = $('[data-detail-close]', box); if (c) c.focus();
  }
  function closeDetail() {
    const box = $('#detail');
    if (!box) return;
    box.classList.remove('on');
    box.setAttribute('aria-hidden', 'true');
  }

  /* ── 作品 ── */
  function renderWorks() {
    const grid = $('#works-grid');
    if (grid) {
      grid.innerHTML = (YZ.albums || []).slice().sort((a, b) => (b.total || 0) - (a.total || 0)).map(a =>
        '<figure class="alb"><div class="cv">' + pic('img/albums/' + a.key, a.name + ' 封面') +
        '<span class="yr">' + esc(String(a.year || '')) + '</span></div><figcaption>' +
        '<h3>' + esc(a.name) + '</h3><p class="jp">' + esc(a.jp || '') + '</p>' +
        '<p class="ds">' + esc(a.story || '') + '</p>' +
        '<p class="tk">' + (a.tracks || []).map(esc).join(' / ') + '</p>' +
        '<p class="sm"><span class="mono">' + (a.count || (a.songs || []).length) + '</span> 曲・现场被演奏 <span class="mono">' + (a.total || 0) + '</span> 次</p>' +
        '</figcaption></figure>').join('');
    }
    const mvs = $('#works-mvs');
    if (mvs) {
      mvs.innerHTML = MVS.map(m =>
        '<figure class="mv"><div class="thumb">' + pic(m.img.replace(/\.(jpg|png)$/, ''), m.t) +
        '<span class="play" aria-hidden="true">▶</span></div><figcaption>' +
        '<h3>' + esc(m.t) + '</h3><p>' + esc(m.sub || '') + '</p><p class="mono">' + esc(m.d || '') + '</p>' +
        '<a class="btn ghost sm" href="' + esc(m.u) + '" target="_blank" rel="noopener">在 YouTube 打开</a>' +
        '</figcaption></figure>').join('');
    }
  }

  /* ── 地图 ── */
  let mapSel = null;
  function cityPoints() {
    const map = new Map();
    shows.forEach(s => {
      const v = VEN[s.v] || [];
      if (!map.has(s.city)) map.set(s.city, { city: s.city, lat: v[2], lon: v[3], country: v[1], shows: [] });
      map.get(s.city).shows.push(s);
    });
    return [...map.values()].filter(p => p.lat != null)
      .map(p => Object.assign(p, { jp: p.country === '日本' }));
  }
  function renderMap() {
    const svg = $('#map');
    if (!svg) return;

    /* 世界盘：只放 8 个海外/跨境城市，日本整体收进小图 */
    const X = lon => (lon + 180) / 360 * 1000;
    const Y = lat => (90 - lat) / 180 * 500;
    let g = (window.YZArt && YZArt.world) ? YZArt.world({ w: 1000 }).replace('<svg viewBox="0 0 1000 500" width="1000" aria-hidden="true">', '<g>').replace('</svg>', '</g>') : '';

    /* 经纬网：像一张坐标纸 */
    for (let lon = -150; lon <= 150; lon += 30) {
      const strong = lon % 90 === 0;
      g += `<line x1="${X(lon)}" y1="0" x2="${X(lon)}" y2="500" stroke="rgba(22,19,15,${strong ? .16 : .07})" stroke-dasharray="${strong ? '' : '2 6'}"/>`;
      if (strong) g += `<text x="${X(lon) + 5}" y="15" font-size="11" fill="#8a8073" font-family="ui-monospace">${Math.abs(lon)}°${lon < 0 ? 'W' : 'E'}</text>`;
    }
    [60, 30, 0, -30].forEach(lat => {
      g += `<line x1="0" y1="${Y(lat)}" x2="1000" y2="${Y(lat)}" stroke="rgba(22,19,15,${lat === 0 ? .18 : .08})" stroke-dasharray="${lat === 0 ? '' : '2 6'}"/>`;
      g += `<text x="6" y="${Y(lat) - 6}" font-size="11" fill="#8a8073" font-family="ui-monospace">${Math.abs(lat)}°${lat < 0 ? 'S' : 'N'}</text>`;
    });

    const pts = cityPoints().filter(p => !p.jp);
    const sorted = pts.slice().sort((a, b) => a.lon - b.lon);
    if (sorted.length > 1) {
      g += '<path d="' + sorted.map((p, i) => (i ? 'L' : 'M') + X(p.lon).toFixed(1) + ',' + Y(p.lat).toFixed(1)).join(' ') +
        '" fill="none" stroke="rgba(189,58,43,.42)" stroke-width="1.1" stroke-dasharray="4 4"/>';
    }
    /* 日本：一个聚合点，指向小图 */
    const jpAll = cityPoints().filter(p => p.jp);
    if (jpAll.length) {
      const cx = X(138.5), cy = Y(36.5);
      g += `<g class="city jp-cluster" data-city="__jp" tabindex="0" role="button" aria-label="日本国内 ${jpAll.reduce((n, p) => n + p.shows.length, 0)} 场">
        <circle cx="${cx}" cy="${cy}" r="11" fill="transparent"/>
        <circle cx="${cx}" cy="${cy}" r="3.2" fill="#596b58"/>
        <circle cx="${cx}" cy="${cy}" r="7" fill="none" stroke="rgba(89,107,88,.5)"/>
        <text x="${cx + 13}" y="${cy + 10}" font-size="14" fill="#596b58" font-family="Yu Mincho, serif">国内</text>
        <text x="${cx + 13}" y="${cy + 24}" font-size="10" fill="#8a8073" font-family="ui-monospace">${jpAll.reduce((n, p) => n + p.shows.length, 0)} 场</text>
      </g>`;
    }
    /* 每个城市手工排标签：东亚这一簇容易叠，用引线拉开 */
    const LBL = {
      'ロサンゼルス': [-14, 4, 'end'],
      'ニューヨーク': [14, -6, 'start'],
      'ロンドン': [-14, -10, 'end'],
      'パリ': [16, 14, 'start'],
      'ソウル': [-12, -28, 'end'],
      '上海': [-34, 20, 'end'],
      '台北': [-34, 4, 'end']
    };
    const EA = ['上海', '台北', 'ソウル'];
    pts.forEach((p, i) => {
      const cx = X(p.lon), cy = Y(p.lat);
      if (EA.indexOf(p.city) >= 0) {
        g += `<g class="city" data-city="${esc(p.city)}" tabindex="0" role="button" aria-label="${esc(p.city)}，${p.shows.length} 场">
          <circle cx="${cx}" cy="${cy}" r="14" fill="transparent"/>
          <circle cx="${cx}" cy="${cy}" r="3.6" fill="#bd3a2b"/>
        </g>`;
        return;
      }
      const lb = LBL[p.city] || [14, -6, 'start'];
      const lx = cx + lb[0], ly = cy + lb[1], anc = lb[2];
      const lead = Math.abs(lb[0]) > 18 || Math.abs(lb[1]) > 18;
      g += `<g class="city" data-city="${esc(p.city)}" tabindex="0" role="button" aria-label="${esc(p.city)}，${p.shows.length} 场">
        <circle cx="${cx}" cy="${cy}" r="14" fill="transparent"/>
        <circle cx="${cx}" cy="${cy}" r="3.6" fill="#bd3a2b"/>
        <circle cx="${cx}" cy="${cy}" r="7.4" fill="none" stroke="rgba(189,58,43,.35)"/>` +
        (lead ? `<line x1="${cx}" y1="${cy}" x2="${lx + (anc === 'end' ? 4 : -4)}" y2="${ly - 5}" stroke="rgba(22,19,15,.3)" stroke-dasharray="2 3"/>` : '') +
        `<text x="${lx}" y="${ly}" font-size="19" fill="#15120e" text-anchor="${anc}" font-family="Yu Mincho, serif">${esc(p.city)}</text>
        <text x="${lx}" y="${ly + 17}" font-size="12" fill="#8a8073" text-anchor="${anc}" font-family="ui-monospace">${p.shows.length} 场</text>
      </g>`;
    });
    /* 东亚三城的虚线框，指向右侧小图 */
    const eaBox = (() => {
      const e = pts.filter(p => EA.indexOf(p.city) >= 0);
      if (!e.length) return '';
      const xs = e.map(p => X(p.lon)), ys = e.map(p => Y(p.lat));
      const x1 = Math.min.apply(null, xs) - 26, x2 = Math.max.apply(null, xs) + 30;
      const y1 = Math.min.apply(null, ys) - 26, y2 = Math.max.apply(null, ys) + 26;
      return `<rect x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}" fill="none" stroke="rgba(189,58,43,.32)" stroke-dasharray="4 4"/>` +
        `<text x="${x2 - 4}" y="${y1 - 8}" font-size="12" fill="#bd3a2b" text-anchor="end" font-family="ui-monospace">东亚 · 见下图</text>`;
    })();
    g = eaBox + g;
    svg.innerHTML = g;

    /* 东亚小图：420×210，三城拉开、标签靠左带引线 */
    const em = $('#emap');
    if (em) {
      const E = { 'ソウル': [336, 56], '上海': [304, 106], '台北': [258, 168] };
      let s = '<rect x="6" y="6" width="408" height="198" fill="none" stroke="rgba(22,19,15,.16)"/>';
      s += '<text x="16" y="26" font-size="10" fill="#8a8073" font-family="ui-monospace">20°–42°N ・ 116°–130°E</text>';
      pts.filter(p => EA.indexOf(p.city) >= 0).forEach(p => {
        const xy = E[p.city] || [300, 100];
        const lx = 150;
        s += `<g class="city" data-city="${esc(p.city)}" tabindex="0" role="button" aria-label="${esc(p.city)}，${p.shows.length} 场">
          <circle cx="${xy[0]}" cy="${xy[1]}" r="16" fill="transparent"/>
          <circle cx="${xy[0]}" cy="${xy[1]}" r="4.2" fill="#bd3a2b"/>
          <line x1="${xy[0] - 5}" y1="${xy[1]}" x2="${lx + 10}" y2="${xy[1] - 5}" stroke="rgba(189,58,43,.35)" stroke-dasharray="2 3"/>
          <text x="${lx}" y="${xy[1]}" font-size="20" fill="#15120e" text-anchor="end" font-family="Yu Mincho, serif">${esc(p.city)}</text>
          <text x="${lx}" y="${xy[1] + 17}" font-size="12" fill="#8a8073" text-anchor="end" font-family="ui-monospace">${p.shows.length} 场</text>
        </g>`;
      });
      em.innerHTML = s;
    }

    /* 日本小图：420×210，六县散开、标签靠左 */
    const jm = $('#jmap');
    if (jm) {
      const J = {
        '宮城県': [330, 54], '長野県': [262, 96], '神奈川県': [318, 128],
        '愛知県': [236, 158], '大阪府': [166, 186], '福岡県': [96, 152]
      };
      let s = '<rect x="6" y="6" width="408" height="198" fill="none" stroke="rgba(22,19,15,.16)"/>';
      s += '<text x="16" y="26" font-size="10" fill="#8a8073" font-family="ui-monospace">30°–45°N ・ 130°–142°E</text>';
      s += '<path d="M232 40c22 26 14 58-6 78-18 18-34 34-26 54 4 10 14 16 22 22" fill="none" stroke="rgba(22,19,15,.2)" stroke-dasharray="3 5"/>';
      jpAll.forEach(p => {
        const xy = J[p.city] || [220, 120];
        s += `<g class="city" data-city="${esc(p.city)}" tabindex="0" role="button" aria-label="${esc(p.city)}，${p.shows.length} 场">
          <circle cx="${xy[0]}" cy="${xy[1]}" r="16" fill="transparent"/>
          <circle cx="${xy[0]}" cy="${xy[1]}" r="4" fill="#596b58"/>
          <text x="${xy[0] - 13}" y="${xy[1] + 4}" font-size="14" fill="#15120e" text-anchor="end" font-family="Yu Mincho, serif">${esc(p.city)}</text>
          <text x="${xy[0] - 13}" y="${xy[1] + 18}" font-size="10" fill="#8a8073" text-anchor="end" font-family="ui-monospace">${p.shows.length} 场</text>
        </g>`;
      });
      jm.innerHTML = s;
    }

    renderTourList(mapSel);
  }
  function markCity(city) {
    document.querySelectorAll('.city.is-on').forEach(el => el.classList.remove('is-on'));
    if (!city) return;
    document.querySelectorAll('.city').forEach(el => { if (el.dataset.city === city) el.classList.add('is-on'); });
  }

  function renderTourList(city) {
    const box = $('#tour-lists');
    if (!box) return;
    let list;
    if (city === '__jp') list = shows.filter(s => s.kind === 'ghost').sort((x, y) => (x.d < y.d ? 1 : -1));
    else if (city) list = shows.filter(s => s.city === city);
    else list = shows.filter(s => s.kind === 'world');
    if ($('#map-note')) $('#map-note').textContent = city === '__jp' ? '日本国内・' + list.length + ' 场（2026 GHOST 巡演）'
      : city ? city + '・' + list.length + ' 场' : '七城十场。点地图上的城市，只看那一站。';
    box.innerHTML = '<ol class="shows">' + list.map(s => '<li><button class="show-row" data-show="' + esc(s.id) + '">' +
      '<span class="d">' + fmt(s.d) + '（' + (s.w || '—') + '）' + (s.time || '') + '</span>' +
      '<span class="v">' + esc(s.v) + '</span><span class="c">' + esc(s.city) + '</span>' +
      '<span class="k' + (s.verified ? '' : ' est') + '">' + (s.verified ? '已确认' : '推定') + '</span>' +
      '<span class="n mono">' + ((s.s || []).length + (s.e || []).length) + ' 曲</span></button></li>').join('') + '</ol>';
  }

  /* ── 曲库 ── */
  const SONG_TOUR_CACHE = {};
  function songToursMap() {
    if (SONG_TOUR_CACHE.ready) return SONG_TOUR_CACHE.map;
    const map = {};
    shows.forEach(s => {
      [].concat(s.s || [], s.e || []).forEach(n => {
        if (!map[n]) map[n] = new Set();
        map[n].add(s.tour);
      });
    });
    SONG_TOUR_CACHE.ready = 1;
    SONG_TOUR_CACHE.map = map;
    return map;
  }
  function tourOf(name, tour) {
    const m = songToursMap()[name];
    return !!(m && m.has(tour));
  }

  function renderSongs() {
    const bar = $('#songs-filters');
    if (bar) {
      bar.innerHTML =
        '<label class="fld"><span>专辑</span><select id="s-album">' + opt('all', state.sAlbum, '全部') + (YZ.albums || []).map(a => opt(a.key, state.sAlbum, a.name)).join('') + '</select></label>' +
        selectFld('s-year', '年份', state.sYear, years) +
        '<label class="fld"><span>巡演</span><select id="s-tour">' + opt('all', state.sTour, '全部巡演') +
          uniq(shows.map(s => s.tour)).sort().reverse().map(t => opt(t, state.sTour, t)).join('') + '</select></label>' +
        '<label class="fld"><span>范围</span><select id="s-scope">' + opt('all', state.sScope, '全部曲目') + opt('played', state.sScope, '现场唱过') + opt('never', state.sScope, '未纳入统计') + opt('albumonly', state.sScope, '只在专辑里') + '</select></label>' +
        '<label class="fld"><span>排序</span><select id="s-sort">' + opt('plays', state.sSort, '现场次数') + opt('name', state.sSort, '名字') + opt('last', state.sSort, '最近演奏') + '</select></label>';
    }
    const top = $('#songs-top');
    if (top) top.innerHTML = songs.slice(0, 8).map((s, i) =>
      '<li><span class="mono">' + pad2(i + 1) + '</span><b>' + esc(s.name) + '</b><span class="mono">' + s.plays + '×</span></li>').join('');
    const body = $('#songs-body');
    if (!body) return;
    const rows = songs.filter(s =>
      (state.sAlbum === 'all' || s.albums.has(state.sAlbum)) &&
      (state.sYear === 'all' || yearOf(s.first) === state.sYear || yearOf(s.last) === state.sYear) &&
      (state.sScope === 'played' ? s.plays > 0 :
        state.sScope === 'never' ? s.plays === 0 :
          state.sScope === 'albumonly' ? s.albums.size > 0 : true)
    ).sort((a, b) => state.sSort === 'name' ? a.name.localeCompare(b.name)
      : state.sSort === 'last' ? String(b.last).localeCompare(a.last)
        : b.plays - a.plays);

    body.innerHTML = rows.map(s => {
      const mv = mvFor(s.name);
      const names = [...s.albums].map(k => (YZ.albums.find(a => a.key === k) || {}).name).filter(Boolean);
      return '<tr><td class="nm">' + esc(s.name) + '</td>' +
        '<td class="al">' + (names.length ? names.map(esc).join(' / ') : '未收录') + '</td>' +
        '<td class="mono' + (s.plays ? '' : ' is-zero') + '">' + (s.plays ? s.plays : '未统计') + '</td>' +
        '<td class="mono">' + (s.first ? fmt(s.first) : '—') + '</td>' +
        '<td class="mono">' + (s.last ? fmt(s.last) : '—') + '</td>' +
        '<td class="mono">' + ([...s.tours].map(t => t === 'ghost' ? 'GHOST' : 'WORLD').join(' / ') || '—') + '</td>' +
        '<td>' + (mv ? '<a href="' + esc(mv.u) + '" target="_blank" rel="noopener">MV</a>' : '') + '</td></tr>';
    }).join('') || '<tr><td colspan="7" class="empty-row"><span class="empty-cat" data-art="catMark" data-art-w="30" aria-hidden="true"></span>没有符合条件的歌，换个筛选试试。</td></tr>';
  }

  /* ── 对比 ── */
  function compareTours() {
    const g = { key: 'ghost2026', name: '2026 TOUR / GHOST', jp: 'TOUR / GHOST', year: '2026',
      shows: shows.filter(s => s.kind === 'ghost') };
    const hist = (YZ.tours || []).filter(t => (t.main || []).length).map(t => ({
      key: t.id, name: t.name, jp: t.jp || t.name, year: String(t.from || '').slice(0, 4),
      shows: [{ d: t.from, v: t.refVenue || '—', r: '', s: t.main || [], e: t.encore || [] }],
      refOnly: true
    }));
    return [g].concat(hist);
  }

  function tourStats(t) {
    const sets = t.shows.map(s => uniq([...(s.s || []), ...(s.e || [])]));
    const freq = new Map();
    sets.forEach(arr => arr.forEach(n => freq.set(n, (freq.get(n) || 0) + 1)));
    const all = [...freq.entries()];
    return {
      shows: t.shows.length,
      cities: uniq(t.shows.map(s => s.city)),
      venues: uniq(t.shows.map(s => s.v)),
      songs: new Set(sets.flat()).size,
      fixed: all.filter(([, c]) => c === sets.length).map(([n]) => n),
      rotating: all.filter(([, c]) => c > 1 && c < sets.length).sort((a, b) => b[1] - a[1]).map(([n, c]) => n + '（' + c + '）'),
      oneOff: all.filter(([, c]) => c === 1).map(([n]) => n)
    };
  }
  let cmpSel = ['ghost2026', 'world2025'];

  function renderCompare() {
    const pick = $('#cmp-pick');
    if (pick) pick.innerHTML = tourInfo.map(t => '<label class="cmpchk"><input type="checkbox" data-cmp="' + t.key + '" ' + (cmpSel.includes(t.key) ? 'checked' : '') + '><span>' + esc(t.name) + '</span></label>').join('');
    const box = $('#cmp-body');
    if (!box) return;
    const chosen = tourInfo.filter(t => cmpSel.includes(t.key));
    if (chosen.length < 2) { box.innerHTML = '<p class="picks-empty">至少选两轮巡演才能比。</p>'; return; }
    const stats = chosen.map(t => Object.assign({ t }, tourStats(t)));
    const setsAll = stats.map(s => new Set(s.fixed.concat(s.rotating.map(x => x.replace(/（.*$/, '')))));
    const shared = [...setsAll[0]].filter(n => setsAll.every(set => set.has(n)));
    box.innerHTML = '<div class="cmp-grid" style="grid-template-columns:repeat(' + (stats.length + 1) + ',minmax(0,1fr))">' +
      '<div class="cmp-h"></div>' + stats.map(s => '<div class="cmp-h"><b>' + esc(s.t.jp) + '</b><span class="mono">' + s.t.year + '</span></div>').join('') +
      [['公演', s => s.shows], ['城市', s => s.cities.length], ['场馆', s => s.venues.length], ['曲目', s => s.songs], ['固定曲', s => s.fixed.length], ['轮换曲', s => s.rotating.length], ['只唱一次', s => s.oneOff.length]]
        .map(([label, fn]) => '<div class="cmp-k">' + label + '</div>' + stats.map(s => '<div class="cmp-v mono">' + fn(s) + '</div>').join('')).join('') +
      '</div>' +
      '<h3 class="sub-h">两轮都唱过的 ' + shared.length + ' 首</h3><p class="cmp-list">' + (shared.map(esc).join('、') || '—') + '</p>' +
      stats.map(s => '<h3 class="sub-h">' + esc(s.t.jp) + '・固定曲 ' + s.fixed.length + ' 首</h3><p class="cmp-list">' + (s.fixed.map(esc).join('、') || '—') + '</p>').join('');
  }

  /* ── 年度报告 ── */
  let reportYear = null;
  function renderReportIntro() {
    const sel = $('#report-year');
    if (sel) {
      const ys = uniq(picked().map(s => yearOf(s.d))).sort().reverse();
      const list = ys.length ? ys : years;
      if (!reportYear || list.indexOf(reportYear) < 0) reportYear = list[0];
      sel.innerHTML = list.map(y => opt(y, reportYear)).join('');
    }
    drawReport();
  }
  function drawReport() {
    const cv = $('#report-cv');
    if (!cv) return;
    const all = picked();
    const base = all.length ? all : shows;
    const year = reportYear || yearOf(base[0].d);
    const list = base.filter(s => yearOf(s.d) === year);
    const ctx = cv.getContext('2d');
    const W = 300, H = 430, S = 2;
    cv.width = W * S; cv.height = H * S;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#f4efe2'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.scale(S, S);
    const ink = '#15120e', shu = '#b2382c', grey = '#6f6557';
    const T = (t, x, y, size, color, align, font) => { ctx.fillStyle = color; ctx.font = font || ('600 ' + size + 'px ui-monospace,monospace'); ctx.textAlign = align || 'left'; ctx.fillText(String(t), x, y); };
    T('MY LIVE ' + year, 18, 30, 6, grey);
    T(year + ' 年，你去过的现场', 18, 56, 17, ink);
    T(all.length ? '按你自己的小票统计' : '还没勾选，先用全部收录场次举例', 18, 72, 5, grey);
    let y = 98;
    [['公演', list.length + ' 场'], ['城市', uniq(list.map(s => s.city)).length + ' 座'], ['场馆', uniq(list.map(s => s.v)).length + ' 个'], ['曲', uniq(list.flatMap(s => [...(s.s || []), ...(s.e || [])])).length + ' 首']]
      .forEach(r => { T(r[0], 18, y, 6, grey); T(r[1], W - 18, y, 8, ink, 'right'); y += 16; });
    y += 6;
    const freq = new Map();
    list.forEach(s => uniq([...(s.s || []), ...(s.e || [])]).forEach(n => freq.set(n, (freq.get(n) || 0) + 1)));
    const top = [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
    T('这一年最常听到', 18, y, 6, grey); y += 14;
    top.forEach(([n, c], i) => { T(pad2(i + 1), 18, y, 5, grey); T(cut(n, 22), 32, y, 7, ink, 'left', '400 7px "Yu Mincho",serif'); T(c + '×', W - 18, y, 5, grey, 'right'); y += 12; });
    y += 8;
    T('路线', 18, y, 6, grey); y += 10;
    uniq(list.map(s => s.city)).slice(0, 6).forEach(c => { T('· ' + c, 18, y, 6, 'rgba(21,18,14,.8)'); y += 10; });
    /* 报告猫：和站内同一只，压在右下角 */
    (function reportCat() {
      if (!window.YZArt || !YZArt.cat) return;
      const svg = YZArt.cat({ w: 92 });
      const img = new Image();
      const svg64 = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.split('currentColor').join(shu));
      img.onload = function () {
        ctx.save(); ctx.globalAlpha = .3;
        ctx.drawImage(img, W - 108, H - 100, 92, 57);
        ctx.restore();
      };
      img.src = svg64;
    })();
    T('非官方粉丝作品 · ' + (all.length ? '来自本机小票记录' : '示例数据'), 18, H - 18, 4.5, 'rgba(21,18,14,.45)');
    T('米津玄師 现场档案', W - 18, H - 26, 4.5, shu, 'right');
  }
  function reportSave() {
    const cv = $('#report-cv'), tip = $('#report-tip');
    cv.toBlob(b => {
      if (!b) { tip.textContent = '导出失败了，截图保存也行。'; return; }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b);
      a.download = 'my-live-' + reportYear + '.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      tip.textContent = '长图存好了。';
    }, 'image/png');
  }

  /* ── 资讯 ── */
  function renderNews() {
    const tabs = $('#news-tabs');
    if (tabs) tabs.innerHTML = [['news', '官方资讯'], ['media', '采访 · 出镜']].map(([k, l]) =>
      '<button class="chip' + (state.newsTab === k ? ' on' : '') + '" data-news="' + k + '">' + l + '</button>').join('');
    const list = $('#news-list');
    if (!list) return;
    const catBox = $('#news-cats');
    if (catBox) {
      catBox.innerHTML = NEWS_CATS.map(c =>
        '<button class="chip' + (state.newsCat === c.key ? ' on' : '') + '" data-cat="' + c.key + '">' + esc(c.label) +
        '<span class="chip__n">' + (c.key === 'all' ? NEWS.length : NEWS.filter(n => n.cat === c.key).length) + '</span></button>').join('');
    }
    if (state.newsTab === 'media') {
      list.innerHTML = '<ol class="media-list">' + (ADD.media || []).map(m =>
        '<li><time class="mono">' + esc(m.d) + '</time><span class="tag">' + esc(m.k) + '</span>' +
        '<a href="' + esc(m.u) + '" target="_blank" rel="noopener">' + esc(m.t) + '</a><p>' + esc(m.dsc || '') + '</p></li>').join('') + '</ol>';
      return;
    }
    const rows = NEWS.filter(n => (state.newsCat === 'all' || n.cat === state.newsCat) &&
      (!state.newsTag || (n.tags || []).indexOf(state.newsTag) >= 0));
    list.innerHTML = rows.map(n => {
      const catLabel = (NEWS_CATS.find(c => c.key === n.cat) || {}).label || n.cat;
      return '<article class="nwx">' +
        '<a class="nwx__fig" href="#/news/' + esc(n.id) + '">' +
        (n.image ? pic(n.image.replace(/\.(jpg|png)$/, ''), n.title) : '<span class="nwx__ph">米</span>') + '</a>' +
        '<div class="nwx__b">' +
        '<p class="nwx__top"><time class="mono">' + esc(fmt(n.date)) + '</time><span class="tag">' + esc(catLabel) + '</span></p>' +
        '<h3><a href="#/news/' + esc(n.id) + '">' + esc(n.title) + '</a></h3>' +
        '<p class="nwx__s">' + esc(n.summary || '') + '</p>' +
        '<p class="nwx__tags">' + (n.tags || []).map(t =>
          '<button class="tagbtn" data-tag="' + esc(t) + '">#' + esc(t) + '</button>').join('') + '</p>' +
        '</div></article>';
    }).join('') || '<p class="nf__say">这个分类下还没有条目。</p>';
  }

  /* ── 附录 / 资源 ── */
  function renderVenues() {
    const box = $('#ven-grid');
    if (!box) return;
    const all = shows;
    const rows = Object.keys(VEN).map(name => {
      const v = VEN[name] || [];
      const list = all.filter(s => s.v === name);
      return { name: name, v: v, list: list };
    }).filter(r => r.list.length > 0)
      .sort((x, y) => y.list.length - x.list.length || x.name.localeCompare(y.name));

    box.innerHTML = rows.map(r => {
      const v = r.v;
      return '<article class="ven">' +
        '<header class="ven__h"><h2>' + esc(r.name) + '</h2>' +
        '<span class="mono">' + esc(v[0] || '') + (v[1] ? '・' + esc(v[1]) : '') + '</span></header>' +
        '<dl class="ven__m">' +
        (v[4] ? '<div><dt>容量（约）</dt><dd>' + Number(v[4]).toLocaleString() + ' 人</dd></div>' : '') +
        '<div><dt>在册场次</dt><dd>' + r.list.length + ' 场</dd></div>' +
        (v[5] ? '<div><dt>怎么去</dt><dd>' + esc(v[5]) + '</dd></div>' : '') +
        '</dl>' +
        (r.list.length ? '<ul class="ven__shows">' + r.list.slice(0, 6).map(s =>
          '<li><button class="linkish" data-show="' + esc(s.id) + '">' + fmt(s.d) + '　' + esc(s.tour) + '</button></li>').join('') + '</ul>' : '') +
        (v[6] ? '<p class="ven__link"><a class="btn ghost sm" href="' + esc(v[6]) + '" target="_blank" rel="noopener">场馆官网</a></p>' : '') +
        '</article>';
    }).join('');
  }

  function renderExtra() {
    const t = $('#trivia-list');
    if (t) t.innerHTML = (ADD.trivia || []).map(x =>
      '<article class="triv"><p class="yr">' + esc(x.y || '') + '</p><h3>' + esc(x.t) + '</h3><p>' + esc(x.b) + '</p>' +
      '<p class="src">依据：' + esc(x.src || '') + '</p></article>').join('');
    const g = $('#gloss-list');
    if (g) g.innerHTML = (ADD.glossary || []).map(x =>
      '<div class="gl"><dt>' + esc(x.k) + '<span class="mono">' + esc(x.r || '') + '</span></dt><dd>' + esc(x.d) + '</dd></div>').join('');
  }
  function renderLinks() {
    const box = $('#links-list');
    if (!box) return;
    const groups = uniq(LINKS.map(l => l.group));
    box.innerHTML = groups.map(g =>
      '<section class="lg"><h2>' + esc(g) + '</h2><ul>' +
      LINKS.filter(l => l.group === g).map(l =>
        '<li><a href="' + esc(l.url) + '" target="_blank" rel="noopener"><b>' + esc(l.name) + '</b><span>' + esc(l.desc) + '</span></a></li>').join('') +
      '</ul></section>').join('');
  }

  /* ── 绑定 ── */
  function bind() {
    on('#pick-list', 'change', e => {
      const li = e.target.closest('.pick'); if (!li) return;
      if (e.target.checked) state.sel.add(li.dataset.id); else state.sel.delete(li.dataset.id);
      li.classList.toggle('on', e.target.checked);
      persist(); renderPicker(); drawAll();
    });
    on('#pick-list', 'click', e => {
      const li = e.target.closest('.pick'); if (!li) return;
      if (e.target.closest('.star')) {
        const id = li.dataset.id;
        if (state.fav.has(id)) state.fav.delete(id); else state.fav.add(id);
        persist(); renderPicker(); return;
      }
      if (e.target.closest('.pven') || e.target.closest('.pdate')) openDetail(li.dataset.id);
    });
    $$('.chip[data-filter]').forEach(c => c.addEventListener('click', () => { state.filter = c.dataset.filter; renderPicker(); }));
    on('#rc-q', 'input', e => { state.q = e.target.value.trim(); renderPicker(); });
    on('#rc-filters', 'change', e => {
      const id = e.target.id, v = e.target.value;
      if (id === 'r-year') state.year = v;
      if (id === 'r-tour') state.tour = v;
      if (id === 'r-city') state.city = v;
      if (id === 'r-venue') state.venue = v;
      if (id === 'r-country') state.country = v;
      if (id === 'r-status') state.status = v;
      renderPicker();
    });
    on('#rc-clear', 'click', () => { state.sel.clear(); persist(); renderPicker(); drawAll(); });
    on('#rc-all', 'click', () => { filtered().forEach(s => state.fav.has(s.id) || state.sel.add(s.id)); persist(); renderPicker(); drawAll(); });
    on('#rc-fav', 'click', () => { filtered().forEach(s => state.fav.add(s.id)); persist(); renderPicker(); });

    $$('.seg[data-seg="template"] button').forEach(b => b.addEventListener('click', () => {
      state.template = b.dataset.v;
      $$('.seg[data-seg="template"] button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      persist(); drawAll();
    }));
    $$('#rc-ops [data-setmode]').forEach(b => b.addEventListener('click', () => {
      state.setMode = b.dataset.setmode;
      $$('#rc-ops [data-setmode]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      persist(); drawAll();
    }));
    on('#rc-attach', 'change', e => { state.attach = e.target.checked; persist(); drawAll(); });
    ['name', 'msg', 'place', 'tour', 'date'].forEach(k => {
      const el = $('#rc-' + k); if (!el) return;
      el.addEventListener('input', () => {
        if (k === 'name') state.name = el.value;
        if (k === 'msg') state.message = el.value;
        if (k === 'place') state.place = el.value;
        if (k === 'tour') state.tourLabel = el.value;
        if (k === 'date') state.dateLabel = el.value;
        persist(); drawAll();
      });
    });
    on('#rc-save', 'click', doSave);
    on('#rc-share', 'click', doShare);
    on('#rc-copy', 'click', doCopy);
    on('#rc-long', 'click', longPreview);
    on('#longbox', 'click', e => { if (e.target.id === 'longbox' || e.target.closest('[data-long-close]')) $('#longbox').classList.remove('on'); });

    on('#rc-export', 'click', () => {
      const blob = new Blob([archiveJSON()], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'my-yonezu-live.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    });
    on('#rc-import', 'change', e => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => { const msg = importJSON(String(r.result)); if ($('#rc-tip')) $('#rc-tip').textContent = msg; };
      r.readAsText(f, 'utf-8');
    });

    on('#mob-view', 'click', openSheet);
    on('#sheet-save', 'click', doSave);
    on('#sheet-share', 'click', doShare);
    on('#sheet-close', 'click', closeSheet);
    on('#sheet-bg', 'click', closeSheet);

    on('#archive-filters', 'change', e => {
      const id = e.target.id, v = e.target.value;
      if (id === 'a-year') state.year = v;
      if (id === 'a-tour') state.tour = v;
      if (id === 'a-city') state.city = v;
      if (id === 'a-venue') state.venue = v;
      if (id === 'a-country') state.country = v;
      if (id === 'a-status') state.status = v;
      renderArchive();
    });
    on('#archive-filters', 'input', e => {
      if (e.target.id === 'a-q') { state.aq = e.target.value.trim(); renderArchive(); }
    });
    on('#archive-list', 'click', e => {
      const b = e.target.closest('[data-show]'); if (b) openDetail(b.dataset.show);
    });
    ['#map', '#emap', '#jmap'].forEach(sel => {
      on(sel, 'click', e => {
        const g = e.target.closest('[data-city]');
        if (g) { mapSel = mapSel === g.dataset.city ? null : g.dataset.city; renderTourList(mapSel); markCity(mapSel); }
      });
      on(sel, 'keydown', e => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const g = e.target.closest('[data-city]');
        if (g) { e.preventDefault(); mapSel = mapSel === g.dataset.city ? null : g.dataset.city; renderTourList(mapSel); markCity(mapSel); }
      });
    });
    on('#map-reset', 'click', () => { mapSel = null; renderTourList(null); markCity(null); });
    on('#tour-lists', 'click', e => { const b = e.target.closest('[data-show]'); if (b) openDetail(b.dataset.show); });

    on('#detail', 'click', e => {
      if (e.target.id === 'detail' || e.target.closest('[data-detail-close]')) closeDetail();
      const add = e.target.closest('[data-detail-add]');
      if (add) {
        state.sel.add(add.dataset.detailAdd);
        persist(); renderPicker(); drawAll();
        add.textContent = '已在小票里 · 再加一次';
        if ($('#rc-tip')) $('#rc-tip').textContent = '加进小票了。';
      }
    });

    on('#songs-filters', 'change', e => {
      if (e.target.id === 's-album') state.sAlbum = e.target.value;
      if (e.target.id === 's-year') state.sYear = e.target.value;
      if (e.target.id === 's-sort') state.sSort = e.target.value;
      if (e.target.id === 's-scope') state.sScope = e.target.value;
      if (e.target.id === 's-tour') state.sTour = e.target.value;
      renderSongs();
    });
    on('#cmp-pick', 'change', e => {
      const k = e.target.dataset.cmp; if (!k) return;
      if (e.target.checked) { if (cmpSel.length >= 3) { e.target.checked = false; return; } cmpSel.push(k); }
      else cmpSel = cmpSel.filter(x => x !== k);
      renderCompare();
    });
    on('#report-year', 'change', e => { reportYear = e.target.value; drawReport(); });
    on('#report-save', 'click', reportSave);
    on('#news-tabs', 'click', e => {
      const b = e.target.closest('[data-news]'); if (!b) return;
      state.newsTab = b.dataset.news; state.newsTag = ''; renderNews();
    });
    on('#news-cats', 'click', e => {
      const b = e.target.closest('[data-cat]'); if (!b) return;
      state.newsCat = b.dataset.cat; state.newsTag = ''; renderNews();
    });
    on('#news-list', 'click', e => {
      const t = e.target.closest('[data-tag]'); if (!t) return;
      e.preventDefault();
      state.newsTag = state.newsTag === t.dataset.tag ? '' : t.dataset.tag;
      state.newsCat = 'all';
      renderNews();
      const tip = $('#news-filter-tip');
      if (tip) tip.textContent = state.newsTag ? '正在看标签 #' + state.newsTag + '（再点一次取消）' : '';
    });
    on('#visual-sort', 'click', e => {
      const b = e.target.closest('[data-vsort]'); if (!b) return;
      state.vSort = b.dataset.vsort; renderVisual();
    });
    on('#trivia-shuffle', 'click', () => {
      const list = $$('.triv');
      list.forEach(el => el.classList.remove('pick'));
      const p = list[Math.floor(Math.random() * list.length)];
      if (p) { p.classList.add('pick'); p.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        closeDetail();
        const lb = $('#longbox'); if (lb) lb.classList.remove('on');
        closeSheet();
      }
    });
    window.addEventListener('hashchange', route);
  }

  function bindReportData() {
    const cnt = $('#report-count');
    if (cnt) cnt.textContent = '已选 ' + state.sel.size + ' 场 · 收藏 ' + state.fav.size + ' 场';
    on('#report-json', 'click', () => {
      const blob = new Blob([exportJSON()], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'yonezu-live-archive-' + new Date().toISOString().slice(0, 10) + '.json';
      a.click(); URL.revokeObjectURL(a.href);
      const tip = $('#report-tip'); if (tip) tip.textContent = '备份已下载，换设备时用「导入备份」带回来。';
    });
    on('#report-clear', 'click', () => {
      if (!confirm('清空这台设备上的勾选与收藏？导出的图片不受影响。')) return;
      state.sel.clear(); state.fav.clear(); saveState();
      renderPicker(); drawAll(); drawReport && drawReport(); bindReportData();
      const tip = $('#report-tip'); if (tip) tip.textContent = '已清空。';
    });
  }

  /* 视觉：封面墙 + 标识角色 */
  function renderVisual() {
    const cv = $('#visual-covers');
    if (cv) {
      const ab = (YZ.albums || []).slice();
      if (state.vSort === 'year') ab.sort((x, y) => String(y.year).localeCompare(String(x.year)));
      else ab.sort((x, y) => (y.total || 0) - (x.total || 0));
      cv.innerHTML = ab.map(a =>
        '<figure class="alb"><a class="cv" href="#/album/' + esc(a.key) + '">' + pic('img/albums/' + a.key, a.name + ' 封面') +
        '<span class="yr">' + esc(String(a.year || '')) + '</span></a><figcaption>' +
        '<h3>' + esc(a.name) + '</h3><p class="jp">' + esc(a.jp || '') + '</p>' +
        '<p class="ds">' + esc(a.story || '') + '</p>' +
        '<p class="tk">' + (a.tracks || []).slice(0, 4).map(esc).join(' / ') + '</p>' +
        '<p class="sm"><span class="mono">' + (a.count || (a.songs || []).length) + '</span> 曲・现场 <span class="mono">' + (a.total || 0) + '</span> 次</p>' +
        '</figcaption></figure>').join('');
    }
    const vb = $('#visual-sort');
    if (vb) {
      vb.innerHTML = [['plays', '按现场次数'], ['year', '按年代']].map(([k, l]) =>
        '<button class="chip' + (state.vSort === k ? ' on' : '') + '" data-vsort="' + k + '">' + l + '</button>').join('');
    }

    const cre = $('#visual-cre');
    if (cre) {
      cre.innerHTML = (window.YZ_CREATIVES || []).map(c =>
        '<article class="cre__item" id="' + esc(c.id) + '">' +
        '<div class="cre__fig" aria-hidden="true">' +
        (c.motif === 'catimg' ? '<img src="img/logo/cat-ink.png" alt="">' : '<span data-art="' + esc(c.motif) + '" data-art-w="0"></span>') +
        '</div>' +
        '<div class="cre__hd"><h3>' + esc(c.officialName) + '</h3>' +
        '<p class="cre__nick">粉丝俗称：' + esc(c.nickname) + '</p></div>' +
        '<p class="cre__meta mono">' + esc(c.type) + ' · ' + esc(c.year) + '</p>' +
        '<p class="cre__desc">' + esc(c.desc) + '</p>' +
        '<p class="cre__src"><a href="' + esc(c.sourceUrl) + '" target="_blank" rel="noopener">' + esc(c.sourceName) + '</a>' +
        '<span class="cre__cr">' + esc(c.copyright) + '</span></p></article>').join('');
    }
  }

  /* 人物：创作时间线 */
  function renderPerson() {
    const ol = $('#person-tl');
    if (!ol) return;
    const items = YZ.timeline || [];
    ol.innerHTML = items.map(it => {
      const y = it.y || it.year || '';
      const t = it.title || it.t || '';
      const d = it.b || it.desc || it.d || '';
      return '<li class="tl__i"><span class="tl__y mono">' + esc(y) + '</span>' +
        '<div class="tl__b"><h3>' + esc(t) + '</h3><p>' + esc(d) + '</p></div></li>';
    }).join('');
  }

  /* 资讯详情 */
  function splitBody(text) {
    const t = String(text || '').replace(/\r/g, '').trim();
    if (!t) return [];
    const parts = t.split(/\n+/).map(s => s.trim()).filter(Boolean);
    const out = [];
    parts.forEach(p => {
      const seg = p.split(/(?<=[。！？])\s*/).filter(Boolean);
      let buf = '';
      seg.forEach(s => {
        if ((buf + s).length > 120) { if (buf) out.push(buf); buf = s; }
        else buf += s;
      });
      if (buf) out.push(buf);
    });
    return out;
  }

  const SONG_ALIAS = { harugatomori: '「春が灯り」', yodaka: '夜鷹', karasu: '烏', lemon: 'Lemon', kickback: 'KICK BACK' };

  function songNameById(id) {
    if (SONG_ALIAS[id]) return SONG_ALIAS[id];
    let name = id;
    (YZ.albums || []).forEach(al => (al.songs || []).forEach(s => {
      const key = (s.n || '').toLowerCase().replace(/[^a-z0-9ぁ-んァ-ヶ一-龥]+/g, '-').replace(/^-|-$/g, '');
      if (key === id) name = s.n;
    }));
    return name;
  }

  function renderPost(id) {
    const box = $('#post-body');
    if (!box) return;
    const n = NEWS.find(x => x.id === id);
    if (!n) {
      box.innerHTML = '<p class="nf__say">这条资讯没有找到。可能链接过期了，<a href="#/news">回资讯列表</a>。</p>';
      return;
    }
    const cat = (NEWS_CATS.find(c => c.key === n.cat) || {}).label || n.cat;
    const refs = [];
    (function () {
      const r = n.refs || {};
      if (r.tour) {
        const t = (YZ.tours || []).find(x => x.id === r.tour);
        if (t) refs.push('<a href="#/tour">巡演 · ' + esc(t.name) + '</a>');
      }
      if (r.album) {
        const al = (YZ.albums || []).find(x => x.key === r.album);
        if (al) refs.push('<a href="#/works">专辑 · ' + esc(al.name) + '</a>');
      }
      if (r.song) refs.push('<a href="#/song/' + esc(r.song) + '">曲库 · ' + esc(songNameById(r.song)) + '</a>');
    })();

    box.innerHTML =
      '<p class="post__crumb"><a href="#/news">资讯</a> · ' + esc(cat) + '</p>' +
      '<h1>' + esc(n.title) + '</h1>' +
      '<p class="post__meta mono">' + esc(fmt(n.date)) + '　' + esc(cat) +
      (n.tags || []).map(t => '　#' + esc(t)).join('') + '</p>' +
      (n.image ? '<figure class="post__fig">' + pic(n.image.replace(/\.(jpg|png)$/, ''), n.title) + '</figure>' : '') +
      '<p class="post__lead">' + esc(n.summary || '') + '</p>' +
      (n.bodyText ? splitBody(n.bodyText) : (n.body || [])).map(p => '<p>' + esc(p) + '</p>').join('') +
      (refs.length ? '<p class="post__refs">相关：' + refs.join('　·　') + '</p>' : '') +
      '<p class="post__src">来源：<a href="' + esc(n.sourceUrl) + '" target="_blank" rel="noopener">' + esc(n.sourceName) + '</a>' +
      '　｜　抓取 / 校对：' + esc(n.updated || '') + '　｜　状态：已发布</p>' +
      '<p class="post__back"><a href="#/news">← 回资讯列表</a></p>';
  }

  /* 专辑详情 */
  function renderAlbum(key) {
    const box = $('#album-body');
    if (!box) return;
    const al = (YZ.albums || []).find(x => x.key === key);
    if (!al) { box.innerHTML = '<p class="nf__say">没有找到这张专辑。<a href="#/works">回作品</a></p>'; return; }
    const mvs = (window.YZ_MV || []).filter(m => (m.t || '').toLowerCase().indexOf(String(al.name).toLowerCase()) >= 0);
    const news = (window.YZ_NEWS || []).filter(n => (n.refs || {}).album === key);
    const songs = (al.songs || []).slice().sort((x, y) => (y.c || 0) - (x.c || 0));
    document.title = esc(al.name) + '｜作品｜ライブ・レシート';
    box.innerHTML =
      '<p class="post__crumb"><a href="#/works">作品</a> · 专辑</p>' +
      '<div class="alb-detail">' +
      '<figure class="alb-detail__cv">' + pic('img/albums/' + al.key, al.name + ' 封面') + '</figure>' +
      '<div class="alb-detail__meta">' +
      '<h1>' + esc(al.name) + '</h1><p class="jp">' + esc(al.jp || '') + '</p>' +
      '<p class="mono">' + esc(String(al.year)) + '　' + esc(al.date || '') + '　' + (al.count || 0) + ' 曲</p>' +
      '<p class="post__lead">' + esc(al.story || '') + '</p>' +
      '<p class="mono">收录曲里被现场演奏最多的是：' + esc(songs.slice(0, 3).map(s => s.n + '（' + (s.c || 0) + ' 次）').join('、') || '—') + '</p>' +
      '</div></div>' +
      '<h2 class="sec-h"><span class="no">01</span>曲目 · 现场次数</h2>' +
      '<ol class="trk">' + (al.songs || []).map((s, i) =>
        '<li><span class="mono">' + String(i + 1).padStart(2, '0') + '</span><b>' + esc(s.n) + '</b>' +
        '<span class="mono">' + (s.c || 0) + ' 次</span><span class="mono dim">最近 ' + esc(s.last || '—') + '</span></li>').join('') + '</ol>' +
      (mvs.length ? '<h2 class="sec-h"><span class="no">02</span>影像</h2><div class="mvs">' + mvs.map(m =>
        '<a class="mv" href="' + esc(m.u) + '" target="_blank" rel="noopener">' + pic(m.img.replace(/\.(jpg|png)$/, ''), m.t) +
        '<span class="mv__t">' + esc(m.t) + '</span></a>').join('') + '</div>' : '') +
      (news.length ? '<h2 class="sec-h"><span class="no">03</span>相关资讯</h2><div class="news-rel">' + news.map(n =>
        '<a href="#/news/' + esc(n.id) + '"><time class="mono">' + esc(fmt(n.date)) + '</time>' + esc(n.title) + '</a>').join('') + '</div>' : '');
  }

  /* 歌曲详情 */
  function renderSong(id) {
    const box = $('#song-body');
    if (!box) return;
    const name = id;
    let found = null, album = null;
    (YZ.albums || []).forEach(al => (al.songs || []).forEach(s => {
      const key = (s.n || '').toLowerCase().replace(/[^a-z0-9ぁ-んァ-ヶ一-龥]+/g, '-').replace(/^-|-$/g, '');
      if (key === id) { found = s; album = al; }
    }));
    if (!found) {
      const nm = SONG_ALIAS[id];
      const rel = (window.YZ_NEWS || []).filter(n => (n.refs || {}).song === id);
      if (!nm) { box.innerHTML = '<p class="nf__say">没有找到这首歌。<a href="#/songs">回曲库</a></p>'; return; }
      box.innerHTML = '<p class="post__crumb"><a href="#/songs">曲库</a> · 未收录</p>' +
        '<h1 class="song-h1">' + esc(nm) + '</h1>' +
        '<p class="post__meta mono">这首歌还没有正式收录进专辑列表，所以没有逐场统计。</p>' +
        '<p class="post__lead">它的相关信息可以看下面这几条。</p>' +
        (rel.length ? rel.map(n => '<p><a href="#/news/' + esc(n.id) + '">' + esc(fmt(n.date)) + '　' + esc(n.title) + '</a></p>').join('') : '<p class="dim">暂时没有关联资讯。</p>') +
        '<p class="post__src">如果你知道它的收录出处，欢迎在 GitHub Issue 里补一条。</p>';
      return;
    }
    const shows = [];
    (YZ.ghost || []).forEach(s => { if ((s.s || []).indexOf(found.n) >= 0 || (s.e || []).indexOf(found.n) >= 0) shows.push({ d: s.d, v: s.v, r: s.r, tour: '2026 TOUR / GHOST' }); });
    (YZ.world || []).forEach(s => { if ((s.s || []).indexOf(found.n) >= 0) shows.push({ d: s.d, v: s.v, r: s.r, tour: '2025 WORLD TOUR / JUNK' }); });
    shows.sort((x, y) => (x.d < y.d ? 1 : -1));
    const mv = (window.YZ_MV || []).find(m => (m.t || '').toLowerCase() === String(found.n).toLowerCase());
    document.title = esc(found.n) + '｜曲库｜ライブ・レシート';
    box.innerHTML =
      '<p class="post__crumb"><a href="#/songs">曲库</a> · ' + esc(album.name) + '</p>' +
      '<h1 class="song-h1">' + esc(found.n) + '</h1>' +
      '<p class="post__meta mono">' + esc(album.name) + ' · ' + esc(String(album.year)) + '　现场 ' + (found.c || 0) + ' 次' +
      '　最近 ' + esc(found.last || '—') + '</p>' +
      (mv ? '<p class="post__refs"><a href="' + esc(mv.u) + '" target="_blank" rel="noopener">官方 MV ↗</a></p>' : '') +
      '<h2 class="sec-h"><span class="no">01</span>现场记录 · ' + shows.length + ' 场</h2>' +
      '<ol class="shows-mini">' + shows.map(s =>
        '<li><span class="mono">' + esc(fmt(s.d)) + '</span>' + esc(s.v) + '<span class="dim">' + esc(s.r) + ' · ' + esc(s.tour) + '</span></li>').join('') + '</ol>' +
      '<p class="post__src">统计范围：本站收录的 22 场逐场曲序；未收录场次不计入。</p>';
  }

  function renderHomeMag() {
    /* 今日一句：按日期轮换，不重复 */
    const QUOTES = [
      ['散场以后，城市还亮着。这张小票不用来证明什么，只是提醒你：那一晚你确实在场。', 'AFTER THE SHOW'],
      ['一首歌听久了，记住的往往不是歌词，是当时站在哪儿、旁边是谁、灯是什么颜色。', 'ABOUT THIS ARCHIVE'],
      ['他把电线杆、便利店、末班电车写进歌里；我们把去过的场馆、坐过的位置，写进这张纸里。', 'TOWNS & WIRES'],
      ['巡演会结束，曲序会被忘掉，但那张纸还在抽屉里。', 'KEEP THE PAPER'],
      ['不是每一场都值得纪念，但值得纪念的那几场，值得留一张纸。', 'ON KEEPING']
    ];
    const day = Math.floor(Date.now() / 864e5);
    const q = QUOTES[day % QUOTES.length];
    const qe = $('#home-quote');
    if (qe) qe.textContent = q[0];

    /* 巡演状态 */
    const st = $('#home-status');
    if (st) {
      const last = (YZ.ghost || [])[0];
      const t = (YZ.tours || []).find(x => x.id === '2026-ghost');
      st.textContent = t ? '2026 TOUR / GHOST ・ 已收录 ' + (t.shows || 12) + ' 场' : 'ARCHIVE 2026';
    }

    /* 最新资讯三条（优先 pick） */
    const n3 = $('#home-news3');
    if (n3) {
      const list = (window.YZ_NEWS || []).slice().sort((x, y) => (x.pick === y.pick ? (y.date > x.date ? 1 : -1) : (y.pick ? 1 : -1))).slice(0, 3);
      n3.innerHTML = list.map(n => {
        const cat = (window.YZ_NEWS_CATS || []).find(c => c.key === n.cat) || {};
        return '<a class="nc" href="#/news/' + esc(n.id) + '">' +
          '<span class="nc__fig">' + (n.image ? pic(n.image.replace(/\.(jpg|png)$/, ''), n.title) : '<i>米</i>') + '</span>' +
          '<span class="nc__b"><em class="mono">' + esc(fmt(n.date)) + '</em>' +
          '<b>' + esc(n.title) + '</b>' +
          '<i>' + esc(n.summary || '') + '</i>' +
          '<span class="nc__cat">' + esc(cat.label || n.cat) + '</span></span></a>';
      }).join('');
    }

    /* 最近收录的现场 */
    const rec = $('#home-recent');
    if (rec) {
      const rows = (YZ.ghost || []).slice(0, 5);
      rec.innerHTML = rows.map(s => {
        const api = encodeURIComponent(s.v + '｜' + s.d);
        return '<li><a href="#/archive" data-open="' + esc(s.d + '|' + s.v) + '">' +
          '<time class="mono">' + esc(fmt(s.d)) + '</time>' +
          '<b>' + esc(s.v) + '</b>' +
          '<span class="dim">' + esc(s.r) + ' · ' + ((s.s || []).length + (s.e || []).length) + ' 曲</span></a></li>';
      }).join('');
    }

    /* 唱得最多的五首 */
    const t5 = $('#home-songs');
    if (t5) {
      if (!window.__songRank) {
        const map = new Map();
        (YZ.albums || []).forEach(al => (al.songs || []).forEach(s => map.set(s.n, s.c || 0)));
        window.__songRank = [...map.entries()].sort((x, y) => y[1] - x[1]).slice(0, 5);
      }
      t5.innerHTML = window.__songRank.map(([n, c], i) =>
        '<li><span class="mono">' + String(i + 1).padStart(2, '0') + '</span><b>' + esc(n) + '</b>' +
        '<span class="bar"><i style="width:' + Math.round(c / window.__songRank[0][1] * 100) + '%"></i></span>' +
        '<span class="mono">' + c + ' 次</span></li>').join('');
    }
  }

  const SINGLES = [
    { n: 'BOW AND ARROW', c: 17, last: '2026-12-09', note: '2026 巡演中反复出现的一首，跟着 GHOST 走完整个夏天。' },
    { n: 'Plazma', c: 14, last: '2025-04-06', note: '世界巡演与 GHOST 都唱过，常放在返场。' },
    { n: 'IRIS OUT', c: 12, last: '2026-12-09', note: '剧场版《チェンソーマン レゼ篇》主题歌，2025 年发行。' },
    { n: 'JANE DOE', c: 12, last: '2026-12-09', note: 'GHOST 巡演固定曲之一。' },
    { n: '1991', c: 12, last: '2026-12-09', note: '早期作品，现场少见，GHOST 里被重新拿出来。' },
    { n: '春が灯り', c: 0, last: '', note: '2026 年 12 月的新曲，剧场版《薬屋のひとりごと》主题歌；现场尚未收录。' }
  ];

  const CREDITS = [
    { t: 'まちがいさがし', by: '菅田将暉', y: '2019', role: '作词・作曲', src: 'https://reissuerecords.net/' },
    { t: 'カイト', by: '嵐', y: '2020', role: '作词・作曲', src: 'https://reissuerecords.net/' }
  ];

  function renderSingles() {
    const ol = $('#works-singles');
    if (ol) {
      ol.innerHTML = SINGLES.map(s =>
        '<li><span class="mono dim">' + (s.c ? s.c + ' 次' : '未收录') + '</span>' +
        '<b>' + esc(s.n) + '</b>' +
        '<span class="mono dim">' + (s.last ? '最近 ' + esc(fmt(s.last)) : '') + '</span>' +
        '<p>' + esc(s.note) + '</p></li>').join('');
    }
    const cr = $('#works-credits');
    if (cr) {
      cr.innerHTML = CREDITS.map(c =>
        '<li><b>' + esc(c.t) + '</b><span class="dim">' + esc(c.by) + ' · ' + esc(c.y) + '</span>' +
        '<span class="mono dim">' + esc(c.role) + '</span></li>').join('') +
        '<li class="credits__todo"><b>…</b><span class="dim">其余提供曲与合作仍在核对，欢迎在 Issue 里补来源。</span></li>';
    }
  }

  /* ── 全站搜索 ─────────────────────────────── */
  let SEARCH_IDX = null, searchSel = 0;

  function buildSearchIndex() {
    if (SEARCH_IDX) return SEARCH_IDX;
    const idx = [];
    (YZ.ghost || []).forEach(s => idx.push({
      k: '场次', t: fmt(s.d) + ' ' + s.v, s: (s.city || s.r) + ' · ' + s.tour, u: '#/archive',
      q: [s.d, s.v, s.r, s.city, s.country, s.tour].join(' ')
    }));
    (YZ.world || []).forEach(s => idx.push({
      k: '场次', t: fmt(s.d) + ' ' + s.v, s: s.r + ' · ' + s.tour, u: '#/archive',
      q: [s.d, s.v, s.r, s.city, s.country, s.tour].join(' ')
    }));
    (YZ.albums || []).forEach(al => {
      idx.push({ k: '专辑', t: al.name, s: String(al.year), u: '#/album/' + al.key, q: al.name + ' ' + (al.jp || '') + ' ' + al.year });
      (al.songs || []).forEach(sg => idx.push({
        k: '曲目', t: sg.n, s: al.name + ' · ' + (sg.c || 0) + ' 次',
        u: '#/song/' + (sg.n || '').toLowerCase().replace(/[^a-z0-9ぁ-んァ-ヶ一-龥]+/g, '-').replace(/^-|-$/g, ''),
        q: sg.n + ' ' + al.name
      }));
    });
    (window.YZ_NEWS || []).forEach(n => idx.push({ k: '资讯', t: n.title, s: fmt(n.date), u: '#/news/' + n.id, q: n.title + ' ' + (n.summary || '') + ' ' + (n.tags || []).join(' ') }));
    (window.YZ_CREATIVES || []).forEach(c => idx.push({ k: '角色', t: c.officialName, s: c.nickname, u: '#/visual', q: c.officialName + ' ' + c.nickname + ' ' + (c.desc || '') }));
    (window.YZ_ADD && YZ_ADD.glossary || []).forEach(g => idx.push({ k: '术语', t: g.t, s: g.jp || '', u: '#/extra', q: g.t + ' ' + (g.d || '') }));
    SEARCH_IDX = idx;
    return idx;
  }

  function renderSearch(q) {
    const box = $('#search-res');
    if (!box) return;
    const s = String(q || '').trim().toLowerCase();
    if (!s) { box.innerHTML = '<p class="search__empty">随便搜点什么：Lemon、上海、2026、绒绒、セトリ…</p>'; searchSel = 0; return; }
    const hits = buildSearchIndex().filter(x => x.q.toLowerCase().includes(s)).slice(0, 40);
    if (!hits.length) { box.innerHTML = '<p class="search__empty">没有找到。换个词试试，或者去 <a href="#/archive">年表</a> 翻。</p>'; return; }
    searchSel = 0;
    box.innerHTML = hits.map((x, i) =>
      '<a class="sres' + (i === 0 ? ' on' : '') + '" href="' + esc(x.u) + '">' +
      '<span class="sres__k mono">' + esc(x.k) + '</span>' +
      '<b>' + esc(x.t) + '</b><span class="sres__s">' + esc(x.s || '') + '</span></a>').join('');
  }

  function openSearch() {
    const box = $('#search');
    if (!box) return;
    box.hidden = false;
    document.body.style.overflow = 'hidden';
    const q = $('#search-q');
    if (q) { q.value = ''; q.focus(); }
    renderSearch('');
  }

  function closeSearch() {
    const box = $('#search');
    if (box) box.hidden = true;
    document.body.style.overflow = '';
  }

  document.addEventListener('keydown', e => {
    const box = $('#search');
    if (e.key === 'Escape' && box && !box.hidden) { closeSearch(); return; }
    if ((e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) &&
        box && box.hidden && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) {
      e.preventDefault(); openSearch(); return;
    }
    if (box && !box.hidden) {
      const items = $$('.sres');
      if (!items.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        searchSel = (searchSel + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length;
        items.forEach((el, i) => el.classList.toggle('on', i === searchSel));
        items[searchSel].scrollIntoView({ block: 'nearest' });
      }
      if (e.key === 'Enter') { e.preventDefault(); items[searchSel].click(); closeSearch(); }
    }
  });

  function boot() {
    try {
      loadState();
      /* 给截图 / 分享预览用：?demo=1 预选几场；?tpl=stub|plain 换模板 */
      const tpl = (location.search.match(/tpl=(receipt|stub|plain)/) || [])[1];
      if (tpl) state.template = tpl;
      if (location.search.indexOf('demo') >= 0 && !state.sel.size) {
        shows.filter(s => s.kind === 'ghost').slice(0, 2)
          .concat(shows.filter(s => s.kind === 'world').slice(0, 1))
          .forEach(s => state.sel.add(s.id));
      }
      bind();
      paintStatsLine();
      mountChapter();
      renderHome();
      renderHomeMag();
      renderWorks();
      renderSingles();
      renderMap();
      renderArchive();
      renderSongs();
      renderCompare();
      renderReportIntro();
      bindReportData();
      renderNews();
      if ((location.hash || '').indexOf('#/news/') === 0) renderPost((location.hash || '').slice(7));
      renderVenues();
      renderExtra();
      renderLinks();
      renderVisual();
      renderPerson();
      if (window.YZArt && YZArt.mount) YZArt.mount();
      on('#open-search', 'click', openSearch);
      on('#search-close', 'click', closeSearch);
      on('#search-q', 'input', e => renderSearch(e.target.value));
      on('#search', 'click', e => { if (e.target.id === 'search') closeSearch(); });
      if (location.search.indexOf('search') >= 0) {
        openSearch();
        const pre = new URLSearchParams(location.search).get('q');
        if (pre && $('#search-q')) { $('#search-q').value = pre; renderSearch(pre); }
      }
      repaintArt();
      if ((location.hash || '').indexOf('#/album/') === 0) renderAlbum((location.hash || '').slice(8));
      if ((location.hash || '').indexOf('#/song/') === 0) renderSong((location.hash || '').slice(7));
      renderReceiptFilters();
      renderPicker();
      drawAll();
      route();
    } catch (err) {
      const n = $('#err-note');
      if (n) { n.hidden = false; n.textContent = '页面有一处脚本没跑起来：' + err.message + '。刷新试试，或者到 Issue 里说一声。'; }
      console.error(err);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
