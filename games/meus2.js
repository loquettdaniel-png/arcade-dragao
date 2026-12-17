/* Criados por mim: jogos originais de Daniel Loquetti (parte 2) */
'use strict';
(() => {
const R = Arcade.register;
const TAU = Math.PI * 2, CAT = 'Criados por mim';
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const hud = (cx, W, l, c, r) => { cx.fillStyle = 'rgba(0,0,0,.42)'; rr(cx, 10, 10, W - 20, 38, 12); cx.fill(); cx.fillStyle = '#fff'; cx.font = '800 15px Inter'; cx.textBaseline = 'alphabetic'; cx.textAlign = 'left'; cx.fillText(l, 22, 35); cx.textAlign = 'center'; cx.fillText(c, W / 2, 35); cx.textAlign = 'right'; cx.fillText(r, W - 22, 35); };
const tip = (cx, W, y, t) => { cx.font = '800 14px Inter'; const w = cx.measureText(t).width + 36; cx.fillStyle = 'rgba(0,0,0,.55)'; rr(cx, W / 2 - w / 2, y - 22, w, 40, 12); cx.fill(); cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.fillText(t, W / 2, y + 3); };
const pop = (list, x, y, s, col = '#ffd23f') => list.push({ x, y, s, col, t: 1 });
const drawPops = (cx, list, dt) => { for (const p of list) { p.t -= dt; p.y -= 40 * dt; cx.globalAlpha = Math.max(0, Math.min(1, p.t * 1.5)); cx.fillStyle = p.col; cx.font = '900 20px Inter'; cx.textAlign = 'center'; cx.fillText(p.s, p.x, p.y); } cx.globalAlpha = 1; return list.filter(p => p.t > 0); };

/* ============================ NINJA DA CORDA ============================ */
R({ id: 'corda', name: 'Ninja da Corda', emoji: '🥷', color: '#5a3ac0', cat: CAT, desc: 'Balance de gancho em gancho', fmt: v => v + ' m',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root); const D = A.d;
    const GR = 900, FLOOR = H - 50;
    let anchors = [], p = { x: 80, y: H * .5, px: 80 - 3, py: H * .5 }, rope = null, camX = 0, best = 0, over = false, started = false, t = 0, trail = [];
    const addAnchor = () => { const last = anchors.length ? anchors[anchors.length - 1].x : 60; const gap = [190, 230, 270][D] + Math.random() * [50, 70, 90][D]; anchors.push({ x: last + gap, y: H * (.16 + Math.random() * .2) }); };
    for (let i = 0; i < 6; i++) addAnchor();
    anchors[0].x = 130; anchors[0].y = H * .22; rope = { a: anchors[0], L: Math.hypot(anchors[0].x - p.x, anchors[0].y - p.y) };
    const grab = () => { if (over) return; started = true; let bestA = null, bd = 1e9; for (const a of anchors) { if (a.x < p.x - 30) continue; const d = Math.hypot(a.x - p.x, a.y - p.y); if (d < bd && d < 420) { bd = d; bestA = a; } } if (bestA) { rope = { a: bestA, L: Math.max(60, bd) }; A.sfx.tone(800, .05, 'square', .04); } };
    A.on(cv, 'pointerdown', grab); A.on(window, 'pointerup', () => { if (rope && started) { rope = null; A.sfx.tone(400, .05, 'sine', .04); } });
    const stars = Array.from({ length: 40 }, () => [Math.random() * W * 3, Math.random() * H * .5]);
    A.loop(dt => {
      t += dt;
      if (!over && started) {
        const h = Math.min(dt, .02), steps = Math.ceil(dt / h);
        for (let s = 0; s < steps; s++) { const vx = (p.x - p.px) * .999, vy = (p.y - p.py) * .999; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + GR * h * h;
          if (rope) { const dx = p.x - rope.a.x, dy = p.y - rope.a.y, d = Math.hypot(dx, dy); if (d > rope.L) { p.x = rope.a.x + dx / d * rope.L; p.y = rope.a.y + dy / d * rope.L; } }
          if (p.y < 20) { p.y = 20; p.py = p.y; } }
        if (p.y > FLOOR) { over = true; A.sfx.bad(); A.buzz(80); const m = Math.round(best); A.after(() => A.over({ title: 'Caiu nos espinhos! 🥷', big: m + ' m', sub: 'de distância', value: m }), 700); }
        best = Math.max(best, (p.x - 80) / 10);
        while (anchors[anchors.length - 1].x < p.x + W * 1.5) addAnchor(); anchors = anchors.filter(a => a.x > camX - 100 || (rope && rope.a === a));
      } else if (!started) { // balanço de espera
        const a = anchors[0]; p.x = a.x + Math.sin(t * 2) * 60; p.y = a.y + Math.sqrt(Math.max(0, rope.L * rope.L - (p.x - a.x) ** 2)); p.px = p.x - Math.cos(t * 2) * 2; p.py = p.y;
      }
      camX += (p.x - W * .35 - camX) * Math.min(1, dt * 5);
      trail.push([p.x, p.y]); if (trail.length > 14) trail.shift();
      const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1650'); g.addColorStop(.6, '#c2417a'); g.addColorStop(1, '#ff9a5a'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      stars.forEach(([x, y]) => { cx.fillStyle = 'rgba(255,255,255,.6)'; cx.fillRect(((x - camX * .1) % (W * 3) + W * 3) % (W * 3) - W, y, 2, 2); });
      cx.fillStyle = '#ffd6a0'; cx.beginPath(); cx.arc(W * .75, H * .55, 50, 0, TAU); cx.fill();
      for (const [f, col, hh] of [[.25, '#5a2a5e', .5], [.5, '#3a1a40', .62]]) { cx.fillStyle = col; cx.beginPath(); cx.moveTo(0, H); for (let x = 0; x <= W + 40; x += 40) { const wx = x + camX * f, bh = (Math.sin(wx * .013) * .5 + .5) * 80 + (Math.floor(wx / 40) % 3) * 25; cx.lineTo(x - (camX * f) % 40, H * hh + 120 - bh); cx.lineTo(x - (camX * f) % 40 + 40, H * hh + 120 - bh); } cx.lineTo(W, H); cx.fill(); }
      cx.save(); cx.translate(-camX, 0);
      cx.fillStyle = '#1a0c20'; cx.fillRect(camX, FLOOR, W, H - FLOOR); cx.fillStyle = '#9aa3ad'; for (let x = Math.floor(camX / 20) * 20; x < camX + W + 20; x += 20) { cx.beginPath(); cx.moveTo(x, FLOOR + 2); cx.lineTo(x + 10, FLOOR - 16); cx.lineTo(x + 20, FLOOR + 2); cx.fill(); }
      for (const a of anchors) { const near = !rope && a.x > p.x - 30 && Math.hypot(a.x - p.x, a.y - p.y) < 420; cx.strokeStyle = near ? '#ffd23f' : '#c8c8d8'; cx.lineWidth = 4; cx.beginPath(); cx.arc(a.x, a.y, 9, 0, TAU); cx.stroke(); cx.fillStyle = '#555'; cx.fillRect(a.x - 1.5, 0, 3, a.y - 9); }
      if (rope) { cx.strokeStyle = '#f3dc98'; cx.lineWidth = 2.5; cx.beginPath(); cx.moveTo(rope.a.x, rope.a.y); cx.lineTo(p.x, p.y); cx.stroke(); }
      trail.forEach(([x, y], i) => { cx.fillStyle = `rgba(255,255,255,${i / trail.length * .25})`; cx.beginPath(); cx.arc(x, y, 6 * i / trail.length, 0, TAU); cx.fill(); });
      const ang = Math.atan2(p.y - p.py, p.x - p.px); cx.save(); cx.translate(p.x, p.y); cx.rotate(rope ? Math.atan2(p.y - rope.a.y, p.x - rope.a.x) - Math.PI / 2 : ang);
      cx.fillStyle = '#1b1b2a'; rr(cx, -7, -4, 14, 18, 5); cx.fill(); cx.beginPath(); cx.arc(0, -10, 9, 0, TAU); cx.fill(); cx.fillStyle = '#f2c9a0'; cx.fillRect(-6, -12, 12, 4); cx.fillStyle = '#e8384f'; cx.fillRect(-9, -16, 18, 3); cx.beginPath(); cx.moveTo(-9, -15); cx.lineTo(-18, -12 + Math.sin(t * 20) * 3); cx.lineTo(-9, -13); cx.fill(); cx.restore();
      cx.restore();
      hud(cx, W, `🥷 ${Math.round(best)} m`, '', `🏆 ${Math.max(A.best() || 0, Math.round(best))} m`);
      if (!started) tip(cx, W, H * .62, 'Segure para pendurar · solte para voar');
      A.score(`${Math.round(best)} m`);
    });
  } });

/* ============================ RITMO DO TAMBOR ============================ */
R({ id: 'ritmo', name: 'Ritmo do Tambor', emoji: '🥁', color: '#c2417a', cat: CAT, desc: 'Toque no tempo da música', fmt: v => v + ' pts',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root); const D = A.d;
    const L = 4, BPM = [96, 112, 128][D], beat = 60 / BPM, TRAVEL = [1.7, 1.35, 1.1][D], WIN = [.17, .13, .1][D], LEN = 50, HITY = H * .8;
    const COL = ['#ff5d73', '#ffd23f', '#3ddc97', '#4cc9f0'], SCALE = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3];
    const notes = []; { let tt = 2, last = 0; while (tt < LEN) { const r = Math.random(); const step = r < .5 ? 1 : r < .8 ? .5 : 2; const lane = Math.random() < .35 ? last : Math.floor(Math.random() * L); notes.push({ t: tt, lane, done: 0 }); if (D === 2 && Math.random() < .12) notes.push({ t: tt, lane: (lane + 2) % L, done: 0 }); last = lane; tt += step * beat * (D === 0 ? 1.4 : 1); } }
    let t = -1, score = 0, combo = 0, maxC = 0, life = 100, over = false, started = false, flash = Array(L).fill(0), pops = [], nextBeat = 0, mel = 0;
    const lw = Math.min(90, (W - 24) / L), ox = (W - lw * L) / 2;
    const hit = lane => { started = true; flash[lane] = .15; let best = null, bd = 1e9; for (const n of notes) { if (n.done || n.lane !== lane) continue; const d = Math.abs(n.t - t); if (d < bd) { bd = d; best = n; } }
      if (best && bd <= WIN) { best.done = 1; combo++; maxC = Math.max(maxC, combo); const perf = bd < WIN * .45, v = Math.round((perf ? 100 : 60) * (1 + Math.min(combo, 40) / 20)); score += v; life = Math.min(100, life + 3); A.sfx.tone(SCALE[(mel++ * 3 + lane) % SCALE.length], .18, 'triangle', .09); pop(pops, ox + (lane + .5) * lw, HITY - 40, perf ? 'Perfeito!' : 'Bom', perf ? '#ffd23f' : '#cfeaff'); }
      else { combo = 0; life -= 4; A.sfx.tone(140, .06, 'square', .04); } };
    A.on(cv, 'pointerdown', e => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left; const lane = Math.floor((x - ox) / lw); if (lane >= 0 && lane < L) hit(lane); });
    A.on(window, 'keydown', e => { const k = { d: 0, f: 1, j: 2, k: 3 }[e.key]; if (k !== undefined) hit(k); });
    const end = (t2) => { if (over) return; over = true; A.after(() => A.over({ title: t2, big: score, sub: `pontos · combo máximo ${maxC}`, value: score }), 600); };
    A.loop(dt => {
      if (!over && started) { t += dt;
        if (t >= nextBeat) { nextBeat += beat; A.sfx.tone(70, .12, 'sine', .12, -30); }
        for (const n of notes) if (!n.done && t - n.t > WIN) { n.done = 2; combo = 0; life -= 12; pop(pops, ox + (n.lane + .5) * lw, HITY - 40, 'Errou', '#ff5d73'); }
        if (life <= 0) end('O público vaiou! 🥁'); else if (t > LEN + 1.5) end('Fim da música! 🎉'); }
      const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a0b2e'); g.addColorStop(1, '#3a0f4a'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      for (let k = 0; k < 6; k++) { const a = (Math.sin(t * 1.3 + k) + 1) / 2; cx.fillStyle = `hsla(${k * 60},90%,60%,${.05 + a * .05})`; cx.beginPath(); cx.moveTo(W * k / 5, 0); cx.lineTo(W * k / 5 - 80, H); cx.lineTo(W * k / 5 + 80, H); cx.fill(); }
      for (let l = 0; l < L; l++) { const x = ox + l * lw; cx.fillStyle = l % 2 ? 'rgba(255,255,255,.04)' : 'rgba(255,255,255,.07)'; cx.fillRect(x + 2, 60, lw - 4, H - 60);
        flash[l] = Math.max(0, flash[l] - dt); cx.fillStyle = COL[l]; cx.globalAlpha = .35 + flash[l] * 4; cx.beginPath(); cx.arc(x + lw / 2, HITY, lw * .36, 0, TAU); cx.fill(); cx.globalAlpha = 1; cx.strokeStyle = '#fff'; cx.lineWidth = 3; cx.beginPath(); cx.arc(x + lw / 2, HITY, lw * .36, 0, TAU); cx.stroke(); }
      for (const n of notes) { if (n.done === 1) continue; const dtn = n.t - t; if (dtn > TRAVEL || dtn < -.3) continue; const y = HITY - dtn / TRAVEL * (HITY - 60), x = ox + (n.lane + .5) * lw;
        cx.shadowColor = COL[n.lane]; cx.shadowBlur = 16; cx.fillStyle = n.done === 2 ? 'rgba(120,120,120,.5)' : COL[n.lane]; cx.beginPath(); cx.arc(x, y, lw * .3, 0, TAU); cx.fill(); cx.shadowBlur = 0; cx.fillStyle = 'rgba(255,255,255,.6)'; cx.beginPath(); cx.arc(x - lw * .08, y - lw * .08, lw * .1, 0, TAU); cx.fill(); }
      pops = drawPops(cx, pops, dt);
      cx.fillStyle = 'rgba(255,255,255,.15)'; rr(cx, 20, 56, W - 40, 6, 3); cx.fill(); cx.fillStyle = life > 30 ? '#3ddc97' : '#ff5d73'; rr(cx, 20, 56, (W - 40) * Math.max(0, life) / 100, 6, 3); cx.fill();
      hud(cx, W, `🥁 ${score}`, combo > 2 ? `Combo ${combo}` : '', `${Math.max(0, Math.ceil(LEN - Math.max(0, t)))}s`);
      if (!started) tip(cx, W, H * .45, 'Toque na faixa quando a bola chegar no círculo');
      A.score(`${score} pts`);
    });
  } });

/* ============================ GUARDA DO CASTELO ============================ */
R({ id: 'castelo', name: 'Guarda do Castelo', emoji: '🏰', color: '#6b7a8f', cat: CAT, desc: 'Defenda o castelo com flechas', fmt: v => v + ' inimigos',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root); const D = A.d;
    const GY = H - 70, CX = W / 2, TOWER = [CX, GY - 120], RELOAD = [.22, .32, .42][D];
    let hp = [7, 5, 4][D], foes = [], arrows = [], wave = 0, left = 0, spawnT = 0, score = 0, reload = 0, over = false, pops = [], waveMsg = 2, t = 0, parts = [];
    const nextWave = () => { wave++; left = 5 + wave * 3; waveMsg = 1.6; };
    const spawn = () => { const side = Math.random() < .5 ? -1 : 1, r = Math.random(), lv = Math.min(1, wave / 10);
      const type = r < .2 + lv * .2 && wave > 1 ? 'bat' : r < .55 ? 'slime' : 'knight';
      const sp = { slime: 45, knight: 32, bat: 60 }[type] * [.8, 1, 1.2][D] * (1 + lv * .5);
      foes.push({ type, x: side < 0 ? -20 : W + 20, y: type === 'bat' ? H * (.3 + Math.random() * .25) : GY - 14, dir: -side, sp, hp: type === 'knight' ? 2 : 1, ph: Math.random() * TAU }); };
    const shoot = (x, y) => { if (over || reload > 0) return; reload = RELOAD; const dx = x - TOWER[0], dy = y - TOWER[1], l = Math.hypot(dx, dy) || 1; arrows.push({ x: TOWER[0], y: TOWER[1], vx: dx / l * 700, vy: dy / l * 700, t: 1.2 }); A.sfx.tone(900, .05, 'triangle', .05, -400); };
    A.on(cv, 'pointerdown', e => { const r = cv.getBoundingClientRect(); shoot(e.clientX - r.left, e.clientY - r.top); });
    nextWave();
    A.loop(dt => {
      t += dt; reload = Math.max(0, reload - dt);
      if (!over) {
        if (waveMsg > 0) waveMsg -= dt; else if (left > 0) { spawnT -= dt; if (spawnT <= 0) { spawn(); left--; spawnT = Math.max(.45, [1.6, 1.3, 1.05][D] - wave * .06); } } else if (!foes.length) nextWave();
        for (const f of foes) { f.x += f.dir * f.sp * dt; f.ph += dt * 6; if (f.type === 'bat') f.y += Math.sin(f.ph) * 30 * dt + (GY - 120 - f.y) * .15 * dt * (Math.abs(f.x - CX) < 120 ? 3 : 0);
          if (Math.abs(f.x - CX) < 54) { f.dead = true; hp--; A.sfx.bad(); A.buzz(70); pop(pops, CX, GY - 160, '-1 🏰', '#ff5d73'); for (let k = 0; k < 12; k++) parts.push({ x: f.x, y: f.y, vx: (Math.random() - .5) * 200, vy: -Math.random() * 200, t: .6, c: '#9aa3ad' }); } }
        for (const a of arrows) { a.x += a.vx * dt; a.y += a.vy * dt; a.t -= dt;
          for (const f of foes) if (!f.dead && Math.hypot(f.x - a.x, f.y - a.y) < 22) { a.t = 0; f.hp--; A.sfx.tone(300, .05, 'square', .05); if (f.hp <= 0) { f.dead = true; score++; pop(pops, f.x, f.y - 24, '+1'); for (let k = 0; k < 10; k++) parts.push({ x: f.x, y: f.y, vx: (Math.random() - .5) * 220, vy: -Math.random() * 220, t: .6, c: f.type === 'slime' ? '#5ad65a' : f.type === 'bat' ? '#5a3a7a' : '#c8c8d8' }); } break; } }
        arrows = arrows.filter(a => a.t > 0 && a.x > -20 && a.x < W + 20 && a.y > -20 && a.y < H); foes = foes.filter(f => !f.dead);
        if (hp <= 0) { over = true; A.after(() => A.over({ title: 'O castelo caiu! 🏰', big: score, sub: `inimigos derrotados · onda ${wave}`, value: score }), 700); }
      }
      let g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6fb8ff'); g.addColorStop(1, '#d8f0ff'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      cx.fillStyle = '#8fbf6a'; cx.beginPath(); cx.moveTo(0, GY); for (let x = 0; x <= W; x += 30) cx.lineTo(x, GY - 40 - Math.sin(x * .02) * 25); cx.lineTo(W, GY); cx.fill();
      cx.fillStyle = '#4f9a3a'; cx.fillRect(0, GY, W, H - GY); cx.fillStyle = '#3f8a2e'; for (let x = 0; x < W; x += 14) cx.fillRect(x, GY, 7, 4);
      // castelo
      const st = cx.createLinearGradient(CX - 60, 0, CX + 60, 0); st.addColorStop(0, '#7a8494'); st.addColorStop(.5, '#a9b2bf'); st.addColorStop(1, '#6a7484'); cx.fillStyle = st;
      cx.fillRect(CX - 56, GY - 80, 112, 80); cx.fillRect(CX - 70, GY - 110, 30, 110); cx.fillRect(CX + 40, GY - 110, 30, 110); cx.fillRect(CX - 18, GY - 140, 36, 60);
      cx.fillStyle = '#5a6474'; for (const [x, y, n] of [[CX - 70, GY - 110, 3], [CX + 40, GY - 110, 3], [CX - 18, GY - 140, 3], [CX - 56, GY - 80, 7]]) for (let k = 0; k < n; k++) cx.fillRect(x + k * 11, y - 9, 7, 9);
      cx.fillStyle = '#3a2a1a'; cx.beginPath(); cx.moveTo(CX - 16, GY); cx.lineTo(CX - 16, GY - 30); cx.arc(CX, GY - 30, 16, Math.PI, 0); cx.lineTo(CX + 16, GY); cx.fill();
      cx.strokeStyle = '#444'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(CX, GY - 149); cx.lineTo(CX, GY - 180); cx.stroke(); cx.fillStyle = '#e8384f'; cx.beginPath(); cx.moveTo(CX, GY - 180); cx.lineTo(CX + 22 + Math.sin(t * 5) * 3, GY - 173); cx.lineTo(CX, GY - 166); cx.fill();
      // inimigos
      for (const f of foes) { cx.save(); cx.translate(f.x, f.y); cx.scale(f.dir, 1);
        if (f.type === 'slime') { const sq = 1 + Math.sin(f.ph) * .12; cx.fillStyle = '#4cc94c'; cx.beginPath(); cx.ellipse(0, 4, 16 * sq, 14 / sq, 0, Math.PI, 0); cx.lineTo(16 * sq, 10); cx.lineTo(-16 * sq, 10); cx.fill(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(5, -3, 4, 0, TAU); cx.fill(); cx.fillStyle = '#111'; cx.beginPath(); cx.arc(6, -3, 2, 0, TAU); cx.fill(); }
        else if (f.type === 'knight') { cx.fillStyle = '#6a7484'; rr(cx, -10, -14, 20, 26, 4); cx.fill(); cx.fillStyle = '#a9b2bf'; cx.beginPath(); cx.arc(0, -20, 10, 0, TAU); cx.fill(); cx.fillStyle = '#111'; cx.fillRect(1, -22, 8, 3); cx.fillStyle = '#c8c8d8'; cx.fillRect(10, -18, 3, 26); cx.fillStyle = '#8a1020'; cx.fillRect(-12, -10, 6, 16); if (f.hp > 1) { cx.fillStyle = '#ffd23f'; cx.fillRect(-6, -34, 12, 3); } }
        else { const w = Math.sin(f.ph * 2) * 10; cx.fillStyle = '#3a2a5a'; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(-18, -6 + w); cx.lineTo(-10, 4); cx.lineTo(10, 4); cx.lineTo(18, -6 + w); cx.fill(); cx.beginPath(); cx.arc(0, 0, 7, 0, TAU); cx.fill(); cx.fillStyle = '#ff5d73'; cx.fillRect(1, -2, 2, 2); cx.fillRect(4, -2, 2, 2); }
        cx.restore(); }
      for (const a of arrows) { const ang = Math.atan2(a.vy, a.vx); cx.save(); cx.translate(a.x, a.y); cx.rotate(ang); cx.strokeStyle = '#6b4226'; cx.lineWidth = 2.5; cx.beginPath(); cx.moveTo(-16, 0); cx.lineTo(6, 0); cx.stroke(); cx.fillStyle = '#ccc'; cx.beginPath(); cx.moveTo(10, 0); cx.lineTo(3, -4); cx.lineTo(3, 4); cx.fill(); cx.fillStyle = '#e8384f'; cx.fillRect(-18, -3, 5, 6); cx.restore(); }
      parts.forEach(q => { q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 500 * dt; cx.globalAlpha = Math.max(0, q.t * 1.6); cx.fillStyle = q.c; cx.fillRect(q.x - 2, q.y - 2, 4, 4); }); cx.globalAlpha = 1; parts = parts.filter(q => q.t > 0);
      cx.fillStyle = 'rgba(0,0,0,.3)'; rr(cx, CX - 30, GY - 200, 60, 6, 3); cx.fill(); cx.fillStyle = '#ffd23f'; rr(cx, CX - 30, GY - 200, 60 * (1 - reload / RELOAD), 6, 3); cx.fill();
      pops = drawPops(cx, pops, dt);
      hud(cx, W, `🏹 ${score}`, `Onda ${wave}`, '🏰'.repeat(Math.max(0, hp)));
      if (waveMsg > 0) { cx.globalAlpha = Math.min(1, waveMsg * 2); tip(cx, W, H * .32, wave === 1 ? 'Toque nos inimigos para atirar!' : `Onda ${wave}! ⚔️`); cx.globalAlpha = 1; }
      A.score(`${score} inimigos`);
    });
  } });

/* ============================ PESCARIA ============================ */
R({ id: 'pesca', name: 'Pescaria', emoji: '🎣', color: '#1f8fb0', cat: CAT, desc: 'Lance o anzol e pesque tesouros', fmt: v => v + ' moedas',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root); const D = A.d;
    const SEA = H * .24, PIV = [W / 2, SEA - 6];
    let time = [75, 60, 50][D], coins = 0, hook = { st: 'swing', a: 0, len: 30, item: null }, items = [], over = false, pops = [], t = 0, started = false;
    const KINDS = [
      { k: 'p', v: 10, w: 1, r: 13, c: '#ffb347', n: 9 }, { k: 'm', v: 25, w: 1.6, r: 18, c: '#4cc9f0', n: 5 }, { k: 'g', v: 60, w: 2.6, r: 26, c: '#ff5d73', n: 2 },
      { k: 'bau', v: 120, w: 4, r: 22, c: '#c98a4a', n: 1 }, { k: 'bota', v: 2, w: 2.2, r: 15, c: '#6b4226', n: 3 }, { k: 'baiacu', v: -20, w: 1.2, r: 15, c: '#e0d050', n: 2 }];
    const fill = () => { for (const K of KINDS) { const have = items.filter(i => i.K === K).length; for (let n = have; n < K.n; n++) { const deep = K.k === 'bau' || K.k === 'g' ? .7 : K.k === 'bota' ? .85 : .3 + Math.random() * .5; items.push({ K, x: Math.random() * W, y: SEA + 70 + (H - SEA - 110) * Math.min(.97, deep + Math.random() * .2), dir: Math.random() < .5 ? -1 : 1, sp: K.k === 'bau' || K.k === 'bota' ? 0 : 20 + Math.random() * 40 * [.7, 1, 1.3][D] }); } } };
    fill();
    const cast = () => { if (over) return; started = true; if (hook.st === 'swing') { hook.st = 'out'; A.sfx.tone(500, .08, 'sine', .05, -200); } };
    A.on(cv, 'pointerdown', cast);
    const fish = (x, y, K, dir, s = 1) => { cx.save(); cx.translate(x, y); cx.scale(dir * s, s);
      if (K.k === 'bau') { cx.fillStyle = '#8a5a2a'; rr(cx, -20, -10, 40, 22, 4); cx.fill(); cx.fillStyle = '#a8743a'; cx.beginPath(); cx.ellipse(0, -10, 20, 9, 0, Math.PI, 0); cx.fill(); cx.fillStyle = '#ffd23f'; cx.fillRect(-20, -4, 40, 4); cx.fillRect(-4, -6, 8, 10); }
      else if (K.k === 'bota') { cx.fillStyle = '#5a3a1a'; cx.fillRect(-6, -16, 12, 20); cx.beginPath(); cx.ellipse(4, 6, 14, 7, 0, 0, TAU); cx.fill(); cx.fillStyle = '#3a2410'; cx.fillRect(-8, -18, 16, 4); }
      else { cx.fillStyle = K.c; cx.beginPath(); cx.ellipse(0, 0, K.r, K.r * .58, 0, 0, TAU); cx.fill(); cx.beginPath(); cx.moveTo(-K.r * .8, 0); cx.lineTo(-K.r * 1.45, -K.r * .5); cx.lineTo(-K.r * 1.45, K.r * .5); cx.fill();
        if (K.k === 'baiacu') { cx.fillStyle = '#8a7a20'; for (let a = 0; a < TAU; a += .7) cx.fillRect(Math.cos(a) * K.r - 1, Math.sin(a) * K.r * .6 - 1, 3, 3); }
        cx.fillStyle = 'rgba(255,255,255,.35)'; cx.beginPath(); cx.ellipse(K.r * .1, -K.r * .2, K.r * .5, K.r * .15, 0, 0, TAU); cx.fill(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(K.r * .55, -K.r * .12, K.r * .16, 0, TAU); cx.fill(); cx.fillStyle = '#111'; cx.beginPath(); cx.arc(K.r * .6, -K.r * .12, K.r * .08, 0, TAU); cx.fill(); }
      cx.restore(); };
    A.loop(dt => {
      t += dt;
      if (!over) {
        if (started) { time -= dt; if (time <= 0 && hook.st === 'swing') { over = true; A.sfx.win(); A.after(() => A.over({ title: 'Fim da pescaria! 🎣', big: coins, sub: 'moedas', value: coins }), 400); } }
        for (const i of items) { if (i === hook.item) continue; i.x += i.dir * i.sp * dt; if (i.x < -40) i.x = W + 40; if (i.x > W + 40) i.x = -40; }
        if (hook.st === 'swing') { hook.a = Math.sin(t * [1.4, 1.7, 2.1][D]) * 1.25; hook.len = 30; }
        else if (hook.st === 'out') { hook.len += 420 * dt; const hx = PIV[0] + Math.sin(hook.a) * hook.len, hy = PIV[1] + Math.cos(hook.a) * hook.len;
          const hit = items.find(i => Math.hypot(i.x - hx, i.y - hy) < i.K.r + 6); if (hit) { hook.item = hit; hook.st = 'in'; A.sfx.tone(300, .08, 'square', .05); }
          else if (hx < 0 || hx > W || hy > H - 10) hook.st = 'in'; }
        else { const w = hook.item ? hook.item.K.w : .5; hook.len -= 380 / w * dt; if (hook.item) { hook.item.x = PIV[0] + Math.sin(hook.a) * (hook.len + hook.item.K.r * .6); hook.item.y = PIV[1] + Math.cos(hook.a) * (hook.len + hook.item.K.r * .6); }
          if (hook.len <= 30) { if (hook.item) { const v = hook.item.K.v; coins = Math.max(0, coins + v); pop(pops, W / 2, SEA - 30, v >= 0 ? `+${v} 🪙` : `${v} 🪙 ai!`, v >= 0 ? '#ffd23f' : '#ff5d73'); v >= 60 ? A.sfx.win() : v > 0 ? A.sfx.good() : A.sfx.bad(); items = items.filter(i => i !== hook.item); hook.item = null; fill(); } hook.st = 'swing'; } }
      }
      let g = cx.createLinearGradient(0, 0, 0, SEA); g.addColorStop(0, '#ffb27a'); g.addColorStop(1, '#ffe0b0'); cx.fillStyle = g; cx.fillRect(0, 0, W, SEA);
      cx.fillStyle = '#fff3c4'; cx.beginPath(); cx.arc(W * .8, SEA * .55, 22, 0, TAU); cx.fill();
      g = cx.createLinearGradient(0, SEA, 0, H); g.addColorStop(0, '#1fa3c9'); g.addColorStop(.5, '#0e5c8a'); g.addColorStop(1, '#062a4a'); cx.fillStyle = g; cx.fillRect(0, SEA, W, H - SEA);
      for (let k = 0; k < 5; k++) { cx.fillStyle = 'rgba(255,255,255,.05)'; cx.beginPath(); const x = W * (k / 5) + Math.sin(t * .5 + k) * 30; cx.moveTo(x, SEA); cx.lineTo(x + 40, SEA); cx.lineTo(x + 120, H); cx.lineTo(x + 50, H); cx.fill(); }
      cx.fillStyle = '#c9b27a'; cx.beginPath(); cx.moveTo(0, H); for (let x = 0; x <= W; x += 30) cx.lineTo(x, H - 18 - Math.sin(x * .05) * 6); cx.lineTo(W, H); cx.fill();
      for (let k = 0; k < 7; k++) { const x = (k * 97) % W + 20; cx.strokeStyle = '#2f8a4a'; cx.lineWidth = 5; cx.beginPath(); cx.moveTo(x, H - 18); for (let y = 0; y < 70; y += 10) cx.lineTo(x + Math.sin(t * 2 + y * .1 + k) * 6, H - 18 - y); cx.stroke(); }
      for (const i of items) fish(i.x, i.y, i.K, i.dir);
      cx.strokeStyle = 'rgba(255,255,255,.5)'; cx.lineWidth = 2; for (let x = 0; x < W; x += 24) { cx.beginPath(); cx.arc(x + (t * 20) % 24, SEA, 6, Math.PI, 0); cx.stroke(); }
      // barco
      const by = SEA - 4 + Math.sin(t * 2) * 2; cx.fillStyle = '#a8743a'; cx.beginPath(); cx.moveTo(PIV[0] - 60, by - 16); cx.lineTo(PIV[0] + 60, by - 16); cx.lineTo(PIV[0] + 44, by + 6); cx.lineTo(PIV[0] - 44, by + 6); cx.fill(); cx.fillStyle = '#e8384f'; cx.fillRect(PIV[0] - 60, by - 20, 120, 5);
      cx.fillStyle = '#ffcf9a'; cx.beginPath(); cx.arc(PIV[0] - 24, by - 40, 10, 0, TAU); cx.fill(); cx.fillStyle = '#ffd23f'; cx.beginPath(); cx.ellipse(PIV[0] - 24, by - 48, 15, 5, 0, 0, TAU); cx.fill(); cx.fillStyle = '#2f6fd4'; rr(cx, PIV[0] - 33, by - 32, 18, 16, 4); cx.fill();
      cx.strokeStyle = '#5a3a1a'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(PIV[0] - 20, by - 26); cx.lineTo(PIV[0], by - 60); cx.stroke();
      const hx = PIV[0] + Math.sin(hook.a) * hook.len, hy = PIV[1] + Math.cos(hook.a) * hook.len;
      cx.strokeStyle = 'rgba(255,255,255,.85)'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(PIV[0], by - 60); cx.lineTo(hx, hy); cx.stroke();
      cx.strokeStyle = '#d0d0d8'; cx.lineWidth = 3; cx.beginPath(); cx.arc(hx, hy + 4, 6, 0, Math.PI); cx.stroke();
      if (hook.st === 'swing') { cx.setLineDash([4, 6]); cx.strokeStyle = 'rgba(255,255,255,.3)'; cx.beginPath(); cx.moveTo(hx, hy); cx.lineTo(PIV[0] + Math.sin(hook.a) * 200, PIV[1] + Math.cos(hook.a) * 200); cx.stroke(); cx.setLineDash([]); }
      pops = drawPops(cx, pops, dt);
      hud(cx, W, `🪙 ${coins}`, `⏱️ ${Math.max(0, Math.ceil(time))}s`, `🏆 ${Math.max(A.best() || 0, coins)}`);
      if (!started) tip(cx, W, H * .55, 'Toque para lançar o anzol');
      A.score(`${coins} moedas`);
    });
  } });

/* ============================ ÓRBITA ============================ */
R({ id: 'orbita', name: 'Órbita', emoji: '🪐', color: '#7a4ad6', cat: CAT, desc: 'Troque de órbita e fuja dos meteoros', fmt: v => v + ' estrelas',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root); const D = A.d;
    const C = [W / 2, H / 2 + 20], RMAX = Math.min(W, H - 80) * .44, RINGS = [RMAX * .4, RMAX * .68, RMAX * .96];
    let ring = 1, rv = RINGS[1], ang = 0, meteors = [], stars = [], score = 0, over = false, started = false, t = 0, spawnT = 1.5, pops = [], parts = [], trail = [];
    const bgStars = Array.from({ length: 120 }, () => [Math.random() * W, Math.random() * H, Math.random() * 1.5 + .3]);
    const addStar = () => stars.push({ ring: Math.floor(Math.random() * 3), a: Math.random() * TAU, t: 0 });
    addStar(); addStar();
    A.on(cv, 'pointerdown', e => { if (over) return; started = true; const r = cv.getBoundingClientRect(), x = e.clientX - r.left; ring = x < W / 2 ? Math.max(0, ring - 1) : Math.min(2, ring + 1); A.sfx.tone(400 + ring * 150, .06, 'sine', .06); });
    A.loop(dt => {
      t += dt;
      if (!over && started) {
        rv += (RINGS[ring] - rv) * Math.min(1, dt * 12); ang += dt * (2.2 + Math.min(score, 30) * .03) * [.8, 1, 1.15][D] * (RINGS[1] / rv) ** .5;
        spawnT -= dt; if (spawnT <= 0) { spawnT = Math.max(.35, [1.4, 1.05, .8][D] - score * .02); const a = Math.random() * TAU, d = Math.hypot(W, H) * .6; meteors.push({ x: C[0] + Math.cos(a) * d, y: C[1] + Math.sin(a) * d, a: a + Math.PI + (Math.random() - .5) * .5, v: (90 + Math.random() * 60 + score * 2) * [.8, 1, 1.2][D], r: 8 + Math.random() * 8, rot: 0 }); }
        const px = C[0] + Math.cos(ang) * rv, py = C[1] + Math.sin(ang) * rv;
        for (const m of meteors) { m.x += Math.cos(m.a) * m.v * dt; m.y += Math.sin(m.a) * m.v * dt; m.rot += dt * 2; if (Math.hypot(m.x - px, m.y - py) < m.r + 9) { over = true; A.sfx.bad(); A.buzz([80, 40, 80]); for (let k = 0; k < 30; k++) { const q = Math.random() * TAU, v = Math.random() * 200; parts.push({ x: px, y: py, vx: Math.cos(q) * v, vy: Math.sin(q) * v, t: .8 }); } A.after(() => A.over({ title: 'Bateu num meteoro! ☄️', big: score, sub: 'estrelas', value: score }), 900); }
          if (Math.hypot(m.x - C[0], m.y - C[1]) < 30) m.dead = true; }
        meteors = meteors.filter(m => !m.dead && Math.hypot(m.x - C[0], m.y - C[1]) < Math.hypot(W, H));
        for (const s of stars) { s.t += dt; const sx = C[0] + Math.cos(s.a) * RINGS[s.ring], sy = C[1] + Math.sin(s.a) * RINGS[s.ring]; if (Math.hypot(sx - px, sy - py) < 20) { s.got = true; score++; A.sfx.good(); pop(pops, sx, sy - 14, '+1 ⭐'); } }
        stars = stars.filter(s => !s.got); while (stars.length < 2 + (score > 10 ? 1 : 0)) addStar();
        trail.push([px, py]); if (trail.length > 18) trail.shift();
      }
      cx.fillStyle = '#05041a'; cx.fillRect(0, 0, W, H); bgStars.forEach(([x, y, r]) => { cx.fillStyle = `rgba(255,255,255,${.3 + Math.sin(t * 2 + x) * .2 + .2})`; cx.fillRect(x, y, r, r); });
      const sg = cx.createRadialGradient(C[0], C[1], 4, C[0], C[1], 60); sg.addColorStop(0, '#fff6c4'); sg.addColorStop(.35, '#ffb347'); sg.addColorStop(1, 'rgba(255,90,40,0)'); cx.fillStyle = sg; cx.beginPath(); cx.arc(C[0], C[1], 60 + Math.sin(t * 3) * 3, 0, TAU); cx.fill();
      RINGS.forEach((r, i) => { cx.strokeStyle = i === ring ? 'rgba(170,140,255,.55)' : 'rgba(170,140,255,.18)'; cx.lineWidth = 2; cx.setLineDash([3, 9]); cx.beginPath(); cx.arc(C[0], C[1], r, 0, TAU); cx.stroke(); cx.setLineDash([]); });
      for (const s of stars) { const sx = C[0] + Math.cos(s.a) * RINGS[s.ring], sy = C[1] + Math.sin(s.a) * RINGS[s.ring]; cx.save(); cx.translate(sx, sy); cx.rotate(t); cx.fillStyle = '#ffd23f'; cx.shadowColor = '#ffd23f'; cx.shadowBlur = 12; cx.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 4 : 10, q = k * Math.PI / 5; cx.lineTo(Math.cos(q) * r, Math.sin(q) * r); } cx.fill(); cx.restore(); }
      for (const m of meteors) { const tg = cx.createLinearGradient(m.x, m.y, m.x - Math.cos(m.a) * 40, m.y - Math.sin(m.a) * 40); tg.addColorStop(0, 'rgba(255,140,60,.6)'); tg.addColorStop(1, 'rgba(255,140,60,0)'); cx.strokeStyle = tg; cx.lineWidth = m.r * 1.4; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(m.x, m.y); cx.lineTo(m.x - Math.cos(m.a) * 40, m.y - Math.sin(m.a) * 40); cx.stroke();
        cx.save(); cx.translate(m.x, m.y); cx.rotate(m.rot); cx.fillStyle = '#7a6a5a'; cx.beginPath(); for (let k = 0; k < 7; k++) { const q = k / 7 * TAU, r = m.r * (.8 + (k % 3) * .12); cx.lineTo(Math.cos(q) * r, Math.sin(q) * r); } cx.fill(); cx.fillStyle = '#5a4a3a'; cx.beginPath(); cx.arc(m.r * .2, -m.r * .2, m.r * .25, 0, TAU); cx.fill(); cx.restore(); }
      trail.forEach(([x, y], i) => { cx.fillStyle = `rgba(120,200,255,${i / trail.length * .4})`; cx.beginPath(); cx.arc(x, y, 5 * i / trail.length, 0, TAU); cx.fill(); });
      if (!over) { const px = C[0] + Math.cos(ang) * rv, py = C[1] + Math.sin(ang) * rv; cx.save(); cx.translate(px, py); cx.rotate(ang + Math.PI / 2); cx.fillStyle = '#e8f4ff'; cx.beginPath(); cx.moveTo(12, 0); cx.lineTo(-8, -8); cx.lineTo(-4, 0); cx.lineTo(-8, 8); cx.fill(); cx.fillStyle = '#4cc9f0'; cx.beginPath(); cx.arc(2, 0, 3, 0, TAU); cx.fill(); cx.restore(); }
      parts.forEach(q => { q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt; cx.globalAlpha = Math.max(0, q.t); cx.fillStyle = '#ffb347'; cx.fillRect(q.x, q.y, 3, 3); }); cx.globalAlpha = 1; parts = parts.filter(q => q.t > 0);
      pops = drawPops(cx, pops, dt);
      hud(cx, W, `⭐ ${score}`, '', `🏆 ${Math.max(A.best() || 0, score)}`);
      if (!started) tip(cx, W, H - 60, 'Toque à esquerda: órbita de dentro · à direita: de fora');
      A.score(`${score} estrelas`);
    });
  } });

})();
