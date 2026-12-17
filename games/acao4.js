/* Ação 4: Hóquei de Mesa, Basquete, Boliche, Minigolfe */
'use strict';
(() => {
const R = Arcade.register;
const TAU = Math.PI * 2;
const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const DPR = () => Math.min(2, devicePixelRatio || 1);
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const winFmt = v => v + (v === 1 ? ' vitória' : ' vitórias');

/* ============================ HÓQUEI DE MESA ============================ */
let hkMode = 'cpu';
R({ id: 'hoquei', two: true, name: 'Hóquei de Mesa', emoji: '🏒', color: '#1f6fe5', cat: 'Ação', desc: 'Disco voando na mesa de ar', fmt: winFmt,
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root);
    const m = 12, tx = m, ty = 44, tw = W - 2 * m, th = H - ty - m, gw = tw * .38, mr = tw * .085, pr = tw * .05, WIN = 7;
    let puck, me, op, score = [0, 0], serveT = 1.2, over = false, touches = new Map(), trail = [], flash = 0, started = false, msg = '', msgT = 0;
    const reset = toward => { puck = { x: tx + tw / 2, y: ty + th / 2 + (toward === 0 ? th * .12 : -th * .12), vx: 0, vy: 0 }; serveT = .9; trail = []; };
    me = { x: tx + tw / 2, y: ty + th * .85, px: 0, py: 0, vx: 0, vy: 0, tx: tx + tw / 2, ty: ty + th * .85 }; op = { x: tx + tw / 2, y: ty + th * .15, px: 0, py: 0, vx: 0, vy: 0, tx: tx + tw / 2, ty: ty + th * .15 };
    reset(Math.random() < .5 ? 0 : 1);
    // mesa desenhada uma vez
    const bg = (() => { const d = DPR(), [c, g] = mkc(W * d, H * d); g.scale(d, d);
      g.fillStyle = '#0d1b33'; g.fillRect(0, 0, W, H);
      g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 20; const rg = g.createLinearGradient(0, ty, 0, ty + th); rg.addColorStop(0, '#2b3b66'); rg.addColorStop(1, '#1a2647'); g.fillStyle = rg; rr(g, tx - 8, ty - 8, tw + 16, th + 16, 26); g.fill(); g.shadowBlur = 0;
      const ice = g.createRadialGradient(tx + tw / 2, ty + th / 2, 20, tx + tw / 2, ty + th / 2, th * .7); ice.addColorStop(0, '#ffffff'); ice.addColorStop(1, '#dfe9f5'); g.fillStyle = ice; rr(g, tx, ty, tw, th, 20); g.fill();
      g.fillStyle = 'rgba(31,111,229,.08)'; for (let y = ty + 14; y < ty + th; y += 22) for (let x = tx + 14 + ((y / 22 | 0) % 2) * 11; x < tx + tw; x += 22) { g.beginPath(); g.arc(x, y, 1.6, 0, TAU); g.fill(); }
      g.strokeStyle = '#e8384f'; g.lineWidth = 4; g.beginPath(); g.moveTo(tx, ty + th / 2); g.lineTo(tx + tw, ty + th / 2); g.stroke();
      g.strokeStyle = 'rgba(31,111,229,.7)'; g.lineWidth = 3; g.beginPath(); g.arc(tx + tw / 2, ty + th / 2, tw * .17, 0, TAU); g.stroke();
      g.fillStyle = '#1f6fe5'; g.beginPath(); g.arc(tx + tw / 2, ty + th / 2, 6, 0, TAU); g.fill();
      [ty, ty + th].forEach((y, k) => { g.strokeStyle = k ? 'rgba(31,111,229,.7)' : 'rgba(232,56,79,.7)'; g.lineWidth = 3; g.beginPath(); g.arc(tx + tw / 2, y, gw * .62, k ? Math.PI : 0, k ? TAU : Math.PI); g.stroke();
        g.fillStyle = '#0b1020'; rr(g, tx + tw / 2 - gw / 2, y - 7, gw, 14, 7); g.fill(); g.fillStyle = k ? '#4cc9f0' : '#ff5d73'; g.fillRect(tx + tw / 2 - gw / 2 - 6, y - 7, 6, 14); g.fillRect(tx + tw / 2 + gw / 2, y - 7, 6, 14); });
      g.fillStyle = 'rgba(232,56,79,.12)'; g.font = `900 ${tw * .14}px Inter`; g.textAlign = 'center'; g.fillText('🐉', tx + tw / 2, ty + th * .3); return c; })();
    const sprite = (col, dark) => { const [c, g] = mkc(120, 120); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.arc(64, 68, 52, 0, TAU); g.fill(); let gr = g.createRadialGradient(46, 44, 4, 60, 60, 54); gr.addColorStop(0, '#fff'); gr.addColorStop(.25, col); gr.addColorStop(1, dark); g.fillStyle = gr; g.beginPath(); g.arc(60, 60, 54, 0, TAU); g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 4; g.beginPath(); g.arc(60, 60, 34, 0, TAU); g.stroke(); gr = g.createRadialGradient(52, 50, 2, 60, 60, 26); gr.addColorStop(0, '#fff'); gr.addColorStop(.3, col); gr.addColorStop(1, dark); g.fillStyle = gr; g.beginPath(); g.arc(60, 60, 26, 0, TAU); g.fill(); return c; };
    const sMe = sprite('#4cc9f0', '#0b4f8a'), sOp = sprite('#ff5d73', '#8a1020');
    const sPk = (() => { const [c, g] = mkc(80, 80); const gr = g.createRadialGradient(32, 30, 2, 40, 40, 38); gr.addColorStop(0, '#5a5a66'); gr.addColorStop(1, '#0d0d12'); g.fillStyle = gr; g.beginPath(); g.arc(40, 40, 37, 0, TAU); g.fill(); g.strokeStyle = '#ffd23f'; g.lineWidth = 3; g.beginPath(); g.arc(40, 40, 25, 0, TAU); g.stroke(); return c; })();
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const owner = y => hkMode === '2p' && y < ty + th / 2 ? op : me;
    A.on(cv, 'pointerdown', e => { started = true; const [x, y] = pos(e); touches.set(e.pointerId, owner(y)); const mm = owner(y); mm.tx = x; mm.ty = y; cv.setPointerCapture(e.pointerId); });
    A.on(cv, 'pointermove', e => { const mm = touches.get(e.pointerId); if (!mm) return; const [x, y] = pos(e); mm.tx = x; mm.ty = y; });
    A.on(window, 'pointerup', e => touches.delete(e.pointerId));
    const clampM = (mm, top) => { mm.tx = Math.max(tx + mr, Math.min(tx + tw - mr, mm.tx)); mm.ty = top ? Math.max(ty + mr, Math.min(ty + th / 2 - mr, mm.ty)) : Math.max(ty + th / 2 + mr, Math.min(ty + th - mr, mm.ty)); };
    // o dragão pensa de tempos em tempos e erra um pouco a mira (mais no fácil)
    let aiT = 0, aiG = [0, 0], back = 0, still = 0;
    const ai = dt => { const D = A.d, sp = [300, 450, 720][D], defY = ty + mr + th * .06, cxm = tx + tw / 2;
      aiT -= dt; back = Math.max(0, back - dt);
      if (aiT <= 0) { aiT = [.32, .2, .12][D]; const err = [55, 32, 16][D] * (Math.random() - .5) * 2;
        const slowMine = puck.y < ty + th / 2 && Math.hypot(puck.vx, puck.vy) < th * .9;
        if (back > 0 || !(puck.y < ty + th / 2 - pr)) { aiG = [cxm + (puck.x - cxm) * [.25, .45, .6][D] + err, defY + th * .05]; }
        else if (slowMine) { // vem por trás do disco, do lado do próprio gol, e bate em direção ao gol do jogador
          const gxp = cxm, gyp = ty + th, ux = gxp - puck.x, uy = gyp - puck.y, l = Math.hypot(ux, uy) || 1;
          aiG = [puck.x - ux / l * (mr + pr) * .6 + err, puck.y - uy / l * (mr + pr) * .6]; }
        else aiG = [puck.x + err, Math.min(puck.y - mr, defY + th * .12)]; }
      const dx = aiG[0] - op.tx, dy = aiG[1] - op.ty, d = Math.hypot(dx, dy), st = Math.min(d, sp * dt); if (d > 0) { op.tx += dx / d * st; op.ty += dy / d * st; } };
    // o rebatedor nunca fica em cima do disco: se encostar, quem sai é o rebatedor
    const unpin = mm => { const dx = mm.x - puck.x, dy = mm.y - puck.y, d = Math.hypot(dx, dy) || .01, md = mr + pr; if (d < md) { const k = (md - d) / d; mm.x += dx * k; mm.y += dy * k; mm.tx = mm.x; mm.ty = mm.y; } };
    const hit = mm => { const dx = puck.x - mm.x, dy = puck.y - mm.y, d = Math.hypot(dx, dy), md = mr + pr; if (d < md && d > 0) { const nx = dx / d, ny = dy / d; puck.x = mm.x + nx * md; puck.y = mm.y + ny * md; const rv = (puck.vx - mm.vx) * nx + (puck.vy - mm.vy) * ny; if (rv < 0) { puck.vx -= 1.9 * rv * nx; puck.vy -= 1.9 * rv * ny; } const s = Math.hypot(puck.vx, puck.vy), mx = th * (mm === op ? [1.25, 1.6, 2.2][A.d] : 2.6); if (s > mx) { puck.vx *= mx / s; puck.vy *= mx / s; } A.sfx.tone(520 + Math.min(400, s * .2), .04, 'square', .05); A.buzz(8); } };
    A.loop(dt => {
      if (!over) {
        if (hkMode === 'cpu') ai(dt);
        for (const [mm, top] of [[me, false], [op, true]]) { clampM(mm, top); mm.px = mm.x; mm.py = mm.y; mm.x += (mm.tx - mm.x) * Math.min(1, dt * 30); mm.y += (mm.ty - mm.y) * Math.min(1, dt * 30); mm.vx = (mm.x - mm.px) / Math.max(dt, .001); mm.vy = (mm.y - mm.py) / Math.max(dt, .001); }
        if (serveT > 0) serveT -= dt;
        else { const steps = 4; for (let k = 0; k < steps; k++) { const h = dt / steps; puck.x += puck.vx * h; puck.y += puck.vy * h; hit(me); hit(op);
          const inGoal = Math.abs(puck.x - (tx + tw / 2)) < gw / 2 - pr * .3;
          if (puck.x < tx + pr) { puck.x = tx + pr; puck.vx = Math.abs(puck.vx) * .9; A.sfx.tone(300, .03); } if (puck.x > tx + tw - pr) { puck.x = tx + tw - pr; puck.vx = -Math.abs(puck.vx) * .9; A.sfx.tone(300, .03); }
          if (puck.y < ty + pr && !inGoal) { puck.y = ty + pr; puck.vy = Math.abs(puck.vy) * .9; A.sfx.tone(300, .03); } if (puck.y > ty + th - pr && !inGoal) { puck.y = ty + th - pr; puck.vy = -Math.abs(puck.vy) * .9; A.sfx.tone(300, .03); }
          if (puck.y < ty - pr) { goal(0); break; } if (puck.y > ty + th + pr) { goal(1); break; } }
          puck.vx *= Math.pow(.6, dt); puck.vy *= Math.pow(.6, dt);
          unpin(me); unpin(op);
          // disco parado muito tempo (preso no canto): o ar da mesa empurra para o meio
          if (Math.hypot(puck.vx, puck.vy) < th * .08) still += dt; else still = 0;
          if (still > 1.2) { still = 0; const ux = tx + tw / 2 - puck.x, uy = ty + th / 2 - puck.y, l = Math.hypot(ux, uy) || 1; puck.vx = ux / l * th * .5; puck.vy = uy / l * th * .5; if (puck.y < ty + th / 2) back = .8; }
          if (hkMode === 'cpu' && puck.y < ty + th * .2 && (puck.x < tx + mr * 1.6 || puck.x > tx + tw - mr * 1.6) && Math.hypot(puck.vx, puck.vy) < th * .3) back = Math.max(back, .4); }
        trail.push([puck.x, puck.y]); if (trail.length > 12) trail.shift();
      }
      cx.drawImage(bg, 0, 0, W, H);
      trail.forEach(([x, y], i) => { cx.fillStyle = `rgba(31,111,229,${i / trail.length * .18})`; cx.beginPath(); cx.arc(x, y, pr * (i / trail.length), 0, TAU); cx.fill(); });
      cx.drawImage(sPk, puck.x - pr * 1.08, puck.y - pr * 1.08, pr * 2.16, pr * 2.16);
      cx.drawImage(sOp, op.x - mr * 1.1, op.y - mr * 1.1, mr * 2.2, mr * 2.2); cx.drawImage(sMe, me.x - mr * 1.1, me.y - mr * 1.1, mr * 2.2, mr * 2.2);
      if (flash > 0) { flash -= dt; cx.fillStyle = `rgba(255,210,63,${flash * .5})`; cx.fillRect(0, 0, W, H); }
      cx.fillStyle = '#fff'; cx.font = '800 16px Inter'; cx.textAlign = 'center';
      const nm = hkMode === 'cpu' ? ['Você', 'Dragão'] : ['Azul', 'Vermelho']; cx.fillText(`${nm[0]} ${score[0]}  ×  ${score[1]} ${nm[1]}`, W / 2, 28);
      if (msgT > 0) { msgT -= dt; cx.globalAlpha = Math.min(1, msgT * 2); cx.fillStyle = '#ffd23f'; cx.font = '900 34px Inter'; cx.fillText(msg, W / 2, H / 2 + 12); cx.globalAlpha = 1; }
      if (!started) { cx.fillStyle = 'rgba(0,0,0,.55)'; rr(cx, W / 2 - 150, H * .62 - 28, 300, 56, 14); cx.fill(); cx.fillStyle = '#fff'; cx.font = '800 14px Inter'; cx.fillText(hkMode === 'cpu' ? 'Arraste seu disco azul para rebater' : 'Cada um controla a sua metade da mesa', W / 2, H * .62 + 5); }
      A.score(`${score[0]} × ${score[1]}`);
    });
    const goal = side => { score[side]++; flash = .6; msg = side === 0 ? 'GOL! 🎉' : hkMode === 'cpu' ? 'Gol do dragão' : 'GOL!'; msgT = 1.3; side === 0 ? A.sfx.win() : A.sfx.bad(); A.buzz([60, 40, 60]);
      if (score[side] >= WIN) { over = true; const won = side === 0; if (hkMode === 'cpu' && won) A.record((A.best() || 0) + 1); A.after(() => A.over({ title: hkMode === 'cpu' ? (won ? 'Você venceu! 🏒' : 'O dragão venceu') : `${won ? 'Azul' : 'Vermelho'} venceu!`, big: `${score[0]} × ${score[1]}`, sub: 'Hóquei de Mesa' }), 1200); }
      reset(side === 0 ? 1 : 0); };
    const menu = A.el('div', 'pmenu', `<h2 style="font:800 24px Cinzel,serif;color:#f3dc98;margin:0">Hóquei de Mesa</h2><p>Rebata o disco e faça gol no lado de cima. Quem fizer ${WIN} gols vence!</p><button data-m="cpu">🙂 Contra o dragão</button><button data-m="2p">👥 2 jogadores</button>`);
    root.appendChild(menu); over = true; menu.onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; hkMode = b.dataset.m; menu.remove(); over = false; A.sfx.tap(); };
  } });

/* ============================ BASQUETE ============================ */
R({ id: 'basquete', name: 'Basquete', emoji: '🏀', color: '#e07a1e', cat: 'Ação', desc: 'Deslize para arremessar', fmt: v => v + ' pts',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root);
    const D = A.d, TIME = 60, TOL = [1.6, 1, .65][D];
    let time = TIME, score = 0, streak = 0, ball, shot = null, swipe = null, over = false, started = false, hoop = { x: W / 2, y: H * .3, r: Math.min(W * .14, 60), t: 0 }, pops = [], net = 0, best = A.best() || 0;
    const spawn = () => { ball = { x: W * (.25 + Math.random() * .5), y: H * .82, r: Math.min(W * .12, 48) }; shot = null; };
    spawn();
    const bg = (() => { const d = DPR(), [c, g] = mkc(W * d, H * d); g.scale(d, d);
      let gr = g.createLinearGradient(0, 0, 0, H * .62); gr.addColorStop(0, '#20263f'); gr.addColorStop(1, '#3a3f63'); g.fillStyle = gr; g.fillRect(0, 0, W, H * .62);
      for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(255,240,200,${.05 + (i % 3) * .02})`; g.beginPath(); g.ellipse(W * (i + .5) / 9, 30, 26, 8, 0, 0, TAU); g.fill(); }
      g.fillStyle = 'rgba(0,0,0,.25)'; for (let r = 0; r < 4; r++) for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(i * W / 25 + (r % 2) * 8, H * .45 + r * 14, 6, Math.PI, 0); g.fill(); }
      gr = g.createLinearGradient(0, H * .62, 0, H); gr.addColorStop(0, '#c98a4a'); gr.addColorStop(1, '#8f5a2a'); g.fillStyle = gr; g.fillRect(0, H * .62, W, H * .38);
      g.strokeStyle = 'rgba(80,40,10,.25)'; g.lineWidth = 1; for (let i = -10; i < 30; i++) { g.beginPath(); g.moveTo(W / 2 + (i - 10) * 20, H * .62); g.lineTo(W / 2 + (i - 10) * 60, H); g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.beginPath(); g.ellipse(W / 2, H * .62, W * .3, H * .06, 0, 0, Math.PI); g.stroke(); g.beginPath(); g.ellipse(W / 2, H * .64, W * .62, H * .2, 0, 0, Math.PI); g.stroke(); return c; })();
    const ballSpr = (() => { const [c, g] = mkc(128, 128); let gr = g.createRadialGradient(46, 40, 6, 64, 64, 62); gr.addColorStop(0, '#ffb067'); gr.addColorStop(.6, '#e8731e'); gr.addColorStop(1, '#8a3a0a'); g.fillStyle = gr; g.beginPath(); g.arc(64, 64, 60, 0, TAU); g.fill();
      g.strokeStyle = '#2a1206'; g.lineWidth = 4; g.beginPath(); g.moveTo(4, 64); g.lineTo(124, 64); g.stroke(); g.beginPath(); g.moveTo(64, 4); g.lineTo(64, 124); g.stroke(); g.beginPath(); g.arc(-10, 64, 62, -.95, .95); g.stroke(); g.beginPath(); g.arc(138, 64, 62, Math.PI - .95, Math.PI + .95); g.stroke(); return c; })();
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, performance.now()]; };
    A.on(cv, 'pointerdown', e => { if (shot || over) return; swipe = [pos(e)]; });
    A.on(cv, 'pointermove', e => { if (swipe) swipe.push(pos(e)); });
    A.on(window, 'pointerup', () => { if (!swipe || shot || over) { swipe = null; return; } const s = swipe; swipe = null; if (s.length < 2) return; const a = s[0], b = s[s.length - 1], dy = a[1] - b[1], dx = b[0] - a[0]; if (dy < 30) return; started = true;
      // força ideal depende da distância até a cesta
      const need = (ball.y - hoop.y) * .9 + Math.abs(ball.x - hoop.x) * .3, pow = dy / Math.max(1, need) * 1.05, aimX = ball.x + dx * 2.2, errX = (aimX - hoop.x) / hoop.r, errP = (pow - 1) * 4;
      const tot = Math.hypot(errX / TOL, errP / TOL), res = tot < .55 ? 'swish' : tot < 1 ? 'in' : tot < 1.45 ? 'rim' : 'miss';
      const tx2 = res === 'miss' ? hoop.x + (aimX - hoop.x) * 1.2 : res === 'rim' ? hoop.x + Math.sign(errX || 1) * hoop.r * .9 : hoop.x + errX * hoop.r * .15;
      shot = { t: 0, T: .95, x0: ball.x, y0: ball.y, x1: tx2, y1: hoop.y - (res === 'miss' ? errP * 40 : 0), peak: Math.max(70, hoop.y - H * .16), res, done: false, r0: ball.r }; A.sfx.tone(260, .08, 'sine', .07); });
    A.every(() => { if (started && !over) { time--; if (time <= 0) { over = true; A.sfx.win(); A.after(() => A.over({ title: 'Tempo esgotado! 🏀', big: score, sub: 'pontos', value: score }), 600); } } }, 1000);
    const drawHoop = (front) => { const { x, y, r } = hoop;
      if (!front) { cx.fillStyle = 'rgba(255,255,255,.92)'; rr(cx, x - r * 1.9, y - r * 2.2, r * 3.8, r * 2.5, 6); cx.fill(); cx.strokeStyle = '#e8384f'; cx.lineWidth = 3; cx.strokeRect(x - r * .8, y - r * 1.3, r * 1.6, r * 1.15); cx.strokeStyle = 'rgba(0,0,0,.25)'; cx.lineWidth = 2; rr(cx, x - r * 1.9, y - r * 2.2, r * 3.8, r * 2.5, 6); cx.stroke();
        cx.fillStyle = '#777'; cx.fillRect(x - 4, y - r * 2.2 - 40, 8, 40);
        cx.strokeStyle = '#c4261b'; cx.lineWidth = 5; cx.beginPath(); cx.ellipse(x, y, r, r * .28, 0, Math.PI, TAU); cx.stroke(); return; }
      const sw = Math.sin(net * 20) * net * 6; cx.strokeStyle = 'rgba(255,255,255,.85)'; cx.lineWidth = 1.5;
      for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8, x0 = x - Math.cos(a) * r, x1 = x - Math.cos(a) * r * .55 + sw; cx.beginPath(); cx.moveTo(x0, y + Math.sin(a) * r * .28); cx.lineTo(x1, y + r * 1.15); cx.stroke(); }
      for (let k = 1; k <= 3; k++) { const f = k / 3.3, rr2 = r * (1 - f * .45); cx.beginPath(); cx.ellipse(x + sw * f, y + r * 1.15 * f, rr2, rr2 * .22, 0, 0, Math.PI); cx.stroke(); }
      cx.strokeStyle = '#e8384f'; cx.lineWidth = 5; cx.beginPath(); cx.ellipse(x, y, r, r * .28, 0, 0, Math.PI); cx.stroke(); };
    A.loop(dt => {
      hoop.t += dt; net = Math.max(0, net - dt);
      const lvl = Math.floor(score / [12, 8, 6][D]); if (lvl > 0 && !shot) hoop.x = W / 2 + Math.sin(hoop.t * (.6 + lvl * .25)) * Math.min(W * .3, lvl * W * .07);
      let bx = ball.x, by = ball.y, br = ball.r, behind = false;
      if (shot) { shot.t += dt; const k = Math.min(1, shot.t / shot.T); bx = shot.x0 + (shot.x1 - shot.x0) * k; const yl = shot.y0 + (shot.y1 - shot.y0) * k; by = yl - Math.sin(k * Math.PI) * Math.max(0, (shot.y0 + shot.y1) / 2 - shot.peak); br = shot.r0 * (1 - k * .45); behind = k > .55;
        if (k >= 1 && !shot.done) { shot.done = true; const r = shot.res;
          if (r === 'swish' || r === 'in') { const far = Math.abs(shot.x0 - W / 2) > W * .18 || shot.y0 - hoop.y > H * .55; streak++; const p = (far ? 3 : 2) + (streak >= 3 ? 1 : 0); score += p; net = .6; A.sfx.good(); A.buzz(25); pops.push({ x: hoop.x, y: hoop.y - 30, t: 1.2, s: `${r === 'swish' ? 'CHUÁ! ' : ''}+${p}${streak >= 3 ? ' 🔥' : ''}` }); shot.after = { vx: 0, vy: 200 }; }
          else { streak = 0; A.sfx.tone(r === 'rim' ? 180 : 120, .12, 'square', .06); pops.push({ x: hoop.x, y: hoop.y - 30, t: .9, s: r === 'rim' ? 'No aro!' : 'Errou' }); shot.after = { vx: (shot.x1 - hoop.x) * 3 + (Math.random() - .5) * 80, vy: r === 'rim' ? -180 : 120 }; }
          shot.ax = bx; shot.ay = by; shot.ar = br; }
        if (shot.done) { shot.after.vy += 1300 * dt; shot.ax += shot.after.vx * dt; shot.ay += shot.after.vy * dt; bx = shot.ax; by = shot.ay; br = shot.ar; behind = shot.res === 'in' || shot.res === 'swish'; if (shot.ay > H + 60) spawn(); }
      }
      cx.drawImage(bg, 0, 0, W, H);
      drawHoop(false);
      const sh = (x, y, r) => { cx.fillStyle = 'rgba(0,0,0,.28)'; cx.beginPath(); cx.ellipse(x, Math.max(y + r, H * .78) + 6, r * .9, r * .25, 0, 0, TAU); cx.fill(); };
      if (!shot) sh(bx, by, br);
      const drawBall = () => { cx.save(); cx.translate(bx, by); cx.rotate((shot ? shot.t : 0) * 9); cx.drawImage(ballSpr, -br, -br, br * 2, br * 2); cx.restore(); };
      if (behind) drawBall(); drawHoop(true); if (!behind) drawBall();
      if (swipe && swipe.length > 1) { cx.strokeStyle = 'rgba(255,210,63,.6)'; cx.lineWidth = 4; cx.lineCap = 'round'; cx.beginPath(); swipe.forEach(([x, y], i) => i ? cx.lineTo(x, y) : cx.moveTo(x, y)); cx.stroke(); }
      pops.forEach(p => { p.t -= dt; p.y -= 40 * dt; cx.globalAlpha = Math.max(0, Math.min(1, p.t)); cx.fillStyle = '#ffd23f'; cx.font = '900 24px Inter'; cx.textAlign = 'center'; cx.fillText(p.s, p.x, p.y); cx.globalAlpha = 1; }); pops = pops.filter(p => p.t > 0);
      cx.fillStyle = 'rgba(0,0,0,.45)'; rr(cx, 10, 10, W - 20, 38, 12); cx.fill(); cx.fillStyle = '#fff'; cx.font = '800 16px Inter'; cx.textAlign = 'left'; cx.fillText(`⏱️ ${time}s`, 22, 35); cx.textAlign = 'center'; cx.fillText(`🏀 ${score} pts`, W / 2, 35); cx.textAlign = 'right'; cx.fillText(streak >= 2 ? `🔥 ${streak}` : `🏆 ${Math.max(best, score)}`, W - 22, 35);
      if (!started) { cx.fillStyle = 'rgba(0,0,0,.55)'; rr(cx, W / 2 - 140, H * .58 - 24, 280, 48, 14); cx.fill(); cx.fillStyle = '#fff'; cx.font = '800 15px Inter'; cx.textAlign = 'center'; cx.fillText('Deslize a bola para cima ☝️', W / 2, H * .58 + 6); }
      A.score(`${score} pts`);
    });
  } });

/* ============================ BOLICHE ============================ */
R({ id: 'boliche', name: 'Boliche', emoji: '🎳', color: '#8a3ad6', cat: 'Ação', desc: 'Strike! 10 frames de verdade', fmt: v => v + ' pts',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root);
    const D = A.d, LW = 3.5, LEN = 40, PR = .2, BR = .36, HEAD = 36;
    const bump = D === 0;
    const PINS0 = []; [[0], [-.5, .5], [-1, 0, 1], [-1.5, -.5, .5, 1.5]].forEach((row, r) => row.forEach(x => PINS0.push([x * .9, HEAD + r * .8])));
    let pins, ball, frames = [], frame = 0, roll = 0, phase = 'aim', aimX = 0, swipe = null, t = 0, msg = '', msgT = 0, standing;
    const resetPins = () => { pins = PINS0.map(([x, z], i) => ({ i, x, z, vx: 0, vz: 0, down: false, gone: false, ang: 0 })); };
    resetPins(); standing = 10;
    const newBall = () => { ball = { x: aimX, z: 1.5, vx: 0, vz: 0, hook: 0, gut: false, live: false }; };
    newBall();
    // projeção em perspectiva da pista
    const cam = { f: 20, y0: H * .9, hz: H * .14 };
    const P = (x, z) => { const s = cam.f / (cam.f + z * .5); return [W / 2 + x * W * .25 * s / (LW / 3.5) * 1.05, cam.hz + (cam.y0 - cam.hz) * s, s]; };
    const lane = (() => { const d = DPR(), [c, g] = mkc(W * d, H * d); g.scale(d, d);
      let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#120c24'); gr.addColorStop(1, '#2a1f4a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      const quad = (x0, x1, z0, z1, fill) => { const a = P(x0, z0), b = P(x1, z0), c2 = P(x1, z1), d2 = P(x0, z1); g.fillStyle = fill; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c2[0], c2[1]); g.lineTo(d2[0], d2[1]); g.closePath(); g.fill(); };
      quad(-LW / 2 - .9, LW / 2 + .9, -3, LEN + 4, '#1b1430');
      quad(-LW / 2 - .5, -LW / 2, -3, LEN + 2, bump ? '#ff5d73' : '#3a3550'); quad(LW / 2, LW / 2 + .5, -3, LEN + 2, bump ? '#ff5d73' : '#3a3550');
      for (let k = 0; k < 39; k++) { const x0 = -LW / 2 + k * LW / 39; quad(x0, x0 + LW / 39, -3, LEN + 2, k % 2 ? '#e3b47a' : '#d9a86c'); }
      gr = g.createLinearGradient(0, P(0, LEN)[1], 0, P(0, 0)[1]); gr.addColorStop(0, 'rgba(255,255,255,.0)'); gr.addColorStop(.6, 'rgba(255,255,255,.18)'); gr.addColorStop(1, 'rgba(255,255,255,.05)'); quad(-LW / 2, LW / 2, -3, LEN + 2, gr);
      quad(-LW / 2, LW / 2, 0, .12, '#c4261b');
      for (let k = -3; k <= 3; k++) { const [x, y, s] = P(k * .45, 11 - Math.abs(k) * .6); g.fillStyle = '#5a2a0a'; g.beginPath(); g.moveTo(x, y - 12 * s); g.lineTo(x - 6 * s, y + 6 * s); g.lineTo(x + 6 * s, y + 6 * s); g.fill(); }
      for (let k = -2; k <= 2; k++) { const [x, y, s] = P(k * .6, 4); g.fillStyle = '#5a2a0a'; g.beginPath(); g.arc(x, y, 3 * s, 0, TAU); g.fill(); }
      quad(-LW / 2 - .9, LW / 2 + .9, LEN + 2, LEN + 4, '#05030c');
      const [, yb] = P(0, LEN + 4); gr = g.createLinearGradient(0, 0, 0, yb); gr.addColorStop(0, '#2a1f4a'); gr.addColorStop(1, '#3d2d6a'); g.fillStyle = gr; g.fillRect(0, 0, W, yb);
      g.fillStyle = '#ffd23f'; g.font = `900 ${W * .07}px Cinzel,serif`; g.textAlign = 'center'; for (let i = 0; i < 7; i++) { g.fillStyle = `hsla(${260 + i * 25},80%,60%,.18)`; g.beginPath(); g.arc(W * (i + .5) / 7, yb * .42, 18, 0, TAU); g.fill(); } g.fillStyle = '#ffd23f'; g.fillText('🐉 ARCADE BOLICHE', W / 2, yb * .6); g.fillStyle = '#05030c'; g.fillRect(0, yb - 6, W, 6); return c; })();
    const pinSpr = (() => { const [c, g] = mkc(60, 160); g.translate(30, 0); const pth = () => { g.beginPath(); g.moveTo(0, 4); g.bezierCurveTo(13, 4, 13, 30, 8, 44); g.bezierCurveTo(5, 54, 22, 80, 22, 112); g.bezierCurveTo(22, 140, 12, 154, 0, 156); g.bezierCurveTo(-12, 154, -22, 140, -22, 112); g.bezierCurveTo(-22, 80, -5, 54, -8, 44); g.bezierCurveTo(-13, 30, -13, 4, 0, 4); };
      let gr = g.createLinearGradient(-22, 0, 22, 0); gr.addColorStop(0, '#cfc8bd'); gr.addColorStop(.35, '#ffffff'); gr.addColorStop(1, '#bdb5a8'); pth(); g.fillStyle = gr; g.fill(); g.save(); pth(); g.clip(); g.fillStyle = '#d0202a'; g.fillRect(-30, 40, 60, 6); g.fillRect(-30, 50, 60, 6); g.restore(); return c; })();
    const ballSpr = (() => { const [c, g] = mkc(100, 100); const gr = g.createRadialGradient(36, 32, 4, 50, 50, 48); gr.addColorStop(0, '#b38cff'); gr.addColorStop(.5, '#5a2ad6'); gr.addColorStop(1, '#1a0a4a'); g.fillStyle = gr; g.beginPath(); g.arc(50, 50, 48, 0, TAU); g.fill(); g.fillStyle = '#0d0620'; [[42, 34], [56, 32], [50, 48]].forEach(([x, y], i) => { g.beginPath(); g.arc(x, y, i === 2 ? 6 : 4.5, 0, TAU); g.fill(); }); return c; })();
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, performance.now()]; };
    A.on(cv, 'pointerdown', e => { if (phase !== 'aim') return; swipe = [pos(e)]; });
    A.on(cv, 'pointermove', e => { if (!swipe) return; const p = pos(e); swipe.push(p); if (swipe.length < 4 && Math.abs(p[1] - swipe[0][1]) < 10) { aimX = Math.max(-LW / 2 + BR, Math.min(LW / 2 - BR, aimX + (p[0] - swipe[swipe.length - 2][0]) / (W * .25))); ball.x = aimX; } });
    A.on(window, 'pointerup', () => { if (!swipe || phase !== 'aim') return; const s = swipe; swipe = null; const a = s[0], b = s[s.length - 1]; const dy = a[1] - b[1], dt2 = Math.max(60, b[2] - a[2]); if (dy < 40) return;
      const mid = s[Math.floor(s.length / 2)], d1 = (mid[0] - a[0]) / Math.max(1, a[1] - mid[1]), d2 = (b[0] - mid[0]) / Math.max(1, mid[1] - b[1]);
      const sp = Math.min(34, Math.max(12, dy / dt2 * 26)), dir = (b[0] - a[0]) / dy;
      ball.vz = sp; ball.vx = dir * sp * .55 * [.6, 1, 1.15][D]; ball.hook = (d2 - d1) * [1.5, 3, 4][D]; ball.live = true; phase = 'roll'; t = 0; A.sfx.tone(110, .5, 'sawtooth', .04, -40); });
    const collide = (a, b, ra, rb, ma, mb) => { const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), md = ra + rb; if (d >= md || d === 0) return false; const nx = dx / d, nz = dz / d, ov = md - d; a.x -= nx * ov * mb / (ma + mb); a.z -= nz * ov * mb / (ma + mb); b.x += nx * ov * ma / (ma + mb); b.z += nz * ov * ma / (ma + mb); const rv = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz; if (rv > 0) return true; const j = -1.7 * rv / (1 / ma + 1 / mb); a.vx -= j * nx / ma; a.vz -= j * nz / ma; b.vx += j * nx / mb; b.vz += j * nz / mb; return true; };
    const knock = p => { if (!p.down) { p.down = true; p.ang = (Math.random() < .5 ? -1 : 1) * (1.2 + Math.random() * .4); A.sfx.tone(700 + Math.random() * 500, .05, 'square', .05); } };
    const score = () => { // pontuação oficial do boliche
      const rolls = frames.flat(); let s = 0, i = 0, out = []; for (let f = 0; f < 10; f++) { if (rolls[i] === undefined) break; if (rolls[i] === 10) { if (rolls[i + 2] === undefined) break; s += 10 + rolls[i + 1] + rolls[i + 2]; i++; } else if (rolls[i] + (rolls[i + 1] ?? 0) === 10 && rolls[i + 1] !== undefined) { if (rolls[i + 2] === undefined) break; s += 10 + rolls[i + 2]; i += 2; } else { if (rolls[i + 1] === undefined) break; s += rolls[i] + rolls[i + 1]; i += 2; } out.push(s); } return out; };
    const endRoll = () => {
      const down = pins.filter(p => (p.down || p.gone) && !p.counted).length; pins.forEach(p => { if (p.down || p.gone) p.counted = true; });
      frames[frame] = frames[frame] || []; frames[frame].push(down); standing -= down;
      const f = frames[frame]; let next = false, reset = false;
      if (frame < 9) { if (roll === 0 && down === 10) { msg = 'STRIKE! ⚡'; A.sfx.win(); A.buzz([40, 30, 80]); next = true; } else if (roll === 1) { if (f[0] + f[1] === 10) { msg = 'SPARE! ✨'; A.sfx.good(); } else msg = down ? `${down} pino${down > 1 ? 's' : ''}` : 'Na canaleta…'; next = true; } else msg = down ? `${down} pino${down > 1 ? 's' : ''}` : 'Zero…'; }
      else { const tot = f.reduce((a, b) => a + b, 0); if (down === 10 && standing === 0 && (roll === 0 || f[roll - 1] === 10 || (roll === 1 && f[0] + f[1] === 10) || roll === 2)) msg = roll === 1 && f[0] !== 10 ? 'SPARE! ✨' : 'STRIKE! ⚡'; else msg = `${down} pino${down !== 1 ? 's' : ''}`;
        if (standing === 0) reset = true; if (roll === 1 && f[0] + f[1] < 10) next = true; if (roll === 2) next = true; }
      msgT = 1.4;
      A.after(() => {
        if (next) { frame++; roll = 0; resetPins(); standing = 10; if (frame >= 10) { const sc = score(), tot = sc[sc.length - 1] || 0; A.sfx.win(); return A.over({ title: tot >= 200 ? 'Que jogo! 🏆' : 'Fim da partida 🎳', big: tot, sub: 'pontos em 10 frames', value: tot }); } }
        else { roll++; if (reset) { resetPins(); standing = 10; } else pins.forEach(p => { if (p.down || p.gone) p.gone = true; }); }
        newBall(); phase = 'aim'; }, 1300);
    };
    A.loop(dt => {
      if (phase === 'roll') { t += dt; const n = 6; for (let k = 0; k < n; k++) { const h = dt / n;
          if (ball.live) { if (!ball.gut) ball.vx += ball.hook * h * (ball.z > 20 ? 1 : .2); ball.x += ball.vx * h; ball.z += ball.vz * h;
            if (Math.abs(ball.x) > LW / 2 - BR * .4) { if (bump) { ball.x = Math.sign(ball.x) * (LW / 2 - BR * .4); ball.vx = -ball.vx * .6; ball.hook *= -.3; A.sfx.tone(200, .05); } else if (!ball.gut) { ball.gut = true; ball.x = Math.sign(ball.x) * (LW / 2 + .25); ball.vx = 0; ball.hook = 0; msg = 'Canaleta! 😬'; msgT = 1; } }
            if (!ball.gut) for (const p of pins) if (!p.gone && collide(ball, p, BR, PR, 7, 1.6)) knock(p);
            if (ball.z > LEN + 2) ball.live = false; }
          for (const p of pins) { if (p.gone) continue; p.x += p.vx * h; p.z += p.vz * h; p.vx *= Math.pow(.25, h); p.vz *= Math.pow(.25, h); if (Math.hypot(p.vx, p.vz) > .8) knock(p); if (Math.abs(p.x) > LW / 2 + .3 || p.z > LEN + 2) { p.gone = true; p.down = true; } }
          for (let i = 0; i < pins.length; i++) for (let j = i + 1; j < pins.length; j++) { const a = pins[i], b = pins[j]; if (a.gone || b.gone) continue; if (collide(a, b, a.down ? PR * 1.5 : PR, b.down ? PR * 1.5 : PR, 1.6, 1.6)) { const sa = Math.hypot(a.vx, a.vz), sb = Math.hypot(b.vx, b.vz); if (sa > .5 || a.down) knock(b); if (sb > .5 || b.down) knock(a); } } }
        const moving = pins.some(p => !p.gone && Math.hypot(p.vx, p.vz) > .15);
        if ((!ball.live && !moving) || t > 6) { phase = 'wait'; ball.live = false; A.after(endRoll, 400); }
      }
      cx.drawImage(lane, 0, 0, W, H);
      // objetos ordenados de longe para perto
      const objs = []; pins.forEach(p => { if (!p.gone) objs.push({ z: p.z, f: () => { const [x, y, s] = P(p.x, p.z), hgt = 92 * s * (W / 400); cx.save(); cx.translate(x, y); cx.fillStyle = 'rgba(0,0,0,.25)'; cx.beginPath(); cx.ellipse(0, 0, hgt * .22, hgt * .07, 0, 0, TAU); cx.fill(); if (p.down) cx.rotate(p.ang); cx.drawImage(pinSpr, -hgt * .19, -hgt, hgt * .38, hgt); cx.restore(); } }); });
      if (phase !== 'wait' || ball.live) objs.push({ z: ball.z, f: () => { const [x, y, s] = P(ball.x, ball.z), r = BR * W * .25 * s * 1.05; cx.fillStyle = 'rgba(0,0,0,.3)'; cx.beginPath(); cx.ellipse(x, y, r, r * .3, 0, 0, TAU); cx.fill(); cx.save(); cx.translate(x, y - r); cx.rotate(ball.z * 1.5); cx.drawImage(ballSpr, -r, -r, r * 2, r * 2); cx.restore(); } });
      objs.sort((a, b) => b.z - a.z).forEach(o => o.f());
      if (phase === 'aim' && D < 2) { const [x0, y0] = P(ball.x, ball.z), [x1, y1] = P(ball.x, 30); cx.strokeStyle = 'rgba(255,210,63,.45)'; cx.setLineDash([8, 8]); cx.lineWidth = 3; cx.beginPath(); cx.moveTo(x0, y0); cx.lineTo(x1, y1); cx.stroke(); cx.setLineDash([]); }
      if (swipe && swipe.length > 1) { cx.strokeStyle = 'rgba(255,255,255,.6)'; cx.lineWidth = 4; cx.lineCap = 'round'; cx.beginPath(); swipe.forEach(([x, y], i) => i ? cx.lineTo(x, y) : cx.moveTo(x, y)); cx.stroke(); }
      // placar
      const sc = score(), cw2 = (W - 16) / 10; cx.fillStyle = 'rgba(0,0,0,.55)'; rr(cx, 6, 6, W - 12, 46, 10); cx.fill();
      for (let f = 0; f < 10; f++) { const x = 8 + f * cw2, fr = frames[f] || []; cx.strokeStyle = f === frame ? '#ffd23f' : 'rgba(255,255,255,.2)'; cx.lineWidth = f === frame ? 2 : 1; cx.strokeRect(x + 1, 9, cw2 - 2, 40);
        const sym = fr.map((v, i) => f < 9 ? (i === 0 && v === 10 ? 'X' : i === 1 && fr[0] + v === 10 ? '/' : v === 0 ? '-' : v) : (v === 10 && (i === 0 || fr[i - 1] === 10 || (i === 2 && fr[0] + fr[1] === 10)) ? 'X' : i > 0 && fr[i - 1] !== 10 && fr[i - 1] + v === 10 && !(i === 2 && fr[0] + fr[1] === 10 && fr[0] !== 10) ? '/' : v === 0 ? '-' : v));
        cx.fillStyle = '#fff'; cx.font = '700 10px Inter'; cx.textAlign = 'right'; cx.fillText(sym.join(' '), x + cw2 - 4, 21); cx.textAlign = 'center'; cx.font = '800 13px Inter'; cx.fillStyle = '#ffd23f'; if (sc[f] !== undefined) cx.fillText(sc[f], x + cw2 / 2, 43); }
      if (msgT > 0) { msgT -= dt; cx.globalAlpha = Math.min(1, msgT * 2); cx.fillStyle = '#ffd23f'; cx.font = '900 32px Inter'; cx.textAlign = 'center'; cx.fillText(msg, W / 2, H * .42); cx.globalAlpha = 1; }
      if (phase === 'aim' && !frames.length) { cx.fillStyle = 'rgba(0,0,0,.55)'; rr(cx, W / 2 - 160, H * .55 - 34, 320, 66, 14); cx.fill(); cx.fillStyle = '#fff'; cx.font = '800 14px Inter'; cx.textAlign = 'center'; cx.fillText('Arraste de lado para posicionar a bola', W / 2, H * .55 - 8); cx.fillText('e deslize para cima para jogar 🎳', W / 2, H * .55 + 14); }
      A.score(`Frame ${Math.min(10, frame + 1)} · ${sc[sc.length - 1] || 0}`);
    });
  } });

/* ============================ MINIGOLFE ============================ */
const HOLES = [
  { par: 2, tee: [.5, 1.35], cup: [.5, .22], blocks: [], bump: [], sand: [], water: [] },
  { par: 2, tee: [.5, 1.35], cup: [.5, .2], blocks: [[.22, .72, .56, .09]], bump: [], sand: [], water: [] },
  { par: 3, tee: [.2, 1.35], cup: [.8, .22], blocks: [[.42, .5, .58, 1.0]], bump: [], sand: [], water: [] },
  { par: 2, tee: [.5, 1.38], cup: [.5, .2], blocks: [], bump: [[.33, .62, .07], [.67, .62, .07], [.5, .86, .07], [.5, .42, .05]], sand: [], water: [] },
  { par: 3, tee: [.5, 1.36], cup: [.5, .2], blocks: [], bump: [], sand: [], water: [[.2, .62, .8, .2]] },
  { par: 3, tee: [.82, 1.36], cup: [.5, .22], blocks: [[0, .9, .6, .07]], bump: [], sand: [[.28, .34, .44, .14]], water: [] },
  { par: 4, tee: [.15, 1.36], cup: [.15, .18], blocks: [[0, .42, .7, .07], [.3, .9, .7, .07]], bump: [], sand: [], water: [] },
  { par: 3, tee: [.5, 1.36], cup: [.5, .2], blocks: [], bump: [], sand: [], water: [], mover: [.5, .7, .34, .06] },
  { par: 4, tee: [.12, 1.38], cup: [.85, .18], blocks: [[.35, .55, .08, .55]], bump: [[.62, .5, .06], [.8, .72, .06]], sand: [[.6, .1, .4, .07]], water: [[0, .32, .28, .14]] }
];
R({ id: 'minigolfe', name: 'Minigolfe', emoji: '⛳', color: '#2e9e4a', cat: 'Ação', desc: '9 buracos com obstáculos', fmt: v => v + ' tacadas',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root);
    const D = A.d, MAXS = [10, 8, 6][D];
    const U = Math.min(W - 24, (H - 90) / 1.5), ox = (W - U) / 2, oy = 70, Hh = U * 1.5;
    const X = v => ox + v * U, Y = v => oy + v * U;
    let hole = 0, strokes = 0, total = 0, card = [], ball, last, drag = null, moving = false, bg, sunk = 0, msg = '', msgT = 0, t = 0, mov;
    const br = U * .022, cupR = U * .036;
    const load = () => { const h = HOLES[hole]; ball = { x: X(h.tee[0]), y: Y(h.tee[1]), vx: 0, vy: 0, s: 1 }; last = { x: ball.x, y: ball.y }; strokes = 0; moving = false; sunk = 0; mov = h.mover ? { ...{ x: X(h.mover[0] - h.mover[2] / 2), y: Y(h.mover[1]), w: U * h.mover[2], hh: U * h.mover[3] } } : null; bg = paint(h); msg = `Buraco ${hole + 1} · Par ${h.par}`; msgT = 1.6; };
    const rect = ([x, y, w, h]) => [X(x), Y(y), w * U, h * U];
    const paint = h => { const d = DPR(), [c, g] = mkc(W * d, H * d); g.scale(d, d);
      g.fillStyle = '#0f2a17'; g.fillRect(0, 0, W, H);
      g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 18; g.fillStyle = '#6b3f1f'; rr(g, ox - 12, oy - 12, U + 24, Hh + 24, 16); g.fill(); g.shadowBlur = 0;
      const wg = g.createLinearGradient(ox - 12, 0, ox + U + 12, 0); wg.addColorStop(0, '#8a5a2e'); wg.addColorStop(.5, '#b07a42'); wg.addColorStop(1, '#8a5a2e'); g.fillStyle = wg; rr(g, ox - 10, oy - 10, U + 20, Hh + 20, 14); g.fill();
      for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#3fae55' : '#38a24d'; g.fillRect(ox, oy + Hh * i / 12, U, Hh / 12 + 1); }
      let sd = 5; const Rn = () => (sd = sd * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 1800; i++) { g.fillStyle = Rn() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,40,0,.08)'; g.fillRect(ox + Rn() * U, oy + Rn() * Hh, 1.3, 2.4); }
      h.water.forEach(w => { const [x, y, ww, hh] = rect(w); const gr = g.createLinearGradient(0, y, 0, y + hh); gr.addColorStop(0, '#4cc9f0'); gr.addColorStop(1, '#1f6fe5'); g.fillStyle = gr; rr(g, x, y, ww, hh, 10); g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; for (let k = 0; k < 6; k++) { g.beginPath(); const yy = y + hh * (k + .5) / 6; g.moveTo(x + 8, yy); for (let xx = x + 8; xx < x + ww - 8; xx += 12) g.quadraticCurveTo(xx + 3, yy - 3, xx + 6, yy); g.stroke(); } });
      h.sand.forEach(s => { const [x, y, ww, hh] = rect(s); g.fillStyle = '#e9d29a'; rr(g, x, y, ww, hh, hh / 2); g.fill(); g.fillStyle = 'rgba(160,120,60,.25)'; for (let k = 0; k < 60; k++) g.fillRect(x + Rn() * ww, y + Rn() * hh, 1.5, 1.5); });
      h.blocks.forEach(b => { const [x, y, ww, hh] = rect(b); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 8; g.shadowOffsetY = 4; const bg2 = g.createLinearGradient(0, y, 0, y + hh); bg2.addColorStop(0, '#c8935a'); bg2.addColorStop(1, '#7a4a22'); g.fillStyle = bg2; rr(g, x, y, ww, hh, 5); g.fill(); g.shadowBlur = 0; g.shadowOffsetY = 0; });
      h.bump.forEach(([bx, by, r]) => { const x = X(bx), y = Y(by), rr2 = r * U; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 8; g.shadowOffsetY = 4; const gr = g.createRadialGradient(x - rr2 * .3, y - rr2 * .3, 2, x, y, rr2); gr.addColorStop(0, '#ffd0d6'); gr.addColorStop(.5, '#ff5d73'); gr.addColorStop(1, '#8a1020'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr2, 0, TAU); g.fill(); g.shadowBlur = 0; g.shadowOffsetY = 0; g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(x, y, rr2 * .35, 0, TAU); g.fill(); });
      const [cxp, cyp] = [X(h.cup[0]), Y(h.cup[1])]; g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(cxp, cyp, cupR * 2.2, 0, TAU); g.fill(); g.fillStyle = '#0a0a0a'; g.beginPath(); g.arc(cxp, cyp, cupR, 0, TAU); g.fill(); g.fillStyle = '#333'; g.beginPath(); g.arc(cxp, cyp + cupR * .25, cupR * .8, Math.PI, TAU); g.fill();
      const [tx2, ty2] = [X(h.tee[0]), Y(h.tee[1])]; g.fillStyle = 'rgba(255,255,255,.25)'; rr(g, tx2 - 14, ty2 - 8, 28, 16, 5); g.fill();
      return c; };
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    A.on(cv, 'pointerdown', e => { if (moving || sunk) return; const [x, y] = pos(e); drag = { x0: x, y0: y, x, y }; cv.setPointerCapture(e.pointerId); });
    A.on(cv, 'pointermove', e => { if (!drag) return; const [x, y] = pos(e); drag.x = x; drag.y = y; });
    A.on(window, 'pointerup', () => { if (!drag) return; const d = drag; drag = null; const dx = d.x0 - d.x, dy = d.y0 - d.y, l = Math.hypot(dx, dy); if (l < 8) return; const p = Math.min(1, l / (U * .45)), sp = p * U * 2.4; ball.vx = dx / l * sp; ball.vy = dy / l * sp; last = { x: ball.x, y: ball.y }; strokes++; moving = true; A.sfx.tone(300 + p * 300, .06, 'square', .06); A.buzz(10); });
    const inRect = (x, y, [rx, ry, rw, rh]) => x > rx && x < rx + rw && y > ry && y < ry + rh;
    const collRect = (rx, ry, rw, rh, vx0 = 0) => { const nx = Math.max(rx, Math.min(ball.x, rx + rw)), ny = Math.max(ry, Math.min(ball.y, ry + rh)), dx = ball.x - nx, dy = ball.y - ny, d = Math.hypot(dx, dy); if (d < br && d > 0) { const ux = dx / d, uy = dy / d; ball.x = nx + ux * br; ball.y = ny + uy * br; const vn = (ball.vx - vx0) * ux + ball.vy * uy; if (vn < 0) { ball.vx -= 1.75 * vn * ux; ball.vy -= 1.75 * vn * uy; A.sfx.tone(250, .03, 'square', .04); } } };
    const finishHole = () => { total += strokes; card.push(strokes); const h = HOLES[hole], d = strokes - h.par; msg = strokes === 1 ? 'HOLE IN ONE! 🏆' : d <= -2 ? 'Eagle! 🦅' : d === -1 ? 'Birdie! 🐦' : d === 0 ? 'Par ✔' : d === 1 ? 'Bogey' : `+${d}`; msgT = 1.8; A.sfx.win(); A.buzz([30, 30, 60]);
      A.after(() => { hole++; if (hole >= HOLES.length) { const par = HOLES.reduce((a, h2) => a + h2.par, 0), dd = total - par; return A.over({ title: 'Fim do campo! ⛳', big: total, sub: `tacadas (par ${par}: ${dd > 0 ? '+' + dd : dd === 0 ? 'no par' : dd})`, value: total, lower: true }); } load(); }, 1900); };
    load();
    A.loop(dt => {
      t += dt; const h = HOLES[hole];
      if (mov) { const base = X(h.mover[0] - h.mover[2] / 2), amp = U * (.5 - h.mover[2] / 2) * .95; mov.px = mov.x; mov.x = base + Math.sin(t * [1, 1.4, 1.9][D]) * amp; mov.vx = (mov.x - mov.px) / Math.max(dt, .001); }
      if (moving && !sunk) { const n = 5; for (let k = 0; k < n; k++) { const hdt = dt / n; ball.x += ball.vx * hdt; ball.y += ball.vy * hdt;
          const inSand = h.sand.some(s => inRect(ball.x, ball.y, rect(s))); const fr = inSand ? .08 : .42; ball.vx *= Math.pow(fr, hdt); ball.vy *= Math.pow(fr, hdt);
          if (ball.x < ox + br) { ball.x = ox + br; ball.vx = Math.abs(ball.vx) * .8; } if (ball.x > ox + U - br) { ball.x = ox + U - br; ball.vx = -Math.abs(ball.vx) * .8; } if (ball.y < oy + br) { ball.y = oy + br; ball.vy = Math.abs(ball.vy) * .8; } if (ball.y > oy + Hh - br) { ball.y = oy + Hh - br; ball.vy = -Math.abs(ball.vy) * .8; }
          h.blocks.forEach(b => collRect(...rect(b))); if (mov) collRect(mov.x, mov.y, mov.w, mov.hh, mov.vx);
          h.bump.forEach(([bx, by, r]) => { const x = X(bx), y = Y(by), rr2 = r * U, dx = ball.x - x, dy = ball.y - y, d = Math.hypot(dx, dy); if (d < rr2 + br) { const ux = dx / d, uy = dy / d; ball.x = x + ux * (rr2 + br); ball.y = y + uy * (rr2 + br); const vn = ball.vx * ux + ball.vy * uy; if (vn < 0) { ball.vx -= 2.2 * vn * ux; ball.vy -= 2.2 * vn * uy; A.sfx.tone(600, .05, 'square', .05); } } });
          const cxp = X(h.cup[0]), cyp = Y(h.cup[1]), dc = Math.hypot(ball.x - cxp, ball.y - cyp), sp = Math.hypot(ball.vx, ball.vy);
          if (dc < cupR) { if (sp < U * 1.3) { sunk = 1; moving = false; ball.x = cxp; ball.y = cyp; finishHole(); break; } else { ball.vx *= .7; ball.vy *= .7; } } else if (dc < cupR * 2.2 && sp < U * .5) { ball.vx += (cxp - ball.x) * hdt * 6; ball.vy += (cyp - ball.y) * hdt * 6; }
          if (h.water.some(w => inRect(ball.x, ball.y, rect(w)))) { strokes++; msg = 'Na água! +1 💦'; msgT = 1.3; A.sfx.bad(); ball.x = last.x; ball.y = last.y; ball.vx = ball.vy = 0; moving = false; break; } }
        if (moving && Math.hypot(ball.vx, ball.vy) < U * .02) { ball.vx = ball.vy = 0; moving = false; if (strokes >= MAXS) { msg = 'Limite de tacadas'; msgT = 1.3; strokes = MAXS + 1; sunk = 1; finishHole(); } } }
      cx.drawImage(bg, 0, 0, W, H);
      if (mov) { cx.shadowColor = 'rgba(0,0,0,.45)'; cx.shadowBlur = 8; cx.shadowOffsetY = 4; const g2 = cx.createLinearGradient(0, mov.y, 0, mov.y + mov.hh); g2.addColorStop(0, '#a28cff'); g2.addColorStop(1, '#5a3ac0'); cx.fillStyle = g2; rr(cx, mov.x, mov.y, mov.w, mov.hh, 6); cx.fill(); cx.shadowBlur = 0; cx.shadowOffsetY = 0; }
      const cxp = X(h.cup[0]), cyp = Y(h.cup[1]); cx.fillStyle = '#ddd'; cx.fillRect(cxp - 1.5, cyp - U * .16, 3, U * .16); cx.fillStyle = '#e8384f'; cx.beginPath(); const wv = Math.sin(t * 5) * 3; cx.moveTo(cxp + 1.5, cyp - U * .16); cx.quadraticCurveTo(cxp + U * .05, cyp - U * .145 + wv, cxp + U * .09, cyp - U * .13); cx.lineTo(cxp + 1.5, cyp - U * .1); cx.fill();
      if (drag && !moving) { const dx = drag.x0 - drag.x, dy = drag.y0 - drag.y, l = Math.hypot(dx, dy), p = Math.min(1, l / (U * .45)); if (l > 8) { const ux = dx / l, uy = dy / l, len = (D === 0 ? 1.8 : D === 1 ? 1 : .5) * p * U * .5; cx.strokeStyle = `hsl(${120 - p * 120},90%,55%)`; cx.lineWidth = 4; cx.setLineDash([2, 8]); cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(ball.x, ball.y); cx.lineTo(ball.x + ux * len, ball.y + uy * len); cx.stroke(); cx.setLineDash([]);
        cx.fillStyle = 'rgba(0,0,0,.5)'; rr(cx, W / 2 - 60, H - 26, 120, 14, 7); cx.fill(); cx.fillStyle = `hsl(${120 - p * 120},90%,55%)`; rr(cx, W / 2 - 58, H - 24, 116 * p, 10, 5); cx.fill(); } }
      if (!sunk) { cx.fillStyle = 'rgba(0,0,0,.3)'; cx.beginPath(); cx.ellipse(ball.x + 2, ball.y + 3, br, br * .8, 0, 0, TAU); cx.fill(); const g3 = cx.createRadialGradient(ball.x - br * .35, ball.y - br * .35, 1, ball.x, ball.y, br); g3.addColorStop(0, '#fff'); g3.addColorStop(1, '#c9c9c9'); cx.fillStyle = g3; cx.beginPath(); cx.arc(ball.x, ball.y, br, 0, TAU); cx.fill(); }
      cx.fillStyle = 'rgba(0,0,0,.5)'; rr(cx, 8, 8, W - 16, 44, 12); cx.fill(); cx.fillStyle = '#fff'; cx.font = '800 15px Inter'; cx.textAlign = 'left'; cx.fillText(`⛳ Buraco ${hole + 1}/9 · Par ${h.par}`, 20, 36); cx.textAlign = 'right'; cx.fillText(`Tacadas ${strokes} · Total ${total}`, W - 20, 36);
      if (msgT > 0) { msgT -= dt; cx.globalAlpha = Math.min(1, msgT * 2); cx.fillStyle = 'rgba(0,0,0,.5)'; rr(cx, W / 2 - 130, H * .45 - 30, 260, 50, 14); cx.fill(); cx.fillStyle = '#ffd23f'; cx.font = '900 24px Inter'; cx.textAlign = 'center'; cx.fillText(msg, W / 2, H * .45 + 4); cx.globalAlpha = 1; }
      if (hole === 0 && strokes === 0 && !drag && msgT <= 0) { cx.fillStyle = 'rgba(0,0,0,.55)'; rr(cx, W / 2 - 150, H * .55, 300, 44, 12); cx.fill(); cx.fillStyle = '#fff'; cx.font = '800 14px Inter'; cx.textAlign = 'center'; cx.fillText('Puxe para trás e solte para tacar', W / 2, H * .55 + 27); }
      A.score(`${total + strokes} tacadas`);
    });
  } });
})();
