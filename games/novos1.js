/* Criados por mim: parte 3 (robô, abelha, vulcão, mergulho, trem) */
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

/* ============================ ROBÔ CORREDOR ============================ */
R({ id: 'robo', name: 'Robô Corredor', emoji: '🤖', color: '#3a6fd8', cat: CAT, desc: 'Pule buracos e espinhos', fmt: v => v + ' m',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root); const D = A.d;
    const GY = H * .72, GR = 2300, RX = W * .26;
    let plats, gears, spikes, r = { y: GY, vy: 0, jumps: 0, on: true, sq: 0 }, sp = [250, 290, 330][D], dist = 0, gcount = 0, over = false, started = false, t = 0, ps = [], fl = [];
    const reset = () => { plats = [{ x: -50, w: W + 300, y: GY }]; gears = []; spikes = []; };
    reset();
    const gen = () => { while (plats[plats.length - 1].x + plats[plats.length - 1].w < W * 2) {
        const L = plats[plats.length - 1], lv = Math.min(1, dist / 6000), gap = 70 + Math.random() * (60 + lv * 70) * [0.8, 1, 1.15][D];
        const y = Math.max(H * .45, Math.min(H * .82, L.y + (Math.random() - .5) * 120)), w = 220 + Math.random() * 380;
        const p = { x: L.x + L.w + gap, w, y }; plats.push(p);
        if (w > 300 && Math.random() < .35 + lv * .4) spikes.push({ x: p.x + 120 + Math.random() * (w - 220), y });
        const n = 3 + Math.floor(Math.random() * 4), gx = p.x + 40 + Math.random() * Math.max(10, w - 80 - n * 34), air = Math.random() < .4;
        for (let i = 0; i < n; i++) gears.push({ x: gx + i * 34, y: y - 40 - (air ? 50 + Math.sin(i / (n - 1) * Math.PI) * 50 : 0) });
        } while (plats.length > 40) plats.shift(); };
    const jump = () => { if (over) return; started = true; if (r.on || r.jumps < 2) { r.vy = r.on ? -760 : -640; r.jumps = r.on ? 1 : 2; r.on = false; A.sfx.tone(r.jumps === 1 ? 520 : 700, .08, 'square', .04, 200); burst(ps, RX, r.y, '#b9c7e6', 6, 90); } };
    A.on(cv, 'pointerdown', jump); A.on(window, 'keydown', e => { if (e.code === 'Space' || e.key === 'ArrowUp') jump(); });
    const die = why => { over = true; A.sfx.bad(); A.buzz([60, 40, 60]); burst(ps, RX, r.y - 20, '#ffb347', 30, 300); const m = Math.floor(dist / 10); A.after(() => A.over({ title: why, big: m + ' m', sub: `${gcount} engrenagens`, value: m }), 900); };
    const city = Array.from({ length: 30 }, (_, i) => ({ x: i * 60, h: 60 + Math.random() * 160, w: 40 + Math.random() * 30, l: Math.random() }));
    A.loop(dt => {
      t += dt;
      if (started && !over) {
        const v = sp * (1 + Math.min(1.2, dist / 9000)); dist += v * dt; plats.forEach(p => p.x -= v * dt); gears.forEach(g => g.x -= v * dt); spikes.forEach(s => s.x -= v * dt); gen();
        const prevY = r.y; r.vy += GR * dt; r.y += r.vy * dt; r.on = false;
        for (const p of plats) if (RX + 12 > p.x && RX - 12 < p.x + p.w && prevY <= p.y + 1 && r.y >= p.y && r.vy >= 0) { if (r.vy > 500) { r.sq = .18; burst(ps, RX, p.y, '#8fa0c4', 8, 100); } r.y = p.y; r.vy = 0; r.on = true; r.jumps = 0; }
        for (const p of plats) if (!r.on && RX + 14 > p.x && RX < p.x + 8 && r.y > p.y + 8 && r.y - 44 < p.y + 400) { if (r.y > p.y + 10) { die('Bateu na parede! 🤖'); break; } }
        for (const g of gears) if (!g.got && Math.abs(g.x - RX) < 24 && Math.abs(g.y - (r.y - 24)) < 30) { g.got = true; gcount++; dist += 50; A.sfx.tone(980, .06, 'triangle', .05); fl.push({ x: g.x, y: g.y - 10, s: '+5', t: .8 }); }
        for (const s of spikes) if (!over && Math.abs(s.x - RX) < 22 && r.y > s.y - 22) die('Caiu nos espinhos! 🤖');
        if (!over && r.y > H + 60) die('Caiu no buraco! 🤖');
        gears = gears.filter(g => g.x > -40 && !g.got); spikes = spikes.filter(s => s.x > -40);
      } else if (!started) r.y = GY;
      r.sq = Math.max(0, r.sq - dt);
      // céu e cidade
      const sky = cx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#0f1a3d'); sky.addColorStop(.6, '#3a3f8a'); sky.addColorStop(1, '#e07a6a'); cx.fillStyle = sky; cx.fillRect(0, 0, W, H);
      cx.fillStyle = 'rgba(255,230,200,.85)'; cx.beginPath(); cx.arc(W * .8, H * .2, 34, 0, TAU); cx.fill();
      for (const [f, col, base] of [[.12, '#2a2f66', H * .62], [.3, '#1c1f48', H * .7]]) city.forEach(b => { const x = ((b.x - dist * f) % (city.length * 60) + city.length * 60) % (city.length * 60) - 60; cx.fillStyle = col; cx.fillRect(x, base - b.h * (f > .2 ? .7 : 1), b.w, H); if (f > .2) { cx.fillStyle = 'rgba(255,220,120,.5)'; for (let wy = base - b.h * .7 + 10; wy < base; wy += 16) for (let wx = x + 6; wx < x + b.w - 6; wx += 12) if ((wx * 7 + wy * 3 + b.l * 100 | 0) % 3 === 0) cx.fillRect(wx, wy, 5, 7); } });
      // plataformas
      for (const p of plats) { const g = cx.createLinearGradient(0, p.y, 0, p.y + 60); g.addColorStop(0, '#6a7aa8'); g.addColorStop(1, '#2a3050'); cx.fillStyle = g; cx.fillRect(p.x, p.y, p.w, H - p.y); cx.fillStyle = '#9fb0e0'; cx.fillRect(p.x, p.y, p.w, 6); cx.fillStyle = '#ffd23f'; for (let x = p.x + 8; x < p.x + p.w - 10; x += 26) cx.fillRect(x, p.y + 10, 12, 4); cx.fillStyle = 'rgba(0,0,0,.25)'; for (let x = p.x + 20; x < p.x + p.w; x += 60) { cx.beginPath(); cx.arc(x, p.y + 30, 4, 0, TAU); cx.fill(); } }
      for (const s of spikes) { cx.fillStyle = '#d8dde8'; for (let k = -1; k <= 1; k++) { cx.beginPath(); cx.moveTo(s.x + k * 12 - 7, s.y); cx.lineTo(s.x + k * 12, s.y - 20); cx.lineTo(s.x + k * 12 + 7, s.y); cx.fill(); } cx.fillStyle = '#ff5d73'; cx.fillRect(s.x - 20, s.y - 2, 40, 3); }
      for (const g of gears) { cx.save(); cx.translate(g.x, g.y); cx.rotate(t * 3); cx.fillStyle = '#ffcf4a'; cx.beginPath(); for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, rad = k % 2 ? 9 : 12; cx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); } cx.fill(); cx.fillStyle = '#a8741a'; cx.beginPath(); cx.arc(0, 0, 4, 0, TAU); cx.fill(); cx.restore(); }
      // robô
      if (!over) { cx.save(); cx.translate(RX, r.y); const s = r.sq > 0 ? 1 - r.sq : 1; cx.scale(1 + (1 - s) * .6, s); const run = r.on && started ? Math.sin(t * 22) : 0;
        cx.fillStyle = 'rgba(0,0,0,.25)'; cx.beginPath(); cx.ellipse(0, 0, 16, 4, 0, 0, TAU); cx.fill();
        cx.fillStyle = '#4a5a80'; cx.fillRect(-9 + run * 4, -14, 6, 14); cx.fillRect(3 - run * 4, -14, 6, 14);
        const bg = cx.createLinearGradient(-14, -42, 14, -14); bg.addColorStop(0, '#d9e4ff'); bg.addColorStop(1, '#7f95c8'); cx.fillStyle = bg; rr(cx, -14, -40, 28, 28, 7); cx.fill();
        cx.fillStyle = '#2a3560'; rr(cx, -10, -36, 20, 12, 4); cx.fill(); cx.fillStyle = '#5ff0ff'; cx.fillRect(-7, -32, 5, 4); cx.fillRect(3, -32, 5, 4);
        cx.strokeStyle = '#7f95c8'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(0, -40); cx.lineTo(0, -48); cx.stroke(); cx.fillStyle = Math.sin(t * 8) > 0 ? '#ff5d73' : '#ffd23f'; cx.beginPath(); cx.arc(0, -50, 3, 0, TAU); cx.fill();
        if (!r.on && started) { cx.fillStyle = '#ffb347'; cx.beginPath(); cx.moveTo(-6, -12); cx.lineTo(0, 4 + Math.random() * 8); cx.lineTo(6, -12); cx.fill(); }
        cx.restore(); }
      ps = parts(cx, ps, dt, 500); fl = floats(cx, fl, dt); vign(cx, W, H, .35);
      hud(cx, W, `🤖 ${Math.floor(dist / 10)} m`, `⚙️ ${gcount}`, `🏆 ${Math.max(A.best() || 0, Math.floor(dist / 10))} m`);
      if (!started) tip(cx, W, H * .4, 'Toque para pular · toque de novo no ar');
      A.score(`${Math.floor(dist / 10)} m`);
    });
  } });

/* ============================ ABELHA ============================ */
R({ id: 'abelha', name: 'Abelha Ocupada', emoji: '🐝', color: '#e0a21a', cat: CAT, desc: 'Leve o pólen para a colmeia', fmt: v => v + ' potes de mel',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root); const D = A.d;
    const HIVE = [W - 56, 110], CAP = 5;
    let b = { x: W / 2, y: H * .6, tx: W / 2, ty: H * .6, a: 0 }, carry = 0, honey = 0, lives = [4, 3, 2][D], inv = 0, flowers = [], wasps = [], ps = [], fl = [], t = 0, over = false, started = false;
    const COLS = ['#ff6b9a', '#ff9f43', '#b07cff', '#ff5d73', '#4cc9f0'];
    for (let i = 0; i < 7; i++) flowers.push({ x: 40 + Math.random() * (W - 80), y: H * .35 + Math.random() * (H * .58), p: Math.random() < .6 ? 1 : 0, re: Math.random() * 3, c: COLS[i % 5], s: .8 + Math.random() * .4 });
    const addWasp = () => wasps.push({ x: Math.random() < .5 ? -30 : W + 30, y: 120 + Math.random() * (H - 200), vx: 0, vy: 0, ph: Math.random() * TAU });
    for (let i = 0; i < [1, 2, 2][D]; i++) addWasp();
    const mv = e => { started = true; const [x, y] = pt(cv, e); b.tx = x; b.ty = y - 40; };
    A.on(cv, 'pointerdown', mv); A.on(cv, 'pointermove', e => { if (e.buttons || e.pointerType === 'touch') mv(e); });
    A.loop(dt => {
      t += dt;
      if (!over && started) {
        const dx = b.tx - b.x, dy = b.ty - b.y; b.x += dx * Math.min(1, dt * 7); b.y += dy * Math.min(1, dt * 7); b.a = Math.max(-.5, Math.min(.5, dx * .01));
        inv = Math.max(0, inv - dt);
        for (const f of flowers) { if (!f.p) { f.re -= dt; if (f.re <= 0) f.p = 1; } else if (carry < CAP && Math.hypot(f.x - b.x, f.y - 20 - b.y) < 30) { f.p = 0; f.re = 3 + Math.random() * 3; carry++; A.sfx.tone(700 + carry * 80, .07, 'triangle', .05); burst(ps, f.x, f.y - 20, '#ffe066', 8, 80); } }
        if (carry && Math.hypot(HIVE[0] - b.x, HIVE[1] - b.y) < 46) { const bonus = carry === CAP ? 2 : 0; honey += carry + bonus; fl.push({ x: HIVE[0], y: HIVE[1] - 40, s: `+${carry + bonus} 🍯`, t: 1 }); carry = 0; A.sfx.good(); burst(ps, HIVE[0], HIVE[1], '#ffcf4a', 18, 160); if (honey >= wasps.length * [14, 10, 8][D]) addWasp(); }
        for (const w of wasps) { w.ph += dt; const a = Math.atan2(b.y - w.y, b.x - w.x), sp = [55, 80, 105][D] + honey * .8; w.vx += (Math.cos(a) * sp - w.vx) * dt * 1.2; w.vy += (Math.sin(a) * sp - w.vy) * dt * 1.2; w.x += w.vx * dt + Math.cos(w.ph * 3) * 30 * dt; w.y += w.vy * dt + Math.sin(w.ph * 4) * 40 * dt;
          if (!inv && Math.hypot(w.x - b.x, w.y - b.y) < 24) { inv = 1.6; lives--; carry = 0; A.sfx.bad(); A.buzz(80); burst(ps, b.x, b.y, '#ff5d73', 16); w.vx = -w.vx * 3; w.vy = -w.vy * 3; w.x += (w.x - b.x); w.y += (w.y - b.y);
            if (lives <= 0) { over = true; A.after(() => A.over({ title: 'A vespa pegou! 🐝', big: honey, sub: 'potes de mel', value: honey }), 800); } } }
      }
      // fundo
      const sky = cx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#8fd3ff'); sky.addColorStop(.45, '#d6f2ff'); sky.addColorStop(.46, '#7fcf5a'); sky.addColorStop(1, '#3f9a3a'); cx.fillStyle = sky; cx.fillRect(0, 0, W, H);
      cx.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 3; i++) { const x = ((i * 170 + t * 12) % (W + 160)) - 80, y = 70 + i * 40; cx.beginPath(); cx.arc(x, y, 22, 0, TAU); cx.arc(x + 22, y + 5, 17, 0, TAU); cx.arc(x - 22, y + 6, 15, 0, TAU); cx.fill(); }
      cx.fillStyle = '#5fb84a'; cx.beginPath(); cx.moveTo(0, H * .46); for (let x = 0; x <= W; x += 20) cx.lineTo(x, H * .46 - 18 - Math.sin(x * .02) * 12); cx.lineTo(W, H * .46); cx.fill();
      cx.strokeStyle = 'rgba(30,90,30,.35)'; cx.lineWidth = 2; for (let i = 0; i < 60; i++) { const x = (i * 53) % W, y = H * .5 + (i * 97) % (H * .5); cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo(x + 3, y - 8, x + 1 + Math.sin(t * 2 + i) * 2, y - 14); cx.stroke(); }
      // colmeia
      cx.strokeStyle = '#6b4226'; cx.lineWidth = 6; cx.beginPath(); cx.moveTo(HIVE[0], 50); cx.lineTo(HIVE[0], HIVE[1] - 40); cx.stroke();
      for (let k = 0; k < 4; k++) { const g = cx.createLinearGradient(0, HIVE[1] - 40 + k * 20, 0, HIVE[1] - 20 + k * 20); g.addColorStop(0, '#ffcf4a'); g.addColorStop(1, '#d99a1a'); cx.fillStyle = g; rr(cx, HIVE[0] - 34 + Math.abs(k - 1.5) * 6, HIVE[1] - 40 + k * 18, 68 - Math.abs(k - 1.5) * 12, 20, 10); cx.fill(); }
      cx.fillStyle = '#3a2410'; cx.beginPath(); cx.arc(HIVE[0], HIVE[1] + 8, 8, 0, TAU); cx.fill();
      if (carry) { cx.strokeStyle = `rgba(255,220,80,${.4 + Math.sin(t * 6) * .3})`; cx.lineWidth = 3; cx.setLineDash([6, 6]); cx.beginPath(); cx.arc(HIVE[0], HIVE[1], 48, 0, TAU); cx.stroke(); cx.setLineDash([]); }
      // flores
      for (const f of flowers) { cx.strokeStyle = '#2f7a2a'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(f.x, f.y + 30); cx.quadraticCurveTo(f.x - 6, f.y + 10, f.x, f.y - 14); cx.stroke(); cx.save(); cx.translate(f.x, f.y - 20); cx.scale(f.s, f.s); cx.rotate(Math.sin(t + f.x) * .1);
        cx.fillStyle = f.c; for (let k = 0; k < 6; k++) { cx.save(); cx.rotate(k / 6 * TAU); cx.beginPath(); cx.ellipse(0, -12, 7, 12, 0, 0, TAU); cx.fill(); cx.restore(); }
        cx.fillStyle = f.p ? '#ffe066' : '#a08040'; cx.beginPath(); cx.arc(0, 0, 8, 0, TAU); cx.fill(); if (f.p) { cx.shadowColor = '#ffe066'; cx.shadowBlur = 14; cx.fill(); cx.shadowBlur = 0; } cx.restore(); }
      // vespas
      for (const w of wasps) { cx.save(); cx.translate(w.x, w.y); cx.scale(w.vx < 0 ? -1 : 1, 1); cx.fillStyle = 'rgba(255,255,255,.6)'; cx.beginPath(); cx.ellipse(-2, -10, 7, 11 * Math.abs(Math.sin(t * 40)), -.4, 0, TAU); cx.fill();
        cx.fillStyle = '#1a1a1a'; cx.beginPath(); cx.ellipse(0, 0, 14, 7, 0, 0, TAU); cx.fill(); cx.fillStyle = '#ff7a1a'; cx.fillRect(-8, -6, 4, 12); cx.fillRect(0, -6, 4, 12); cx.fillStyle = '#1a1a1a'; cx.beginPath(); cx.moveTo(-14, 0); cx.lineTo(-22, 2); cx.lineTo(-13, 4); cx.fill(); cx.fillStyle = '#ff3a3a'; cx.beginPath(); cx.arc(10, -2, 2.5, 0, TAU); cx.fill(); cx.restore(); }
      // abelha
      if (!over && (!inv || Math.floor(t * 14) % 2)) { cx.save(); cx.translate(b.x, b.y); cx.rotate(b.a); cx.fillStyle = 'rgba(255,255,255,.75)'; for (const s of [-1, 1]) { cx.beginPath(); cx.ellipse(s * 6, -12, 7, 12 * Math.abs(Math.sin(t * 38)) + 2, s * .5, 0, TAU); cx.fill(); }
        const g = cx.createRadialGradient(-4, -4, 2, 0, 0, 16); g.addColorStop(0, '#fff2a0'); g.addColorStop(1, '#f0b000'); cx.fillStyle = g; cx.beginPath(); cx.ellipse(0, 0, 16, 12, 0, 0, TAU); cx.fill();
        cx.fillStyle = '#2a1a0a'; cx.fillRect(-6, -11, 4, 22); cx.fillRect(2, -11, 4, 22); cx.beginPath(); cx.arc(12, -3, 3, 0, TAU); cx.fill(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(13, -4, 1.2, 0, TAU); cx.fill();
        for (let k = 0; k < carry; k++) { cx.fillStyle = '#ffe066'; cx.beginPath(); cx.arc(-10 + k * 5, 14, 3, 0, TAU); cx.fill(); } cx.restore(); }
      ps = parts(cx, ps, dt, 120); fl = floats(cx, fl, dt);
      hud(cx, W, `🍯 ${honey}`, `pólen ${carry}/${CAP}`, '❤️'.repeat(Math.max(0, lives)));
      if (!started) tip(cx, W, H * .32, 'Arraste a abelha: flores → colmeia');
      A.score(`${honey} potes`);
    });
  } });

/* ============================ FUGA DO VULCÃO ============================ */
R({ id: 'vulcao', name: 'Fuga do Vulcão', emoji: '🌋', color: '#d8432a', cat: CAT, desc: 'Suba antes que a lava chegue', fmt: v => v + ' m',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root); const D = A.d;
    let p = { x: W / 2, y: H - 120, vx: 0, vy: -900 }, plats = [], cam = 0, lava = H + 80, best = 0, over = false, started = false, t = 0, steer = null, ps = [], embers = [];
    const add = y => { const r = Math.random(), lv = Math.min(1, -y / 9000); plats.push({ x: 30 + Math.random() * (W - 120), y, w: 70 + Math.random() * 30 - lv * 15, type: r < .18 + lv * .2 ? 'move' : r < .3 + lv * .25 ? 'crack' : r < .36 ? 'spring' : 'n', dx: (Math.random() < .5 ? -1 : 1) * (50 + Math.random() * 60), broken: 0 }); };
    plats.push({ x: W / 2 - 50, y: H - 60, w: 100, type: 'n', broken: 0 }); for (let y = H - 140; y > -H; y -= 70 + Math.random() * 30) add(y);
    A.on(cv, 'pointerdown', e => { started = true; steer = pt(cv, e)[0]; }); A.on(cv, 'pointermove', e => { if (steer !== null) steer = pt(cv, e)[0]; }); A.on(window, 'pointerup', () => steer = null);
    A.on(window, 'keydown', e => { if (e.key === 'ArrowLeft') { started = true; steer = -1e4; } if (e.key === 'ArrowRight') { started = true; steer = 1e4; } }); A.on(window, 'keyup', () => steer = null);
    A.loop(dt => {
      t += dt;
      if (!over && started) {
        const ax = steer === null ? -p.vx * 4 : Math.sign(steer - p.x) * Math.min(1, Math.abs(steer - p.x) / 40) * 1800; p.vx = Math.max(-380, Math.min(380, p.vx + ax * dt)); p.x += p.vx * dt; if (p.x < -14) p.x = W + 14; if (p.x > W + 14) p.x = -14;
        const prev = p.y; p.vy += 1500 * dt; p.y += p.vy * dt;
        for (const q of plats) { if (q.type === 'move') { q.x += q.dx * dt; if (q.x < 0 || q.x + q.w > W) q.dx *= -1; } if (q.broken) q.broken += dt;
          if (!q.broken && p.vy > 0 && prev <= q.y && p.y >= q.y && p.x > q.x - 10 && p.x < q.x + q.w + 10) { if (q.type === 'crack') { q.broken = .01; A.sfx.tone(160, .1, 'square', .05); burst(ps, p.x, q.y, '#7a4a2a', 10, 120); } else { p.y = q.y; p.vy = q.type === 'spring' ? -1450 : -880; A.sfx.tone(q.type === 'spring' ? 900 : 440, .07, 'triangle', .05, 200); } } }
        const top = H * .4; if (p.y - cam < top) cam = p.y - top;
        best = Math.max(best, Math.floor((H - 120 - p.y) / 12));
        const sp = ([45, 60, 75][D] + Math.min(110, best * .12)); lava -= sp * dt; if (lava > cam + H + 60) lava = cam + H + 60;
        plats = plats.filter(q => q.y < cam + H + 40 && q.broken < .6); let hi = Math.min(...plats.map(q => q.y)); while (hi > cam - H) { hi -= 70 + Math.random() * (30 + Math.min(40, best * .05)); add(hi); }
        if (p.y > lava - 6 || p.y > cam + H + 30) { over = true; A.sfx.bad(); A.buzz([80, 40, 80]); burst(ps, p.x, Math.min(p.y, lava), '#ffb347', 30, 260); A.after(() => A.over({ title: 'A lava te pegou! 🌋', big: best + ' m', sub: 'de altura', value: best }), 900); }
      }
      if (Math.random() < .4) embers.push({ x: Math.random() * W, y: lava - cam, vy: -40 - Math.random() * 80, t: 2 });
      cx.save(); const g = cx.createLinearGradient(0, 0, 0, H); const h = Math.min(1, best / 600); g.addColorStop(0, `hsl(${260 - h * 30},40%,${10 + h * 4}%)`); g.addColorStop(1, '#5a1a10'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      cx.fillStyle = 'rgba(40,20,30,.7)'; cx.beginPath(); cx.moveTo(0, H); for (let x = 0; x <= W; x += 30) cx.lineTo(x, H * .55 + Math.sin((x + cam * .1) * .02) * 40 + Math.cos(x * .05) * 20); cx.lineTo(W, H); cx.fill();
      cx.translate(0, -cam);
      for (const q of plats) { cx.globalAlpha = q.broken ? Math.max(0, 1 - q.broken * 1.7) : 1; const yy = q.y + (q.broken ? q.broken * 200 : 0);
        const pg = cx.createLinearGradient(0, yy, 0, yy + 16); pg.addColorStop(0, q.type === 'crack' ? '#9a7a5a' : q.type === 'move' ? '#6a8ad0' : '#8a8a96'); pg.addColorStop(1, '#3a3036'); cx.fillStyle = pg; rr(cx, q.x, yy, q.w, 14, 6); cx.fill();
        if (q.type === 'crack') { cx.strokeStyle = '#3a2410'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(q.x + q.w * .3, yy); cx.lineTo(q.x + q.w * .4, yy + 8); cx.lineTo(q.x + q.w * .55, yy + 4); cx.lineTo(q.x + q.w * .6, yy + 14); cx.stroke(); }
        if (q.type === 'spring') { cx.strokeStyle = '#ffd23f'; cx.lineWidth = 3; cx.beginPath(); for (let k = 0; k < 4; k++) { cx.lineTo(q.x + q.w / 2 - 8, yy - 3 - k * 4); cx.lineTo(q.x + q.w / 2 + 8, yy - 5 - k * 4); } cx.stroke(); cx.fillStyle = '#ff5d73'; cx.fillRect(q.x + q.w / 2 - 10, yy - 20, 20, 4); }
        cx.globalAlpha = 1; }
      if (!over) { cx.save(); cx.translate(p.x, p.y); const sq = Math.min(.2, Math.abs(p.vy) / 4000); cx.scale(1 - sq, 1 + sq);
        cx.fillStyle = '#3ddc97'; cx.beginPath(); cx.ellipse(0, -16, 14, 16, 0, 0, TAU); cx.fill(); cx.fillStyle = '#2aa070'; cx.beginPath(); cx.ellipse(0, -8, 10, 8, 0, 0, Math.PI); cx.fill();
        cx.fillStyle = '#fff'; for (const s of [-1, 1]) { cx.beginPath(); cx.arc(s * 5 + p.vx * .01, -20, 4.5, 0, TAU); cx.fill(); } cx.fillStyle = '#111'; for (const s of [-1, 1]) { cx.beginPath(); cx.arc(s * 5 + p.vx * .015, -20 + (p.vy > 0 ? 1.5 : -1), 2.2, 0, TAU); cx.fill(); }
        cx.fillStyle = '#ffb347'; cx.beginPath(); cx.moveTo(-6, -31); cx.lineTo(0, -40); cx.lineTo(6, -31); cx.fill(); cx.restore(); }
      // lava
      const lg = cx.createLinearGradient(0, lava - 20, 0, lava + 120); lg.addColorStop(0, '#ffe066'); lg.addColorStop(.15, '#ff7a1a'); lg.addColorStop(1, '#8a1a0a'); cx.fillStyle = lg; cx.beginPath(); cx.moveTo(0, lava + H); for (let x = 0; x <= W; x += 12) cx.lineTo(x, lava + Math.sin(x * .04 + t * 3) * 6 + Math.sin(x * .11 - t * 2) * 3); cx.lineTo(W, lava + H); cx.fill();
      cx.shadowColor = '#ff7a1a'; cx.shadowBlur = 30; cx.fillStyle = 'rgba(255,140,40,.25)'; cx.fillRect(0, lava - 30, W, 30); cx.shadowBlur = 0;
      cx.restore();
      embers.forEach(e => { e.t -= dt; e.y += e.vy * dt; e.x += Math.sin(e.t * 5) * 20 * dt; cx.globalAlpha = Math.max(0, e.t / 2); cx.fillStyle = '#ffb347'; cx.fillRect(e.x, e.y, 2.5, 2.5); }); cx.globalAlpha = 1; embers = embers.filter(e => e.t > 0 && e.y > -10);
      cx.save(); cx.translate(0, -cam); ps = parts(cx, ps, dt, 600); cx.restore(); vign(cx, W, H, .4);
      const gap = Math.max(0, Math.floor((lava - p.y) / 12)); hud(cx, W, `🌋 ${best} m`, gap < 30 ? `🔥 lava a ${gap} m!` : '', `🏆 ${Math.max(A.best() || 0, best)} m`);
      if (!started) tip(cx, W, H * .3, 'Segure o dedo para onde quer ir');
      A.score(`${best} m`);
    });
  } });

/* ============================ MERGULHO ============================ */
R({ id: 'mergulho', name: 'Mergulhador', emoji: '🤿', color: '#1a7fa8', cat: CAT, desc: 'Pegue pérolas e cuide do ar', fmt: v => v + ' pérolas',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root); const D = A.d;
    const DX = W * .25;
    let d = { y: H / 2, ty: H / 2, vy: 0 }, air = 100, pearls = 0, lives = 3, inv = 0, objs = [], spawn = 0, dist = 0, over = false, started = false, t = 0, ps = [], fl = [], bub = [];
    const sea = Array.from({ length: 40 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 2 + .5 }));
    A.on(cv, 'pointerdown', e => { started = true; d.ty = pt(cv, e)[1]; }); A.on(cv, 'pointermove', e => { if (e.buttons || e.pointerType === 'touch') d.ty = pt(cv, e)[1]; });
    const mk = () => { const r = Math.random(), lv = Math.min(1, dist / 8000), y = 90 + Math.random() * (H - 170);
      if (r < .32) objs.push({ k: 'perola', x: W + 30, y }); else if (r < .5) objs.push({ k: 'ar', x: W + 30, y });
      else if (r < .78) objs.push({ k: 'agua', x: W + 30, y, ph: Math.random() * TAU, amp: 30 + lv * 40 });
      else objs.push({ k: 'peixe', x: W + 40, y, sp: 80 + lv * 80 }); };
    const hurt = () => { if (inv) return; inv = 1.5; lives--; A.sfx.bad(); A.buzz(80); burst(ps, DX, d.y, '#ff9ad5', 14); if (lives <= 0) end('Ai! Uma água-viva! 🪼'); };
    const end = why => { if (over) return; over = true; A.after(() => A.over({ title: why, big: pearls, sub: 'pérolas', value: pearls }), 800); };
    A.loop(dt => {
      t += dt;
      if (!over && started) {
        const v = [150, 180, 215][D] * (1 + Math.min(1, dist / 10000)); dist += v * dt; inv = Math.max(0, inv - dt);
        d.vy += ((d.ty - d.y) * 8 - d.vy * 4) * dt; d.y = Math.max(70, Math.min(H - 40, d.y + d.vy * dt));
        air -= [4.5, 6, 7.5][D] * dt; if (air <= 0) { air = 0; end('Acabou o ar! 🤿'); }
        spawn -= dt; if (spawn <= 0) { mk(); spawn = Math.max(.35, [1, .85, .7][D] - dist / 30000); }
        for (const o of objs) { o.x -= (v + (o.sp || 0)) * dt; if (o.k === 'agua') { o.ph += dt * 2; o.yy = o.y + Math.sin(o.ph) * o.amp; } else o.yy = o.y;
          const dd = Math.hypot(o.x - DX, o.yy - d.y);
          if (!o.got && dd < (o.k === 'peixe' ? 22 : 26)) { if (o.k === 'perola') { o.got = 1; pearls++; A.sfx.tone(1100, .08, 'sine', .06); fl.push({ x: o.x, y: o.yy - 12, s: '+1', t: .8 }); burst(ps, o.x, o.yy, '#fff', 8, 90); }
            else if (o.k === 'ar') { o.got = 1; air = Math.min(100, air + 30); A.sfx.good(); fl.push({ x: o.x, y: o.yy - 12, s: '+ar', t: .8, c: '#8fe8ff' }); } else hurt(); } }
        objs = objs.filter(o => o.x > -60 && !o.got);
        if (Math.random() < dt * 4) bub.push({ x: DX - 10, y: d.y - 12, t: 2 });
      }
      const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1fa3c9'); g.addColorStop(.5, '#0b5a86'); g.addColorStop(1, '#03203a'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      for (let k = 0; k < 6; k++) { cx.fillStyle = 'rgba(255,255,255,.045)'; const x = ((k * 140 - dist * .05) % (W + 200) + W + 200) % (W + 200) - 100; cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x + 50, 0); cx.lineTo(x + 160, H); cx.lineTo(x + 70, H); cx.fill(); }
      sea.forEach(s => { const x = ((s.x - dist * .2) % W + W) % W; cx.fillStyle = 'rgba(200,240,255,.35)'; cx.fillRect(x, s.y, s.r, s.r); });
      cx.fillStyle = '#c9b27a'; cx.beginPath(); cx.moveTo(0, H); for (let x = 0; x <= W; x += 20) cx.lineTo(x, H - 22 - Math.sin((x + dist) * .02) * 8); cx.lineTo(W, H); cx.fill();
      for (let k = 0; k < 8; k++) { const x = ((k * 90 - dist) % (W + 90) + W + 90) % (W + 90) - 40; cx.strokeStyle = k % 2 ? '#2f8a4a' : '#d4567a'; cx.lineWidth = k % 2 ? 5 : 7; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(x, H - 20); for (let y = 0; y < 60; y += 10) cx.lineTo(x + Math.sin(t * 2 + y * .1 + k) * 7, H - 20 - y); cx.stroke(); }
      for (const o of objs) { cx.save(); cx.translate(o.x, o.yy);
        if (o.k === 'perola') { cx.fillStyle = '#e8d0c0'; cx.beginPath(); cx.ellipse(0, 6, 18, 8, 0, 0, Math.PI); cx.fill(); const pg = cx.createRadialGradient(-3, -3, 1, 0, 0, 9); pg.addColorStop(0, '#fff'); pg.addColorStop(1, '#d8c8f0'); cx.fillStyle = pg; cx.beginPath(); cx.arc(0, 0, 8, 0, TAU); cx.fill(); }
        else if (o.k === 'ar') { cx.strokeStyle = 'rgba(200,250,255,.9)'; cx.lineWidth = 2; cx.beginPath(); cx.arc(0, 0, 14 + Math.sin(t * 6) * 1.5, 0, TAU); cx.stroke(); cx.fillStyle = 'rgba(200,250,255,.25)'; cx.fill(); cx.fillStyle = '#fff'; cx.font = '800 10px Inter'; cx.textAlign = 'center'; cx.fillText('O₂', 0, 4); }
        else if (o.k === 'agua') { cx.fillStyle = 'rgba(255,140,210,.75)'; cx.beginPath(); cx.arc(0, 0, 16, Math.PI, 0); cx.quadraticCurveTo(8, 6, 0, 4); cx.quadraticCurveTo(-8, 6, -16, 0); cx.fill(); cx.strokeStyle = 'rgba(255,170,220,.7)'; cx.lineWidth = 2; for (let k = -2; k <= 2; k++) { cx.beginPath(); cx.moveTo(k * 6, 3); cx.quadraticCurveTo(k * 6 + Math.sin(t * 5 + k) * 6, 16, k * 6, 28); cx.stroke(); } }
        else { cx.scale(-1, 1); cx.fillStyle = '#8a9ab0'; cx.beginPath(); cx.ellipse(0, 0, 24, 11, 0, 0, TAU); cx.fill(); cx.beginPath(); cx.moveTo(-18, 0); cx.lineTo(-32, -10); cx.lineTo(-32, 10); cx.fill(); cx.fillStyle = '#fff'; cx.beginPath(); cx.moveTo(14, 4); for (let k = 0; k < 4; k++) { cx.lineTo(16 - k * 4, 7); cx.lineTo(14 - k * 4, 4); } cx.fill(); cx.fillStyle = '#111'; cx.beginPath(); cx.arc(12, -3, 2.5, 0, TAU); cx.fill(); }
        cx.restore(); }
      bub.forEach(b => { b.t -= dt; b.y -= 50 * dt; b.x -= 30 * dt; cx.strokeStyle = `rgba(220,250,255,${b.t / 2})`; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(b.x, b.y, 3, 0, TAU); cx.stroke(); }); bub = bub.filter(b => b.t > 0);
      if (!over && (!inv || Math.floor(t * 14) % 2)) { cx.save(); cx.translate(DX, d.y); cx.rotate(Math.max(-.4, Math.min(.4, d.vy * .002)));
        cx.fillStyle = '#ffd23f'; rr(cx, -26, -14, 16, 8, 3); cx.fill(); cx.fillStyle = '#e84a5f'; cx.beginPath(); cx.ellipse(-4, 0, 22, 9, 0, 0, TAU); cx.fill();
        cx.fillStyle = '#2a2a3a'; cx.beginPath(); cx.moveTo(-24, -3); cx.lineTo(-40 - Math.sin(t * 10) * 4, -9); cx.lineTo(-40 + Math.sin(t * 10) * 4, 6); cx.lineTo(-24, 4); cx.fill();
        cx.fillStyle = '#f2c9a0'; cx.beginPath(); cx.arc(18, -2, 9, 0, TAU); cx.fill(); cx.fillStyle = 'rgba(120,220,255,.8)'; rr(cx, 16, -8, 12, 8, 3); cx.fill(); cx.strokeStyle = '#2a2a3a'; cx.lineWidth = 2; cx.stroke(); cx.restore(); }
      ps = parts(cx, ps, dt, 0); fl = floats(cx, fl, dt); vign(cx, W, H, .5);
      // barra de ar
      cx.fillStyle = 'rgba(0,0,0,.4)'; rr(cx, 20, 58, W - 40, 10, 5); cx.fill(); cx.fillStyle = air > 30 ? '#8fe8ff' : '#ff5d73'; rr(cx, 20, 58, (W - 40) * air / 100, 10, 5); cx.fill();
      hud(cx, W, `⚪ ${pearls}`, `ar ${Math.ceil(air)}%`, '❤️'.repeat(Math.max(0, lives)));
      if (!started) tip(cx, W, H * .4, 'Arraste para cima e para baixo');
      A.score(`${pearls} pérolas`);
    });
  } });

/* ============================ MAQUINISTA ============================ */
R({ id: 'trem', name: 'Maquinista', emoji: '🚂', color: '#7a4a2a', cat: CAT, desc: 'Mande cada trem para a estação da sua cor', fmt: v => v + ' trens',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root); const D = A.d;
    const P = (x, y) => [x * W, y * H];
    const N = { E: P(.5, 1.05), S1: P(.5, .74), S2: P(.26, .5), S3: P(.74, .5), A: P(.12, .2), B: P(.38, .2), C: P(.62, .2), Dd: P(.88, .2) };
    const COL = { A: '#ff5d73', B: '#ffd23f', C: '#3ddc97', Dd: '#4cc9f0' }, STN = ['A', 'B', 'C', 'Dd'];
    const SW = { S1: ['S2', 'S3'], S2: ['A', 'B'], S3: ['C', 'Dd'] }, st = { S1: 0, S2: 0, S3: 1 };
    const seg = (a, b) => { const p0 = N[a], p2 = N[b], c = [p2[0], (p0[1] + p2[1]) / 2 + (a === 'E' ? 0 : 20)]; return { a, b, p0, c: a === 'E' ? [(p0[0] + p2[0]) / 2, (p0[1] + p2[1]) / 2] : [p0[0], p0[1] - (p0[1] - p2[1]) * .55], p2 }; };
    const bez = (s, u) => { const m = 1 - u; return [m * m * s.p0[0] + 2 * m * u * s.c[0] + u * u * s.p2[0], m * m * s.p0[1] + 2 * m * u * s.c[1] + u * u * s.p2[1]]; };
    const segs = {}; const len = s => { let L = 0, p = s.p0; for (let i = 1; i <= 20; i++) { const q = bez(s, i / 20); L += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; } return L; };
    [['E', 'S1'], ['S1', 'S2'], ['S1', 'S3'], ['S2', 'A'], ['S2', 'B'], ['S3', 'C'], ['S3', 'Dd']].forEach(([a, b]) => { const s = seg(a, b); s.L = len(s); segs[a + b] = s; });
    let trains = [], score = 0, lives = [5, 3, 3][D], spawnT = 1.5, over = false, t = 0, ps = [], fl = [], started = false;
    const spawn = () => { const n = [3, 4, 4][D]; trains.push({ s: segs.ES1, u: 0, c: STN[Math.floor(Math.random() * n)], sp: [60, 75, 92][D] * (1 + Math.min(.8, score * .02)) }); };
    A.on(cv, 'pointerdown', e => { started = true; const [x, y] = pt(cv, e); let bk = null, bd = 60; for (const k in SW) { const d = Math.hypot(N[k][0] - x, N[k][1] - y); if (d < bd) { bd = d; bk = k; } } if (bk) { st[bk] ^= 1; A.sfx.tone(600, .05, 'square', .05); } });
    const n = [3, 4, 4][D];
    A.loop(dt => {
      t += dt;
      if (!over && started) {
        spawnT -= dt; const last = trains[trains.length - 1]; if (spawnT <= 0 && (!last || last.s !== segs.ES1 || last.u > .45)) { spawn(); spawnT = Math.max(1.3, [4.2, 3.4, 2.7][D] - score * .05); }
        for (const tr of trains) { tr.u += tr.sp * dt / tr.s.L; if (tr.u >= 1) { const b = tr.s.b; if (SW[b]) { tr.s = segs[b + SW[b][st[b]]]; tr.u = 0; } else { tr.done = 1; const [x, y] = N[b];
              if (b === tr.c) { score++; A.sfx.good(); fl.push({ x, y: y - 30, s: '+1', t: 1 }); burst(ps, x, y, COL[b], 18, 200); } else { lives--; A.sfx.bad(); A.buzz(80); fl.push({ x, y: y - 30, s: 'Errado!', t: 1, c: '#ff5d73' }); burst(ps, x, y, '#888', 14); if (lives <= 0) { over = true; A.after(() => A.over({ title: 'Muitos trens errados! 🚂', big: score, sub: 'trens entregues', value: score }), 700); } } } } }
        trains = trains.filter(tr => !tr.done);
      }
      const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9ccf6a'); g.addColorStop(1, '#5f9a3a'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      cx.fillStyle = 'rgba(40,90,30,.25)'; for (let i = 0; i < 70; i++) { cx.beginPath(); cx.arc((i * 71) % W, (i * 137) % H, 3 + i % 4, 0, TAU); cx.fill(); }
      for (let i = 0; i < 6; i++) { const x = (i * 131 + 40) % W, y = H * (.32 + (i % 3) * .14); cx.fillStyle = '#5a3a1a'; cx.fillRect(x - 3, y, 6, 14); cx.fillStyle = '#2f7a2a'; cx.beginPath(); cx.arc(x, y - 4, 14, 0, TAU); cx.fill(); cx.fillStyle = '#3f9a3a'; cx.beginPath(); cx.arc(x - 4, y - 8, 8, 0, TAU); cx.fill(); }
      for (const k in segs) { const s = segs[k], active = !SW[s.a] || SW[s.a][st[s.a]] === s.b;
        cx.strokeStyle = '#6b4a2a'; cx.lineWidth = 3; for (let u = 0; u <= 1; u += 14 / s.L) { const [x, y] = bez(s, u), [x2, y2] = bez(s, Math.min(1, u + .01)), a = Math.atan2(y2 - y, x2 - x) + Math.PI / 2; cx.beginPath(); cx.moveTo(x - Math.cos(a) * 9, y - Math.sin(a) * 9); cx.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); cx.stroke(); }
        for (const off of [-5, 5]) { cx.strokeStyle = active ? '#d8dde8' : 'rgba(150,150,160,.55)'; cx.lineWidth = 2.5; cx.beginPath(); for (let u = 0; u <= 1.001; u += .04) { const [x, y] = bez(s, u), [x2, y2] = bez(s, Math.min(1, u + .01) === u ? u - .01 : Math.min(1, u + .01)), a = Math.atan2(y2 - y, x2 - x) + Math.PI / 2; const X = x + Math.cos(a) * off, Y = y + Math.sin(a) * off; u ? cx.lineTo(X, Y) : cx.moveTo(X, Y); } cx.stroke(); } }
      STN.slice(0, n).forEach(k => { const [x, y] = N[k]; cx.fillStyle = 'rgba(0,0,0,.25)'; rr(cx, x - 30, y - 40, 60, 50, 8); cx.fill(); cx.fillStyle = COL[k]; rr(cx, x - 30, y - 46, 60, 46, 8); cx.fill(); cx.fillStyle = 'rgba(255,255,255,.85)'; rr(cx, x - 20, y - 36, 40, 16, 4); cx.fill(); cx.fillStyle = '#5a2a1a'; cx.beginPath(); cx.moveTo(x - 36, y - 44); cx.lineTo(x, y - 64); cx.lineTo(x + 36, y - 44); cx.fill(); });
      if (n < 4) { const [x, y] = N.Dd; cx.fillStyle = '#555'; rr(cx, x - 24, y - 20, 48, 14, 4); cx.fill(); cx.fillStyle = '#ffd23f'; for (let k = 0; k < 4; k++) cx.fillRect(x - 22 + k * 12, y - 20, 6, 14); }
      for (const k in SW) { const [x, y] = N[k], to = N[SW[k][st[k]]], a = Math.atan2(to[1] - y, to[0] - x); cx.fillStyle = 'rgba(0,0,0,.35)'; cx.beginPath(); cx.arc(x, y + 3, 22, 0, TAU); cx.fill(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(x, y, 22, 0, TAU); cx.fill(); cx.save(); cx.translate(x, y); cx.rotate(a); cx.fillStyle = '#2a3560'; cx.beginPath(); cx.moveTo(14, 0); cx.lineTo(-6, -10); cx.lineTo(-2, 0); cx.lineTo(-6, 10); cx.fill(); cx.restore(); }
      for (const tr of trains) { const [x, y] = bez(tr.s, tr.u), [x2, y2] = bez(tr.s, Math.min(1, tr.u + .02)), a = Math.atan2(y2 - y, x2 - x); cx.save(); cx.translate(x, y); cx.rotate(a);
        cx.fillStyle = 'rgba(0,0,0,.3)'; rr(cx, -18, -10, 38, 22, 6); cx.fill(); cx.fillStyle = COL[tr.c]; rr(cx, -20, -11, 36, 22, 6); cx.fill(); cx.fillStyle = '#2a2a3a'; rr(cx, -18, -8, 12, 16, 3); cx.fill(); cx.fillStyle = '#333'; cx.beginPath(); cx.arc(8, 0, 5, 0, TAU); cx.fill(); cx.fillStyle = '#ffe9a8'; cx.beginPath(); cx.arc(17, 0, 3, 0, TAU); cx.fill(); cx.restore();
        if (Math.random() < dt * 8) ps.push({ x: x + Math.cos(a) * 8, y: y + Math.sin(a) * 8, vx: (Math.random() - .5) * 20, vy: -30, t: .8, c: 'rgba(240,240,240,.7)', r: 4 }); }
      ps = parts(cx, ps, dt, -20); fl = floats(cx, fl, dt); vign(cx, W, H, .3);
      hud(cx, W, `🚂 ${score}`, '', '❤️'.repeat(Math.max(0, lives)));
      if (!started) tip(cx, W, H * .62, 'Toque nas setas para virar os trilhos');
      A.score(`${score} trens`);
    });
  } });

})();
