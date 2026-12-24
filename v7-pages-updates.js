/* v7 updates page — 更新日志 */
(function () {
  'use strict';
  const V7 = window.V7;
  const { esc, fmt, art, UPDATES } = V7;
  const P = V7.page = V7.page || {};

  function updatesHTML() {
    if (!UPDATES.length) return '<div class="empty">还没有更新记录。</div>';
    return '<div class="updlog">' + UPDATES.map(u =>
      '<article class="updlog__item">' +
        '<div class="updlog__d">' + esc(fmt(u.date)) + '</div>' +
        '<div class="updlog__b"><h2>' + esc(u.title || '') + '</h2>' +
        '<ul>' + (u.items || []).map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></div>' +
      '</article>').join('') + '</div>';
  }

  P.updates = function () {
    return '<header class="pageh"><div class="wrap pageh__in">' +
      '<div class="pageh__jp">UPDATES / 更新日志</div><h1>更新日志</h1>' +
      '<p class="pageh__p">这里记录网站功能、资料和页面的调整。涉及数据的变更会尽量注明范围，方便回看每次更新做了什么。</p>' +
      '<div class="pageh__no" aria-hidden="true">改</div><div class="pageh__art" aria-hidden="true">' + art('moon', { w: 100 }) + '</div>' +
      '</div></header>' +
      '<section class="paper sec"><div class="wrap">' + updatesHTML() +
      '<p class="note" style="margin-top:22px">更早的记录见仓库里的 CHANGELOG.md；完整的数据来源与校对日期写在关于页。</p>' +
      '<div class="sp-links" style="margin-top:18px"><a class="btn btn--sm btn--ghost" href="#/more/about">关于这份档案</a><a class="btn btn--sm btn--ghost" href="#/more/extra">附录</a></div>' +
      '</div></section>';
  };

  Object.assign(V7, { updatesHTML });
})();
