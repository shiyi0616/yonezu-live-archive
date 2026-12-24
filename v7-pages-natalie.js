/* v7/v8 Natalie report index — natalie.mu 米津玄師相关报道索引（仅标题/摘要/原文链接，不转载图片） */
(function () {
  'use strict';
  const V7 = window.V7;
  const { esc, fmt, state } = V7;
  const P = V7.page = V7.page || {};
  const NAT = window.YZ_NATALIE || { updated: '', articleCount: 0, articles: [] };
  const ARTICLES = Array.isArray(NAT.articles) ? NAT.articles : [];
  const CATS = { music: '音楽', comic: 'コミック', eiga: '映画', stage: 'ステージ', owarai: 'お笑い' };
  const catLabel = c => CATS[c] || c || 'ナタリー';
  const LIMIT_STEP = 8;

  function ensure() {
    if (!state.natalie) state.natalie = { order: 'desc', year: 'all', limit: LIMIT_STEP };
    return state.natalie;
  }
  function years() {
    const c = {};
    ARTICLES.forEach(a => { const y = String(a.date || '').slice(0, 4); if (y) c[y] = (c[y] || 0) + 1; });
    return Object.keys(c).sort().reverse().map(y => [y, c[y]]);
  }
  function filtered() {
    const st = ensure();
    let list = ARTICLES.filter(a => st.year === 'all' || String(a.date || '').slice(0, 4) === st.year);
    list = list.slice().sort((a, b) => {
      const d = String(a.date || '') < String(b.date || '') ? -1 : String(a.date || '') > String(b.date || '') ? 1 : (String(a.id) < String(b.id) ? -1 : 1);
      return st.order === 'asc' ? d : -d;
    });
    return list;
  }

  function cardHTML(a) {
    return '<article class="nart nart--index" id="nat-' + esc(a.id) + '">' +
      '<header class="nart__hd">' +
        '<time class="nart__date" datetime="' + esc(a.date) + '">' + esc(fmt(a.date)) + '</time>' +
        '<span class="nart__cat">' + esc(catLabel(a.cat)) + '</span>' +
      '</header>' +
      '<h3 class="nart__t"><a href="' + esc(a.url) + '" target="_blank" rel="noopener noreferrer">' + esc(a.title || '') + '</a></h3>' +
      (a.desc ? '<p class="nart__d">' + esc(a.desc) + '</p>' : '') +
      '<footer class="nart__ft"><a href="' + esc(a.url) + '" target="_blank" rel="noopener noreferrer">ナタリーで読む ↗</a><button class="btn btn--xs btn--ghost" type="button" data-pfav="natalie" data-pid="' + esc(a.id) + '" aria-pressed="' + (V7.state.personalFav.has('natalie:' + a.id) ? 'true' : 'false') + '">' + (V7.state.personalFav.has('natalie:' + a.id) ? '★ 已收藏' : '☆ 收藏报道') + '</button></footer>' +
    '</article>';
  }

  function boxInner() {
    const st = ensure();
    const all = ARTICLES;
    const list = filtered();
    const shown = list.slice(0, st.limit);
    const yCounts = years();
    const first = all.length ? String(all[0].date || '').slice(0, 4) : '';
    const last = all.length ? String(all[all.length - 1].date || '').slice(0, 4) : '';
    const chips = '<button class="natchip" type="button" data-act="nat-year" data-key="all" aria-pressed="' + (st.year === 'all') + '">全部 <span>' + all.length + '</span></button>' +
      yCounts.map(([y, n]) => '<button class="natchip" type="button" data-act="nat-year" data-key="' + esc(y) + '" aria-pressed="' + (st.year === y) + '">' + esc(y) + ' <span>' + n + '</span></button>').join('');
    const toolbar =
      '<div class="natbar">' +
        '<div class="natbar__grp"><span class="natbar__l">年份</span><div class="natchips" role="group" aria-label="按年份筛选报道">' + chips + '</div></div>' +
        '<div class="natbar__grp"><span class="natbar__l">顺序</span><div class="natchips">' +
          '<button class="natchip" type="button" data-act="nat-order" data-key="desc" aria-pressed="' + (st.order === 'desc') + '">新 → 旧</button>' +
          '<button class="natchip" type="button" data-act="nat-order" data-key="asc" aria-pressed="' + (st.order === 'asc') + '">旧 → 新</button>' +
        '</div></div>' +
        '<div class="natbar__stat" aria-live="polite">显示 <b>' + shown.length + '</b> / ' + list.length + ' 篇报道</div>' +
      '</div>';
    const body = shown.length ? '<div class="natlist">' + shown.map(cardHTML).join('') + '</div>' : '<div class="empty">这个条件下还没有报道。</div>';
    const rest = list.length - shown.length;
    const more = list.length
      ? '<div class="natmore">' +
          (rest > 0 ? '<button class="btn btn--sm btn--shu" type="button" data-act="nat-more">加载更多（还有 ' + rest + ' 篇）</button>' +
            '<button class="btn btn--sm btn--ghost" type="button" data-act="nat-all">展开筛选下全部（' + list.length + ' 篇）</button>' : '<span class="natmore__end">已显示筛选下全部 ' + list.length + ' 篇报道</span>') +
          '<a class="btn btn--sm btn--ghost" href="#/natalie">报道索引主页 →</a>' +
        '</div>'
      : '';
    return '<div class="natsec__head">' +
        '<div><div class="sec__jp">NATALIE ARCHIVE · ナタリー報道索引</div>' +
        '<h2>ナタリーが報じた、米津玄師。</h2>' +
        '<p class="natsec__p">音乐新闻网站「ナタリー」（natalie.mu）自 ' + esc(first) + ' 年至 ' + esc(last) + ' 年的米津玄師相关报道索引，按报道时间排列。' +
        '共收录 <b>' + all.length + '</b> 篇报道的标题、日期、摘要与原文链接；<b>不转载图片</b>，点击可前往ナタリー阅读原文。</p></div>' +
        '<div class="natsec__stat"><b>' + all.length + '</b><span>篇报道索引</span></div>' +
      '</div>' + toolbar + body + more +
      '<p class="natsource">报道标题与摘要：<a href="https://natalie.mu/" target="_blank" rel="noopener noreferrer">株式会社ナターシャ「ナタリー」</a>。版权归ナタリー及原作者所有；本站仅整理报道索引并保留原文链接，不转载原文图片。索引更新至 ' + esc(fmt(NAT.updated || '')) + '。</p>';
  }

  function natHome() {
    if (!ARTICLES.length) return '';
    return '<section class="nonpaper natsec natsec--home" id="natalie" aria-label="ナタリー报道索引"><div class="wrap">' + boxInner() + '</div></section>';
  }

  P.natalie = function () {
    return '<header class="pageh"><div class="wrap pageh__in">' +
      '<div class="pageh__jp">NATALIE / 報道索引</div><h1>ナタリー报道索引</h1>' +
      '<p class="pageh__p">ナタリー（natalie.mu）发布过的米津玄師相关报道索引。按报道时间排序，提供标题、日期、摘要与原文链接，不转载图片。</p>' +
      '<div class="pageh__no" aria-hidden="true">報</div><div class="pageh__art" aria-hidden="true">' + V7.art('moon', { w: 100 }) + '</div>' +
      '</div></header>' +
      '<section class="nonpaper natsec" id="natalie"><div class="wrap">' + boxInner() + '</div></section>';
  };

  Object.assign(V7, { natalieHome: natHome });
})();
