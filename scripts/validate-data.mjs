#!/usr/bin/env node
/* data 校验：曲序 ↔ 曲库一致、日期/场馆唯一、统计自动重算、基础结构与图片文件检查
 * 用法：node scripts/validate-data.mjs
 * 任何一处不一致都会以非零退出码结束，并逐条列出错误。
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_FILES = ['data.js', 'data-news.js', 'data-news-body.js', 'data-x.js', 'data-add.js', 'data-venues.js', 'data-land.js', 'data-updates.js', 'data-disco.js', 'data-natalie.js'];
const GHOST_NAME = '米津玄師 2026 TOUR / GHOST';
const WORLD_NAME = 'KENSHI YONEZU 2025 WORLD TOUR / JUNK';
const errors = [];
const warnings = [];
const err = m => errors.push(m);
const warn = m => warnings.push(m);

function loadData() {
  const sandbox = { window: {} };
  sandbox.window = sandbox;
  const ctx = vm.createContext(sandbox);
  for (const f of DATA_FILES) {
    const fp = path.join(ROOT, f);
    if (!fs.existsSync(fp)) { err(`缺少数据文件 ${f}`); continue; }
    try { vm.runInContext(fs.readFileSync(fp, 'utf8'), ctx, { filename: f }); }
    catch (e) { err(`${f} 解析失败：${e.message}`); }
  }
  return sandbox;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const isValidDate = s => DATE_RE.test(String(s || '')) && !Number.isNaN(Date.parse(String(s) + 'T00:00:00Z'));
const isFile = rel => fs.existsSync(path.join(ROOT, rel));

function main() {
  const w = loadData();
  const YZ = w.YZ || {};
  const NEWS = w.YZ_NEWS || [];
  const BODY = w.YZ_NEWS_BODY || {};
  const X = w.YZ_X || {};
  const UPDATES = w.YZ_UPDATES || [];
  const DISCO = w.YZ_DISCO || [];
  const NATALIE = w.YZ_NATALIE || {};
  const VENUES = w.YZ_VEN || {};
  const LINKS = w.YZ_LINKS || [];

  /* ── 基本结构 ── */
  if (!Array.isArray(YZ.ghost)) err('YZ.ghost 不是数组');
  if (!Array.isArray(YZ.world)) err('YZ.world 不是数组');
  if (!Array.isArray(YZ.albums)) err('YZ.albums 不是数组');
  if (!Array.isArray(YZ.tours)) err('YZ.tours 不是数组');
  if (!Array.isArray(NEWS)) err('YZ_NEWS 不是数组');
  if (!YZ.meta) err('缺少 YZ.meta');

  const ghost = YZ.ghost || [];
  const world = YZ.world || [];
  const albums = YZ.albums || [];
  const tours = YZ.tours || [];

  /* ── 专辑 / 曲库 ── */
  const albumSongs = new Map();   // 歌名 -> [{album, c, last}]
  const albumKeys = new Set();
  for (const a of albums) {
    if (!a.key || !a.name) { err(`专辑缺少 key/name：${JSON.stringify(a).slice(0, 60)}`); continue; }
    if (albumKeys.has(a.key)) err(`专辑 key 重复：${a.key}`);
    albumKeys.add(a.key);
    if (!Array.isArray(a.songs) || !a.songs.length) { err(`专辑 ${a.name} 没有曲目`); continue; }
    for (const t of a.songs) {
      if (!t || !t.n) { err(`专辑 ${a.name} 有无效曲目`); continue; }
      if (!Number.isFinite(Number(t.c))) err(`专辑 ${a.name} 的「${t.n}」缺少合法演奏次数 c`);
      if (t.last && !isValidDate(t.last)) err(`专辑 ${a.name} 的「${t.n}」last 日期非法：${t.last}`);
      if (!albumSongs.has(t.n)) albumSongs.set(t.n, []);
      albumSongs.get(t.n).push(a.name);
    }
  }
  const songSet = new Set(albumSongs.keys());

  /* ── 场次：曲序 ↔ 曲库、日期/场馆唯一 ── */
  const seenKey = new Map();
  const allShows = [];
  const checkShows = (list, label, wantTour) => {
    const localSeen = new Map();
    for (const s of list) {
      const tag = `${label} ${s && s.d ? s.d : '?'} ${s && s.v ? s.v : ''}`;
      if (!s || !isValidDate(s.d)) { err(`${tag}：日期非法（应为 YYYY-MM-DD）`); continue; }
      if (!s.v || !String(s.v).trim()) err(`${tag}：缺少场馆 v`);
      if (!s.time || !/^\d{1,2}:\d{2}$/.test(String(s.time))) err(`${tag}：时间格式非法：${s.time}`);
      if (s.tour !== wantTour) err(`${tag}：tour 字段应为「${wantTour}」，实际是「${s.tour}」`);
      if (!Array.isArray(s.s) || !s.s.length) err(`${tag}：本编曲序 s 为空`);
      if (!Array.isArray(s.e)) err(`${tag}：返场曲序 e 不是数组`);
      const arr = [...(s.s || []), ...(s.e || [])];
      const dupInShow = [...new Set(arr.filter((n, i) => arr.indexOf(n) !== i))];
      if (dupInShow.length) err(`${tag}：同一场里曲目重复：${dupInShow.join(' / ')}`);
      for (const n of arr) {
        if (!songSet.has(n)) err(`${tag}：曲目「${n}」不在曲库中（专辑曲目里找不到）`);
      }
      const key = `${s.d}|${s.v}`;
      if (localSeen.has(key)) err(`${tag}：日期+场馆重复（${label} 内）`);
      localSeen.set(key, s);
      if (seenKey.has(key)) err(`${tag}：日期+场馆重复（与 ${seenKey.get(key)} 冲突）`);
      else seenKey.set(key, tag);
      allShows.push(Object.assign({}, s, { _kind: label }));
    }
  };
  checkShows(ghost, 'GHOST', GHOST_NAME);
  checkShows(world, 'WORLD', WORLD_NAME);

  /* ── 巡演表 ── */
  const tourNames = new Set(), tourIds = new Set();
  let tourShowsSum = 0;
  for (const t of tours) {
    if (!t.id || !t.name) { err(`巡演缺少 id/name：${JSON.stringify(t).slice(0, 60)}`); continue; }
    if (tourIds.has(t.id)) err(`巡演 id 重复：${t.id}`);
    tourIds.add(t.id);
    if (tourNames.has(t.name)) err(`巡演 name 重复：${t.name}`);
    tourNames.add(t.name);
    if (!Number.isInteger(t.shows) || t.shows < 1) err(`巡演「${t.name}」shows 不是正整数：${t.shows}`);
    else tourShowsSum += t.shows;
    if (!isValidDate(t.from) || !isValidDate(t.to)) err(`巡演「${t.name}」from/to 日期非法：${t.from} ~ ${t.to}`);
    if (isValidDate(t.from) && isValidDate(t.to) && t.from > t.to) err(`巡演「${t.name}」from 晚于 to`);
  }
  const worldGhostTour = tours.find(t => t.id === '2026-2027-world-ghost');
  if (!worldGhostTour) err('缺少 2026–2027 WORLD TOUR / GHOST 巡演条目');
  else {
    const schedule = worldGhostTour.schedule || [];
    if (!Array.isArray(schedule) || schedule.length !== worldGhostTour.shows) err(`2026–2027 WORLD TOUR 日程 ${schedule.length} 条与 shows=${worldGhostTour.shows} 不一致`);
    const scheduleDates = new Set(), scheduleCities = new Set();
    for (const item of schedule) {
      if (!isValidDate(item.date)) err(`世界巡演日程日期非法：${item.date}`);
      if (scheduleDates.has(item.date)) err(`世界巡演日程日期重复：${item.date}`);
      scheduleDates.add(item.date);
      if (!item.city || !item.venue) err(`世界巡演日程缺少城市/场馆：${item.date}`);
      scheduleCities.add(item.city);
      if (!/^https:\/\//.test(String(item.venueUrl || ''))) err(`世界巡演日程缺少场馆官网：${item.date}`);
      if (!/^https:\/\//.test(String(item.ticketUrl || ''))) err(`世界巡演日程缺少票务/主办方入口：${item.date}`);
      if (!VENUES[item.venue]) err(`世界巡演场馆未登记：${item.venue}`);
    }
    if (scheduleCities.size !== 11) err(`世界巡演城市数应为 11，实际 ${scheduleCities.size}`);
    if (schedule.length && (schedule.map(x => x.date).sort()[0] !== worldGhostTour.from || schedule.map(x => x.date).sort().pop() !== worldGhostTour.to)) err('世界巡演日程首末日期与巡演 from/to 不一致');
    const taipei26 = schedule.find(x => x.date === '2026-12-26');
    const taipei27 = schedule.find(x => x.date === '2026-12-27');
    if (!taipei26 || !Array.isArray(taipei26.setlist) || taipei26.setlist.length !== 20 || !Array.isArray(taipei26.encore) || taipei26.encore.length !== 4 || !taipei26.reportUrl) err('台北 12/26 媒体报道曲序应包含 20 首本编、4 首返场和来源链接');
    if (!taipei27 || !taipei27.reportedChange || !taipei27.reportUrl) err('台北 12/27 应保留已报道的曲目变更及来源链接');
  }

  /* ── 资讯 ── */
  const newsIds = new Set();
  for (const n of NEWS) {
    if (!n.id) { err(`资讯缺少 id：${JSON.stringify(n).slice(0, 60)}`); continue; }
    if (newsIds.has(n.id)) err(`资讯 id 重复：${n.id}`);
    newsIds.add(n.id);
    if (!isValidDate(n.date)) err(`资讯「${n.id}」date 非法：${n.date}`);
    if (!n.title) err(`资讯「${n.id}」缺少 title`);
    if (!Array.isArray(n.tags)) err(`资讯「${n.id}」tags 不是数组`);
    if (!Array.isArray(n.refs)) err(`资讯「${n.id}」refs 不是数组（旧格式会对详情页造成报错）`);
    if (n.image && !isFile(n.image)) err(`资讯「${n.id}」配图不存在：${n.image}`);
    if (!(n.id in BODY) && !n.bodyText) warn(`资讯「${n.id}」在 data-news-body.js 中没有正文`);
    if (n.status && !['published', 'pending'].includes(n.status)) err(`资讯「${n.id}」status 非法：${n.status}`);
  }

  /* ── 官方入口 ── */
  const linkIds = new Set();
  for (const link of LINKS) {
    if (!link.id || linkIds.has(link.id)) err(`官方入口 id 缺失或重复：${link && link.id}`);
    linkIds.add(link.id);
    if (!/^https:\/\//.test(String(link.url || ''))) err(`官方入口 URL 非法：${link && link.name}`);
  }
  for (const id of ['tiktok', 'ig-staff', 'spotify', 'apple', 'world-tour', 'sony-profile']) {
    if (!linkIds.has(id)) err(`缺少重要官方入口：${id}`);
  }

  /* ── X ── */
  const xPosts = (X && X.posts) || [];
  const xIds = new Set();
  for (const p of xPosts) {
    if (!p.id) { err('X 推文缺少 id'); continue; }
    if (xIds.has(p.id)) err(`X 推文 id 重复：${p.id}`);
    xIds.add(p.id);
    if (p.acct && !(X.accounts && X.accounts[p.acct])) err(`X 推文 ${p.id} 的账号 ${p.acct} 未在 accounts 中登记`);
    if (!isValidDate(p.date)) err(`X 推文 ${p.id} date 非法：${p.date}`);
    for (const im of (p.images || [])) {
      const src = typeof im === 'string' ? im : im.src;
      if (src && !isFile(src)) err(`X 推文 ${p.id} 图片不存在：${src}`);
    }
  }
  const latestX = xPosts.map(p => p.date).filter(isValidDate).sort().pop() || '';
  if (X.updated && X.updated !== latestX) err(`X updated=${X.updated} 与最新收录推文 ${latestX} 不一致`);

  /* ── 完整唱片目录（data-disco.js） ── */
  if (!Array.isArray(DISCO) || !DISCO.length) err('YZ_DISCO 不是非空数组');
  const discoIds = new Set(), discoIdx = new Set(), discoKinds = { album: 0, single: 0, participate: 0, hachi: 0 };
  for (const d of DISCO) {
    const tag = `唱片「${d && d.title || '?'}」`;
    if (!d || !d.id) { err('唱片缺少 id'); continue; }
    if (discoIds.has(d.id)) err(`${tag} id 重复：${d.id}`);
    discoIds.add(d.id);
    if (d.idx == null || discoIdx.has(String(d.idx))) err(`${tag} idx 重复或缺失：${d.idx}`);
    discoIdx.add(String(d.idx));
    if (!Object.prototype.hasOwnProperty.call(discoKinds, d.kind)) err(`${tag} kind 非法：${d.kind}`);
    else discoKinds[d.kind]++;
    if (!d.title || !String(d.title).trim()) err(`${tag} 缺少 title`);
    if (!isValidDate(d.dateKey)) err(`${tag} dateKey 非法：${d.dateKey}`);
    if (!Array.isArray(d.local) || !d.local.length) err(`${tag} 没有本地图片 local`);
    if (!d.cover || !isFile(d.cover)) err(`${tag} 封面不存在：${d.cover}`);
    for (const src of (d.local || [])) {
      if (!src || !isFile(src)) err(`${tag} 图片不存在：${src}`);
      else if (!String(src).startsWith('img/disco/')) warn(`${tag} 图片不在 img/disco/：${src}`);
    }
    if (d.cover && Array.isArray(d.local) && !d.local.includes(d.cover)) err(`${tag} 封面不在 local 图片列表内`);
    if (!d.source || !/^https?:\/\//.test(String(d.source))) err(`${tag} 缺少合法官方来源 source`);
    for (const k of ['intro', 'tracks', 'pkg', 'prices', 'links']) {
      if (!Array.isArray(d[k])) err(`${tag} 字段 ${k} 不是数组`);
    }
    if (!Array.isArray(d.links) || !d.links.length) warn(`${tag} 没有官方链接 links`);
  }

  /* ── ナタリー报道索引（data-natalie.js；仅元数据与原文链接，不转载图片） ── */
  const NAT_ART = NATALIE.articles;
  if (!Array.isArray(NAT_ART) || !NAT_ART.length) err('YZ_NATALIE.articles 不是非空数组');
  else {
    const natIds = new Set();
    let natLatest = '';
    for (const a of NAT_ART) {
      const tag = `ナタリー报道「${a && a.title || '?'}」`;
      if (!a || !a.id) { err('ナタリー报道缺少 id'); continue; }
      if (natIds.has(a.id)) err(`${tag} id 重复：${a.id}`);
      natIds.add(a.id);
      if (!a.url || !/^https?:\/\//.test(String(a.url))) err(`${tag} url 非法`);
      if (!isValidDate(a.date)) err(`${tag} date 非法：${a.date}`);
      if (a.date > natLatest) natLatest = a.date;
      if (!a.title || !String(a.title).trim()) err(`${tag} 缺少 title`);
      if (a.images || a.image) err(`${tag} 不应包含图片字段（仅索引元数据）`);
    }
    if (Number(NATALIE.articleCount) !== NAT_ART.length) err(`ナタリー articleCount=${NATALIE.articleCount} 与实际 ${NAT_ART.length} 不一致`);
    if (NATALIE.updated && NATALIE.updated !== natLatest) err(`ナタリー updated=${NATALIE.updated} 与最新日期 ${natLatest} 不一致`);
    console.log(`ナタリー报道索引校验: ${NAT_ART.length} 篇（仅链接，无图片转载）`);
  }

  /* ── 更新日志 ── */
  if (!Array.isArray(UPDATES) || !UPDATES.length) err('YZ_UPDATES 不是非空数组');
  const updDates = new Set();
  for (const u of UPDATES) {
    if (!u || !u.date || !isValidDate(u.date)) { err(`更新日志日期非法：${JSON.stringify(u && u.date)}`); continue; }
    if (updDates.has(u.date)) err(`更新日志日期重复：${u.date}`);
    updDates.add(u.date);
    if (!u.title) err(`更新日志 ${u.date} 缺少 title`);
    if (!Array.isArray(u.items) || !u.items.length) err(`更新日志 ${u.date} 的 items 为空`);
  }

  /* ── 统计自动重算（与 v7.js 的派生公式保持一致） ── */
  const refTours = tours.filter(t => t.name !== WORLD_NAME && t.name !== '米津玄師 2025 WORLD TOUR / JUNK');
  const allToursCount = tours.length;                         // tours 数组已包含主巡演与参考巡演
  const recShows = ghost.length + world.length;              // 逐场曲序场次
  const uniqSongs = songSet.size;
  const uniqVenues = new Set(allShows.map(s => s.v).filter(Boolean)).size;
  const computed = {
    shows: tourShowsSum,          // 巡演表口径（YZ.meta.showsTotal）
    tours: allToursCount,
    rec: recShows,
    songs: uniqSongs,
    venues: uniqVenues
  };
  const meta = YZ.meta || {};
  if (Number(meta.showsTotal) !== computed.shows) err(`meta.showsTotal=${meta.showsTotal} 与巡演表合计 ${computed.shows} 不一致`);
  if (meta.stats) {
    if (meta.stats.worldShows != null && Number(meta.stats.worldShows) !== world.length) err(`meta.stats.worldShows=${meta.stats.worldShows} 与世界巡演场次 ${world.length} 不一致`);
    const worldCities = new Set(world.map(s => s.city).filter(Boolean)).size;
    if (meta.stats.worldCities != null && Number(meta.stats.worldCities) !== worldCities) err(`meta.stats.worldCities=${meta.stats.worldCities} 与世界巡演城市数 ${worldCities} 不一致`);
  }
  const latest = {
    show: allShows.map(s => s.d).sort().pop() || '',
    news: NEWS.map(n => n.date).sort().pop() || ''
  };
  if (meta.updated && !isValidDate(meta.updated)) err(`meta.updated 日期非法：${meta.updated}`);

  /* ── 报告 ── */
  console.log('数据统计（自动重算）');
  console.log(`  公演（巡演表口径） ${computed.shows} 场`);
  console.log(`  巡演 / 活动      ${computed.tours} 轮`);
  console.log(`  逐场曲序         ${computed.rec} 场（GHOST ${ghost.length} + WORLD ${world.length}）`);
  console.log(`  收录曲目         ${computed.songs} 首`);
  console.log(`  场馆             ${computed.venues} 个`);
  console.log(`  资讯             ${NEWS.length} 条（最新 ${latest.news}）`);
  console.log(`  X 推文           ${xPosts.length} 条`);
  console.log(`  更新日志         ${UPDATES.length} 条`);
  console.log(`  完整唱片目录     ${DISCO.length} 条（专辑 ${discoKinds.album} / 单曲 ${discoKinds.single} / 参与制作 ${discoKinds.participate} / ハチ ${discoKinds.hachi}）`);
  console.log(`  最新逐场曲序记录 ${latest.show}`);
  if (worldGhostTour && worldGhostTour.schedule) {
    const done = worldGhostTour.schedule.filter(x => x.status === '已举行').map(x => x.date);
    const next = worldGhostTour.schedule.filter(x => x.status !== '已举行').sort((a, b) => a.date.localeCompare(b.date))[0];
    console.log(`  WORLD / GHOST    ${worldGhostTour.schedule.length} 场 / ${new Set(worldGhostTour.schedule.map(x => x.city)).size} 城；已举行 ${done.join('、') || '暂无'}；下一场 ${next ? next.date : '暂无'}`);
  }
  for (const m of warnings) console.log('⚠ ' + m);
  if (errors.length) {
    console.error(`\n✗ 数据校验失败：${errors.length} 个问题`);
    for (const m of errors) console.error('  - ' + m);
    process.exit(1);
  }
  console.log('\n✓ 数据校验通过');
}

try { main(); }
catch (e) {
  console.error('✗ 校验脚本异常：' + (e && e.stack || e));
  process.exit(1);
}
