/* Generate/check a factual coverage report from the current public data. */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const context = { window: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root, 'data.js'), 'utf8'), context, { filename: 'data.js' });
const YZ = context.window.YZ;
assert.ok(YZ && Array.isArray(YZ.tours), 'data.js tours available');
const detailed = [...(YZ.ghost || []), ...(YZ.world || [])];
const byTour = new Map();
for (const show of detailed) byTour.set(show.tour, (byTour.get(show.tour) || 0) + 1);
const lines = [
  '# 现场资料覆盖报告',
  '',
  '> 本文件由 `node scripts/report-data-coverage.mjs --write` 根据 `data.js` 生成。它只统计当前文件内可直接确认的字段，不推断未录入场次。',
  '',
  `- 巡演目录汇总公演：${YZ.meta?.showsTotal ?? '未提供'} 场`,
  `- 当前逐场曲序记录：${detailed.length} 场（GHOST ${ (YZ.ghost || []).length } + WORLD ${ (YZ.world || []).length }）`,
  `- 巡演/活动条目：${YZ.tours.length} 轮`,
  '',
  '| 巡演 / 活动 | 日期范围 | 汇总场次 | 已录逐场曲序 | 当前资料类型 |',
  '|---|---:|---:|---:|---|'
];
for (const tour of YZ.tours) {
  const count = byTour.get(tour.name) || 0;
  const kind = count ? '逐场曲序' : (tour.note === '開催前' ? '尚未开演' : ((tour.main || []).length || (tour.encore || []).length ? '参考歌单' : '尚无曲序资料'));
  lines.push(`| ${String(tour.name).replaceAll('|', '\\|')} | ${tour.from || '—'} – ${tour.to || '—'} | ${tour.shows ?? '—'} | ${count} | ${kind} |`);
}
lines.push('', '## 口径说明', '', '- “巡演目录汇总公演”来自 `YZ.meta.showsTotal`，不是逐场曲序数量。', '- “已录逐场曲序”只计入 `ghost` 与 `world` 两组逐场数据。', '- “参考歌单”不代表每场实际曲序；不得将其换算成逐场确认。', '- “尚无曲序资料”只表示当前数据文件没有提供曲序，不代表该巡演没有演出。', '');
const output = lines.join('\n');
const target = path.join(root, 'docs', 'data-coverage.md');
if (process.argv.includes('--write')) {
  fs.writeFileSync(target, output);
  console.log('已更新 docs/data-coverage.md');
} else {
  assert.ok(fs.existsSync(target), 'docs/data-coverage.md missing; run with --write');
  assert.equal(fs.readFileSync(target, 'utf8'), output, 'coverage report is stale; run with --write');
  console.log('✓ 现场资料覆盖报告与数据一致');
}
