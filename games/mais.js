/* Mais jogos: bolhas, nave, jogo da onça, tanques, palavra secreta */
'use strict';
(() => {
const R = Arcade.register, TAU = Math.PI * 2;
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const hud = (cx, W, l, c, r) => { cx.fillStyle = 'rgba(0,0,0,.42)'; rr(cx, 10, 10, W - 20, 38, 12); cx.fill(); cx.fillStyle = '#fff'; cx.font = '800 15px Inter'; cx.textBaseline = 'alphabetic'; cx.textAlign = 'left'; cx.fillText(l, 22, 35); cx.textAlign = 'center'; cx.fillText(c, W / 2, 35); cx.textAlign = 'right'; cx.fillText(r, W - 22, 35); };
const tip = (cx, W, y, t) => { cx.font = '800 14px Inter'; const w = cx.measureText(t).width + 36; cx.fillStyle = 'rgba(0,0,0,.55)'; rr(cx, W / 2 - w / 2, y - 22, w, 40, 12); cx.fill(); cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.fillText(t, W / 2, y + 3); };
const winFmt = v => v + (v === 1 ? ' vitória' : ' vitórias');
const pt = (cv, e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

/* ============================ BOLHAS ============================ */
R({ id: 'bolhas', name: 'Bolhas', emoji: '🫧', color: '#3a7bd5', cat: 'Ação', desc: 'Junte 3 bolhas da mesma cor', fmt: v => v + ' pts',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root); const D = A.d;
    const COLS = 9, r = W / (COLS * 2 + 1), RH = r * Math.sqrt(3), NC = [4, 5, 6][D];
    const PAL = ['#ff5d73', '#ffd23f', '#3ddc97', '#4cc9f0', '#b07cff', '#ff9f43'];
    const SH = [W / 2, H - 70], TOP = 56, MAXR = Math.floor((SH[1] - 50 - TOP) / RH);
    let g = [], par = 0, ball = null, cur, next, aim = -Math.PI / 2, score = 0, shots = 0, over = false, aiming = false, fall = [], parts = [], pops = [];
    const cols = row => (row + par) % 2 ? COLS - 1 : COLS;
    const pos = (row, c) => [r + c * 2 * r + ((row + par) % 2 ? r : 0), TOP + r + row * RH];
    const get = (row, c) => g[row] && g[row][c];
    const newRow = () => Array.from({ length: COLS }, () => Math.floor(Math.random() * NC));
    for (let i = 0; i < 6; i++) g.push(newRow());
    const nbr = (row, c) => { const o = (row + par) % 2; return [[row, c - 1], [row, c + 1], [row - 1, c - 1 + o], [row - 1, c + o], [row + 1, c - 1 + o], [row + 1, c + o]].filter(([a, b]) => a >= 0 && b >= 0 && b < cols(a)); };
    const present = () => { const s = new Set(); g.forEach((row, i) => row.forEach((v, c) => { if (v != null && c < cols(i)) s.add(v); })); return [...s]; };
    const pick = () => { const p = present(); return p.length ? p[Math.floor(Math.random() * p.length)] : Math.floor(Math.random() * NC); };
    cur = pick(); next = pick();
    const fire = () => { if (ball || over) return; ball = { x: SH[0], y: SH[1], vx: Math.cos(aim) * 950, vy: Math.sin(aim) * 950, c: cur }; cur = next; next = pick(); A.sfx.tone(600, .06, 'sine', .05, 300); };
    const setAim = e => { const [x, y] = pt(cv, e); let a = Math.atan2(y - SH[1], x - SH[0]); if (a > -.12) a = a > Math.PI / 2 ? -Math.PI + .12 : -.12; if (a < -Math.PI + .12) a = -Math.PI + .12; aim = a; };
    A.on(cv, 'pointerdown', e => { aiming = true; setAim(e); }); A.on(cv, 'pointermove', e => { if (aiming) setAim(e); }); A.on(window, 'pointerup', () => { if (aiming) { aiming = false; fire(); } });
    const snap = (b) => {
      let best = null, bd = 1e9;
      for (let row = 0; row <= MAXR + 1; row++) for (let c = 0; c < cols(row); c++) { if (get(row, c) != null) continue; if (row > 0 && !nbr(row, c).some(([a, k]) => get(a, k) != null)) continue; const [x, y] = pos(row, c), d = Math.hypot(x - b.x, y - b.y); if (d < bd) { bd = d; best = [row, c]; } }
      if (!best) return; const [row, c] = best; while (g.length <= row) g.push(Array(COLS).fill(null)); g[row][c] = b.c;
      // grupo
      const seen = new Set([row + ',' + c]), st = [[row, c]], grp = [];
      while (st.length) { const [a, k] = st.pop(); grp.push([a, k]); for (const [x, y] of nbr(a, k)) { const key = x + ',' + y; if (!seen.has(key) && get(x, y) === b.c) { seen.add(key); st.push([x, y]); } } }
      shots++;
      if (grp.length >= 3) {
        grp.forEach(([a, k]) => { const [x, y] = pos(a, k); for (let i = 0; i < 6; i++) parts.push({ x, y, vx: (Math.random() - .5) * 260, vy: (Math.random() - .5) * 260, t: .5, c: PAL[g[a][k]] }); g[a][k] = null; });
        score += grp.length * 10; A.sfx.good();
        // soltas
        const con = new Set(), q = []; for (let c2 = 0; c2 < cols(0); c2++) if (get(0, c2) != null) { con.add('0,' + c2); q.push([0, c2]); }
        while (q.length) { const [a, k] = q.pop(); for (const [x, y] of nbr(a, k)) { const key = x + ',' + y; if (!con.has(key) && get(x, y) != null) { con.add(key); q.push([x, y]); } } }
        let nf = 0; g.forEach((rw, a) => rw.forEach((v, k) => { if (v != null && k < cols(a) && !con.has(a + ',' + k)) { const [x, y] = pos(a, k); fall.push({ x, y, vy: 0, c: v }); rw[k] = null; nf++; } }));
        if (nf) { score += nf * 20; pops.push({ x: W / 2, y: H * .45, s: `+${nf * 20} queda!`, t: 1 }); A.sfx.win(); }
        while (g.length && g[g.length - 1].every((v, k) => v == null || k >= cols(g.length - 1))) g.pop();
        if (!g.length) { score += 200; pops.push({ x: W / 2, y: H * .4, s: 'Limpou tudo! +200', t: 1.4 }); for (let i = 0; i < 5; i++) { par ^= 1; g.unshift(newRow()); } }
      } else { A.sfx.tone(300, .05, 'triangle', .05); if (shots % [8, 6, 5][D] === 0) { par ^= 1; g.unshift(newRow()); A.sfx.tone(160, .2, 'sawtooth', .06); A.buzz(40); } }
      if (!present().includes(cur)) cur = pick(); if (!present().includes(next)) next = pick();
      if (g.some((rw, a) => a >= MAXR && rw.some((v, k) => v != null && k < cols(a)))) { over = true; A.sfx.bad(); A.after(() => A.over({ title: 'As bolhas chegaram! 🫧', big: score, sub: 'pontos', value: score }), 700); }
    };
    const bub = (x, y, c, rad = r) => { const gr = cx.createRadialGradient(x - rad * .35, y - rad * .35, rad * .1, x, y, rad); gr.addColorStop(0, '#fff'); gr.addColorStop(.25, PAL[c]); gr.addColorStop(1, 'rgba(0,0,0,.35)'); cx.fillStyle = PAL[c]; cx.beginPath(); cx.arc(x, y, rad * .95, 0, TAU); cx.fill(); cx.fillStyle = gr; cx.globalAlpha = .55; cx.fill(); cx.globalAlpha = 1; };
    A.loop(dt => {
      if (ball) { const steps = 4; for (let s = 0; s < steps && ball; s++) { ball.x += ball.vx * dt / steps; ball.y += ball.vy * dt / steps; if (ball.x < r) { ball.x = r; ball.vx *= -1; } if (ball.x > W - r) { ball.x = W - r; ball.vx *= -1; }
          let hit = ball.y < TOP + r; if (!hit) for (let a = 0; a < g.length && !hit; a++) for (let k = 0; k < cols(a); k++) if (g[a][k] != null) { const [x, y] = pos(a, k); if (Math.hypot(x - ball.x, y - ball.y) < r * 1.7) { hit = true; break; } }
          if (hit) { snap(ball); ball = null; } } }
      const bg = cx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#16224a'); bg.addColorStop(1, '#0a3a5a'); cx.fillStyle = bg; cx.fillRect(0, 0, W, H);
      cx.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < 12; i++) { cx.beginPath(); cx.arc((i * 97) % W, (i * 173) % H, 20 + i * 3, 0, TAU); cx.fill(); }
      const ly = TOP + r + MAXR * RH - r; cx.strokeStyle = 'rgba(255,93,115,.5)'; cx.setLineDash([8, 8]); cx.lineWidth = 2; cx.beginPath(); cx.moveTo(0, ly); cx.lineTo(W, ly); cx.stroke(); cx.setLineDash([]);
      g.forEach((rw, a) => rw.forEach((v, k) => { if (v != null && k < cols(a)) { const [x, y] = pos(a, k); bub(x, y, v); } }));
      if (aiming && !ball) { cx.fillStyle = 'rgba(255,255,255,.55)'; let x = SH[0], y = SH[1], vx = Math.cos(aim), vy = Math.sin(aim); const n = [40, 26, 14][D]; for (let i = 0; i < n; i++) { x += vx * 16; y += vy * 16; if (x < r || x > W - r) vx *= -1; if (y < TOP) break; cx.beginPath(); cx.arc(x, y, 2.5, 0, TAU); cx.fill(); } }
      if (ball) bub(ball.x, ball.y, ball.c);
      fall.forEach(f => { f.vy += 1400 * dt; f.y += f.vy * dt; bub(f.x, f.y, f.c); }); fall = fall.filter(f => f.y < H + 40);
      parts.forEach(q => { q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt; cx.globalAlpha = Math.max(0, q.t * 2); cx.fillStyle = q.c; cx.beginPath(); cx.arc(q.x, q.y, 3, 0, TAU); cx.fill(); }); cx.globalAlpha = 1; parts = parts.filter(q => q.t > 0);
      // canhão
      cx.save(); cx.translate(SH[0], SH[1]); cx.rotate(aim + Math.PI / 2); cx.fillStyle = '#c8d0dc'; rr(cx, -9, -48, 18, 44, 6); cx.fill(); cx.restore();
      cx.fillStyle = '#2a3a5a'; cx.beginPath(); cx.arc(SH[0], SH[1], 30, 0, TAU); cx.fill(); if (!ball) bub(SH[0], SH[1], cur);
      cx.fillStyle = 'rgba(255,255,255,.7)'; cx.font = '700 12px Inter'; cx.textAlign = 'center'; cx.fillText('próxima', SH[0] + 80, SH[1] - 22); bub(SH[0] + 80, SH[1], next, r * .75);
      for (const p of pops) { p.t -= dt; p.y -= 30 * dt; cx.globalAlpha = Math.max(0, Math.min(1, p.t * 2)); cx.fillStyle = '#ffd23f'; cx.font = '900 22px Inter'; cx.fillText(p.s, p.x, p.y); } cx.globalAlpha = 1; pops = pops.filter(p => p.t > 0);
      hud(cx, W, `🫧 ${score}`, `faltam ${[8, 6, 5][D] - shots % [8, 6, 5][D]} p/ descer`, `🏆 ${Math.max(A.best() || 0, score)}`);
      if (shots === 0 && !aiming) tip(cx, W, H * .62, 'Arraste para mirar e solte para atirar');
      A.score(`${score} pts`);
    });
  } });

/* ============================ NAVE ESTELAR ============================ */
R({ id: 'nave', name: 'Nave Estelar', emoji: '🚀', color: '#2b2d6e', cat: 'Ação', desc: 'Atire e sobreviva às ondas', fmt: v => v + ' pts',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root); const D = A.d;
    let s = { x: W / 2, y: H - 90 }, lives = [4, 3, 2][D], inv = 2, bullets = [], eb = [], foes = [], items = [], parts = [], score = 0, fireT = 0, power = 1, wave = 0, waveT = 1, over = false, t = 0, drag = null, started = false;
    const stars = Array.from({ length: 90 }, () => [Math.random() * W, Math.random() * H, Math.random() * 2 + .5]);
    A.on(cv, 'pointerdown', e => { started = true; const [x, y] = pt(cv, e); drag = [x - s.x, y - s.y]; });
    A.on(cv, 'pointermove', e => { if (!drag) return; const [x, y] = pt(cv, e); s.x = Math.max(16, Math.min(W - 16, x - drag[0])); s.y = Math.max(70, Math.min(H - 30, y - drag[1])); });
    A.on(window, 'pointerup', () => drag = null);
    const boom = (x, y, c, n = 16) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = Math.random() * 220; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: .6, c }); } };
    const spawnWave = () => { wave++; const n = 5 + wave * 2, sp = [.8, 1, 1.25][D];
      for (let i = 0; i < n; i++) { const r = Math.random(), type = wave > 2 && r < .2 ? 'tank' : wave > 1 && r < .5 ? 'shoot' : 'basic';
        foes.push({ type, x: 30 + Math.random() * (W - 60), y: -30 - i * 55, hp: type === 'tank' ? 4 : 1, sp: (type === 'tank' ? 45 : 80 + Math.random() * 40) * sp, ph: Math.random() * TAU, ft: 1 + Math.random() * 2 }); }
      if (wave % 5 === 0) foes.push({ type: 'boss', x: W / 2, y: -80, hp: 30 + wave * 4, max: 30 + wave * 4, sp: 40, ph: 0, ft: 1 });
    };
    A.loop(dt => {
      t += dt;
      if (!over && started) {
        fireT -= dt; if (fireT <= 0) { fireT = .17; for (let k = 0; k < power; k++) { const off = (k - (power - 1) / 2); bullets.push({ x: s.x + off * 10, y: s.y - 20, vx: off * 70, vy: -620 }); } A.sfx.tone(1200, .03, 'square', .015); }
        if (!foes.length) { waveT -= dt; if (waveT <= 0) { spawnWave(); waveT = 1.2; } }
        inv = Math.max(0, inv - dt);
        for (const b of bullets) { b.x += b.vx * dt; b.y += b.vy * dt; }
        for (const f of foes) { f.ph += dt; if (f.type === 'boss') { f.y = Math.min(110, f.y + f.sp * dt); f.x = W / 2 + Math.sin(f.ph * .8) * (W / 2 - 70); } else { f.y += f.sp * dt; f.x += Math.sin(f.ph * 2) * (f.type === 'basic' ? 60 : 30) * dt; }
          if (f.y > 0 && (f.type === 'shoot' || f.type === 'boss')) { f.ft -= dt; if (f.ft <= 0) { f.ft = f.type === 'boss' ? [1, .7, .5][D] : [2.6, 2, 1.5][D]; const a = Math.atan2(s.y - f.y, s.x - f.x), v = [150, 190, 240][D]; if (f.type === 'boss') for (let k = -2; k <= 2; k++) eb.push({ x: f.x, y: f.y + 30, vx: Math.cos(a + k * .25) * v, vy: Math.sin(a + k * .25) * v }); else eb.push({ x: f.x, y: f.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v }); } }
          for (const b of bullets) if (!b.dead && Math.abs(b.x - f.x) < (f.type === 'boss' ? 60 : 18) && Math.abs(b.y - f.y) < (f.type === 'boss' ? 34 : 18)) { b.dead = true; f.hp--; if (f.hp <= 0) { f.dead = true; const v = { basic: 10, shoot: 20, tank: 40, boss: 300 }[f.type]; score += v; boom(f.x, f.y, f.type === 'boss' ? '#ff9f43' : '#ffd23f', f.type === 'boss' ? 60 : 16); A.sfx.tone(180, .15, 'sawtooth', .06, -100); if (f.type === 'boss' || Math.random() < .1) items.push({ x: f.x, y: f.y, k: Math.random() < .6 || power >= 3 ? (power >= 3 ? 'vida' : 'P') : 'vida' }); } else A.sfx.tone(500, .02, 'square', .02); break; }
          if (f.y > H + 40) f.dead = true;
          if (!inv && Math.abs(f.x - s.x) < (f.type === 'boss' ? 60 : 22) && Math.abs(f.y - s.y) < (f.type === 'boss' ? 34 : 22)) { if (f.type !== 'boss') f.dead = true; hurt(); } }
        for (const b of eb) { b.x += b.vx * dt; b.y += b.vy * dt; if (!inv && Math.hypot(b.x - s.x, b.y - s.y) < 13) { b.dead = true; hurt(); } }
        for (const it of items) { it.y += 90 * dt; if (Math.hypot(it.x - s.x, it.y - s.y) < 28) { it.dead = true; if (it.k === 'P') power = Math.min(3, power + 1); else lives = Math.min(6, lives + 1); A.sfx.good(); } }
        bullets = bullets.filter(b => !b.dead && b.y > -20); eb = eb.filter(b => !b.dead && b.y < H + 20 && b.y > -40 && b.x > -20 && b.x < W + 20); foes = foes.filter(f => !f.dead); items = items.filter(i => !i.dead && i.y < H + 20);
      }
      function hurt() { if (inv || over) return; lives--; inv = 2; power = Math.max(1, power - 1); boom(s.x, s.y, '#4cc9f0', 24); A.sfx.bad(); A.buzz(80); if (lives <= 0) { over = true; A.after(() => A.over({ title: 'Nave destruída! 🚀', big: score, sub: `pontos · onda ${wave}`, value: score }), 800); } }
      cx.fillStyle = '#05061a'; cx.fillRect(0, 0, W, H);
      stars.forEach(st => { st[1] += st[2] * 40 * dt; if (st[1] > H) { st[1] = 0; st[0] = Math.random() * W; } cx.fillStyle = `rgba(200,220,255,${st[2] / 3})`; cx.fillRect(st[0], st[1], st[2], st[2] * 2); });
      const neb = cx.createRadialGradient(W * .3, (t * 15) % (H * 2) - H * .5, 10, W * .3, (t * 15) % (H * 2) - H * .5, 260); neb.addColorStop(0, 'rgba(160,60,200,.18)'); neb.addColorStop(1, 'rgba(160,60,200,0)'); cx.fillStyle = neb; cx.fillRect(0, 0, W, H);
      cx.fillStyle = '#7fffd4'; for (const b of bullets) { cx.fillRect(b.x - 1.5, b.y - 8, 3, 14); }
      cx.fillStyle = '#ff5d73'; for (const b of eb) { cx.beginPath(); cx.arc(b.x, b.y, 5, 0, TAU); cx.fill(); }
      for (const f of foes) { cx.save(); cx.translate(f.x, f.y);
        if (f.type === 'boss') { cx.fillStyle = '#6a2a8a'; cx.beginPath(); cx.moveTo(-64, -10); cx.lineTo(-30, -34); cx.lineTo(30, -34); cx.lineTo(64, -10); cx.lineTo(40, 30); cx.lineTo(-40, 30); cx.fill(); cx.fillStyle = '#ff5d73'; cx.beginPath(); cx.arc(0, 0, 14, 0, TAU); cx.fill(); cx.fillStyle = '#ffd23f'; cx.fillRect(-50, 18, 12, 14); cx.fillRect(38, 18, 12, 14);
          cx.fillStyle = 'rgba(0,0,0,.5)'; cx.fillRect(-50, -48, 100, 6); cx.fillStyle = '#ff5d73'; cx.fillRect(-50, -48, 100 * f.hp / f.max, 6); }
        else { const col = { basic: '#e84a5f', shoot: '#ff9f43', tank: '#8a8fa8' }[f.type], sz = f.type === 'tank' ? 20 : 15; cx.fillStyle = col; cx.beginPath(); cx.moveTo(0, sz); cx.lineTo(-sz, -sz * .6); cx.lineTo(-sz * .3, -sz * .2); cx.lineTo(0, -sz * .8); cx.lineTo(sz * .3, -sz * .2); cx.lineTo(sz, -sz * .6); cx.fill(); cx.fillStyle = '#ffe9a8'; cx.beginPath(); cx.arc(0, 0, sz * .25, 0, TAU); cx.fill(); }
        cx.restore(); }
      for (const it of items) { cx.fillStyle = it.k === 'P' ? '#3ddc97' : '#ff5d73'; cx.beginPath(); cx.arc(it.x, it.y, 13, 0, TAU); cx.fill(); cx.fillStyle = '#fff'; cx.font = '900 14px Inter'; cx.textAlign = 'center'; cx.fillText(it.k === 'P' ? 'P' : '❤', it.x, it.y + 5); }
      if (!over && (inv === 0 || Math.floor(t * 12) % 2)) { cx.save(); cx.translate(s.x, s.y); const fl = 10 + Math.random() * 8; cx.fillStyle = '#ffb347'; cx.beginPath(); cx.moveTo(-5, 14); cx.lineTo(0, 14 + fl); cx.lineTo(5, 14); cx.fill();
        cx.fillStyle = '#dfe8f5'; cx.beginPath(); cx.moveTo(0, -22); cx.lineTo(8, -4); cx.lineTo(20, 10); cx.lineTo(8, 12); cx.lineTo(0, 16); cx.lineTo(-8, 12); cx.lineTo(-20, 10); cx.lineTo(-8, -4); cx.fill(); cx.fillStyle = '#4cc9f0'; cx.beginPath(); cx.ellipse(0, -6, 4, 8, 0, 0, TAU); cx.fill(); cx.fillStyle = '#e84a5f'; cx.fillRect(-19, 6, 4, 6); cx.fillRect(15, 6, 4, 6); cx.restore(); }
      parts.forEach(q => { q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt; cx.globalAlpha = Math.max(0, q.t * 1.6); cx.fillStyle = q.c; cx.fillRect(q.x - 1.5, q.y - 1.5, 3, 3); }); cx.globalAlpha = 1; parts = parts.filter(q => q.t > 0);
      hud(cx, W, `🚀 ${score}`, `Onda ${wave}`, '❤️'.repeat(Math.max(0, lives)));
      if (!started) tip(cx, W, H * .55, 'Arraste para mover · os tiros são automáticos');
      A.score(`${score} pts`);
    });
  } });

/* ============================ JOGO DA ONÇA ============================ */
// tabuleiro 5x5 (alquerque) + triângulo da toca
const OP = []; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) OP.push([x, y]); OP.push([1, 5], [2, 5], [3, 5], [0, 6], [2, 6], [4, 6]);
const OI = (x, y) => OP.findIndex(p => p[0] === x && p[1] === y);
const OADJ = OP.map(() => []);
const oe = (a, b) => { if (a < 0 || b < 0) return; if (!OADJ[a].includes(b)) OADJ[a].push(b); if (!OADJ[b].includes(a)) OADJ[b].push(a); };
for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { const i = OI(x, y); if (x < 4) oe(i, OI(x + 1, y)); if (y < 4) oe(i, OI(x, y + 1)); if ((x + y) % 2 === 0) { if (x < 4 && y < 4) oe(i, OI(x + 1, y + 1)); if (x > 0 && y < 4) oe(i, OI(x - 1, y + 1)); } }
[[[2, 4], [1, 5]], [[2, 4], [2, 5]], [[2, 4], [3, 5]], [[1, 5], [2, 5]], [[2, 5], [3, 5]], [[1, 5], [0, 6]], [[2, 5], [2, 6]], [[3, 5], [4, 6]], [[0, 6], [2, 6]], [[2, 6], [4, 6]]].forEach(([a, b]) => oe(OI(...a), OI(...b)));
const OJ = OP.map((p, a) => OADJ[a].map(b => { const q = OP[b], c = OI(q[0] * 2 - p[0], q[1] * 2 - p[1]); return c >= 0 && OADJ[b].includes(c) ? [b, c] : null; }).filter(Boolean));
let ocMode = 'cpu', ocSide = 'd';
R({ id: 'onca', two: true, name: 'Jogo da Onça', emoji: '🐆', color: '#b5762a', cat: 'Tabuleiro', desc: 'A onça contra 14 cachorros', fmt: winFmt,
  start(root, A) {
    const w = A.el('div', 'g-wrap'); root.appendChild(w);
    w.innerHTML = `<div class="g-row"><button class="chip" data-m="cpu">Contra o dragão</button><button class="chip" data-m="2p">2 jogadores</button></div><div class="g-row oc-side"><span style="align-self:center;color:var(--dim);font-weight:700;font-size:13px">Você joga com:</span><button class="chip" data-s="d">🐕 Cachorros</button><button class="chip" data-s="o">🐆 Onça</button></div><div class="msg"></div><svg class="bsvg" viewBox="-50 -50 500 700" style="max-height:62vh;width:auto;max-width:100%"></svg><div class="tally"></div>`;
    const svg = w.querySelector('svg'), msg = w.querySelector('.msg'), tl = w.querySelector('.tally'), sideRow = w.querySelector('.oc-side');
    let b, turn, caps, sel, chain, over, busy, plies, last;
    const G = 100, XY = i => [OP[i][0] * G, OP[i][1] * G];
    const jag = bd => bd.indexOf(2);
    const jagMoves = (bd, cp) => { const j = jag(bd), out = []; OADJ[j].forEach(t => { if (!bd[t]) out.push({ path: [j, t], cap: [] }); });
      const dfs = (p, nb, path, cap) => { for (const [o, t] of OJ[p]) if (nb[o] === 1 && !nb[t]) { const x = nb.slice(); x[p] = 0; x[o] = 0; x[t] = 2; const np = path.concat(t), nc = cap.concat(o); out.push({ path: np, cap: nc }); if (cp + nc.length < 5) dfs(t, x, np, nc); } };
      dfs(j, bd, [j], []); return out; };
    const dogMoves = bd => { const out = []; bd.forEach((v, i) => { if (v === 1) OADJ[i].forEach(t => { if (!bd[t]) out.push({ path: [i, t], cap: [] }); }); }); return out; };
    const apply = (bd, mv) => { const x = bd.slice(), f = mv.path[0], t = mv.path[mv.path.length - 1], v = x[f]; x[f] = 0; mv.cap.forEach(c => x[c] = 0); x[t] = v; return x; };
    const evalJ = (bd, cp) => { if (cp >= 5) return 1e4; const jm = jagMoves(bd, cp); if (!jm.length) return -1e4; let threat = 0; jm.forEach(m => threat = Math.max(threat, m.cap.length)); return cp * 300 + jm.length * 12 + threat * 90 - OP[jag(bd)][1] * 4; };
    const search = (bd, cp, side, d, al, be) => { // valor do ponto de vista de "side" (2 onça / 1 cachorros)
      if (cp >= 5) return side === 2 ? 1e4 + d : -1e4 - d;
      const ms = side === 2 ? jagMoves(bd, cp) : dogMoves(bd);
      if (!ms.length) return side === 2 ? -1e4 - d : 1e4 + d;
      if (d === 0) { const e = evalJ(bd, cp); return side === 2 ? e : -e; }
      let best = -1e9; for (const m of ms) { const v = -search(apply(bd, m), cp + m.cap.length, 3 - side, d - 1, -be, -al); if (v > best) best = v; if (best > al) al = best; if (al >= be) break; } return best; };
    const human = () => ocMode === '2p' || (turn === 2) === (ocSide === 'o');
    const reset = () => { b = Array(OP.length).fill(0); for (let i = 0; i < 15; i++) b[i] = 1; b[OI(2, 2)] = 2; turn = 2; caps = 0; sel = -1; chain = null; over = false; busy = false; plies = 0; last = [];
      w.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', x.dataset.m === ocMode)); w.querySelectorAll('[data-s]').forEach(x => x.setAttribute('aria-pressed', x.dataset.s === ocSide)); sideRow.style.display = ocMode === '2p' ? 'none' : '';
      draw(); if (!human()) { busy = true; A.after(cpu, 700); } };
    const cpu = () => { const D = [2, 3, 4][A.d], side = turn, ms = A.shuffle(side === 2 ? jagMoves(b, caps) : dogMoves(b)); let best = null, bv = -1e9;
      for (const m of ms) { const v = -search(apply(b, m), caps + m.cap.length, 3 - side, D - 1, -1e9, 1e9) + Math.random() * [120, 25, 2][A.d] + m.cap.length * (side === 2 ? 5 : 0); if (v > bv) { bv = v; best = m; } }
      play(best); };
    const play = mv => { b = apply(b, mv); caps += mv.cap.length; last = mv.path; if (mv.cap.length) { A.sfx.bad(); A.buzz(50); } else A.sfx.tone(turn === 2 ? 330 : 520, .08, 'triangle', .07); next(); };
    const next = () => { turn = 3 - turn; sel = -1; chain = null; busy = false; plies++;
      if (caps >= 5) return finish(2); const ms = turn === 2 ? jagMoves(b, caps) : dogMoves(b); if (!ms.length) return finish(turn === 2 ? 1 : 2); if (plies >= 160) return finish(0);
      draw(); if (!human()) { busy = true; A.after(cpu, 600); } };
    const finish = p => { over = true; draw(); let t; if (p === 0) t = 'Empate!'; else if (ocMode === 'cpu') t = (p === 2) === (ocSide === 'o') ? 'Você venceu! 🎉' : 'O dragão venceu 🐉'; else t = p === 2 ? 'A onça venceu! 🐆' : 'Os cachorros venceram! 🐕';
      msg.textContent = t; if (ocMode === 'cpu' && /^Você/.test(t)) { A.record((A.best() || 0) + 1); A.sfx.win(); } A.after(() => A.over({ title: t, big: p === 2 ? '🐆' : p === 1 ? '🐕' : '🤝', sub: p === 2 ? 'A onça capturou 5 cachorros' : p === 1 ? 'A onça ficou presa' : 'Jogo da Onça' }), 1200); };
    const draw = () => {
      let s = `<defs><linearGradient id="ocw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9b27a"/><stop offset="1" stop-color="#9c6a35"/></linearGradient><radialGradient id="ocj" cx=".35" cy=".3"><stop offset="0" stop-color="#ffd27a"/><stop offset="1" stop-color="#c17a1a"/></radialGradient><radialGradient id="ocd" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#b9b2a2"/></radialGradient><filter id="ocs"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-opacity=".4"/></filter></defs>`;
      s += `<path d="M-40 -40 H440 V440 H440 L470 640 H-70 L-40 440 Z" fill="url(#ocw)" stroke="#5a3a1a" stroke-width="4" stroke-linejoin="round"/>`;
      OADJ.forEach((ns, a) => ns.forEach(c => { if (c > a) { const [x1, y1] = XY(a), [x2, y2] = XY(c); s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#4a2a10" stroke-width="5" stroke-linecap="round"/>`; } }));
      const hum = !over && human(), hints = new Set();
      if (hum && turn === 2) { const j = jag(b); if (chain) OJ[j].forEach(([o, t]) => { if (b[o] === 1 && !b[t]) hints.add(t); }); else jagMoves(b, caps).forEach(m => hints.add(m.path[1])); }
      if (hum && turn === 1 && sel >= 0) OADJ[sel].forEach(t => { if (!b[t]) hints.add(t); });
      OP.forEach((_, i) => { const [x, y] = XY(i); s += `<circle cx="${x}" cy="${y}" r="9" fill="#4a2a10"/>`; if (hints.has(i)) s += `<circle cx="${x}" cy="${y}" r="20" fill="rgba(61,220,151,.45)"/>`; if (last.includes(i)) s += `<circle cx="${x}" cy="${y}" r="13" fill="none" stroke="#ffd23f" stroke-width="3"/>`; });
      OP.forEach((_, i) => { if (!b[i]) return; const [x, y] = XY(i), J = b[i] === 2; s += `<g filter="url(#ocs)"><circle cx="${x}" cy="${y}" r="${J ? 38 : 32}" fill="url(#${J ? 'ocj' : 'ocd'})" stroke="${J ? '#7a4a10' : '#8a8270'}" stroke-width="3"/><text x="${x}" y="${y + (J ? 13 : 11)}" font-size="${J ? 36 : 30}" text-anchor="middle">${J ? '🐆' : '🐕'}</text></g>`;
        if (i === sel || (chain && J)) s += `<circle cx="${x}" cy="${y}" r="42" fill="none" stroke="#3ddc97" stroke-width="5"/>`; });
      OP.forEach((_, i) => { const [x, y] = XY(i); s += `<circle data-i="${i}" cx="${x}" cy="${y}" r="46" fill="transparent"/>`; });
      svg.innerHTML = s;
      const nm = ocMode === 'cpu' ? (ocSide === 'o' ? ['Você 🐆', 'Dragão 🐕'] : ['Dragão 🐆', 'Você 🐕']) : ['Onça 🐆', 'Cachorros 🐕'];
      tl.innerHTML = `<span>${nm[0]}<br><small>capturou <b>${caps}</b>/5</small></span><span>${nm[1]}<br><small>restam <b>${b.filter(v => v === 1).length}</b></small></span>`;
      if (!over) msg.textContent = !hum ? 'O dragão está pensando…' : chain ? 'Pule de novo ou toque na onça para parar' : turn === 2 ? `${ocMode === '2p' ? 'Vez da onça' : 'Sua vez'}: mova ou pule um cachorro` : `${ocMode === '2p' ? 'Vez dos cachorros' : 'Sua vez'}: ${sel >= 0 ? 'escolha para onde ir' : 'toque num cachorro'}`;
    };
    A.on(w, 'click', e => {
      const m = e.target.closest('[data-m]'); if (m) { ocMode = m.dataset.m; reset(); return; }
      const sd = e.target.closest('[data-s]'); if (sd) { ocSide = sd.dataset.s; reset(); return; }
      const c = e.target.closest('[data-i]'); if (!c || over || busy || !human()) return; const i = +c.dataset.i;
      if (turn === 2) { const j = jag(b);
        if (chain) { if (i === j) { last = chain; return next(); } const jp = OJ[j].find(([o, t]) => t === i && b[o] === 1 && !b[t]); if (!jp) return A.buzz(20); b[j] = 0; b[jp[0]] = 0; b[i] = 2; caps++; chain.push(i); A.sfx.bad(); A.buzz(50); if (caps >= 5 || !OJ[i].some(([o, t]) => b[o] === 1 && !b[t])) { last = chain; return next(); } draw(); return; }
        if (OADJ[j].includes(i) && !b[i]) return play({ path: [j, i], cap: [] });
        const jp = OJ[j].find(([o, t]) => t === i && b[o] === 1 && !b[t]); if (!jp) return A.buzz(20);
        b[j] = 0; b[jp[0]] = 0; b[i] = 2; caps++; A.sfx.bad(); A.buzz(50); chain = [j, i];
        if (caps >= 5 || !OJ[i].some(([o, t]) => b[o] === 1 && !b[t])) { last = chain; return next(); } draw(); return; }
      if (b[i] === 1) { sel = i; A.sfx.tap(); draw(); return; }
      if (sel >= 0 && !b[i] && OADJ[sel].includes(i)) return play({ path: [sel, i], cap: [] });
      A.buzz(20);
    });
    reset();
  } });

/* ============================ TANQUES ============================ */
let tqMode = 'cpu';
R({ id: 'tanques', two: true, name: 'Tanques', emoji: '💥', color: '#5d7a3a', cat: 'Ação', desc: 'Mire, calcule o vento e acerte', fmt: winFmt,
  start(root, A) {
    const w = A.el('div', 'g-wrap'); w.style.padding = '0'; w.style.gap = '0'; root.appendChild(w);
    w.innerHTML = `<div class="g-row" style="position:absolute;top:60px;z-index:2"><button class="chip" data-m="cpu">Contra o dragão</button><button class="chip" data-m="2p">2 jogadores</button></div>`;
    const host = A.el('div'); host.style.cssText = 'position:absolute;inset:0'; w.appendChild(host);
    const { cv, cx, W, H } = A.canvas(host);
    let hgt, tanks, turn, wind, shot, aim, over, busy, parts, msgT, msgS, t = 0, aimDots = [];
    const GR = 380, MAXP = Math.min(720, Math.max(520, W * 1.3));
    const gen = () => { const a = Math.random() * 6, b2 = Math.random() * 6; hgt = Float32Array.from({ length: Math.ceil(W) + 1 }, (_, x) => H * .62 + Math.sin(x / W * 3.2 + a) * H * .09 + Math.sin(x / W * 9 + b2) * H * .035 - Math.exp(-(((x - W / 2) / (W * .12)) ** 2)) * H * .14); };
    const ground = x => hgt[Math.max(0, Math.min(hgt.length - 1, Math.round(x)))];
    const say = s => { msgS = s; msgT = 1.6; };
    const reset = () => { gen(); tanks = [{ x: W * .13, hp: 100, a: -Math.PI / 4, c: '#3a7bd5' }, { x: W * .87, hp: 100, a: -Math.PI * 3 / 4, c: '#e84a5f' }]; tanks.forEach(k => k.y = ground(k.x)); turn = 0; over = false; busy = false; shot = null; aim = null; parts = []; newWind();
      w.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', x.dataset.m === tqMode)); say(tqMode === 'cpu' ? 'Sua vez! Arraste para mirar' : 'Vez do Azul! Arraste para mirar'); };
    const newWind = () => { wind = (Math.random() * 2 - 1) * [40, 70, 95][A.d]; };
    const human = () => tqMode === '2p' || turn === 0;
    const fire = (a, p) => { const k = tanks[turn]; k.a = a; const bx = k.x + Math.cos(a) * 26, by = k.y - 14 + Math.sin(a) * 26; shot = { x: bx, y: by, vx: Math.cos(a) * p, vy: Math.sin(a) * p, trail: [] }; A.sfx.tone(140, .25, 'sawtooth', .1, -80); A.buzz(30); };
    const sim = (k, a, p) => { let x = k.x + Math.cos(a) * 26, y = k.y - 14 + Math.sin(a) * 26, vx = Math.cos(a) * p, vy = Math.sin(a) * p; for (let i = 0; i < 900; i++) { const h = 1 / 120; vx += wind * h; vy += GR * h; x += vx * h; y += vy * h; if (x < -50 || x > W + 50) return [x, y]; if (y >= ground(x)) return [x, y]; } return [x, y]; };
    const cpu = () => { const me = tanks[1], foe = tanks[0]; let best = null, bd = 1e9;
      for (let a = -Math.PI * .95; a <= -Math.PI * .52; a += .03) for (let p = 200; p <= MAXP; p += 15) { const [x, y] = sim(me, a, p), d = Math.hypot(x - foe.x, y - foe.y); if (d < bd) { bd = d; best = [a, p]; } }
      const err = [.16, .085, .035][A.d]; const a = best[0] + (Math.random() * 2 - 1) * err, p = best[1] * (1 + (Math.random() * 2 - 1) * err);
      let st = 0; const from = me.a; const anim = A.every(() => { st++; me.a = from + (a - from) * Math.min(1, st / 20); if (st === 24) { clearInterval(anim); fire(a, p); } }, 30); };
    const explode = (x, y) => { const R2 = 34; for (let dx = -R2; dx <= R2; dx++) { const xi = Math.round(x + dx); if (xi < 0 || xi >= hgt.length) continue; const top = y + Math.sqrt(R2 * R2 - dx * dx) * .9; if (hgt[xi] < top) hgt[xi] = Math.min(H - 8, top); }
      for (let i = 0; i < 40; i++) { const a = Math.random() * TAU, v = Math.random() * 260; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, t: .9, c: i % 3 ? '#ffb347' : '#6b4a2a' }); }
      A.sfx.tone(90, .5, 'sawtooth', .14, -50); A.buzz(90);
      tanks.forEach((k, i) => { const d = Math.hypot(k.x - x, k.y - 8 - y); if (d < 60) { const dmg = Math.round(d < 18 ? 45 : 40 * (1 - (d - 18) / 42)); k.hp = Math.max(0, k.hp - dmg); parts.push({ x: k.x, y: k.y - 40, vx: 0, vy: -30, t: 1.2, txt: '-' + dmg }); } });
      A.after(() => { tanks.forEach(k => k.y = ground(k.x)); const dead = tanks.findIndex(k => k.hp <= 0); if (dead >= 0) return finish(1 - dead); turn = 1 - turn; newWind(); busy = false;
        say(tqMode === 'cpu' ? (turn === 0 ? 'Sua vez!' : 'Vez do dragão…') : turn === 0 ? 'Vez do Azul!' : 'Vez do Vermelho!'); if (!human()) { busy = true; A.after(cpu, 800); } }, 700); };
    const finish = p => { over = true; const t2 = tqMode === 'cpu' ? (p === 0 ? 'Você venceu! 🎉' : 'O dragão venceu 🐉') : `${p ? 'Vermelho' : 'Azul'} venceu!`; if (tqMode === 'cpu' && p === 0) { A.record((A.best() || 0) + 1); A.sfx.win(); } say(t2); A.after(() => A.over({ title: t2, big: '💥', sub: 'Tanques' }), 1300); };
    A.on(cv, 'pointerdown', e => { if (over || busy || shot || !human()) return; aim = { s: pt(cv, e), e: pt(cv, e) }; });
    A.on(cv, 'pointermove', e => { if (aim) { aim.e = pt(cv, e); const k = tanks[turn], [a, p] = aimVals(); k.a = a; aimDots = []; let x = k.x + Math.cos(a) * 26, y = k.y - 14 + Math.sin(a) * 26, vx = Math.cos(a) * p, vy = Math.sin(a) * p; const n = [60, 30, 14][A.d]; for (let i = 0; i < n; i++) { const h = 1 / 30; vx += wind * h * (A.d === 2 ? 0 : 1); vy += GR * h; x += vx * h; y += vy * h; aimDots.push([x, y]); } } });
    A.on(window, 'pointerup', () => { if (!aim) return; const [a, p] = aimVals(); aim = null; aimDots = []; if (p > 60) { busy = true; fire(a, p); } });
    const aimVals = () => { const dx = aim.s[0] - aim.e[0], dy = aim.s[1] - aim.e[1]; let a = Math.atan2(dy, dx); if (a > -0.05) a = a > Math.PI / 2 ? -Math.PI + .05 : -.05; const p = Math.min(MAXP, Math.hypot(dx, dy) * 3.2); return [a, p]; };
    A.on(w, 'click', e => { const m = e.target.closest('[data-m]'); if (m) { tqMode = m.dataset.m; reset(); } });
    reset();
    const clouds = Array.from({ length: 5 }, () => [Math.random() * W, 60 + Math.random() * H * .25, 30 + Math.random() * 30]);
    A.loop(dt => {
      t += dt; msgT -= dt;
      if (shot) { const n = 4; for (let i = 0; i < n && shot; i++) { const h = dt / n; shot.vx += wind * h; shot.vy += GR * h; shot.x += shot.vx * h; shot.y += shot.vy * h;
          const hitT = tanks.some(k => Math.abs(k.x - shot.x) < 18 && Math.abs(k.y - 8 - shot.y) < 14);
          if (shot.x < -60 || shot.x > W + 60 || shot.y > H) { shot = null; explodeMiss(); } else if (hitT || shot.y >= ground(shot.x)) { const { x, y } = shot; shot = null; explode(x, y); } }
        if (shot) { shot.trail.push([shot.x, shot.y]); if (shot.trail.length > 20) shot.trail.shift(); } }
      function explodeMiss() { A.after(() => { turn = 1 - turn; newWind(); busy = false; say(tqMode === 'cpu' ? (turn === 0 ? 'Errou! Sua vez' : 'Vez do dragão…') : turn === 0 ? 'Vez do Azul!' : 'Vez do Vermelho!'); if (!human()) { busy = true; A.after(cpu, 800); } }, 400); }
      const sky = cx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#5fa8e8'); sky.addColorStop(1, '#f3d9a8'); cx.fillStyle = sky; cx.fillRect(0, 0, W, H);
      cx.fillStyle = 'rgba(255,255,255,.75)'; clouds.forEach(c => { c[0] += wind * .25 * dt; if (c[0] > W + 80) c[0] = -80; if (c[0] < -80) c[0] = W + 80; cx.beginPath(); cx.arc(c[0], c[1], c[2], 0, TAU); cx.arc(c[0] + c[2], c[1] + 6, c[2] * .8, 0, TAU); cx.arc(c[0] - c[2], c[1] + 8, c[2] * .7, 0, TAU); cx.fill(); });
      cx.fillStyle = 'rgba(90,110,140,.35)'; cx.beginPath(); cx.moveTo(0, H); for (let x = 0; x <= W; x += 20) cx.lineTo(x, H * .5 - Math.sin(x * .012) * 40 - Math.sin(x * .03) * 15); cx.lineTo(W, H); cx.fill();
      const gg = cx.createLinearGradient(0, H * .4, 0, H); gg.addColorStop(0, '#6aa84f'); gg.addColorStop(.08, '#5d7a3a'); gg.addColorStop(.2, '#7a5a3a'); gg.addColorStop(1, '#4a3420'); cx.fillStyle = gg; cx.beginPath(); cx.moveTo(0, H); for (let x = 0; x < hgt.length; x += 2) cx.lineTo(x, hgt[x]); cx.lineTo(W, H); cx.fill();
      cx.strokeStyle = '#7fc35a'; cx.lineWidth = 3; cx.beginPath(); for (let x = 0; x < hgt.length; x += 2) x ? cx.lineTo(x, hgt[x]) : cx.moveTo(x, hgt[x]); cx.stroke();
      tanks.forEach((k, i) => { k.y += Math.min(4, ground(k.x) - k.y); cx.save(); cx.translate(k.x, k.y); const sl = Math.atan2(ground(k.x + 10) - ground(k.x - 10), 20); cx.rotate(sl);
        cx.strokeStyle = '#2a2a2a'; cx.lineWidth = 6; cx.save(); cx.translate(0, -14); cx.rotate(k.a - sl); cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(26, 0); cx.stroke(); cx.restore();
        cx.fillStyle = k.c; cx.beginPath(); cx.arc(0, -12, 11, Math.PI, 0); cx.fill(); rr(cx, -20, -10, 40, 10, 4); cx.fill(); cx.fillStyle = '#333'; rr(cx, -22, -2, 44, 8, 4); cx.fill(); cx.fillStyle = '#777'; for (let q = -16; q <= 16; q += 8) { cx.beginPath(); cx.arc(q, 2, 2.5, 0, TAU); cx.fill(); } cx.restore();
        cx.fillStyle = 'rgba(0,0,0,.45)'; rr(cx, k.x - 24, k.y - 46, 48, 7, 3); cx.fill(); cx.fillStyle = k.hp > 40 ? '#3ddc97' : '#ff5d73'; rr(cx, k.x - 24, k.y - 46, 48 * k.hp / 100, 7, 3); cx.fill();
        if (i === turn && !over && !shot) { cx.fillStyle = '#fff'; cx.beginPath(); const by = k.y - 62 + Math.sin(t * 5) * 3; cx.moveTo(k.x - 7, by); cx.lineTo(k.x + 7, by); cx.lineTo(k.x, by + 8); cx.fill(); } });
      if (aimDots.length) { cx.fillStyle = 'rgba(255,255,255,.85)'; aimDots.forEach(([x, y], i) => { if (i % 2) return; cx.beginPath(); cx.arc(x, y, 2.6, 0, TAU); cx.fill(); }); const [, p] = aim ? aimVals() : [0, 0]; tip(cx, W, H - 40, `Força ${Math.round(p / MAXP * 100)}%`); }
      if (shot) { shot.trail.forEach(([x, y], i) => { cx.fillStyle = `rgba(80,80,80,${i / 40})`; cx.beginPath(); cx.arc(x, y, 3, 0, TAU); cx.fill(); }); cx.fillStyle = '#222'; cx.beginPath(); cx.arc(shot.x, shot.y, 5, 0, TAU); cx.fill(); }
      parts.forEach(q => { q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt; if (!q.txt) q.vy += 400 * dt; cx.globalAlpha = Math.max(0, Math.min(1, q.t * 1.5)); if (q.txt) { cx.fillStyle = '#ff5d73'; cx.font = '900 20px Inter'; cx.textAlign = 'center'; cx.fillText(q.txt, q.x, q.y); } else { cx.fillStyle = q.c; cx.fillRect(q.x - 2, q.y - 2, 4, 4); } }); cx.globalAlpha = 1; parts = parts.filter(q => q.t > 0);
      const wl = Math.round(Math.abs(wind)); hud(cx, W, `${tqMode === 'cpu' ? 'Você' : 'Azul'} ${tanks[0].hp}`, `Vento ${wind < -2 ? '⬅️' : wind > 2 ? '➡️' : '·'} ${wl}`, `${tanks[1].hp} ${tqMode === 'cpu' ? 'Dragão' : 'Vermelho'}`);
      if (msgT > 0) { cx.globalAlpha = Math.min(1, msgT * 2); tip(cx, W, H * .3, msgS); cx.globalAlpha = 1; }
    });
  } });

/* ============================ PALAVRA SECRETA ============================ */
const PAL5 = ('AMIGO BANCO BARCO BEIJO BOLSA BRAVO CALMA CAMPO CANTO CARRO CARTA CASAL CERTO CHAVE CHUVA CINCO CLARO COBRA COISA CORPO CORTE CRAVO CURSO DENTE DISCO DOIDO ESTAR FALAR FESTA FILHO FORCA FORMA FORNO FORTE FRACO FRUTA FUNDO GALHO GARFO GATOS GENTE GIRAR GOLPE GRAMA GRUPO HORTA IDEIA JANTA JOGAR JOVEM LAPIS LARGO LEITE LENTO LETRA LIMAO LINHA LIVRO LONGE LUGAR MACIO MAGRO MANGA MARCA MASSA MEDIR MEIAS MELAO MENTE METRO MILHO MISTO MOLHO MORAR MORNO MUNDO NADAR NARIZ NAVIO NINHO NOITE NORTE NOVOS NUVEM OBRAS OLHAR ONDAS OUVIR PADRE PALCO PANDA PAPEL PARTE PASTA PATIO PEDRA PEIXE PENTE PERTO PIANO PILHA PISTA PLANO PLUMA POMBO PONTE PORCO PORTA POVOS PRAIA PRATO PRAZO PRETO PRIMO PULAR QUEDA QUEIJO RADIO RAIVA RAMOS RAPAZ REGRA REINO RISCO ROUPA SABAO SALTO SANTO SAPOS SEGUE SELVA SENHA SINAL SONHO SORTE SUAVE SUBIR SUCOS TARDE TECLA TEMPO TERRA TIGRE TINTA TOCAR TORRE TRIGO TROCA TURMA UNHAS URSOS VACAS VALOR VAPOR VASOS VELHO VENTO VERDE VIDRO VIOLA VIRAR VISTA VIVER VOLTA ZEBRA ABRIR ACHAR AGUIA ALUNO AMORA ANJOS ARROZ AVIAO BALAO BICHO BOLOS BOTAS BRUXA CAIXA CANOA CARNE CHEFE CHORO CINTO CIRCO COPOS DADOS DANCA DRAMA ENTRE FALSO FEIRA FERRO FOLHA FOGOS GELOS GORDO HEROI HOTEL JUNTO LIMPO LIXOS LOBOS LOUCO MAGIA MOEDA MOTOR NOTAS OVELHA PAPAI PATOS PEGAR PIRATA PORTO PRESA QUINTA RELVA ROSAS SALAS SAPATO SOPRO TACOS TELHA TENIS TIRAR TRENS VAGAS VIAGEM VIDAS').split(' ').filter(p => p.length === 5);
R({ id: 'termo', name: 'Palavra Secreta', emoji: '🔤', color: '#3ddc97', cat: 'Quebra-cabeça', desc: 'Descubra a palavra de 5 letras', fmt: v => v + (v === 1 ? ' tentativa' : ' tentativas'),
  start(root, A) {
    const w = A.el('div', 'g-wrap'); root.appendChild(w); const TR = [7, 6, 5][A.d];
    const ans = PAL5[Math.floor(Math.random() * PAL5.length)];
    w.innerHTML = `<style>.tm-g{display:grid;gap:6px}.tm-r{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.tm-c{width:min(13vw,56px);aspect-ratio:1;border-radius:10px;border:2px solid rgba(255,255,255,.18);display:grid;place-items:center;font:900 min(7vw,28px) Inter;color:#fff;background:rgba(255,255,255,.04);transition:transform .25s}.tm-c.f{border-color:rgba(255,255,255,.5);transform:scale(1.05)}.tm-c.v{background:#2fa36b;border-color:#2fa36b}.tm-c.a{background:#d1a92a;border-color:#d1a92a}.tm-c.x{background:#3a3d48;border-color:#3a3d48}.tm-k{display:grid;gap:6px;width:min(100%,500px)}.tm-kr{display:flex;gap:5px;justify-content:center}.tm-kr button{flex:1;max-width:44px;height:52px;border-radius:8px;background:rgba(255,255,255,.14);color:#fff;font:800 16px Inter;border:0}.tm-kr button.w{max-width:66px;font-size:14px}.tm-kr button.v{background:#2fa36b}.tm-kr button.a{background:#d1a92a}.tm-kr button.x{background:#25272e;color:#777}</style>
      <div class="msg">Descubra a palavra em ${TR} tentativas</div><div class="tm-g"></div><div class="tm-k"></div>`;
    const grid = w.querySelector('.tm-g'), kb = w.querySelector('.tm-k'), msg = w.querySelector('.msg');
    const rows = [], cur = [], keyState = {}; let done = false;
    grid.innerHTML = Array.from({ length: TR }, () => `<div class="tm-r">${'<div class="tm-c"></div>'.repeat(5)}</div>`).join('');
    const KR = ['QWERTYUIOP', 'ASDFGHJKL', '⌫ZXCVBNM✓'];
    kb.innerHTML = KR.map(r => `<div class="tm-kr">${[...r].map(k => `<button data-k="${k}" class="${k === '⌫' || k === '✓' ? 'w' : ''}">${k === '✓' ? 'ENTER' : k}</button>`).join('')}</div>`).join('');
    const paint = () => { const R2 = grid.children; for (let r = 0; r < TR; r++) { const cells = R2[r].children; const word = rows[r] ? rows[r].w : r === rows.length ? cur.join('') : '';
        for (let c = 0; c < 5; c++) { cells[c].textContent = word[c] || ''; cells[c].className = 'tm-c' + (rows[r] ? ' ' + rows[r].s[c] : word[c] ? ' f' : ''); } }
      kb.querySelectorAll('[data-k]').forEach(b => { const s = keyState[b.dataset.k]; b.className = (b.dataset.k === '⌫' || b.dataset.k === '✓' ? 'w ' : '') + (s || ''); }); };
    const score = g => { const s = Array(5).fill('x'), left = {}; for (let i = 0; i < 5; i++) { if (g[i] === ans[i]) s[i] = 'v'; else left[ans[i]] = (left[ans[i]] || 0) + 1; } for (let i = 0; i < 5; i++) if (s[i] !== 'v' && left[g[i]]) { s[i] = 'a'; left[g[i]]--; } return s; };
    const rank = { x: 1, a: 2, v: 3 };
    const key = k => { if (done) return;
      if (k === '⌫') { cur.pop(); A.sfx.tap(); }
      else if (k === '✓') { if (cur.length < 5) { msg.textContent = 'Faltam letras!'; A.buzz(30); return; } const g = cur.join(''), s = score(g); rows.push({ w: g, s }); cur.length = 0;
        [...g].forEach((ch, i) => { if (!keyState[ch] || rank[s[i]] > rank[keyState[ch]]) keyState[ch] = s[i]; });
        if (g === ans) { done = true; A.sfx.win(); msg.textContent = 'Acertou! 🎉'; A.record(rows.length, true); paint(); A.after(() => A.over({ title: 'Acertou! 🎉', big: ans, sub: `em ${rows.length} ${rows.length === 1 ? 'tentativa' : 'tentativas'}`, value: rows.length, lower: true }), 900); return; }
        if (rows.length >= TR) { done = true; A.sfx.bad(); msg.textContent = 'A palavra era ' + ans; paint(); A.after(() => A.over({ title: 'Não foi dessa vez', big: ans, sub: 'era a palavra secreta' }), 1200); return; }
        A.sfx.tone(440, .08); msg.textContent = `Faltam ${TR - rows.length} tentativas`; }
      else if (cur.length < 5) { cur.push(k); A.sfx.tap(); }
      paint(); };
    A.on(kb, 'click', e => { const b = e.target.closest('[data-k]'); if (b) key(b.dataset.k); });
    A.on(window, 'keydown', e => { if (e.key === 'Backspace') key('⌫'); else if (e.key === 'Enter') key('✓'); else if (/^[a-zA-Z]$/.test(e.key)) key(e.key.toUpperCase()); });
    paint();
  } });

})();
