/* ═══════════════════════════════════════════════════════════
   v7 boot — render, routing, events
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const V7 = window.V7;
  const { $, $$, esc, fmt, state, META, art, toast, closeModal, closeSearch, openSearch, renderSearch, searchGo, setSearchCat, BY_ID } = V7;
  const P = V7.page, A = V7.after || {};
  window.addEventListener('error', function (e) {
    document.documentElement.setAttribute('data-err', (e.message || 'err') + ' @' + (e.lineno || 0));
  });

  const ROUTES = ['home', 'works', 'live', 'songs', 'record', 'more', 'ticket', 'post', 'updates', 'tour', 'my', 'natalie', 'studio'];
  const routeHash = r => r === 'home' ? '#/' : '#/' + r;

  const LEGACY = {
    archive: ['live', 'archive'], tour: ['live', 'map'], venues: ['live', 'venues'],
    news: ['record', 'news'], visual: ['record', 'visual'], person: ['home', null],
    receipt: ['ticket', null], about: ['more', 'about'], compare: ['more', 'compare'], report: ['more', 'report']
  };
  let pendingTab = null;
  let pendingNewsCat = null;
  let pendingBodies = null, loadingBodies = false;
  function loadNewsBodies(cb) {
    if (window.YZ_NEWS_BODY) return cb();
    pendingBodies = cb;
    if (loadingBodies) return;
    loadingBodies = true;
    const s = document.createElement('script');
    s.src = 'data-news-body.js?v=20261224v10';
    s.defer = true;
    s.onload = s.onerror = function () {
      loadingBodies = false;
      if (!window.YZ_NEWS_BODY) window.YZ_NEWS_BODY = {};
      const f = pendingBodies; pendingBodies = null;
      if (f) f();
    };
    document.head.appendChild(s);
  }
  function parseHash() {
    const raw = (location.hash || '').replace(/^#\/?/, '');
    const parts = raw.split('/');
    let name = parts[0] || 'home';
    /* detail deep links (before legacy aliases) */
    if (name === 'post') return { route: 'post', postId: decodeURIComponent(parts.slice(1).join('/') || '') };
    if (name === 'show') return { route: 'show', postId: null, showId: decodeURIComponent(parts.slice(1).join('/') || '') };
    if (name === 'tour' && parts[1]) return { route: 'tour', postId: null, tourKey: decodeURIComponent(parts.slice(1).join('/')) };
    if (name === 'venue' && parts[1]) return { route: 'live', postId: null, venueName: decodeURIComponent(parts.slice(1).join('/')), tab: 'venues' };
    if (name === 'album' && parts[1]) return { route: 'works', postId: null, albumKey: decodeURIComponent(parts.slice(1).join('/')) };
    if (name === 'disco' && parts[1]) return { route: 'works', postId: null, discoId: decodeURIComponent(parts.slice(1).join('/')) };
    if (name === 'song' && parts[1]) return { route: 'songs', postId: null, songName: decodeURIComponent(parts.slice(1).join('/')) };
    if (name === 'live' && parts[1]) {
      if (['archive', 'tours', 'map', 'venues'].indexOf(parts[1]) >= 0) { pendingTab = { route: 'live', tab: parts[1] }; return { route: 'live', postId: null }; }
    }
    if (name === 'record' && parts[1] === 'tab' && parts[2] && ['news', 'media', 'visual', 'links', 'x'].indexOf(parts[2]) >= 0) { pendingTab = { route: 'record', tab: parts[2] }; return { route: 'record', postId: null }; }
    if (name === 'record' && parts[1] && ['release', 'tour', 'media', 'interview', 'goods'].indexOf(parts[1]) >= 0) { pendingNewsCat = parts[1]; return { route: 'record', postId: null }; }
    if (name === 'record' && parts[1] === 'x') return { route: 'record', postId: null, tab: 'x' };
    if (name === 'more' && parts[1] && ['compare', 'report', 'extra', 'about'].indexOf(parts[1]) >= 0) { pendingTab = { route: 'more', tab: parts[1] }; return { route: 'more', postId: null }; }
    if (LEGACY[name] && !(name === 'tour' && parts[1])) {
      const [r, t] = LEGACY[name];
      if (t) pendingTab = { route: r, tab: t };
      name = r;
    }
    if (ROUTES.indexOf(name) >= 0) return { route: name, postId: null };
    return { route: 'home', postId: null };
  }

  function setMeta(r, post, show, info) {
    let t, d;
    info = info || {};
    if (r === 'post' && post) {
      t = post.title + '｜米津玄師 非公式ファンアーカイブ';
      d = (post.summary || '').slice(0, 120) || META.post[1];
    } else if (r === 'show' && show) {
      t = fmt(show.d) + ' ' + show.v + '｜現場記録｜米津玄師 非公式ファンアーカイブ';
      d = (show.tour || '') + ' · ' + (show.city || '') + ' · 曲序 ' + (show.status || '') + '，共 ' + ((show.s || []).length + (show.e || []).length) + ' 曲。';
    } else if (r === 'tour' && info.tourKey) {
      const tt = (V7.ALL_TOURS || []).find(x => (V7.tourKey && V7.tourKey(x) === info.tourKey) || x.id === info.tourKey || x.name === info.tourKey) || null;
      t = (tt ? tt.name : '巡演') + '｜巡演｜米津玄師 非公式ファンアーカイブ';
      d = tt ? (fmt(tt.from) + ' – ' + fmt(tt.to) + ' · ' + (Array.isArray(tt.shows) ? tt.shows.length : (tt.shows || 0)) + ' 场公开记录。') : META.tour[1];
    } else if (r === 'works' && (info.albumKey || info.discoId)) {
      const a = info.albumKey ? (V7.ALBUMS || []).find(x => x.key === info.albumKey) : null;
      const dsc = info.discoId ? (window.YZ_DISCO || []).find(x => String(x.id) === String(info.discoId) || String(x.idx) === String(info.discoId)) : null;
      t = (a ? a.name : dsc ? dsc.title : '作品') + '｜作品｜米津玄師 非公式ファンアーカイブ';
      d = a ? (a.jp || '') + ' · ' + (a.date || a.year || '') + ' 专辑 / 单曲' : dsc ? fmt(dsc.dateKey) + ' · ' + (dsc.cat || '') : META.works[1];
    } else if (r === 'songs' && info.songName) {
      const sg = (V7.SONGS || []).find(x => x.name === info.songName);
      t = (sg ? sg.name : '歌曲') + '｜歌曲｜米津玄師 非公式ファンアーカイブ';
      d = sg ? ('收录于 ' + sg.albums.join(' / ') + ' · 被现场演奏 ' + sg.plays + ' 次') : META.songs[1];
    } else if (r === 'live' && info.venueName) {
      t = info.venueName + '｜场馆｜米津玄師 非公式ファンアーカイブ';
      d = '场馆容量、交通、官方页面与在册场次。';
    } else {
      const m = META[r] || META.home;
      t = m[0]; d = m[1];
    }
    document.title = t.replace(/｜米津玄師 非官方粉丝档案$/,'｜LIVE RECEIPT').replace(/｜米津玄師 非公式ファンアーカイブ$/,'｜LIVE RECEIPT');
    const md = $('#meta-desc'); if (md) md.setAttribute('content', d);
    const ogt = $('#og-title'); if (ogt) ogt.setAttribute('content', t);
    const ogd = $('#og-desc'); if (ogd) ogd.setAttribute('content', d);
    const ogu = $('#og-url'); if (ogu) ogu.setAttribute('content', location.href);
    const can = $('#canon'); if (can) can.setAttribute('href', location.href);
  }

  function markNav(r) {
    $$('[data-nav]').forEach(a => {
      const k = a.getAttribute('data-nav');
      const cur = (k === '' && r === 'home') || (k && k === r) || (r === 'post' && k === 'record') || ((r === 'show' || r === 'tour') && k === 'live') || (r === 'my' && k === 'my') || (r === 'studio' && k === 'studio');
      if (cur) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    $$('.ng').forEach(g => g.classList.toggle('is-cur', !!g.querySelector('[data-nav][aria-current="page"]')));
  }

  /* ── accessibility helpers: menu, focus trap, longbox ── */
  function setMenuOpen(open) {
    const nv = $('.nav'); if (nv) nv.classList.toggle('nav-open', open);
    const b = $('.burger'); if (b) b.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function closeNgMenus() {
    $$('.ng.open').forEach(g => {
      g.classList.remove('open');
      const b = g.querySelector('.ng__b'); if (b) b.setAttribute('aria-expanded', 'false');
    });
  }
  function focusables(root) {
    return Array.from(root.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'))
      .filter(el => el.getClientRects().length > 0);
  }
  function trapTab(e, root) {
    if (!root) return;
    const f = focusables(root);
    if (!f.length) { e.preventDefault(); return; }
    const first = f[0], last = f[f.length - 1], ae = document.activeElement;
    if (e.shiftKey) { if (ae === first || !root.contains(ae)) { e.preventDefault(); last.focus(); } }
    else if (ae === last || !root.contains(ae)) { e.preventDefault(); first.focus(); }
  }
  let longLastFocus = null;
  function closeLong() {
    const b = $('#longbox'); if (!b) return;
    const was = b.classList.contains('on');
    b.classList.remove('on');
    if (was && longLastFocus && longLastFocus.focus) { try { longLastFocus.focus(); } catch (e) {} }
    longLastFocus = null;
  }

  function render(opts) {
    opts = opts || {};
    const ov = $('#ov'); if (ov && ov.classList.contains('on')) closeModal();
    const lb = $('#longbox'); if (lb && lb.classList.contains('on')) closeLong();
    const sr = $('#search'); if (sr && sr.classList.contains('on')) closeSearch();
    const info = parseHash();
    state.route = info.route;
    if (pendingTab) {
      if (pendingTab.route === 'live') state.tabs.live = pendingTab.tab;
      else if (pendingTab.route === 'record') state.tabs.record = pendingTab.tab;
      else if (pendingTab.route === 'more') state.tabs.more = pendingTab.tab;
      pendingTab = null;
    }
    if (info.tab) state.tabs[info.route] = info.tab;
    if (info.route === 'post' && !window.YZ_NEWS_BODY) loadNewsBodies(() => render({ keepScroll: true }));
    if (pendingNewsCat) { state.news.cat = pendingNewsCat; state.tabs.record = 'news'; pendingNewsCat = null; }
    state.postId = info.postId;
    state.showId = info.showId || null;
    state.tourKey = info.tourKey || null;
    state.openAlbum = info.albumKey || null;
    state.openDisco = info.discoId || null;
    state.openSong = info.songName || null;
    state.openVenue = info.venueName || null;
    const fn = P[info.route] || P.home;
    const view = $('#view');
    if (!view) return;
    view.innerHTML = fn();
    view.setAttribute('data-route', info.route);
    markNav(info.route);
    if (info.route === 'post') setMeta('post', V7.NEWS.find(n => n.id === state.postId));
    else if (info.route === 'show') setMeta('show', null, BY_ID.get(V7.resolveId(state.showId)));
    else if (info.route === 'works' && info.discoId) setMeta('works', null, null, info);
    else if (info.route === 'works' && info.albumKey) setMeta('works', null, null, info);
    else if (info.route === 'songs' && info.songName) setMeta('songs', null, null, info);
    else if (info.route === 'live' && info.venueName) setMeta('live', null, null, info);
    else if (info.route === 'tour') setMeta('tour', null, null, info);
    else setMeta(info.route);
    document.body.className = 'route-' + info.route + (info.route === 'ticket' ? ' tkpage-on' : '');
    if (!opts.keepScroll) window.scrollTo(0, 0);
    if (info.albumKey && V7.openAlbum) V7.openAlbum(info.albumKey);
    else if (info.discoId && V7.openDisco) V7.openDisco(info.discoId);
    else if (info.songName && V7.openSong) V7.openSong(info.songName);
    else if (info.venueName && V7.openVenue) V7.openVenue(info.venueName);
    // reveal / after hooks
    try {
      if (A[info.route]) A[info.route]();
      if (V7.P && V7.P.repaint) V7.P.repaint();
    } catch (e) { console.warn('after', e); }
  }
  V7.render = render;
  V7.go = function (name, keep) { if (name === 'home') location.hash = '#/'; else location.hash = '#/' + name; if (parseHash().route === name) render({ keepScroll: keep }); };

  /* ── delegated actions ── */
  document.addEventListener('click', e => {
    const skip = e.target.closest('.skip');
    if (skip) {
      e.preventDefault();
      const v = $('#view');
      if (v) { try { v.focus(); } catch (err) {} v.scrollIntoView({ block: 'start' }); }
      return;
    }
    const ngb = e.target.closest('.ng__b');
    if (ngb) {
      const ng = ngb.closest('.ng');
      const open = !ng.classList.contains('open');
      $$('.ng').forEach(g => {
        if (g !== ng) { g.classList.remove('open'); const b = g.querySelector('.ng__b'); if (b) b.setAttribute('aria-expanded', 'false'); }
      });
      ng.classList.toggle('open', open);
      ngb.setAttribute('aria-expanded', open ? 'true' : 'false');
      return;
    }
    const personalStar = e.target.closest('[data-pfav]');
    if (personalStar) {
      e.preventDefault(); e.stopPropagation();
      const type = personalStar.getAttribute('data-pfav'), pid = personalStar.getAttribute('data-pid');
      const key = type + ':' + pid;
      if (state.personalFav.has(key)) state.personalFav.delete(key); else state.personalFav.add(key);
      V7.persistPersonalFav();
      personalStar.setAttribute('aria-pressed', state.personalFav.has(key) ? 'true' : 'false');
      if (personalStar.classList.contains('mychip__remove')) {
        if (state.route === 'my') render({ keepScroll: true });
      } else personalStar.textContent = state.personalFav.has(key) ? '★ 已收藏' : (type === 'post' ? '☆ 收藏资讯' : type === 'song' ? '☆ 收藏歌曲' : '☆ 收藏作品');
      return;
    }
    const star = e.target.closest('[data-fav]');
    if (star) {
      e.preventDefault(); e.stopPropagation();
      const id = star.getAttribute('data-fav');
      if (state.fav.has(id)) state.fav.delete(id); else state.fav.add(id);
      V7.persistFav();
      star.classList.toggle('on', state.fav.has(id));
      star.textContent = star.classList.contains('pk__star') ? (state.fav.has(id) ? '★' : '☆') : (state.fav.has(id) ? '★ 已收藏' : '☆ 收藏这场');
      star.setAttribute('aria-pressed', state.fav.has(id) ? 'true' : 'false');
      if (state.tk.tab === 'fav') V7.tkRender();
      return;
    }
    const seg = e.target.closest('button[data-seg]');
    if (seg && seg.dataset.val) {
      const k = seg.getAttribute('data-seg'), v = seg.getAttribute('data-val');
      if (state.rc[k] !== undefined) {
        state.rc[k] = v; V7.persistRc();
        $$('button[data-seg="' + k + '"]').forEach(b => b.setAttribute('aria-pressed', b === seg ? 'true' : 'false'));
        V7.tkDraw && V7.tkDraw();
      }
      return;
    }
    const addSong = e.target.closest('[data-playlist-add]');
    if (addSong) {
      e.preventDefault(); e.stopPropagation();
      const song = addSong.getAttribute('data-playlist-add');
      if (!state.playlists.length) {
        const name = window.prompt('先创建一个歌单，输入歌单名称');
        if (!name || !name.trim()) return;
        state.playlists.push({ id: 'pl-' + Date.now(), name: name.trim().slice(0, 60), songs: [] });
      }
      let target = state.playlists[0];
      if (state.playlists.length > 1) {
        const choice = window.prompt('添加到哪个歌单？输入序号：\n' + state.playlists.map((pl, i) => (i + 1) + '. ' + pl.name).join('\n'), '1');
        const ix = Number(choice) - 1;
        if (!Number.isInteger(ix) || !state.playlists[ix]) return;
        target = state.playlists[ix];
      }
      target.songs = Array.isArray(target.songs) ? target.songs : [];
      if (!target.songs.includes(song)) target.songs.push(song);
      V7.persistPlaylists(); toast('已加入「' + target.name + '」');
      return;
    }
    const el = e.target.closest('[data-act]');
    if (!el) {
      if (e.target.id === 'ov') closeModal();
      if (e.target.id === 'search') closeSearch();
      if (e.target.id === 'longbox') closeLong();
      return;
    }
    const act = el.getAttribute('data-act');
    const key = el.getAttribute('data-key');
    const id = el.getAttribute('data-id');
    switch (act) {
      case 'show': V7.openShow(id); break;
      case 'open-show': closeModal(); location.hash = '#/show/' + encodeURIComponent(id || ''); break;
      case 'copy-link': {
        const url = el.getAttribute('data-url') || location.href;
        const done = () => toast('链接已复制');
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done).catch(() => { try { window.prompt('复制链接', url); } catch (e) {} });
        else { try { window.prompt('复制链接', url); } catch (e) {} }
        break;
      }
      case 'song': V7.openSong(el.getAttribute('data-name') || id); break;
      case 'album': V7.openAlbum(key); break;
      case 'disco': V7.openDisco && V7.openDisco(id); break;
      case 'disco-cat': if (state.disco) { state.disco.cat = key || 'all'; V7.refreshDisco && V7.refreshDisco(); } break;
      case 'tour': closeModal(); location.hash = '#/tour/' + encodeURIComponent(key || ''); break;
      case 'mv': { const mv = (V7.MVS || []).find(m => m.u === key || m.t === key); if (mv) window.open(mv.u || ('https://www.youtube.com/results?search_query=' + encodeURIComponent('米津玄師 ' + mv.t + ' MV')), '_blank', 'noopener'); } break;
      case 'city': V7.openCity(el.getAttribute('data-city')); break;
      case 'post': location.hash = '#/post/' + encodeURIComponent(id); break;
      case 'close-modal': closeModal(); break;
      case 'close-search': closeSearch(); break;
      case 'venue-link': case 'tour-link': case 'close-and-go': {
        if (el.tagName === 'A' && el.getAttribute('href')) { closeModal(); location.hash = el.getAttribute('href'); }
        else closeModal();
        break;
      }
      case 'venue-list': closeModal(); location.hash = '#/live/venues'; break;
      case 'my-remove': state.sel.delete(id); V7.persistSel(); if (state.route === 'my') render({ keepScroll: true }); break;
      case 'save-show-note': {
        const area = Array.from(document.querySelectorAll('[data-show-note]')).find(x => x.getAttribute('data-show-note') === (id || ''));
        if (area) { state.personalNotes[id] = area.value.trim(); if (!state.personalNotes[id]) delete state.personalNotes[id]; V7.persistPersonalNotes(); toast('观演备注已保存'); }
        break;
      }
      case 'personal-open': {
        const kind = el.getAttribute('data-kind'), pid = id;
        closeModal();
        if (kind === 'song') V7.openSong(pid);
        else if (kind === 'album') V7.openAlbum(pid);
        else if (kind === 'disco') V7.openDisco && V7.openDisco(pid);
        else if (kind === 'post') location.hash = '#/post/' + encodeURIComponent(pid);
        else if (kind === 'natalie') { const a = (((window.YZ_NATALIE || {}).articles) || []).find(x => String(x.id) === String(pid)); if (a && a.url) window.open(a.url, '_blank', 'noopener'); }
        break;
      }
      case 'playlist-create': {
        const name = window.prompt('给歌单起个名字');
        if (name && name.trim()) { state.playlists.push({ id: 'pl-' + Date.now(), name: name.trim().slice(0, 60), songs: [] }); V7.persistPlaylists(); render({ keepScroll: true }); toast('歌单已创建'); }
        break;
      }
      case 'playlist-delete': {
        const ix = Number(el.getAttribute('data-index'));
        if (Number.isInteger(ix) && state.playlists[ix] && window.confirm('删除歌单「' + state.playlists[ix].name + '」？')) { state.playlists.splice(ix, 1); V7.persistPlaylists(); render({ keepScroll: true }); }
        break;
      }
      case 'playlist-remove-song': {
        const pi = Number(el.getAttribute('data-playlist')), si = Number(el.getAttribute('data-index'));
        if (state.playlists[pi] && Array.isArray(state.playlists[pi].songs)) { state.playlists[pi].songs.splice(si, 1); V7.persistPlaylists(); render({ keepScroll: true }); }
        break;
      }
      case 'pick': {
        const on = V7.togglePick(id);
        el.textContent = on ? '✓ 已加入小票' : '加入我的小票';
        if (state.route === 'ticket' && V7.tkRender) V7.tkRender();
        toast(on ? '已加入小票' : '已从小票移除');
        break;
      }
      case 'tab': {
        const g = el.getAttribute('data-group') || 'live';
        state.tabs[g] = key;
        let h = null;
        if (g === 'live') h = key === 'archive' ? '#/live' : '#/live/' + key;
        else if (g === 'more') h = key === 'compare' ? '#/more' : '#/more/' + key;
        else if (g === 'record') h = key === 'news' ? '#/record' : '#/record/tab/' + key;
        if (h) { if (location.hash === h) render({ keepScroll: true }); else location.hash = h; }
        else render({ keepScroll: true });
        break;
      }
      case 'news-cat': state.news.cat = key; render({ keepScroll: true }); break;
      case 'x-acct': state.x.acct = key; render({ keepScroll: true }); break;
      case 'nat-year': {
        state.natalie.year = key || 'all'; state.natalie.limit = 8; render({ keepScroll: true }); break;
      }
      case 'nat-order': {
        state.natalie.order = key === 'asc' ? 'asc' : 'desc'; render({ keepScroll: true }); break;
      }
      case 'nat-more': {
        state.natalie.limit += 8; render({ keepScroll: true }); break;
      }
      case 'nat-all': {
        state.natalie.limit = 99999; render({ keepScroll: true }); break;
      }
      case 'search-open': openSearch(); break;
      case 'search-cat': setSearchCat(el.getAttribute('data-cat')); break;
      case 'live-song': {
        state.live.song = el.getAttribute('data-name') || 'all';
        state.live.status = 'all';
        state.tabs.live = 'archive';
        closeModal();
        if (parseHash().route !== 'live') location.hash = '#/live';
        else render();
        break;
      }
      case 'hero-search': {
        const hq = $('#hero-q');
        if (hq) { const v = hq.value.trim(); if (v) openSearch(v); else hq.focus(); }
        break;
      }
      case 'burger': {
        const nv = $('.nav');
        const open = nv ? !nv.classList.contains('nav-open') : false;
        setMenuOpen(open);
        closeNgMenus();
        break;
      }
      case 'tk-tab': state.tk.tab = key; V7.tkRender(); break;
      case 'tk-add-filtered': {
        const list = V7.tkFilter();
        list.forEach(s => state.sel.add(s.id));
        V7.persistSel();
        V7.tkRender();
        toast('已把筛选出的 ' + list.length + ' 场加入小票');
        break;
      }
      case 'tk-add-bulk': {
        const list = V7.tkBulkList();
        list.forEach(s => state.sel.add(s.id));
        V7.persistSel();
        V7.tkRender();
        toast('已把整轮 ' + list.length + ' 场加入小票');
        break;
      }
      case 'tk-clear': state.sel.clear(); V7.persistSel(); V7.tkRender(); break;
      case 'tk-open': {
        const right = $('#tk-right');
        if (right) right.scrollIntoView({ behavior: 'smooth', block: 'start' });
        break;
      }
      case 'close-long': closeLong(); break;
      case 'more-songs': state.songs.limit += 40; { const t = $('#song-table'); if (t) t.innerHTML = V7.songTable(); } break;
      case 'shuffle-triv': {
        const g = $('#triv-grid'); if (!g) break;
        const kids = Array.from(g.children);
        kids.sort(() => Math.random() - .5).forEach(k => g.appendChild(k));
        break;
      }
      case 'backup-export': V7.backupExport(); break;
      case 'backup-import': V7.backupImport(); break;
      case 'local-clear': V7.localClear(); break;
      case 'go-album': state.songs.album = key; state.songs.limit = 40; closeModal(); if (parseHash().route === 'songs') render({ keepScroll: true }); break;
      default: break;
    }
  });

  /* search item click */
  document.addEventListener('click', e => {
    const it = e.target.closest('.search__item');
    if (it) {
      e.preventDefault();
      searchGo(Number(it.getAttribute('data-idx') || 0));
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Tab') {
      const sc = $('#search');
      if (sc && sc.classList.contains('on')) trapTab(e, sc.querySelector('.search__box'));
      else {
        const ov = $('#ov');
        if (ov && ov.classList.contains('on')) trapTab(e, ov.querySelector('.ov__box'));
        else {
          const lb = $('#longbox');
          if (lb && lb.classList.contains('on')) trapTab(e, lb);
        }
      }
    }
    if (e.key === 'Escape') {
      const sc = $('#search');
      if (sc && sc.classList.contains('on')) closeSearch();
      const ov = $('#ov');
      if (ov && ov.classList.contains('on')) closeModal();
      const lb = $('#longbox');
      if (lb && lb.classList.contains('on')) closeLong();
      setMenuOpen(false);
      closeNgMenus();
      return;
    }
    if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName || '')) {
      e.preventDefault(); openSearch(); return;
    }
    if (e.key === 'Enter' && e.target && e.target.id === 'hero-q') {
      e.preventDefault();
      const v = e.target.value.trim();
      if (v) openSearch(v);
      return;
    }
    const sc = $('#search');
    if (sc && sc.classList.contains('on')) {
      const items = $$('.search__item', sc);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        let i = items.findIndex(x => x.classList.contains('on'));
        if (i < 0) i = 0;
        i = e.key === 'ArrowDown' ? Math.min(items.length - 1, i + 1) : Math.max(0, i - 1);
        items.forEach((x, k) => x.classList.toggle('on', k === i));
        items[i] && items[i].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        const on = sc.querySelector('.search__item.on');
        if (on) { e.preventDefault(); searchGo(Number(on.getAttribute('data-idx') || 0)); }
      }
    }
    const g = e.target.closest && e.target.closest('g.hit');
    if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  });

  /* change */
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'disco-year') {
      if (!state.disco) state.disco = { cat: 'all', q: '', year: 'all' };
      state.disco.year = t.value; V7.refreshDisco && V7.refreshDisco();
      return;
    }
    if (t.matches('[data-flt]')) {
      const k = t.getAttribute('data-flt');
      state.live[k] = t.value;
      const box = $('#live-list'); if (box) box.innerHTML = V7.archiveHTML();
      return;
    }
    if (t.matches('[data-sflt]')) {
      const k = t.getAttribute('data-sflt');
      state.songs[k] = t.value; state.songs.limit = 40;
      const box = $('#song-table'); if (box) box.innerHTML = V7.songTable();
      return;
    }
    if (t.matches('[data-tk]')) {
      state.tk[t.getAttribute('data-tk')] = t.value;
      V7.tkRender();
      return;
    }
    if (t.matches('[data-sel]')) {
      const id = t.getAttribute('data-sel');
      if (t.checked) state.sel.add(id); else state.sel.delete(id);
      V7.persistSel();
      V7.tkRender();
      return;
    }
    if (t.id === 'rc-attach') {
      state.rc.attach = t.checked; V7.persistRc(); V7.tkDraw && V7.tkDraw(); return;
    }
    if (t.id === 'rc-scale') {
      state.rc.exportScale = Number(t.value) || 2; V7.persistRc(); V7.tkDraw && V7.tkDraw(); return;
    }
    if (t.id === 'rc-paper' || t.id === 'rc-theme' || t.id === 'rc-year') {
      if (t.id === 'rc-paper') state.rc.paper = t.value;
      else if (t.id === 'rc-theme') state.rc.theme = t.value;
      else state.rc.annualYear = t.value;
      V7.persistRc(); V7.tkDraw && V7.tkDraw(); return;
    }
    if (t.matches('[data-cmp]')) {
      const k = t.getAttribute('data-cmp');
      if (t.checked) { if (state.cmp.length >= 3) { t.checked = false; toast('最多放三轮在一起比'); return; } state.cmp.push(k); }
      else state.cmp = state.cmp.filter(x => x !== k);
      render({ keepScroll: true });
      return;
    }
    if (t.id === 'rep-year') {
      state.reportYear = t.value;
      const cv = $('#rep-canvas');
      if (cv) { const s = V7.reportSet(); V7.drawReport(cv, s.y, s.picks, s.fallback); }
      return;
    }
    if (t.id === 'rep-save') { /* no-op */ }
  });

  /* input */
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.matches('[data-sflt]')) {
      state.songs[t.getAttribute('data-sflt')] = t.value; state.songs.limit = 40;
      const box = $('#song-table'); if (box) box.innerHTML = V7.songTable();
      return;
    }
    if (t.matches('[data-flt]') && t.type === 'search') {
      state.live.q = t.value;
      const box = $('#live-list'); if (box) box.innerHTML = V7.archiveHTML();
      return;
    }
    if (t.id === 'news-q') {
      state.news.q = t.value;
      const box = $('#news-list'); if (box) box.innerHTML = V7.newsListHTML();
      return;
    }
    if (t.id === 'disco-q') {
      if (!state.disco) state.disco = { cat: 'all', q: '', year: 'all' };
      state.disco.q = t.value; V7.refreshDisco && V7.refreshDisco();
      return;
    }
    if (t.id === 'rc-name' || t.id === 'rc-msg' || t.id === 'rc-place' || t.id === 'rc-tour' || t.id === 'rc-date' || t.id === 'rc-seat' || t.id === 'rc-title' || t.id === 'rc-signature') {
      const map = { 'rc-name': 'name', 'rc-msg': 'message', 'rc-place': 'place', 'rc-tour': 'tour', 'rc-date': 'dateLabel', 'rc-seat': 'seat', 'rc-title': 'title', 'rc-signature': 'signature' };
      state.rc[map[t.id]] = t.value.trim(); V7.persistRc(); V7.tkDraw && V7.tkDraw();
      return;
    }
    if (t.matches('[data-tk]') && t.type === 'search') {
      state.tk.q = t.value; V7.tkRender();
      return;
    }
    if (t.id === 'search-q') { renderSearch(t.value); return; }
  });

  /* ticket buttons */
  document.addEventListener('click', e => {
    const t = e.target.closest('button, a');
    if (!t) return;
    if (t.matches('[data-live-venue]')) {
      e.preventDefault();
      state.tabs.live = 'venues';
      if (location.hash === '#/live') render(); else location.hash = '#/live';
      return;
    }
    if (t.id === 'rc-save') {
      e.preventDefault();
      const cv = $('#rc-canvas'); if (!cv) return;
      V7.canvasBlob(cv).then(b => { if (b) { V7.downloadBlob(b, 'yonezu-live-receipt.png'); toast('小票已保存'); } else toast('这张图没生成出来，再试一次'); });
    } else if (t.id === 'rc-copy') {
      e.preventDefault();
      const cv = $('#rc-canvas'); if (!cv) return;
      V7.canvasBlob(cv).then(async b => {
        try {
          if (navigator.clipboard && window.ClipboardItem) { await navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]); toast('图片已复制，去粘贴吧'); }
          else { V7.downloadBlob(b, 'yonezu-live-receipt.png'); toast('这个浏览器不支持复制图片，已改为下载'); }
        } catch (err) { V7.downloadBlob(b, 'yonezu-live-receipt.png'); toast('复制失败，已改为下载图片'); }
      });
    } else if (t.id === 'rc-share') {
      e.preventDefault();
      const cv = $('#rc-canvas'); if (!cv) return;
      V7.canvasBlob(cv).then(async b => {
        const file = new File([b], 'yonezu-live-receipt.png', { type: 'image/png' });
        try {
          if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: '米津玄師 小票', text: '我做了一张米津玄師的观演小票' }); }
          else if (navigator.clipboard && window.ClipboardItem) {
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]);
            window.open('https://twitter.com/intent/tweet?text=' + encodeURIComponent('我做了一张米津玄師的观演小票'), '_blank', 'noopener');
            toast('图片已复制，粘贴到 X 的发帖框里就能带上图');
          } else { V7.downloadBlob(b, 'yonezu-live-receipt.png'); toast('这个浏览器不支持直接分享，已改为下载'); }
        } catch (err) { toast('这次没分享出去，可以改用「保存图片」'); }
      });
    } else if (t.id === 'rc-long') {
      e.preventDefault();
      longLastFocus = t;
      V7.longPreview();
      const lx = $('#longbox .longbox__x');
      if (lx) setTimeout(() => { try { lx.focus(); } catch (err) {} }, 0);
    } else if (t.id === 'rep-save') {
      e.preventDefault();
      const cv = $('#rep-canvas'); if (!cv) return;
      V7.canvasBlob(cv).then(b => { V7.downloadBlob(b, 'yonezu-live-report.png'); toast('年报长图已保存'); });
    } else if (t.id === 'enter') {
      e.preventDefault();
      const c = $('#curtain'); if (c) c.classList.add('off');
      try { sessionStorage.setItem('yz7.entered', '1'); } catch (err) {}
    }
  });

  /* ── boot ── */
  function boot() {
    // curtain
    const cur = $('#curtain');
    if (cur) {
      let seen = false; try { seen = sessionStorage.getItem('yz7.entered') === '1'; } catch (e) {}
      const nc = /[?&]nc=1/.test(location.search);
      const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const t = $('#curtain-title');
      if (t) t.innerHTML = '<span>ライブ</span><span>・</span><span>レシート</span>';
      if (seen || nc || reduced) cur.classList.add('off');
      else if (location.hash && location.hash !== '#/') cur.classList.add('off');
    }
    const sp = new URLSearchParams(location.search), tk = sp.get('tab');
    if (tk) {
      const r0 = (location.hash || '').replace(/^#\/?/, '').split('/')[0] || 'home';
      if (r0 === 'live') state.tabs.live = tk;
      else if (r0 === 'record') state.tabs.record = tk;
      else if (r0 === 'more') state.tabs.more = tk;
    }
    if (window.YZArt && window.YZArt.mount) { try { window.YZArt.mount(); } catch (e) {} }
    window.addEventListener('hashchange', () => { setMenuOpen(false); closeNgMenus(); render(); });
    if (pendingTab) {
      const r0 = pendingTab.route, tk0 = pendingTab.tab;
      if (r0 === 'live') state.tabs.live = tk0;
      else if (r0 === 'record') state.tabs.record = tk0;
      else if (r0 === 'more') state.tabs.more = tk0;
      pendingTab = null;
    }
    render();
    document.documentElement.setAttribute('data-ready', '1');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
