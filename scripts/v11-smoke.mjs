#!/usr/bin/env node
/* V11 homepage and integration smoke test. */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const view = { innerHTML: '', getAttribute(name) { return name === 'data-route' ? 'home' : null; } };
const classes = new Set();
const sandbox = {
  console, URL, Blob, Set, Map, Date, Math, JSON, Object, Array, String, Number, RegExp,
  document: {
    readyState: 'complete',
    querySelector() { return null; }, querySelectorAll() { return []; },
    getElementById(id) { return id === 'view' ? view : null; },
    addEventListener() {},
    body: { classList: { add(...names) { names.forEach(n => classes.add(n)); }, remove(name) { classes.delete(name); } } }
  },
  localStorage: { getItem() { return null; }, setItem() {}, removeItem() {}, get length() { return 0; } },
  window: null
};
sandbox.window = sandbox;
const ctx = vm.createContext(sandbox);
const files = [
  'data.js','data-news.js','data-x.js','data-add.js','data-venues.js','data-land.js','data-updates.js','data-disco.js','data-natalie.js',
  'art.js','receipt-core.js','v7.js','v7-pages-shared.js','v7-pages-natalie.js','v7-pages-home.js','v7-pages-works.js','v7-pages-live.js',
  'v7-pages-songs.js','v7-pages-record.js','v7-pages-post.js','v7-pages-more.js','v7-pages-updates.js','v7-pages-ticket.js','v7-pages-my.js','v10.js','v11.js'
];
for (const file of files) vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx,{filename:file});
const V = sandbox.V7;
assert.ok(V && typeof V.page.home === 'function', 'V11 home registered');
const html = V.page.home();
for (const token of ['NOCTURNE ARCHIVE','LIVE RECEIPT','现场年鉴','音乐作品','歌曲索引','公开记录','最近补进来的记录','资料日期','我的现场记录','制作纪念小票']) {
  assert.ok(html.includes(token), `home includes ${token}`);
}
for (const route of ['#/live','#/works','#/songs','#/record','#/my','#/ticket','#/studio','#/updates']) {
  assert.ok(html.includes(route), `home links to ${route}`);
}
assert.ok(!html.includes('undefined'), 'no undefined values in rendered homepage');
assert.equal(V.SHOWS.length, 24, 'existing show dataset retained');
assert.equal(V.SONGS.length, 112, 'existing song dataset retained');
assert.equal(typeof V.page.studio, 'function', 'V10 studio route retained');
assert.ok(classes.has('v11'), 'V11 body class applied');
console.log(`✓ V11 homepage smoke: ${V.SHOWS.length} show records, ${V.SONGS.length} songs, ${V.ALBUMS.length} album groups; existing V10 studio preserved`);
