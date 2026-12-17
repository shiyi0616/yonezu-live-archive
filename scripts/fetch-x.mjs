// scripts/fetch-x.mjs
// 抓取 X（Twitter）上 @hachi_08 与 @reissuerecords 的公开推文，
// 与 data-x.js 里已有的 id 比对，只把「新的、还没收录的」写进 x-inbox.json（待审，不会自动上线）。
// 用法：node scripts/fetch-x.mjs       （需要网络；失败不会改动任何文件）
// 注意：X 游客页只给最近 ~5 条推文，不代表完整历史；图片需另行下载转 WebP。
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const DATA = path.join(ROOT, 'data-x.js');
const OUT = path.join(ROOT, 'x-inbox.json');
const HANDLES = ['hachi_08', 'reissuerecords'];
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const CURL = process.platform === 'win32' ? 'curl.exe' : 'curl';

function fetchHtml(url) {
  return execFileSync(CURL, ['-s', '-L', '--compressed', '--max-time', '30', '-A', UA, url], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}

function readKnownIds() {
  const src = fs.readFileSync(DATA, 'utf8');
  const ids = new Set();
  for (const m of src.matchAll(/"id"\s*:\s*"(\d+)"/g)) ids.add(m[1]);
  return ids;
}

function parseTweets(html) {
  const Tweets = new Map();
  for (const m of html.matchAll(/kind:0,value:"((?:[^"\\]|\\.)*)"/g)) {
    let obj;
    try { obj = JSON.parse(JSON.parse('"' + m[1] + '"')); } catch { continue; }
    const ur = obj?.data?.user_result_by_screen_name?.result;
    if (!ur) continue;
    const tl = ur.profile_user_originals_timeline?.timeline || {};
    for (const inst of tl.instructions || []) {
      for (const e of inst.entries || []) {
        const ic = e?.content?.itemContent || {};
        let tr = ic.tweet_results?.result || {};
        if (tr.__typename === 'TweetWithVisibilityResults') tr = tr.tweet || {};
        if (tr.__typename !== 'Tweet') continue;
        const id = tr.rest_id || ic.tweet_results?.rest_id;
        if (!id || Tweets.has(id)) continue;
        const det = tr.details || {};
        const media = (tr.media_entities2 || []).map(x => ({ url: x.media_url_https, type: x.type, id: x.id_str }));
        const ms = det.created_at_ms;
        Tweets.set(id, {
          id,
          text: det.full_text || '',
          date: ms ? new Date(ms).toISOString().slice(0, 10) : '',
          time: ms ? new Date(ms).toLocaleTimeString('ja-JP', { hour12: false, hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Tokyo' }) : '',
          counts: tr.counts || {},
          media
        });
      }
    }
  }
  return Array.from(Tweets.values());
}

function main() {
  const known = readKnownIds();
  const out = [];
  for (const handle of HANDLES) {
    let html = '', tweets = [];
    for (let i = 0; i < 5 && !tweets.length; i++) {
      try { html = fetchHtml('https://x.com/' + handle); tweets = parseTweets(html); } catch { tweets = []; }
      if (!tweets.length) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 2000);
    }
    let fresh = 0;
    for (const t of tweets) {
      if (known.has(t.id)) continue;
      fresh++;
      out.push({
        handle,
        id: t.id,
        date: t.date,
        time: t.time,
        text: t.text,
        url: 'https://x.com/' + handle + '/status/' + t.id,
        images: t.media,
        stats: {
          love: t.counts.favorite_count || 0,
          rt: t.counts.retweet_count || 0,
          reply: t.counts.reply_count || 0
        }
      });
    }
    console.log(handle + ': ' + tweets.length + ' tweets on page, ' + fresh + ' new');
  }
  fs.writeFileSync(OUT, JSON.stringify({ fetchedAt: new Date().toISOString().slice(0, 16).replace('T', ' '), notes: 'X 游客页只展示最近约 5 条；图片需下载到 img/x/ 并转成 WebP，中文大意（zh）需人工补写，然后合入 data-x.js。', items: out }, null, 2) + '\n', 'utf8');
  console.log('written ' + OUT + ' (' + out.length + ' pending)');
}

main();
