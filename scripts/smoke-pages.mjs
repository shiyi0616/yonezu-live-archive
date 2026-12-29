/* Runtime smoke tests for page templates, search and personal archive. */
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const elements = Object.create(null);
const overlay = { innerHTML: '', classList: { add() {}, remove() {}, contains() { return false; } }, querySelector() { return { focus() {} }; } };
const context = {
  console, setTimeout, clearTimeout, URL, Blob, Date, Math, Map, Set, Array, Object, String, Number, JSON, RegExp, Error, Promise,
  location: { hash: '#/', origin: 'https://example.test', pathname: '/' },
  localStorage: { getItem() { return null; }, setItem() {} },
  navigator: {},
  document: {
    querySelector(selector) { return selector === '#ov' ? overlay : (elements[selector] || null); },
    querySelectorAll() { return []; }, addEventListener() {},
    createElement() { return { setAttribute() {}, classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } }, style: {}, appendChild() {}, addEventListener() {} }; },
    body: { classList: { add() {}, remove() {}, toggle() {} }, style: {} },
    head: { appendChild() {} }, documentElement: { setAttribute() {} }, activeElement: {}
  },
  addEventListener() {}, open() {}, prompt() { return null; }, confirm() { return true; }
};
context.window = context;
vm.createContext(context);

const files = [
  'data.js', 'data-news.js', 'data-x.js', 'data-add.js', 'data-venues.js', 'data-land.js', 'data-updates.js', 'data-disco.js', 'data-natalie.js',
  'art.js', 'receipt-core.js', 'v7.js', 'v7-pages-shared.js', 'v7-pages-natalie.js', 'v7-pages-home.js', 'v7-pages-works.js', 'v7-pages-live.js',
  'v7-pages-songs.js', 'v7-pages-record.js', 'v7-pages-post.js', 'v7-pages-more.js', 'v7-pages-updates.js', 'v7-pages-ticket.js', 'v7-pages-my.js'
];
for (const file of files) vm.runInContext(fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8'), context, { filename: file });

const V7 = context.V7;
assert.ok(V7 && V7.page, 'V7 page registry initialized');
assert.equal(V7.SHOWS.length, 24, '逐场曲序 baseline');
assert.equal(V7.SONGS.length, 112, 'song catalog baseline');

const show = V7.SHOWS[0];
const song = V7.SONGS.find(item => item.name === 'KICK BACK') || V7.SONGS[0];
V7.state.sel.add(show.id);
V7.state.personalNotes[show.id] = 'SMOKE_PRIVATE_NOTE';
V7.state.personalFav.add('song:' + song.name);
V7.state.playlists = [{ id: 'smoke-list', name: 'SMOKE_PLAYLIST', songs: [song.name] }];

const myHtml = V7.page.my();
assert.match(myHtml, /我的观演笔记/);
assert.match(myHtml, /跨栏目收藏/);
assert.match(myHtml, /SMOKE_PRIVATE_NOTE/);
assert.match(myHtml, /SMOKE_PLAYLIST/);

V7.state.showId = show.id;
const showHtml = V7.page.show();
assert.match(showHtml, /我的观演备注/);
assert.match(showHtml, /SMOKE_PRIVATE_NOTE/);

V7.openSong(song.name);
assert.match(overlay.innerHTML, /添加到我的歌单/);
assert.match(overlay.innerHTML, /已收藏|收藏歌曲/);

for (const selector of ['#search-res', '#search-cats']) elements[selector] = { innerHTML: '' };
V7.renderSearch('キックバック');
assert.match(elements['#search-res'].innerHTML, /KICK BACK/, 'kana alias search');
V7.renderSearch('700865');
assert.match(elements['#search-res'].innerHTML, /Spotifyの2026年ランキング/, 'Natalie metadata search');
V7.renderSearch('2026-12-29');
assert.match(elements['#search-res'].innerHTML, /V10\.1/, 'site updates search');

const backup = V7.exportSel();
assert.equal(backup.version, 10);
assert.ok(Array.isArray(backup.personalFav));
assert.ok(Array.isArray(backup.playlists));
assert.ok(backup.personalNotes && typeof backup.personalNotes === 'object');

console.log('✓ 页面运行时冒烟通过：个人页、演出备注、歌曲收藏/歌单、假名检索、ナタリー检索、更新日志检索、V10 备份结构');
