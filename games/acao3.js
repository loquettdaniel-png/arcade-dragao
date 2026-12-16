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
  const SW = SHAPES.map(sh => sh.length <= 3 ? [3, 1, .5][A.d] : sh.length >= 5 ? [.3, 1, 1.7][A.d] : 1), SWT = SW.reduce((a, b) => a + b, 0);
  const pickSh = () => { let r = Math.random() * SWT; for (let i = 0; i < SHAPES.length; i++) { r -= SW[i]; if (r <= 0) return SHAPES[i]; } return SHAPES[0]; };
  const newPiece = () => ({ sh: pickSh(), col: wood ? null : BCOLS[Math.random() * BCOLS.length | 0] });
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
    const pick = () => { const hi = Math.max(1, Math.min(6, maxE - 2)); const r = Math.random() ** [3, 2, 1.25][A.d]; return 1 + Math.floor(r * hi); };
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
    const cars = []; for (let k = 0; k < [16, 28, 40][A.d]; k++) { const z = 3000 + Math.random() * (LEN - 6000); cars.push({ z, x: [-.66, 0, .66][Math.random() * 3 | 0], sp: 3000 + Math.random() * 3500, col: ['#2f7bff', '#ffd23f', '#3ddc97', '#a28cff', '#ffffff', '#ff9f43'][k % 6] }); }
    for (let k = 0; k < N; k += 7) if (Math.random() < .55) segs[k].coin = { x: [-.66, 0, .66][Math.random() * 3 | 0], got: false };
    const CPB = [15, 12, 9][A.d];
    let pos = 0, speed = 0, px = 0, time = [55, 40, 30][A.d], dist = 0, coins = 0, over = false, steer = 0, keys = {}, crashT = 0, nextCP = 6000, cpMsg = 0, started = false;
    const MAX = SEG * 60, ACC = MAX / 4, OFF = -MAX / 2, OFFMAX = MAX / 4;
    const touches = new Map();
    A.on(cv, 'pointerdown', e => { started = true; touches.set(e.pointerId, e.clientX < W / 2 ? -1 : 1); });
    A.on(cv, 'pointermove', e => { if (touches.has(e.pointerId)) touches.set(e.pointerId, e.clientX < W / 2 ? -1 : 1); });
    A.on(window, 'pointerup', e => touches.delete(e.pointerId)); A.on(window, 'pointercancel', e => touches.delete(e.pointerId));
    A.on(window, 'keydown', e => { keys[e.key] = 1; started = true; }); A.on(window, 'keyup', e => { keys[e.key] = 0; });
    const seg = z => segs[Math.floor(z / SEG) % N];
    const proj = (wx, wy, wz, camX, camY, camZ) => { const z = wz - camZ; const s = DEPTH / z; return { x: Math.round(W / 2 + s * (wx - camX) * W / 2), y: Math.round(H / 2 - s * (wy - camY) * H / 2), w: Math.round(s * RW * W / 2), s }; };
    const poly = (x1, y1, w1, x2, y2, w2, col) => { cx.fillStyle = col; cx.beginPath(); cx.moveTo(x1 - w1, y1); cx.lineTo(x2 - w2, y2); cx.lineTo(x2 + w2, y2); cx.lineTo(x1 + w1, y1); cx.fill(); };
    // ---------- desenhos prontos (feitos uma vez, depois só copiados = sem lag) ----------
    const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
    const shade = (c, k) => { const [r, g, b] = hex(c); const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); return `rgb(${f(r)},${f(g)},${f(b)})`; };
    const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
    const rrp = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
    function carSprite(col, kind) {
      const [c, g] = mkc(320, 230), B = 230; // carro visto de trás
      g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(160, B - 12, 158, 14, 0, 0, 7); g.fill();
      const tire = x => { rrp(g, x, B - 88, 50, 76, 12); const tg = g.createLinearGradient(x, 0, x + 50, 0); tg.addColorStop(0, '#0b0b0b'); tg.addColorStop(.5, '#2a2a2a'); tg.addColorStop(1, '#0b0b0b'); g.fillStyle = tg; g.fill(); g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 2; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(x + 6, B - 80 + k * 12); g.lineTo(x + 44, B - 80 + k * 12); g.stroke(); } };
      tire(16); tire(254);
      const tall = kind === 'suv' ? 26 : kind === 'sedan' ? 10 : 0;
      if (kind === 'truck') {
        const bg = g.createLinearGradient(0, 0, 320, 0); bg.addColorStop(0, shade(col, -.25)); bg.addColorStop(.5, shade(col, .1)); bg.addColorStop(1, shade(col, -.3));
        rrp(g, 8, 4, 304, B - 54, 8); g.fillStyle = bg; g.fill(); g.strokeStyle = shade(col, -.45); g.lineWidth = 3; g.beginPath(); g.moveTo(160, 10); g.lineTo(160, B - 56); g.stroke();
        for (const xx of [24, 176]) { g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; g.strokeRect(xx, 20, 120, B - 90); }
        g.fillStyle = '#999'; [70, 110, 210, 250].forEach(xx => g.fillRect(xx, 60, 6, 70)); g.fillStyle = '#e8eef5'; g.font = '900 26px Inter'; g.textAlign = 'center'; g.fillText('DRAGÃO', 160, 46);
        rrp(g, 4, B - 54, 312, 24, 6); g.fillStyle = '#2b2b30'; g.fill();
        for (const xx of [14, 270]) { rrp(g, xx, B - 50, 36, 14, 4); g.fillStyle = '#ff2a2a'; g.fill(); rrp(g, xx + 4, B - 47, 28, 5, 2); g.fillStyle = '#ffb3b3'; g.fill(); }
        rrp(g, 128, B - 52, 64, 18, 3); g.fillStyle = '#f2f2f2'; g.fill(); return c;
      }
      // para-choque / difusor
      rrp(g, 6, B - 92, 308, 64, 18); const lg = g.createLinearGradient(0, B - 92, 0, B - 28); lg.addColorStop(0, shade(col, -.15)); lg.addColorStop(1, shade(col, -.55)); g.fillStyle = lg; g.fill();
      rrp(g, 40, B - 52, 240, 24, 8); g.fillStyle = '#17171b'; g.fill();
      if (kind === 'sport') { for (let k = 0; k < 7; k++) { g.fillStyle = '#2a2a30'; g.fillRect(70 + k * 28, B - 52, 6, 24); } for (const xx of [92, 228]) { g.fillStyle = '#9aa0a8'; g.beginPath(); g.ellipse(xx, B - 38, 14, 9, 0, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.ellipse(xx, B - 38, 10, 6, 0, 0, 7); g.fill(); } }
      // tampa traseira
      g.beginPath(); g.moveTo(12, B - 88); g.quadraticCurveTo(10, B - 132 - tall, 40, B - 140 - tall); g.lineTo(280, B - 140 - tall); g.quadraticCurveTo(310, B - 132 - tall, 308, B - 88); g.closePath();
      const bg = g.createLinearGradient(0, B - 140 - tall, 0, B - 88); bg.addColorStop(0, shade(col, .35)); bg.addColorStop(.35, col); bg.addColorStop(1, shade(col, -.3)); g.fillStyle = bg; g.fill();
      // cabine e vidro
      const top = B - 205 - tall * 2, cb = B - 138 - tall;
      g.beginPath(); g.moveTo(58, cb); g.quadraticCurveTo(76, top + 10, 100, top); g.lineTo(220, top); g.quadraticCurveTo(244, top + 10, 262, cb); g.closePath(); const cg = g.createLinearGradient(0, top, 0, cb); cg.addColorStop(0, shade(col, .2)); cg.addColorStop(1, shade(col, -.2)); g.fillStyle = cg; g.fill();
      g.beginPath(); g.moveTo(74, cb - 4); g.quadraticCurveTo(88, top + 16, 106, top + 9); g.lineTo(214, top + 9); g.quadraticCurveTo(232, top + 16, 246, cb - 4); g.closePath();
      const gg = g.createLinearGradient(0, top, 0, cb); gg.addColorStop(0, '#1d2836'); gg.addColorStop(1, '#0b1018'); g.fillStyle = gg; g.fill();
      g.save(); g.clip(); g.fillStyle = 'rgba(160,210,255,.22)'; g.beginPath(); g.moveTo(110, top); g.lineTo(150, top); g.lineTo(110, cb); g.lineTo(70, cb); g.fill(); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(160, top, 18, 80); g.restore();
      if (kind === 'sport') { // aerofólio
        g.fillStyle = '#16161a'; g.fillRect(70, cb - 18, 8, 22); g.fillRect(242, cb - 18, 8, 22); rrp(g, 22, cb - 28, 276, 13, 5); const sg = g.createLinearGradient(0, cb - 28, 0, cb - 15); sg.addColorStop(0, '#3a3a42'); sg.addColorStop(1, '#0e0e12'); g.fillStyle = sg; g.fill();
      }
      // brilho no ombro
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(44, B - 134 - tall); g.lineTo(276, B - 134 - tall); g.stroke();
      // lanternas
      const ly = B - 124 - tall * .5;
      for (const [xx, w] of [[22, 92], [206, 92]]) { rrp(g, xx, ly, w, 20, 7); const tg2 = g.createLinearGradient(0, ly, 0, ly + 20); tg2.addColorStop(0, '#ff5b5b'); tg2.addColorStop(1, '#8a0000'); g.fillStyle = tg2; g.fill(); rrp(g, xx + 6, ly + 6, w - 12, 5, 2); g.fillStyle = '#ffd0d0'; g.fill(); }
      if (kind === 'sport') { g.fillStyle = '#ff3b3b'; g.fillRect(114, ly + 8, 92, 3); }
      // placa
      rrp(g, 126, B - 86, 68, 26, 4); g.fillStyle = '#f4f6f8'; g.fill(); g.fillStyle = '#1f3f8a'; g.fillRect(126, B - 86, 68, 6); g.fillStyle = '#111'; g.font = '800 13px Inter'; g.textAlign = 'center'; g.fillText(kind === 'sport' ? 'DRG2026' : 'ABC' + (Math.random() * 9000 + 1000 | 0), 160, B - 66, 62);
      return c;
    }
    function scenery(kind) {
      if (kind === 'tree') { const [c, g] = mkc(220, 300); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(110, 292, 70, 9, 0, 0, 7); g.fill(); const tg = g.createLinearGradient(95, 0, 125, 0); tg.addColorStop(0, '#3d2412'); tg.addColorStop(1, '#6b4426'); g.fillStyle = tg; g.fillRect(98, 170, 24, 125);
        [[110, 110, 80], [60, 150, 55], [160, 150, 55], [110, 60, 60], [75, 90, 45], [150, 95, 48]].forEach(([x, y, r]) => { const fg = g.createRadialGradient(x - r * .3, y - r * .4, r * .1, x, y, r); fg.addColorStop(0, '#7fd35a'); fg.addColorStop(.6, '#3d8f2e'); fg.addColorStop(1, '#1f5a1a'); g.fillStyle = fg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); return c; }
      if (kind === 'pine') { const [c, g] = mkc(160, 320); g.fillStyle = '#4a2c14'; g.fillRect(72, 250, 16, 68); for (let k = 0; k < 4; k++) { const y = 40 + k * 55, w = 40 + k * 22; const pg = g.createLinearGradient(80 - w, 0, 80 + w, 0); pg.addColorStop(0, '#1d5a2a'); pg.addColorStop(.5, '#2f8a3e'); pg.addColorStop(1, '#174a22'); g.fillStyle = pg; g.beginPath(); g.moveTo(80, y - 40); g.lineTo(80 + w, y + 60); g.lineTo(80 - w, y + 60); g.fill(); } return c; }
      if (kind === 'palm') { const [c, g] = mkc(240, 340); g.strokeStyle = '#8a6236'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(120, 335); g.quadraticCurveTo(100, 200, 130, 80); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 2; for (let k = 0; k < 12; k++) { const y = 320 - k * 20; g.beginPath(); g.moveTo(108, y); g.lineTo(130, y - 4); g.stroke(); }
        for (let k = 0; k < 7; k++) { const a = -Math.PI + k * Math.PI / 6; g.strokeStyle = k % 2 ? '#2f8a3e' : '#3fa04a'; g.lineWidth = 12; g.beginPath(); g.moveTo(130, 80); g.quadraticCurveTo(130 + Math.cos(a) * 60, 50 + Math.sin(a) * 50, 130 + Math.cos(a) * 110, 90 + Math.sin(a) * 40 + 30); g.stroke(); } return c; }
      if (kind === 'lamp') { const [c, g] = mkc(80, 360); g.fillStyle = '#6a7280'; g.fillRect(36, 40, 8, 320); g.fillRect(14, 36, 40, 7); g.fillStyle = '#ffe9a8'; g.shadowColor = '#ffd23f'; g.shadowBlur = 20; rrp(g, 4, 40, 26, 10, 4); g.fill(); return c; }
      if (kind === 'sign') { const [c, g] = mkc(360, 280); g.fillStyle = '#5b5b66'; g.fillRect(80, 150, 14, 130); g.fillRect(266, 150, 14, 130); rrp(g, 10, 10, 340, 150, 10); const bg = g.createLinearGradient(0, 10, 0, 160); bg.addColorStop(0, '#3b1f7a'); bg.addColorStop(1, '#1a0f3d'); g.fillStyle = bg; g.fill(); g.strokeStyle = '#d9b25a'; g.lineWidth = 6; g.stroke();
        g.fillStyle = '#f3dc98'; g.font = '900 34px Cinzel, serif'; g.textAlign = 'center'; g.fillText('ARCADE', 180, 70); g.fillText('DO DRAGÃO', 180, 115); g.font = '700 18px Inter'; g.fillStyle = '#fff'; g.fillText('57 jogos · sem anúncios', 180, 145); return c; }
      if (kind === 'bush') { const [c, g] = mkc(200, 110); [[50, 70, 45], [100, 55, 55], [150, 70, 45]].forEach(([x, y, r]) => { const fg = g.createRadialGradient(x - 10, y - 15, 4, x, y, r); fg.addColorStop(0, '#6cc24a'); fg.addColorStop(1, '#2a6e22'); g.fillStyle = fg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); return c; }
      const [c, g] = mkc(180, 120); const rg = g.createRadialGradient(70, 40, 5, 90, 70, 90); rg.addColorStop(0, '#b8b2a8'); rg.addColorStop(1, '#5d5850'); g.fillStyle = rg; g.beginPath(); g.moveTo(10, 115); g.lineTo(30, 50); g.lineTo(80, 15); g.lineTo(140, 35); g.lineTo(172, 115); g.fill(); return c;
    }
    const cloudSpr = (() => { const [c, g] = mkc(300, 120); g.filter = 'blur(5px)'; [[60, 82, 30], [100, 66, 38], [150, 55, 46], [200, 64, 40], [240, 80, 28], [130, 88, 34], [180, 90, 32]].forEach(([x, y, r]) => { const cg = g.createRadialGradient(x - r * .3, y - r * .4, 2, x, y, r); cg.addColorStop(0, 'rgba(255,255,255,1)'); cg.addColorStop(.7, 'rgba(250,248,255,.92)'); cg.addColorStop(1, 'rgba(215,215,235,.85)'); g.fillStyle = cg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); g.fillStyle = 'rgba(205,205,228,.9)'; g.fillRect(55, 88, 195, 14); return c; })();
    const ME = carSprite('#d4142c', 'sport');
    const TRAF = [['#1f5fd6', 'sedan'], ['#f2f2f2', 'suv'], ['#ffb400', 'sedan'], ['#2a2a30', 'sport'], ['#1f8a54', 'suv'], ['#c9ccd6', 'truck'], ['#7a1a24', 'sedan'], ['#e85a1a', 'truck']].map(([c, k]) => ({ img: carSprite(c, k), kind: k }));
    cars.forEach((c, k) => { c.spr = TRAF[k % TRAF.length]; });
    const SCN = { tree: scenery('tree'), pine: scenery('pine'), palm: scenery('palm'), lamp: scenery('lamp'), sign: scenery('sign'), bush: scenery('bush'), rock: scenery('rock') };
    const SCN_H = { tree: 1.5, pine: 1.7, palm: 1.8, lamp: 1.6, sign: 1.1, bush: .45, rock: .4 };
    segs.forEach((s, i) => { s.deco = []; const zone = Math.floor(i / 300) % 3; if (i % 6 === 0) { const pool = zone === 0 ? ['tree', 'pine', 'bush', 'tree'] : zone === 1 ? ['palm', 'palm', 'bush', 'rock'] : ['pine', 'pine', 'rock', 'tree']; for (const side of [-1, 1]) if (Math.random() < .75) s.deco.push({ k: pool[Math.random() * pool.length | 0], x: side * (1.35 + Math.random() * 1.3) }); }
      if (i % 24 === 12) s.deco.push({ k: 'lamp', x: 1.18 }, { k: 'lamp', x: -1.18 }); if (i % 400 === 200) s.deco.push({ k: 'sign', x: (i % 800 ? 1 : -1) * 1.7 }); });
    const drawSpr = (img, x, y, h, clipY) => { const w = h * img.width / img.height; if (y - h > clipY) return; cx.save(); if (clipY < y) { cx.beginPath(); cx.rect(0, 0, W, clipY); cx.clip(); } cx.drawImage(img, x - w / 2, y - h, w, h); cx.restore(); };
    A.loop(dt => {
      if (!over && started) {
        let st = keys.ArrowLeft ? -1 : keys.ArrowRight ? 1 : 0; touches.forEach(v => st += v); st = Math.max(-1, Math.min(1, st)); steer += (st - steer) * Math.min(1, dt * 10);
        const sp = speed / MAX, sg = seg(pos + 300);
        px += steer * dt * 2.2 * sp; px -= dt * 2 * sp * sp * sg.curve * .06;
        speed += ACC * dt * (crashT > 0 ? -1 : 1); if (Math.abs(px) > 1 && speed > OFFMAX) speed += OFF * dt; speed = Math.max(0, Math.min(MAX, speed)); px = Math.max(-2.2, Math.min(2.2, px));
        crashT -= dt; pos = (pos + speed * dt) % LEN; dist += speed * dt / 100; time -= dt;
        for (const c of cars) { c.z = (c.z + c.sp * dt) % LEN; const dz = (c.z - pos + LEN) % LEN; if (dz < 260 && dz > 60 && Math.abs(c.x - px) < .5 && crashT <= 0) { crashT = .6; speed = Math.min(speed, c.sp * .5); A.sfx.bad(); A.buzz(120); } }
        const s0 = seg(pos + 200); if (s0.coin && !s0.coin.got && Math.abs(s0.coin.x - px) < .4) { s0.coin.got = true; coins++; time += 1; A.sfx.tone(1200, .07, 'square', .05); }
        if (dist * 100 > nextCP) { nextCP += 6000 + nextCP * .1; time += CPB; cpMsg = 2; A.sfx.good(); }
        if (time <= 0) { time = 0; over = true; A.sfx.bad(); A.after(() => A.over({ title: 'Acabou o tempo!', big: Math.round(dist) + ' m', sub: `🪙 ${coins} moedas`, value: Math.round(dist) }), 400); }
      }
      // céu, sol, nuvens e montanhas
      const sg = cx.createLinearGradient(0, 0, 0, H / 2); sg.addColorStop(0, '#2b4fd8'); sg.addColorStop(.6, '#7f8ff0'); sg.addColorStop(1, '#ffc49a'); cx.fillStyle = sg; cx.fillRect(0, 0, W, H);
      const curveOff = (pos / LEN * 9000) % (W * 2), sunX = W * .72 - curveOff * .05 % W;
      const sun = cx.createRadialGradient(W * .7, H / 2 - 50, 5, W * .7, H / 2 - 50, 120); sun.addColorStop(0, 'rgba(255,250,220,1)'); sun.addColorStop(.18, 'rgba(255,230,160,.95)'); sun.addColorStop(.45, 'rgba(255,190,120,.3)'); sun.addColorStop(1, 'rgba(255,190,120,0)'); cx.fillStyle = sun; cx.fillRect(0, 0, W, H / 2);
      const off = (pos / LEN * 4000) % W;
      for (let k = -1; k < 3; k++) cx.drawImage(cloudSpr, ((k * W * .7 - off * .08) % (W * 2.1) + W * 2.1) % (W * 2.1) - 160, 40 + (k & 1) * 40, 220, 88);
      const mtn = (spd, col1, col2, hgt, seed, snow) => { for (let k = -1; k < 3; k++) { const bx = k * W - (off * spd) % W; cx.beginPath(); cx.moveTo(bx, H / 2 + 2); const pts = []; for (let t = 0; t <= 8; t++) { const yy = H / 2 - hgt * .35 - Math.abs(Math.sin(t * 1.7 + seed + k * 2.1)) * hgt; pts.push([bx + t * W / 8, yy]); cx.lineTo(bx + t * W / 8, yy); } cx.lineTo(bx + W, H / 2 + 2); const mg = cx.createLinearGradient(0, H / 2 - hgt * 1.4, 0, H / 2); mg.addColorStop(0, col1); mg.addColorStop(1, col2); cx.fillStyle = mg; cx.fill();
          if (snow) { cx.fillStyle = 'rgba(255,255,255,.85)'; pts.forEach(([px2, py2], t) => { if (py2 < H / 2 - hgt * .95) { cx.beginPath(); cx.moveTo(px2, py2); cx.lineTo(px2 - 12, py2 + 14); cx.lineTo(px2 + 12, py2 + 14); cx.fill(); } }); } } };
      mtn(.15, '#8d7fc8', '#c7a6c9', 70, 0, true); mtn(.35, '#4f4a8a', '#7d6fa8', 42, 3, false);
      cx.fillStyle = '#2f5a3a'; for (let k = 0; k < 40; k++) { const tx2 = ((k * 37 - off * .6) % (W + 40) + W + 40) % (W + 40) - 20; cx.beginPath(); cx.arc(tx2, H / 2 + 2, 8 + (k * 7) % 9, Math.PI, 0); cx.fill(); }
      { const hg = cx.createLinearGradient(0, H / 2, 0, H); hg.addColorStop(0, '#9fb79a'); hg.addColorStop(.25, '#5f9a52'); hg.addColorStop(1, '#3f8a3c'); cx.fillStyle = hg; cx.fillRect(0, H / 2 + 1, W, H); }
      // estrada
      const base = seg(pos), bp = (pos % SEG) / SEG, pS = seg(pos + 200); const camY = CAMH + pS.y0 + (pS.y1 - pS.y0) * bp; let x = 0, dx = -base.curve * bp, maxy = H; const sprites = [], clipY = [];
      for (let n = 0; n < DRAW; n++) {
        const s = segs[(base.i + n) % N], looped = s.i < base.i, z0 = n * SEG - (pos % SEG) + 1, z1 = z0 + SEG;
        const p1 = proj(-x, s.y0, z0, px * RW, camY, 0), p2 = proj(-x - dx, s.y1, z1, px * RW, camY, 0); x += dx; dx += s.curve;
        if (z0 <= DEPTH || p2.y >= maxy || p2.y >= p1.y) { if (n > 0 && p2.y < maxy) {} continue; }
        const alt = Math.floor(s.i / 3) % 2, fog = Math.min(.75, n / DRAW * 1.2);
        const F = (c) => { const [r, g, b] = c; return `rgb(${r + (165 - r) * fog | 0},${g + (182 - g) * fog | 0},${b + (165 - b) * fog | 0})`; };
        clipY[n] = maxy;
        cx.fillStyle = F(alt ? [70, 150, 58] : [62, 136, 52]); cx.fillRect(0, p2.y, W, p1.y - p2.y);
        poly(p1.x, p1.y, p1.w * 1.3, p2.x, p2.y, p2.w * 1.3, F(alt ? [150, 130, 100] : [138, 118, 90]));
        poly(p1.x, p1.y, p1.w * 1.12, p2.x, p2.y, p2.w * 1.12, F(alt ? [245, 245, 245] : [210, 30, 50]));
        poly(p1.x, p1.y, p1.w, p2.x, p2.y, p2.w, F(alt ? [88, 92, 100] : [82, 86, 94]));
        poly(p1.x - p1.w * .94, p1.y, p1.w * .015, p2.x - p2.w * .94, p2.y, p2.w * .015, F([235, 235, 235])); poly(p1.x + p1.w * .94, p1.y, p1.w * .015, p2.x + p2.w * .94, p2.y, p2.w * .015, F([235, 235, 235]));
        if (alt) for (const l of [-1 / 3, 1 / 3]) poly(p1.x + p1.w * l * 2, p1.y, p1.w * .02, p2.x + p2.w * l * 2, p2.y, p2.w * .02, F([255, 230, 120]));
        maxy = p2.y;
        for (const d of s.deco) sprites.push({ t: 'deco', img: SCN[d.k], x: p1.x + p1.w * d.x, y: p1.y, h: p1.w * SCN_H[d.k], n });
        if (s.coin && !s.coin.got) sprites.push({ t: 'coin', x: p1.x + p1.w * s.coin.x, y: p1.y, w: p1.w, n });
        for (const c of cars) { const dz = (c.z - pos + LEN) % LEN; if (Math.floor(dz / SEG) === n) { const k = (dz % SEG) / SEG; sprites.push({ t: 'car', x: p1.x + (p2.x - p1.x) * k + (p1.w + (p2.w - p1.w) * k) * c.x, y: p1.y + (p2.y - p1.y) * k, w: (p1.w + (p2.w - p1.w) * k) * .62, spr: c.spr, n }); } }
      }
      sprites.sort((a, b) => b.n - a.n).forEach(s => { if (s.t === 'coin') { const r = s.w * .08; cx.fillStyle = '#ffd23f'; cx.beginPath(); cx.ellipse(s.x, s.y - r * 2, r * Math.abs(Math.sin(performance.now() / 200)) + 1, r, 0, 0, 7); cx.fill(); } else if (s.t === 'deco') drawSpr(s.img, s.x, s.y, s.h, clipY[s.n] ?? H); else drawSpr(s.spr.img, s.x, s.y, s.w * s.spr.img.height / s.spr.img.width * (s.spr.kind === 'truck' ? 1.25 : 1), clipY[s.n] ?? H); });
      // carro do jogador
      const bob = crashT > 0 ? Math.sin(performance.now() / 30) * 4 : Math.sin(performance.now() / 90) * (speed / MAX);
      const cw2 = Math.min(W * .46, 210), ch2 = cw2 * ME.height / ME.width; cx.save(); cx.translate(W / 2, H - 14 + bob); cx.rotate(steer * .05); cx.drawImage(ME, -cw2 / 2, -ch2, cw2, ch2);
      if (crashT > 0 || steer * 0 !== 0 || !started) {} if (crashT > 0) { cx.globalCompositeOperation = 'lighter'; for (const sx2 of [-.32, .32]) { const gl = cx.createRadialGradient(sx2 * cw2, -ch2 * .5, 2, sx2 * cw2, -ch2 * .5, cw2 * .22); gl.addColorStop(0, 'rgba(255,80,80,.9)'); gl.addColorStop(1, 'rgba(255,0,0,0)'); cx.fillStyle = gl; cx.fillRect(-cw2, -ch2, cw2 * 2, ch2); } cx.globalCompositeOperation = 'source-over'; }
      if (speed > MAX * .5 && !over) { cx.fillStyle = 'rgba(200,200,200,.18)'; for (let k = 0; k < 3; k++) { const t2 = (performance.now() / 120 + k) % 3; cx.beginPath(); cx.arc(-cw2 * .3 + (k - 1) * 8, -ch2 * .08 + t2 * 3, 6 + t2 * 6, 0, 7); cx.arc(cw2 * .3 + (k - 1) * 8, -ch2 * .08 + t2 * 3, 6 + t2 * 6, 0, 7); cx.fill(); } }
      cx.restore();
      if (speed > MAX * .8) { cx.strokeStyle = 'rgba(255,255,255,.25)'; cx.lineWidth = 2; for (let k = 0; k < 10; k++) { const a = k / 10 * 7 + performance.now() / 300, r1 = W * .55 + ((performance.now() / 3 + k * 60) % 120); cx.beginPath(); cx.moveTo(W / 2 + Math.cos(a) * r1, H / 2 + Math.sin(a) * r1 * .7); cx.lineTo(W / 2 + Math.cos(a) * (r1 + 40), H / 2 + Math.sin(a) * (r1 + 40) * .7); cx.stroke(); } }
      // painel
      cx.fillStyle = 'rgba(0,0,0,.45)'; cx.beginPath(); cx.roundRect(10, 10, W - 20, 46, 14); cx.fill(); cx.fillStyle = '#fff'; cx.font = '800 15px Inter'; cx.textAlign = 'left'; cx.fillText(`⏱️ ${Math.ceil(time)}s`, 22, 39); cx.textAlign = 'center'; cx.fillText(`${Math.round(dist)} m`, W / 2, 39); cx.textAlign = 'right'; cx.fillText(`${Math.round(speed / MAX * 240)} km/h · 🪙${coins}`, W - 22, 39);
      if (time < 10 && !over) { cx.fillStyle = `rgba(255,60,60,${.3 + Math.sin(performance.now() / 120) * .2})`; cx.fillRect(10, 10, W - 20, 46); }
      if (cpMsg > 0) { cpMsg -= dt; cx.fillStyle = '#ffd23f'; cx.font = '900 30px Inter'; cx.textAlign = 'center'; cx.fillText(`CHECKPOINT +${CPB}s`, W / 2, H * .3); }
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
    const mkc2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
    const segCache = new Map(), segSpr = hue => { if (segCache.has(hue)) return segCache.get(hue); const out = [0, 1].map(dk => { const [c, g] = mkc2(64, 64); const gr = g.createRadialGradient(24, 22, 2, 32, 32, 27); gr.addColorStop(0, `hsl(${hue},95%,${dk ? 66 : 76}%)`); gr.addColorStop(.45, `hsl(${hue},85%,${dk ? 42 : 54}%)`); gr.addColorStop(1, `hsl(${hue},80%,${dk ? 16 : 24}%)`); g.fillStyle = gr; g.beginPath(); g.arc(32, 32, 26, 0, 7); g.fill();
        g.strokeStyle = `hsla(${hue},70%,${dk ? 10 : 18}%,.45)`; g.lineWidth = 1.5; for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(18 + j * 14 - (k % 2) * 7, 20 + k * 11, 7, .2, Math.PI - .2); g.stroke(); }
        g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(24, 20, 8, 4.5, -.6, 0, 7); g.fill(); return c; }); segCache.set(hue, out); return out; };
    const shadowSpr = (() => { const [c, g] = mkc2(64, 64); const gr = g.createRadialGradient(32, 32, 10, 32, 32, 31); gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c; })();
    const orbCache = [], orbSpr = h => { const k = Math.round(h / 30) % 12; if (orbCache[k]) return orbCache[k]; const [c, g] = mkc2(32, 32); const hh = k * 30; let gr = g.createRadialGradient(16, 16, 1, 16, 16, 16); gr.addColorStop(0, `hsla(${hh},100%,70%,.55)`); gr.addColorStop(1, `hsla(${hh},100%,60%,0)`); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); gr = g.createRadialGradient(13, 13, 1, 16, 16, 7); gr.addColorStop(0, '#fff'); gr.addColorStop(.35, `hsl(${hh},100%,72%)`); gr.addColorStop(1, `hsl(${hh},90%,42%)`); g.fillStyle = gr; g.beginPath(); g.arc(16, 16, 7, 0, 7); g.fill(); return orbCache[k] = c; };
    const ground = (() => { const [c, g] = mkc2(256, 256); g.fillStyle = '#1d3a1f'; g.fillRect(0, 0, 256, 256); let sd = 7; const R2 = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const W9 = f => { for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { g.save(); g.translate(ox, oy); f(); g.restore(); } };
        for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${R2() < .5 ? '40,80,35' : '22,48,24'},${.4 + R2() * .4})`; const e = [R2() * 256, R2() * 256, 10 + R2() * 26, 6 + R2() * 14, R2() * 3]; W9(() => { g.beginPath(); g.ellipse(...e, 0, 7); g.fill(); }); }
        for (let i = 0; i < 500; i++) { const x = R2() * 256, y = R2() * 256, l = 4 + R2() * 7; g.strokeStyle = `rgba(${90 + R2() * 60 | 0},${140 + R2() * 70 | 0},${60 + R2() * 30 | 0},${.25 + R2() * .35})`; g.lineWidth = 1.2; const q1 = (R2() - .5) * 4, q2 = (R2() - .5) * 6; W9(() => { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + q1, y - l * .6, x + q2, y - l); g.stroke(); }); }
        for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(${120 + R2() * 40 | 0},${110 + R2() * 30 | 0},${90},.5)`; g.beginPath(); g.ellipse(R2() * 256, R2() * 256, 2 + R2() * 3, 1.5 + R2() * 2, R2() * 3, 0, 7); g.fill(); }
        for (let i = 0; i < 6; i++) { const x = R2() * 256, y = R2() * 256; g.fillStyle = ['#f4d35e', '#ff8fab', '#ffffff'][i % 3]; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.26) * 2.5, y + Math.sin(k * 1.26) * 2.5, 1.6, 0, 7); g.fill(); } g.fillStyle = '#c77d00'; g.beginPath(); g.arc(x, y, 1.3, 0, 7); g.fill(); }
        return c; })();
    let gPat = null, tongueT = 0;
    const food = []; const addFood = (x, y, v = 1, h) => food.push({ x, y, v, h: h ?? Math.random() * 360, r: 3 + v * 1.4 });
    const rpt = () => { const a = Math.random() * 7, d = Math.sqrt(Math.random()) * WR * .95; return [Math.cos(a) * d, Math.sin(a) * d]; };
    for (let i = 0; i < 700; i++) addFood(...rpt());
    const mk = (name, hue, ai) => { const [x, y] = rpt(), a = Math.random() * 7; const s = { name, hue, ai, x, y, a, ta: a, len: ai ? [8, 12, 26][A.d] : 12, pts: [], boost: false, dead: false, score: 10, think: 0 }; for (let i = 0; i < s.len; i++) s.pts.push([x - Math.cos(a) * i * SP, y - Math.sin(a) * i * SP]); return s; };
    const me = mk('Você', 45, false); me.x = 0; me.y = 0; me.pts = me.pts.map((_, i) => [-i * SP, 0]);
    let snakes = [me]; for (let i = 0; i < [6, 10, 10][A.d]; i++) snakes.push(mk(NAMES[i], HUES[i], true));
    let touch = null, boostBtn = false, over = false, cam = { x: 0, y: 0 }, zoom = 1;
    const bb = { x: W - 60, y: H - 80, r: 38 };
    A.on(cv, 'pointerdown', e => { const rc = cv.getBoundingClientRect(), x = e.clientX - rc.left, y = e.clientY - rc.top; if (Math.hypot(x - bb.x, y - bb.y) < bb.r + 10) { boostBtn = e.pointerId; return; } touch = { id: e.pointerId, x, y }; });
    A.on(cv, 'pointermove', e => { const rc = cv.getBoundingClientRect(); if (touch && touch.id === e.pointerId) { touch.x = e.clientX - rc.left; touch.y = e.clientY - rc.top; } });
    A.on(window, 'pointerup', e => { if (boostBtn === e.pointerId) boostBtn = false; });
    const radius = s => Math.min(19, 9 + s.len * .07);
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
      cx.fillStyle = '#0b1a0d'; cx.fillRect(0, 0, W, H); if (!gPat) gPat = cx.createPattern(ground, 'repeat'); tongueT += dt;
      cx.save(); cx.translate(W / 2, H / 2); cx.scale(zoom, zoom); cx.translate(-cam.x, -cam.y);
      cx.save(); cx.beginPath(); cx.arc(0, 0, WR, 0, 7); cx.clip(); cx.fillStyle = gPat; cx.fillRect(cam.x - W / zoom, cam.y - H / zoom, W * 2 / zoom, H * 2 / zoom); cx.restore();
      { const eg = cx.createRadialGradient(0, 0, WR - 140, 0, 0, WR); eg.addColorStop(0, 'rgba(120,0,10,0)'); eg.addColorStop(1, 'rgba(160,10,20,.45)'); cx.fillStyle = eg; cx.beginPath(); cx.arc(0, 0, WR, 0, 7); cx.fill(); }
      cx.strokeStyle = '#ff3d4f'; cx.lineWidth = 10; cx.setLineDash([30, 18]); cx.beginPath(); cx.arc(0, 0, WR, 0, 7); cx.stroke(); cx.setLineDash([]);
      const vis = (x, y, m) => Math.abs(x - cam.x) < W / zoom / 2 + m && Math.abs(y - cam.y) < H / zoom / 2 + m;
      const pulse = 1 + Math.sin(tongueT * 4) * .12; for (const f of food) { if (!vis(f.x, f.y, 10)) continue; const rr = f.r * 2.3 * pulse; cx.drawImage(orbSpr(f.h), f.x - rr, f.y - rr, rr * 2, rr * 2); }
      for (const s of snakes) { if (s.dead) continue; const r = radius(s);
        const sp2 = segSpr(s.hue), sz = r * 2 * 64 / 52, n = s.pts.length;
        for (let i = n - 1; i >= 0; i -= 2) { const p = s.pts[i]; if (!vis(p[0], p[1], 30)) continue; cx.drawImage(shadowSpr, p[0] - sz / 2 + r * .35, p[1] - sz / 2 + r * .55, sz * 1.05, sz * 1.05); }
        if (s.boost) { cx.globalAlpha = .35; for (let i = n - 1; i >= 0; i -= 3) { const p = s.pts[i]; if (!vis(p[0], p[1], 30)) continue; cx.drawImage(orbSpr(s.hue), p[0] - sz, p[1] - sz, sz * 2, sz * 2); } cx.globalAlpha = 1; }
        for (let i = n - 1; i >= 1; i--) { const p = s.pts[i], p0 = s.pts[i - 1]; if (!vis(p[0], p[1], 30)) continue; const tp = Math.min(1, .55 + (n - i) / 14 * .45), q = sz * tp, im = sp2[(i % 8) < 4 ? 0 : 1]; cx.drawImage(im, p[0] - q / 2, p[1] - q / 2, q, q); const mx2 = (p[0] + p0[0]) / 2, my2 = (p[1] + p0[1]) / 2; cx.drawImage(im, mx2 - q / 2, my2 - q / 2, q, q); }
        if (vis(s.x, s.y, 40)) { const ex = Math.cos(s.a), ey = Math.sin(s.a);
          if ((tongueT * 1.3 + s.hue) % 2 < .35) { cx.strokeStyle = '#e8344a'; cx.lineWidth = Math.max(1.5, r * .16); cx.lineCap = 'round'; const tx0 = s.x + ex * r * 1.15, ty0 = s.y + ey * r * 1.15, tl = r * .9; cx.beginPath(); cx.moveTo(tx0, ty0); cx.lineTo(tx0 + ex * tl, ty0 + ey * tl); cx.lineTo(tx0 + ex * tl * 1.35 - ey * r * .3, ty0 + ey * tl * 1.35 + ex * r * .3); cx.moveTo(tx0 + ex * tl, ty0 + ey * tl); cx.lineTo(tx0 + ex * tl * 1.35 + ey * r * .3, ty0 + ey * tl * 1.35 - ex * r * .3); cx.stroke(); }
          cx.save(); cx.translate(s.x, s.y); cx.rotate(s.a); cx.drawImage(sp2[0], -sz * .62, -sz * .58, sz * 1.3, sz * 1.16); cx.fillStyle = `hsla(${s.hue},80%,20%,.55)`; [-1, 1].forEach(sd => { cx.beginPath(); cx.arc(r * .95, sd * r * .22, r * .08, 0, 7); cx.fill(); }); cx.restore();
          [-1, 1].forEach(sd => { const ox = s.x + ex * r * .3 - ey * r * .48 * sd, oy = s.y + ey * r * .3 + ex * r * .48 * sd; cx.fillStyle = '#fff8d6'; cx.beginPath(); cx.arc(ox, oy, r * .34, 0, 7); cx.fill(); cx.fillStyle = '#111'; cx.beginPath(); cx.ellipse(ox + ex * r * .1, oy + ey * r * .1, r * .09, r * .22, s.a, 0, 7); cx.fill(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(ox - r * .1, oy - r * .1, r * .07, 0, 7); cx.fill(); });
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
