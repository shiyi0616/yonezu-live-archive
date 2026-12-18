/* ═══════════════════════════════════════════════════════════
   v7 pages2 — characters / record / more(compare,report,extra,about) / ticket / post
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const V7 = window.V7;
  const P = V7.page, A = V7.after;
  const { $, $$, esc, fmt, yr, uniq, art, toast, state, SHOWS, BY_ID, ALBUMS, SONGS, SONG_SHOWS, NEWS, XPOSTS, XACC, XDATA, MVS, CRE, LINKS, ADD, ALL_TOURS, TOUR_BY_NAME, GHOST_SHOWS, WORLD_SHOWS, stats, store, persistSel, persistRc, persistFav, opt, coverSrc, imgFail, openShow, openAlbum, openSong, openChar } = V7;

  /* ───────── characters ───────── */
  const CHAR_USES = {
    'cre-ghost': ['页头与 404：电线后面露头的那只', '夜里的宽幅横幅', '小票与年报上的底纹印章'],
    'cre-cat': ['页头左上角的线稿', '首页小票上沿：蹲在纸上的猫', '404 与角色页的主角'],
    'cre-teeth': ['角色页', '「その他」里的附录'],
    'cre-allstars': ['页脚的小爪印'],
    'cre-kaijuu': ['每个章节抬头旁的小鱼', 'クレジット页的画'],
    'cre-logo-reissue': ['小票右下角的朱印', '关于页的印章'],
    'cre-logo-hachi': ['ハチ 时代的署名', '人物年表']
  };
  const BIG_CHARS = ['cre-ghost', 'cre-cat', 'cre-teeth'];

  P.characters = function () {
    const big = CRE.filter(c => BIG_CHARS.indexOf(c.id) >= 0);
    const rest = CRE.filter(c => BIG_CHARS.indexOf(c.id) < 0);
    const artOf = (c, w, dark) => {
      if (c.motif === 'cat') return '<img src="img/logo/' + (dark ? 'cat-paper.png' : 'cat-ink.png') + '" alt="' + esc(c.officialName) + '" style="width:' + w + 'px;max-width:100%;height:auto;display:block">';
      if (c.motif === 'teeth') return art('teeth', { w: w });
      if (c.motif === 'ghost') return art('ghost', { w: Math.round(w * 0.8) });
      if (c.motif === 'fish') return art('fish', { w: w });
      if (c.motif === 'paws') return art('paws', { n: 5, w: w });
      if (c.motif === 'stamp') return art('stamp', { w: w, text: '米津' });
      if (c.motif === 'wires') return art('wires', { w: w * 2 });
      return art('halftone', { w: w, cols: 8, rows: 8, gap: 9 });
    };
    return '<header class="pageh"><div class="wrap pageh__in">' +
      '<div class="pageh__jp">CHARACTERS / キャラクター</div><h1>住在这儿的小家伙们</h1>' +
      '<p class="pageh__p">米津玄師 自己画的角色，和几枚出现在作品里的记号。它们安安静静地住在网站各处——页头的电线后面、小票的上沿、每一章的抬头旁。</p>' +
      '<div class="pageh__no" aria-hidden="true">伍</div><div class="pageh__art" aria-hidden="true">' + art('ghost', { w: 96 }) + '</div>' +
      '</div></header>' +
      '<section class="paper sec" style="padding-top:26px"><div class="wrap">' +
      '<div class="sec__head"><div><div class="sec__jp">RESIDENTS</div><h2>三只常住的</h2></div><span class="tagline">' + big.length + ' 位</span></div>' +
      '<div class="feats">' + big.map((c, i) => '<article class="feat' + (i === 1 ? ' feat--night' : '') + '">' +
        '<div class="feat__k">' + esc(c.type || 'CHARACTER') + ' · ' + esc(c.year || '') + '</div>' +
        '<h3>' + esc(c.officialName) + '</h3>' +
        '<div class="feat__nick">' + (c.nickname ? '粉丝叫它：' + esc(c.nickname) : '') + '</div>' +
        '<p>' + esc(c.desc || '') + '</p>' +
        '<div class="feat__art">' + artOf(c, 190, i === 1) + '</div>' +
        '<a class="feat__link" href="#/characters" data-act="char" data-id="' + esc(c.id) + '">细看 / 出典 →</a>' +
        '</article>').join('') + '</div>' +
      '<div class="sec__head"><div><div class="sec__jp">SIGNS</div><h2>记号与点景</h2><p class="sec__p">它们不都是角色，但都是这支笔留下来的东西。</p></div></div>' +
      '<div class="chars">' + rest.map(c => '<article class="charc"><div class="charc__a">' + artOf(c, 150) + '</div>' +
        '<h3>' + esc(c.officialName) + '</h3><div class="charc__n">' + esc(c.nickname || '') + ' · ' + esc(c.year || '') + '</div>' +
        '<p>' + esc(c.desc || '') + '</p><div class="charc__m">' + esc(c.type || '') + '</div></article>').join('') + '</div>' +
      '</div></section>' +
      '<section class="paper sec" style="padding-top:0"><div class="wrap">' +
      '<div class="sec__head"><div><div class="sec__jp">WHERE THEY LIVE</div><h2>它们住在网站的哪儿</h2></div></div>' +
      '<div class="gloss">' + CRE.map(c => '<div class="gitem"><b>' + esc(c.officialName) + '</b><i>' + esc(c.nickname || '') + '</i><p>' + (CHAR_USES[c.id] || []).map(u => '· ' + esc(u)).join('<br>') + '</p></div>').join('') + '</div>' +
      '<p class="note" style="margin-top:18px">官方角色名与作品信息来自 REISSUE RECORDS 公开页面；中文昵称是粉丝之间叫出来的。『とんがりくん』『リイシューねこちゃん』『ティースくん』是米津玄師 自己画的角色，版权归权利人所有，这里仅作非商业展示。</p>' +
      '</div></section>';
  };

  /* ───────── record ───────── */
  const CAT_NAME = { release: '发行', tour: '巡演', media: '媒体', interview: '采访', goods: '周边' };

  function newsRow(n) {
    return '<button class="nrow" data-act="post" data-id="' + esc(n.id) + '">' +
      '<div class="nrow__im' + (n.image ? '' : ' noimg') + '">' + (n.image ? (V7.newsImg ? V7.newsImg(n, '(max-width:640px) 120px, 190px') : '<img src="' + esc(n.image) + '" alt="" loading="lazy"' + imgFail + '>') : '') + '</div>' +
      '<div class="nrow__b"><div class="nrow__d"><span>' + fmt(n.date) + '</span><span class="tag">' + esc(CAT_NAME[n.cat] || n.cat || '') + '</span>' +
      (n.status && n.status !== 'published' && n.status !== '已发布' ? '<span class="tag">' + esc(n.status) + '</span>' : '') + '</div>' +
      '<h3>' + esc(n.title) + '</h3><p>' + esc(n.summary || '') + '</p>' +
      '<div class="nrow__g">' + (n.tags || []).map(t => '#' + esc(t)).join(' ') + (n.sourceName ? '　出典：' + esc(n.sourceName) : '') + '</div></div></button>';
  }

  function newsListHTML() {
    const f = state.news, q = (f.q || '').trim().toLowerCase();
    let list = NEWS.filter(n => (f.cat === 'all' || n.cat === f.cat) &&
      (!q || [n.title, n.summary, (n.tags || []).join(' ')].join(' ').toLowerCase().includes(q)));
    if (!list.length) return '<div class="empty"><div class="art" aria-hidden="true">' + art('ghost', { w: 84 }) + '</div>这个分类下还没有条目。</div>';
    return list.map(newsRow).join('');
  }

  /* ───────── X timeline ───────── */
  function xPostCard(p) {
    const a = XACC[p.acct] || { name: p.acct, handle: p.acct };
    const imgs = (p.images || []).map(im =>
      '<a class="xcard__im" href="' + esc(p.url) + '" target="_blank" rel="noopener"><img src="' + esc(im.src) + '"' +
      (im.srcset ? ' srcset="' + esc(im.srcset) + '" sizes="(max-width:640px) 92vw, 420px"' : '') +
      ' alt="" loading="lazy" decoding="async"></a>').join('');
    const st = p.stats || {};
    return '<article class="xcard">' +
      '<div class="xcard__t">' +
        '<span class="xava xava--' + esc(p.acct) + '" aria-hidden="true">' + (p.acct === 'reissuerecords' ? '绒' : '米') + '</span>' +
        '<span class="xcard__who"><b>' + esc(a.name) + '</b><span>@' + esc(a.handle) + (a.role ? ' · ' + esc(a.role) : '') + '</span></span>' +
        '<time>' + fmt(p.date) + (p.time ? ' ' + esc(p.time) : '') + '</time>' +
      '</div>' +
      (imgs ? '<div class="xcard__imgs xcard__imgs--' + Math.min(p.images.length, 2) + '">' + imgs + '</div>' : '') +
      '<div class="xcard__body">' +
        '<p class="xcard__zh">' + esc(p.zh || '') + '</p>' +
        '<details class="xcard__orig"><summary>原文（日本語）</summary><p>' + esc(p.text) + '</p></details>' +
        (p.link ? '<a class="xcard__link" href="' + esc(p.link) + '" target="_blank" rel="noopener">' + esc(p.linkLabel || '链接') + ' ↗</a>' : '') +
      '</div>' +
      '<div class="xcard__g">' + (p.tags || []).map(t => '#' + esc(t)).join(' ') +
        '<span class="xcard__st">♡ ' + (st.love || 0).toLocaleString() + ' · ↻ ' + (st.rt || 0).toLocaleString() + '</span>' +
        '<a href="' + esc(p.url) + '" target="_blank" rel="noopener">在 X 上打开 ↗</a></div>' +
      '</article>';
  }

  function xListHTML() {
    const acct = state.x.acct || 'all';
    const list = XPOSTS.filter(p => acct === 'all' || p.acct === acct);
    if (!list.length) return '<div class="empty">这个账号下还没有收录到条目。</div>';
    return list.map(xPostCard).join('');
  }

  function mediaHTML() {
    const media = (ADD.media || []);
    if (!media.length) return '<div class="empty">暂时还没有收录采访与出镜。</div>';
    return media.map(m => '<div class="nrow" style="cursor:default"><div class="nrow__im' + (m.img ? '' : ' noimg') + '">' + (m.img ? '<img src="' + esc(m.img) + '" alt="" loading="lazy"' + imgFail + '>' : '') + '</div>' +
      '<div class="nrow__b"><div class="nrow__d"><span>' + fmt(m.d) + '</span><span class="tag">' + esc(m.k || '媒体') + '</span></div>' +
      '<h3>' + esc(m.t || '') + '</h3><p>' + esc(m.b || '') + '</p>' +
      (m.u ? '<div class="nrow__g"><a href="' + esc(m.u) + '" target="_blank" rel="noopener" style="color:var(--shu)">原文 ↗</a></div>' : '') + '</div></div>').join('');
  }

  function visualHTML() {
    const orig = ALBUMS.filter(a => a.date).slice().sort((a, b) => a.date < b.date ? 1 : -1);
    return '<div class="vwall">' + orig.concat(ALBUMS.filter(a => !a.date)).map(a => '<div class="vw' + (a.date ? '' : ' noimg') + '">' +
      (a.date ? '<img src="' + coverSrc(a.key, 480) + '" alt="' + esc(a.name) + ' 封面" loading="lazy"' + imgFail + '>' : '') +
      '<span>' + esc(a.name) + ' · ' + esc(a.year || '') + '</span></div>').join('') + '</div>' +
      '<div class="sec__head" style="margin-top:34px"><div><div class="sec__jp">MOTION</div><h2>影像</h2></div><a class="sec__more" href="https://www.youtube.com/@KenshiYonezu" target="_blank" rel="noopener">YouTube 频道 ↗</a></div>' +
      '<div class="mvgrid">' + (MVS || []).map(m => '<a class="mvcard" href="' + esc(m.u) + '" target="_blank" rel="noopener"><div class="mvcard__t"><img src="' + esc(m.img) + '" alt="' + esc(m.t) + '" loading="lazy"' + imgFail + '><span class="mvcard__play" aria-hidden="true">▶</span></div>' +
        '<div class="mvcard__b"><h3>' + esc(m.t) + '</h3><p>' + esc(m.sub || '') + '</p><span class="mvcard__d">' + esc(m.d || '') + ' · YouTube ↗</span></div></a>').join('') + '</div>' +
      '<p class="note" style="margin-top:16px">封面来自 Apple Music 公开页，影像缩略来自官方 YouTube 频道；版权归权利人所有，仅作非商业展示。</p>';
  }

  function linksHTML() {
    const groups = {};
    (LINKS || []).forEach(l => { (groups[l.group || '其他'] = groups[l.group || '其他'] || []).push(l); });
    return Object.keys(groups).map(g => '<div class="lgroup"><h3>' + esc(g) + '</h3>' +
      groups[g].map(l => '<a class="lrow" href="' + esc(l.url) + '" target="_blank" rel="noopener"><b>' + esc(l.name) + '<span class="mono" style="margin-left:10px;font-size:9px;color:var(--ink3)">' + (l.type || '').toUpperCase() + '</span></b>' +
        '<p>' + esc(l.desc || '') + '</p><span>' + (l.url ? '↗' : '') + '</span></a>').join('') + '</div>').join('');
  }

  P.record = function () {
    const tab = state.tabs.record;
    let body;
    if (tab === 'media') {
      body = '<section class="paper sec" style="padding-top:22px"><div class="wrap">' + mediaHTML() +
        '<p class="note" style="margin-top:16px">只收录能对上原文的采访、出镜与报道。</p></div></section>';
    } else if (tab === 'visual') {
      body = '<section class="paper sec" style="padding-top:22px"><div class="wrap">' + visualHTML() + '</div></section>';
    } else if (tab === 'links') {
      body = '<section class="paper sec" style="padding-top:22px"><div class="wrap">' + linksHTML() + '</div></section>';
    } else if (tab === 'x') {
      const accs = [['all', '全部'], ['hachi_08', '米津玄師 本人'], ['reissuerecords', 'REISSUE RECORDS（绒绒）']];
      const cur = state.x.acct || 'all';
      body = '<section class="paper sec" style="padding-top:22px"><div class="wrap">' +
        '<div class="chips" role="group" aria-label="X 账号">' + accs.map(([k, l]) => '<button class="chip' + (cur === k ? ' on' : '') + '" data-act="x-acct" data-key="' + k + '" aria-pressed="' + (cur === k) + '">' + l + ' <span>' + (k === 'all' ? XPOSTS.length : XPOSTS.filter(p => p.acct === k).length) + '</span></button>').join('') + '</div>' +
        '<div id="x-list" class="xlist">' + xListHTML() + '</div>' +
        '<p class="note" style="margin-top:18px">来自 X 上的 @hachi_08（米津玄師 本人）与 @reissuerecords（REISSUE RECORDS 公式 / 绒绒）公开推文：保留日文原文并配中文大意，时间、图片与点赞数抓取于 ' + esc((XDATA && XDATA.updated) || '2026-12-17') + '。未登录浏览时 X 只展示最近 5 条左右，不代表全部历史推文；原文版权归权利人所有。</p>' +
        '</div></section>';
    } else {
      const cats = [['all', '全部'], ['release', '发行'], ['tour', '巡演'], ['media', '媒体'], ['interview', '采访'], ['goods', '周边']];
      body = '<section class="paper sec" style="padding-top:22px"><div class="wrap">' +
        '<div class="chips" role="group" aria-label="资讯分类">' + cats.map(([k, l]) => '<button class="chip' + (state.news.cat === k ? ' on' : '') + '" data-act="news-cat" data-key="' + k + '" aria-pressed="' + (state.news.cat === k) + '">' + l + ' <span>' + (k === 'all' ? NEWS.length : NEWS.filter(n => n.cat === k).length) + '</span></button>').join('') + '</div>' +
        '<div class="flt" style="margin-top:12px"><label class="fld fld--grow"><span>搜索</span><input type="search" id="news-q" value="' + esc(state.news.q) + '" placeholder="标题 / 摘要 / 标签"></label></div>' +
        '<div id="news-list">' + newsListHTML() + '</div>' +
        '<p class="note" style="margin-top:18px">资讯来自官网 REISSUE RECORDS 的公开条目，逐条附原文与抓取日期。抓取 / 校对：2026-12-16。</p>' +
        '</div></section>';
    }
    return '<header class="pageh"><div class="wrap pageh__in">' +
      '<div class="pageh__jp">RECORD / 記録</div><h1>記録</h1>' +
      '<p class="pageh__p">官方公开的近况、采访与视觉档案，逐条附原文链接和抓取日期。</p>' +
      '<div class="pageh__no" aria-hidden="true">陸</div><div class="pageh__art" aria-hidden="true">' + art('fish', { w: 110 }) + '</div>' +
      '</div></header>' +
      '<section class="paper" style="padding-top:8px"><div class="wrap"><div class="tabs" role="tablist">' +
      [['news', '記録'], ['media', '取材'], ['visual', '写真'], ['links', 'リンク'], ['x', 'X']].map(([k, l]) => '<button role="tab" aria-selected="' + (tab === k) + '" data-act="tab" data-group="record" data-key="' + k + '">' + l + '</button>').join('') +
      '</div></div></section>' + body;
  };

  /* ───────── post detail ───────── */
  P.post = function () {
    const n = NEWS.find(x => x.id === state.postId);
    if (!n) return '<div class="wrap empty" style="padding:60px 0">这篇记录不在档案里。<a href="#/record" style="color:var(--shu)">回到记录 →</a></div>';
    const bodyStr = (n.body && n.body.length ? n.body.join('\n\n') : (n.bodyText || (window.YZ_NEWS_BODY && window.YZ_NEWS_BODY[n.id]) || ''));
    const paras = bodyStr.split(/\n+/).filter(Boolean);
    const rel = [];
    const refs = Array.isArray(n.refs) ? n.refs : Object.keys(n.refs || {}).map(k => ({ type: k, value: String(n.refs[k]), label: String(n.refs[k]) }));
    refs.forEach(r => {
      if (r.type === 'song' && SONGS.some(s => s.name === r.label || s.name === r.value)) rel.push('<a href="#/songs" data-act="song" data-name="' + esc(r.value || r.label) + '">曲目 · ' + esc(r.label || r.value) + '</a>');
      else if (r.type === 'album') rel.push('<a href="#/works" data-act="album" data-key="' + esc(r.value || r.label) + '">作品 · ' + esc(r.label) + '</a>');
      else if (r.type === 'tour') rel.push('<a href="#/live">巡演 · ' + esc(r.label) + '</a>');
      else if (r.type === 'venue') rel.push('<a href="#/live">会場 · ' + esc(r.label) + '</a>');
      else if (r.label || r.value) rel.push('<span style="font:400 11px/1 var(--sans);color:var(--ink3);padding:8px 12px;border:1px dashed var(--line2)">相关 · ' + esc(r.label || r.value) + '</span>');
    });
    return '<article class="artp paper"><div class="wrap"><div class="artp__b">' +
      '<div class="pageh__jp">RECORD / 記録</div>' +
      '<h1>' + esc(n.title) + '</h1>' +
      '<div class="artp__m"><span>' + fmt(n.date) + '</span><span>' + esc(CAT_NAME[n.cat] || n.cat || '') + '</span><span>' + esc(n.sourceName || '') + '</span><span>状态：' + esc(n.status === 'published' ? '已发布' : (n.status || '已发布')) + '</span></div>' +
      (n.image ? '<figure class="artp__img"><img src="' + esc(n.image) + '" alt="" loading="lazy"></figure>' : '') +
      '<div class="artp__body">' + (paras.length ? paras.map(p => '<p>' + esc(p) + '</p>').join('') : '<p class="note">正在加载原文…</p>') + '</div>' +
      '<div class="artp__tags">' + (n.tags || []).map(t => '<span>#' + esc(t) + '</span>').join('') + '</div>' +
      (rel.length ? '<div class="artp__rel">' + rel.join('') + '</div>' : '') +
      '<div class="artp__src">来源：' + (n.sourceUrl ? '<a href="' + esc(n.sourceUrl) + '" target="_blank" rel="noopener">' + esc(n.sourceName || '官方原文') + ' ↗</a>' : esc(n.sourceName || '—')) +
      '　抓取 / 校对：' + esc(n.updated || '2026-12-16') + '<br>非官方粉丝档案；原文版权归权利人所有。</div>' +
      '<div style="margin-top:20px"><a class="btn btn--sm btn--ghost" href="#/record">← 回记录列表</a></div>' +
      '</div></div></article>';
  };

  /* ───────── tour compare ───────── */
  function tourKey(t) { return t.id === 'ghost' || t.id === 'world' ? t.id : 't:' + t.name; }
  function tourSets(t) {
    if (t.shows && t.shows.length) {
      const freq = new Map();
      t.shows.forEach(s => uniq([...(s.s || []), ...(s.e || [])]).forEach(n => freq.set(n, (freq.get(n) || 0) + 1)));
      const all = Array.from(freq.entries());
      const n = t.shows.length;
      return { freq, songs: all.map(x => x[0]), fixed: all.filter(x => x[1] === n).map(x => x[0]), rotating: all.filter(x => x[1] > 1 && x[1] < n).map(x => x[0]), once: all.filter(x => x[1] === 1).map(x => x[0]), ref: false, n };
    }
    const main = t.main || [], enc = t.encore || [];
    return { freq: new Map(main.map(n => [n, 0])), songs: uniq(main.concat(enc)), fixed: main.slice(), rotating: [], once: [], ref: true, n: typeof t.shows === 'number' ? t.shows : 0 };
  }
  function compareHTML() {
    const picked = state.cmp.map(k => ALL_TOURS.find(t => tourKey(t) === k)).filter(Boolean);
    const pick = ALL_TOURS.slice(0, 8).map(t => '<label><input type="checkbox" data-cmp="' + esc(tourKey(t)) + '"' + (state.cmp.indexOf(tourKey(t)) >= 0 ? ' checked' : '') + '>' + esc(t.name) + '</label>').join('') +
      '<label style="border-style:dashed;color:var(--ink3)">… 更多巡演见年鑑</label>';
    if (picked.length < 2) return '<div class="cmpick">' + pick + '</div><div class="empty">选两轮巡演放在一起，就能看到曲目、城市和固定曲的差别。</div>';
    const sets = picked.map(t => tourSets(t));
    const rows = [
      ['公演', t => t.shows && t.shows.length ? t.shows.length + ' 场' : (typeof t.shows === 'number' && t.shows ? t.shows + ' 场' : '未列')],
      ['城市', (t, i) => (t.shows && t.shows.length ? uniq(t.shows.map(s => s.city)).length : '—') + ''],
      ['会场', (t, i) => (t.shows && t.shows.length ? uniq(t.shows.map(s => s.v)).length : '—') + ''],
      ['曲目', (t, i) => sets[i].songs.length + (sets[i].ref ? ' 首（参考）' : ' 首')],
      ['固定曲', (t, i) => sets[i].fixed.length + ' 首'],
      ['轮换曲', (t, i) => sets[i].ref ? '—' : sets[i].rotating.length + ' 首'],
      ['只唱一次', (t, i) => sets[i].ref ? '—' : sets[i].once.length + ' 首']
    ];
    const allShared = sets.map(s => s.songs).reduce((a, b) => a.filter(x => b.indexOf(x) >= 0));
    return '<div class="cmpick">' + pick + '</div>' +
      '<table class="cmptbl"><thead><tr><th></th>' + picked.map(t => '<th><b>' + esc(t.name) + '</b><small>' + esc(t.year) + '</small></th>').join('') + '</tr></thead><tbody>' +
      rows.map(([label, fn]) => '<tr><th>' + label + '</th>' + picked.map((t, i) => '<td>' + fn(t, i) + '</td>').join('') + '</tr>').join('') +
      '</tbody></table>' +
      '<div class="cmpblock"><h4>几轮都唱过的 ' + allShared.length + ' 首</h4><div class="cmplist">' + (allShared.length ? allShared.map(esc).join(' · ') : '—') + '</div></div>' +
      picked.map((t, i) => '<div class="cmpblock"><h4>' + esc(t.name) + ' · ' + (sets[i].ref ? '基本セットリスト（参考）' : '逐场固定曲 ' + sets[i].fixed.length + ' 首') + '</h4>' +
        '<div class="cmplist">' + esc((sets[i].ref ? sets[i].songs : sets[i].fixed).join(' · ')) + '</div>' +
        (!sets[i].ref && sets[i].rotating.length ? '<p class="note" style="margin-top:8px">轮换曲：' + esc(sets[i].rotating.join(' · ')) + '（个别场次替换的位置）</p>' : '') +
        '</div>').join('') +
      '<p class="note">对比口径：有逐场记录的两轮（2026 GHOST / 2025 WORLD TOUR）按每场曲序统计「在每场都出现」「只在部分场次出现」；更早的巡演只有公开的基本セットリスト，按「基本セットリスト（参考）」列出，不代表每一场。曲目含本編与返场。</p>';
  }

  /* ───────── report ───────── */
  function reportSet() {
    const y = state.reportYear || (String(new Date().getFullYear()));
    let picks = Array.from(state.sel).map(id => BY_ID.get(id)).filter(Boolean).filter(s => yr(s.d) === y);
    let fallback = false;
    if (!picks.length) { picks = SHOWS.filter(s => yr(s.d) === y).slice(); fallback = true; }
    return { y, picks, fallback };
  }
  function drawReport(cv, y, picks, fallback) {
    const S = 2, W = 320;
    const ctx = cv.getContext('2d');
    const st = {
      shows: picks.length,
      cities: uniq(picks.map(s => s.city)).length,
      venues: uniq(picks.map(s => s.v)).length,
      songs: uniq(picks.flatMap(s => (s.s || []).concat(s.e || []))).length
    };
    const freq = new Map();
    picks.forEach(s => uniq([...(s.s || []), ...(s.e || [])]).forEach(n => freq.set(n, (freq.get(n) || 0) + 1)));
    const top = Array.from(freq.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 6);
    const cities = uniq(picks.map(s => s.city));
    const lines = [];
    const font = (sz, w) => (w || '400') + ' ' + sz + 'px "Noto Serif JP","Noto Serif SC","Yu Mincho",serif';
    function wrapText(text, maxW, size) {
      ctx.font = font(size);
      const out = []; let cur = '';
      for (const ch of String(text || '')) {
        if (ctx.measureText(cur + ch).width > maxW) { out.push(cur); cur = ch; } else cur += ch;
      }
      if (cur) out.push(cur);
      return out;
    }
    function paint() {
      const H = 560 + top.length * 22 + Math.ceil(cities.length / 3) * 20 + 80;
      cv.width = W * S; cv.height = H * S; cv.style.width = '100%'; cv.style.height = 'auto';
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#fbf8f0'; ctx.fillRect(0, 0, W * S, H * S);
      ctx.scale(S, S);
      ctx.fillStyle = '#1a1612';
      ctx.textBaseline = 'alphabetic';
      let yy = 44;
      ctx.font = '400 10px ui-monospace, monospace'; ctx.fillStyle = '#8a7f70'; ctx.fillText('MY LIVE ' + y, 30, yy); yy += 44;
      ctx.fillStyle = '#1a1612'; ctx.font = font(30); ctx.fillText(y + ' 年，你去过的现场', 30, yy); yy += 22;
      ctx.fillStyle = '#8a7f70'; ctx.font = font(10.5); ctx.fillText(fallback ? '还没勾选，先用全部收录场次举例' : '来自这台设备上的小票记录', 30, yy); yy += 34;
      const items = [['公演', st.shows + ' 场'], ['城市', st.cities + ' 座'], ['场馆', st.venues + ' 个'], ['曲', st.songs + ' 首']];
      items.forEach(([k, v]) => {
        ctx.fillStyle = '#4a4238'; ctx.font = font(12); ctx.fillText(k, 30, yy);
        ctx.fillStyle = '#1a1612'; ctx.font = font(16); ctx.textAlign = 'right'; ctx.fillText(v, W - 30, yy); ctx.textAlign = 'left';
        yy += 26;
      });
      yy += 12;
      ctx.strokeStyle = 'rgba(26,22,18,.2)'; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(30, yy); ctx.lineTo(W - 30, yy); ctx.stroke(); ctx.setLineDash([]); yy += 24;
      ctx.fillStyle = '#4a4238'; ctx.font = font(12); ctx.fillText('这一年最常听到', 30, yy); yy += 22;
      top.forEach(([n, c], i) => {
        ctx.fillStyle = '#8a7f70'; ctx.font = '400 10px ui-monospace, monospace'; ctx.fillText(String(i + 1).padStart(2, '0'), 30, yy);
        ctx.fillStyle = '#1a1612'; ctx.font = font(12.5); ctx.fillText(n, 52, yy);
        ctx.fillStyle = '#4a4238'; ctx.textAlign = 'right'; ctx.fillText(c + '×', W - 30, yy); ctx.textAlign = 'left';
        yy += 22;
      });
      yy += 8;
      ctx.fillStyle = '#4a4238'; ctx.font = font(12); ctx.fillText('路线', 30, yy); yy += 20;
      ctx.fillStyle = '#1a1612'; ctx.font = font(11.5);
      const cl = cities.slice(0, 12);
      cl.forEach((c, i) => { ctx.fillText('· ' + c, 30 + (i % 3) * 92, yy + Math.floor(i / 3) * 20); });
      yy += Math.ceil(cl.length / 3) * 20 + 18;
      ctx.strokeStyle = 'rgba(26,22,18,.2)'; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(30, yy); ctx.lineTo(W - 30, yy); ctx.stroke(); ctx.setLineDash([]); yy += 20;
      ctx.fillStyle = '#8a7f70'; ctx.font = font(10); ctx.fillText('UNOFFICIAL FAN EDITION · 非官方粉丝作品', 30, yy);
      ctx.fillText('yonezu-live-archive · 数据只存本机', 30, yy + 14);
    }
    paint();
    return { W, H: cv.height };
  }

  function reportHTML() {
    const s = reportSet();
    const years = YEARS.slice();
    return '<div class="repgrid"><aside>' +
      '<label class="fld"><span>年份</span><select id="rep-year">' + years.map(y => '<option value="' + y + '"' + (y === s.y ? ' selected' : '') + '>' + y + '</option>').join('') + '</select></label>' +
      '<div class="tk__btns"><button class="btn btn--fill btn--sm" id="rep-save">保存长图</button></div>' +
      '<p class="note" style="margin-top:14px">这张长图只在本机生成，不会上传。年份下没有你的勾选时，会先用「全部收录场次」举例。</p>' +
      '</aside><div class="repbox"><canvas id="rep-canvas" aria-label="年度报告海报"></canvas></div></div>';
  }

  /* ───────── extra (appendix) ───────── */
  function extraHTML() {
    const triv = ADD.trivia || [], gl = ADD.glossary || [];
    return '<div class="sec__head"><div><div class="sec__jp">TRIVIA</div><h2>冷知识</h2><p class="sec__p">能追回本站记录里的每一条；追不回的，我们就不写。</p></div><button class="btn btn--sm btn--ghost" data-act="shuffle-triv">随便抽一张</button></div>' +
      '<div class="trivgrid" id="triv-grid">' + triv.map(t => '<div class="triv"><div class="triv__y">' + esc(t.y || '') + '</div><h3>' + esc(t.t || '') + '</h3><p>' + esc(t.b || '') + '</p><div class="triv__s">' + esc(t.s || '') + '</div></div>').join('') + '</div>' +
      '<div class="sec__head" style="margin-top:36px"><div><div class="sec__jp">GLOSSARY</div><h2>术语</h2><p class="sec__p">给第一次看演出年表的人。</p></div></div>' +
      '<div class="gloss">' + gl.map(g => '<div class="gitem"><b>' + esc(g.j || '') + '</b><i>' + esc(g.r || '') + '</i><p>' + esc(g.c || '') + '</p></div>').join('') + '</div>' +
      '<div class="sec__head" style="margin-top:36px"><div><div class="sec__jp">LOCAL DATA</div><h2>这台设备上的记录</h2><p class="sec__p">勾选、收藏和设定都只存在本机浏览器。要换设备，从这里带走。</p></div></div>' +
      '<div class="tk__ops"><button class="btn btn--sm" data-act="backup-export">导出备份（JSON）</button><button class="btn btn--sm" data-act="backup-import">导入备份</button><button class="btn btn--sm btn--ghost" data-act="local-clear">清空本机记录</button></div>' +
      '<p class="note" style="margin-top:12px">备份内容只有：已选场次、收藏、小票设置。不含任何个人信息。共 <b id="local-n"></b></p>';
  }

  /* ───────── about ───────── */
  function aboutHTML() {
    return '<div class="aboutx">' +
      '<div class="lead">想把看过的现场、听过的歌和去过的城市，<br>整理成一张能保存的小票。</div>' +
      '<h3>这是什么</h3>' +
      '<p>米津玄師 的非官方粉丝档案：2010 年至今的巡演、场次与曲序，专辑与单曲，官方公开的资讯与画面，和几枚他自己画的小角色。没有后端，也不上传任何记录。</p>' +
      '<h3>怎么用</h3>' +
      '<p>去「小票」勾选看过的公演，挑一张纸、写上名字，存成图片或分享；在「現場」按年翻场次，点开一场看完整曲序；「歌」里能查一首歌被唱过几次；「作品」「記録」「キャラクター」则收着封面、原文和小家伙们。</p>' +
      '<h3>数据与版权</h3>' +
      '<p>场次与曲序整理自 OTO SQUARE（makeitmetal.jp）的セトリ一覧；世界巡演参考官方公告与公演报道；专辑与封面来自 Apple Music 公开页；资讯与配图来自官网 REISSUE RECORDS 与官方 YouTube。校对日期 2026-12-18。能逐场核到的标「已确认」，只有一轮巡演共用曲序的标「推定」，两者不混用；曲库演奏次数统计 159 场口径，逐场只统计收录的 22 场。不放整首歌词，不卖票，也不代表官方口径。</p>' +
      '<h3>他们住在这里</h3>' +
      '<div class="castgrid">' +
        '<button class="cast" data-act="char" data-id="cre-ghost"><span>' + art('ghost', { w: 44 }) + '</span><span><b>卑微君 · とんがりくん</b><small>页头电线后头那只，404 也会出来带你回去</small></span></button>' +
        '<button class="cast" data-act="char" data-id="cre-cat"><span><img src="img/logo/cat-ink.png" alt="" style="width:44px;display:block"></span><span><b>绒绒 · リイシューねこちゃん</b><small>蹲在小票上沿的猫，米津玄師 自己画的</small></span></button>' +
        '<button class="cast" data-act="char" data-id="cre-teeth"><span>' + art('teeth', { w: 40 }) + '</span><span><b>ティースくん</b><small>一颗长着腿的小臼齿</small></span></button>' +
      '</div>' +
      '<h3>其他</h3>' +
      '<p>发现记错、漏记、来源对不上，欢迎在 <a href="https://github.com/shiyi0616/yonezu-live-archive/issues" target="_blank" rel="noopener">GitHub Issue</a> 里说一声，或直接去仓库看数据文件自己改。这是一份业余时间整理的档案，不完美，但会一直修。</p>' +
      '</div>';
  }

  /* ───────── more ───────── */
  P.more = function () {
    const tab = state.tabs.more;
    let body;
    if (tab === 'report') body = '<section class="paper sec" style="padding-top:22px"><div class="wrap">' + reportHTML() + '</div></section>';
    else if (tab === 'extra') body = '<section class="paper sec" style="padding-top:22px"><div class="wrap">' + extraHTML() + '</div></section>';
    else if (tab === 'about') body = '<section class="paper sec" style="padding-top:22px"><div class="wrap">' + aboutHTML() + '</div></section>';
    else body = '<section class="paper sec" style="padding-top:22px"><div class="wrap">' + compareHTML() + '</div></section>';
    return '<header class="pageh"><div class="wrap pageh__in">' +
      '<div class="pageh__jp">ANNEX / その他</div><h1>その他</h1>' +
      '<p class="pageh__p">巡演对比、观演年报、冷知识附录与关于这份档案。</p>' +
      '<div class="pageh__no" aria-hidden="true">柒</div><div class="pageh__art" aria-hidden="true">' + art('moon', { w: 100 }) + '</div>' +
      '</div></header>' +
      '<section class="paper" style="padding-top:8px"><div class="wrap"><div class="tabs" role="tablist">' +
      [['compare', '巡演对比'], ['report', '观演年报'], ['extra', '附录'], ['about', '关于']].map(([k, l]) => '<button role="tab" aria-selected="' + (tab === k) + '" data-act="tab" data-group="more" data-key="' + k + '">' + l + '</button>').join('') +
      '</div></div></section>' + body;
  };

  /* ───────── ticket ───────── */
  function ticketPicked() {
    return Array.from(state.sel).map(id => BY_ID.get(id)).filter(Boolean).sort((a, b) => a.d < b.d ? 1 : -1);
  }
  function tkFilter() {
    const f = state.tk, q = (f.q || '').trim().toLowerCase();
    return SHOWS.filter(s =>
      (f.year === 'all' || yr(s.d) === f.year) &&
      (f.tour === 'all' || s.tour === f.tour) &&
      (f.city === 'all' || s.city === f.city) &&
      (f.venue === 'all' || s.v === f.venue) &&
      (f.country === 'all' || s.country === f.country) &&
      (f.status === 'all' || s.status === f.status) &&
      (!q || [s.d, s.v, s.city, s.country, s.tour].join(' ').toLowerCase().includes(q)));
  }
  function tkRows() {
    const list = tkFilter();
    if (!list.length) return '<div class="empty">没有符合条件的场次。</div>';
    return list.map(s => '<label class="pk' + (state.sel.has(s.id) ? ' on' : '') + '" data-pk="' + s.id + '">' +
      '<input type="checkbox" data-sel="' + s.id + '"' + (state.sel.has(s.id) ? ' checked' : '') + ' aria-label="' + esc(fmt(s.d) + ' ' + s.v) + '">' +
      '<span class="pk__d">' + fmt(s.d) + '（' + esc(s.w || '') + '）<small>' + esc(s.time || '') + '</small></span>' +
      '<span class="pk__t"><b>' + esc(s.v) + '</b><small>' + esc(s.city) + ' · ' + esc(s.tour) + ' · 曲序' + esc(s.status) + '</small></span>' +
      '<button class="pk__star' + (state.fav.has(s.id) ? ' on' : '') + '" data-fav="' + s.id + '" title="收藏" aria-label="收藏" aria-pressed="' + (state.fav.has(s.id)) + '">' + (state.fav.has(s.id) ? '★' : '☆') + '</button>' +
      '<span class="pk__c">' + ((s.s || []).length + (s.e || []).length) + ' 曲</span></label>').join('');
  }
  function tkTabs() {
    const filterId = state.tk.tab || 'all';
    const fav = SHOWS.filter(s => state.fav.has(s.id)), sel = SHOWS.filter(s => state.sel.has(s.id));
    const defs = [['all', '全部', SHOWS.length], ['fav', '收藏', fav.length], ['sel', '已选', sel.length]];
    return defs.map(([k, l, n]) => '<button class="chip' + (filterId === k ? ' on' : '') + '" data-act="tk-tab" data-key="' + k + '" aria-pressed="' + (filterId === k) + '">' + l + ' <span>' + n + '</span></button>').join('');
  }
  function tkParams() {
    const r = state.rc;
    return {
      picks: ticketPicked(), name: r.name || '', message: r.message || '',
      template: r.template || 'receipt', attach: !!r.attach, setMode: r.setMode || 'full',
      place: r.place || '', tour: r.tour || '', dateLabel: r.dateLabel || ''
    };
  }
  function tkDraw() {
    const cv = $('#rc-canvas');
    if (!cv || !window.YZReceipt) return null;
    const res = window.YZReceipt.draw(cv, tkParams());
    if (!res) return null;
    const st = res.stats;
    const set = (id, html) => { const el = $(id); if (el) el.innerHTML = html; };
    set('#rc-stats', [['shows', '场'], ['cities', '城市'], ['venues', '场馆'], ['tours', '巡演'], ['songs', '曲（含返场）']]
      .map(([k, l]) => '<div><b>' + (k === 'songs' ? st.songs + st.encores : st[k]) + '</b><span>' + l + '</span></div>').join(''));
    const top = st.top || [];
    set('#rc-freq', top.length ? '最常听到的是：' + top.map(([n, c]) => esc(n) + '（' + c + ' 次）').join('、') : '勾几场，这里会写下你最常听到的歌。');
    const cnt = $('#rc-n'); if (cnt) cnt.textContent = st.shows + ' 场';
    return res;
  }
  function tkRender() {
    const box = $('#tk-list'); if (box) box.innerHTML = tkRows();
    const tabs = $('#tk-tabs'); if (tabs) tabs.innerHTML = tkTabs();
    const bar = $('#tkbar-t'); if (bar) bar.textContent = '已选 ' + state.sel.size + ' 场';
    const open = $('#tk-open'); if (open) open.textContent = state.sel.size ? '看小票 · ' + state.sel.size + ' 场' : '看小票预览';
    tkDraw();
  }
  function fldVal(id) { const el = $(id); return el ? el.value : ''; }

  P.ticket = function () {
    const f = state.tk, r = state.rc;
    return '<header class="pageh"><div class="wrap pageh__in">' +
      '<div class="pageh__jp">MY RECEIPT / 小票</div><h1>一张属于你的<br>观演小票</h1>' +
      '<p class="pageh__p">勾选你去过的现场，它会自己长成一张纸。只存在这台设备上，不会被上传。</p>' +
      '<div class="pageh__no" aria-hidden="true">壱</div><div class="pageh__art" aria-hidden="true">' + art('cat', { w: 120 }) + '</div>' +
      '</div></header>' +
      '<section class="paper sec" style="padding-top:0"><div class="wrap"><div class="tk">' +
        '<div class="tk__left">' +
          '<div class="chips" id="tk-tabs" role="group" aria-label="场次列表"></div>' +
          '<div class="flt" style="margin-top:14px">' +
            '<label class="fld"><span>年份</span><select data-tk="year">' + opt([['all', '全部年份']].concat(uniq(SHOWS.map(s => yr(s.d))).sort().reverse().map(y => [y, y])), f.year) + '</select></label>' +
            '<label class="fld"><span>巡演</span><select data-tk="tour">' + opt([['all', '全部巡演']].concat(uniq(SHOWS.map(s => s.tour)).map(t => [t, t])), f.tour) + '</select></label>' +
            '<label class="fld"><span>城市</span><select data-tk="city">' + opt([['all', '全部城市']].concat(uniq(SHOWS.map(s => s.city)).map(c => [c, c])), f.city) + '</select></label>' +
            '<label class="fld"><span>场馆</span><select data-tk="venue">' + opt([['all', '全部场馆']].concat(uniq(SHOWS.map(s => s.v)).map(v => [v, v])), f.venue) + '</select></label>' +
            '<label class="fld"><span>国家</span><select data-tk="country">' + opt([['all', '全部国家']].concat(uniq(SHOWS.map(s => s.country)).map(c => [c, c])), f.country) + '</select></label>' +
            '<label class="fld"><span>曲序</span><select data-tk="status">' + opt([['all', '全部'], ['已确认', '已确认'], ['推定', '推定']], f.status) + '</select></label>' +
            '<label class="fld fld--grow"><span>搜索</span><input type="search" data-tk="q" value="' + esc(f.q || '') + '" placeholder="演出名 / 场馆 / 城市 / 年份"></label>' +
          '</div>' +
          '<div class="tk__ops" style="margin-top:12px">' +
            '<button class="btn btn--xs" data-act="tk-add-filtered">加入筛选结果</button>' +
            '<button class="btn btn--xs btn--ghost" data-act="tk-clear">清空选择</button>' +
            '<button class="btn btn--xs btn--ghost" data-act="backup-export">导出备份</button>' +
            '<button class="btn btn--xs btn--ghost" data-act="backup-import">导入备份</button>' +
          '</div>' +
          '<div class="tk__list" id="tk-list">' + tkRows() + '</div>' +
        '</div>' +
        '<div class="tk__right" id="tk-right">' +
          '<div class="rcpanel">' +
            '<div class="rcpanel__h"><span>PREVIEW</span><span id="rc-n">0 场</span></div>' +
            '<div class="rcpanel__cv"><canvas id="rc-canvas" role="img" aria-label="小票预览"></canvas></div>' +
            '<div class="rcstats" id="rc-stats"></div>' +
            '<div class="rcfreq" id="rc-freq"></div>' +
            '<div class="seg" data-seg="template">' +
              '<button type="button" data-seg="template" data-val="receipt" aria-pressed="' + (r.template === 'receipt') + '">热敏纸</button>' +
              '<button type="button" data-seg="template" data-val="stub" aria-pressed="' + (r.template === 'stub') + '">票根</button>' +
              '<button type="button" data-seg="template" data-val="plain" aria-pressed="' + (r.template === 'plain') + '">素纸</button></div>' +
            '<div class="seg" data-seg="setMode">' +
              '<button type="button" data-seg="setMode" data-val="full" aria-pressed="' + (r.setMode === 'full') + '">全曲</button>' +
              '<button type="button" data-seg="setMode" data-val="cut" aria-pressed="' + (r.setMode === 'cut') + '">节选</button></div>' +
            '<label style="display:flex;gap:8px;align-items:center;margin-top:10px;font-size:11.5px;color:var(--ink2)"><input type="checkbox" id="rc-attach"' + (r.attach ? ' checked' : '') + '> 附上歌单</label>' +
            '<div class="tk__fields">' +
              '<label class="fld fld--full"><span>名字</span><input id="rc-name" maxlength="18" value="' + esc(r.name || '') + '" placeholder="YONEZU FAN"></label>' +
              '<label class="fld fld--full"><span>留言</span><input id="rc-msg" maxlength="60" value="' + esc(r.message || '') + '" placeholder="写一句当天想说的话"></label>' +
              '<label class="fld"><span>地名</span><input id="rc-place" maxlength="14" value="' + esc(r.place || '') + '" placeholder="上海"></label>' +
              '<label class="fld"><span>巡演</span><input id="rc-tour" maxlength="22" value="' + esc(r.tour || '') + '" placeholder="2026 TOUR / GHOST"></label>' +
              '<label class="fld fld--full"><span>日期标签</span><input id="rc-date" maxlength="18" value="' + esc(r.dateLabel || '') + '" placeholder="留空则用第一场的日期"></label>' +
            '</div>' +
            '<div class="tk__btns">' +
              '<button class="btn btn--fill btn--sm" id="rc-save">保存图片</button>' +
              '<button class="btn btn--sm" id="rc-share">分享</button>' +
              '<button class="btn btn--sm" id="rc-copy">复制图片</button>' +
              '<button class="btn btn--sm btn--ghost" id="rc-long">长图预览</button>' +
            '</div>' +
            '<p class="tk__note">导出的图片会带上「非官方粉丝作品」的标识，请不要当作官方票务凭证。分享在手机上会调系统分享面板；桌面上会复制图片并打开 X。点图里的作品名能看详情。</p>' +
          '</div>' +
        '</div>' +
      '</div></div></section>' +
      '<div class="tkbar" id="tkbar"><span id="tkbar-t">已选 0 场</span><button type="button" data-act="tk-open" id="tk-open">看小票预览</button></div>' +
      '<div class="longbox" id="longbox" role="dialog" aria-modal="true" aria-label="长图预览"><button class="longbox__x" type="button" data-act="close-long" aria-label="关闭">✕</button><img id="longbox-img" alt="小票长图预览"></div>';
  };

  function canvasBlob(cv) {
    return new Promise(res => cv.toBlob(b => res(b), 'image/png'));
  }
  function downloadBlob(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  function exportSel() {
    return { app: 'yonezu-live-archive', version: 7, exportedAt: new Date().toISOString(), sel: Array.from(state.sel), fav: Array.from(state.fav), rc: state.rc };
  }
  function backupExport() {
    const blob = new Blob([JSON.stringify(exportSel(), null, 2)], { type: 'application/json' });
    downloadBlob(blob, 'yonezu-live-backup-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '.json');
    toast('备份已导出，换设备时用「导入备份」带回去');
  }
  function backupImport() {
    let inp = $('#backup-file');
    if (!inp) {
      inp = document.createElement('input');
      inp.type = 'file'; inp.accept = 'application/json,.json'; inp.id = 'backup-file';
      inp.style.display = 'none';
      inp.addEventListener('change', () => {
        const f = inp.files && inp.files[0];
        if (!f) return;
        const rd = new FileReader();
        rd.onload = () => {
          try {
            const d = JSON.parse(String(rd.result || '{}'));
            let n = 0;
            (Array.isArray(d.sel) ? d.sel : []).forEach(id => { if (BY_ID.has(id)) { state.sel.add(id); n++; } });
            (Array.isArray(d.fav) ? d.fav : []).forEach(id => { if (BY_ID.has(id)) state.fav.add(id); });
            if (d.rc && typeof d.rc === 'object') {
              Object.keys(state.rc).forEach(k => { if (d.rc[k] !== undefined) state.rc[k] = d.rc[k]; });
              persistRc();
            }
            persistSel(); persistFav();
            V7.render && V7.render();
            toast('已导入 ' + n + ' 场勾选');
          } catch (e) { toast('这个文件读不出来，可能不是本站的备份'); }
          inp.value = '';
        };
        rd.readAsText(f, 'utf-8');
      });
      document.body.appendChild(inp);
    }
    inp.click();
  }
  function localClear() {
    state.sel.clear(); state.fav.clear();
    state.rc = { template: 'receipt', attach: true, setMode: 'full', name: '', message: '', place: '', tour: '', dateLabel: '' };
    persistSel(); persistFav(); persistRc();
    V7.render && V7.render();
    toast('本机记录已清空');
  }
  function longPreview() {
    const cv = $('#rc-canvas');
    const img = $('#longbox-img');
    const box = $('#longbox');
    if (!cv || !img || !box) return;
    // 长图：把小票 + 完整曲单 + 页脚拼成一张
    const W = cv.width;
    const ctx0 = cv.getContext('2d');
    const picks = ticketPicked();
    const tmp = document.createElement('canvas');
    tmp.width = W; tmp.height = cv.height;
    tmp.getContext('2d').drawImage(cv, 0, 0);
    const H0 = cv.height / 2;
    let extraH = 0;
    const S = 2;
    const lw = W / S;
    const measure = document.createElement('canvas').getContext('2d');
    measure.font = '400 5.6px "Noto Serif JP","Noto Serif SC","Yu Mincho",serif';
    const lines = [];
    if (picks.length) {
      lines.push({ t: '—  全曲リスト  /  SETLIST  —', c: '#8a8073', sz: 5.2, al: 'center', gap: 9 });
      picks.forEach(s => {
        lines.push({ t: fmt(s.d) + '  ' + s.v, c: '#15120e', sz: 5.6, al: 'left', gap: 6 });
        const arr = (s.s || []).concat(s.e || []);
        arr.forEach((n, i) => lines.push({ t: String(i + 1).padStart(2, '0') + '  ' + n, c: 'rgba(21,18,14,.72)', sz: 5.2, al: 'left', gap: 5.2 }));
        lines.push({ t: '', c: '#000', sz: 3, al: 'left', gap: 3 });
      });
    }
    lines.push({ t: 'UNOFFICIAL FAN RECEIPT ／ 非官方粉丝作品 ・ 数据只存本机', c: '#8a8073', sz: 4.2, al: 'center', gap: 8 });
    const total = lines.reduce((a, l) => a + l.gap + 2.6, 0) + 16;
    const out = document.createElement('canvas');
    out.width = W; out.height = Math.ceil((H0 + total) * S);
    const c = out.getContext('2d');
    c.fillStyle = '#fbf7ee'; c.fillRect(0, 0, out.width, out.height);
    c.drawImage(tmp, 0, 0);
    c.scale(S, S);
    let y = H0 + 14;
    lines.forEach(l => {
      if (l.t) {
        c.fillStyle = l.c; c.textAlign = l.al || 'left'; c.textBaseline = 'alphabetic';
        c.font = '400 ' + l.sz + 'px "Noto Serif JP","Noto Serif SC","Yu Mincho",serif';
        c.fillText(l.t, l.al === 'center' ? lw / 2 : 15, y);
      }
      y += l.gap;
    });
    img.src = out.toDataURL('image/png');
    box.classList.add('on');
    img.alt = '小票长图预览';
  }

  A.ticket = function () {
    const page = $('#v-ticket');
    if (page) page.classList.add('tkpage-on');
    tkRender();
  };

  /* expose */
  Object.assign(V7, { ticketPicked, tkFilter, tkRows, tkTabs, tkDraw, tkRender, drawReport, reportSet, compareHTML, tourSets, tourKey, newsListHTML, backupExport, backupImport, localClear, longPreview, canvasBlob, downloadBlob, exportSel, fldVal, CAT_NAME });
  Object.assign(V7.pages2, {});
  V7.P = V7.P || {};
  V7.P.repaint = function () {
    const r = state.route;
    if (r === 'ticket') tkRender();
    if (r === 'more' && state.tabs.more === 'report') {
      const cv = $('#rep-canvas');
      if (cv) { const s = reportSet(); drawReport(cv, s.y, s.picks, s.fallback); }
    }
  };
})();
