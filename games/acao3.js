/* Ação 2: Blocos Coloridos, Blocos de Madeira, Fusão de Números, Corrida 3D, Arena das Cobras */
'use strict';
(() => {
const R = Arcade.register;
const ptsFmt = v => v + ' pts';

/* ============================ BLOCOS (8x8 e 9x9) ============================ */
const SHAPES = [
  [[0, 0]], [[0, 0], [1, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [0, 1], [0, 2], [0, 3]],
  [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]],
  [[0, 0], [0, 1], [1, 1]], [[1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [1, 1]],
  [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], [[2, 0], [2, 1], [0, 2], [1, 2], [2, 2]], [[0, 0], [1, 0], [2, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]],
  [[0, 0], [1, 0], [2, 0], [1, 1]], [[1, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [0, 1], [0, 2], [1, 1]], [[1, 0], [1, 1], [1, 2], [0, 1]],
  [[0, 0], [1, 0], [1, 1], [2, 1]], [[1, 0], [2, 0], [0, 1], [1, 1]], [[0, 0], [0, 1], [1, 1], [1, 2]], [[1, 0], [1, 1], [0, 1], [0, 2]],
  [[0, 0], [1, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [1, 1], [1, 2]], [[0, 0], [0, 1], [0, 2], [1, 0]], [[0, 0], [1, 1]], [[1, 0], [0, 1]]
];
const BCOLS = ['#ff5d73', '#4cc9f0', '#ffd23f', '#3ddc97', '#a28cff', '#ff9f43', '#f06bd8', '#1f6fe5'];
function blockGame(root, A, G, wood) {
  const { cv, cx, W, H } = A.canvas(root);
  const cell = Math.floor(Math.min((W - 20) / G, (H - 250) / G)), gx = (W - cell * G) / 2, gy = 70;
  const trayY = gy + cell * G + 26, trayH = H - trayY - 10;
  let grid = Array(G * G).fill(null), tray = [], score = 0, combo = 0, drag = null, over = false, fx = [], shake = 0, best = A.best() || 0;
  const fits = (sh, c, r) => sh.every(([x, y]) => { const cc = c + x, rr = r + y; return cc >= 0 && rr >= 0 && cc < G && rr < G && !grid[rr * G + cc]; });
  const canPlace = sh => { for (let r = 0; r < G; r++) for (let c = 0; c < G; c++) if (fits(sh, c, r)) return true; return false; };
  const newPiece = () => ({ sh: SHAPES[Math.random() * SHAPES.length | 0], col: wood ? null : BCOLS[Math.random() * BCOLS.length | 0] });
  const refill = () => { tray = [0, 1, 2].map(newPiece); for (let t = 0; t < 30 && !tray.some(p => canPlace(p.sh)); t++) tray[t % 3] = newPiece(); };
  const dims = sh => [Math.max(...sh.map(p => p[0])) + 1, Math.max(...sh.map(p => p[1])) + 1];
  const slotC = k => [W / 6 + k * W / 3, trayY + trayH / 2];
  const tile = (x, y, s, col, a = 1) => {
    cx.globalAlpha = a;
    if (wood) { const g = cx.createLinearGradient(x, y, x + s, y + s); g.addColorStop(0, '#f2c98a'); g.addColorStop(1, '#c98f4a'); cx.fillStyle = g; cx.beginPath(); cx.roundRect(x + 1, y + 1, s - 2, s - 2, s * .14); cx.fill(); cx.strokeStyle = 'rgba(120,70,20,.35)'; cx.lineWidth = 1; for (let k = 1; k < 3; k++) { cx.beginPath(); cx.moveTo(x + 3, y + s * k / 3); cx.quadraticCurveTo(x + s / 2, y + s * k / 3 + 3, x + s - 3, y + s * k / 3); cx.stroke(); } cx.fillStyle = 'rgba(255,255,255,.25)'; cx.fillRect(x + 2, y + 2, s - 4, s * .12); }
    else { cx.fillStyle = col; cx.beginPath(); cx.roundRect(x + 1, y + 1, s - 2, s - 2, s * .18); cx.fill(); cx.fillStyle = 'rgba(255,255,255,.35)'; cx.beginPath(); cx.roundRect(x + s * .12, y + s * .1, s * .76, s * .22, s * .1); cx.fill(); cx.fillStyle = 'rgba(0,0,0,.2)'; cx.fillRect(x + 2, y + s * .82, s - 4, s * .14); }
    cx.globalAlpha = 1;
  };
  const place = (p, c, r) => {
    p.sh.forEach(([x, y]) => grid[(r + y) * G + c + x] = p.col || '#d9a05a'); score += p.sh.length; A.sfx.tone(420, .05, 'triangle', .07);
    const rows = [], cols = [], boxes = [];
    for (let k = 0; k < G; k++) { if ([...Array(G)].every((_, j) => grid[k * G + j])) rows.push(k); if ([...Array(G)].every((_, j) => grid[j * G + k])) cols.push(k); }
    if (wood) for (let b = 0; b < 9; b++) { const br = (b / 3 | 0) * 3, bc = (b % 3) * 3; let full = true; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) if (!grid[(br + y) * G + bc + x]) full = false; if (full) boxes.push(b); }
    const n = rows.length + cols.length + boxes.length;
    if (n) {
      combo++; const gain = n * 10 * n * Math.max(1, combo); score += gain; const kill = new Set();
      rows.forEach(r2 => { for (let j = 0; j < G; j++) kill.add(r2 * G + j); }); cols.forEach(c2 => { for (let j = 0; j < G; j++) kill.add(j * G + c2); });
      boxes.forEach(b => { const br = (b / 3 | 0) * 3, bc = (b % 3) * 3; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) kill.add((br + y) * G + bc + x); });
      kill.forEach(i => { fx.push({ x: gx + (i % G) * cell, y: gy + (i / G | 0) * cell, col: grid[i], t: .45 }); grid[i] = null; });
      fx.push({ text: n > 1 || combo > 1 ? `${n > 1 ? n + ' linhas! ' : ''}${combo > 1 ? 'Combo x' + combo : ''} +${gain}` : `+${gain}`, t: 1.3, x: W / 2, y: gy + cell * G / 2 });
      A.sfx.good(); A.buzz(n > 1 ? [30, 30, 30] : 25); shake = n > 1 ? .25 : .12;
    } else combo = 0;
    A.score(score + ' pts');
    if (tray.every(q => !q)) refill();
    if (!tray.some(q => q && canPlace(q.sh))) { over = true; A.after(() => { A.sfx.bad(); A.over({ title: 'Sem espaço!', big: score, sub: 'pontos', value: score }); }, 700); }
  };
  const pos = e => { const rc = cv.getBoundingClientRect(); return [e.clientX - rc.left, e.clientY - rc.top]; };
  const anchor = (p, x, y) => { const [w, h] = dims(p.sh); const px = x - w * cell / 2, py = y - h * cell - cell * 1.1; return [px, py, Math.round((px - gx) / cell), Math.round((py - gy) / cell)]; };
  A.on(cv, 'pointerdown', e => { if (over) return; const [x, y] = pos(e); if (y < trayY - 10) return; const k = Math.min(2, Math.floor(x / (W / 3))); if (!tray[k]) return; drag = { k, x, y }; cv.setPointerCapture(e.pointerId); A.sfx.tap(); });
  A.on(cv, 'pointermove', e => { if (!drag) return; [drag.x, drag.y] = pos(e); });
  A.on(window, 'pointerup', () => { if (!drag) return; const p = tray[drag.k]; const [, , c, r] = anchor(p, drag.x, drag.y); if (fits(p.sh, c, r)) { tray[drag.k] = null; place(p, c, r); } else A.sfx.tone(180, .06); drag = null; });
  A.loop(dt => {
    cx.clearRect(0, 0, W, H); cx.save(); if (shake > 0) { shake -= dt; cx.translate((Math.random() - .5) * 8 * shake * 4, (Math.random() - .5) * 8 * shake * 4); }
    cx.fillStyle = wood ? '#3a2414' : '#1a1433'; cx.beginPath(); cx.roundRect(gx - 8, gy - 8, cell * G + 16, cell * G + 16, 14); cx.fill();
    for (let i = 0; i < G * G; i++) { const x = gx + (i % G) * cell, y = gy + (i / G | 0) * cell; if (grid[i]) tile(x, y, cell, grid[i]); else { cx.fillStyle = wood ? (((i % G / 3 | 0) + ((i / G | 0) / 3 | 0)) % 2 ? '#4a2f1a' : '#563821') : '#251d45'; cx.beginPath(); cx.roundRect(x + 1.5, y + 1.5, cell - 3, cell - 3, cell * .15); cx.fill(); } }
    // pré-visualização
    if (drag) { const p = tray[drag.k]; const [px, py, c, r] = anchor(p, drag.x, drag.y); if (fits(p.sh, c, r)) { p.sh.forEach(([x, y]) => tile(gx + (c + x) * cell, gy + (r + y) * cell, cell, p.col || '#d9a05a', .35));
        // mostra linhas que vão sumir
        const tmp = grid.slice(); p.sh.forEach(([x, y]) => tmp[(r + y) * G + c + x] = 1); for (let k = 0; k < G; k++) { if ([...Array(G)].every((_, j) => tmp[k * G + j])) { cx.fillStyle = 'rgba(255,255,255,.18)'; cx.fillRect(gx, gy + k * cell, cell * G, cell); } if ([...Array(G)].every((_, j) => tmp[j * G + k])) { cx.fillStyle = 'rgba(255,255,255,.18)'; cx.fillRect(gx + k * cell, gy, cell, cell * G); } } }
      p.sh.forEach(([x, y]) => tile(px + x * cell, py + y * cell, cell, p.col || '#d9a05a', .95)); }
    tray.forEach((p, k) => { if (!p || (drag && drag.k === k)) return; const [w, h] = dims(p.sh), s = Math.min(cell * .55, (W / 3 - 20) / 5), [sx, sy] = slotC(k); const ok = canPlace(p.sh); p.sh.forEach(([x, y]) => tile(sx - w * s / 2 + x * s, sy - h * s / 2 + y * s, s, p.col || '#d9a05a', ok ? 1 : .35)); });
    fx = fx.filter(f => (f.t -= dt) > 0); fx.forEach(f => { if (f.text) { cx.globalAlpha = Math.min(1, f.t * 2); cx.fillStyle = '#fff'; cx.strokeStyle = 'rgba(0,0,0,.6)'; cx.lineWidth = 4; cx.font = '900 24px Inter'; cx.textAlign = 'center'; const yy = f.y - (1.3 - f.t) * 40; cx.strokeText(f.text, f.x, yy); cx.fillText(f.text, f.x, yy); cx.globalAlpha = 1; } else { const k = f.t / .45, s = cell * (1 + (1 - k) * .4); cx.globalAlpha = k; cx.fillStyle = '#fff'; cx.fillRect(f.x + cell / 2 - s / 2, f.y + cell / 2 - s / 2, s, s); cx.globalAlpha = 1; } });
    cx.restore();
    cx.fillStyle = '#fff'; cx.font = '900 30px Inter'; cx.textAlign = 'center'; cx.fillText(score, W / 2, 46); cx.font = '700 12px Inter'; cx.fillStyle = '#f3dc98'; cx.fillText(`🏆 ${Math.max(best, score)}`, W / 2, 62);
  });
  refill(); A.score('0 pts');
}
R({ id: 'blocos', name: 'Blocos Coloridos', emoji: '🟪', color: '#7a4ae0', cat: 'Ação', desc: 'Complete linhas 8×8', fmt: ptsFmt, start(root, A) { blockGame(root, A, 8, false); } });
R({ id: 'madeira', name: 'Blocos de Madeira', emoji: '🪵', color: '#a0642a', cat: 'Ação', desc: 'Linhas e quadrados 9×9', fmt: ptsFmt, start(root, A) { blockGame(root, A, 9, true); } });

/* ============================ FUSÃO DE NÚMEROS ============================ */
const FCOL = ['#000', '#ff6b8a', '#4cc9f0', '#3ddc97', '#ffd23f', '#a28cff', '#ff9f43', '#f06bd8', '#1f6fe5', '#16c7b5', '#e8384f', '#8ad94a', '#d9b25a', '#ffffff', '#ff3bd4', '#00e0ff', '#ffe066'];
const fval = e => { const v = 2 ** e; return v >= 1e6 ? (v / 1e6 | 0) + 'M' : v >= 1e4 ? (v / 1e3 | 0) + 'K' : String(v); };
R({ id: 'fusao', name: 'Fusão de Números', emoji: '🔢', color: '#16c7b5', cat: 'Ação', desc: 'Solte e junte iguais', fmt: ptsFmt,
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root); const C = 5, RW = 7;
    const cs = Math.floor(Math.min((W - 30) / C, (H - 200) / RW)), gx = (W - cs * C) / 2, gy = 110;
    let cols = [...Array(C)].map(() => []), next = 1, nn = 2, score = 0, busy = false, over = false, maxE = 1, pops = [], hover = -1;
    const pick = () => { const hi = Math.max(1, Math.min(6, maxE - 2)); const r = Math.random(); return 1 + Math.floor(r * r * hi); };
    const cellXY = (c, i) => [gx + c * cs, gy + (RW - 1 - i) * cs];
    const draw = () => {
      cx.clearRect(0, 0, W, H);
      cx.fillStyle = '#1a1433'; cx.beginPath(); cx.roundRect(gx - 8, gy - 8, cs * C + 16, cs * RW + 16, 16); cx.fill();
      for (let c = 0; c < C; c++) { cx.fillStyle = c === hover ? 'rgba(255,255,255,.07)' : (c % 2 ? '#211a40' : '#251d48'); cx.fillRect(gx + c * cs, gy, cs, cs * RW); }
      cols.forEach((col, c) => col.forEach((t, i) => { let [x, y] = cellXY(c, i); if (t.y !== undefined) { t.y += (y - t.y) * .35; y = t.y; } const s = t.pop ? 1 + t.pop * .25 : 1; if (t.pop) t.pop = Math.max(0, t.pop - .08); blk(x, y, cs, t.e, s); }));
      const [nx] = cellXY(2, 0); cx.fillStyle = '#cfc6ea'; cx.font = '700 12px Inter'; cx.textAlign = 'center'; cx.fillText('PRÓXIMO', W / 2, 30); blk(W / 2 - cs * .4, 38, cs * .8, next, 1); blk(W / 2 + cs * .55, 46, cs * .55, nn, 1, .5);
      cx.textAlign = 'left'; cx.fillStyle = '#fff'; cx.font = '900 24px Inter'; cx.fillText(score, 16, 50); cx.font = '700 11px Inter'; cx.fillStyle = '#f3dc98'; cx.fillText('🏆 ' + Math.max(A.best() || 0, score), 16, 68);
      pops = pops.filter(p => (p.t -= 1 / 60) > 0); pops.forEach(p => { cx.globalAlpha = Math.min(1, p.t * 2); cx.fillStyle = '#fff'; cx.font = '900 18px Inter'; cx.textAlign = 'center'; cx.fillText(p.s, p.x, p.y - (1 - p.t) * 30); cx.globalAlpha = 1; });
    };
    const blk = (x, y, s, e, k = 1, a = 1) => { cx.save(); cx.globalAlpha = a; cx.translate(x + s / 2, y + s / 2); cx.scale(k, k); const col = FCOL[e % FCOL.length]; cx.fillStyle = col; cx.beginPath(); cx.roundRect(-s / 2 + 3, -s / 2 + 3, s - 6, s - 6, s * .2); cx.fill(); cx.fillStyle = 'rgba(255,255,255,.3)'; cx.beginPath(); cx.roundRect(-s / 2 + 7, -s / 2 + 6, s - 14, s * .22, s * .1); cx.fill(); cx.fillStyle = e === 13 || e === 4 || e === 16 ? '#2a1a04' : '#fff'; const t = fval(e); cx.font = `900 ${s * (t.length > 3 ? .28 : .38)}px Inter`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(t, 0, 2); cx.textBaseline = 'alphabetic'; cx.restore(); };
    const settle = (q) => {
      // q: lista de [c,i] a verificar; faz uma fusão por passo para animar
      while (q.length) {
        const [c, i] = q.shift(); const t = cols[c][i]; if (!t) continue; const e = t.e;
        const nb = []; if (c > 0 && cols[c - 1][i] && cols[c - 1][i].e === e) nb.push([c - 1, i]); if (c < C - 1 && cols[c + 1][i] && cols[c + 1][i].e === e) nb.push([c + 1, i]); if (i > 0 && cols[c][i - 1].e === e) nb.push([c, i - 1]);
        if (!nb.length) continue;
        const ne = e + nb.length; t.e = ne; t.pop = 1; maxE = Math.max(maxE, ne); const gain = 2 ** ne; score += gain; const [px, py] = cellXY(c, i); pops.push({ x: px + cs / 2, y: py, t: 1, s: '+' + gain });
        A.sfx.tone(300 + ne * 50, .08, 'triangle', .08); A.buzz(15);
        const touched = new Set([c]); nb.sort((a, b) => b[1] - a[1]).forEach(([nc, ni]) => { cols[nc].splice(ni, 1); touched.add(nc); });
        const nq = []; touched.forEach(tc => cols[tc].forEach((_, k) => nq.push([tc, k])));
        A.score(score + ' pts'); return A.after(() => settle(nq), 170);
      }
      busy = false;
      if (cols.every(c => c.length >= RW)) { over = true; A.after(() => A.over({ title: 'Sem espaço!', big: score, sub: `maior bloco: ${fval(maxE)}`, value: score }), 500); }
    };
    const drop = c => {
      if (busy || over) return; if (cols[c].length >= RW) { A.buzz(30); A.sfx.tone(160, .08); return; }
      busy = true; const t = { e: next, y: gy - cs }; cols[c].push(t); next = nn; nn = pick(); A.sfx.tap(); A.after(() => settle([[c, cols[c].length - 1]]), 140);
    };
    const colAt = e => { const rc = cv.getBoundingClientRect(); const x = e.clientX - rc.left; const c = Math.floor((x - gx) / cs); return c >= 0 && c < C ? c : -1; };
    A.on(cv, 'pointermove', e => hover = colAt(e)); A.on(cv, 'pointerdown', e => { const c = colAt(e); hover = c; if (c >= 0) drop(c); });
    A.loop(draw);
  } });

/* ============================ CORRIDA 3D ============================ */
R({ id: 'corrida', name: 'Corrida 3D', emoji: '🏎️', color: '#e8384f', cat: 'Ação', desc: 'Desvie e chegue longe', fmt: v => v + ' m',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root);
    const SEG = 200, RW = 2000, CAMH = 1000, DEPTH = .84, DRAW = 160, LANES = 3;
    const segs = []; const ease = (a, b, k) => a + (b - a) * ((-Math.cos(k * Math.PI) / 2) + .5);
    const addRoad = (enter, hold, leave, curve, hill) => { const y0 = segs.length ? segs[segs.length - 1].y1 : 0, y1 = y0 + hill * SEG; const n = enter + hold + leave; for (let i = 0; i < n; i++) { const c = i < enter ? ease(0, curve, i / enter) : i < enter + hold ? curve : ease(curve, 0, (i - enter - hold) / leave); const yy = ease(y0, y1, i / n), yy2 = ease(y0, y1, (i + 1) / n); segs.push({ i: segs.length, curve: c, y0: yy, y1: yy2, cars: [], coin: null }); } };
    for (let k = 0; k < 40; k++) { const t = Math.random(); if (t < .25) addRoad(20, 40, 20, 0, 0); else if (t < .6) addRoad(25, 40 + Math.random() * 40 | 0, 25, (Math.random() < .5 ? -1 : 1) * (2 + Math.random() * 4), (Math.random() - .5) * 40); else addRoad(30, 30, 30, (Math.random() - .5) * 3, (Math.random() < .5 ? -1 : 1) * (20 + Math.random() * 40)); }
    const last = segs[segs.length - 1].y1; addRoad(50, 50, 50, 0, -last / SEG);
    const N = segs.length, LEN = N * SEG;
    const cars = []; for (let k = 0; k < 28; k++) { const z = 3000 + Math.random() * (LEN - 6000); cars.push({ z, x: [-.66, 0, .66][Math.random() * 3 | 0], sp: 3000 + Math.random() * 3500, col: ['#2f7bff', '#ffd23f', '#3ddc97', '#a28cff', '#ffffff', '#ff9f43'][k % 6] }); }
    for (let k = 0; k < N; k += 7) if (Math.random() < .55) segs[k].coin = { x: [-.66, 0, .66][Math.random() * 3 | 0], got: false };
    let pos = 0, speed = 0, px = 0, time = 40, dist = 0, coins = 0, over = false, steer = 0, keys = {}, crashT = 0, nextCP = 6000, cpMsg = 0, started = false;
    const MAX = SEG * 60, ACC = MAX / 4, OFF = -MAX / 2, OFFMAX = MAX / 4;
    const touches = new Map();
    A.on(cv, 'pointerdown', e => { started = true; touches.set(e.pointerId, e.clientX < W / 2 ? -1 : 1); });
    A.on(cv, 'pointermove', e => { if (touches.has(e.pointerId)) touches.set(e.pointerId, e.clientX < W / 2 ? -1 : 1); });
    A.on(window, 'pointerup', e => touches.delete(e.pointerId)); A.on(window, 'pointercancel', e => touches.delete(e.pointerId));
    A.on(window, 'keydown', e => { keys[e.key] = 1; started = true; }); A.on(window, 'keyup', e => { keys[e.key] = 0; });
    const seg = z => segs[Math.floor(z / SEG) % N];
    const proj = (wx, wy, wz, camX, camY, camZ) => { const z = wz - camZ; const s = DEPTH / z; return { x: Math.round(W / 2 + s * (wx - camX) * W / 2), y: Math.round(H / 2 - s * (wy - camY) * H / 2), w: Math.round(s * RW * W / 2), s }; };
    const poly = (x1, y1, w1, x2, y2, w2, col) => { cx.fillStyle = col; cx.beginPath(); cx.moveTo(x1 - w1, y1); cx.lineTo(x2 - w2, y2); cx.lineTo(x2 + w2, y2); cx.lineTo(x1 + w1, y1); cx.fill(); };
    const drawCar = (x, y, w, col, me) => { const h = w * .55; cx.fillStyle = 'rgba(0,0,0,.35)'; cx.beginPath(); cx.ellipse(x, y, w * .55, h * .12, 0, 0, 7); cx.fill();
      cx.fillStyle = '#111'; cx.fillRect(x - w * .5, y - h * .32, w * .16, h * .32); cx.fillRect(x + w * .34, y - h * .32, w * .16, h * .32);
      cx.fillStyle = col; cx.beginPath(); cx.roundRect(x - w * .48, y - h * .78, w * .96, h * .56, w * .08); cx.fill(); cx.beginPath(); cx.roundRect(x - w * .32, y - h * 1.08, w * .64, h * .4, w * .1); cx.fill();
      cx.fillStyle = 'rgba(120,200,255,.85)'; cx.fillRect(x - w * .27, y - h * 1.02, w * .54, h * .26); cx.fillStyle = me ? '#ff3b3b' : '#ffb3b3'; cx.fillRect(x - w * .44, y - h * .62, w * .14, h * .12); cx.fillRect(x + w * .3, y - h * .62, w * .14, h * .12); cx.fillStyle = 'rgba(0,0,0,.25)'; cx.fillRect(x - w * .48, y - h * .36, w * .96, h * .12); };
    A.loop(dt => {
      if (!over && started) {
        let st = keys.ArrowLeft ? -1 : keys.ArrowRight ? 1 : 0; touches.forEach(v => st += v); st = Math.max(-1, Math.min(1, st)); steer += (st - steer) * Math.min(1, dt * 10);
        const sp = speed / MAX, sg = seg(pos + 300);
        px += steer * dt * 2.2 * sp; px -= dt * 2 * sp * sp * sg.curve * .06;
        speed += ACC * dt * (crashT > 0 ? -1 : 1); if (Math.abs(px) > 1 && speed > OFFMAX) speed += OFF * dt; speed = Math.max(0, Math.min(MAX, speed)); px = Math.max(-2.2, Math.min(2.2, px));
        crashT -= dt; pos = (pos + speed * dt) % LEN; dist += speed * dt / 100; time -= dt;
        for (const c of cars) { c.z = (c.z + c.sp * dt) % LEN; const dz = (c.z - pos + LEN) % LEN; if (dz < 260 && dz > 60 && Math.abs(c.x - px) < .5 && crashT <= 0) { crashT = .6; speed = Math.min(speed, c.sp * .5); A.sfx.bad(); A.buzz(120); } }
        const s0 = seg(pos + 200); if (s0.coin && !s0.coin.got && Math.abs(s0.coin.x - px) < .4) { s0.coin.got = true; coins++; time += 1; A.sfx.tone(1200, .07, 'square', .05); }
        if (dist * 100 > nextCP) { nextCP += 6000 + nextCP * .1; time += 12; cpMsg = 2; A.sfx.good(); }
        if (time <= 0) { time = 0; over = true; A.sfx.bad(); A.after(() => A.over({ title: 'Acabou o tempo!', big: Math.round(dist) + ' m', sub: `🪙 ${coins} moedas`, value: Math.round(dist) }), 400); }
      }
      // céu e montanhas
      const sg = cx.createLinearGradient(0, 0, 0, H / 2); sg.addColorStop(0, '#3a6ff7'); sg.addColorStop(1, '#ffb38a'); cx.fillStyle = sg; cx.fillRect(0, 0, W, H);
      const off = (pos / LEN * 4000) % W; cx.fillStyle = '#6a4fa0'; for (let k = -1; k < 3; k++) { const bx = k * W - off * .2; cx.beginPath(); cx.moveTo(bx, H / 2); for (let t = 0; t <= 8; t++) cx.lineTo(bx + t * W / 8, H / 2 - 40 - Math.abs(Math.sin(t * 1.7 + k)) * 60); cx.lineTo(bx + W, H / 2); cx.fill(); }
      cx.fillStyle = '#3d2f70'; for (let k = -1; k < 3; k++) { const bx = k * W - off * .5; cx.beginPath(); cx.moveTo(bx, H / 2); for (let t = 0; t <= 6; t++) cx.lineTo(bx + t * W / 6, H / 2 - 20 - Math.abs(Math.cos(t * 2.3 + k)) * 40); cx.lineTo(bx + W, H / 2); cx.fill(); }
      // estrada
      const base = seg(pos), bp = (pos % SEG) / SEG, pS = seg(pos + 200); const camY = CAMH + pS.y0 + (pS.y1 - pS.y0) * bp; let x = 0, dx = -base.curve * bp, maxy = H; const sprites = [];
      for (let n = 0; n < DRAW; n++) {
        const s = segs[(base.i + n) % N], looped = s.i < base.i, z0 = n * SEG - (pos % SEG) + 1, z1 = z0 + SEG;
        const p1 = proj(-x, s.y0, z0, px * RW, camY, 0), p2 = proj(-x - dx, s.y1, z1, px * RW, camY, 0); x += dx; dx += s.curve;
        if (z0 <= DEPTH || p2.y >= maxy || p2.y >= p1.y) { if (n > 0 && p2.y < maxy) {} continue; }
        const alt = Math.floor(s.i / 3) % 2;
        cx.fillStyle = alt ? '#4fa84a' : '#45983f'; cx.fillRect(0, p2.y, W, p1.y - p2.y);
        poly(p1.x, p1.y, p1.w * 1.15, p2.x, p2.y, p2.w * 1.15, alt ? '#fff' : '#d3263b');
        poly(p1.x, p1.y, p1.w, p2.x, p2.y, p2.w, alt ? '#6b6b78' : '#646472');
        if (alt) for (const l of [-1 / 3, 1 / 3]) poly(p1.x + p1.w * l * 2, p1.y, p1.w * .02, p2.x + p2.w * l * 2, p2.y, p2.w * .02, '#fff');
        maxy = p2.y;
        if (s.coin && !s.coin.got) sprites.push({ t: 'coin', x: p1.x + p1.w * s.coin.x, y: p1.y, w: p1.w, n });
        for (const c of cars) { const dz = (c.z - pos + LEN) % LEN; if (Math.floor(dz / SEG) === n) { const k = (dz % SEG) / SEG; sprites.push({ t: 'car', x: p1.x + (p2.x - p1.x) * k + (p1.w + (p2.w - p1.w) * k) * c.x, y: p1.y + (p2.y - p1.y) * k, w: (p1.w + (p2.w - p1.w) * k) * .5, col: c.col, n, clip: maxy }); } }
      }
      sprites.sort((a, b) => b.n - a.n).forEach(s => { if (s.t === 'coin') { const r = s.w * .08; cx.fillStyle = '#ffd23f'; cx.beginPath(); cx.ellipse(s.x, s.y - r * 2, r * Math.abs(Math.sin(performance.now() / 200)) + 1, r, 0, 0, 7); cx.fill(); } else drawCar(s.x, s.y, s.w, s.col); });
      // carro do jogador
      const bob = crashT > 0 ? Math.sin(performance.now() / 30) * 4 : Math.sin(performance.now() / 90) * (speed / MAX);
      cx.save(); cx.translate(W / 2, H - 40 + bob); cx.rotate(steer * .06); drawCar(0, 0, Math.min(W * .32, 150), '#e8384f', true); cx.restore();
      // painel
      cx.fillStyle = 'rgba(0,0,0,.45)'; cx.beginPath(); cx.roundRect(10, 10, W - 20, 46, 14); cx.fill(); cx.fillStyle = '#fff'; cx.font = '800 15px Inter'; cx.textAlign = 'left'; cx.fillText(`⏱️ ${Math.ceil(time)}s`, 22, 39); cx.textAlign = 'center'; cx.fillText(`${Math.round(dist)} m`, W / 2, 39); cx.textAlign = 'right'; cx.fillText(`${Math.round(speed / MAX * 240)} km/h · 🪙${coins}`, W - 22, 39);
      if (time < 10 && !over) { cx.fillStyle = `rgba(255,60,60,${.3 + Math.sin(performance.now() / 120) * .2})`; cx.fillRect(10, 10, W - 20, 46); }
      if (cpMsg > 0) { cpMsg -= dt; cx.fillStyle = '#ffd23f'; cx.font = '900 30px Inter'; cx.textAlign = 'center'; cx.fillText('CHECKPOINT +12s', W / 2, H * .3); }
      if (!started) { cx.fillStyle = 'rgba(0,0,0,.55)'; cx.beginPath(); cx.roundRect(W / 2 - 150, H * .3 - 40, 300, 84, 16); cx.fill(); cx.fillStyle = '#fff'; cx.font = '900 20px Inter'; cx.textAlign = 'center'; cx.fillText('Toque para acelerar!', W / 2, H * .3 - 6); cx.font = '600 13px Inter'; cx.fillText('Segure à esquerda ou à direita para virar', W / 2, H * .3 + 20); }
    });
  } });

/* ============================ ARENA DAS COBRAS ============================ */
R({ id: 'cobras', name: 'Arena das Cobras', emoji: '🐍', color: '#3ddc97', cat: 'Ação', desc: 'Cresça e cerque os rivais', fmt: v => v + ' de tamanho',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root);
    const WR = 1600, SP = 9; // raio do mundo e espaço entre gomos
    const NAMES = ['Faísca', 'Neon', 'Jiboia', 'Pipoca', 'Trovão', 'Mamba', 'Kiwi', 'Zigue', 'Tufão', 'Sombra'];
    const HUES = [0, 30, 55, 120, 180, 210, 260, 290, 320, 160];
    const food = []; const addFood = (x, y, v = 1, h) => food.push({ x, y, v, h: h ?? Math.random() * 360, r: 3 + v * 1.4 });
    const rpt = () => { const a = Math.random() * 7, d = Math.sqrt(Math.random()) * WR * .95; return [Math.cos(a) * d, Math.sin(a) * d]; };
    for (let i = 0; i < 700; i++) addFood(...rpt());
    const mk = (name, hue, ai) => { const [x, y] = rpt(), a = Math.random() * 7; const s = { name, hue, ai, x, y, a, ta: a, len: 12, pts: [], boost: false, dead: false, score: 10, think: 0 }; for (let i = 0; i < s.len; i++) s.pts.push([x - Math.cos(a) * i * SP, y - Math.sin(a) * i * SP]); return s; };
    const me = mk('Você', 45, false); me.x = 0; me.y = 0; me.pts = me.pts.map((_, i) => [-i * SP, 0]);
    let snakes = [me]; for (let i = 0; i < 10; i++) snakes.push(mk(NAMES[i], HUES[i], true));
    let touch = null, boostBtn = false, over = false, cam = { x: 0, y: 0 }, zoom = 1;
    const bb = { x: W - 60, y: H - 80, r: 38 };
    A.on(cv, 'pointerdown', e => { const rc = cv.getBoundingClientRect(), x = e.clientX - rc.left, y = e.clientY - rc.top; if (Math.hypot(x - bb.x, y - bb.y) < bb.r + 10) { boostBtn = e.pointerId; return; } touch = { id: e.pointerId, x, y }; });
    A.on(cv, 'pointermove', e => { const rc = cv.getBoundingClientRect(); if (touch && touch.id === e.pointerId) { touch.x = e.clientX - rc.left; touch.y = e.clientY - rc.top; } });
    A.on(window, 'pointerup', e => { if (boostBtn === e.pointerId) boostBtn = false; });
    const radius = s => Math.min(16, 7 + s.len * .06);
    const kill = s => { s.dead = true; s.pts.forEach((p, i) => { if (i % 2 === 0) addFood(p[0] + (Math.random() - .5) * 10, p[1] + (Math.random() - .5) * 10, 2, s.hue); }); if (s === me) { over = true; A.sfx.bad(); A.buzz(200); A.after(() => A.over({ title: 'Você foi cercado!', big: Math.round(me.len), sub: 'de tamanho', value: Math.round(me.len) }), 900); } else if (!over) { A.sfx.pop(); A.after(() => { if (!over) snakes.push(mk(s.name, s.hue, true)); }, 3000); } };
    A.loop(dt => {
      if (!over && touch) me.ta = Math.atan2(touch.y - H / 2, touch.x - W / 2);
      me.boost = !!boostBtn && me.len > 14;
      for (const s of snakes) {
        if (s.dead) continue;
        if (s.ai && (s.think -= dt) <= 0) { s.think = .15 + Math.random() * .2; let bx = null, bd = 1e9; for (const f of food) { const d = (f.x - s.x) ** 2 + (f.y - s.y) ** 2; if (d < bd && d < 260000) { bd = d; bx = f; } } if (bx) s.ta = Math.atan2(bx.y - s.y, bx.x - s.x); else s.ta += (Math.random() - .5) * 1.5;
          // desvia de corpos à frente
          const lx = s.x + Math.cos(s.a) * 60, ly = s.y + Math.sin(s.a) * 60; for (const o of snakes) { if (o.dead) continue; for (let i = o === s ? 8 : 0; i < o.pts.length; i += 3) { const p = o.pts[i]; if ((p[0] - lx) ** 2 + (p[1] - ly) ** 2 < 900) { s.ta = s.a + (Math.random() < .5 ? 1.6 : -1.6); break; } } }
          if (Math.hypot(s.x, s.y) > WR * .85) s.ta = Math.atan2(-s.y, -s.x);
          s.boost = s.len > 30 && Math.random() < .04 ? true : s.boost && Math.random() < .9; }
        let d = s.ta - s.a; while (d > Math.PI) d -= 7 * 0 + Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; s.a += Math.max(-4 * dt, Math.min(4 * dt, d));
        const sp = (s.boost ? 260 : 140) * dt; s.x += Math.cos(s.a) * sp; s.y += Math.sin(s.a) * sp;
        if (s.boost) { s.len -= dt * 3; if (Math.random() < dt * 8) { const t = s.pts[s.pts.length - 1]; addFood(t[0], t[1], 1, s.hue); } }
        // gomos seguem a cabeça
        s.pts[0] = [s.x, s.y]; for (let i = 1; i < s.pts.length; i++) { const p = s.pts[i], q = s.pts[i - 1], dx = p[0] - q[0], dy = p[1] - q[1], dd = Math.hypot(dx, dy); if (dd > SP) { p[0] = q[0] + dx / dd * SP; p[1] = q[1] + dy / dd * SP; } }
        const want = Math.round(s.len); while (s.pts.length < want) s.pts.push(s.pts[s.pts.length - 1].slice()); while (s.pts.length > want && s.pts.length > 5) s.pts.pop();
        if (Math.hypot(s.x, s.y) > WR) { kill(s); continue; }
        const r = radius(s);
        for (let i = food.length - 1; i >= 0; i--) { const f = food[i]; if ((f.x - s.x) ** 2 + (f.y - s.y) ** 2 < (r + f.r + 6) ** 2) { s.len += f.v * .5; food.splice(i, 1); if (s === me) A.sfx.tone(600 + Math.random() * 300, .03, 'sine', .03); } }
      }
      // colisões cabeça x corpo
      for (const s of snakes) { if (s.dead) continue; const r = radius(s); for (const o of snakes) { if (o === s || o.dead) continue; const ro = radius(o); for (let i = 0; i < o.pts.length; i += 1) { const p = o.pts[i]; if ((p[0] - s.x) ** 2 + (p[1] - s.y) ** 2 < (r * .7 + ro * .8) ** 2) { kill(s); break; } } if (s.dead) break; } }
      snakes = snakes.filter(s => !s.dead || s === me);
      while (food.length < 650) addFood(...rpt());
      // câmera
      if (!me.dead) { cam.x += (me.x - cam.x) * .15; cam.y += (me.y - cam.y) * .15; zoom += (Math.max(.6, 1 - me.len / 600) - zoom) * .02; }
      cx.fillStyle = '#0c0a18'; cx.fillRect(0, 0, W, H);
      cx.save(); cx.translate(W / 2, H / 2); cx.scale(zoom, zoom); cx.translate(-cam.x, -cam.y);
      const g = 60; cx.strokeStyle = 'rgba(255,255,255,.05)'; cx.lineWidth = 1; const x0 = Math.floor((cam.x - W / zoom) / g) * g, y0 = Math.floor((cam.y - H / zoom) / g) * g;
      cx.beginPath(); for (let x = x0; x < cam.x + W / zoom; x += g) { cx.moveTo(x, cam.y - H / zoom); cx.lineTo(x, cam.y + H / zoom); } for (let y = y0; y < cam.y + H / zoom; y += g) { cx.moveTo(cam.x - W / zoom, y); cx.lineTo(cam.x + W / zoom, y); } cx.stroke();
      cx.strokeStyle = '#e8384f'; cx.lineWidth = 6; cx.beginPath(); cx.arc(0, 0, WR, 0, 7); cx.stroke();
      const vis = (x, y, m) => Math.abs(x - cam.x) < W / zoom / 2 + m && Math.abs(y - cam.y) < H / zoom / 2 + m;
      for (const f of food) { if (!vis(f.x, f.y, 10)) continue; cx.fillStyle = `hsl(${f.h},90%,60%)`; cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 7); cx.fill(); }
      for (const s of snakes) { if (s.dead) continue; const r = radius(s);
        for (let i = s.pts.length - 1; i >= 0; i--) { const p = s.pts[i]; if (!vis(p[0], p[1], 30)) continue; cx.fillStyle = `hsl(${s.hue},${s.boost ? 100 : 80}%,${(i % 6 < 3 ? 55 : 45)}%)`; cx.beginPath(); cx.arc(p[0], p[1], r, 0, 7); cx.fill(); }
        if (vis(s.x, s.y, 40)) { const ex = Math.cos(s.a), ey = Math.sin(s.a); [-1, 1].forEach(sd => { const ox = s.x + ex * r * .4 - ey * r * .45 * sd, oy = s.y + ey * r * .4 + ex * r * .45 * sd; cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(ox, oy, r * .35, 0, 7); cx.fill(); cx.fillStyle = '#000'; cx.beginPath(); cx.arc(ox + ex * r * .12, oy + ey * r * .12, r * .18, 0, 7); cx.fill(); });
          cx.fillStyle = 'rgba(255,255,255,.75)'; cx.font = '700 11px Inter'; cx.textAlign = 'center'; cx.fillText(s.name, s.x, s.y - r - 8); } }
      cx.restore();
      // placar e minimapa
      const top = snakes.filter(s => !s.dead).sort((a, b) => b.len - a.len).slice(0, 5);
      cx.fillStyle = 'rgba(0,0,0,.4)'; cx.beginPath(); cx.roundRect(W - 140, 10, 130, 22 + top.length * 16, 10); cx.fill(); cx.font = '700 11px Inter'; cx.textAlign = 'left';
      top.forEach((s, i) => { cx.fillStyle = s === me ? '#ffd23f' : '#fff'; cx.fillText(`${i + 1}. ${s.name}`, W - 130, 28 + i * 16); cx.textAlign = 'right'; cx.fillText(Math.round(s.len), W - 18, 28 + i * 16); cx.textAlign = 'left'; });
      const mr = 40, mx = 54, my = H - 60; cx.fillStyle = 'rgba(0,0,0,.4)'; cx.beginPath(); cx.arc(mx, my, mr, 0, 7); cx.fill(); cx.strokeStyle = 'rgba(232,56,79,.6)'; cx.lineWidth = 2; cx.stroke();
      snakes.forEach(s => { if (s.dead) return; cx.fillStyle = s === me ? '#ffd23f' : 'rgba(255,255,255,.4)'; cx.beginPath(); cx.arc(mx + s.x / WR * mr, my + s.y / WR * mr, s === me ? 3.5 : 2, 0, 7); cx.fill(); });
      cx.fillStyle = boostBtn ? 'rgba(255,210,63,.6)' : 'rgba(255,255,255,.15)'; cx.beginPath(); cx.arc(bb.x, bb.y, bb.r, 0, 7); cx.fill(); cx.fillStyle = '#fff'; cx.font = '900 13px Inter'; cx.textAlign = 'center'; cx.fillText('⚡ TURBO', bb.x, bb.y + 5);
      cx.fillStyle = '#fff'; cx.font = '800 16px Inter'; cx.textAlign = 'left'; cx.fillText(`🐍 ${Math.round(me.len)}`, 14, 30);
      if (!touch) { cx.fillStyle = 'rgba(0,0,0,.5)'; cx.beginPath(); cx.roundRect(W / 2 - 150, H * .25 - 30, 300, 56, 14); cx.fill(); cx.fillStyle = '#fff'; cx.font = '800 14px Inter'; cx.textAlign = 'center'; cx.fillText('Toque e arraste para guiar a cobra', W / 2, H * .25 - 4); cx.font = '600 12px Inter'; cx.fillText('Faça os rivais baterem no seu corpo!', W / 2, H * .25 + 16); }
      A.score(Math.round(me.len) + '');
    });
  } });
})();
