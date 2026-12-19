/* v7 more page — 巡演对比 / 观演年报 / 附录 / 关于 */
(function () {
  'use strict';
  const V7 = window.V7;
  const { $, $$, esc, fmt, yr, uniq, art, toast, state, SHOWS, BY_ID, ALBUMS, SONGS, SONG_SHOWS, NEWS, XPOSTS, XACC, XDATA, MVS, CRE, LINKS, ADD, ALL_TOURS, TOUR_BY_NAME, GHOST_SHOWS, WORLD_SHOWS, stats, store, persistSel, persistRc, persistFav, opt, coverSrc, imgFail, openShow, openAlbum, openSong, openChar , optAll, num, setlistHTML, mvFor, openCity, togglePick, catName, xAva, xMiniCard, newsCard, xHomeStrip, newsHome, newsImg , CAT_NAME, newsRow, newsListHTML, xPostCard, xListHTML, mediaHTML, visualHTML, linksHTML, ticketPicked, tkFilter, tkRows, tkTabs, tkDraw, tkRender, backupExport, backupImport, localClear, longPreview, canvasBlob, downloadBlob, exportSel, fldVal, archiveHTML, songTable, liveFiltered, regionSVG, mapSVG, venuesHTML, JP_CITIES, EA_CITIES } = V7;
  const P = V7.page = V7.page || {};
  const A = V7.after = V7.after || {};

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


  Object.assign(V7, { tourKey, tourSets, compareHTML, reportSet, drawReport, reportHTML, extraHTML, aboutHTML });
})();
