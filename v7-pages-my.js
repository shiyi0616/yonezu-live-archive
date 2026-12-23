/* v7-pages-my.js — 个人现场记录（读取 localStorage 的已选与收藏，不上传） */
(function () {
  'use strict';
  const V7 = window.V7;
  if (!V7) return;
  const P = V7.page = V7.page || {};
  const { esc, fmt, art, state, BY_ID, ALL_TOURS } = V7;
  const resolveId = V7.resolveId || (id => id);
  const tourKey = V7.tourKey || (t => t.id === 'ghost' || t.id === 'world' ? t.id : 't:' + t.name);
  const sortDesc = (a, b) => String(b.d || '').localeCompare(String(a.d || ''));

  function showRow(s, mode) {
    const t = ALL_TOURS.find(x => x.name === s.tour) || null;
    const tk = t ? tourKey(t) : '';
    const tour = t
      ? '<a class="myrow__tour" href="#/tour/' + encodeURIComponent(tk) + '">' + esc(t.name) + '</a>'
      : esc(s.tour || '');
    const remove = mode === 'sel'
      ? '<button class="btn btn--xs btn--ghost myrow__rm" type="button" data-act="my-remove" data-id="' + esc(s.id) + '" aria-label="从我的记录中移除 ' + esc(fmt(s.d) + ' ' + s.v) + '">移除</button>'
      : '<button class="btn btn--xs btn--ghost" type="button" data-fav="' + esc(s.id) + '" aria-pressed="true">取消收藏</button>';
    return '<div class="myrow">' +
      '<span class="myrow__date">' + esc(fmt(s.d)) + '</span>' +
      '<button class="myrow__main" type="button" data-act="show" data-id="' + esc(s.id) + '"><b>' + esc(s.v) + '</b><small>' + esc(s.city || '') + ' · ' + tour + '</small></button>' +
      '<span class="myrow__count">' + ((s.s || []).length + (s.e || []).length) + ' 曲</span>' + remove + '</div>';
  }

  P.my = function () {
    const selIds = Array.from(state.sel).map(resolveId).filter(id => BY_ID.has(id));
    const favIds = Array.from(state.fav).map(resolveId).filter(id => BY_ID.has(id));
    const picks = selIds.map(id => BY_ID.get(id)).filter(Boolean).sort(sortDesc);
    const favs = favIds.map(id => BY_ID.get(id)).filter(Boolean).sort(sortDesc);
    const cities = Array.from(new Set(picks.map(s => s.city).filter(Boolean)));
    const tours = Array.from(new Set(picks.map(s => s.tour).filter(Boolean)));
    const tourCount = {};
    picks.forEach(s => { if (s.tour) tourCount[s.tour] = (tourCount[s.tour] || 0) + 1; });
    const cityCount = {};
    picks.forEach(s => { if (s.city) cityCount[s.city] = (cityCount[s.city] || 0) + 1; });

    return '<header class="pageh"><div class="wrap pageh__in">' +
      '<div class="pageh__jp">MY RECORD / 我的记录</div><h1>我的现场记录</h1>' +
      '<p class="pageh__p">从「一张小票」勾选过的现场和收藏的场次，全部只保存在这台设备上，不会上传。</p>' +
      '<div class="pageh__no" aria-hidden="true">我</div><div class="pageh__art" aria-hidden="true">' + art('moon', { w: 100 }) + '</div>' +
      '</div></header>' +
      '<section class="paper sec"><div class="wrap">' +
      '<div class="myactions"><a class="btn btn--shu" href="#/ticket">打开小票工房 →</a><a class="btn btn--ghost" href="#/live">现场年鑑</a><a class="btn btn--ghost" href="#/more/report">观演年报</a></div>' +
      '<div class="stats"><div class="stat"><b>' + picks.length + '</b><span>已选场次</span><em>将在小票工房生成小票</em></div>' +
      '<div class="stat"><b>' + favs.length + '</b><span>收藏场次</span><em>星标收藏的现场</em></div>' +
      '<div class="stat"><b>' + cities.length + '</b><span>城市</span><em>已选场次涉及</em></div>' +
      '<div class="stat"><b>' + tours.length + '</b><span>巡演 / 活动</span><em>已选场次涉及</em></div></div>' +
      '<p class="stats-note">这里的数字只读取「我的现场记录」；全站统计请看首页。数据仅存于浏览器 localStorage（yz7.sel / yz7.fav），清除浏览器数据会同时清空这里。</p>' +

      '<div class="sec__head"><div><div class="sec__jp">SELECTED · 已选</div><h2>我去过的现场</h2><p class="sec__p">点场次看完整曲序，或直接在右侧移除。</p></div><a class="sec__more" href="#/ticket">去小票工房 →</a></div>' +
      (picks.length ? '<div class="mylist">' + picks.map(s => showRow(s, 'sel')).join('') + '</div>' : '<div class="empty"><b>还没有勾选过现场。</b><p>去「一张小票」按年份、城市或关键词找出你去过的场次，勾起来后会出现在这里。</p><a class="btn btn--shu" href="#/ticket">去小票工房勾选 →</a></div>') +

      (tours.length ? '<div class="sec__head" style="margin-top:44px"><div><div class="sec__jp">BY TOUR · 巡演分布</div><h2>按巡演数一数</h2></div></div>' +
        '<div class="mychips">' + tours.sort((a, b) => tourCount[b] - tourCount[a]).map(name => {
          const t = ALL_TOURS.find(x => x.name === name);
          const tk = t ? tourKey(t) : '';
          return '<a class="mychip" href="#/tour/' + encodeURIComponent(tk) + '"><b>' + esc(name) + '</b><span>' + tourCount[name] + ' 场</span></a>';
        }).join('') + '</div>' : '') +

      (cities.length ? '<div class="sec__head" style="margin-top:36px"><div><div class="sec__jp">BY CITY · 城市分布</div><h2>去过哪些城市</h2></div></div>' +
        '<div class="mychips">' + cities.sort((a, b) => cityCount[b] - cityCount[a]).map(c => '<span class="mychip"><b>' + esc(c) + '</b><span>' + cityCount[c] + ' 场</span></span>').join('') + '</div>' : '') +

      '<div class="sec__head" style="margin-top:44px"><div><div class="sec__jp">FAVORITES · 收藏</div><h2>收藏的现场</h2><p class="sec__p">在曲库、现场年鑑里点星标收藏的场次。</p></div></div>' +
      (favs.length ? '<div class="mylist">' + favs.map(s => showRow(s, 'fav')).join('') + '</div>' : '<div class="empty"><b>还没有收藏的场次。</b><p>打开任意一场演出的详情页，点「☆ 收藏这场」就能收藏。</p><a class="btn btn--ghost" href="#/live">去现场年鑑 →</a></div>') +

      '<p class="stats-note">本页不写入任何数据——移除已选或取消收藏会立即保存到当前浏览器。</p>' +
      '</div></section>';
  };
})();
