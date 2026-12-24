#!/usr/bin/env node
/* V10 relationship index + maintenance studio smoke test. */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sandbox = {
  console, URL, Blob, Set, Map, Date, Math, JSON, Object, Array, String, Number, RegExp,
  document: { querySelector(){return null;}, querySelectorAll(){return [];}, addEventListener(){}, createElement(){return {setAttribute(){},appendChild(){},click(){},remove(){}};}, body:{appendChild(){} } },
  localStorage: { getItem(){return null;}, setItem(){}, removeItem(){}, get length(){return 0;} },
  window: null
};
sandbox.window = sandbox;
const ctx = vm.createContext(sandbox);
for (const file of ['data.js','data-news.js','data-x.js','data-add.js','data-venues.js','data-land.js','data-updates.js','data-disco.js','data-natalie.js','v7.js','v7-pages-ticket.js','v10.js']) {
  vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx,{filename:file});
}
const V = sandbox.V7;
assert.ok(V && V.V10, 'V10 module registered');
assert.ok(typeof V.page.studio === 'function', 'studio route rendered');
const graph = V.V10.graph;
assert.equal(graph.counts.shows, V.SHOWS.length);
assert.equal(graph.counts.songs, V.SONGS.length);
assert.ok(graph.sources.unique > 0, 'source URL index populated');
const backup = V.exportSel();
assert.equal(backup.version, 10, 'personal backup version 10');
assert.ok(Array.isArray(backup.personalFav) && Array.isArray(backup.playlists), 'personal backup fields included');
assert.ok(graph.songShows.size > 0, 'song-to-show relationships populated');
assert.ok(graph.venueShows.size > 0, 'venue-to-show relationships populated');
const html = V.page.studio();
for (const token of ['档案工作台','档案规模','内容关联','来源可追溯性','资料缺口与复核队列','个人空间状态']) assert.ok(html.includes(token), `studio includes ${token}`);
console.log(`✓ V10 studio smoke test: ${graph.counts.shows} shows, ${graph.songShows.size} live-linked songs, ${graph.venueShows.size} venues, ${graph.sources.unique} unique URLs`);
