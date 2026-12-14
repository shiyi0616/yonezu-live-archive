// scripts/fetch-news.mjs
// 抓 REISSUE RECORDS 的 news 列表，和 data-news.js 里的 id 比对，
// 只把「新的、还没收录的」条目写进 news-inbox.json（待审，不会自动上线）。
// 运行：node scripts/fetch-news.mjs   （需要网络；失败不会改动任何文件）
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const LIST_URL = 'https://reissuerecords.net/news/';
const DATA = path.join(ROOT, 'data-news.js');
const OUT = path.join(ROOT, 'news-inbox.json');

const strip = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

function slug(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
}

function readKnownUrls() {
  const src = fs.readFileSync(DATA, 'utf8');
  const urls = new Set();
  for (const m of src.matchAll(/"sourceUrl"\s*:\s*"([^"]+)"/g)) urls.add(m[1]);
  for (const m of src.matchAll(/sourceUrl:\s*'([^']+)'/g)) urls.add(m[1]);
  return urls;
}

// 一条新闻的 URL 形如 https://reissuerecords.net/2026/12/10/harugatomori_jkt/
function parseItems(html) {
  const out = [];
  const blocks = html.split('<li class="news_list_body');
  for (let i = 1; i < blocks.length; i++) {
    const b = blocks[i];
    const a = b.match(/<a href="(https:\/\/reissuerecords\.net\/\d{4}\/\d{2}\/\d{2}\/[^"]+)"[^>]*>/);
    if (!a) continue;
    const url = a[1];
    const dm = b.match(/(\d{4})\.(\d{2})\.(\d{2})/) || url.match(/\/(\d{4})\/(\d{2})\/(\d{2})\//);
    const tm = b.match(/<h1[^>]*>([\s\S]{0,300}?)<\/h1>/) ||
      b.match(/<h2[^>]*>([\s\S]{0,300}?)<\/h2>/) ||
      b.match(/class="[^"]*title[^"]*"[^>]*>([\s\S]{0,300}?)<\//);
    const title = tm ? strip(tm[1]) : '';
    const cat = (b.match(/news_list_cat">\s*([A-Z]+)/) || [])[1] || '';
    if (!title) continue;
    out.push({
      url,
      date: dm ? `${dm[1]}-${dm[2]}-${dm[3]}` : '',
      cat,
      title
    });
  }
  return out;
}

async function main() {
  const res = await fetch(LIST_URL, { headers: { 'user-agent': 'Mozilla/5.0 (yonezu-live-archive-bot)' } });
  if (!res.ok) throw new Error('HTTP ' + res.status);

  // 站点是老旧日文站，meta 声明的编码不一定可信：几种常见编码都试一遍，挑日文最多、坏字符最少的
  const buf = Buffer.from(await res.arrayBuffer());
  const head = buf.slice(0, 2048).toString('latin1');
  const declared = ((/charset=["']?([\w-]+)/i.exec(head) || [])[1] || '').toLowerCase();
  const cands = [...new Set([declared, 'utf-8', 'euc-jp', 'shift_jis', 'iso-2022-jp'].filter(Boolean))];
  const score = t => {
    const kana = (t.match(/[\u3040-\u30ff\u4e00-\u9fff]/g) || []).length;
    const bad = (t.match(/\ufffd/g) || []).length;
    return kana - bad * 8;
  };
  let html = '', best = -1e9;
  for (const cs of cands) {
    let t = '';
    try { t = new TextDecoder(cs).decode(buf); } catch { continue; }
    const sc = score(t);
    if (sc > best) { best = sc; html = t; }
  }
  if (!html) html = new TextDecoder('utf-8').decode(buf);

  const items = parseItems(html);
  const known = readKnownUrls();
  const seen = new Set();
  const fresh = [];
  for (const it of items) {
    const key = it.url.replace(/\/$/, '');
    if ([...known].some(u => u.replace(/\/$/, '') === key) || seen.has(key)) continue;
    seen.add(key);
    fresh.push({
      id: 'news-' + (it.date || 'unknown').replace(/-/g, '') + '-' + slug(it.title),
      date: it.date,
      cat: it.cat,
      title: it.title,
      sourceUrl: it.url,
      status: 'pending'
    });
  }

  fs.writeFileSync(OUT, JSON.stringify({ fetchedAt: new Date().toISOString(), count: fresh.length, items: fresh }, null, 2) + '\n');
  console.log('fetched', items.length, 'items,', fresh.length, 'new → news-inbox.json');
}

main().catch(err => {
  console.error('fetch failed:', err.message);
  process.exitCode = 0; // 不阻断 CI
});
