#!/usr/bin/env node
/* 内部链接与本地资源检查：HTML 的 href/src、CSS 的 url()、数据里的本地图片路径。 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const missing = [];
const checked = new Set();

function checkLocal(ref, from) {
  if (!ref) return;
  const raw = String(ref).trim().replace(/^['"]|['"]$/g, '');
  if (/^data:/i.test(raw)) return;
  for (const token of raw.split(/[\s,]+/)) {
    const r = token.replace(/^['"]|['"]$/g, '');
    if (!r || /^(https?:|mailto:|tel:|data:|javascript:|#|\/\/)/i.test(r)) continue;
    if (/^\d+w$/.test(r)) continue;
    if (r.startsWith('#')) continue;
    const clean = decodeURIComponent(r.split('#')[0].split('?')[0]);
    if (!clean) continue;
    const base = path.dirname(path.join(ROOT, from));
    const target = clean.startsWith('/') ? path.resolve(ROOT, clean.replace(/^\//, '')) : path.resolve(base, clean);
    if (checked.has(target)) continue;
    checked.add(target);
    if (!fs.existsSync(target)) missing.push({ ref: r, from });
  }
}

function walk(dir) {
  const out = [];
  for (const name of fs.readdirSync(dir, { withFileTypes: true })) {
    if (name.name.startsWith('.git') || name.name === 'node_modules' || name.name === 'shots') continue;
    const p = path.join(dir, name.name);
    if (name.isDirectory()) out.push(...walk(p)); else out.push(p);
  }
  return out;
}

const files = walk(ROOT);
for (const f of files) {
  const rel = path.relative(ROOT, f);
  if (f.endsWith('.html')) {
    const s = fs.readFileSync(f, 'utf8');
    for (const m of s.matchAll(/\b(?:href|src)="([^"]+)"/g)) checkLocal(m[1], rel);
    for (const m of s.matchAll(/\b(?:href|src)='([^']+)'/g)) checkLocal(m[1], rel);
  } else if (f.endsWith('.css')) {
    const s = fs.readFileSync(f, 'utf8');
    for (const m of s.matchAll(/url\(([^)]+)\)/g)) checkLocal(m[1], rel);
  } else if (/^data.*\.js$/.test(path.basename(f))) {
    const s = fs.readFileSync(f, 'utf8');
    for (const m of s.matchAll(/["']((?:img|assets)\/[^"']+)["']/g)) checkLocal(m[1], rel);
  }
}
for (const d of ['img/disco', 'img/news', 'img/x', 'img/albums']) {
  const dir = path.join(ROOT, d);
  if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir)) checked.add(path.join(dir, f));
}

if (missing.length) {
  console.error('✗ 发现 ' + missing.length + ' 个缺失的本地链接/图片：');
  for (const m of missing.slice(0, 30)) console.error('  ' + m.from + ' -> ' + m.ref);
  process.exit(1);
}
console.log('✓ 内部链接与本地资源检查通过（检查 ' + checked.size + ' 个目标）');
