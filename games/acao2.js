/* Ação 1: Sinuca, Futebol de Botão, Dardos, Tiro com Arco, Festa para 4 */
'use strict';
(() => {
const R = Arcade.register;
const winFmt = v => v + (v === 1 ? ' vitória' : ' vitórias');
const css = document.createElement('style');
css.textContent = `
.hud2{position:absolute;left:0;right:0;top:6px;display:flex;justify-content:center;gap:8px;z-index:5;pointer-events:none;flex-wrap:wrap;padding:0 8px}
.hud2 span{background:rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.15);color:#fff;font:800 13px Inter;padding:5px 11px;border-radius:999px}
.hud2 span.on{border-color:#ffd23f;box-shadow:0 0 10px rgba(255,210,63,.5)}
.party{position:absolute;inset:0;display:grid;gap:4px;padding:4px;background:#0d0a1a;touch-action:none;user-select:none}
.pz{position:relative;border-radius:18px;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;text-align:center;touch-action:none}
.pz.rot{transform:rotate(180deg)}
.pz h5{margin:0;font:800 20px Cinzel,serif}
.pz .big{font:900 46px Inter;line-height:1}
.pz .sm{font:700 14px Inter;opacity:.9;margin-top:6px}
.pz .bar{position:absolute;left:0;bottom:0;height:10px;background:rgba(255,255,255,.85);transition:width .08s}
.pz .tg{position:absolute;width:58px;height:58px;border-radius:50%;background:radial-gradient(circle,#fff 0 18%,#e8384f 19% 38%,#fff 39% 58%,#e8384f 59%);box-shadow:0 4px 10px rgba(0,0,0,.4);transform:translate(-50%,-50%);animation:dpop .15s}
.pz .pts{position:absolute;top:8px;right:12px;font:800 16px Inter}
.pmenu{position:absolute;inset:0;display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;padding:20px;text-align:center}
.pmenu button{width:min(300px,80vw);height:52px;border-radius:16px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.15);color:#fff;font:800 16px Inter}
.pmenu p{color:#cfc6ea;max-width:330px;margin:0}
`;
document.head.appendChild(css);

/* ---------- física de discos ---------- */
function world(bodies, o) {
  // o: x0,y0,x1,y1, decel, eB (bola-bola), eW (parede), wall(b) -> true se a parede não vale ali, onHit(a,b), onWall(b)
  return {
    moving() { return bodies.some(b => !b.out && (b.vx * b.vx + b.vy * b.vy) > 1); },
    step(dt) {
      let vmax = 0; for (const b of bodies) if (!b.out) vmax = Math.max(vmax, Math.hypot(b.vx, b.vy));
      const n = Math.min(16, Math.max(1, Math.ceil(vmax * dt / (o.rmin * .45)))), h = dt / n;
      for (let s = 0; s < n; s++) {
        for (const b of bodies) { if (b.out) continue; b.x += b.vx * h; b.y += b.vy * h; const sp = Math.hypot(b.vx, b.vy); if (sp > 0) { const ns = Math.max(0, sp - (b.decel || o.decel) * h); b.vx *= ns / sp; b.vy *= ns / sp; } }
        for (let i = 0; i < bodies.length; i++) { const a = bodies[i]; if (a.out) continue;
          for (let j = i + 1; j < bodies.length; j++) { const c = bodies[j]; if (c.out) continue; const dx = c.x - a.x, dy = c.y - a.y, rr = a.r + c.r, d2 = dx * dx + dy * dy; if (d2 >= rr * rr || d2 === 0) continue;
            const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, ov = rr - d, ma = a.m || 1, mc = c.m || 1, tm = ma + mc;
            a.x -= nx * ov * mc / tm; a.y -= ny * ov * mc / tm; c.x += nx * ov * ma / tm; c.y += ny * ov * ma / tm;
            const rv = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny; if (rv > 0) continue; const jn = -(1 + o.eB) * rv / (1 / ma + 1 / mc);
            a.vx -= jn * nx / ma; a.vy -= jn * ny / ma; c.vx += jn * nx / mc; c.vy += jn * ny / mc; o.onHit && o.onHit(a, c, -rv); } }
        for (const b of bodies) { if (b.out || (o.wall && o.wall(b))) continue; let hit = 0;
          if (b.x - b.r < o.x0) { b.x = o.x0 + b.r; b.vx = Math.abs(b.vx) * o.eW; hit = Math.abs(b.vx); } if (b.x + b.r > o.x1) { b.x = o.x1 - b.r; b.vx = -Math.abs(b.vx) * o.eW; hit = Math.abs(b.vx); }
          if (b.y - b.r < o.y0) { b.y = o.y0 + b.r; b.vy = Math.abs(b.vy) * o.eW; hit = Math.abs(b.vy); } if (b.y + b.r > o.y1) { b.y = o.y1 - b.r; b.vy = -Math.abs(b.vy) * o.eW; hit = Math.abs(b.vy); }
          if (hit && o.onWall) o.onWall(b, hit); }
      }
    }
  };
}
const segDist = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy; let t = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - ax - t * dx, py - ay - t * dy); };

/* ============================ SINUCA ============================ */
const BCOL = ['#fff', '#f5c400', '#1f5fd6', '#d3263b', '#6a2fb0', '#ff7a1a', '#1f8a54', '#7a1a24', '#111'];
R({ id: 'sinuca', two: true, name: 'Sinuca', emoji: '🎱', color: '#1f7a4a', cat: 'Ação', desc: 'Bola 8 contra o dragão ou a 2', fmt: winFmt,
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root);
    const hud = A.el('div', 'hud2'); root.appendChild(hud);
    const tw = Math.min(W - 96, (H - 110) / 1.9), th = tw * 1.9, tx = Math.max(30, (W - 60 - tw) / 2), ty = 52 + (H - 110 - th) / 2, r = tw * .03, rail = 14; let tblImg = null;
    const pr = r * 1.9, PK = [[tx, ty], [tx + tw, ty], [tx, ty + th / 2], [tx + tw, ty + th / 2], [tx, ty + th], [tx + tw, ty + th]];
    const balls = []; const cue = { n: 0, x: tx + tw / 2, y: ty + th * .76, vx: 0, vy: 0, r }; balls.push(cue);
    const order = [1, 9, 2, 10, 8, 3, 11, 4, 12, 5, 13, 6, 14, 7, 15]; A.shuffle(order); const i8 = order.indexOf(8); [order[4], order[i8]] = [order[i8], order[4]];
    let k = 0; for (let row = 0; row < 5; row++) for (let c = 0; c <= row; c++) balls.push({ n: order[k++], x: tx + tw / 2 + (c - row / 2) * r * 2.02, y: ty + th * .26 - row * r * 1.76, vx: 0, vy: 0, r });
    const two = A.mode === '2p', NM = two ? ['Jogador 1', 'Jogador 2'] : ['Você', 'Dragão'], me = p => two || p === 0;
    let turn = 0, group = [null, null], shot = null, aim = -Math.PI / 2, power = 0, powDrag = false, state = 'aim', over = false, msgT = '', msgTime = 0;
    const W2 = world(balls, { x0: tx, y0: ty, x1: tx + tw, y1: ty + th, decel: th * .42, eB: .95, eW: .72, rmin: r,
      wall: b => PK.some(([px, py]) => Math.hypot(b.x - px, b.y - py) < pr * 1.5),
      onHit: (a, b, v) => { if (shot && !shot.first) { if (a === cue) shot.first = b.n; else if (b === cue) shot.first = a.n; } A.sfx.tone(900, .03, 'sine', Math.min(.12, v / th * .2)); },
      onWall: (b, v) => { if (v > 30) A.sfx.tone(160, .04, 'sine', Math.min(.06, v / th * .1)); } });
    const grp = n => n === 8 ? 'oito' : n < 8 ? 'lisas' : 'listradas';
    const left = g => balls.filter(b => !b.out && b.n && b.n !== 8 && grp(b.n) === g).length;
    const say = (t, d = 1.8) => { msgT = t; msgTime = d; };
    const hudR = () => { const nm = NM; hud.innerHTML = [0, 1].map(p => `<span class="${turn === p && !over ? 'on' : ''}">${nm[p]}${group[p] ? ' · ' + group[p] + ` (${left(group[p])})` : ''}</span>`).join(''); };
    const legalTargets = p => { const g = group[p]; if (!g) return balls.filter(b => !b.out && b.n && b.n !== 8); if (!left(g)) return balls.filter(b => b.n === 8 && !b.out); return balls.filter(b => !b.out && b.n && grp(b.n) === g); };
    const firstHit = (ang) => { // primeira bola na linha de mira
      const dx = Math.cos(ang), dy = Math.sin(ang); let best = null, bt = 1e9;
      for (const b of balls) { if (b === cue || b.out) continue; const fx = b.x - cue.x, fy = b.y - cue.y, t = fx * dx + fy * dy; if (t <= 0) continue; const pd = Math.abs(fx * dy - fy * dx); if (pd > 2 * r) continue; const tt = t - Math.sqrt(4 * r * r - pd * pd); if (tt < bt) { bt = tt; best = b; } }
      let wt = 1e9; if (dx > 0) wt = Math.min(wt, (tx + tw - r - cue.x) / dx); if (dx < 0) wt = Math.min(wt, (tx + r - cue.x) / dx); if (dy > 0) wt = Math.min(wt, (ty + th - r - cue.y) / dy); if (dy < 0) wt = Math.min(wt, (ty + r - cue.y) / dy);
      return best && bt < wt ? { b: best, t: bt } : { b: null, t: wt };
    };
    const shoot = (ang, p) => { const v = th * 2.4 * (.12 + .88 * p); cue.vx = Math.cos(ang) * v; cue.vy = Math.sin(ang) * v; shot = { first: null, pot: [], leftBefore: group[turn] ? left(group[turn]) : null }; state = 'roll'; A.sfx.tone(240, .05, 'square', .08); A.buzz(20); };
    const respot = () => { cue.out = false; cue.vx = cue.vy = 0; cue.x = tx + tw / 2; cue.y = ty + th * .76; for (let t = 0; t < 40 && balls.some(b => b !== cue && !b.out && Math.hypot(b.x - cue.x, b.y - cue.y) < 2.1 * r); t++) cue.x = tx + r + Math.random() * (tw - 2 * r); };
    const end = win => { over = true; state = 'over'; hudR(); if (two) { A.sfx.win(); return A.after(() => A.over({ title: `${NM[win ? 0 : 1]} venceu! 🎱`, big: '🏆', sub: 'Sinuca a 2' }), 1200); } if (win) { A.record((A.best() || 0) + 1); A.sfx.win(); } else A.sfx.bad(); A.after(() => A.over({ title: win ? 'Você venceu! 🎱' : 'O dragão venceu', big: win ? '🏆' : '🐉', sub: win ? 'Matou a bola 8!' : 'Tente de novo!' }), 1200); };
    const resolve = () => {
      const p = turn, g = group[p], pot = shot.pot, scratch = pot.includes(0);
      const clearedBefore = g && shot.leftBefore === 0;
      let foul = scratch || shot.first === null || (g && !clearedBefore && shot.first !== null && grp(shot.first) !== g) || (clearedBefore && shot.first !== 8) || (!g && shot.first === 8);
      if (pot.includes(8)) { const ok = clearedBefore && !foul; return end(p === 0 ? ok : !ok); }
      if (!g && !foul) { const f = pot.find(n => n && n !== 8); if (f) { group[p] = grp(f); group[1 - p] = group[p] === 'lisas' ? 'listradas' : 'lisas'; say(`${NM[p]}: ${group[p]}`); } }
      const mine = pot.some(n => n && group[p] && grp(n) === group[p]) || (!g && pot.some(n => n && n !== 8));
      if (scratch) respot();
      if (foul) { say(scratch ? 'Falta! Bola branca caiu' : 'Falta!'); turn = 1 - p; }
      else if (!mine) turn = 1 - p;
      state = 'aim'; power = 0; hudR(); if (turn === 1 && !two) A.after(cpu, 900); else if (two) say(`Vez do ${NM[turn]}`, 1.2);
    };
    const cpu = () => {
      if (over) return; const T = legalTargets(1); let best = null, bs = -1e9;
      for (const b of T) for (const [px, py] of PK) {
        const dx = px - b.x, dy = py - b.y, d2 = Math.hypot(dx, dy), ux = dx / d2, uy = dy / d2, gx = b.x - ux * 2 * r, gy = b.y - uy * 2 * r;
        const ax = gx - cue.x, ay = gy - cue.y, d1 = Math.hypot(ax, ay); const cut = Math.acos(Math.max(-1, Math.min(1, (ax * ux + ay * uy) / d1))); if (cut > 1.35) continue;
        const block = balls.some(o => o !== cue && o !== b && !o.out && (segDist(o.x, o.y, cue.x, cue.y, gx, gy) < 2 * r || segDist(o.x, o.y, b.x, b.y, px, py) < 2 * r));
        const s = Math.cos(cut) * 2 - (d1 + d2) / th - (block ? 3 : 0); if (s > bs) { bs = s; best = { ang: Math.atan2(ay, ax), p: Math.min(1, .3 + (d1 + d2 * 1.4) / th * .55 / Math.max(.3, Math.cos(cut))) }; }
      }
      if (!best) { const b = T.sort((a, c) => Math.hypot(a.x - cue.x, a.y - cue.y) - Math.hypot(c.x - cue.x, c.y - cue.y))[0]; best = { ang: Math.atan2(b.y - cue.y, b.x - cue.x), p: .55 }; }
      aim = best.ang + (Math.random() - .5) * [.22, .035, .006][A.d]; power = best.p; state = 'cpuaim'; A.after(() => { shoot(aim, power); }, 900);
    };
    const pb = { x: W - 30, y0: ty + 30, y1: ty + th - 30 };
    A.on(cv, 'pointerdown', e => {
      if (!me(turn) || state !== 'aim' || over) return; const rc = cv.getBoundingClientRect(), x = e.clientX - rc.left, y = e.clientY - rc.top;
      if (x > pb.x - 26) { powDrag = true; power = 0; return; }
      aim = Math.atan2(y - cue.y, x - cue.x); cv.setPointerCapture(e.pointerId);
    });
    A.on(cv, 'pointermove', e => {
      if (!me(turn) || state !== 'aim' || !(e.buttons || e.pressure)) return; const rc = cv.getBoundingClientRect(), x = e.clientX - rc.left, y = e.clientY - rc.top;
      if (powDrag) { power = Math.max(0, Math.min(1, (y - pb.y0) / (pb.y1 - pb.y0))); return; }
      aim = Math.atan2(y - cue.y, x - cue.x);
    });
    A.on(window, 'pointerup', () => { if (powDrag) { powDrag = false; if (power > .03 && state === 'aim' && me(turn)) { shoot(aim, power); } power = 0; } });
    const ballDraw = b => {
      const { x, y } = b; cx.save(); cx.fillStyle = 'rgba(0,0,0,.35)'; cx.beginPath(); cx.arc(x + 1.5, y + 2.5, r, 0, 7); cx.fill();
      cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.clip(); cx.fillStyle = b.n > 8 ? '#fff' : BCOL[b.n]; cx.fillRect(x - r, y - r, 2 * r, 2 * r);
      if (b.n > 8) { cx.fillStyle = BCOL[b.n - 8]; cx.fillRect(x - r, y - r * .55, 2 * r, r * 1.1); }
      if (b.n) { cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(x, y, r * .48, 0, 7); cx.fill(); cx.fillStyle = '#111'; cx.font = `800 ${r * .62}px Inter`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(b.n, x, y + .5); }
      const g = cx.createRadialGradient(x - r * .4, y - r * .45, r * .05, x, y, r * 1.1); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(.3, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); cx.fillStyle = g; cx.fillRect(x - r, y - r, 2 * r, 2 * r); cx.restore();
    };
    A.loop(dt => {
      if (state === 'roll') {
        W2.step(dt);
        for (const b of balls) if (!b.out) for (const [px, py] of PK) if (Math.hypot(b.x - px, b.y - py) < pr || b.x < tx - r || b.x > tx + tw + r || b.y < ty - r || b.y > ty + th + r) { b.out = true; b.vx = b.vy = 0; shot.pot.push(b.n); A.sfx.tone(140, .15, 'sine', .15); if (b.n) A.buzz(25); break; }
        if (!W2.moving()) { balls.forEach(b => { b.vx = b.vy = 0; }); resolve(); }
      }
      // desenho
      cx.clearRect(0, 0, W, H);
      if (!tblImg) tblImg = (() => { const c = document.createElement('canvas'), dpr = Math.min(2, devicePixelRatio || 1); c.width = W * dpr; c.height = H * dpr; const g = c.getContext('2d'); g.scale(dpr, dpr);
        g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 24; g.shadowOffsetY = 10; g.fillStyle = '#3e2010'; g.beginPath(); g.roundRect(tx - rail - 6, ty - rail - 6, tw + 2 * rail + 12, th + 2 * rail + 12, 20); g.fill(); g.shadowColor = 'transparent';
        const wg = g.createLinearGradient(tx - rail, 0, tx + tw + rail, 0); wg.addColorStop(0, '#5b2e12'); wg.addColorStop(.08, '#8a4a20'); wg.addColorStop(.5, '#a0592a'); wg.addColorStop(.92, '#8a4a20'); wg.addColorStop(1, '#5b2e12'); g.fillStyle = wg; g.beginPath(); g.roundRect(tx - rail - 2, ty - rail - 2, tw + 2 * rail + 4, th + 2 * rail + 4, 16); g.fill();
        g.save(); g.beginPath(); g.roundRect(tx - rail - 2, ty - rail - 2, tw + 2 * rail + 4, th + 2 * rail + 4, 16); g.clip(); let sd = 11; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647; g.lineWidth = 1; for (let k = 0; k < 120; k++) { g.strokeStyle = `rgba(${R() < .5 ? '40,15,0' : '255,200,140'},${.08 + R() * .12})`; g.beginPath(); const vert = R() < .5, o = R(); if (vert) { const x = tx - rail + o * (tw + 2 * rail); g.moveTo(x, ty - rail); g.bezierCurveTo(x + 3, ty + th * .3, x - 3, ty + th * .7, x + 1, ty + th + rail); } else { const y = ty - rail + o * (th + 2 * rail); g.moveTo(tx - rail, y); g.bezierCurveTo(tx + tw * .3, y + 2, tx + tw * .7, y - 2, tx + tw + rail, y + 1); } g.stroke(); } g.restore();
        g.strokeStyle = 'rgba(255,220,170,.35)'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(tx - rail - 1, ty - rail - 1, tw + 2 * rail + 2, th + 2 * rail + 2, 15); g.stroke();
        g.fillStyle = '#0e5530'; g.fillRect(tx - 5, ty - 5, tw + 10, th + 10);
        const fg = g.createRadialGradient(tx + tw / 2, ty + th * .45, 10, tx + tw / 2, ty + th / 2, th * .65); fg.addColorStop(0, '#2bb06a'); fg.addColorStop(.6, '#1c8a4e'); fg.addColorStop(1, '#11683a'); g.fillStyle = fg; g.fillRect(tx, ty, tw, th);
        for (let k = 0; k < 3500; k++) { g.fillStyle = R() < .5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.06)'; g.fillRect(tx + R() * tw, ty + R() * th, 1.2, 1.2); }
        g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(tx, ty, tw, 4); g.fillRect(tx, ty, 4, th);
        const dia = (x, y) => { g.fillStyle = '#f6ecd0'; g.beginPath(); g.moveTo(x, y - 3.5); g.lineTo(x + 2.5, y); g.lineTo(x, y + 3.5); g.lineTo(x - 2.5, y); g.fill(); };
        [1, 2, 3, 5, 6, 7].forEach(k => { dia(tx - rail / 2 - 1, ty + th * k / 8); dia(tx + tw + rail / 2 + 1, ty + th * k / 8); }); [1, 2, 3].forEach(k => { dia(tx + tw * k / 4, ty - rail / 2 - 1); dia(tx + tw * k / 4, ty + th + rail / 2 + 1); });
        g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1; g.beginPath(); g.moveTo(tx, ty + th * .75); g.lineTo(tx + tw, ty + th * .75); g.stroke(); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.arc(tx + tw / 2, ty + th * .25, 2, 0, 7); g.fill();
        for (const [px, py] of PK) { g.fillStyle = '#2a1a10'; g.beginPath(); g.arc(px, py, pr * 1.38, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,220,170,.25)'; g.lineWidth = 1.5; g.stroke(); const hg = g.createRadialGradient(px - pr * .2, py - pr * .2, 1, px, py, pr); hg.addColorStop(0, '#000'); hg.addColorStop(.75, '#070707'); hg.addColorStop(1, '#262626'); g.fillStyle = hg; g.beginPath(); g.arc(px, py, pr, 0, 7); g.fill(); }
        return c; })();
      cx.drawImage(tblImg, 0, 0, W, H);
      for (const b of balls) if (!b.out) ballDraw(b);
      if ((state === 'aim' && me(turn)) || state === 'cpuaim') {
        const fh = firstHit(aim), dx = Math.cos(aim), dy = Math.sin(aim), ex = cue.x + dx * fh.t, ey = cue.y + dy * fh.t;
        if (me(turn) && state !== 'cpuaim') { cx.setLineDash([5, 5]); cx.strokeStyle = 'rgba(255,255,255,.75)'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(cue.x, cue.y); cx.lineTo(ex, ey); cx.stroke(); cx.setLineDash([]);
          cx.strokeStyle = 'rgba(255,255,255,.8)'; cx.beginPath(); cx.arc(ex, ey, r, 0, 7); cx.stroke();
          if (fh.b) { const nx = fh.b.x - ex, ny = fh.b.y - ey, nl = Math.hypot(nx, ny); const ok = legalTargets(0).includes(fh.b); cx.strokeStyle = ok ? 'rgba(255,255,255,.7)' : 'rgba(255,80,80,.8)'; cx.beginPath(); cx.moveTo(fh.b.x, fh.b.y); cx.lineTo(fh.b.x + nx / nl * r * 6, fh.b.y + ny / nl * r * 6); cx.stroke(); } }
        // taco
        const back = r * 1.6 + power * r * 6; cx.save(); cx.translate(cue.x, cue.y); cx.rotate(aim); const cg = cx.createLinearGradient(-back - th * .5, 0, -back, 0); cg.addColorStop(0, '#3a1f0a'); cg.addColorStop(.85, '#d9a05a'); cg.addColorStop(1, '#f3e3c3');
        cx.fillStyle = cg; cx.beginPath(); cx.moveTo(-back, -2.5); cx.lineTo(-back - th * .5, -5); cx.lineTo(-back - th * .5, 5); cx.lineTo(-back, 2.5); cx.fill(); cx.fillStyle = '#4cc9f0'; cx.fillRect(-back - 2, -2.5, 3, 5); cx.restore();
      }
      // barra de força
      if (me(turn) && state === 'aim') { cx.fillStyle = 'rgba(0,0,0,.45)'; cx.beginPath(); cx.roundRect(pb.x - 11, pb.y0, 22, pb.y1 - pb.y0, 11); cx.fill(); const g = cx.createLinearGradient(0, pb.y0, 0, pb.y1); g.addColorStop(0, '#3ddc97'); g.addColorStop(1, '#ff3b3b'); cx.fillStyle = g; cx.beginPath(); cx.roundRect(pb.x - 8, pb.y0 + 3, 16, Math.max(0, (pb.y1 - pb.y0 - 6) * power), 8); cx.fill();
        cx.fillStyle = '#fff'; cx.font = '800 10px Inter'; cx.textAlign = 'center'; cx.fillText('FORÇA', pb.x, pb.y0 - 8); cx.fillText('⬇ puxe', pb.x, pb.y1 + 16); }
      if (msgTime > 0) { msgTime -= dt; cx.fillStyle = `rgba(0,0,0,${Math.min(.6, msgTime)})`; cx.beginPath(); cx.roundRect(16, H / 2 - 22, W - 32, 44, 14); cx.fill(); cx.fillStyle = `rgba(255,220,120,${Math.min(1, msgTime * 2)})`; cx.font = '800 14px Inter'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(msgT, W / 2, H / 2); cx.textBaseline = 'alphabetic'; }
    });
    hudR(); say('Toque na mesa para mirar. Puxe a FORÇA para tacar', 3.5);
  } });

/* ============================ FUTEBOL DE BOTÃO ============================ */
let fbMode = 'cpu';
R({ id: 'futebol', two: true, name: 'Futebol de Botão', emoji: '⚽', color: '#2e9e4a', cat: 'Ação', desc: 'Peteleco até o gol', fmt: winFmt,
  start(root, A) {
    const menu = A.el('div', 'pmenu', `<h2 style="font:800 24px Cinzel,serif;color:#f3dc98;margin:0">Futebol de Botão</h2><p>Puxe um botão seu para trás e solte para chutar. Quem fizer 3 gols vence!</p><button data-m="cpu">🙂 Contra o dragão</button><button data-m="2p">👥 2 jogadores</button>`); root.appendChild(menu);
    A.on(menu, 'click', e => { const b = e.target.closest('[data-m]'); if (!b) return; fbMode = b.dataset.m; menu.remove(); go(); });
    function go() {
      const { cv, cx, W, H } = A.canvas(root); const hud = A.el('div', 'hud2'); root.appendChild(hud);
      const fx = 14, fy = 50, fw = W - 28, fh = H - 70, gw = fw * .34, pr = fw * .062, br = fw * .034; let fbBg = null;
      const COL = ['#2f7bff', '#e8384f'];
      let bodies, ball, turn = 0, score = [0, 0], state = 'aim', drag = null, over = false, msg = '', msgT = 0, touched = false;
      const setup = () => {
        const P = [[.5, .9], [.25, .76], [.75, .76], [.38, .62], [.62, .62]]; bodies = [];
        P.forEach(([x, y]) => bodies.push({ t: 0, x: fx + fw * x, y: fy + fh * y, vx: 0, vy: 0, r: pr, m: 2 }));
        P.forEach(([x, y]) => bodies.push({ t: 1, x: fx + fw * x, y: fy + fh * (1 - y), vx: 0, vy: 0, r: pr, m: 2 }));
        ball = { ball: true, x: fx + fw / 2, y: fy + fh / 2, vx: 0, vy: 0, r: br, m: .7 }; bodies.push(ball);
        Wd = world(bodies, { x0: fx, y0: fy, x1: fx + fw, y1: fy + fh, decel: fh * .55, eB: .85, eW: .7, rmin: br, wall: b => b.ball && Math.abs(b.x - (fx + fw / 2)) < gw / 2 - b.r * .2 && (b.y < fy + b.r + 2 || b.y > fy + fh - b.r - 2), onHit: (a, b) => { A.sfx.tone(700, .04, 'sine', .08); }, onWall: () => A.sfx.tone(200, .03, 'sine', .04) });
      };
      let Wd; setup();
      const names = fbMode === 'cpu' ? ['Você', 'Dragão'] : ['Azul', 'Vermelho'];
      const hudR = () => { hud.innerHTML = `<span class="${turn === 0 ? 'on' : ''}" style="color:#8fb8ff">${names[0]} ${score[0]}</span><span class="${turn === 1 ? 'on' : ''}" style="color:#ff8a9a">${score[1]} ${names[1]}</span>`; };
      const say = (t, d = 1.6) => { msg = t; msgT = d; };
      const shoot = (b, vx, vy) => { const mx = fh * 2.3, s = Math.hypot(vx, vy); if (s > mx) { vx *= mx / s; vy *= mx / s; } b.vx = vx; b.vy = vy; state = 'roll'; touched = false; A.sfx.tone(300, .06, 'square', .08); A.buzz(15); };
      const cpu = () => {
        if (over) return; const gx = fx + fw / 2, gy = fy + fh + 30; let best = null, bs = -1e9;
        for (const b of bodies.filter(o => o.t === 1)) {
          const dx = gx - ball.x, dy = gy - ball.y, dl = Math.hypot(dx, dy), ux = dx / dl, uy = dy / dl; const hx = ball.x - ux * (pr + br), hy = ball.y - uy * (pr + br);
          const ax = hx - b.x, ay = hy - b.y, al = Math.hypot(ax, ay); const cut = (ax * ux + ay * uy) / al; const block = bodies.some(o => o !== b && o !== ball && segDist(o.x, o.y, b.x, b.y, hx, hy) < pr * 2);
          const s = cut * 3 - al / fh - (block ? 2 : 0) + Math.random() * .3; if (s > bs) { bs = s; best = { b, ax, ay, al }; }
        }
        const sp = Math.min(fh * 2.3, fh * (1.1 + best.al / fh * 1.2)); const ang = Math.atan2(best.ay, best.ax) + (Math.random() - .5) * [.6, .08, .015][A.d];
        say('Vez do dragão', 0.8); A.after(() => shoot(best.b, Math.cos(ang) * sp, Math.sin(ang) * sp), 600);
      };
      const nextTurn = () => { turn = 1 - turn; state = 'aim'; hudR(); if (fbMode === 'cpu' && turn === 1) A.after(cpu, 500); else say(`Vez: ${names[turn]}`, 1); };
      const goal = side => { // side que marcou
        score[side]++; A.sfx.win(); A.buzz([60, 40, 60]); say(`GOOOL! ${names[side]}`, 2); hudR(); state = 'goal';
        if (score[side] >= 3) { over = true; const w = fbMode === 'cpu' ? side === 0 : true; if (fbMode === 'cpu' && side === 0) A.record((A.best() || 0) + 1); return A.after(() => A.over({ title: fbMode === 'cpu' ? (side === 0 ? 'Você venceu! ⚽' : 'O dragão venceu') : `${names[side]} venceu!`, big: `${score[0]} × ${score[1]}`, sub: 'Jogar de novo?' }), 1800); }
        A.after(() => { setup(); turn = side; nextTurn(); }, 1900);
      };
      const pos = e => { const rc = cv.getBoundingClientRect(); return [e.clientX - rc.left, e.clientY - rc.top]; };
      A.on(cv, 'pointerdown', e => { if (state !== 'aim' || over || (fbMode === 'cpu' && turn === 1)) return; const [x, y] = pos(e); const b = bodies.find(o => o.t === turn && Math.hypot(o.x - x, o.y - y) < pr * 1.6); if (b) { drag = { b, x, y }; cv.setPointerCapture(e.pointerId); } });
      A.on(cv, 'pointermove', e => { if (!drag) return; const [x, y] = pos(e); drag.x = x; drag.y = y; });
      A.on(window, 'pointerup', () => { if (!drag) return; const d = drag; drag = null; const dx = d.b.x - d.x, dy = d.b.y - d.y; if (Math.hypot(dx, dy) < 12) return; shoot(d.b, dx * 9, dy * 9); });
      A.loop(dt => {
        if (state === 'roll') { Wd.step(dt);
          if (ball.y < fy - br) return goal(0); if (ball.y > fy + fh + br) return goal(1);
          if (!Wd.moving()) { bodies.forEach(b => b.vx = b.vy = 0); nextTurn(); } }
        cx.clearRect(0, 0, W, H);
        if (!fbBg) fbBg = (() => { const c = document.createElement('canvas'), dpr = Math.min(2, devicePixelRatio || 1); c.width = W * dpr; c.height = H * dpr; const g = c.getContext('2d'); g.scale(dpr, dpr);
          const st = g.createLinearGradient(0, 0, 0, H); st.addColorStop(0, '#14341f'); st.addColorStop(.5, '#1d4a2a'); st.addColorStop(1, '#14341f'); g.fillStyle = st; g.fillRect(0, 0, W, H);
          for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#2f9a48' : '#38a852'; g.fillRect(fx - 8, fy - 6 + (fh + 12) * i / 14, fw + 16, (fh + 12) / 14 + 1); }
          let sd = 3; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 2600; i++) { g.fillStyle = R() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,40,0,.09)'; g.fillRect(fx - 8 + R() * (fw + 16), fy - 6 + R() * (fh + 12), 1.4, 2.6); }
          const vg = g.createRadialGradient(W / 2, H / 2, fh * .2, W / 2, H / 2, fh * .75); vg.addColorStop(0, 'rgba(255,255,220,.08)'); vg.addColorStop(1, 'rgba(0,0,0,.28)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
          g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2.5; g.shadowColor = 'rgba(255,255,255,.4)'; g.shadowBlur = 2; g.strokeRect(fx, fy, fw, fh); g.beginPath(); g.moveTo(fx, fy + fh / 2); g.lineTo(fx + fw, fy + fh / 2); g.stroke(); g.beginPath(); g.arc(fx + fw / 2, fy + fh / 2, fw * .16, 0, 7); g.stroke();
          g.fillStyle = '#fff'; g.beginPath(); g.arc(fx + fw / 2, fy + fh / 2, 3.5, 0, 7); g.fill();
          [[fy, 1], [fy + fh, -1]].forEach(([y0, d]) => { g.strokeRect(fx + fw * .2, Math.min(y0, y0 + d * fh * .15), fw * .6, fh * .15); g.strokeRect(fx + fw * .34, Math.min(y0, y0 + d * fh * .06), fw * .32, fh * .06); const py = y0 + d * fh * .11; g.beginPath(); g.arc(fx + fw / 2, py, 3, 0, 7); g.fill(); g.beginPath(); g.arc(fx + fw / 2, py, fw * .14, d > 0 ? .62 : Math.PI + .62, d > 0 ? Math.PI - .62 : -.62); g.stroke(); });
          [[fx, fy, 0], [fx + fw, fy, Math.PI / 2], [fx + fw, fy + fh, Math.PI], [fx, fy + fh, -Math.PI / 2]].forEach(([x, y, a0]) => { g.beginPath(); g.arc(x, y, 10, a0, a0 + Math.PI / 2); g.stroke(); });
          g.shadowBlur = 0;
          [[fy - 18, fy], [fy + fh, fy + fh + 18]].forEach(([y0, y1]) => { const x0 = fx + fw / 2 - gw / 2; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x0, y0, gw, y1 - y0); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1; g.beginPath(); for (let x = x0; x <= x0 + gw; x += 6) { g.moveTo(x, y0); g.lineTo(x, y1); } for (let y = y0; y <= y1; y += 6) { g.moveTo(x0, y); g.lineTo(x0 + gw, y); } g.stroke();
            g.fillStyle = '#f4f4f4'; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 4; g.shadowOffsetY = 2; g.fillRect(x0 - 5, y0, 5, 18); g.fillRect(x0 + gw, y0, 5, 18); g.fillRect(x0 - 5, y0 < fy ? y0 : y1 - 4, gw + 10, 4); g.shadowBlur = 0; g.shadowOffsetY = 0; });
          return c; })();
        cx.drawImage(fbBg, 0, 0, W, H);
        for (const b of bodies) {
          cx.fillStyle = 'rgba(0,0,0,.32)'; cx.beginPath(); cx.ellipse(b.x + 3, b.y + 5, b.r * 1.02, b.r * .95, 0, 0, 7); cx.fill();
          if (b.ball) { b.rot = (b.rot || 0) + (b.vx + b.vy) * dt * .05; const g = cx.createRadialGradient(b.x - b.r * .35, b.y - b.r * .35, 1, b.x, b.y, b.r); g.addColorStop(0, '#fff'); g.addColorStop(.7, '#e6e6e6'); g.addColorStop(1, '#9a9a9a'); cx.fillStyle = g; cx.beginPath(); cx.arc(b.x, b.y, b.r, 0, 7); cx.fill();
            cx.save(); cx.beginPath(); cx.arc(b.x, b.y, b.r, 0, 7); cx.clip(); cx.translate(b.x, b.y); cx.rotate(b.rot); cx.fillStyle = '#1b1b1b'; const pent = (x, y, rr) => { cx.beginPath(); for (let k = 0; k < 5; k++) { const an = k * 1.2566 - 1.57; cx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } cx.fill(); }; pent(0, 0, b.r * .36); for (let k = 0; k < 5; k++) { const an = k * 1.2566 + 1.57; pent(Math.cos(an) * b.r * .95, Math.sin(an) * b.r * .95, b.r * .3); } cx.restore(); continue; }
          const g = cx.createRadialGradient(b.x - b.r * .35, b.y - b.r * .4, 1, b.x, b.y, b.r); g.addColorStop(0, '#fff'); g.addColorStop(.18, COL[b.t]); g.addColorStop(.85, COL[b.t]); g.addColorStop(1, 'rgba(0,0,0,.85)'); cx.fillStyle = g; cx.beginPath(); cx.arc(b.x, b.y, b.r, 0, 7); cx.fill();
          cx.strokeStyle = 'rgba(0,0,0,.35)'; cx.lineWidth = 2; cx.beginPath(); cx.arc(b.x, b.y, b.r * .7, 0, 7); cx.stroke(); cx.strokeStyle = 'rgba(255,255,255,.55)'; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(b.x, b.y, b.r * .7, 3.6, 5.4); cx.stroke();
          cx.fillStyle = 'rgba(255,255,255,.9)'; cx.font = `900 ${b.r * .7 | 0}px Inter`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(bodies.filter(o => o.t === b.t).indexOf(b) + 1, b.x, b.y + 1); cx.textBaseline = 'alphabetic';
          if (state === 'aim' && b.t === turn && !(fbMode === 'cpu' && turn === 1)) { cx.strokeStyle = `rgba(255,210,63,${.5 + Math.sin(performance.now() / 200) * .3})`; cx.lineWidth = 2.5; cx.beginPath(); cx.arc(b.x, b.y, b.r + 4, 0, 7); cx.stroke(); }
        }
        if (drag) { const dx = drag.b.x - drag.x, dy = drag.b.y - drag.y, l = Math.min(Math.hypot(dx, dy), fh * .26); const a = Math.atan2(dy, dx); cx.strokeStyle = '#ffd23f'; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(drag.b.x, drag.b.y); const ex = drag.b.x + Math.cos(a) * l * 1.3, ey = drag.b.y + Math.sin(a) * l * 1.3; cx.lineTo(ex, ey); cx.stroke(); cx.fillStyle = '#ffd23f'; cx.beginPath(); cx.moveTo(ex + Math.cos(a) * 10, ey + Math.sin(a) * 10); cx.lineTo(ex + Math.cos(a + 2.4) * 10, ey + Math.sin(a + 2.4) * 10); cx.lineTo(ex + Math.cos(a - 2.4) * 10, ey + Math.sin(a - 2.4) * 10); cx.fill(); }
        if (msgT > 0) { msgT -= dt; cx.globalAlpha = Math.min(1, msgT * 2); cx.fillStyle = 'rgba(0,0,0,.5)'; cx.beginPath(); cx.roundRect(W / 2 - 120, H / 2 - 24, 240, 48, 14); cx.fill(); cx.fillStyle = '#ffd23f'; cx.font = '900 20px Inter'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(msg, W / 2, H / 2); cx.textBaseline = 'alphabetic'; cx.globalAlpha = 1; }
      });
      hudR(); say(`Vez: ${names[0]}`, 1.2);
    }
  } });

/* ============================ DARDOS ============================ */
const DORD = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
R({ id: 'dardos', name: 'Dardos', emoji: '🎯', color: '#c2410c', cat: 'Ação', desc: '8 rodadas, 3 dardos', fmt: v => v + ' pts',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root); const hud = A.el('div', 'hud2'); root.appendChild(hud);
    const Rb = Math.min(W * .4, H * .28), bx = W / 2, by = 60 + Rb * 1.18;
    let round = 1, dart = 0, total = 0, t = 0, darts = [], fly = null, pops = [], over = false, roundPts = 0;
    const ROUNDS = 8;
    const scoreAt = (x, y) => { const dx = x - bx, dy = y - by, d = Math.hypot(dx, dy) / Rb; if (d <= .037) return [50, 'Mosca 50']; if (d <= .094) return [25, '25']; if (d > 1) return [0, 'Fora']; let a = Math.atan2(dx, -dy) * 180 / Math.PI; a = (a + 360 + 9) % 360; const n = DORD[Math.floor(a / 18)]; if (d >= .582 && d <= .629) return [n * 3, `Triplo ${n} = ${n * 3}`]; if (d >= .953) return [n * 2, `Duplo ${n} = ${n * 2}`]; return [n, `${n}`]; };
    const aimPos = () => { const sp = .9 + round * .12, amp = Rb * (.28 + round * .03) * [.55, 1, 1.4][A.d]; return [bx + Math.sin(t * sp * 1.3) * amp + Math.sin(t * sp * 3.1) * amp * .25, by + Math.sin(t * sp * 1.9 + 1) * amp * .8 + Math.cos(t * sp * 2.7) * amp * .2]; };
    const hudR = () => { hud.innerHTML = `<span>Rodada ${Math.min(round, ROUNDS)}/${ROUNDS}</span><span>🎯 ${3 - dart} dardos</span><span class="on">${total} pts</span>`; };
    A.on(cv, 'pointerdown', () => {
      if (fly || over) return; const [ax, ay] = aimPos(); const jx = ax + (Math.random() - .5) * Rb * .04, jy = ay + (Math.random() - .5) * Rb * .04;
      fly = { x: jx, y: jy, k: 0 }; A.sfx.tone(500, .08, 'sine', .05, -200);
    });
    const drawBoard = () => {
      cx.fillStyle = '#1b1b1b'; cx.beginPath(); cx.arc(bx, by, Rb * 1.18, 0, 7); cx.fill();
      for (let i = 0; i < 20; i++) { const a0 = (i * 18 - 9 - 90) * Math.PI / 180, a1 = a0 + Math.PI / 10; const dark = i % 2 === 0;
        const ring = (r0, r1, col) => { cx.fillStyle = col; cx.beginPath(); cx.arc(bx, by, r1 * Rb, a0, a1); cx.arc(bx, by, r0 * Rb, a1, a0, true); cx.fill(); };
        ring(.094, .582, dark ? '#1a1a1a' : '#f3e6c4'); ring(.582, .629, dark ? '#d3263b' : '#1f8a54'); ring(.629, .953, dark ? '#1a1a1a' : '#f3e6c4'); ring(.953, 1, dark ? '#d3263b' : '#1f8a54');
        const am = (i * 18 - 90) * Math.PI / 180; cx.fillStyle = '#fff'; cx.font = `800 ${Rb * .11}px Inter`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(DORD[i], bx + Math.cos(am) * Rb * 1.09, by + Math.sin(am) * Rb * 1.09); }
      cx.fillStyle = '#1f8a54'; cx.beginPath(); cx.arc(bx, by, .094 * Rb, 0, 7); cx.fill(); cx.fillStyle = '#d3263b'; cx.beginPath(); cx.arc(bx, by, .037 * Rb, 0, 7); cx.fill();
      cx.strokeStyle = '#b9b9b9'; cx.lineWidth = .8; [.094, .582, .629, .953, 1].forEach(r => { cx.beginPath(); cx.arc(bx, by, r * Rb, 0, 7); cx.stroke(); }); cx.textBaseline = 'alphabetic';
    };
    const drawDart = (x, y, s = 1) => { cx.save(); cx.translate(x, y); cx.scale(s, s); cx.fillStyle = 'rgba(0,0,0,.35)'; cx.beginPath(); cx.ellipse(3, 4, 4, 2, 0, 0, 7); cx.fill(); cx.strokeStyle = '#ccc'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(10, 14); cx.stroke(); cx.fillStyle = '#ffd23f'; cx.beginPath(); cx.moveTo(10, 14); cx.lineTo(22, 16); cx.lineTo(14, 26); cx.fill(); cx.fillStyle = '#e8384f'; cx.beginPath(); cx.moveTo(10, 14); cx.lineTo(8, 28); cx.lineTo(16, 22); cx.fill(); cx.restore(); };
    A.loop(dt => {
      t += dt; cx.clearRect(0, 0, W, H);
      const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a2414'); g.addColorStop(1, '#1d1209'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      drawBoard(); darts.forEach(d => drawDart(d.x, d.y));
      if (fly) { fly.k += dt * 3.2; const k = Math.min(1, fly.k); const sx = W / 2, sy = H + 40; drawDart(sx + (fly.x - sx) * k, sy + (fly.y - sy) * k - Math.sin(k * Math.PI) * 60, 2.2 - 1.2 * k);
        if (k >= 1) { const [p, lab] = scoreAt(fly.x, fly.y); darts.push({ x: fly.x, y: fly.y }); total += p; roundPts += p; pops.push({ x: fly.x, y: fly.y - 20, t: 1.2, s: p ? `+${p}` : 'Fora', lab }); p ? (p >= 50 || p >= 40 ? A.sfx.good() : A.sfx.tap()) : A.sfx.bad(); A.buzz(p ? 15 : 40); fly = null; dart++;
          if (dart === 3) { const rp = roundPts; A.after(() => { if (round >= ROUNDS) { over = true; return A.over({ title: 'Fim do jogo! 🎯', big: total, sub: 'pontos em 24 dardos', value: total }); } round++; dart = 0; darts = []; roundPts = 0; hudR(); }, 1100); pops.push({ x: W / 2, y: by + Rb * 1.45, t: 1.6, s: `Rodada: ${rp}` }); }
          hudR(); } }
      if (!fly && dart < 3 && !over) { const [ax, ay] = aimPos(); cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.beginPath(); cx.arc(ax, ay, 12, 0, 7); cx.moveTo(ax - 18, ay); cx.lineTo(ax - 6, ay); cx.moveTo(ax + 6, ay); cx.lineTo(ax + 18, ay); cx.moveTo(ax, ay - 18); cx.lineTo(ax, ay - 6); cx.moveTo(ax, ay + 6); cx.lineTo(ax, ay + 18); cx.stroke(); cx.fillStyle = '#ff3b3b'; cx.beginPath(); cx.arc(ax, ay, 2.5, 0, 7); cx.fill(); }
      pops = pops.filter(p => (p.t -= dt) > 0); pops.forEach(p => { cx.globalAlpha = Math.min(1, p.t * 2); cx.fillStyle = '#ffd23f'; cx.font = '900 22px Inter'; cx.textAlign = 'center'; cx.fillText(p.s, p.x, p.y - (1.2 - p.t) * 30); if (p.lab && p.lab !== String(p.s).slice(1)) { cx.font = '700 12px Inter'; cx.fillStyle = '#fff'; cx.fillText(p.lab, p.x, p.y + 16 - (1.2 - p.t) * 30); } cx.globalAlpha = 1; });
      cx.fillStyle = 'rgba(255,255,255,.7)'; cx.font = '700 14px Inter'; cx.textAlign = 'center'; cx.fillText('Toque para lançar quando a mira estiver no alvo', W / 2, H - 30);
    });
    hudR();
  } });

/* ============================ TIRO COM ARCO ============================ */
R({ id: 'arco', name: 'Tiro com Arco', emoji: '🏹', color: '#8a5a2e', cat: 'Ação', desc: 'Cuidado com o vento', fmt: v => v + ' pts',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root); const hud = A.el('div', 'hud2'); root.appendChild(hud);
    let shot = 0, total = 0, wind = 0, aim = null, arrows = [], fly = null, t = 0, pops = [], tgX = W / 2, over = false; const N = 10;
    const tgY = H * .38; const tR = () => Math.min(W * .36, H * .24) * (1 - Math.floor(shot / 3) * .14);
    const newWind = () => { wind = (Math.random() - .5) * (1 + shot * .25) * [.4, 1, 1.6][A.d]; };
    const hudR = () => { hud.innerHTML = `<span>Flecha ${Math.min(shot + 1, N)}/${N}</span><span>💨 ${wind < 0 ? '◀' : '▶'} ${Math.abs(wind * 10).toFixed(1)}</span><span class="on">${total} pts</span>`; };
    const pos = e => { const rc = cv.getBoundingClientRect(); return [e.clientX - rc.left, e.clientY - rc.top - 90]; };
    A.on(cv, 'pointerdown', e => { if (fly || over) return; aim = pos(e); cv.setPointerCapture(e.pointerId); });
    A.on(cv, 'pointermove', e => { if (aim) aim = pos(e); });
    A.on(window, 'pointerup', () => { if (!aim || fly) return; const sw = (1 + shot * .1) * [.5, 1, 1.5][A.d]; const x = aim[0] + Math.sin(t * 3.1 * sw) * 4 * sw + wind * tR() * .32, y = aim[1] + Math.cos(t * 2.3 * sw) * 4 * sw; fly = { x, y, k: 0 }; aim = null; A.sfx.tone(700, .12, 'triangle', .05, -400); });
    A.loop(dt => {
      t += dt; const r = tR(); if (shot >= 6) tgX = W / 2 + Math.sin(t * (.6 + (shot - 6) * .15)) * W * .18;
      cx.clearRect(0, 0, W, H); const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#87c8ff'); g.addColorStop(.55, '#d8f0ff'); g.addColorStop(.56, '#5aa94a'); g.addColorStop(1, '#3a7a2e'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      cx.fillStyle = 'rgba(255,255,255,.8)'; [[.2, .12, 40], [.7, .08, 55], [.5, .2, 30]].forEach(([x, y, s]) => { const xx = ((x * W + t * wind * 30) % (W + 120) + W + 120) % (W + 120) - 60; cx.beginPath(); cx.arc(xx, y * H, s * .5, 0, 7); cx.arc(xx + s * .4, y * H - 6, s * .4, 0, 7); cx.arc(xx + s * .8, y * H, s * .45, 0, 7); cx.fill(); });
      cx.fillStyle = '#6b4a2a'; cx.fillRect(tgX - 4, tgY, 8, H * .3); cx.fillRect(tgX - r * .7, tgY + r * .7, 6, H * .2); cx.fillRect(tgX + r * .7 - 6, tgY + r * .7, 6, H * .2);
      const cols = ['#fff', '#fff', '#222', '#222', '#1f6fe5', '#1f6fe5', '#e8384f', '#e8384f', '#ffd23f', '#ffd23f'];
      for (let i = 0; i < 10; i++) { cx.fillStyle = cols[i]; cx.beginPath(); cx.arc(tgX, tgY, r * (1 - i / 10), 0, 7); cx.fill(); cx.strokeStyle = i === 2 || i === 3 ? '#555' : 'rgba(0,0,0,.35)'; cx.lineWidth = 1; cx.stroke(); }
      arrows.forEach(a => { const x = tgX + a.dx * r, y = tgY + a.dy * r; cx.fillStyle = '#3a2414'; cx.beginPath(); cx.arc(x, y, 3, 0, 7); cx.fill(); cx.strokeStyle = '#6b4a2a'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + 6, y + 14); cx.stroke(); cx.fillStyle = '#e8384f'; cx.fillRect(x + 4, y + 12, 6, 6); });
      if (fly) { fly.k += dt * 2.6; const k = Math.min(1, fly.k); const sx = W / 2, sy = H - 40, x = sx + (fly.x - sx) * k, y = sy + (fly.y - sy) * k; cx.strokeStyle = '#6b4a2a'; cx.lineWidth = 4 - 2.5 * k; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + (sx - fly.x) * .08 * (1 - k * .7), y + 60 * (1 - k * .8)); cx.stroke();
        if (k >= 1) { const dx = (fly.x - tgX) / r, dy = (fly.y - tgY) / r, d = Math.hypot(dx, dy); const p = d > 1 ? 0 : Math.min(10, 10 - Math.floor(d * 10)); total += p; if (p) arrows.push({ dx, dy }); pops.push({ x: fly.x, y: fly.y, t: 1.1, s: p ? (p === 10 ? '10! 🎯' : '+' + p) : 'Errou' }); p >= 9 ? A.sfx.good() : p ? A.sfx.tap() : A.sfx.bad(); A.buzz(20); fly = null; shot++;
          if (shot >= N) { over = true; A.after(() => A.over({ title: 'Fim da prova! 🏹', big: total, sub: `pontos em ${N} flechas`, value: total }), 900); } else { if (shot % 3 === 0) arrows = []; newWind(); hudR(); } } }
      if (aim && !fly) { const [x, y] = aim; cx.strokeStyle = '#ff3b3b'; cx.lineWidth = 2; cx.beginPath(); cx.arc(x, y, 14, 0, 7); cx.moveTo(x - 22, y); cx.lineTo(x + 22, y); cx.moveTo(x, y - 22); cx.lineTo(x, y + 22); cx.stroke(); cx.strokeStyle = 'rgba(255,255,255,.6)'; cx.setLineDash([4, 6]); cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + wind * r * .32, y); cx.stroke(); cx.setLineDash([]); }
      // arco
      cx.strokeStyle = '#5a3216'; cx.lineWidth = 7; cx.beginPath(); cx.arc(W / 2, H + 30, 90, Math.PI * 1.15, Math.PI * 1.85); cx.stroke(); cx.strokeStyle = '#eee'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(W / 2 + Math.cos(Math.PI * 1.15) * 90, H + 30 + Math.sin(Math.PI * 1.15) * 90); cx.lineTo(W / 2, H - (aim ? 20 : 40)); cx.lineTo(W / 2 + Math.cos(Math.PI * 1.85) * 90, H + 30 + Math.sin(Math.PI * 1.85) * 90); cx.stroke();
      pops = pops.filter(p => (p.t -= dt) > 0); pops.forEach(p => { cx.globalAlpha = Math.min(1, p.t * 2); cx.fillStyle = '#fff'; cx.strokeStyle = '#000'; cx.lineWidth = 3; cx.font = '900 24px Inter'; cx.textAlign = 'center'; cx.strokeText(p.s, p.x, p.y - 30 - (1.1 - p.t) * 30); cx.fillText(p.s, p.x, p.y - 30 - (1.1 - p.t) * 30); cx.globalAlpha = 1; });
      if (!aim && !fly && !over) { cx.fillStyle = 'rgba(0,0,0,.55)'; cx.font = '700 14px Inter'; cx.textAlign = 'center'; cx.fillText('Arraste para mirar, solte para atirar', W / 2, H - 70); }
    });
    newWind(); hudR();
  } });

/* ============================ FESTA PARA 4 ============================ */
const PCOL = ['#2f7bff', '#e8384f', '#2fbf71', '#ffb400'], PNOME = ['Azul', 'Vermelho', 'Verde', 'Amarelo'];
R({ id: 'festa', two: true, name: 'Festa para 4', emoji: '🎉', color: '#ff6b3d', cat: 'Reflexo', desc: '2 a 4 no mesmo celular', fmt: v => v,
  start(root, A) {
    const menu = A.el('div', 'pmenu', `<h2 style="font:800 24px Cinzel,serif;color:#f3dc98;margin:0">Festa para 4</h2><p>Todo mundo joga no mesmo celular, cada um no seu canto da tela. Quem ganhar 5 rodadas vence!</p><button data-n="2">👥 2 jogadores</button><button data-n="3">👥 3 jogadores</button><button data-n="4">👥 4 jogadores</button>`); root.appendChild(menu);
    A.on(menu, 'click', e => { const b = e.target.closest('[data-n]'); if (!b) return; menu.remove(); go(+b.dataset.n); });
    function go(n) {
      const P = A.el('div', 'party'); root.appendChild(P);
      P.style.gridTemplate = n === 2 ? '1fr 1fr / 1fr' : '1fr 1fr / 1fr 1fr';
      const zones = []; for (let i = 0; i < n; i++) { const z = A.el('div', 'pz'); z.style.background = `linear-gradient(160deg,${PCOL[i]},${PCOL[i]}99)`; if (n === 2 ? i === 0 : i < 2) z.classList.add('rot'); if (n === 3 && i === 2) z.style.gridColumn = '1/3'; P.appendChild(z); zones.push(z); }
      const pts = Array(n).fill(0); let game = 0, state = 'intro', data = {};
      const GAMES = [
        { name: 'Toque Rápido', help: 'Toque sem parar! Quem chegar a 30 primeiro vence.' },
        { name: 'Espere o Verde', help: 'Espere ficar VERDE e toque. Se tocar antes, está fora!' },
        { name: 'Acerte os Alvos', help: 'Toque nos alvos que aparecem. Quem acertar 8 primeiro vence.' }
      ];
      const show = (i, html) => { zones[i].innerHTML = `<span class="pts">⭐ ${pts[i]}</span>` + html; };
      const intro = () => {
        state = 'intro'; const g = GAMES[game % GAMES.length]; data = { ready: Array(n).fill(false) };
        zones.forEach((z, i) => { z.style.filter = ''; show(i, `<h5>${g.name}</h5><div class="sm">${g.help}</div><div class="sm" style="margin-top:14px;font-size:18px">👉 Toque quando estiver pronto</div>`); });
      };
      const start = () => {
        state = 'play'; const g = game % GAMES.length;
        if (g === 0) { data = { c: Array(n).fill(0) }; zones.forEach((z, i) => show(i, `<div class="big">0</div><div class="sm">TOQUE!</div><div class="bar" style="width:0"></div>`)); }
        if (g === 1) { data = { out: Array(n).fill(false), green: false }; zones.forEach((z, i) => { z.style.filter = 'grayscale(1) brightness(.6)'; show(i, `<div class="big">✋</div><div class="sm">Espere…</div>`); }); data.tm = A.after(() => { data.green = true; data.t0 = performance.now(); A.sfx.tone(880, .15); zones.forEach((z, i) => { if (!data.out[i]) { z.style.filter = ''; z.style.background = '#2fbf71'; show(i, `<div class="big">JÁ!</div>`); } }); }, 1800 + Math.random() * 3200); }
        if (g === 2) { data = { c: Array(n).fill(0) }; zones.forEach((z, i) => { show(i, `<div class="big">0/8</div>`); spawn(i); }); }
      };
      const spawn = i => { const t = A.el('div', 'tg'); t.style.left = 12 + Math.random() * 76 + '%'; t.style.top = 18 + Math.random() * 64 + '%'; t.dataset.tg = 1; zones[i].appendChild(t); };
      const win = i => {
        if (state !== 'play') return; state = 'end'; pts[i]++; A.sfx.win(); A.buzz([40, 40, 80]);
        zones.forEach((z, k) => { z.style.background = `linear-gradient(160deg,${PCOL[k]},${PCOL[k]}99)`; z.style.filter = k === i ? '' : 'brightness(.55)'; show(k, k === i ? `<div class="big">🏆</div><h5>Ganhou a rodada!</h5>` : `<div class="big">😅</div><div class="sm">${PNOME[i]} ganhou</div>`); });
        if (pts[i] >= 5) { state = 'over'; A.record((A.best() || 0) + 1); return A.after(() => A.over({ title: `${PNOME[i]} é o campeão! 🎉`, big: pts.join(' · '), sub: 'Placar final' }), 1600); }
        game++; A.after(intro, 2000);
      };
      A.on(P, 'pointerdown', e => {
        const z = e.target.closest('.pz'); if (!z) return; const i = zones.indexOf(z); e.preventDefault();
        if (state === 'intro') { if (data.ready[i]) return; data.ready[i] = true; A.sfx.tap(); show(i, `<div class="big">✅</div><div class="sm">Pronto! Esperando os outros…</div>`); if (data.ready.every(Boolean)) { state = 'count'; let c = 3; const tick = () => { if (c === 0) return start(); zones.forEach((_, k) => show(k, `<div class="big">${c}</div>`)); A.sfx.tone(440 + (3 - c) * 120, .1); c--; A.after(tick, 650); }; tick(); } return; }
        if (state !== 'play') return; const g = game % GAMES.length;
        if (g === 0) { data.c[i]++; A.sfx.tone(300 + data.c[i] * 15, .03, 'square', .03); z.querySelector('.big').textContent = data.c[i]; z.querySelector('.bar').style.width = data.c[i] / 30 * 100 + '%'; if (data.c[i] >= 30) win(i); }
        if (g === 1) { if (data.out[i]) return; if (!data.green) { data.out[i] = true; A.sfx.bad(); show(i, `<div class="big">❌</div><div class="sm">Cedo demais!</div>`); if (data.out.every(Boolean)) { clearTimeout(data.tm); state = 'end'; zones.forEach((_, k) => show(k, `<div class="big">🙈</div><div class="sm">Todo mundo queimou!</div>`)); game++; A.after(intro, 1800); } return; } win(i); }
        if (g === 2) { const t = e.target.closest('[data-tg]'); if (!t) return; t.remove(); data.c[i]++; A.sfx.pop(); z.querySelector('.big').textContent = `${data.c[i]}/8`; if (data.c[i] >= 8) win(i); else spawn(i); }
      });
      intro();
    }
  } });
})();
