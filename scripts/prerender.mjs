#!/usr/bin/env node
/* 静态预渲染：把「现场 / 曲库 / 资讯（含 X）」详情和对应列表页写成真实 URL 的静态 HTML，
 * 每页带独立的 title / description / canonical / OG 标签，并重写 sitemap.xml。
 * 用法：
 *   node scripts/prerender.mjs           生成/更新 live/ songs/ news/ x/ record/ 与 sitemap.xml
 *   node scripts/prerender.mjs --check   只在内存里比对，不一致就以非零退出码结束（给 CI 用）
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://shiyi0616.github.io/yonezu-live-archive/';
const CHECK = process.argv.includes('--check');
const DATA_FILES = ['data.js', 'data-news.js', 'data-news-body.js', 'data-x.js', 'data-add.js', 'data-venues.js', 'data-land.js', 'data-updates.js', 'data-disco.js'];
const CAT = { release: '发行', tour: '巡演', media: '媒体', interview: '采访', goods: '周边' };
const GHOST_NAME = '米津玄師 2026 TOUR / GHOST';
const WORLD_NAME = 'KENSHI YONEZU 2025 WORLD TOUR / JUNK';

function loadData() {
  const sandbox = { window: {} };
  sandbox.window = sandbox;
  const ctx = vm.createContext(sandbox);
  for (const f of DATA_FILES) {
    const fp = path.join(ROOT, f);
    if (!fs.existsSync(fp)) throw new Error(`缺少数据文件 ${f}`);
    vm.runInContext(fs.readFileSync(fp, 'utf8'), ctx, { filename: f });
  }
  return sandbox;
}

const esc = s => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const fmt = d => String(d || '').replace(/-/g, '.');
const encPath = p => encodeURI(p);
const abs = p => BASE + p.replace(/^\//, '');
const fileUrl = p => encPath(abs(p));

function safeSlug(s) {
  return String(s || '').trim()
    .replace(/[\\/:*?"<>|#%&]/g, '')
    .replace(/\s+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') || 'item';
}

function page({ title, desc, url, image, type = 'website', prefix, body, siteName = 'ライブ・レシート' }) {
  const img = image ? (image.startsWith('http') ? image : fileUrl(image)) : fileUrl('og.png');
  const canonical = fileUrl(url);
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(canonical)}">
<meta property="og:type" content="${esc(type)}">
<meta property="og:site_name" content="${esc(siteName)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(img)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${prefix}favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${prefix}v7.css">
<link rel="stylesheet" href="${prefix}v8.css">
</head>
<body class="sp-body">
<header class="hdr"><div class="hdr__in wrap">
  <a class="brand" href="${prefix}index.html" aria-label="返回首页"><span class="brand__mk">米</span><span><span class="brand__name" style="display:block">米津玄師</span><span class="brand__en" style="display:block">LIVE RECEIPT · UNOFFICIAL</span></span></a>
  <nav class="nav" aria-label="主导航">
    <a href="${prefix}live/index.html">現場<i class="sp-note">现场 · 看</i></a>
    <a href="${prefix}record/index.html">記録<i class="sp-note">记录 · 看</i></a>
    <a href="${prefix}songs/index.html">歌<i class="sp-note">曲库 · 听</i></a>
    <a href="${prefix}index.html#/works">作品<i class="sp-note">作品 · 听</i></a>
    <a href="${prefix}index.html#/ticket">小票<i class="sp-note">小票工房 · 玩</i></a>
    <a href="${prefix}updates/index.html">更新<i class="sp-note">更新日志 · 关于</i></a>
  </nav>
</div></header>
<main class="wrap sp-main">
${body}
</main>
<footer class="sp-foot wrap">
  <p>米津玄師 ライブ・レシート — 非官方粉丝档案，与本人、事务所、唱片公司无关。</p>
  <p>数据来自 OTO SQUARE / Apple Music / REISSUE RECORDS，并标注来源与日期。</p>
</footer>
</body>
</html>
`;
}

function crumb(prefix, items) {
  return '<nav class="sp-crumb" aria-label="面包屑">' + items.map((it, i) =>
    it.href ? `<a href="${it.href}">${esc(it.label)}</a>` + (i < items.length - 1 ? ' <span>/</span> ' : '') : `<span>${esc(it.label)}</span>`
  ).join('') + '</nav>';
}

function setlistHtml(shows) {
  const main = shows.s || [], enc = shows.e || [];
  const li = (arr, start = 1) => arr.map((n, i) => `<li><span>${String(start + i).padStart(2, '0')}</span><b>${esc(n)}</b></li>`).join('');
  return `<ol class="sp-setlist">${li(main)}</ol>` + (enc.length ? `<h3 class="sp-encore-t">アンコール / 返场</h3><ol class="sp-setlist" start="${main.length + 1}">${li(enc, main.length + 1)}</ol>` : '');
}

function build() {
  const w = loadData();
  const YZ = w.YZ || {};
  const NEWS = (w.YZ_NEWS || []).slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const BODY = w.YZ_NEWS_BODY || {};
  const X = ((w.YZ_X || {}).posts || []).slice().sort((a, b) => ((a.date + (a.time || '')) < (b.date + (b.time || '')) ? 1 : -1));
  const albums = YZ.albums || [];

  const ghost = (YZ.ghost || []).map((s, i) => ({ ...s, kind: 'ghost', id: 'g' + i }));
  const world = (YZ.world || []).map((s, i) => ({ ...s, kind: 'world', id: 'w' + i, city: s.city }));
  const shows = ghost.concat(world).sort((a, b) => (a.d < b.d ? 1 : -1));
  const showDates = new Map();
  for (const s of shows) {
    if (!showDates.has(s.d)) showDates.set(s.d, s);
  }
  const showUrl = s => `live/${s.d}/`;

  const songMap = new Map();
  for (const a of albums) {
    for (const t of a.songs || []) {
      const cur = songMap.get(t.n) || { name: t.n, albums: [], plays: 0, last: '' };
      cur.albums.push({ album: a.name, c: t.c, last: t.last || '' });
      cur.plays = Math.max(cur.plays, Number(t.c) || 0);
      if (t.last && t.last > cur.last) cur.last = t.last;
      songMap.set(t.n, cur);
    }
  }
  const songSlug = new Map();
  const usedSlug = new Map();
  for (const name of songMap.keys()) {
    let slug = safeSlug(name);
    if (usedSlug.has(slug)) { let k = 2; while (usedSlug.has(slug + '-' + k)) k++; slug = slug + '-' + k; }
    usedSlug.set(slug, name);
    songSlug.set(name, slug);
  }
  const songUrl = name => `songs/${songSlug.get(name)}/`;
  const songs = [...songMap.values()].sort((a, b) => b.plays - a.plays || (a.name < b.name ? -1 : 1));

  const files = new Map();

  /* ── 列表页 ── */
  const liveList = (() => {
    const years = [...new Set(shows.map(s => s.d.slice(0, 4)))].sort().reverse();
    const sec = years.map(y => {
      const list = shows.filter(s => s.d.startsWith(y + '-'));
      return `<section class="sp-block"><h2>${esc(y)}</h2><ul class="sp-list">` + list.map(s => {
        const n = (s.s || []).length + (s.e || []).length;
        return `<li><a href="${s.d}/"><span class="d">${esc(fmt(s.d))} ${esc(s.w || '')} ${esc(s.time || '')}</span><span class="t">${esc(s.v)}</span><span class="m">${esc(s.kind === 'ghost' ? '国内巡演' : '世界巡演')} · ${n} 曲</span></a></li>`;
      }).join('') + '</ul></section>';
    }).join('');
    files.set('live/index.html', page({
      title: '現場｜米津玄師 非公式ファンアーカイブ', desc: '米津玄師现场演出逐场歌单与记录：2026 TOUR / GHOST、2025 WORLD TOUR / JUNK 等。',
      url: 'live/', prefix: '../', type: 'website',
      body: crumb('../', [{ label: '首页', href: '../index.html' }, { label: '現場' }]) +
        `<header class="sp-h"><p class="sp-kicker">LIVE ARCHIVE / 現場</p><h1>現場</h1><p class="sp-sub">按年份翻开的演出记录。点开任意一场查看完整曲序。</p></header>` + sec +
        `<div class="sp-links"><a class="sp-btn" href="../index.html#/live">在站内打开（地图・筛选）</a></div>`
    }));
  })();

  const songsList = (() => {
    const rows = songs.map((s, i) => `<li><a href="${songSlug.get(s.name)}/"><span class="d">${String(i + 1).padStart(2, '0')}</span><span class="t">${esc(s.name)}</span><span class="m">${s.plays} 次 · 最近 ${esc(fmt(s.last))}</span></a></li>`).join('');
    files.set('songs/index.html', page({
      title: '曲庫｜米津玄師 非公式ファンアーカイブ', desc: '米津玄師曲库：每首歌被唱过几次、最近一次在哪、收在哪张专辑。',
      url: 'songs/', prefix: '../',
      body: crumb('../', [{ label: '首页', href: '../index.html' }, { label: '曲庫' }]) +
        `<header class="sp-h"><p class="sp-kicker">SONG DATABASE / 歌</p><h1>曲庫</h1><p class="sp-sub">每首歌被唱过几次、最近一次在哪、收在哪张专辑。</p></header><section class="sp-block"><ul class="sp-list">${rows}</ul></section><div class="sp-links"><a class="sp-btn" href="../index.html#/songs">在站内打开（筛选・排序）</a></div>`
    }));
  })();

  const recordList = (() => {
    const newsRows = NEWS.map(n => `<li><a href="../news/${esc(n.id)}/"><span class="d">${esc(fmt(n.date))}</span><span class="t">${esc(n.title)}</span><span class="m">${esc(CAT[n.cat] || n.cat)}</span></a></li>`).join('');
    const xRows = X.map(p => `<li><a href="../x/${esc(p.id)}/"><span class="d">${esc(fmt(p.date))}${p.time ? ' ' + esc(p.time) : ''}</span><span class="t">${esc((p.zh || p.text || '').slice(0, 80))}</span><span class="m">${p.acct === 'hachi_08' ? '米津玄师本人 · @hachi_08' : 'REISSUE RECORDS（绒绒）· @reissuerecords'}</span></a></li>`).join('');
    files.set('record/index.html', page({
      title: '記録｜米津玄師 非公式ファンアーカイブ', desc: '米津玄师官方公开近况、采访与视觉档案，逐条附原文链接和抓取日期。',
      url: 'record/', prefix: '../',
      body: crumb('../', [{ label: '首页', href: '../index.html' }, { label: '記録' }]) +
        `<header class="sp-h"><p class="sp-kicker">RECORD / 記録</p><h1>記録</h1><p class="sp-sub">官方公开的近况、采访与视觉档案；X 上本人与官方账号的发言也收在这里。</p></header>
         <section class="sp-block"><h2>官方资讯</h2><ul class="sp-list">${newsRows}</ul></section>
         <section class="sp-block"><h2>X 上的官方账号</h2><ul class="sp-list">${xRows}</ul></section>
         <div class="sp-links"><a class="sp-btn" href="../index.html#/record">在站内打开（分类・搜索）</a></div>`
    }));
  })();

  /* ── 更新日志 ── */
  const UPDATES = (w.YZ_UPDATES || []).slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const updBody = UPDATES.map(u => `<section class="sp-block"><h2>${esc(fmt(u.date))} · ${esc(u.title)}</h2><ul>${(u.items || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>`).join('');
  files.set('updates/index.html', page({
    title: '更新日志｜米津玄師 非公式ファンアーカイブ', desc: '这份档案最近改了什么、补了什么。站点更新、数据校对与工程变更记录。',
    url: 'updates/', prefix: '../',
    body: crumb('../', [{ label: '首页', href: '../index.html' }, { label: '更新日志' }]) +
      `<header class="sp-h"><p class="sp-kicker">UPDATES / 更新日志</p><h1>更新日志</h1><p class="sp-sub">这份档案最近改了什么、补了什么。</p></header>` + updBody +
      `<div class="sp-links"><a class="sp-btn" href="../index.html#/updates">在站内打开</a></div>`
  }));

  /* ── 现场详情 ── */
  for (const s of shows) {
    const main = s.s || [], enc = s.e || [];
    const total = main.length + enc.length;
    const title = `${fmt(s.d)} ${s.v}｜米津玄師 セットリスト`;
    const desc = `米津玄師 ${s.tour} ${fmt(s.d)} ${s.v}（${s.r || ''}）的完整曲序，共 ${total} 曲${enc.length ? '（含返场 ' + enc.length + ' 曲）' : ''}。`;
    const body = crumb('../../', [{ label: '首页', href: '../../index.html' }, { label: '現場', href: '../../live/index.html' }, { label: fmt(s.d) + ' ' + s.v }]) +
      `<header class="sp-h"><p class="sp-kicker">LIVE / 現場</p><h1>${esc(fmt(s.d))} ${esc(s.v)}</h1><p class="sp-sub">${esc(s.tour)}</p>
       <div class="sp-meta"><span>${esc(fmt(s.d))}（${esc(s.w || '')}）${esc(s.time || '')}</span><span>${esc(s.r || '')}</span><span>${esc(s.kind === 'ghost' ? '国内巡演' : '世界巡演')}</span><span>曲序：${s.kind === 'ghost' || s.verified ? '已确认' : '推定'}</span><span>${total} 曲${enc.length ? ' / 返场 ' + enc.length + ' 曲' : ''}</span></div></header>
       ${s.note ? `<p class="sp-note">※ ${esc(s.note)}</p>` : ''}
       <section class="sp-block"><h2>セットリスト / 曲序</h2>${setlistHtml(s)}</section>
       <div class="sp-links"><a class="sp-btn sp-btn--solid" href="../../index.html#/ticket">去做一张小票</a><a class="sp-btn" href="../../index.html#/live">在站内打开（互动版）</a><a class="sp-btn" href="../">全部现场</a></div>`;
    files.set(showUrl(s) + 'index.html', page({ title, desc, url: showUrl(s), image: 'og.png', prefix: '../../', body }));
  }

  /* ── 曲库详情 ── */
  for (const s of songs) {
    const played = shows.filter(sh => (sh.s || []).includes(s.name) || (sh.e || []).includes(s.name));
    const shownRows = played.map(sh => `<li><a href="../../${showUrl(sh)}"><span class="d">${esc(fmt(sh.d))} ${esc(sh.w || '')}</span><span class="t">${esc(sh.v)}</span><span class="m">${esc(sh.r || '')}</span></a></li>`).join('');
    const title = `${s.name}｜米津玄師 曲库`;
    const desc = `米津玄師「${s.name}」：现场演唱 ${s.plays} 次，最近一次 ${fmt(s.last) || '—'}，收录于 ${s.albums.map(a => a.album).join(' / ')}。`;
    const body = crumb('../../', [{ label: '首页', href: '../../index.html' }, { label: '曲庫', href: '../../songs/index.html' }, { label: s.name }]) +
      `<header class="sp-h"><p class="sp-kicker">SONG / 歌</p><h1>${esc(s.name)}</h1>
       <div class="sp-meta"><span>现场 ${s.plays} 次</span><span>最近 ${esc(fmt(s.last) || '—')}</span>${played.length ? `<span>逐曲首次 ${esc(fmt(played.map(x=>x.d).sort()[0]))}</span><span>逐曲最近 ${esc(fmt(played.map(x=>x.d).sort().slice(-1)[0]))}</span>` : '<span>未收录逐场</span>'}<span>收录：${esc(s.albums.map(a => a.album).join(' / '))}</span></div></header>
       <section class="sp-block"><h2>收录</h2><ul class="sp-list">${s.albums.map(a => `<li><span class="sp-inline"><b>${esc(a.album)}</b><span class="m">${a.c} 次</span></span></li>`).join('')}</ul></section>
       ${played.length ? `<section class="sp-block"><h2>逐场出现记录（${played.length} 场）</h2><ul class="sp-list">${shownRows}</ul></section>` : ''}
       <div class="sp-links"><a class="sp-btn sp-btn--solid" href="../../index.html#/songs">在站内打开（筛选・排序）</a><a class="sp-btn" href="../">全部曲目</a></div>`;
    files.set(songUrl(s.name) + 'index.html', page({ title, desc, url: songUrl(s.name), image: 'og.png', prefix: '../../', body }));
  }

  /* ── 资讯详情 ── */
  for (const n of NEWS) {
    const text = BODY[n.id] || '';
    const paras = text ? text.split(/\n{2,}/).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('') : `<p>${esc(n.summary || '')}</p>`;
    const img = n.image && fs.existsSync(path.join(ROOT, n.image)) ? n.image : '';
    const title = `${n.title}｜米津玄師 記録`;
    const desc = (n.summary || '').slice(0, 120);
    const body = crumb('../../', [{ label: '首页', href: '../../index.html' }, { label: '記録', href: '../../record/index.html' }, { label: n.title }]) +
      `<header class="sp-h"><p class="sp-kicker">RECORD / ${esc(CAT[n.cat] || n.cat)}</p><h1>${esc(n.title)}</h1>
       <div class="sp-meta"><span>${esc(fmt(n.date))}</span><span>${esc(CAT[n.cat] || n.cat)}</span><span>${esc(n.sourceName || '')}</span><span>状态：${n.status === 'published' ? '已发布' : esc(n.status || '')}</span></div></header>
       ${img ? `<img class="sp-newsimg" src="../../${esc(img)}" alt="${esc(n.title)}" loading="lazy">` : ''}
       <section class="sp-block sp-prose">${paras}</section>
       <div class="sp-meta">${(n.tags || []).map(t => '#' + esc(t)).join(' ')}${n.sourceUrl ? ' · <a href="' + esc(n.sourceUrl) + '" target="_blank" rel="noopener">原文链接 ↗</a>' : ''}</div>
       <div class="sp-links"><a class="sp-btn sp-btn--solid" href="../../index.html#/post/${encodeURIComponent(n.id)}">在站内打开</a><a class="sp-btn" href="../">全部记录</a></div>`;
    files.set(`news/${n.id}/index.html`, page({ title, desc, url: `news/${n.id}/`, image: img ? abs(img).replace(BASE, '') : 'og.png', prefix: '../../', body, type: 'article' }));
  }

  /* ── X 帖子详情 ── */
  for (const p of X) {
    const acctName = p.acct === 'hachi_08' ? '米津玄師 @hachi_08（本人）' : 'REISSUE RECORDS @reissuerecords（绒绒・公式）';
    const imgs = (p.images || []).map(it => `<img class="sp-newsimg" src="../../${esc(it.src)}" alt="${esc(acctName)} 的帖子图片" loading="lazy">`).join('');
    const title = `${fmt(p.date)} ${(p.zh || p.text || '').slice(0, 40)}｜X`;
    const desc = (p.zh || p.text || '').slice(0, 120);
    const body = crumb('../../', [{ label: '首页', href: '../../index.html' }, { label: '記録', href: '../../record/index.html' }, { label: 'X' }]) +
      `<header class="sp-h"><p class="sp-kicker">RECORD / X</p><h1>${esc(acctName)}</h1>
       <div class="sp-meta"><span>${esc(fmt(p.date))}${p.time ? ' ' + esc(p.time) : ''}</span>${p.stats ? `<span>♡ ${esc(p.stats.love)}</span><span>↺ ${esc(p.stats.rt)}</span>` : ''}</div></header>
       <section class="sp-block sp-prose"><p>${esc(p.zh || '')}</p><p class="sp-orig">${esc(p.text || '').replace(/\n/g, '<br>')}</p></section>
       ${imgs}
       <div class="sp-meta">${(p.tags || []).map(t => '#' + esc(t)).join(' ')}${p.url ? ' · <a href="' + esc(p.url) + '" target="_blank" rel="noopener">在 X 上打开 ↗</a>' : ''}</div>
       <div class="sp-links"><a class="sp-btn sp-btn--solid" href="../../index.html#/record/x">在站内打开</a><a class="sp-btn" href="../">全部记录</a></div>`;
    const img = (p.images && p.images[0] && p.images[0].src) || 'og.png';
    files.set(`x/${p.id}/index.html`, page({ title, desc, url: `x/${p.id}/`, image: img, prefix: '../../', body, type: 'article' }));
  }

  /* ── sitemap ── */
  const lastmod = (YZ.meta && YZ.meta.updated) || new Date().toISOString().slice(0, 10);
  const urls = [
    { loc: '', pri: '1.0' },
    { loc: 'live/', pri: '0.8' }, { loc: 'songs/', pri: '0.8' }, { loc: 'record/', pri: '0.8' }, { loc: 'updates/', pri: '0.5' },
    ...shows.map(s => ({ loc: showUrl(s), pri: '0.6' })),
    ...songs.map(s => ({ loc: songUrl(s.name), pri: '0.5' })),
    ...NEWS.map(n => ({ loc: `news/${n.id}/`, pri: '0.6' })),
    ...X.map(p => ({ loc: `x/${p.id}/`, pri: '0.5' }))
  ];
  files.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map(u => `  <url><loc>${esc(fileUrl(u.loc))}</loc><lastmod>${esc(lastmod)}</lastmod><changefreq>weekly</changefreq><priority>${u.pri}</priority></url>`).join('\n') + `\n</urlset>\n`);

  return files;
}

function main() {
  const files = build();
  const dirs = ['live', 'songs', 'news', 'x', 'record', 'updates'];
  if (CHECK) {
    const problems = [];
    for (const [rel, content] of files) {
      const fp = path.join(ROOT, rel);
      if (!fs.existsSync(fp)) problems.push(`缺少预渲染页 ${rel}`);
      else if (fs.readFileSync(fp, 'utf8') !== content) problems.push(`预渲染页过期 ${rel}`);
    }
    for (const d of dirs) {
      const dir = path.join(ROOT, d);
      if (!fs.existsSync(dir)) continue;
      const walk = dp => fs.readdirSync(dp, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(dp, e.name)) : [path.join(dp, e.name)]);
      for (const p of walk(dir)) {
        const rel = path.relative(ROOT, p).replace(/\\/g, '/');
        if (!files.has(rel)) problems.push(`多余的预渲染文件 ${rel}`);
      }
    }
    if (problems.length) {
      console.error(`prerender 检查失败（${problems.length} 项）：`);
      problems.slice(0, 30).forEach(p => console.error(' - ' + p));
      process.exit(1);
    }
    console.log(`prerender 检查通过（${files.size} 个文件）`);
    return;
  }
  // 清理旧的生成目录，避免残留文件混进 sitemap/页面
  for (const d of dirs) {
    const dir = path.join(ROOT, d);
    if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
  }
  for (const [rel, content] of files) {
    const fp = path.join(ROOT, rel);
    fs.mkdirSync(path.dirname(fp), { recursive: true });
    fs.writeFileSync(fp, content, 'utf8');
  }
  const cnt = k => [...files.keys()].filter(f => f.startsWith(k)).length;
  console.log(`prerender 生成 ${files.size} 个文件：live ${cnt('live/')}、songs ${cnt('songs/')}、news ${cnt('news/')}、x ${cnt('x/')}、record ${cnt('record/')}、updates ${cnt('updates/')}（含各列表页）`);
}

main();
