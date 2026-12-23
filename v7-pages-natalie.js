/* v7/v8 Natalie archive — natalie.mu 米津玄師相关报道与全部官方图片专栏 */
(function () {
  'use strict';
  const V7 = window.V7;
  const { esc, fmt, state, openModal } = V7;
  const P = V7.page = V7.page || {};
  const NAT = window.YZ_NATALIE || { updated: '', articleCount: 0, imageCount: 0, articles: [] };
  const ARTICLES = Array.isArray(NAT.articles) ? NAT.articles : [];
  const CATS = { music: '音楽', comic: 'コミック', eiga: '映画', stage: 'ステージ', owarai: 'お笑い' };
  const catLabel = c => CATS[c] || c || 'ナタリー';
  const LIMIT_STEP = 8;
  const imgFail = V7.imgFail || '';

  function ensure() {
    if (!state.natalie) state.natalie = { order: 'desc', year: 'all', limit: 8 };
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
  function thumb(u, w) { return String(u || '') + (String(u || '').indexOf('?') >= 0 ? '&' : '?') + 'imwidth=' + w; }

  /* 图片只用外层缩略地址拼 Natalie 的 CDN 尺寸参数；打开大图时再取 imwidth=1000。 */
  function imgTag(im, alt) {
    const u = esc(im.u || '');
    const a = esc(alt || im.c || 'ナタリー 米津玄師 官方图片');
    const src = esc(thumb(im.u, 400));
    const src180 = esc(thumb(im.u, 180));
    return '<img src="' + src + '" srcset="' + src180 + ' 180w, ' + src + ' 400w" sizes="(max-width: 760px) 120px, 136px" alt="' + a + '" loading="lazy" decoding="async"' + imgFail + '>';
  }

  function cardHTML(a) {
    const imgs = a.images || [];
    const grid = imgs.map((im, i) =>
      '<button class="nart__im" type="button" data-act="nat-open" data-aid="' + esc(a.id) + '" data-idx="' + i + '" aria-label="' + esc((im.c || a.title || '') + '（第 ' + (i + 1) + ' / ' + imgs.length + ' 张）') + '">' +
        imgTag(im, im.c || a.title) + '<span class="nart__no" aria-hidden="true">' + (i + 1) + '</span></button>').join('');
    return '<article class="nart" id="nat-' + esc(a.id) + '">' +
      '<header class="nart__hd">' +
        '<time class="nart__date" datetime="' + esc(a.date) + '">' + esc(fmt(a.date)) + '</time>' +
        '<span class="nart__cat">' + esc(catLabel(a.cat)) + '</span>' +
        '<span class="nart__count">全 ' + imgs.length + ' 枚</span>' +
      '</header>' +
      '<h3 class="nart__t"><a href="' + esc(a.url) + '" target="_blank" rel="noopener noreferrer">' + esc(a.title || '') + '</a></h3>' +
      (a.desc ? '<p class="nart__d">' + esc(a.desc) + '</p>' : '') +
      (imgs.length ? '<div class="nart__gal" role="group" aria-label="' + esc((a.title || '') + ' 的官方图片，共 ' + imgs.length + ' 张') + '">' + grid + '</div>' : '') +
      '<footer class="nart__ft"><a href="' + esc(a.url) + '" target="_blank" rel="noopener noreferrer">ナタリーで読む ↗</a>' +
        (imgs.length && imgs[0].g ? '<a href="' + esc(imgs[0].g) + '" target="_blank" rel="noopener noreferrer">图库原页 ↗</a>' : '') +
      '</footer>' +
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
        '<div class="natbar__stat" aria-live="polite">显示 <b>' + shown.length + '</b> / ' + list.length + ' 篇 · 共 <b>' + NAT.imageCount + '</b> 枚官方图片</div>' +
      '</div>';
    const body = shown.length ? '<div class="natlist">' + shown.map(cardHTML).join('') + '</div>' : '<div class="empty">这个条件下还没有报道。</div>';
    const rest = list.length - shown.length;
    const more = list.length
      ? '<div class="natmore">' +
          (rest > 0 ? '<button class="btn btn--sm btn--shu" type="button" data-act="nat-more">加载更多（还有 ' + rest + ' 篇）</button>' +
            '<button class="btn btn--sm btn--ghost" type="button" data-act="nat-all">展开筛选下全部（' + list.length + ' 篇）</button>' : '<span class="natmore__end">已显示筛选下全部 ' + list.length + ' 篇报道</span>') +
          '<a class="btn btn--sm btn--ghost" href="#/natalie">专栏主页 →</a>' +
        '</div>'
      : '';
    return '<div class="natsec__head">' +
        '<div><div class="sec__jp">NATALIE ARCHIVE · ナタリー公式報道</div>' +
        '<h2>ナタリーが撮った、米津玄師。</h2>' +
        '<p class="natsec__p">音乐新闻网站「ナタリー」（natalie.mu）自 ' + esc(first) + ' 年至 ' + esc(last) + ' 年公开的全部米津玄師相关报道与官方图库，按报道时间收在这里。' +
        '共 <b>' + all.length + '</b> 篇报道、<b>' + NAT.imageCount + '</b> 张官方图片；每篇的图片按图库顺序排列，点开可看大图、说明并跳转原文。</p></div>' +
        '<div class="natsec__stat"><b>' + all.length + '</b><span>篇报道</span><b>' + NAT.imageCount + '</b><span>枚官方图片</span></div>' +
      '</div>' + toolbar + body + more +
      '<p class="natsource">报道与图片：<a href="https://natalie.mu/" target="_blank" rel="noopener noreferrer">株式会社ナターシャ「ナタリー」</a>。图片经 ogre.natalie.mu CDN 加载，版权归原作者与ナターシャ所有；本站仅作非官方粉丝归档并保留原文链接。归档更新至 ' + esc(fmt(NAT.updated || '')) + '。</p>';
  }

  function natHome() {
    if (!ARTICLES.length) return '';
    return '<section class="nonpaper natsec natsec--home" id="natalie" aria-label="ナタリー官方报道与图片专栏"><div class="wrap">' + boxInner() + '</div></section>';
  }

  function openNatImage(aid, idx) {
    const a = ARTICLES.find(x => String(x.id) === String(aid));
    if (!a || !a.images || !a.images.length) return;
    const i = Math.max(0, Math.min(a.images.length - 1, Number(idx) || 0));
    const im = a.images[i];
    const prev = i > 0 ? i - 1 : i, next = i < a.images.length - 1 ? i + 1 : i;
    const html =
      '<div class="natlb">' +
        '<div class="natlb__img"><img src="' + esc(thumb(im.u, 1000)) + '" alt="' + esc(im.c || a.title) + '" loading="eager" decoding="async"' + imgFail + '></div>' +
        '<div class="natlb__info">' +
          '<div class="ov__k">NATALIE · ' + esc(fmt(a.date)) + ' · ' + esc(catLabel(a.cat)) + ' · ' + (i + 1) + ' / ' + a.images.length + '</div>' +
          '<h2 class="natlb__t">' + esc(a.title || '') + '</h2>' +
          '<p class="natlb__cap">' + esc(im.c || a.desc || '') + '</p>' +
          '<div class="natlb__acts">' +
            '<button class="btn btn--sm btn--ghost" type="button" data-act="nat-nav" data-aid="' + esc(a.id) + '" data-idx="' + prev + '"' + (i <= 0 ? ' disabled' : '') + '>← 上一张</button>' +
            '<button class="btn btn--sm btn--ghost" type="button" data-act="nat-nav" data-aid="' + esc(a.id) + '" data-idx="' + next + '"' + (i >= a.images.length - 1 ? ' disabled' : '') + '>下一张 →</button>' +
          '</div>' +
          '<div class="natlb__links">' +
            (im.g ? '<a href="' + esc(im.g) + '" target="_blank" rel="noopener noreferrer">图库原页 ↗</a>' : '') +
            '<a href="' + esc(a.url) + '" target="_blank" rel="noopener noreferrer">阅读ナタリー原文 ↗</a>' +
          '</div>' +
        '</div>' +
      '</div>';
    openModal(html, 'ナタリー 官图');
  }

  P.natalie = function () {
    return '<header class="pageh"><div class="wrap pageh__in">' +
      '<div class="pageh__jp">NATALIE / 官方报道图库</div><h1>ナタリー官图专栏</h1>' +
      '<p class="pageh__p">ナタリー（natalie.mu）发布过的全部米津玄師相关报道与官方图片。按报道时间排序，每篇包含其图库里的全部图片、图注与原文链接。</p>' +
      '<div class="pageh__no" aria-hidden="true">報</div><div class="pageh__art" aria-hidden="true">' + V7.art('moon', { w: 100 }) + '</div>' +
      '</div></header>' +
      '<section class="nonpaper natsec" id="natalie"><div class="wrap">' + boxInner() + '</div></section>';
  };

  Object.assign(V7, { natalieHome: natHome, openNatImage });
})();
