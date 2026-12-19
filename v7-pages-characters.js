/* v7 characters page — 角色 */
(function () {
  'use strict';
  const V7 = window.V7;
  const { $, $$, esc, fmt, yr, uniq, art, toast, state, SHOWS, BY_ID, ALBUMS, SONGS, SONG_SHOWS, NEWS, XPOSTS, XACC, XDATA, MVS, CRE, LINKS, ADD, ALL_TOURS, TOUR_BY_NAME, GHOST_SHOWS, WORLD_SHOWS, stats, store, persistSel, persistRc, persistFav, opt, coverSrc, imgFail, openShow, openAlbum, openSong, openChar , optAll, num, setlistHTML, mvFor, openCity, togglePick, catName, xAva, xMiniCard, newsCard, xHomeStrip, newsHome, newsImg , CAT_NAME, newsRow, newsListHTML, xPostCard, xListHTML, mediaHTML, visualHTML, linksHTML, compareHTML, tourKey, tourSets, reportSet, drawReport, reportHTML, extraHTML, aboutHTML, ticketPicked, tkFilter, tkRows, tkTabs, tkDraw, tkRender, backupExport, backupImport, localClear, longPreview, canvasBlob, downloadBlob, exportSel, fldVal, archiveHTML, songTable, liveFiltered, regionSVG, mapSVG, venuesHTML, JP_CITIES, EA_CITIES } = V7;
  const P = V7.page = V7.page || {};
  const A = V7.after = V7.after || {};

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


  Object.assign(V7, { CHAR_USES, BIG_CHARS });
})();
