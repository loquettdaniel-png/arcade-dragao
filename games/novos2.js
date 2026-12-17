/* Criados por mim: parte 4 (cruzamento, cometa, bombeiro, balão, pintor) */
'use strict';
(() => {
const R = Arcade.register, TAU = Math.PI * 2, CAT = 'Criados por mim';
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const hud = (cx, W, l, c, r) => { cx.save(); cx.fillStyle = 'rgba(8,6,20,.5)'; rr(cx, 10, 10, W - 20, 40, 14); cx.fill(); cx.strokeStyle = 'rgba(255,255,255,.12)'; cx.lineWidth = 1; cx.stroke(); cx.fillStyle = '#fff'; cx.font = '800 15px Inter'; cx.textBaseline = 'middle'; cx.textAlign = 'left'; cx.fillText(l, 24, 30); cx.textAlign = 'center'; cx.fillText(c, W / 2, 30); cx.textAlign = 'right'; cx.fillText(r, W - 24, 30); cx.restore(); };
const tip = (cx, W, y, t) => { cx.save(); cx.font = '800 14px Inter'; const w = cx.measureText(t).width + 40; cx.fillStyle = 'rgba(8,6,20,.62)'; rr(cx, W / 2 - w / 2, y - 21, w, 42, 14); cx.fill(); cx.strokeStyle = 'rgba(255,255,255,.15)'; cx.stroke(); cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(t, W / 2, y); cx.restore(); };
const pt = (cv, e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const burst = (list, x, y, c, n = 14, v = 220) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = Math.random() * v; list.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: .5 + Math.random() * .4, c, r: 2 + Math.random() * 2.5 }); } };
const parts = (cx, list, dt, g = 300) => { for (const q of list) { q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += g * dt; cx.globalAlpha = Math.max(0, Math.min(1, q.t * 2)); cx.fillStyle = q.c; cx.beginPath(); cx.arc(q.x, q.y, q.r, 0, TAU); cx.fill(); } cx.globalAlpha = 1; return list.filter(q => q.t > 0); };
const floats = (cx, list, dt) => { for (const p of list) { p.t -= dt; p.y -= 36 * dt; cx.globalAlpha = Math.max(0, Math.min(1, p.t * 2)); cx.fillStyle = p.c || '#ffd23f'; cx.font = '900 19px Inter'; cx.textAlign = 'center'; cx.fillText(p.s, p.x, p.y); } cx.globalAlpha = 1; return list.filter(p => p.t > 0); };
const vign = (cx, W, H, a = .45) => { const g = cx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); cx.fillStyle = g; cx.fillRect(0, 0, W, H); };

/* ============================ CRUZAMENTO ============================ */
R({ id: 'cruzamento', name: 'Cruzamento', emoji: '🚦', color: '#d6a21a', cat: CAT, desc: 'Pare e solte os carros sem batidas', fmt: v => v + ' carros',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root); const D = A.d;
    const CX = W / 2, CY = H / 2 + 20, RW = 92, LN = RW / 4;
    const DIRS = [{ dx: 1, dy: 0, x: -40, y: CY + LN }, { dx: -1, dy: 0, x: W + 40, y: CY - LN }, { dx: 0, dy: 1, x: CX - LN, y: -40 }, { dx: 0, dy: -1, x: CX + LN, y: H + 40 }];
    const CC = ['#e84a5f', '#3a7bd5', '#f0b429', '#3ddc97', '#b07cff', '#ff9f43', '#e8e8f0'];
    let cars = [], score = 0, lives = [3, 2, 1][D], spawnT = 1, over = false, t = 0, ps = [], fl = [], started = false;
    const spawn = () => { const di = Math.floor(Math.random() * 4), d = DIRS[di]; if (cars.some(c => c.di === di && Math.hypot(c.x - d.x, c.y - d.y) < 80)) return;
      const big = Math.random() < .15; cars.push({ di, x: d.x, y: d.y, dx: d.dx, dy: d.dy, v: 0, max: (big ? 90 : 120 + Math.random() * 50) * [.85, 1, 1.15][D] * (1 + Math.min(.6, score * .01)), stop: false, len: big ? 52 : 34, c: big ? '#5a6a80' : CC[Math.floor(Math.random() * CC.length)], big, wait: 0 }); };
    A.on(cv, 'pointerdown', e => { started = true; const [x, y] = pt(cv, e); let best = null, bd = 44; for (const c of cars) { const d = Math.hypot(c.x - x, c.y - y); if (d < bd) { bd = d; best = c; } } if (best) { best.stop = !best.stop; A.sfx.tone(best.stop ? 300 : 600, .06, 'square', .05); } });
    const boxes = c => { const out = []; for (let k = -1; k <= 1; k += 2) out.push([c.x + c.dx * k * c.len * .25, c.y + c.dy * k * c.len * .25]); return out; };
    A.loop(dt => {
      t += dt;
      if (!over && started) {
        spawnT -= dt; if (spawnT <= 0) { spawn(); spawnT = Math.max(.55, [1.6, 1.25, 1][D] - score * .012); }
        for (const c of cars) { let lim = c.max; if (c.stop) lim = 0;
          for (const o of cars) if (o !== c && o.di === c.di) { const ahead = (o.x - c.x) * c.dx + (o.y - c.y) * c.dy; if (ahead > 0 && ahead < (c.len + o.len) / 2 + 14) lim = 0; }
          c.v += Math.sign(lim - c.v) * Math.min(Math.abs(lim - c.v), 400 * dt); c.x += c.dx * c.v * dt; c.y += c.dy * c.v * dt; c.wait = c.v < 5 ? c.wait + dt : 0;
          if (!c.passed && ((c.dx && (c.x - CX) * c.dx > RW / 2 + 10) || (c.dy && (c.y - CY) * c.dy > RW / 2 + 10))) { c.passed = 1; score++; A.sfx.tone(880, .04, 'triangle', .04); }
          if (c.wait > 6 && !c.stop) c.wait = 0; if (c.wait > 7) { c.stop = false; c.wait = 0; fl.push({ x: c.x, y: c.y - 30, s: 'Bi bi! 😠', t: 1, c: '#fff' }); A.sfx.tone(420, .2, 'square', .05); } }
        for (let i = 0; i < cars.length && !over; i++) for (let j = i + 1; j < cars.length; j++) { const a = cars[i], b = cars[j]; if (a.dx === b.dx && a.dy === b.dy) continue; if (boxes(a).some(p => boxes(b).some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 18))) { a.crash = b.crash = 1; lives--; A.sfx.bad(); A.buzz([80, 40, 120]); burst(ps, (a.x + b.x) / 2, (a.y + b.y) / 2, '#ffb347', 30, 260); fl.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 20, s: 'Batida!', t: 1.2, c: '#ff5d73' });
            if (lives <= 0) { over = true; A.after(() => A.over({ title: 'Batida no cruzamento! 🚦', big: score, sub: 'carros passaram', value: score }), 900); } break; } }
        cars = cars.filter(c => !c.crash && c.x > -80 && c.x < W + 80 && c.y > -80 && c.y < H + 80);
      }
      cx.fillStyle = '#6aa84f'; cx.fillRect(0, 0, W, H);
      cx.fillStyle = 'rgba(40,100,30,.35)'; for (let i = 0; i < 80; i++) { cx.beginPath(); cx.arc((i * 61) % W, (i * 113) % H, 2 + i % 3, 0, TAU); cx.fill(); }
      for (const [x, y] of [[CX - RW - 60, CY - RW - 70], [CX + RW + 50, CY - RW - 80], [CX - RW - 70, CY + RW + 60], [CX + RW + 60, CY + RW + 70]]) { cx.fillStyle = 'rgba(0,0,0,.2)'; cx.beginPath(); cx.arc(x + 4, y + 6, 26, 0, TAU); cx.fill(); cx.fillStyle = '#2f7a2a'; cx.beginPath(); cx.arc(x, y, 26, 0, TAU); cx.fill(); cx.fillStyle = '#4aa040'; cx.beginPath(); cx.arc(x - 6, y - 6, 14, 0, TAU); cx.fill(); }
      cx.fillStyle = '#c8c0b0'; cx.fillRect(0, CY - RW / 2 - 8, W, RW + 16); cx.fillRect(CX - RW / 2 - 8, 0, RW + 16, H);
      cx.fillStyle = '#3a3d48'; cx.fillRect(0, CY - RW / 2, W, RW); cx.fillRect(CX - RW / 2, 0, RW, H);
      cx.fillStyle = '#f0d040'; for (let x = 0; x < W; x += 30) if (Math.abs(x + 9 - CX) > RW / 2 + 20) cx.fillRect(x, CY - 1.5, 18, 3); for (let y = 0; y < H; y += 30) if (Math.abs(y + 9 - CY) > RW / 2 + 20) cx.fillRect(CX - 1.5, y, 3, 18);
      cx.fillStyle = 'rgba(255,255,255,.85)'; for (let k = 0; k < 6; k++) { const o = -RW / 2 + 6 + k * 15; cx.fillRect(CX - RW / 2 - 22, CY + o, 14, 8); cx.fillRect(CX + RW / 2 + 8, CY + o, 14, 8); cx.fillRect(CX + o, CY - RW / 2 - 22, 8, 14); cx.fillRect(CX + o, CY + RW / 2 + 8, 8, 14); }
      for (const c of cars) { cx.save(); cx.translate(c.x, c.y); cx.rotate(Math.atan2(c.dy, c.dx)); const L = c.len, Wd = c.big ? 24 : 20;
        cx.fillStyle = 'rgba(0,0,0,.3)'; rr(cx, -L / 2 + 3, -Wd / 2 + 4, L, Wd, 6); cx.fill();
        cx.fillStyle = c.c; rr(cx, -L / 2, -Wd / 2, L, Wd, 6); cx.fill(); cx.fillStyle = 'rgba(255,255,255,.25)'; rr(cx, -L / 2 + 2, -Wd / 2 + 2, L - 4, 4, 2); cx.fill();
        cx.fillStyle = '#1a2a40'; rr(cx, c.big ? L / 2 - 14 : 2, -Wd / 2 + 3, c.big ? 10 : 9, Wd - 6, 3); cx.fill(); if (!c.big) { rr(cx, -L / 2 + 5, -Wd / 2 + 3, 7, Wd - 6, 3); cx.fill(); }
        cx.fillStyle = '#fff6c0'; cx.fillRect(L / 2 - 2, -Wd / 2 + 2, 2, 4); cx.fillRect(L / 2 - 2, Wd / 2 - 6, 2, 4);
        if (c.stop || c.v < 20) { cx.fillStyle = '#ff3a3a'; cx.shadowColor = '#ff3a3a'; cx.shadowBlur = 10; cx.fillRect(-L / 2, -Wd / 2 + 2, 2, 4); cx.fillRect(-L / 2, Wd / 2 - 6, 2, 4); cx.shadowBlur = 0; }
        cx.restore();
        if (c.stop) { cx.fillStyle = '#e84a5f'; cx.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + Math.PI / 8; cx.lineTo(c.x + Math.cos(a) * 11, c.y - 26 + Math.sin(a) * 11); } cx.fill(); cx.fillStyle = '#fff'; cx.fillRect(c.x - 6, c.y - 27.5, 12, 3); }
        if (c.wait > 3) { cx.fillStyle = `rgba(255,${200 - c.wait * 25},60,.9)`; rr(cx, c.x - 14, c.y + 16, 28 * Math.min(1, c.wait / 7), 4, 2); cx.fill(); } }
      ps = parts(cx, ps, dt, 0); fl = floats(cx, fl, dt); vign(cx, W, H, .3);
      hud(cx, W, `🚗 ${score}`, '', '💚'.repeat(Math.max(0, lives)));
      if (!started) tip(cx, W, H * .18, 'Toque num carro para parar ou soltar');
      A.score(`${score} carros`);
    });
  } });

/* ============================ COMETA ============================ */
R({ id: 'cometa', name: 'Cometa', emoji: '☄️', color: '#4a3ab0', cat: CAT, desc: 'Pule de planeta em planeta', fmt: v => v + ' planetas',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root); const D = A.d;
    const PC = [['#ff9f43', '#c25a1a'], ['#4cc9f0', '#1a6a9a'], ['#b07cff', '#5a2aa0'], ['#3ddc97', '#1a7a50'], ['#ff5d73', '#9a1a30'], ['#ffd23f', '#a07a10']];
    let planets = [], cur, ang = 0, dir = 1, c = null, cam = 0, score = 0, over = false, started = false, t = 0, ps = [], fl = [], trail = [], stars = [];
    const bg = Array.from({ length: 120 }, () => [Math.random() * W, Math.random() * H * 3, Math.random() * 1.6 + .3]);
    const add = () => { const last = planets[planets.length - 1]; const y = last ? last.y - (170 + Math.random() * 90) : H * .72, lv = Math.min(1, planets.length / 30);
      const r = 18 + Math.random() * 16 - lv * 4, p = { x: 50 + Math.random() * (W - 100), y, r, o: r + 26, col: PC[Math.floor(Math.random() * PC.length)], mv: planets.length > 3 && Math.random() < .25 + lv * .4 ? (40 + Math.random() * 60) * [.6, 1, 1.3][D] * (Math.random() < .5 ? -1 : 1) : 0, ring: Math.random() < .3 };
      planets.push(p); if (last && Math.random() < .6) stars.push({ x: (p.x + last.x) / 2, y: (p.y + last.y) / 2 }); };
    for (let i = 0; i < 6; i++) add(); cur = planets[0];
    const go = () => { if (over) return; started = true; if (!c) { const tx = -Math.sin(ang) * dir, ty = Math.cos(ang) * dir, sp = [330, 380, 430][D]; c = { x: cur.x + Math.cos(ang) * cur.o, y: cur.y + Math.sin(ang) * cur.o, vx: tx * sp, vy: ty * sp, from: cur }; A.sfx.tone(500, .1, 'sine', .06, 400); } };
    A.on(cv, 'pointerdown', go); A.on(window, 'keydown', e => { if (e.code === 'Space') go(); });
    A.loop(dt => {
      t += dt;
      for (const p of planets) if (p.mv) { p.x += p.mv * dt; if (p.x < p.o + 6 || p.x > W - p.o - 6) p.mv *= -1; }
      if (!over) {
        if (!c) { ang += dir * dt * ([2.6, 3, 3.4][D] - cur.r * .02); }
        else { c.x += c.vx * dt; c.y += c.vy * dt;
          for (const p of planets) if (p !== c.from && Math.hypot(p.x - c.x, p.y - c.y) < p.o + 4) { cur = p; ang = Math.atan2(c.y - p.y, c.x - p.x); const cr = (c.x - p.x) * c.vy - (c.y - p.y) * c.vx; dir = cr > 0 ? 1 : -1; c = null;
              const idx = planets.indexOf(p); if (idx > score) { score = idx; A.sfx.good(); burst(ps, p.x, p.y, p.col[0], 20, 180); fl.push({ x: p.x, y: p.y - p.o - 10, s: '+1', t: .9 }); } break; }
          if (c && (c.x < -40 || c.x > W + 40 || c.y > cam + H + 40 || c.y < cam - 200)) { over = true; A.sfx.bad(); A.buzz(80); A.after(() => A.over({ title: 'Perdido no espaço! ☄️', big: score, sub: 'planetas', value: score }), 700); } }
        const me = c || { x: cur.x + Math.cos(ang) * cur.o, y: cur.y + Math.sin(ang) * cur.o };
        for (const s of stars) if (!s.got && Math.hypot(s.x - me.x, s.y - me.y) < 22) { s.got = 1; score += 0; A.sfx.tone(1200, .06, 'triangle', .05); fl.push({ x: s.x, y: s.y - 12, s: '⭐', t: .8 }); burst(ps, s.x, s.y, '#ffd23f', 10, 120); }
        trail.push([me.x, me.y]); if (trail.length > 24) trail.shift();
        cam += (cur.y - H * .68 - cam) * Math.min(1, dt * 3); while (planets[planets.length - 1].y > cam - H) add();
      }
      cx.fillStyle = '#06061a'; cx.fillRect(0, 0, W, H);
      const neb = cx.createRadialGradient(W * .7, H * .3, 10, W * .7, H * .3, W); neb.addColorStop(0, 'rgba(120,60,200,.25)'); neb.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = neb; cx.fillRect(0, 0, W, H);
      bg.forEach(([x, y, r]) => { const yy = ((y - cam * .3) % (H * 3) + H * 3) % (H * 3); if (yy < H) { cx.fillStyle = `rgba(255,255,255,${.3 + r / 3})`; cx.fillRect(x, yy, r, r); } });
      cx.save(); cx.translate(0, -cam);
      for (const p of planets) { if (p.y - cam > H + 80 || p.y - cam < -80) continue;
        cx.strokeStyle = p === cur ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.12)'; cx.setLineDash([4, 8]); cx.lineWidth = 1.5; cx.beginPath(); cx.arc(p.x, p.y, p.o, 0, TAU); cx.stroke(); cx.setLineDash([]);
        const g = cx.createRadialGradient(p.x - p.r * .4, p.y - p.r * .4, 2, p.x, p.y, p.r); g.addColorStop(0, '#fff'); g.addColorStop(.2, p.col[0]); g.addColorStop(1, p.col[1]); cx.fillStyle = g; cx.shadowColor = p.col[0]; cx.shadowBlur = 20; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, TAU); cx.fill(); cx.shadowBlur = 0;
        if (p.ring) { cx.strokeStyle = 'rgba(255,240,200,.6)'; cx.lineWidth = 3; cx.beginPath(); cx.ellipse(p.x, p.y, p.r * 1.7, p.r * .45, -.4, 0, TAU); cx.stroke(); } }
      for (const s of stars) if (!s.got) { cx.save(); cx.translate(s.x, s.y); cx.rotate(t * 2); cx.fillStyle = '#ffd23f'; cx.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 4 : 9, a = k * Math.PI / 5; cx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } cx.fill(); cx.restore(); }
      trail.forEach(([x, y], i) => { cx.fillStyle = `rgba(140,220,255,${i / trail.length * .5})`; cx.beginPath(); cx.arc(x, y, 7 * i / trail.length, 0, TAU); cx.fill(); });
      if (!over) { const me = c || { x: cur.x + Math.cos(ang) * cur.o, y: cur.y + Math.sin(ang) * cur.o }; const g = cx.createRadialGradient(me.x, me.y, 1, me.x, me.y, 12); g.addColorStop(0, '#fff'); g.addColorStop(.5, '#8fe8ff'); g.addColorStop(1, 'rgba(76,201,240,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(me.x, me.y, 12, 0, TAU); cx.fill();
        if (!c) { const tx = -Math.sin(ang) * dir, ty = Math.cos(ang) * dir; cx.strokeStyle = 'rgba(255,255,255,.35)'; cx.setLineDash([3, 6]); cx.beginPath(); cx.moveTo(me.x, me.y); cx.lineTo(me.x + tx * [220, 120, 60][D], me.y + ty * [220, 120, 60][D]); cx.stroke(); cx.setLineDash([]); } }
      ps = parts(cx, ps, dt, 0); fl = floats(cx, fl, dt); cx.restore();
      hud(cx, W, `☄️ ${score}`, '', `🏆 ${Math.max(A.best() || 0, score)}`);
      if (!started) tip(cx, W, H * .2, 'Toque para soltar e voar até o próximo planeta');
      A.score(`${score} planetas`);
    });
  } });

/* ============================ BOMBEIRO ============================ */
R({ id: 'bombeiro', name: 'Bombeiro', emoji: '🚒', color: '#d8302a', cat: CAT, desc: 'Apague o fogo antes que espalhe', fmt: v => v + ' incêndios',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root); const D = A.d;
    const C = 4, Rr = 6, BW = Math.min(W - 40, 340), BX = (W - BW) / 2, BY = 70, CW = BW / C, CH = (H - 210 - BY) / Rr;
    const NOZ = [W / 2, H - 92];
    let fire = Array.from({ length: Rr }, () => Array(C).fill(0)), dmg = 0, water = 100, put = 0, aim = null, t = 0, spawnT = 1, over = false, started = false, ps = [], fl = [], drops = [];
    const win = (r, c) => [BX + c * CW + CW / 2, BY + r * CH + CH / 2];
    A.on(cv, 'pointerdown', e => { started = true; aim = pt(cv, e); }); A.on(cv, 'pointermove', e => { if (aim) aim = pt(cv, e); }); A.on(window, 'pointerup', () => aim = null);
    A.loop(dt => {
      t += dt;
      if (!over && started) {
        const grow = [.09, .12, .15][D] * (1 + Math.min(1, put / 60));
        spawnT -= dt; if (spawnT <= 0) { spawnT = Math.max(.8, [3, 2.4, 1.9][D] - put * .03); const r = Math.floor(Math.random() * Rr), c = Math.floor(Math.random() * C); if (!fire[r][c]) fire[r][c] = .15; }
        let burning = 0;
        for (let r = 0; r < Rr; r++) for (let c = 0; c < C; c++) { if (fire[r][c] <= 0) continue; burning++; fire[r][c] = Math.min(1, fire[r][c] + grow * dt); if (fire[r][c] >= 1) { dmg += dt * [2.2, 3, 3.8][D];
            if (Math.random() < dt * .5) { const nb = [[r - 1, c], [r, c - 1], [r, c + 1], [r + 1, c]].filter(([a, b]) => a >= 0 && a < Rr && b >= 0 && b < C && !fire[a][b]); if (nb.length) { const [a, b] = nb[Math.floor(Math.random() * nb.length)]; fire[a][b] = .2; } } } }
        if (aim && water > 0) { water = Math.max(0, water - 22 * dt); for (let k = 0; k < 3; k++) { const a = Math.atan2(aim[1] - NOZ[1], aim[0] - NOZ[0]) + (Math.random() - .5) * .08; drops.push({ x: NOZ[0], y: NOZ[1], vx: Math.cos(a) * 700, vy: Math.sin(a) * 700, t: 1.2 }); } A.sfx.tone(200 + Math.random() * 100, .03, 'sawtooth', .008); }
        else water = Math.min(100, water + 14 * dt);
        for (const d of drops) { d.vy += 300 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.t -= dt;
          const c = Math.floor((d.x - BX) / CW), r = Math.floor((d.y - BY) / CH); if (r >= 0 && r < Rr && c >= 0 && c < C) { const [wx, wy] = win(r, c); if (Math.abs(d.x - wx) < CW * .38 && Math.abs(d.y - wy) < CH * .38 && fire[r][c] > 0) { d.t = 0; fire[r][c] -= .022; if (Math.random() < .2) ps.push({ x: d.x, y: d.y, vx: (Math.random() - .5) * 60, vy: -40 - Math.random() * 40, t: .6, c: 'rgba(220,220,230,.6)', r: 4 }); if (fire[r][c] <= 0) { fire[r][c] = 0; put++; A.sfx.good(); fl.push({ x: wx, y: wy - 10, s: '+1', t: .8 }); } } } }
        drops = drops.filter(d => d.t > 0 && d.y < H);
        if (dmg >= 100) { over = true; A.sfx.bad(); A.buzz([100, 50, 100]); A.after(() => A.over({ title: 'O prédio pegou fogo! 🚒', big: put, sub: 'incêndios apagados', value: put }), 700); }
      }
      const sky = cx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#2a1a40'); sky.addColorStop(1, '#d8704a'); cx.fillStyle = sky; cx.fillRect(0, 0, W, H);
      cx.fillStyle = '#3a2a4a'; for (let i = 0; i < 8; i++) { const x = i * (W / 7) - 20, h = 120 + (i * 53) % 120; cx.fillRect(x, H - 120 - h, W / 7 - 10, h); }
      cx.fillStyle = 'rgba(0,0,0,.3)'; cx.fillRect(BX + 8, BY - 14, BW, H); const bg = cx.createLinearGradient(BX, 0, BX + BW, 0); bg.addColorStop(0, '#b0503a'); bg.addColorStop(1, '#8a3a2a'); cx.fillStyle = bg; cx.fillRect(BX - 8, BY - 20, BW + 16, H);
      cx.fillStyle = 'rgba(0,0,0,.12)'; for (let y = BY - 20; y < H; y += 10) for (let x = BX - 8 + ((y / 10) % 2) * 12; x < BX + BW + 8; x += 24) cx.fillRect(x, y, 22, 1.5);
      cx.fillStyle = '#5a2a1a'; cx.fillRect(BX - 14, BY - 28, BW + 28, 10);
      for (let r = 0; r < Rr; r++) for (let c = 0; c < C; c++) { const [x, y] = win(r, c), w = CW * .62, h = CH * .64, f = fire[r][c];
        cx.fillStyle = '#d8c8b0'; cx.fillRect(x - w / 2 - 4, y - h / 2 - 4, w + 8, h + 8);
        const wg = cx.createLinearGradient(0, y - h / 2, 0, y + h / 2); if (f > 0) { wg.addColorStop(0, '#ffcf4a'); wg.addColorStop(1, '#ff5a1a'); } else { wg.addColorStop(0, '#9ad0f0'); wg.addColorStop(1, '#4a7aa0'); } cx.fillStyle = wg; cx.fillRect(x - w / 2, y - h / 2, w, h);
        cx.strokeStyle = '#d8c8b0'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(x, y - h / 2); cx.lineTo(x, y + h / 2); cx.moveTo(x - w / 2, y); cx.lineTo(x + w / 2, y); cx.stroke();
        if (f > 0) { for (let k = 0; k < 4; k++) { const fx = x - w / 2 + (k + .5) * w / 4, fh = (14 + f * CH * .7) * (.7 + .3 * Math.sin(t * 9 + k * 2 + r)); const g = cx.createLinearGradient(0, y + h / 2 - fh, 0, y + h / 2); g.addColorStop(0, 'rgba(255,240,120,0)'); g.addColorStop(.3, '#ffd23f'); g.addColorStop(1, '#ff4a1a'); cx.fillStyle = g; cx.beginPath(); cx.moveTo(fx - w / 8, y + h / 2); cx.quadraticCurveTo(fx - w / 10, y + h / 2 - fh * .6, fx, y + h / 2 - fh); cx.quadraticCurveTo(fx + w / 10, y + h / 2 - fh * .6, fx + w / 8, y + h / 2); cx.fill(); }
          if (f >= 1 && Math.random() < dt * 6) ps.push({ x: x + (Math.random() - .5) * w, y: y - h / 2, vx: (Math.random() - .5) * 20, vy: -60, t: 1.4, c: 'rgba(60,50,60,.5)', r: 6 + Math.random() * 6 }); } }
      drops.forEach(d => { cx.fillStyle = 'rgba(140,210,255,.85)'; cx.beginPath(); cx.arc(d.x, d.y, 3, 0, TAU); cx.fill(); });
      // caminhão
      cx.fillStyle = '#2a2a30'; cx.fillRect(0, H - 60, W, 60); cx.fillStyle = '#f0d040'; for (let x = 0; x < W; x += 40) cx.fillRect(x, H - 32, 20, 3);
      cx.fillStyle = '#d8302a'; rr(cx, W / 2 - 80, H - 96, 160, 44, 8); cx.fill(); cx.fillStyle = '#ffd6c0'; rr(cx, W / 2 + 40, H - 92, 30, 18, 4); cx.fill(); cx.fillStyle = '#c8c8d0'; cx.fillRect(W / 2 - 70, H - 102, 100, 6);
      for (const x of [W / 2 - 50, W / 2 + 50]) { cx.fillStyle = '#1a1a1a'; cx.beginPath(); cx.arc(x, H - 50, 13, 0, TAU); cx.fill(); cx.fillStyle = '#888'; cx.beginPath(); cx.arc(x, H - 50, 5, 0, TAU); cx.fill(); }
      cx.fillStyle = Math.sin(t * 10) > 0 ? '#4c9cf0' : '#ff3a3a'; cx.fillRect(W / 2 + 46, H - 104, 14, 8);
      const na = aim ? Math.atan2(aim[1] - NOZ[1], aim[0] - NOZ[0]) : -Math.PI / 2; cx.save(); cx.translate(NOZ[0], NOZ[1]); cx.rotate(na); cx.fillStyle = '#c8c8d0'; rr(cx, -4, -6, 34, 12, 4); cx.fill(); cx.restore();
      ps = parts(cx, ps, dt, -30); fl = floats(cx, fl, dt); vign(cx, W, H, .35);
      cx.fillStyle = 'rgba(0,0,0,.45)'; rr(cx, 20, H - 30, W - 40, 10, 5); cx.fill(); cx.fillStyle = '#4cc9f0'; rr(cx, 20, H - 30, (W - 40) * water / 100, 10, 5); cx.fill();
      cx.fillStyle = 'rgba(0,0,0,.45)'; rr(cx, 20, 56, W - 40, 8, 4); cx.fill(); cx.fillStyle = '#ff5d73'; rr(cx, 20, 56, (W - 40) * Math.min(1, dmg / 100), 8, 4); cx.fill();
      hud(cx, W, `🚒 ${put}`, `dano ${Math.floor(Math.min(100, dmg))}%`, `💧 ${Math.round(water)}%`);
      if (!started) tip(cx, W, H * .45, 'Segure o dedo no fogo para jogar água');
      A.score(`${put} incêndios`);
    });
  } });

/* ============================ BALÃO ============================ */
R({ id: 'balao', name: 'Balão ao Céu', emoji: '🎈', color: '#e8476a', cat: CAT, desc: 'Proteja o balão empurrando os perigos', fmt: v => v + ' m',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root); const D = A.d;
    const B = { x: W / 2, y: H * .66 }, SR = 34;
    let sh = { x: W / 2, y: H * .4, px: W / 2, py: H * .4 }, objs = [], h = 0, spawn = 1, over = false, started = false, t = 0, ps = [], clouds = [];
    for (let i = 0; i < 6; i++) clouds.push({ x: Math.random() * W, y: Math.random() * H, s: .5 + Math.random() });
    A.on(cv, 'pointerdown', e => { started = true; const [x, y] = pt(cv, e); sh.x = x; sh.y = y - 50; }); A.on(cv, 'pointermove', e => { if (e.buttons || e.pointerType === 'touch') { const [x, y] = pt(cv, e); sh.x = x; sh.y = y - 50; } });
    const mk = () => { const lv = Math.min(1, h / 3000), r = Math.random();
      if (r < .45) objs.push({ k: 'pedra', x: 30 + Math.random() * (W - 60), y: -30, vx: (Math.random() - .5) * 40, vy: 70 + lv * 80, r: 14 + Math.random() * 6 });
      else if (r < .75) { const L = Math.random() < .5; objs.push({ k: 'ave', x: L ? -30 : W + 30, y: 60 + Math.random() * H * .5, vx: (L ? 1 : -1) * (90 + lv * 60), vy: 25, r: 15 }); }
      else objs.push({ k: 'espinho', x: 30 + Math.random() * (W - 60), y: -30, vx: (Math.random() - .5) * 80, vy: 90 + lv * 70, r: 13, rot: 0 }); };
    A.loop(dt => {
      t += dt;
      if (!over && started) {
        const svx = (sh.x - sh.px) / Math.max(dt, .001), svy = (sh.y - sh.py) / Math.max(dt, .001); sh.px = sh.x; sh.py = sh.y;
        h += 40 * dt * [1, 1.15, 1.3][D]; spawn -= dt; if (spawn <= 0) { mk(); spawn = Math.max(.4, [1.5, 1.15, .9][D] - h / 4000); }
        for (const o of objs) { o.x += o.vx * dt; o.y += o.vy * dt; if (o.k === 'ave') o.y += Math.sin(t * 4 + o.x * .01) * 20 * dt; if (o.rot !== undefined) o.rot += dt * 3;
          const dx = o.x - sh.x, dy = o.y - sh.y, d = Math.hypot(dx, dy); if (d < SR + o.r) { const nx = dx / (d || 1), ny = dy / (d || 1); o.x = sh.x + nx * (SR + o.r); o.y = sh.y + ny * (SR + o.r); const pv = Math.max(160, Math.hypot(svx, svy) * .6); o.vx = nx * pv; o.vy = ny * pv; o.hit = 1; A.sfx.tone(320, .05, 'triangle', .05); burst(ps, o.x - nx * o.r, o.y - ny * o.r, '#bfe8ff', 6, 120); }
          if (o.hit) o.vy += 200 * dt;
          if (Math.hypot(o.x - B.x, o.y - (B.y - 20)) < 32 + o.r * .8) { over = true; A.sfx.tone(900, .15, 'square', .1, -800); A.buzz([80, 40, 80]); burst(ps, B.x, B.y - 20, '#e8476a', 40, 300); const m = Math.floor(h); A.after(() => A.over({ title: 'O balão estourou! 🎈', big: m + ' m', sub: 'de altura', value: m }), 900); break; } }
        objs = objs.filter(o => o.y < H + 60 && o.y > -80 && o.x > -80 && o.x < W + 80);
      }
      const k = Math.min(1, h / 2500), sky = cx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, `hsl(${205 + k * 40},${70 - k * 20}%,${60 - k * 35}%)`); sky.addColorStop(1, `hsl(${195 + k * 30},70%,${85 - k * 40}%)`); cx.fillStyle = sky; cx.fillRect(0, 0, W, H);
      if (k > .5) { cx.fillStyle = `rgba(255,255,255,${(k - .5) * 1.4})`; for (let i = 0; i < 50; i++) cx.fillRect((i * 79) % W, (i * 131) % H, 1.5, 1.5); }
      if (h < 200) { cx.fillStyle = '#5fb84a'; cx.fillRect(0, H - 40 + h * 3, W, 400); }
      clouds.forEach(c => { c.y += 30 * c.s * dt * (started ? 1 : .2); if (c.y > H + 60) { c.y = -60; c.x = Math.random() * W; } cx.fillStyle = `rgba(255,255,255,${.5 + c.s * .3})`; const r = 22 * c.s; cx.beginPath(); cx.arc(c.x, c.y, r, 0, TAU); cx.arc(c.x + r, c.y + 5, r * .8, 0, TAU); cx.arc(c.x - r, c.y + 6, r * .7, 0, TAU); cx.fill(); });
      for (const o of objs) { cx.save(); cx.translate(o.x, o.y);
        if (o.k === 'pedra') { cx.fillStyle = '#7a6a5a'; cx.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, r = o.r * (.85 + (i % 3) * .1); cx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } cx.fill(); cx.fillStyle = '#5a4a3a'; cx.beginPath(); cx.arc(-3, -3, o.r * .3, 0, TAU); cx.fill(); }
        else if (o.k === 'ave') { cx.scale(o.vx < 0 ? -1 : 1, 1); const f = Math.sin(t * 14) * 8; cx.fillStyle = '#2a2a3a'; cx.beginPath(); cx.ellipse(0, 0, 13, 7, 0, 0, TAU); cx.fill(); cx.beginPath(); cx.moveTo(-4, 0); cx.lineTo(-10, -10 - f); cx.lineTo(4, -2); cx.fill(); cx.fillStyle = '#ffb347'; cx.beginPath(); cx.moveTo(12, -2); cx.lineTo(19, 0); cx.lineTo(12, 2); cx.fill(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(8, -2, 2, 0, TAU); cx.fill(); }
        else { cx.rotate(o.rot); cx.fillStyle = '#8a8fa8'; cx.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = i % 2 ? o.r * .6 : o.r * 1.25; cx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } cx.fill(); cx.fillStyle = '#5a5f78'; cx.beginPath(); cx.arc(0, 0, o.r * .45, 0, TAU); cx.fill(); }
        cx.restore(); }
      if (!over) { const sw = Math.sin(t * 1.5) * 4; cx.strokeStyle = 'rgba(255,255,255,.8)'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(B.x + sw, B.y + 12); cx.quadraticCurveTo(B.x - 6, B.y + 40, B.x + 3, B.y + 70); cx.stroke();
        const g = cx.createRadialGradient(B.x - 12 + sw, B.y - 34, 3, B.x + sw, B.y - 20, 36); g.addColorStop(0, '#ffc0d0'); g.addColorStop(.4, '#e8476a'); g.addColorStop(1, '#9a1a3a'); cx.fillStyle = g; cx.beginPath(); cx.ellipse(B.x + sw, B.y - 20, 28, 33, 0, 0, TAU); cx.fill(); cx.fillStyle = '#9a1a3a'; cx.beginPath(); cx.moveTo(B.x - 5 + sw, B.y + 14); cx.lineTo(B.x + 5 + sw, B.y + 14); cx.lineTo(B.x + sw, B.y + 8); cx.fill();
        cx.fillStyle = 'rgba(255,255,255,.5)'; cx.beginPath(); cx.ellipse(B.x - 10 + sw, B.y - 34, 6, 10, -.5, 0, TAU); cx.fill(); }
      if (started && !over) { const g = cx.createRadialGradient(sh.x, sh.y, SR * .4, sh.x, sh.y, SR); g.addColorStop(0, 'rgba(140,220,255,.08)'); g.addColorStop(1, 'rgba(140,220,255,.45)'); cx.fillStyle = g; cx.beginPath(); cx.arc(sh.x, sh.y, SR, 0, TAU); cx.fill(); cx.strokeStyle = 'rgba(220,245,255,.9)'; cx.lineWidth = 2.5; cx.stroke(); }
      ps = parts(cx, ps, dt, 200);
      hud(cx, W, `🎈 ${Math.floor(h)} m`, '', `🏆 ${Math.max(A.best() || 0, Math.floor(h))} m`);
      if (!started) tip(cx, W, H * .3, 'Arraste o escudo para proteger o balão');
      A.score(`${Math.floor(h)} m`);
    });
  } });

/* ============================ PINTE O CHÃO ============================ */
R({ id: 'pintor', name: 'Pinte o Chão', emoji: '🎨', color: '#c23a8a', cat: CAT, desc: 'Deslize a bola e pinte tudo', fmt: v => 'nível ' + v,
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root);
    const btn = A.el('button'); btn.textContent = '↺ Recomeçar'; btn.style.cssText = 'position:absolute;left:50%;bottom:22px;transform:translateX(-50%);padding:11px 22px;border-radius:14px;background:rgba(8,6,20,.6);border:1px solid rgba(255,255,255,.2);color:#fff;font:800 14px Inter;z-index:2'; root.appendChild(btn);
    let lvl = 1, N, g, ball, start, paint, anim = null, done = false, t = 0, ps = [], hue = 0, moves = 0;
    const gen = () => { N = Math.min(11, 6 + Math.floor(lvl / 2)); const steps = 5 + Math.min(14, lvl * 2); let best = null;
      for (let tries = 0; tries < 300; tries++) {
        const G = Array.from({ length: N }, () => Array(N).fill(1)), lock = Array.from({ length: N }, () => Array(N).fill(0));
        let x = 1 + Math.floor(Math.random() * (N - 2)), y = 1 + Math.floor(Math.random() * (N - 2)); const st0 = [x, y]; G[y][x] = 0; let ok = 0;
        for (let s = 0; s < steps * 6 && ok < steps; s++) { const [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(Math.random() * 4)];
          let nx = x, ny = y; while (G[ny + dy][nx + dx] === 0) { nx += dx; ny += dy; }
          const L = 1 + Math.floor(Math.random() * 4), cut = []; let k = 0;
          while (k < L) { const ax = nx + dx, ay = ny + dy; if (ax < 1 || ay < 1 || ax > N - 2 || ay > N - 2 || lock[ay][ax] === 1) break; cut.push([ax, ay]); nx = ax; ny = ay; k++; }
          while (G[ny + dy][nx + dx] === 0) { nx += dx; ny += dy; } // depois de cavar, segue pelo chão que já existe
          if (nx === x && ny === y) continue;
          cut.forEach(([a, c]) => G[c][a] = 0); lock[ny + dy][nx + dx] = 1; x = nx; y = ny; ok++; }
        const floor = G.flat().filter(v => v === 0).length; if (!best || floor > best.f) best = { G, st0, f: floor }; if (ok >= steps * .7 && floor >= N * 2.5) break; }
      g = best.G; start = best.st0;
      ball = { x: start[0], y: start[1], px: start[0], py: start[1] }; paint = new Set([start[0] + ',' + start[1]]); done = false; anim = null; moves = 0; hue = (lvl * 47) % 360; };
    gen();
    const total = () => g.flat().filter(v => v === 0).length;
    const move = d => { if (anim || done) return; let { x, y } = ball, path = []; while (g[y + d.y] && g[y + d.y][x + d.x] === 0) { x += d.x; y += d.y; path.push([x, y]); } if (!path.length) { A.buzz(15); return; } moves++; anim = { from: [ball.x, ball.y], path, t: 0, T: Math.max(.12, path.length * .05) }; A.sfx.tone(300 + path.length * 40, .08, 'sine', .05, 200); };
    A.swipe(cv, move); A.on(btn, 'click', () => { ball = { x: start[0], y: start[1] }; paint = new Set([start[0] + ',' + start[1]]); anim = null; moves = 0; A.sfx.tap(); });
    A.loop(dt => {
      t += dt;
      const S = Math.min((W - 30) / N, (H - 190) / N), ox = (W - S * N) / 2, oy = 70 + (H - 190 - S * N) / 2;
      if (anim) { anim.t += dt; const k = Math.min(1, anim.t / anim.T), n = Math.floor(k * anim.path.length); for (let i = 0; i < n; i++) { const key = anim.path[i].join(','); if (!paint.has(key)) { paint.add(key); burst(ps, ox + (anim.path[i][0] + .5) * S, oy + (anim.path[i][1] + .5) * S, `hsl(${hue},80%,65%)`, 3, 60); } }
        if (k >= 1) { const [x, y] = anim.path[anim.path.length - 1]; ball.x = x; ball.y = y; anim = null; A.sfx.tone(180, .05, 'triangle', .04);
          if (paint.size >= total()) { done = true; A.sfx.win(); A.record(lvl); if (A.solved && A.solved()) return; A.after(() => { lvl++; gen(); }, 1200); } } }
      const bg = cx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, `hsl(${hue},35%,18%)`); bg.addColorStop(1, `hsl(${hue + 40},40%,10%)`); cx.fillStyle = bg; cx.fillRect(0, 0, W, H);
      cx.fillStyle = 'rgba(0,0,0,.35)'; rr(cx, ox - 8, oy - 2, S * N + 16, S * N + 18, 16); cx.fill();
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = ox + x * S, Y = oy + y * S;
        if (g[y][x]) { const wg = cx.createLinearGradient(0, Y, 0, Y + S); wg.addColorStop(0, `hsl(${hue + 200},18%,34%)`); wg.addColorStop(1, `hsl(${hue + 200},18%,24%)`); cx.fillStyle = wg; rr(cx, X + 1, Y + 1, S - 2, S - 2, S * .18); cx.fill(); cx.fillStyle = 'rgba(255,255,255,.08)'; rr(cx, X + 3, Y + 3, S - 6, S * .25, S * .1); cx.fill(); }
        else { const p = paint.has(x + ',' + y); cx.fillStyle = p ? `hsl(${hue + (x + y) * 4},75%,${58 + Math.sin(t * 3 + x + y) * 4}%)` : '#e8e4ef'; rr(cx, X + 2, Y + 2, S - 4, S - 4, S * .14); cx.fill(); if (!p) { cx.fillStyle = 'rgba(0,0,0,.06)'; rr(cx, X + 2, Y + S * .7, S - 4, S * .3 - 2, S * .1); cx.fill(); } } }
      let bx = ball.x, by = ball.y; if (anim) { const k = Math.min(1, anim.t / anim.T), e = k * k * (3 - 2 * k), L = anim.path[anim.path.length - 1]; bx = anim.from[0] + (L[0] - anim.from[0]) * e; by = anim.from[1] + (L[1] - anim.from[1]) * e; }
      const BX = ox + (bx + .5) * S, BY = oy + (by + .5) * S; cx.fillStyle = 'rgba(0,0,0,.3)'; cx.beginPath(); cx.ellipse(BX + 3, BY + S * .28, S * .3, S * .1, 0, 0, TAU); cx.fill();
      const bgr = cx.createRadialGradient(BX - S * .12, BY - S * .14, 2, BX, BY, S * .36); bgr.addColorStop(0, '#fff'); bgr.addColorStop(.3, `hsl(${hue},85%,62%)`); bgr.addColorStop(1, `hsl(${hue},80%,32%)`); cx.fillStyle = bgr; cx.beginPath(); cx.arc(BX, BY, S * .34, 0, TAU); cx.fill();
      ps = parts(cx, ps, dt, 0);
      const pct = Math.floor(paint.size / total() * 100); hud(cx, W, `🎨 Nível ${lvl}`, `${pct}%`, `jogadas ${moves}`);
      if (done) tip(cx, W, oy + S * N / 2, 'Tudo pintado! ✨');
      else if (lvl === 1 && moves === 0) tip(cx, W, H - 90, 'Deslize o dedo: a bola só para na parede');
      A.score(`Nível ${lvl}`);
    });
  } });

})();
