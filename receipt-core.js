/* receipt-core.js — 小票画布
 * 独立于视图：给一个 canvas 和一组数据，画出小票。
 * window.YZReceipt.draw(canvas, opts) → { W, H, stats }
 *   opts = { picks, name, message, template, attach, setMode, place, tour, dateLabel, seat, scale }
 */
(() => {
  'use strict';

  const C = {
    paper: '#fffdf8',
    paper2: '#f6f1e4',
    ink: '#15120e',
    red: '#b2382c',
    grey: '#6f6557',
    gold: '#a9834b'
  };

  const SITE_LABEL = 'shiyi0616.github.io/yonezu-live-archive';
  let DOT = null;
  function dotPattern() {
    if (DOT) return DOT;
    const p = document.createElement('canvas');
    p.width = 3; p.height = 3;
    const c = p.getContext('2d');
    c.fillStyle = '#000';
    c.beginPath(); c.arc(1.5, 1.5, 1.05, 0, Math.PI * 2); c.fill();
    DOT = p;
    return DOT;
  }

  const pad2 = n => String(n).padStart(2, '0');
  const fmt = d => String(d || '').replace(/-/g, '.');
  const cut = (s, n) => { const t = String(s || ''); return t.length > n ? t.slice(0, n - 1) + '…' : t; };
  const songCount = s => (s.s ? s.s.length : 0) + (s.e ? s.e.length : 0);
  const scaleOf = (v, d) => { const n = Number(v); return (n >= 1 && n <= 4) ? n : d; };
  const PAPER = { ivory: '#fffdf8', white: '#ffffff', blue: '#edf1f6', warm: '#f7f0df' };
  const paperOf = (o, d) => (o && PAPER[o.paper]) || d || C.paper;
  const themeOf = (o, d) => (o && /^#[0-9a-fA-F]{6}$/.test(String(o.theme || ''))) ? o.theme : (d || C.red);

  /* ── 统计 ─────────────────────────────────────── */
  function statsOf(picks) {
    const cities = new Set(), venues = new Set(), tours = new Set();
    let songs = 0, encores = 0;
    const years = new Set();
    const freq = new Map();
    picks.forEach(p => {
      if (p.city) cities.add(p.city);
      if (p.v) venues.add(p.v);
      if (p.tour) tours.add(p.tour);
      songs += (p.s || []).length;
      encores += (p.e || []).length;
      if (p.d) years.add(String(p.d).slice(0, 4));
      (p.s || []).forEach(x => freq.set(x, (freq.get(x) || 0) + 1));
    });
    const top = [...freq.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    return {
      shows: picks.length,
      cities: cities.size,
      venues: venues.size,
      tours: tours.size,
      songs, encores,
      years: [...years].sort(),
      top: top.slice(0, 5),
      topAll: top
    };
  }

  /* ── 通用绘制工具 ─────────────────────────────── */
  function makePainter(ctx, cv, W, S, paper, red) {
    const p = {
      ctx, cv, W, S, lastY: 0, red: red || C.red,
      text(t, x, y, size, color, align, font) {
        ctx.save();
        ctx.fillStyle = color;
        ctx.font = font || `600 ${size}px ui-monospace, "Cascadia Mono", monospace`;
        ctx.textAlign = align || 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(String(t), x, y);
        ctx.restore();
      },
      rule(y, dash, color, x1, x2) {
        ctx.save();
        ctx.strokeStyle = color || 'rgba(21,18,14,.26)';
        ctx.lineWidth = 1;
        if (dash) ctx.setLineDash([2, 2]);
        ctx.beginPath();
        ctx.moveTo(x1 == null ? 15 : x1, y);
        ctx.lineTo(x2 == null ? W - 15 : x2, y);
        ctx.stroke();
        ctx.restore();
      },
      dots(text, x, y, maxW, size, color) {
        let fs = size;
        const fontOf = s => `700 ${s}px "Yu Mincho", "Songti SC", serif`;
        ctx.font = fontOf(fs);
        while (ctx.measureText(text).width > maxW && fs > 5) { fs -= 0.5; ctx.font = fontOf(fs); }
        ctx.save();
        ctx.fillStyle = color || C.ink;
        ctx.fillText(text, x, y + fs * 0.92);
        ctx.restore();
        return fs;
      },
      barcode(x, y, w, h, seed) {
        let s = seed || 7, cx = x, i = 0;
        ctx.save();
        ctx.fillStyle = C.ink;
        while (cx < x + w - 1) {
          s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
          const bw = 1 + (s % 2);
          if (((s >>> 7) & 1) === 1 || i % 3 === 0) ctx.fillRect(cx, y, bw, h);
          cx += bw + 1; i++;
        }
        ctx.restore();
      },
      hanko(x, y, d, label) {
        ctx.save();
        ctx.strokeStyle = this.red; ctx.lineWidth = 1.2;
        ctx.strokeRect(x, y, d, d);
        ctx.fillStyle = this.red;
        ctx.font = '600 13px "Noto Serif JP", "Noto Serif SC", "Yu Mincho", serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('米', x + d / 2, y + d / 2 - 2);
        ctx.font = '4px ui-monospace, monospace';
        ctx.fillText(label || 'LIVE', x + d / 2, y + d - 5);
        ctx.restore();
      },
      /* 幽灵印章：圆头、波浪下摆、两点眼 */
      ghost(x, y, s, alpha, color) {
        ctx.save();
        ctx.globalAlpha = alpha == null ? .16 : alpha;
        ctx.strokeStyle = color || C.ink;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        const w = 18 * s, h = 22 * s;
        ctx.moveTo(x, y + h);
        ctx.lineTo(x, y + h * .42);
        ctx.arc(x + w / 2, y + h * .42, w / 2, Math.PI, 0, false);
        ctx.lineTo(x + w, y + h);
        const steps = 4, seg = w / steps;
        for (let i = 0; i < steps; i++) {
          const bx = x + w - i * seg;
          ctx.quadraticCurveTo(bx - seg / 2, y + h + 2.4 * s, bx - seg, y + h);
        }
        ctx.stroke();
        ctx.fillStyle = color || C.ink;
        ctx.beginPath(); ctx.arc(x + w * .36, y + h * .46, .9 * s, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + w * .64, y + h * .46, .9 * s, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      },

      /* 猫头：两只耳朵 + 胡须 */
      /* 猫：和站内那只躺着的猫同一副骨架（260×160 缩放） */
      cat(x, y, w, alpha) {
      if (!IMG.cat) return;
      const h = Math.round(w * IMG.cat.height / IMG.cat.width);
      ctx.save();
      ctx.globalAlpha = alpha == null ? 0.16 : alpha;
      ctx.drawImage(IMG.cat, x, y - h, w, h);
      ctx.restore();
    },

    ghost(x, y, s, alpha, color) {
        ctx.save();
        ctx.globalAlpha = alpha == null ? .16 : alpha;
        ctx.strokeStyle = color || C.ink;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        const w = 18 * s, h = 22 * s;
        ctx.moveTo(x, y + h);
        ctx.lineTo(x, y + h * .42);
        ctx.arc(x + w / 2, y + h * .42, w / 2, Math.PI, 0, false);
        ctx.lineTo(x + w, y + h);
        const steps = 4, seg = w / steps;
        for (let i = 0; i < steps; i++) {
          const bx = x + w - i * seg;
          ctx.quadraticCurveTo(bx - seg / 2, y + h + 2.4 * s, bx - seg, y + h);
        }
        ctx.stroke();
        ctx.fillStyle = color || C.ink;
        ctx.beginPath(); ctx.arc(x + w * .36, y + h * .46, .9 * s, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + w * .64, y + h * .46, .9 * s, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      },

      /* 猫脚印：一行小爪 */
      /* 淡淡的对角水印：非官方粉丝作品 + 站点地址 */
      watermark() {
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const line1 = 'ライブ・レシート · 非官方粉丝作品';
        for (let row = 0, y = -90; y < 1700; y += 150, row++) {
          for (let x = -40; x < W + 170; x += 220) {
            ctx.save();
            ctx.translate(x + (row % 2 ? 90 : 0), y);
            ctx.rotate(-Math.PI / 7);
            ctx.font = '600 7.4px ui-monospace, "Cascadia Mono", monospace';
            ctx.fillStyle = 'rgba(21,18,14,.045)';
            ctx.fillText(line1, 0, 0);
            ctx.font = '600 6.6px ui-monospace, "Cascadia Mono", monospace';
            ctx.fillStyle = 'rgba(178,56,44,.05)';
            ctx.fillText(SITE_LABEL, 0, 10);
            ctx.restore();
          }
        }
        ctx.restore();
      },
      paws(x, y, w, n, alpha) {
        ctx.save();
        ctx.globalAlpha = alpha == null ? .18 : alpha;
        ctx.fillStyle = C.ink;
        const step = w / Math.max(1, n - 1);
        for (let i = 0; i < n; i++) {
          const cx = x + i * step, cy = y + Math.sin(i * 1.2) * .9;
          ctx.beginPath(); ctx.ellipse(cx, cy, 1.5, 1.8, 0, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(cx - 1.8, cy - 2.1, .6, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(cx, cy - 2.5, .6, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(cx + 1.8, cy - 2.1, .6, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      },

      /* 竖排流水号 */
      serial(x, y, text, alpha) {
        ctx.save();
        ctx.globalAlpha = alpha == null ? .5 : alpha;
        ctx.fillStyle = this.red;
        ctx.font = '4.2px ui-monospace, monospace';
        ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        String(text).split('').forEach((ch, i) => ctx.fillText(ch, x, y + i * 5.4));
        ctx.restore();
      },

      begin(paperColor) {
        if (cv.width !== W * S) cv.width = W * S;
        cv.style.height = 'auto';
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, cv.width, cv.height);
        ctx.fillStyle = paperColor || paper || C.paper;
        ctx.fillRect(0, 0, cv.width, cv.height);
        ctx.scale(S, S);
      },
      end() { ctx.setTransform(1, 0, 0, 1, 0, 0); }
    };
    return p;
  }

  /* 票据编号：同一组选择 + 名字永远同一个号 */
  const VENUE_CODE = {
    'ポートメッセなごや 第1展示館': 'NGO',
    '宮城 セキスイハイムスーパーアリーナ': 'SEN',
    'マリンメッセ福岡 A館': 'FUK',
    '大阪城ホール': 'OSA',
    'Kアリーナ横浜': 'YOK',
    '長野ビッグハット': 'NAG',
    'MERCEDES-BENZ ARENA': 'SHA',
    'TAIPEI ARENA': 'TPE',
    'INSPIRE ARENA': 'ICN',
    'YOUTUBE THEATER': 'LAX',
    'RADIO CITY MUSIC HALL': 'NYC',
    'ZENITH PARIS': 'PAR',
    'EVENTIM APOLLO': 'LON'
  };

  function venueCode(v) { return VENUE_CODE[v] || 'LIVE'; }

  function receiptNo(picks, name, salt) {
    const seed = picks.map(p => p.id).sort().join('') + name + (salt || '');
    return 100000 + (seed.split('').reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 899999, 7));
  }

  /* ── 模板一：热敏纸小票 ──────────────────────── */
  function drawReceipt(cv, o) {
    const W = 252, S = scaleOf(o.scale, 2); cv._S = S;
    const ctx = cv.getContext('2d');
    const PAPER = paperOf(o, C.paper), RED = themeOf(o);
    const P = makePainter(ctx, cv, W, S, PAPER, RED);
    const picks = o.picks || [];
    const st = statsOf(picks);
    const no = receiptNo(picks, o.name || '', 'r');
    let y = 18;

    function paint() {
      P.begin(PAPER);
      P.watermark();
      const M = 15, R = W - 15;
      P.dots('米津玄師', (W - 178) / 2, y, 178, 22);
      let yy = y + 26;
      P.text(o.title || 'LIVE RECEIPT ／ ライブ・レシート', W / 2, yy, 4.8, C.grey, 'center');
      yy += 5.4;
      P.text('UNOFFICIAL FAN ARCHIVE', W / 2, yy, 3.6, 'rgba(21,18,14,.4)', 'center');
      yy += 7;
      P.rule(yy, true); yy += 11;

      P.text('NO. ' + no, M, yy, 7.2, C.ink);
      P.text(o.dateLabel || fmt(picks[0] && picks[0].d), R, yy, 6, C.grey, 'right');
      yy += 7;
      P.text('ITEMS', M, yy, 4.6, C.grey);
      P.text(picks.length + ' LIVES', R, yy, 4.6, C.grey, 'right');
      yy += 6;
      P.rule(yy, false); yy += 10;

      P.text(picks.length ? 'SELECT YOUR LIVES ／ みた公演' : 'まだ何も選ばれていません', W / 2, yy, 4.8, C.grey, 'center');
      yy += 9;

      if (!picks.length) {
        P.text('—', W / 2, yy + 26, 10, 'rgba(21,18,14,.25)', 'center');
        yy += 38;
      }

      picks.slice(0, 6).forEach(p => {
        const tourJp = String(p.tour || '').replace('KENSHI YONEZU ', '').replace('米津玄師 ', '');
        P.text(fmt(p.d) + (p.w ? '（' + p.w + '）' : ''), M, yy, 6.4, C.ink);
        if (p.time) P.text(p.time, M + 62, yy, 6, C.grey);
        P.text(cut(p.v, 22), R, yy, 6, C.ink, 'right');
        yy += 7.2;
        P.text(cut((p.r || '') + '　' + tourJp, 34), M + 2, yy, 4.8, C.grey);
        if (!p.verified) P.text('推定', R, yy, 4.4, C.gold, 'right');
        yy += 8.6;
      });
      if (picks.length > 6) { P.text('… ほか ' + (picks.length - 6) + ' 公演', M, yy, 4.8, C.grey); yy += 8; }

      yy += 2; P.rule(yy, true); yy += 10;
      const rows = [
        ['SHOWS', '公演', st.shows + ' 回'],
        ['CITIES', '城市', st.cities + ' 座'],
        ['VENUES', '会場', st.venues + ' 所'],
        ['TOURS', '巡演', st.tours + ' 轮'],
        ['SONGS', '曲数', st.songs + ' 曲'],
        ['ENCORE', '返场', st.encores + ' 曲']
      ];
      rows.forEach((r, i) => {
        P.text(r[0], M, yy, 5.2, i < 2 ? C.ink : C.grey);
        P.text(r[1], M + 58, yy, 4.8, C.grey, 'left', '400 4.8px "Noto Serif JP", "Noto Serif SC", "Yu Mincho", serif');
        P.text(r[2], R, yy, 5.4, C.ink, 'right');
        yy += 8;
      });

      if (st.top.length) {
        P.text('よく聴いた曲 ／ 高频曲', W / 2, yy + 2, 4.6, C.grey, 'center');
        yy += 9;
        st.top.slice(0, 3).forEach(([n, c], i) => {
          P.text(pad2(i + 1), M + 2, yy, 4.6, C.grey);
          P.text(cut(n, 24), M + 14, yy, 5, 'rgba(21,18,14,.86)', 'left', '400 5px "Noto Serif JP", "Noto Serif SC", "Yu Mincho", serif');
          P.text(c + '×', R, yy, 4.6, C.grey, 'right');
          yy += 6.4;
        });
      }

      if (o.attach && picks.length) {
        yy += 2; P.rule(yy, true); yy += 10;
        P.text(o.setMode === 'cut' ? 'SETLIST ／ セットリスト（抜粋）' : 'SETLIST ／ セットリスト（全曲）', W / 2, yy, 4.8, C.grey, 'center');
        yy += 9;
        picks.slice(0, 3).forEach(p => {
          P.text(cut(fmt(p.d) + '　' + p.v, 34), M, yy, 5.2, C.ink);
          yy += 7;
          const LIMIT = o.setMode === 'cut' ? 10 : 999;
          (p.s || []).slice(0, LIMIT).forEach((s, i) => {
            P.text(pad2(i + 1), M + 2, yy, 4.6, C.grey);
            P.text(cut(s, 26), M + 15, yy, 5.2, 'rgba(21,18,14,.88)', 'left', '400 5.2px "Noto Serif JP", "Noto Serif SC", "Yu Mincho", serif');
            yy += 6.2;
          });
          if (LIMIT !== 999 && (p.s || []).length > 10) {
            P.text('（ほか ' + ((p.s || []).length - 10) + ' 曲）', M + 15, yy, 4.4, C.grey);
            yy += 6.2;
          }
          if ((p.e || []).length) {
            P.text('— ENCORE — ' + cut((p.e || []).join(' / '), 40), M + 15, yy, 4.4, C.grey);
            yy += 6.6;
          }
          yy += 2.4;
        });
      }

      if (o.message) {
        yy += 4; P.rule(yy, true); yy += 9;
        wrap(o.message, W - 30).forEach(line => {
          P.text(line, M, yy, 5, 'rgba(21,18,14,.75)', 'left', '400 5px "Noto Serif JP", "Noto Serif SC", "Yu Mincho", serif');
          yy += 7;
        });
      }

      yy = Math.max(yy + 6, picks.length ? 250 : 300);
      P.rule(yy, false); yy += 12;
      P.text('TOTAL', M, yy, 7, C.ink);
      P.text('PRICELESS', R, yy, 10, RED, 'right');
      yy += 7.4;
      const span = st.years.length ? st.years[0] + '–' + st.years[st.years.length - 1] : '—';
      P.text(picks.length + ' 公演 ／ ' + span + ' ／ 非売品', M, yy, 4.6, C.grey);
      yy += 13;
      P.text(o.signature || 'ありがとうございました', W / 2, yy, 5.6, C.ink, 'center', '400 5.6px "Noto Serif JP", "Noto Serif SC", "Yu Mincho", serif');
      yy += 6.2;
      P.text('THANK YOU FOR THE LIVE.', W / 2, yy, 3.8, C.grey, 'center');
      yy += 10;
        P.ghost(R - 92, yy - 30, .8, .09);
      P.serial(R - 44, yy - 30, no, .38);
      P.hanko(R - 17, yy - 3, 15);
      P.barcode(M, yy + 6, 128, 13, no);
      yy += 24;
      P.text('NAME:', M, yy, 4.4, C.grey);
      P.text(o.name || 'YONEZU FAN', M + 18, yy, 5.2, o.name ? C.ink : C.grey, 'left', '400 5.2px "Noto Serif JP", "Noto Serif SC", "Yu Mincho", serif');
      if (o.seat) P.text('SEAT ' + cut(o.seat, 24), R, yy, 4.6, C.grey, 'right');
      yy += 7;
      P.paws(M, yy - 2.4, 42, 6, .2);
      P.text('UNOFFICIAL FAN RECEIPT ／ 非官方粉丝作品', R, yy, 3.6, 'rgba(21,18,14,.42)', 'right');
      P.text(o.place || '', M, yy, 3.6, 'rgba(21,18,14,.35)');
      yy += 5.4;
      P.text(SITE_LABEL, R, yy, 3.2, 'rgba(21,18,14,.38)', 'right');
      return yy + 12;
    }

    P.begin(PAPER);
    let h = paint();
    if (cv.height !== Math.ceil(h + 10) * S) {
      cv.height = Math.ceil(h + 10) * S;
      P.begin(PAPER);
      h = paint();
      P.end();
    } else {
      P.end();
    }
    return { W, H: h, stats: st, no };
  }

  /* ── 模板二：票根（半券） ────────────────────── */
  function drawStub(cv, o) {
    const W = 300, S = scaleOf(o.scale, 2); cv._S = S;
    const ctx = cv.getContext('2d');
    const PAPER = paperOf(o, C.paper2), RED = themeOf(o);
    const P = makePainter(ctx, cv, W, S, PAPER, RED);
    const picks = o.picks || [];
    const st = statsOf(picks);
    const no = receiptNo(picks, o.name || '', 's');
    const M = 18, R = W - 18;

    function paint() {
      P.begin(PAPER);
      P.watermark();
      ctx.save();
      ctx.strokeStyle = 'rgba(21,18,14,.5)';
      ctx.lineWidth = 1;
      ctx.strokeRect(9.5, 9.5, W - 19, 9);
      ctx.restore();

      let y = 34;
      P.text(o.title || 'ADMIT ONE ／ ライブ半券', M, y, 6, C.grey);
      P.text('NO. ' + no, R, y, 6, C.grey, 'right');
      y += 16;

      ctx.save();
      ctx.fillStyle = C.ink;
      ctx.font = '600 34px "Noto Serif JP", "Noto Serif SC", "Yu Mincho", serif';
      ctx.textAlign = 'left';
      ctx.fillText('米津玄師', M - 2, y + 24);
      ctx.restore();
      y += 34;

      P.text('LIVE ARCHIVE ／ 非官方', M, y, 5, C.grey);
      y += 8;
      ctx.save();
      ctx.strokeStyle = 'rgba(21,18,14,.45)';
      ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(M, y); ctx.lineTo(R, y); ctx.stroke();
      ctx.restore();
      y += 18;

      const rows = [
        ['公演 / SHOWS', st.shows + ' 回'],
        ['城市 / CITIES', st.cities + ' 座'],
        ['会場 / VENUES', st.venues + ' 所'],
        ['曲数 / SONGS', st.songs + ' 曲（返场 ' + st.encores + '）'],
        ['年份 / YEARS', st.years.length ? st.years[0] + '–' + st.years[st.years.length - 1] : '—']
      ];
      rows.forEach(r => {
        P.text(r[0], M, y, 5.4, C.grey);
        P.text(r[1], R, y, 6.4, C.ink, 'right');
        y += 11;
      });

      if (picks.length) {
        y += 4;
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = 'rgba(21,18,14,.45)';
        ctx.beginPath(); ctx.moveTo(M, y); ctx.lineTo(R, y); ctx.stroke();
        ctx.restore();
        y += 14;
        P.text(o.tour || cut(String(picks[0].tour || ''), 28), M, y, 5.4, C.ink);
        y += 9;
        P.text(o.place || (picks.length + ' 場'), R, y - 9, 5, C.grey, 'right');

        picks.slice(0, 5).forEach(p => {
          P.text(fmt(p.d), M, y, 6, C.ink);
          P.text(cut(p.v, 24), M + 60, y, 5.6, C.ink);
          if (!p.verified) P.text('推定', R, y, 4.6, C.gold, 'right');
          y += 9;
        });
        if (picks.length > 5) { P.text('… ほか ' + (picks.length - 5) + ' 場', M, y, 5, C.grey); y += 9; }
      }

      if (o.message) {
        y += 6;
        wrap(o.message, W - 36).forEach(line => { P.text(line, M, y, 5, 'rgba(21,18,14,.7)', 'left', '400 5px "Noto Serif JP", "Noto Serif SC", "Yu Mincho", serif'); y += 7; });
      }

      y += 14;
      P.barcode(M, y, 120, 14, no);
      P.hanko(R - 20, y - 4, 17, 'STUB');
      y += 26;
      P.text('NAME', M, y, 4.6, C.grey);
      P.text(o.name || 'YONEZU FAN', M + 20, y, 5.6, o.name ? C.ink : C.grey, 'left', '400 5.6px "Noto Serif JP", "Noto Serif SC", "Yu Mincho", serif');
      if (o.seat) P.text('SEAT ' + cut(o.seat, 22), R, y, 4.8, C.grey, 'right');
      y += 10;
      if (o.signature) { P.text(o.signature, M, y, 4.4, C.ink, 'left', '400 4.4px "Noto Serif JP", "Noto Serif SC", "Yu Mincho", serif'); y += 6; }
      P.text('UNOFFICIAL FAN RECEIPT ／ 非官方粉丝作品 · 请勿当作票务凭证', M, y, 3.8, 'rgba(21,18,14,.45)');
      y += 5.4;
      P.text(SITE_LABEL, M, y, 3.4, 'rgba(21,18,14,.38)');
      return y + 14;
    }

    P.begin(PAPER);
    let h = paint();
    if (cv.height !== Math.ceil(h + 10) * S) {
      cv.height = Math.ceil(h + 10) * S;
      P.begin(PAPER); h = paint(); P.end();
    } else { P.end(); }
    return { W, H: h, stats: st, no };
  }

  /* ── 模板三：素纸（活版） ────────────────────── */
  function drawPlain(cv, o) {
    const W = 300, S = scaleOf(o.scale, 2); cv._S = S;
    const ctx = cv.getContext('2d');
    const PAPER = paperOf(o, '#ffffff'), RED = themeOf(o);
    const P = makePainter(ctx, cv, W, S, PAPER, RED);
    const picks = o.picks || [];
    const st = statsOf(picks);
    const no = receiptNo(picks, o.name || '', 'p');
    const M = 22, R = W - 22;

    function paint() {
      P.begin(PAPER);
      P.watermark();
      let y = 26;
      P.text(o.title || 'KENSHI YONEZU — LIVE RECORD', M, y, 5, 'rgba(21,18,14,.55)');
      P.text('NO. ' + no, R, y, 5, 'rgba(21,18,14,.55)', 'right');
      y += 22;
      ctx.save();
      ctx.fillStyle = C.ink;
      ctx.font = '600 30px "Noto Serif JP", "Noto Serif SC", "Yu Mincho", serif';
      ctx.fillText('观演记录', M - 2, y + 20);
      ctx.restore();
      y += 30;
      P.rule(y, false, 'rgba(21,18,14,.65)', M, R);
      y += 16;

      const rows = [
        ['公演', st.shows + ' 场'],
        ['城市', st.cities + ' 座'],
        ['场馆', st.venues + ' 个'],
        ['曲数', st.songs + ' 首'],
        ['返场', st.encores + ' 首'],
        ['巡演', st.tours + ' 轮']
      ];
      rows.forEach(r => {
        P.text(r[0], M, y, 5.6, C.grey);
        P.text(r[1], R, y, 6, C.ink, 'right');
        y += 10;
      });

      if (picks.length) {
        y += 6;
        P.rule(y, false, 'rgba(21,18,14,.35)', M, R);
        y += 14;
        picks.slice(0, 8).forEach(p => {
          P.text(fmt(p.d), M, y, 5.8, C.ink);
          P.text(cut(p.v, 26), M + 56, y, 5.4, C.ink);
          if (!p.verified) P.text('推定', R, y, 4.4, C.gold, 'right');
          y += 8.6;
        });
        if (picks.length > 8) { P.text('… ほか ' + (picks.length - 8) + ' 场', M, y, 5, C.grey); y += 9; }
      }

      if (o.message) {
        y += 8;
        wrap(o.message, W - 44).forEach(line => { P.text(line, M, y, 5, 'rgba(21,18,14,.7)', 'left', '400 5px "Noto Serif JP", "Noto Serif SC", "Yu Mincho", serif'); y += 7; });
      }

      y += 18;
      P.rule(y, false, 'rgba(21,18,14,.65)', M, R);
      y += 14;
      P.text(o.name || 'YONEZU FAN', M, y, 6, o.name ? C.ink : C.grey, 'left', '400 6px "Noto Serif JP", "Noto Serif SC", "Yu Mincho", serif');
      P.text([o.dateLabel, o.seat ? 'SEAT ' + cut(o.seat, 22) : ''].filter(Boolean).join(' ／ '), R, y, 5, C.grey, 'right');
      y += 12;
      if (o.signature) { P.text(o.signature, M, y, 4.4, C.ink, 'left', '400 4.4px "Noto Serif JP", "Noto Serif SC", "Yu Mincho", serif'); y += 6; }
      P.text('UNOFFICIAL FAN RECORD ／ 非官方粉丝作品', M, y, 4, 'rgba(21,18,14,.45)');
      y += 5.6;
      P.text(SITE_LABEL, M, y, 3.4, 'rgba(21,18,14,.38)');
      return y + 14;
    }

    P.begin(PAPER);
    let h = paint();
    if (cv.height !== Math.ceil(h + 10) * S) {
      cv.height = Math.ceil(h + 10) * S;
      P.begin(PAPER); h = paint(); P.end();
    } else { P.end(); }
    return { W, H: h, stats: st, no };
  }


  /* ── 模板四：年度回忆长票 ────────────────────── */
  function drawAnnual(cv, o) {
    const W = 300, S = scaleOf(o.scale, 2); cv._S = S;
    const ctx = cv.getContext('2d');
    const PAPER = paperOf(o, C.paper), RED = themeOf(o);
    const P = makePainter(ctx, cv, W, S, PAPER, RED);
    const year = String(o.annualYear || '');
    const picks = (o.picks || []).filter(p => !year || String(p.d || '').slice(0, 4) === year);
    const st = statsOf(picks);
    const no = receiptNo(picks, (o.name || '') + 'a', year);
    const M = 18, R = W - 18;
    function paint() {
      P.begin(PAPER);
      P.watermark();
      let y = 24;
      P.text(o.title || 'LIVE RECEIPT ／ 年度回忆长票', W / 2, y, 5, C.grey, 'center');
      y += 26;
      ctx.save();
      ctx.fillStyle = C.ink;
      ctx.font = '600 42px "Noto Serif JP", "Noto Serif SC", "Yu Mincho", serif';
      ctx.textAlign = 'center';
      ctx.fillText(year || '—', W / 2, y);
      ctx.restore();
      y += 8;
      P.text('MY LIVE YEAR ／ 米津玄師 观演年度回忆', W / 2, y, 4.6, C.grey, 'center');
      y += 12; P.rule(y, true); y += 12;
      P.text('NO. ' + no, M, y, 5.4, C.grey);
      P.text(o.name || 'YONEZU FAN', R, y, 5.2, C.ink, 'right', '400 5.2px "Noto Serif JP", "Noto Serif SC", "Yu Mincho", serif');
      y += 12;
      const rows = [['公演', 'SHOWS', st.shows + ' 场'], ['城市', 'CITIES', st.cities + ' 座'], ['场馆', 'VENUES', st.venues + ' 个'], ['巡演', 'TOURS', st.tours + ' 轮'], ['曲目', 'SONGS', st.songs + ' 首'], ['返场', 'ENCORE', st.encores + ' 首']];
      rows.forEach(r => { P.text(r[0] + ' / ' + r[1], M, y, 5.2, C.grey); P.text(r[2], R, y, 6, C.ink, 'right'); y += 10; });
      if (!picks.length) {
        y += 8;
        P.text('这一年还没有勾选观演场次。', M, y, 5, C.grey, 'left', '400 5px "Noto Serif JP", "Noto Serif SC", "Yu Mincho", serif');
        y += 10;
      } else {
        y += 6; P.rule(y, true); y += 12;
        P.text('LIVES ／ 看过的现场', M, y, 5, C.grey); y += 10;
        picks.slice(0, 14).forEach(p => { P.text(fmt(p.d), M, y, 5.4, C.ink); P.text(cut(p.v, 26), M + 58, y, 5.2, C.ink); y += 8.2; });
        if (picks.length > 14) { P.text('… ほか ' + (picks.length - 14) + ' 场', M, y, 5, C.grey); y += 8; }
      }
      if (st.top.length) {
        y += 6; P.rule(y, true); y += 12;
        P.text('よく聴いた曲 ／ 最常听到', M, y, 5, C.grey); y += 9;
        st.top.slice(0, 5).forEach(([n, c], i) => {
          P.text(pad2(i + 1), M, y, 4.8, C.grey);
          P.text(cut(n, 24), M + 13, y, 5.2, C.ink, 'left', '400 5.2px "Noto Serif JP", "Noto Serif SC", "Yu Mincho", serif');
          P.text(c + '×', R, y, 4.8, C.grey, 'right'); y += 7;
        });
      }
      if (o.message) {
        y += 8; P.rule(y, true); y += 10;
        wrap(o.message, W - 36).forEach(line => { P.text(line, M, y, 5, 'rgba(21,18,14,.75)', 'left', '400 5px "Noto Serif JP", "Noto Serif SC", "Yu Mincho", serif'); y += 7; });
      }
      y += 14; P.rule(y, false); y += 12;
      P.text('TOTAL', M, y, 6, C.ink);
      P.text('PRICELESS', R, y, 8, RED, 'right');
      y += 16;
      P.text(o.signature || 'ありがとうございました', W / 2, y, 5.4, C.ink, 'center', '400 5.4px "Noto Serif JP", "Noto Serif SC", "Yu Mincho", serif');
      y += 8;
      P.text('THANK YOU FOR THE LIVE.', W / 2, y, 3.8, C.grey, 'center');
      y += 14;
      P.barcode(M, y, 130, 13, no);
      P.hanko(R - 18, y - 3, 16, 'YEAR');
      y += 24;
      P.paws(M, y - 4, 42, 6, .2);
      P.text(SITE_LABEL, R, y, 3.4, 'rgba(21,18,14,.38)', 'right');
      y += 7;
      P.text('UNOFFICIAL FAN RECEIPT ／ 非官方粉丝作品', M, y, 3.6, 'rgba(21,18,14,.42)');
      return y + 12;
    }
    P.begin(PAPER);
    let h = paint();
    if (cv.height !== Math.ceil(h + 10) * S) {
      cv.height = Math.ceil(h + 10) * S;
      P.begin(PAPER); h = paint(); P.end();
    } else { P.end(); }
    return { W, H: h, stats: st, no };
  }

  /* 换行（按字符宽度粗算，足够做留言） */
  function wrap(text, maxW) {
    const lines = [];
    let cur = '';
    String(text || '').split('').forEach(ch => {
      const test = cur + ch;
      // 全角约 5.2px/字，半角约 2.6，这里按 5.2 保守
      if (test.length * 5.2 > maxW) { lines.push(cur); cur = ch; }
      else cur = test;
    });
    if (cur) lines.push(cur);
    return lines.slice(0, 6);
  }

  window.YZReceipt = {
    statsOf, SITE_LABEL,
    draw(cv, opts) {
      if (!cv) return null;
      const t = opts && opts.template;
      if (t === 'stub') return drawStub(cv, opts);
      if (t === 'plain') return drawPlain(cv, opts);
      if (t === 'annual') return drawAnnual(cv, opts);
      return drawReceipt(cv, opts);
    }
  };
})();
