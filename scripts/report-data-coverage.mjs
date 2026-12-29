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
const worldGhost = YZ.tours.find(t => t.id === '2026-2027-world-ghost');
const worldSchedule = Array.isArray(worldGhost?.schedule) ? worldGhost.schedule : [];
const completedSchedule = worldSchedule.filter(s => s.status === '已举行');
const nextSchedule = worldSchedule.filter(s => s.status !== '已举行').sort((a, b) => a.date.localeCompare(b.date))[0];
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
  const kind = Array.isArray(tour.schedule) && tour.schedule.length
    ? `官方日程 ${tour.schedule.length} 场 / ${new Set(tour.schedule.map(s => s.city)).size} 城`
    : (count ? '逐场曲序' : (tour.note === '開催前' ? '尚未开演' : ((tour.main || []).length || (tour.encore || []).length ? '参考歌单' : '尚无曲序资料')));
  lines.push(`| ${String(tour.name).replaceAll('|', '\\|')} | ${tour.from || '—'} – ${tour.to || '—'} | ${tour.shows ?? '—'} | ${count} | ${kind} |`);
}
lines.push(
  '',
  '## 2026–2027 WORLD TOUR / GHOST 最新状态',
  '',
  `- 官方日程：${worldSchedule.length} 场 / ${new Set(worldSchedule.map(s => s.city)).size} 城。`,
  `- 已举行场次：${completedSchedule.map(s => s.date).join('、') || '暂无'}。`,
  `- 台北 12/26：有主办方供图媒体报道刊出的 20 首本编 + 4 首返场曲序；资料类型标为媒体报道整理。`,
  `- 台北 12/27：仅录入媒体明确报道的第 17 曲变更，不将未逐项刊出的完整曲序推定为确认记录。`,
  `- 下一场官方日程：${nextSchedule ? `${nextSchedule.date} · ${nextSchedule.city} · ${nextSchedule.venue}` : '暂无'}。`,
  '',
  '## 口径说明',
  '',
  '- “巡演目录汇总公演”来自 `YZ.meta.showsTotal`，不是逐场曲序数量。',
  '- “已录逐场曲序”只计入 `ghost` 与 `world` 两组结构化逐场数据；新世界巡演日程单独列示。',
  '- “参考歌单”不代表每场实际曲序；不得将其换算成逐场确认。',
  '- “尚无曲序资料”只表示当前数据文件没有提供曲序，不代表该巡演没有演出。',
  ''
);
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
