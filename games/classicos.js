/* Jogos de ação: Cobrinha, Quebra-Tijolos, Pingue-Pongue, Torre, Voo do Dragão */
'use strict';
(() => {
const R = Arcade.register;
const TAU = Math.PI * 2;
const rr = (cx, x, y, w, h, r) => { cx.beginPath(); cx.roundRect ? cx.roundRect(x, y, w, h, r) : cx.rect(x, y, w, h); };

/* ---------- Voo do Dragão (jogo completo à parte) ---------- */
R({ id: 'voo', name: 'Voo do Dragão', emoji: '🐉', color: '#7a4fd6', cat: 'Ação', desc: 'Segure para voar', href: 'games/voo/' });

/* ---------- Cobrinha ---------- */
R({ id: 'cobra', name: 'Cobrinha', emoji: '🐍', color: '#2f9e5e', cat: 'Ação', desc: 'Deslize para virar', fmt: v => v + ' maçãs',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root);
    const C = 15, cs = Math.floor(W / C), RW = Math.floor((H - 10) / cs), ox = (W - C * cs) / 2, oy = (H - RW * cs) / 2;
    const my = Math.floor(RW / 2);
    let snake = [{ x: 5, y: my }, { x: 4, y: my }, { x: 3, y: my }], dir = { x: 1, y: 0 }, q = [], score = 0, step = [.2, .16, .115][A.d], acc = 0, dead = false, t = 0, grow = 0;
    const place = () => { let p; do p = { x: A.ri(C), y: A.ri(RW) }; while (snake.some(s => s.x === p.x && s.y === p.y)); return p; };
    let food = place(), gold = null;
    A.score('0 🍎');
    A.swipe(root, d => { const l = q.length ? q[q.length - 1] : dir; if (d.x === -l.x && d.y === -l.y || d.x === l.x && d.y === l.y) return; if (q.length < 3) q.push(d); });
    const tick = () => {
      if (q.length) dir = q.shift();
      const h = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      if (h.x < 0 || h.y < 0 || h.x >= C || h.y >= RW || snake.some((s, i) => i < snake.length - 1 && s.x === h.x && s.y === h.y)) {
        dead = true; A.sfx.bad(); A.buzz(80); A.after(() => A.over({ title: 'Fim de jogo', big: score, sub: score === 1 ? 'maçã' : 'maçãs', value: score }), 500); return;
      }
      snake.unshift(h);
      if (h.x === food.x && h.y === food.y) { score++; grow += 1; food = place(); A.sfx.pop(); step = Math.max([.11, .075, .06][A.d], step * [.985, .97, .96][A.d]); if (!gold && Math.random() < .18) gold = { ...place(), life: 6 }; }
      else if (gold && h.x === gold.x && h.y === gold.y) { score += 5; grow += 3; gold = null; A.sfx.good(); }
      if (grow > 0) grow--; else snake.pop();
      A.score(score + ' 🍎');
    };
    A.loop(dt => {
      t += dt;
      if (!dead) { acc += dt; while (acc >= step) { acc -= step; tick(); if (dead) break; } if (gold && (gold.life -= dt) <= 0) gold = null; }
      cx.fillStyle = '#0f1a14'; cx.fillRect(0, 0, W, H);
      for (let y = 0; y < RW; y++) for (let x = 0; x < C; x++) { cx.fillStyle = (x + y) % 2 ? '#1a3324' : '#1e3a29'; cx.fillRect(ox + x * cs, oy + y * cs, cs, cs); }
      // maçã
      const fx = ox + food.x * cs + cs / 2, fy = oy + food.y * cs + cs / 2, pr = cs * .38 * (1 + Math.sin(t * 6) * .06);
      cx.fillStyle = '#e8384f'; cx.beginPath(); cx.arc(fx, fy + 1, pr, 0, TAU); cx.fill();
      cx.fillStyle = 'rgba(255,255,255,.35)'; cx.beginPath(); cx.arc(fx - pr * .35, fy - pr * .3, pr * .28, 0, TAU); cx.fill();
      cx.fillStyle = '#3fbf5f'; cx.beginPath(); cx.ellipse(fx + 3, fy - pr, 4, 2, -.6, 0, TAU); cx.fill();
      if (gold) { const gx = ox + gold.x * cs + cs / 2, gy = oy + gold.y * cs + cs / 2; cx.save(); cx.shadowColor = '#ffd23f'; cx.shadowBlur = 16; cx.fillStyle = '#ffd23f'; cx.beginPath(); cx.arc(gx, gy, cs * .4, 0, TAU); cx.fill(); cx.restore(); cx.fillStyle = '#7a5512'; cx.font = `800 ${cs * .5}px Inter`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('5', gx, gy + 1); }
      // cobra
      snake.forEach((s, i) => {
        const k = 1 - i / (snake.length + 6), x = ox + s.x * cs, y = oy + s.y * cs;
        cx.fillStyle = `hsl(${140 - i * 1.5},70%,${38 + k * 18}%)`; rr(cx, x + 1.5, y + 1.5, cs - 3, cs - 3, cs * .35); cx.fill();
      });
      const hd = snake[0], hx = ox + hd.x * cs + cs / 2, hy = oy + hd.y * cs + cs / 2;
      for (const sgn of [-1, 1]) { const ex = hx + dir.x * cs * .15 + dir.y * sgn * cs * .2, ey = hy + dir.y * cs * .15 + dir.x * sgn * cs * .2; cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(ex, ey, cs * .13, 0, TAU); cx.fill(); cx.fillStyle = '#000'; cx.beginPath(); cx.arc(ex + dir.x * 1.5, ey + dir.y * 1.5, cs * .07, 0, TAU); cx.fill(); }
      if (t < 2.5 && !score) { cx.fillStyle = 'rgba(255,255,255,.8)'; cx.font = '700 16px Inter'; cx.textAlign = 'center'; cx.fillText('Deslize o dedo para virar', W / 2, oy + 30); }
    });
  } });

/* ---------- Quebra-Tijolos ---------- */
R({ id: 'tijolos', name: 'Quebra-Tijolos', emoji: '🧱', color: '#d9573f', cat: 'Ação', desc: 'Arraste a barra', fmt: v => v + ' pts',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root);
    const COLS = 7, ROWS = 6, gap = 5, bw = (W - 20 - gap * (COLS - 1)) / COLS, bh = 20;
    const pw0 = W * [.34, .26, .2][A.d]; let px = W / 2, pw = pw0, lives = [5, 3, 2][A.d], score = 0, level = 1, stuck = true, balls = [], bricks = [], parts = [], pows = [];
    const COL = ['#ff5d73', '#ff9f43', '#ffd23f', '#3ddc97', '#4cc9f0', '#a28cff'];
    const build = () => { bricks = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (level < 2 || Math.random() > .08) bricks.push({ x: 10 + c * (bw + gap), y: 60 + r * (bh + gap), hp: r < level - 1 ? 2 : 1, col: COL[r % COL.length] }); };
    const newBall = () => { balls = [{ x: px, y: H - 60, vx: 0, vy: 0, r: 7 }]; stuck = true; };
    build(); newBall();
    const hud = () => A.score(`${'❤️'.repeat(lives)} ${score}`); hud();
    A.on(root, 'pointermove', e => { const r = root.getBoundingClientRect(); px = Math.max(pw / 2, Math.min(W - pw / 2, e.clientX - r.left)); });
    A.on(root, 'pointerdown', e => { const r = root.getBoundingClientRect(); px = Math.max(pw / 2, Math.min(W - pw / 2, e.clientX - r.left)); if (stuck) { stuck = false; const sp = [270, 330, 410][A.d] + level * 25; balls[0].vx = A.rnd(-.5, .5) * sp; balls[0].vy = -sp; } });
    let over = false;
    A.loop(dt => {
      if (!over) {
        if (stuck) { balls[0].x = px; balls[0].y = H - 58; }
        for (const b of balls) {
          if (stuck) break;
          b.x += b.vx * dt; b.y += b.vy * dt;
          if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx); } if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx); } if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy); }
          if (b.vy > 0 && b.y + b.r >= H - 50 && b.y + b.r <= H - 36 && Math.abs(b.x - px) < pw / 2 + b.r) {
            const sp = Math.hypot(b.vx, b.vy) * 1.01, a = (b.x - px) / (pw / 2) * 1.05; b.vx = Math.sin(a) * sp; b.vy = -Math.cos(a) * sp; A.sfx.tap();
          }
          for (const k of bricks) if (!k.dead && b.x + b.r > k.x && b.x - b.r < k.x + bw && b.y + b.r > k.y && b.y - b.r < k.y + bh) {
            const ox = Math.min(b.x + b.r - k.x, k.x + bw - (b.x - b.r)), oy = Math.min(b.y + b.r - k.y, k.y + bh - (b.y - b.r));
            if (ox < oy) b.vx *= -1; else b.vy *= -1;
            if (--k.hp <= 0) { k.dead = true; score += 10; for (let i = 0; i < 10; i++) parts.push({ x: k.x + bw / 2, y: k.y + bh / 2, vx: A.rnd(-150, 150), vy: A.rnd(-150, 100), l: .5, c: k.col }); if (Math.random() < .12) pows.push({ x: k.x + bw / 2, y: k.y, t: Math.random() < .5 ? 'multi' : 'wide' }); A.sfx.pop(); }
            else A.sfx.tap();
            hud(); break;
          }
        }
        balls = balls.filter(b => b.y < H + 20);
        if (!balls.length) { lives--; hud(); A.sfx.bad(); A.buzz(60); if (lives <= 0) { over = true; A.after(() => A.over({ title: 'Fim de jogo', big: score, sub: `pontos · fase ${level}`, value: score }), 400); } else newBall(); }
        for (const p of pows) { p.y += 160 * dt; if (p.y > H - 52 && p.y < H - 30 && Math.abs(p.x - px) < pw / 2) { p.got = true; A.sfx.good(); if (p.t === 'wide') { pw = pw0 * 1.5; A.after(() => pw = pw0, 10000); } else if (balls[0]) { const b = balls[0]; balls.push({ ...b, vx: -b.vx }, { ...b, vx: b.vx * .5 + 80, vy: b.vy }); } } }
        pows = pows.filter(p => !p.got && p.y < H);
        bricks = bricks.filter(k => !k.dead);
        if (!bricks.length) { level++; A.sfx.win(); A.toast(`Fase ${level}!`); build(); newBall(); }
      }
      for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 400 * dt; p.l -= dt; } parts = parts.filter(p => p.l > 0);
      const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1b1235'); g.addColorStop(1, '#0d0a1a'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      for (const k of bricks) { cx.fillStyle = k.col; cx.globalAlpha = k.hp > 1 ? 1 : .88; rr(cx, k.x, k.y, bw, bh, 6); cx.fill(); cx.globalAlpha = 1; cx.fillStyle = 'rgba(255,255,255,.3)'; rr(cx, k.x + 3, k.y + 3, bw - 6, 5, 3); cx.fill(); if (k.hp > 1) { cx.strokeStyle = '#fff'; cx.lineWidth = 2; rr(cx, k.x + 1, k.y + 1, bw - 2, bh - 2, 6); cx.stroke(); } }
      for (const p of pows) { cx.fillStyle = p.t === 'wide' ? '#4cc9f0' : '#ffd23f'; rr(cx, p.x - 16, p.y - 9, 32, 18, 9); cx.fill(); cx.fillStyle = '#111'; cx.font = '800 11px Inter'; cx.textAlign = 'center'; cx.fillText(p.t === 'wide' ? '⟷' : '×3', p.x, p.y + 4); }
      for (const p of parts) { cx.globalAlpha = p.l * 2; cx.fillStyle = p.c; cx.fillRect(p.x, p.y, 4, 4); } cx.globalAlpha = 1;
      const pg = cx.createLinearGradient(0, H - 50, 0, H - 36); pg.addColorStop(0, '#fbe7a6'); pg.addColorStop(1, '#b8892c'); cx.fillStyle = pg; rr(cx, px - pw / 2, H - 50, pw, 14, 7); cx.fill();
      for (const b of balls) { cx.save(); cx.shadowColor = '#fff'; cx.shadowBlur = 12; cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(b.x, b.y, b.r, 0, TAU); cx.fill(); cx.restore(); }
      if (stuck && !over) { cx.fillStyle = 'rgba(255,255,255,.8)'; cx.font = '700 15px Inter'; cx.textAlign = 'center'; cx.fillText('Toque para lançar', W / 2, H - 90); }
    });
  } });

/* ---------- Pingue-Pongue ---------- */
R({ id: 'pong', two: true, name: 'Pingue-Pongue', emoji: '🏓', color: '#2b8fd6', cat: 'Ação', desc: 'Contra o dragão ou a 2', fmt: v => v + (v === 1 ? ' vitória' : ' vitórias'),
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root);
    const pw = W * [.32, .26, .22][A.d], ph = 14, WIN = 7; let px = W / 2, cpx = W / 2, me = 0, cpu = 0, ball, serveT = 1, trail = [], over = false;
    const serve = dirUp => { const sp = H * [.45, .55, .66][A.d]; ball = { x: W / 2, y: H / 2, vx: A.rnd(-.4, .4) * sp, vy: (dirUp ? -1 : 1) * sp, r: 8 }; serveT = .8; };
    serve(Math.random() < .5);
    const two = A.mode === '2p';
    const hud = () => A.score(two ? `🔵 ${me} × ${cpu} 🔴` : `Você ${me} × ${cpu} 🐉`); hud();
    const mv = e => { const r = root.getBoundingClientRect(), x = Math.max(pw / 2, Math.min(W - pw / 2, e.clientX - r.left)); if (two && e.clientY - r.top < H / 2) cpx = x; else px = x; };
    A.on(root, 'pointermove', mv); A.on(root, 'pointerdown', mv);
    A.loop(dt => {
      if (!over) {
        if (serveT > 0) serveT -= dt; else {
          ball.x += ball.vx * dt; ball.y += ball.vy * dt;
          if (ball.x < ball.r || ball.x > W - ball.r) { ball.vx *= -1; ball.x = Math.max(ball.r, Math.min(W - ball.r, ball.x)); A.sfx.tone(300, .04); }
          // dragão (computador) segue a bola com limite de velocidade
          const target = ball.vy < 0 ? ball.x : W / 2, cs = W * ([.7, 1.1, 1.65][A.d] + cpu * .02 + me * .06);
          if (!two) cpx += Math.max(-cs * dt, Math.min(cs * dt, target - cpx));
          const hit = (y, x, dir) => { const sp = Math.hypot(ball.vx, ball.vy) * 1.06, a = (ball.x - x) / (pw / 2) * .9; ball.vx = Math.sin(a) * sp; ball.vy = dir * Math.cos(a) * sp; ball.y = y; A.sfx.tap(); };
          if (ball.vy > 0 && ball.y + ball.r > H - 50 && ball.y < H - 30 && Math.abs(ball.x - px) < pw / 2 + ball.r) hit(H - 50 - ball.r, px, -1);
          if (ball.vy < 0 && ball.y - ball.r < 50 && ball.y > 30 && Math.abs(ball.x - cpx) < pw / 2 + ball.r) hit(50 + ball.r, cpx, 1);
          if (ball.y > H + 20) { cpu++; A.sfx.bad(); A.buzz(50); hud(); serve(true); }
          if (ball.y < -20) { me++; A.sfx.good(); hud(); serve(false); }
          if (me >= WIN || cpu >= WIN) { over = true; const won = me > cpu; if (two) { A.after(() => A.over({ title: `${won ? 'Azul 🔵' : 'Vermelho 🔴'} venceu!`, big: `${me} × ${cpu}`, sub: 'Pingue-Pongue a 2' }), 300); } else if (won) { const w = (A.best() || 0) + 1; A.after(() => A.over({ title: 'Você venceu!', big: `${me} × ${cpu}`, sub: `${w} ${w === 1 ? 'vitória' : 'vitórias'} no total`, value: w }), 300); } else A.after(() => A.over({ title: 'O dragão venceu', big: `${me} × ${cpu}`, sub: 'Tente de novo!' }), 300); }
        }
        trail.push({ x: ball.x, y: ball.y }); if (trail.length > 10) trail.shift();
      }
      cx.fillStyle = '#0c2a3f'; cx.fillRect(0, 0, W, H);
      cx.strokeStyle = 'rgba(255,255,255,.15)'; cx.lineWidth = 3; cx.setLineDash([12, 12]); cx.beginPath(); cx.moveTo(0, H / 2); cx.lineTo(W, H / 2); cx.stroke(); cx.setLineDash([]);
      cx.strokeStyle = 'rgba(255,255,255,.12)'; cx.strokeRect(12, 12, W - 24, H - 24);
      cx.fillStyle = 'rgba(255,255,255,.08)'; cx.font = `800 ${H * .14}px Cinzel, serif`; cx.textAlign = 'center'; cx.fillText(cpu, W / 2, H * .32); cx.fillText(me, W / 2, H * .8);
      trail.forEach((p, i) => { cx.globalAlpha = i / trail.length * .4; cx.fillStyle = '#ffd23f'; cx.beginPath(); cx.arc(p.x, p.y, ball.r * i / trail.length, 0, TAU); cx.fill(); }); cx.globalAlpha = 1;
      cx.save(); cx.shadowColor = '#ffd23f'; cx.shadowBlur = 16; cx.fillStyle = '#fff5c4'; cx.beginPath(); cx.arc(ball.x, ball.y, ball.r, 0, TAU); cx.fill(); cx.restore();
      cx.fillStyle = '#ff6b6b'; rr(cx, cpx - pw / 2, 36, pw, ph, 7); cx.fill(); cx.font = '18px system-ui'; if (!two) cx.fillText('🐉', cpx, 30);
      cx.fillStyle = '#4cc9f0'; rr(cx, px - pw / 2, H - 50, pw, ph, 7); cx.fill();
      if (serveT > 0 && !over) { cx.fillStyle = 'rgba(255,255,255,.85)'; cx.font = '700 15px Inter'; cx.fillText(two ? 'Cada um arrasta na sua metade' : 'Arraste o dedo para mover', W / 2, H * .62); }
    });
  } });

/* ---------- Torre ---------- */
R({ id: 'torre', name: 'Torre', emoji: '🏗️', color: '#e08a1e', cat: 'Reflexo', desc: 'Toque na hora certa', fmt: v => v + ' andares',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root);
    const bh = 34; let stack = [{ x: W * .2, w: W * .6 }], cur, dirv = 1, speed = W * .55, cam = 0, camT = 0, debris = [], over = false, combo = 0, flash = 0;
    const next = () => { const top = stack[stack.length - 1]; cur = { x: Math.random() < .5 ? -top.w : W, w: top.w }; dirv = cur.x < 0 ? 1 : -1; speed = Math.min(W * [1.1, 1.5, 1.9][A.d], W * ([.42, .55, .75][A.d] + stack.length * [.02, .03, .04][A.d])); };
    next(); A.score('0');
    const hue = i => (i * 11 + 200) % 360;
    A.on(root, 'pointerdown', () => {
      if (over) return;
      const top = stack[stack.length - 1], l = Math.max(cur.x, top.x), r = Math.min(cur.x + cur.w, top.x + top.w), ov = r - l;
      if (ov <= 0) { over = true; debris.push({ x: cur.x, w: cur.w, y: stack.length, vy: 0, i: stack.length }); A.sfx.bad(); A.buzz(80); const n = stack.length - 1; A.after(() => A.over({ title: 'A torre caiu!', big: n, sub: n === 1 ? 'andar' : 'andares', value: n }), 700); return; }
      if (Math.abs(cur.x - top.x) < [9, 5, 3][A.d]) { cur.x = top.x; combo++; flash = .3; A.sfx.tone(500 + combo * 80, .12); if (combo >= 3) { top.w = Math.min(W * .6, top.w + 8); } stack.push({ x: top.x, w: top.w }); }
      else { combo = 0; if (cur.x < l) debris.push({ x: cur.x, w: l - cur.x, y: stack.length, vy: 0, i: stack.length }); if (cur.x + cur.w > r) debris.push({ x: r, w: cur.x + cur.w - r, y: stack.length, vy: 0, i: stack.length }); stack.push({ x: l, w: ov }); A.sfx.pop(); }
      A.score(String(stack.length - 1)); camT = Math.max(0, (stack.length - 5) * bh); next();
    });
    A.loop(dt => {
      if (!over) { cur.x += dirv * speed * dt; if (cur.x + cur.w > W + 10) dirv = -1; if (cur.x < -10) dirv = 1; }
      cam += (camT - cam) * Math.min(1, dt * 6); flash = Math.max(0, flash - dt);
      const g = cx.createLinearGradient(0, 0, 0, H), sh = Math.min(1, stack.length / 40); g.addColorStop(0, `hsl(${230 - sh * 30},60%,${30 - sh * 18}%)`); g.addColorStop(1, `hsl(${30 - sh * 30},70%,${60 - sh * 30}%)`); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      const yOf = i => H * .72 - (i + 1) * bh + cam;
      cx.fillStyle = '#2a1f3d'; cx.fillRect(0, yOf(-1), W, H);
      const blk = (x, w, i, y) => { cx.fillStyle = `hsl(${hue(i)},70%,58%)`; cx.fillRect(x, y, w, bh); cx.fillStyle = `hsl(${hue(i)},70%,72%)`; cx.fillRect(x, y, w, 6); cx.fillStyle = `hsl(${hue(i)},60%,42%)`; cx.fillRect(x, y + bh - 5, w, 5); };
      stack.forEach((s, i) => { const y = yOf(i); if (y < H && y > -bh) blk(s.x, s.w, i, y); });
      if (!over) blk(cur.x, cur.w, stack.length, yOf(stack.length));
      for (const d of debris) { d.vy += 900 * dt; d.yy = (d.yy || 0) + d.vy * dt; cx.globalAlpha = .9; blk(d.x, d.w, d.i, yOf(d.y) + d.yy); cx.globalAlpha = 1; }
      debris = debris.filter(d => d.yy < H + 200);
      if (flash > 0) { cx.fillStyle = `rgba(255,255,255,${flash})`; cx.fillRect(0, 0, W, H); cx.fillStyle = '#fff'; cx.font = '800 22px Cinzel, serif'; cx.textAlign = 'center'; cx.fillText(combo >= 3 ? `Perfeito ×${combo}!` : 'Perfeito!', W / 2, H * .25); }
      if (stack.length === 1 && !over) { cx.fillStyle = 'rgba(255,255,255,.9)'; cx.font = '700 16px Inter'; cx.textAlign = 'center'; cx.fillText('Toque para soltar o bloco', W / 2, H * .3); }
    });
  } });
})();
