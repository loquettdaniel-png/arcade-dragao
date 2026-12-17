/* Criados por mim: jogos originais de Daniel Loquetti (parte 1) */
'use strict';
(() => {
const R = Arcade.register;
const TAU = Math.PI * 2, CAT = 'Criados por mim';
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const hud = (cx, W, l, c, r) => { cx.fillStyle = 'rgba(0,0,0,.42)'; rr(cx, 10, 10, W - 20, 38, 12); cx.fill(); cx.fillStyle = '#fff'; cx.font = '800 15px Inter'; cx.textBaseline = 'alphabetic'; cx.textAlign = 'left'; cx.fillText(l, 22, 35); cx.textAlign = 'center'; cx.fillText(c, W / 2, 35); cx.textAlign = 'right'; cx.fillText(r, W - 22, 35); };
const tip = (cx, W, y, t) => { cx.font = '800 14px Inter'; const w = cx.measureText(t).width + 36; cx.fillStyle = 'rgba(0,0,0,.55)'; rr(cx, W / 2 - w / 2, y - 22, w, 40, 12); cx.fill(); cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.fillText(t, W / 2, y + 3); };
const pop = (list, x, y, s, col = '#ffd23f') => list.push({ x, y, s, col, t: 1 });
const drawPops = (cx, list, dt) => { for (const p of list) { p.t -= dt; p.y -= 40 * dt; cx.globalAlpha = Math.max(0, Math.min(1, p.t * 1.5)); cx.fillStyle = p.col; cx.font = '900 20px Inter'; cx.textAlign = 'center'; cx.fillText(p.s, p.x, p.y); } cx.globalAlpha = 1; return list.filter(p => p.t > 0); };

/* ============================ PULO DO SAPO ============================ */
R({ id: 'sapo', name: 'Pulo do Sapo', emoji: '🐸', color: '#2fa34a', cat: CAT, desc: 'Pule de folha em folha no rio', fmt: v => v + ' pulos',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root); const D = A.d;
    const RH = Math.min(92, H / 8), base = H * .8;
    const rows = [];
    const mkRow = i => {
      if (i === 0 || i % 12 === 0) return { bank: true, pads: [] };
      const lv = Math.min(1, i / 120), sp = (40 + lv * 70 + Math.random() * 30) * [.7, 1, 1.3][D] * (Math.random() < .5 ? -1 : 1);
      const w = RH * ([1.5, 1.2, 1][D] - lv * .35) * (.85 + Math.random() * .3), n = 2 + (Math.random() < .5 ? 1 : 0), span = W + w * 2, pads = [];
      const off = Math.random() * span; for (let k = 0; k < n; k++) pads.push({ x: off + k * span / n, w, fly: Math.random() < .12 });
      return { sp, pads, span };
    };
    const row = i => { while (rows.length <= i) rows.push(mkRow(rows.length)); return rows[i]; };
    const padX = (r, p) => ((p.x % r.span) + r.span) % r.span - p.w;
    let fr = { row: 0, x: W / 2, jt: 0, fx: 0 }, cam = 0, score = 0, flies = 0, dead = 0, over = false, started = false, pops = [], t = 0;
    const onPad = (i, x) => { const r = row(i); if (r.bank) return { bank: true }; return r.pads.find(p => Math.abs(padX(r, p) + p.w / 2 - x) < p.w * .5); };
    const jump = () => { if (over || dead || fr.jt > 0) return; started = true; fr.jt = .26; A.sfx.tone(520, .06, 'sine', .07, 300); };
    A.on(cv, 'pointerdown', jump); A.on(window, 'keydown', e => { if (e.key === ' ' || e.key === 'ArrowUp') jump(); });
    const die = () => { dead = 1; A.sfx.bad(); A.buzz(80); A.after(() => { over = true; A.over({ title: 'Splash! 💦', big: score, sub: `pulos · ${flies} moscas`, value: score }); }, 900); };
    const frog = (x, y, s, jt) => { cx.save(); cx.translate(x, y); const st = 1 + Math.sin(Math.min(1, (.26 - jt) / .26) * Math.PI) * .35 * (jt > 0); cx.scale(s * st, s * st);
      cx.fillStyle = 'rgba(0,0,0,.25)'; cx.beginPath(); cx.ellipse(0, 14, 20, 7, 0, 0, TAU); cx.fill();
      cx.fillStyle = '#2e9e3e'; cx.beginPath(); cx.ellipse(-14, 8, 9, 6, -.5, 0, TAU); cx.ellipse(14, 8, 9, 6, .5, 0, TAU); cx.fill();
      const g = cx.createRadialGradient(-5, -6, 2, 0, 0, 22); g.addColorStop(0, '#8fe36b'); g.addColorStop(1, '#2b8a36'); cx.fillStyle = g; cx.beginPath(); cx.ellipse(0, 0, 17, 15, 0, 0, TAU); cx.fill();
      cx.fillStyle = '#c9f29a'; cx.beginPath(); cx.ellipse(0, 5, 10, 7, 0, 0, TAU); cx.fill();
      for (const s2 of [-1, 1]) { cx.fillStyle = '#3fae4a'; cx.beginPath(); cx.arc(s2 * 8, -12, 7, 0, TAU); cx.fill(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(s2 * 8, -13, 5, 0, TAU); cx.fill(); cx.fillStyle = '#111'; cx.beginPath(); cx.arc(s2 * 8, -12, 2.6, 0, TAU); cx.fill(); }
      cx.strokeStyle = '#1d5e26'; cx.lineWidth = 2; cx.beginPath(); cx.arc(0, -2, 6, .3, Math.PI - .3); cx.stroke(); cx.restore(); };
    A.loop(dt => {
      t += dt;
      if (!over && !dead) {
        for (let i = Math.max(0, fr.row - 2); i < fr.row + 10; i++) { const r = row(i); if (!r.bank) r.pads.forEach(p => p.x += r.sp * dt); }
        const r0 = row(fr.row); if (!r0.bank && fr.jt <= 0) { fr.x += r0.sp * dt; if (fr.x < -10 || fr.x > W + 10) die(); }
        if (fr.jt > 0) { fr.jt -= dt; if (fr.jt <= 0) { fr.row++; const p = onPad(fr.row, fr.x); if (!p) die(); else { score++; if (p.fly) { p.fly = false; flies++; score += 2; pop(pops, fr.x, base - 40, '+3 🪰'); A.sfx.good(); } else A.sfx.tone(300, .05, 'sine', .06); if (row(fr.row).bank) pop(pops, W / 2, base - 60, 'Margem segura 🌿', '#8fe36b'); } } }
      }
      cam += (fr.row * RH - cam) * Math.min(1, dt * 6);
      // rio
      const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e5c7a'); g.addColorStop(1, '#1c8fb0'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      cx.strokeStyle = 'rgba(255,255,255,.12)'; cx.lineWidth = 2; for (let k = 0; k < 16; k++) { const y = ((k * 73 + cam * .7) % (H + 40)) - 20, x = (k * 137 + t * 20) % (W + 80) - 40; cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo(x + 15, y - 4, x + 30, y); cx.stroke(); }
      const i0 = Math.max(0, Math.floor((cam - H * .3) / RH)), i1 = Math.ceil((cam + H) / RH);
      for (let i = i0; i <= i1; i++) { const r = row(i), y = base - i * RH + cam;
        if (r.bank) { const bg = cx.createLinearGradient(0, y - RH / 2, 0, y + RH / 2); bg.addColorStop(0, '#6cc04a'); bg.addColorStop(1, '#3f8f2e'); cx.fillStyle = bg; cx.fillRect(0, y - RH * .45, W, RH * .9); cx.fillStyle = 'rgba(0,0,0,.08)'; for (let k = 0; k < 12; k++) { cx.beginPath(); cx.arc((k * 61 + i * 17) % W, y + ((k * 13) % 20) - 10, 3, 0, TAU); cx.fill(); } cx.font = '22px system-ui'; cx.textAlign = 'center'; cx.fillText('🌷', (i * 97) % (W - 40) + 20, y + 8); continue; }
        for (const p of r.pads) { const x = padX(r, p), c = x + p.w / 2, rad = p.w / 2;
          cx.fillStyle = 'rgba(0,0,0,.2)'; cx.beginPath(); cx.ellipse(c + 3, y + 5, rad, rad * .55, 0, 0, TAU); cx.fill();
          const pg = cx.createRadialGradient(c - rad * .3, y - rad * .2, 2, c, y, rad); pg.addColorStop(0, '#7fd35a'); pg.addColorStop(1, '#2d7d2a'); cx.fillStyle = pg; cx.beginPath(); cx.ellipse(c, y, rad, rad * .55, 0, .35, TAU - .05); cx.lineTo(c, y); cx.fill();
          cx.strokeStyle = 'rgba(20,70,20,.5)'; cx.lineWidth = 1; for (let k = 0; k < 5; k++) { const a = .6 + k * 1.1; cx.beginPath(); cx.moveTo(c, y); cx.lineTo(c + Math.cos(a) * rad * .9, y + Math.sin(a) * rad * .5); cx.stroke(); }
          if (p.fly) { cx.font = '18px system-ui'; cx.textAlign = 'center'; cx.fillText('🪰', c + Math.sin(t * 6) * 4, y - 8); } } }
      const fy = base - fr.row * RH + cam - (fr.jt > 0 ? Math.sin((.26 - fr.jt) / .26 * Math.PI) * 18 + (.26 - fr.jt) / .26 * RH : 0);
      if (dead) { cx.strokeStyle = 'rgba(255,255,255,.7)'; cx.lineWidth = 3; for (let k = 1; k <= 3; k++) { cx.beginPath(); cx.ellipse(fr.x, fy, dead * 14 * k, dead * 6 * k, 0, 0, TAU); cx.stroke(); } dead = Math.min(3, dead + dt * 3); }
      else frog(fr.x, fy, RH / 70, fr.jt);
      pops = drawPops(cx, pops, dt);
      hud(cx, W, `🐸 ${score}`, `🪰 ${flies}`, `🏆 ${Math.max(A.best() || 0, score)}`);
      if (!started) tip(cx, W, H * .45, 'Toque para pular para a frente');
      A.score(`${score} pulos`);
    });
  } });

/* ============================ FOGUETE LUNAR ============================ */
R({ id: 'foguete', name: 'Foguete Lunar', emoji: '🚀', color: '#3a4aa8', cat: CAT, desc: 'Pouse devagar na base da Lua', fmt: v => v + ' pousos',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root); const D = A.d;
    const G = [38, 52, 66][D], TH = 150, SAFE_V = [95, 75, 58][D], SAFE_H = [60, 45, 34][D];
    let lvl = 0, score = 0, rk, ter, pad, hold = null, over = false, state = 'fly', msg = '', msgT = 0, parts = [], stars = [];
    for (let i = 0; i < 90; i++) stars.push([Math.random() * W, Math.random() * H * .8, Math.random() * 1.6 + .3]);
    const newLevel = () => {
      const pw = W * Math.max(.12, [.32, .25, .2][D] - lvl * .015), n = 24, pts = [];
      const px = W * .1 + Math.random() * (W * .8 - pw), rough = 40 + Math.min(lvl, 8) * 12;
      let y = H * .78; for (let i = 0; i <= n; i++) { const x = i / n * W; y = Math.max(H * .55, Math.min(H * .92, y + (Math.random() - .5) * rough)); pts.push([x, y]); }
      const py = H * (.7 + Math.random() * .14); pts.forEach(p => { if (p[0] >= px - 4 && p[0] <= px + pw + 4) p[1] = py; });
      ter = pts; pad = { x: px, w: pw, y: py };
      rk = { x: W * (.2 + Math.random() * .6), y: 80, vx: (Math.random() - .5) * 60, vy: 10, fuel: 100 }; state = 'fly'; msg = lvl ? `Pouso ${lvl + 1}` : 'Segure para acelerar'; msgT = 1.6;
    };
    const groundY = x => { for (let i = 0; i < ter.length - 1; i++) { const [x0, y0] = ter[i], [x1, y1] = ter[i + 1]; if (x >= x0 && x <= x1) return y0 + (y1 - y0) * (x - x0) / (x1 - x0 || 1); } return H; };
    const pos = e => { const r = cv.getBoundingClientRect(); return e.clientX - r.left; };
    A.on(cv, 'pointerdown', e => { hold = pos(e); }); A.on(cv, 'pointermove', e => { if (hold !== null) hold = pos(e); }); A.on(window, 'pointerup', () => hold = null);
    newLevel();
    A.loop(dt => {
      if (state === 'fly') {
        let ax = 0, ay = G; const th = hold !== null && rk.fuel > 0;
        if (th) { ay -= TH; ax = Math.max(-1, Math.min(1, (hold - rk.x) / 70)) * 85; rk.fuel = Math.max(0, rk.fuel - dt * [9, 11, 13][D]); if (Math.random() < .8) parts.push({ x: rk.x + (Math.random() - .5) * 6, y: rk.y + 22, vx: (Math.random() - .5) * 40 - ax * .3, vy: 120 + Math.random() * 80, t: .45 }); if (Math.random() < .2) A.sfx.tone(70 + Math.random() * 20, .05, 'sawtooth', .02); }
        rk.vx += ax * dt; rk.vy += ay * dt; rk.x += rk.vx * dt; rk.y += rk.vy * dt;
        if (rk.x < 12) { rk.x = 12; rk.vx = Math.abs(rk.vx) * .4; } if (rk.x > W - 12) { rk.x = W - 12; rk.vx = -Math.abs(rk.vx) * .4; } if (rk.y < 30) { rk.y = 30; rk.vy = 0; }
        const gy = groundY(rk.x);
        if (rk.y + 20 >= gy) {
          const onPad = rk.x - 10 >= pad.x && rk.x + 10 <= pad.x + pad.w, soft = rk.vy < SAFE_V && Math.abs(rk.vx) < SAFE_H;
          if (onPad && soft) { state = 'landed'; rk.y = gy - 20; score++; lvl++; const bonus = Math.round(rk.fuel / 20); msg = rk.vy < SAFE_V * .4 ? 'Pouso perfeito! ✨' : 'Pousou! 🚀'; msgT = 1.5; A.sfx.win(); A.buzz(30); A.after(() => { if (!over) { rk.fuel = 100; newLevel(); } }, 1600); void bonus; }
          else { state = 'crash'; rk.y = gy - 20; msg = !onPad ? 'Fora da base! 💥' : 'Rápido demais! 💥'; msgT = 2; A.sfx.bad(); A.buzz([80, 40, 80]); for (let k = 0; k < 40; k++) { const a = Math.random() * TAU, v = 60 + Math.random() * 180; parts.push({ x: rk.x, y: rk.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: .9, f: 1 }); } A.after(() => { over = true; A.over({ title: 'O foguete bateu', big: score, sub: score === 1 ? 'pouso' : 'pousos', value: score }); }, 1300); }
        }
      }
      // céu
      const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#05061a'); g.addColorStop(1, '#1b1d4a'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      stars.forEach(([x, y, r]) => { cx.fillStyle = `rgba(255,255,255,${.4 + r / 3})`; cx.fillRect(x, y, r, r); });
      cx.fillStyle = '#3c6fd8'; cx.beginPath(); cx.arc(W * .82, H * .16, 26, 0, TAU); cx.fill(); cx.fillStyle = '#4fae5a'; cx.beginPath(); cx.arc(W * .82 - 6, H * .16 - 5, 11, 0, TAU); cx.arc(W * .82 + 9, H * .16 + 8, 7, 0, TAU); cx.fill();
      // chão
      const tg = cx.createLinearGradient(0, H * .55, 0, H); tg.addColorStop(0, '#9a9aa8'); tg.addColorStop(1, '#4a4a58'); cx.fillStyle = tg; cx.beginPath(); cx.moveTo(0, H); ter.forEach(([x, y]) => cx.lineTo(x, y)); cx.lineTo(W, H); cx.fill();
      cx.fillStyle = 'rgba(0,0,0,.18)'; [[.15, .9, 18], [.42, .86, 10], [.7, .95, 22], [.9, .88, 9]].forEach(([a, b, r]) => { cx.beginPath(); cx.ellipse(a * W, b * H, r, r * .35, 0, 0, TAU); cx.fill(); });
      cx.fillStyle = '#d6d6e0'; cx.fillRect(pad.x, pad.y - 5, pad.w, 6); for (let k = 0; k <= 4; k++) { const on = Math.sin(performance.now() / 200 + k) > 0; cx.fillStyle = on ? '#3ddc97' : '#1d6b4a'; cx.beginPath(); cx.arc(pad.x + k * pad.w / 4, pad.y - 8, 3, 0, TAU); cx.fill(); }
      // fogo
      parts.forEach(p => { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.f) p.vy += 200 * dt; cx.globalAlpha = Math.max(0, p.t * 2); cx.fillStyle = p.f ? '#ff8a3d' : (p.t > .3 ? '#ffe08a' : '#ff6b3d'); cx.beginPath(); cx.arc(p.x, p.y, p.f ? 3 : 4 * p.t + 1, 0, TAU); cx.fill(); }); cx.globalAlpha = 1; parts = parts.filter(p => p.t > 0);
      if (state !== 'crash') { cx.save(); cx.translate(rk.x, rk.y); cx.rotate(Math.max(-.4, Math.min(.4, rk.vx / 200)));
        cx.fillStyle = '#e8384f'; cx.beginPath(); cx.moveTo(-10, 8); cx.lineTo(-18, 22); cx.lineTo(-6, 18); cx.fill(); cx.beginPath(); cx.moveTo(10, 8); cx.lineTo(18, 22); cx.lineTo(6, 18); cx.fill();
        const bg = cx.createLinearGradient(-10, 0, 10, 0); bg.addColorStop(0, '#c9ccd6'); bg.addColorStop(.5, '#fff'); bg.addColorStop(1, '#a9adb8'); cx.fillStyle = bg; cx.beginPath(); cx.moveTo(0, -24); cx.quadraticCurveTo(12, -8, 10, 18); cx.lineTo(-10, 18); cx.quadraticCurveTo(-12, -8, 0, -24); cx.fill();
        cx.fillStyle = '#4cc9f0'; cx.beginPath(); cx.arc(0, -4, 5, 0, TAU); cx.fill(); cx.strokeStyle = '#555'; cx.lineWidth = 1.5; cx.stroke(); cx.restore(); }
      // painel
      const vOk = rk.vy < SAFE_V, hOk = Math.abs(rk.vx) < SAFE_H;
      hud(cx, W, `🚀 ${score}`, `⛽ ${Math.round(rk.fuel)}%`, `🏆 ${Math.max(A.best() || 0, score)}`);
      cx.font = '800 12px Inter'; cx.textAlign = 'left'; cx.fillStyle = vOk ? '#3ddc97' : '#ff5d73'; cx.fillText(`↓ ${Math.max(0, Math.round(rk.vy))}`, 16, 66); cx.fillStyle = hOk ? '#3ddc97' : '#ff5d73'; cx.fillText(`↔ ${Math.round(Math.abs(rk.vx))}`, 70, 66);
      cx.fillStyle = 'rgba(255,255,255,.15)'; rr(cx, W - 116, 58, 100, 8, 4); cx.fill(); cx.fillStyle = rk.fuel > 25 ? '#ffd23f' : '#ff5d73'; rr(cx, W - 116, 58, rk.fuel, 8, 4); cx.fill();
      if (msgT > 0) { msgT -= dt; cx.globalAlpha = Math.min(1, msgT * 2); tip(cx, W, H * .4, msg); cx.globalAlpha = 1; }
      if (!score && state === 'fly' && hold === null && rk.y < 150) tip(cx, W, H * .48, 'Segure onde quer ir · pouse na base verde');
      A.score(`${score} pousos`);
    });
  } });

/* ============================ PIZZARIA MALUCA ============================ */
const ING = [['molho', '🥫', 'Molho'], ['queijo', '🧀', 'Queijo'], ['calab', '🌭', 'Calabresa'], ['cogu', '🍄', 'Cogumelo'], ['pimen', '🫑', 'Pimentão'], ['azei', '🫒', 'Azeitona'], ['tomate', '🍅', 'Tomate'], ['manj', '🌿', 'Manjericão'], ['milho', '🌽', 'Milho'], ['cebola', '🧅', 'Cebola']];
const pzCss = document.createElement('style');
pzCss.textContent = `
.pzw{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px 12px;background:radial-gradient(120% 70% at 50% 30%,#5a2f1c,#241009 80%)}
.pzw .tk{width:min(420px,96%);display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:14px;background:#fff8e6;color:#3a2410;box-shadow:0 6px 16px rgba(0,0,0,.35)}
.pzw .tk b{font:800 14px Inter;white-space:nowrap}
.pzw .tk .its{flex:1;display:flex;gap:4px;flex-wrap:wrap;font-size:22px}
.pzw .tk .its span{opacity:.35;transition:.2s}.pzw .tk .its span.ok{opacity:1;transform:scale(1.1)}
.pzw .tbar{width:min(420px,96%);height:8px;border-radius:8px;background:rgba(255,255,255,.15);overflow:hidden}
.pzw .tbar i{display:block;height:100%;background:linear-gradient(90deg,#3ddc97,#ffd23f,#ff5d73);transition:width .1s linear}
.pzw canvas{position:relative!important;inset:auto!important;width:min(62vw,280px)!important;height:min(62vw,280px)!important;flex:none}
.pzw .ing{display:grid;grid-template-columns:repeat(5,1fr);gap:7px;width:min(420px,98%)}
.pzw .ing button{display:flex;flex-direction:column;align-items:center;gap:1px;padding:7px 2px;border-radius:13px;background:linear-gradient(180deg,#fff3d6,#f0d9a8);color:#4a2c10;box-shadow:0 3px 0 #b8894a;font:700 10.5px Inter}
.pzw .ing button em{font-style:normal;font-size:24px;line-height:1.1}
.pzw .ing button:active{transform:translateY(2px);box-shadow:0 1px 0 #b8894a}
.pzw .st{display:flex;gap:16px;color:#ffe9c2;font:800 15px Inter}
`;
document.head.appendChild(pzCss);
R({ id: 'pizza', name: 'Pizzaria Maluca', emoji: '🍕', color: '#e0662a', cat: CAT, desc: 'Monte as pizzas dos clientes', fmt: v => v + ' pizzas',
  start(root, A) {
    const D = A.d, w = A.el('div', 'pzw'); root.appendChild(w);
    w.innerHTML = `<div class="st"><span id="pzN">🍕 0</span><span id="pzT">⏱️ 0</span><span id="pzL">❤️❤️❤️</span></div><div class="tk"><b id="pzC">Cliente</b><div class="its" id="pzO"></div></div><div class="tbar"><i id="pzB"></i></div><canvas></canvas><div class="ing">${ING.map(([k, e, n]) => `<button data-k="${k}"><em>${e}</em>${n}</button>`).join('')}</div>`;
    const $ = s => w.querySelector(s), cv = w.querySelector('canvas'), S = 280, DPR = Math.min(2, devicePixelRatio || 1); cv.width = S * DPR; cv.height = S * DPR; const cx = cv.getContext('2d'); cx.scale(DPR, DPR);
    const NAMES = ['Ana', 'Rafa', 'Lia', 'Theo', 'Bia', 'Caio', 'Malu', 'Davi', 'Nina', 'Enzo', 'Lua', 'Gael'];
    let time = [75, 60, 50][D], score = 0, lives = 3, order, put, oT, oMax, over = false, bake = 0, splat = 0, tops = [];
    const newOrder = () => { const n = Math.min(ING.length - 2, [2, 3, 4][D] + Math.floor(score / 4)); const extra = A.shuffle(ING.slice(2).map(x => x[0])).slice(0, Math.max(0, n - 2 + (D === 0 ? 1 : 0)));
      order = ['molho', 'queijo', ...extra]; put = new Set(); tops = []; oMax = oT = Math.max(6, [16, 13, 11][D] - score * .3) + order.length * 1.2; $('#pzC').textContent = A.shuffle(NAMES.slice())[0] + ' quer:'; paintOrder(); };
    const paintOrder = () => { $('#pzO').innerHTML = order.map(k => `<span class="${put.has(k) ? 'ok' : ''}">${ING.find(x => x[0] === k)[1]}</span>`).join(''); $('#pzL').textContent = '❤️'.repeat(lives) + '🖤'.repeat(3 - lives); $('#pzN').textContent = `🍕 ${score}`; };
    const lose = why => { lives--; splat = .6; A.sfx.bad(); A.buzz(60); A.toast(why); paintOrder(); if (lives <= 0) return end('Os clientes foram embora'); newOrder(); };
    const end = t => { if (over) return; over = true; A.after(() => A.over({ title: t, big: score, sub: score === 1 ? 'pizza entregue' : 'pizzas entregues', value: score }), 500); };
    A.on(w, 'click', e => { const b = e.target.closest('[data-k]'); if (!b || over || bake > 0) return; const k = b.dataset.k;
      if (!order.includes(k)) return lose(`${ING.find(x => x[0] === k)[2]} não estava no pedido!`);
      if (put.has(k)) return; put.add(k); A.sfx.pop(); A.buzz(10);
      for (let i = 0; i < (k === 'molho' || k === 'queijo' ? 1 : 7); i++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * 88; tops.push({ k, x: S / 2 + Math.cos(a) * d, y: S / 2 + Math.sin(a) * d, r: Math.random() * TAU }); }
      paintOrder(); if (put.size === order.length) { bake = .7; A.sfx.tone(200, .5, 'sine', .05, 200); } });
    const drawPizza = () => {
      cx.clearRect(0, 0, S, S); const c = S / 2;
      cx.fillStyle = '#8a8f99'; cx.beginPath(); cx.arc(c, c + 4, 134, 0, TAU); cx.fill(); cx.fillStyle = '#c9ced8'; cx.beginPath(); cx.arc(c, c, 134, 0, TAU); cx.fill();
      let g = cx.createRadialGradient(c, c, 90, c, c, 122); g.addColorStop(0, '#f3c77a'); g.addColorStop(1, bake > 0 || splat > 0 ? '#b8742e' : '#d99a4a'); cx.fillStyle = g; cx.beginPath(); cx.arc(c, c, 122, 0, TAU); cx.fill();
      if (put.has('molho')) { g = cx.createRadialGradient(c, c, 20, c, c, 108); g.addColorStop(0, '#d8402a'); g.addColorStop(1, '#a8261a'); cx.fillStyle = g; cx.beginPath(); for (let a = 0; a <= TAU; a += .2) { const r = 104 + Math.sin(a * 7) * 3; cx.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); } cx.fill(); }
      if (put.has('queijo')) { cx.fillStyle = '#ffe08a'; cx.beginPath(); for (let a = 0; a <= TAU; a += .15) { const r = 96 + Math.sin(a * 9) * 6; cx.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); } cx.fill(); cx.fillStyle = 'rgba(255,255,255,.35)'; for (let k = 0; k < 14; k++) { cx.beginPath(); cx.arc(c + Math.cos(k * 2.3) * (k * 6), c + Math.sin(k * 2.3) * (k * 6), 5, 0, TAU); cx.fill(); } }
      for (const t of tops) { cx.save(); cx.translate(t.x, t.y); cx.rotate(t.r);
        if (t.k === 'calab') { cx.fillStyle = '#b3302a'; cx.beginPath(); cx.arc(0, 0, 11, 0, TAU); cx.fill(); cx.fillStyle = '#e88a7a'; for (let k = 0; k < 4; k++) { cx.beginPath(); cx.arc(Math.cos(k * 1.6) * 5, Math.sin(k * 1.6) * 5, 1.8, 0, TAU); cx.fill(); } }
        else if (t.k === 'cogu') { cx.fillStyle = '#e8dccb'; cx.beginPath(); cx.arc(0, -2, 9, Math.PI, 0); cx.fill(); cx.fillRect(-3, -2, 6, 9); cx.strokeStyle = '#a8957a'; cx.lineWidth = 1; cx.stroke(); }
        else if (t.k === 'pimen') { cx.strokeStyle = '#2e9e3e'; cx.lineWidth = 5; cx.lineCap = 'round'; cx.beginPath(); cx.arc(0, 0, 9, 0, Math.PI * 1.2); cx.stroke(); }
        else if (t.k === 'azei') { cx.fillStyle = '#222'; cx.beginPath(); cx.arc(0, 0, 6, 0, TAU); cx.fill(); cx.fillStyle = '#ffe08a'; cx.beginPath(); cx.arc(0, 0, 2.4, 0, TAU); cx.fill(); }
        else if (t.k === 'tomate') { cx.fillStyle = '#e8384f'; cx.beginPath(); cx.arc(0, 0, 10, 0, TAU); cx.fill(); cx.fillStyle = '#ff9a9a'; cx.beginPath(); cx.arc(0, 0, 6, 0, TAU); cx.fill(); }
        else if (t.k === 'manj') { cx.fillStyle = '#2f8a2e'; cx.beginPath(); cx.ellipse(0, 0, 9, 4.5, 0, 0, TAU); cx.fill(); cx.strokeStyle = '#1d5e1e'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(-8, 0); cx.lineTo(8, 0); cx.stroke(); }
        else if (t.k === 'milho') { cx.fillStyle = '#ffd23f'; for (let k = 0; k < 3; k++) { cx.beginPath(); cx.arc(k * 5 - 5, Math.sin(k) * 3, 3, 0, TAU); cx.fill(); } }
        else if (t.k === 'cebola') { cx.strokeStyle = '#f2e6f2'; cx.lineWidth = 2.5; cx.beginPath(); cx.arc(0, 0, 9, 0, TAU); cx.stroke(); cx.beginPath(); cx.arc(0, 0, 5, 0, TAU); cx.stroke(); }
        cx.restore(); }
      if (bake > 0) { cx.fillStyle = `rgba(255,140,40,${bake * .35})`; cx.beginPath(); cx.arc(c, c, 130, 0, TAU); cx.fill(); }
      if (splat > 0) { cx.fillStyle = `rgba(60,0,0,${splat * .5})`; cx.beginPath(); cx.arc(c, c, 130, 0, TAU); cx.fill(); }
    };
    newOrder();
    A.loop(dt => {
      if (!over) {
        time -= dt; $('#pzT').textContent = `⏱️ ${Math.max(0, Math.ceil(time))}`; if (time <= 0) end('Fim do expediente! 🍕');
        if (bake > 0) { bake -= dt; if (bake <= 0) { score++; time += [4, 3, 2][D]; A.sfx.good(); paintOrder(); newOrder(); } }
        else { oT -= dt; if (oT <= 0) lose('O cliente cansou de esperar'); }
        $('#pzB').style.width = Math.max(0, oT / oMax * 100) + '%';
      }
      splat = Math.max(0, splat - dt); drawPizza(); A.score(`${score} pizzas`);
    });
  } });

/* ============================ PINGUIM NO GELO ============================ */
R({ id: 'pinguim', name: 'Pinguim no Gelo', emoji: '🐧', color: '#2f86c9', cat: CAT, desc: 'Deslize até o peixe', fmt: v => 'nível ' + v,
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root); const D = A.d;
    let lvl = (A.best() || 0) + 1, N, grid, start, fish, pg, moves, min, anim = null, done = false, msg = '', msgT = 0, t = 0;
    const slide = (g, p, d) => { let [x, y] = p; for (;;) { const nx = x + d[0], ny = y + d[1]; if (nx < 0 || ny < 0 || nx >= N || ny >= N || g[ny * N + nx]) break; x = nx; y = ny; } return [x, y]; };
    const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const gen = () => {
      const want = Math.min(12, 2 + Math.floor(lvl / 2) + D);
      for (let tries = 0; ; tries++) {
        N = Math.min(10, 6 + Math.floor(lvl / 5) + (D > 1 ? 1 : 0)); const g = Array(N * N).fill(0);
        for (let i = 0; i < N * N; i++) if (Math.random() < .17) g[i] = 1;
        const s = [Math.floor(Math.random() * N), Math.floor(Math.random() * N)]; g[s[1] * N + s[0]] = 0;
        const dist = new Map([[s.join(), 0]]), q = [s]; let far = s;
        while (q.length) { const p = q.shift(), d0 = dist.get(p.join()); for (const d of DIRS) { const n = slide(g, p, d); const k = n.join(); if (!dist.has(k)) { dist.set(k, d0 + 1); q.push(n); if (d0 + 1 > dist.get(far.join())) far = n; } } }
        const cands = [...dist.entries()].filter(([, v]) => v >= Math.min(want, dist.get(far.join()))).map(([k]) => k.split(',').map(Number));
        if (dist.get(far.join()) >= Math.min(want, 2 + tries / 40) || tries > 300) { const f = cands[Math.floor(Math.random() * cands.length)] || far; grid = g; start = s; fish = f; min = dist.get(f.join()); break; }
      }
      pg = start.slice(); moves = 0; done = false; msg = `Nível ${lvl} · mínimo ${min} ${min === 1 ? 'jogada' : 'jogadas'}`; msgT = 2;
    };
    const restart = () => { pg = start.slice(); moves = 0; anim = null; };
    const go = d => { if (anim || done) return; const n = slide(grid, pg, [d.x, d.y]); if (n[0] === pg[0] && n[1] === pg[1]) { A.buzz(15); return; } anim = { from: pg.slice(), to: n, t: 0, T: Math.max(.12, Math.hypot(n[0] - pg[0], n[1] - pg[1]) * .06) }; pg = n; moves++; A.sfx.tone(700, .12, 'sine', .04, -300); };
    A.swipe(cv, go);
    A.on(cv, 'click', e => { const r = cv.getBoundingClientRect(); if (e.clientY - r.top > H - 60 && Math.abs(e.clientX - r.left - W / 2) < 80) { restart(); A.sfx.tap(); } });
    gen();
    A.loop(dt => {
      t += dt;
      const S = Math.min((W - 24) / N, (H - 170) / N), ox = (W - S * N) / 2, oy = 70 + (H - 170 - S * N) / 2;
      if (anim) { anim.t += dt; if (anim.t >= anim.T) { anim = null; if (pg[0] === fish[0] && pg[1] === fish[1]) { done = true; A.sfx.win(); A.record(lvl); if (A.solved && A.solved()) return; msg = moves <= min ? 'Perfeito! 🐟✨' : 'Pegou o peixe! 🐟'; msgT = 1.3; A.after(() => { lvl++; gen(); }, 1300); } } }
      const bg = cx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0a3d66'); bg.addColorStop(1, '#06223d'); cx.fillStyle = bg; cx.fillRect(0, 0, W, H);
      cx.strokeStyle = 'rgba(255,255,255,.08)'; cx.lineWidth = 2; for (let k = 0; k < 10; k++) { const y = (k * 87 + t * 12) % H; cx.beginPath(); cx.moveTo(0, y); cx.quadraticCurveTo(W / 2, y + 10, W, y); cx.stroke(); }
      cx.shadowColor = 'rgba(0,0,0,.5)'; cx.shadowBlur = 18; cx.fillStyle = '#cfeaff'; rr(cx, ox - 8, oy - 8, S * N + 16, S * N + 16, 16); cx.fill(); cx.shadowBlur = 0;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const px = ox + x * S, py = oy + y * S;
        const g = cx.createLinearGradient(px, py, px + S, py + S); g.addColorStop(0, '#f4fbff'); g.addColorStop(1, '#bfe2fb'); cx.fillStyle = g; cx.fillRect(px + 1, py + 1, S - 2, S - 2);
        cx.strokeStyle = 'rgba(255,255,255,.9)'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(px + S * .2, py + S * .3); cx.lineTo(px + S * .45, py + S * .15); cx.stroke();
        if (grid[y * N + x]) { const rg = cx.createRadialGradient(px + S * .4, py + S * .35, 2, px + S / 2, py + S / 2, S * .55); rg.addColorStop(0, '#9aa3ad'); rg.addColorStop(1, '#4b535e'); cx.fillStyle = rg; cx.beginPath(); cx.moveTo(px + S * .15, py + S * .7); cx.lineTo(px + S * .3, py + S * .18); cx.lineTo(px + S * .72, py + S * .12); cx.lineTo(px + S * .9, py + S * .6); cx.lineTo(px + S * .7, py + S * .9); cx.lineTo(px + S * .25, py + S * .9); cx.fill(); cx.fillStyle = 'rgba(255,255,255,.9)'; cx.beginPath(); cx.moveTo(px + S * .3, py + S * .18); cx.lineTo(px + S * .72, py + S * .12); cx.lineTo(px + S * .6, py + S * .28); cx.lineTo(px + S * .38, py + S * .3); cx.fill(); } }
      const fx = ox + (fish[0] + .5) * S, fy = oy + (fish[1] + .5) * S + Math.sin(t * 4) * 2;
      if (!done) { cx.fillStyle = '#ff8a3d'; cx.beginPath(); cx.ellipse(fx - 2, fy, S * .26, S * .14, 0, 0, TAU); cx.fill(); cx.beginPath(); cx.moveTo(fx + S * .18, fy); cx.lineTo(fx + S * .36, fy - S * .13); cx.lineTo(fx + S * .36, fy + S * .13); cx.fill(); cx.fillStyle = '#222'; cx.beginPath(); cx.arc(fx - S * .14, fy - S * .03, S * .035, 0, TAU); cx.fill(); }
      let px = pg[0], py = pg[1]; if (anim) { const k = Math.min(1, anim.t / anim.T), e = 1 - (1 - k) * (1 - k); px = anim.from[0] + (anim.to[0] - anim.from[0]) * e; py = anim.from[1] + (anim.to[1] - anim.from[1]) * e; }
      const X = ox + (px + .5) * S, Y = oy + (py + .5) * S, s = S / 60; cx.save(); cx.translate(X, Y); cx.scale(s, s);
      cx.fillStyle = 'rgba(0,0,0,.2)'; cx.beginPath(); cx.ellipse(0, 22, 16, 5, 0, 0, TAU); cx.fill();
      cx.fillStyle = '#1b2230'; cx.beginPath(); cx.ellipse(0, 2, 17, 22, 0, 0, TAU); cx.fill(); cx.fillStyle = '#fff'; cx.beginPath(); cx.ellipse(0, 6, 11, 16, 0, 0, TAU); cx.fill();
      cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(-5, -10, 4, 0, TAU); cx.arc(5, -10, 4, 0, TAU); cx.fill(); cx.fillStyle = '#111'; cx.beginPath(); cx.arc(-4, -10, 2, 0, TAU); cx.arc(6, -10, 2, 0, TAU); cx.fill();
      cx.fillStyle = '#ffa53d'; cx.beginPath(); cx.moveTo(-4, -5); cx.lineTo(4, -5); cx.lineTo(0, 1); cx.fill(); cx.beginPath(); cx.ellipse(-7, 23, 6, 3, 0, 0, TAU); cx.ellipse(7, 23, 6, 3, 0, 0, TAU); cx.fill(); cx.restore();
      hud(cx, W, `🐧 Nível ${lvl}`, `Jogadas ${moves}`, `Mín. ${min}`);
      cx.fillStyle = 'rgba(255,255,255,.1)'; rr(cx, W / 2 - 70, H - 52, 140, 38, 12); cx.fill(); cx.fillStyle = '#cfeaff'; cx.font = '800 14px Inter'; cx.textAlign = 'center'; cx.fillText('↺ Recomeçar', W / 2, H - 28);
      if (msgT > 0) { msgT -= dt; cx.globalAlpha = Math.min(1, msgT * 2); tip(cx, W, oy - 26 > 60 ? oy - 26 : H - 80, msg); cx.globalAlpha = 1; }
      if (lvl === 1 && !moves && msgT <= 0) tip(cx, W, H - 80, 'Deslize: o pinguim só para na pedra');
      A.score(`Nível ${lvl}`);
    });
  } });

/* ============================ CHUVA DE FRUTAS ============================ */
R({ id: 'frutas', name: 'Chuva de Frutas', emoji: '🍎', color: '#d6334a', cat: CAT, desc: 'Pegue as frutas, fuja das bombas', fmt: v => v + ' frutas',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root); const D = A.d;
    const FR = ['🍎', '🍌', '🍇', '🍓', '🍊', '🍉', '🍐', '🍒', '🥝', '🍍'];
    let bx = W / 2, tx = W / 2, items = [], score = 0, lives = [5, 3, 2][D], spawnT = 0, t = 0, over = false, pops = [], started = false, combo = 0, shake = 0;
    const BW = Math.min(110, W * .26);
    const pos = e => { const r = cv.getBoundingClientRect(); return e.clientX - r.left; };
    A.on(cv, 'pointerdown', e => { started = true; tx = pos(e); }); A.on(cv, 'pointermove', e => { if (e.buttons || e.pointerType === 'touch') tx = pos(e); });
    const bg = (() => { const d = Math.min(2, devicePixelRatio || 1), c = document.createElement('canvas'); c.width = W * d; c.height = H * d; const g = c.getContext('2d'); g.scale(d, d);
      let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#7fd3ff'); gr.addColorStop(.7, '#c8f0ff'); gr.addColorStop(1, '#8fd36b'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      for (let k = 0; k < 5; k++) { const x = (k + .5) * W / 5, y = H * .2 + (k % 2) * 30; g.fillStyle = '#6b4226'; g.fillRect(x - 6, y, 12, H); g.fillStyle = k % 2 ? '#3f9f3a' : '#2f8a2e'; g.beginPath(); g.arc(x, y, 60, 0, TAU); g.arc(x - 40, y + 20, 40, 0, TAU); g.arc(x + 40, y + 20, 40, 0, TAU); g.fill(); }
      g.fillStyle = '#5fb84a'; g.fillRect(0, H - 60, W, 60); return c; })();
    A.loop(dt => {
      t += dt;
      if (!over && started) {
        bx += (tx - bx) * Math.min(1, dt * 14);
        spawnT -= dt; const rate = Math.max(.32, [1.05, .85, .7][D] - score * .008);
        if (spawnT <= 0) { spawnT = rate; const r = Math.random(), bomb = r < [.12, .18, .24][D] + Math.min(.12, score * .002); items.push({ x: 30 + Math.random() * (W - 60), y: -30, vy: (110 + score * 2.2) * [.8, 1, 1.2][D] * (.85 + Math.random() * .3), e: bomb ? '💣' : r > .97 ? '⭐' : FR[Math.floor(Math.random() * FR.length)], bomb, rot: Math.random() * TAU, vr: (Math.random() - .5) * 3 }); }
        for (const it of items) { it.y += it.vy * dt; it.rot += it.vr * dt;
          if (!it.gone && it.y > H - 92 && it.y < H - 60 && Math.abs(it.x - bx) < BW / 2) { it.gone = true;
            if (it.bomb) { lives--; combo = 0; shake = .4; A.sfx.bad(); A.buzz([60, 30, 60]); pop(pops, it.x, it.y - 20, '💥 -1 ❤️', '#ff5d73'); }
            else { const v = it.e === '⭐' ? 5 : 1 + (combo >= 10 ? 1 : 0); combo++; score += v; A.sfx.tone(600 + Math.min(combo, 20) * 20, .06, 'triangle', .07); pop(pops, it.x, it.y - 20, `+${v}`); } }
          if (!it.gone && it.y > H - 30) { it.gone = true; if (!it.bomb) { lives--; combo = 0; A.sfx.tone(180, .2, 'sine', .07); pop(pops, it.x, H - 70, 'Caiu! -1 ❤️', '#ff5d73'); } } }
        items = items.filter(i => !i.gone);
        if (lives <= 0) { over = true; A.after(() => A.over({ title: 'Acabaram as vidas', big: score, sub: 'frutas na cesta', value: score }), 500); }
      }
      cx.save(); if (shake > 0) { shake -= dt; cx.translate((Math.random() - .5) * 10, (Math.random() - .5) * 10); }
      cx.drawImage(bg, 0, 0, W, H);
      cx.font = '38px system-ui'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
      for (const it of items) { cx.save(); cx.translate(it.x, it.y); cx.rotate(it.rot); if (it.bomb) { cx.shadowColor = '#ff5d73'; cx.shadowBlur = 10; } cx.fillText(it.e, 0, 0); cx.restore(); }
      const y = H - 76; cx.fillStyle = 'rgba(0,0,0,.2)'; cx.beginPath(); cx.ellipse(bx, H - 40, BW / 2, 8, 0, 0, TAU); cx.fill();
      const bg2 = cx.createLinearGradient(0, y, 0, y + 40); bg2.addColorStop(0, '#c98a4a'); bg2.addColorStop(1, '#8a5a2a'); cx.fillStyle = bg2; cx.beginPath(); cx.moveTo(bx - BW / 2, y); cx.lineTo(bx + BW / 2, y); cx.lineTo(bx + BW / 2 - 12, y + 38); cx.lineTo(bx - BW / 2 + 12, y + 38); cx.fill();
      cx.strokeStyle = 'rgba(60,30,10,.5)'; cx.lineWidth = 2; for (let k = 1; k < 4; k++) { cx.beginPath(); cx.moveTo(bx - BW / 2 + k * 3, y + k * 9.5); cx.lineTo(bx + BW / 2 - k * 3, y + k * 9.5); cx.stroke(); }
      cx.strokeStyle = '#6b4226'; cx.lineWidth = 5; cx.beginPath(); cx.moveTo(bx - BW / 2, y); cx.lineTo(bx + BW / 2, y); cx.stroke();
      cx.textBaseline = 'alphabetic'; cx.restore();
      pops = drawPops(cx, pops, dt);
      hud(cx, W, `🍎 ${score}`, combo >= 5 ? `🔥 x${combo}` : '', '❤️'.repeat(Math.max(0, lives)));
      if (!started) tip(cx, W, H * .45, 'Arraste a cesta · não deixe fruta cair');
      A.score(`${score} frutas`);
    });
  } });

})();
