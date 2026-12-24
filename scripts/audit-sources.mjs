#!/usr/bin/env node
/* Build a deterministic inventory of outbound source URLs; --check optionally probes them over HTTP. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const context = { window: {} };
vm.createContext(context);
// Preserve index.html's runtime load order: data.js is intentionally loaded before data-news.js,
// which replaces the legacy compact YZ_NEWS list with the current 92-item source dataset.
const inputs = ['data.js', 'data-news.js', 'data-x.js', 'data-add.js', 'data-venues.js', 'data-land.js', 'data-updates.js', 'data-disco.js', 'data-natalie.js', 'data-news-body.js'].filter((name) => fs.existsSync(path.join(ROOT, name)));
for (const name of inputs) vm.runInContext(fs.readFileSync(path.join(ROOT, name), 'utf8'), context, { filename: name });
const roots = context.window;
const found = new Map();
const invalid = [];
const seen = new WeakSet();
const URL_KEYS = /^(?:url|href|sourceUrl|source|originalUrl|permalink|link)$/i;
function walk(value, trail = 'window.YZ') {
  if (!value || typeof value !== 'object' || seen.has(value)) return;
  seen.add(value);
  if (Array.isArray(value)) {
    value.forEach((item, i) => walk(item, `${trail}[${i}]`));
    return;
  }
  for (const [key, child] of Object.entries(value)) {
    const next = `${trail}.${key}`;
    if (typeof child === 'string' && URL_KEYS.test(key) && /^https?:\/\//i.test(child.trim())) {
      try {
        const url = new URL(child.trim());
        if (!found.has(url.href)) found.set(url.href, { url: url.href, host: url.hostname.toLowerCase(), refs: [] });
        found.get(url.href).refs.push(next);
      } catch { invalid.push({ value: child, ref: next }); }
    } else if (child && typeof child === 'object') walk(child, next);
  }
}
walk(roots);
const entries = [...found.values()].sort((a, b) => a.host.localeCompare(b.host) || a.url.localeCompare(b.url));
const hosts = new Map();
for (const item of entries) hosts.set(item.host, (hosts.get(item.host) || 0) + 1);
const duplicateRefs = entries.filter((item) => item.refs.length > 1);
const lines = [
  '# 外部来源索引审计', '',
  '> 由 `node scripts/audit-sources.mjs --write` 自动生成。统计来自当前 `data*.js` 中 URL 字段；它衡量来源链接的可追溯性，不代表网页内容已人工核实，也不代表链接当前可访问。', '',
  `- 唯一外部 URL：${entries.length}`, `- 来源域名：${hosts.size}`, `- 同一 URL 被多处引用：${duplicateRefs.length}`, `- URL 格式异常：${invalid.length}`, '',
  '## 来源域名分布', '', '| 域名 | URL 数 |', '|---|---:|',
  ...[...hosts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([host, count]) => `| ${host} | ${count} |`),
  '', '## 审计边界', '',
  '- URL 去重按完整地址进行；同一网页带不同查询参数会分别计数。',
  '- 重复引用通常是正常的跨栏目复用，不等于重复内容。',
  '- 本脚本默认离线运行，不向外部网站发送请求。',
  '- 可用 `node scripts/audit-sources.mjs --check` 发起可选连通性检查；网络拦截、反爬、限流与临时故障可能产生误报，结果必须人工复核。',
  '- 自动检查不能证明文章事实准确、来源权威或页面内容与摘要一致。', ''
];
const report = lines.join('\n');
const target = path.join(ROOT, 'docs', 'source-audit.md');
if (process.argv.includes('--write')) {
  fs.writeFileSync(target, report);
  console.log(`✓ 已写入 ${path.relative(ROOT, target)}（${entries.length} 个唯一 URL / ${hosts.size} 个域名）`);
} else if (fs.existsSync(target)) {
  if (fs.readFileSync(target, 'utf8') !== report) {
    console.error('✗ docs/source-audit.md 已过期；请运行 node scripts/audit-sources.mjs --write');
    process.exitCode = 1;
  } else console.log(`✓ 来源索引审计一致（${entries.length} 个唯一 URL / ${hosts.size} 个域名）`);
} else {
  console.error('✗ docs/source-audit.md 不存在；请运行 node scripts/audit-sources.mjs --write');
  process.exitCode = 1;
}

if (process.argv.includes('--check')) {
  const queue = [...entries];
  const results = [];
  const concurrency = 6;
  async function worker() {
    while (queue.length) {
      const item = queue.shift();
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10000);
      let status = 'error';
      let detail = '';
      try {
        let response = await fetch(item.url, { method: 'HEAD', redirect: 'follow', signal: controller.signal, headers: { 'user-agent': 'LIVE-RECEIPT-source-audit/1.0' } });
        if ([403, 405, 501].includes(response.status)) {
          response = await fetch(item.url, { method: 'GET', redirect: 'follow', signal: controller.signal, headers: { 'user-agent': 'LIVE-RECEIPT-source-audit/1.0', range: 'bytes=0-0' } });
        }
        status = response.status >= 200 && response.status < 400 ? 'ok' : 'http';
        detail = `${response.status} ${response.url || item.url}`;
        if (response.body) await response.body.cancel().catch(() => {});
      } catch (error) { detail = error.name === 'AbortError' ? 'timeout' : String(error.message || error); }
      finally { clearTimeout(timer); }
      results.push({ url: item.url, status, detail });
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, queue.length) }, worker));
  results.sort((a, b) => a.status.localeCompare(b.status) || a.url.localeCompare(b.url));
  const bad = results.filter((item) => item.status !== 'ok');
  const output = ['# 外链连通性检查（即时结果）', '', `检查时间：${new Date().toISOString()}`, '', `- 检查 URL：${results.length}`, `- 可访问响应：${results.length - bad.length}`, `- 需人工复核：${bad.length}`, '', ...bad.map((item) => `- [${item.status}] ${item.url} — ${item.detail}`), ''].join('\n');
  const out = path.join(ROOT, 'reports', 'external-link-check.md');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, output);
  console.log(`外链检查结束：${results.length - bad.length}/${results.length} 返回成功；报告 ${path.relative(ROOT, out)}`);
  if (process.env.STRICT_EXTERNAL_LINKS === '1' && bad.length) process.exitCode = 1;
}
