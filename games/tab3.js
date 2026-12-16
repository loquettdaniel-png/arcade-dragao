/* Tabuleiro 3: Gamão, Ludo, Dominó, Batalha Naval, Pontinhos, Yatzy */
'use strict';
(() => {
const R = Arcade.register;
const css = document.createElement('style');
css.textContent = `
.gbar{position:absolute;left:0;right:0;bottom:0;display:flex;gap:8px;justify-content:center;align-items:center;padding:8px 8px calc(env(safe-area-inset-bottom) + 10px);z-index:5}
.gbar button{height:44px;padding:0 18px;border-radius:14px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);color:#fff;font:800 15px Inter}
.gbar button.gold{background:linear-gradient(180deg,#fbe7a6,#d9b25a);color:#2a1a04;border:0}
.gbar button:disabled{opacity:.35}
.gmsg{position:absolute;left:0;right:0;top:8px;text-align:center;font:800 15px Inter;color:#f3dc98;z-index:5;pointer-events:none;text-shadow:0 1px 3px #000}
.dmn{display:inline-grid;grid-auto-flow:column;background:linear-gradient(180deg,#fffdf6,#ece4d0);border-radius:6px;box-shadow:0 2px 0 #b9ab8a,0 3px 6px rgba(0,0,0,.4);flex:none;position:relative}
.dmn.v{grid-auto-flow:row}
.dmn>span{display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);padding:14%;width:var(--d);height:var(--d)}
.dmn>span+span{border-left:1.5px solid #b9ab8a}
.dmn.v>span+span{border-left:0;border-top:1.5px solid #b9ab8a}
.dmn i{border-radius:50%;background:#2a1d3d;margin:12%}
.dmn i.o{visibility:hidden}
.dmn.back{background:repeating-linear-gradient(45deg,#3b2a7a 0 5px,#2c1f63 5px 10px)}
.dmn.back>span{visibility:hidden}
.dmn.can{box-shadow:0 0 0 3px #ffd23f,0 3px 6px rgba(0,0,0,.4);transform:translateY(-6px)}
.dmn.dim{filter:brightness(.55)}
.dmn.new{animation:dpop2 .3s}
@keyframes dpop2{from{transform:scale(.3);opacity:0}}
.chain{display:flex;flex-wrap:wrap;gap:3px;justify-content:center;align-items:center;align-content:center;padding:8px;max-width:100%}
.hand{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;padding:6px}
.sea{display:grid;grid-template-columns:repeat(10,1fr);gap:0;padding:5px;border-radius:14px;position:relative;overflow:hidden;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='40'%3E%3Cg fill='none' stroke='%23ffffff' stroke-linecap='round' stroke-opacity='.16' stroke-width='1.6'%3E%3Cpath d='M4 10q6-5 12 0t12 0'/%3E%3Cpath d='M44 30q6-5 12 0t12 0'/%3E%3Cpath d='M48 8q4-3 8 0'/%3E%3Cpath d='M10 32q4-3 8 0'/%3E%3C/g%3E%3C/svg%3E") 0 0/80px 40px,radial-gradient(120% 80% at 30% 0%,#2f8fc8,transparent 60%),linear-gradient(180deg,#1a6aa3,#0c3a66 70%,#082a4d);box-shadow:0 10px 26px rgba(0,0,0,.45),inset 0 0 0 2px rgba(255,255,255,.12),inset 0 0 30px rgba(0,20,50,.6);animation:waves 7s linear infinite}
@keyframes waves{to{background-position:80px 40px,0 0,0 0}}
.sea::before{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(115deg,rgba(255,255,255,0) 0 18px,rgba(255,255,255,.05) 22px,rgba(255,255,255,0) 28px);animation:shine 5s linear infinite alternate;z-index:0}
@keyframes shine{to{transform:translateX(26px)}}
.sea i{aspect-ratio:1;position:relative;display:block;z-index:2;box-shadow:inset -1px -1px 0 rgba(255,255,255,.07)}
.sea .ships{position:absolute;inset:5px;pointer-events:none;z-index:1}
.sea .ships svg{position:absolute;overflow:visible;stroke:none;filter:drop-shadow(2px 4px 3px rgba(0,10,30,.55))}
.sea .ships svg.dead{filter:brightness(.45) sepia(.6) drop-shadow(1px 2px 2px rgba(0,0,0,.6));opacity:.92}
.sea .ships svg.dead.new{animation:sink 1s ease-out}
@keyframes sink{from{filter:brightness(1);transform:scale(1.05)}}
#enemy i:not(.hit):not(.miss):not(.sunk):active{background:rgba(255,220,120,.25)}
.sea i.miss::before{content:"";position:absolute;inset:38%;border-radius:50%;background:radial-gradient(circle,#fff,rgba(220,240,255,.7) 60%,transparent 70%)}
.sea i.miss::after{content:"";position:absolute;inset:24%;border-radius:50%;border:2px solid rgba(255,255,255,.45);box-shadow:0 0 0 3px rgba(255,255,255,.12)}
.sea i.miss.boom::after{animation:splash .7s ease-out}
@keyframes splash{from{transform:scale(.2);opacity:1;border-width:4px}to{transform:scale(1)}}
.sea i.hit{background:radial-gradient(circle,rgba(255,170,60,.55),rgba(160,40,10,.25) 55%,transparent 72%)}
.sea i.hit::after{content:"🔥";position:absolute;inset:0;display:grid;place-items:center;font-size:78%;filter:drop-shadow(0 0 4px #ff7a1a);animation:flick .35s ease-in-out infinite alternate;transform-origin:50% 85%}
.sea i.hit::before{content:"";position:absolute;left:30%;top:-30%;width:45%;height:45%;border-radius:50%;background:rgba(60,60,70,.55);filter:blur(3px);animation:smoke 1.6s ease-out infinite}
@keyframes flick{to{transform:scale(1.12,.92) translateY(1px)}}
@keyframes smoke{from{transform:translate(0,40%) scale(.6);opacity:.8}to{transform:translate(30%,-60%) scale(1.5);opacity:0}}
.sea i.sunk{background:radial-gradient(circle,rgba(30,10,5,.35),transparent 70%)}
.sea i.sunk::after{content:"";position:absolute;left:25%;top:5%;width:50%;height:50%;border-radius:50%;background:rgba(40,40,48,.6);filter:blur(3px);animation:smoke 2.4s ease-out infinite}
.sea i.boom{animation:boom .45s}
@keyframes boom{30%{background:radial-gradient(circle,#fff6c0,#ffb23f 40%,#ff3d1a 60%,transparent 72%);transform:scale(1.5);z-index:3}}
.sea.mine{width:min(46vw,190px);padding:3px}
.sea.mine .ships{inset:3px}
.sea.big{width:min(94vw,420px)}
.fleet{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;font-size:12px;color:#cfc6ea}
.fleet span{padding:2px 8px;border-radius:999px;background:rgba(255,255,255,.08)}
.fleet span.x{text-decoration:line-through;opacity:.45}
.dots svg{width:min(94vw,440px);height:auto;touch-action:manipulation;stroke:none;fill:none}
.ytz{width:min(96vw,440px);display:flex;flex-direction:column;gap:10px}
.ydice{display:flex;gap:8px;justify-content:center}
.ydice button{width:58px;height:58px;border-radius:14px;background:linear-gradient(180deg,#fff,#e8e2f5);box-shadow:0 4px 0 #b9b0d4;display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);padding:9px;transition:transform .15s}
.ydice button i{border-radius:50%;background:#2a1d3d;margin:2px}
.ydice button i.o{visibility:hidden}
.ydice button.hold{transform:translateY(5px);box-shadow:0 0 0 3px #ffd23f;background:#fff4cc}
.ydice button.roll{animation:yroll .4s}
@keyframes yroll{30%{transform:rotate(-20deg) scale(.85)}70%{transform:rotate(15deg)}}
.ysheet{display:grid;grid-template-columns:1fr 1fr;gap:5px}
.ysheet button{display:flex;justify-content:space-between;align-items:center;height:38px;padding:0 12px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);color:#e9e4ff;font:700 13.5px Inter}
.ysheet button b{font-size:15px;color:#9a8fc4}
.ysheet button.opt b{color:#ffd23f}
.ysheet button.opt{border-color:rgba(255,210,63,.5)}
.ysheet button.done{background:rgba(217,178,90,.15);color:#f3dc98}
.ysheet button.done b{color:#fff}
`;
document.head.appendChild(css);
const winFmt = v => v + (v === 1 ? ' vitória' : ' vitórias');
const addWin = A => A.record((A.best() || 0) + 1);
const PIPS = { 0: [], 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const pipHTML = n => Array.from({ length: 9 }, (_, k) => `<i class="${PIPS[n].includes(k) ? '' : 'o'}"></i>`).join('');
function rr(cx, x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
function drawDie(cx, x, y, s, n, col = '#fff', pip = '#2a1d3d', dim) {
  cx.save(); cx.globalAlpha = dim ? .35 : 1; cx.fillStyle = 'rgba(0,0,0,.35)'; rr(cx, x + 2, y + 4, s, s, s * .2); cx.fill(); cx.fillStyle = col; rr(cx, x, y, s, s, s * .2); cx.fill();
  cx.fillStyle = pip; PIPS[n].forEach(k => { cx.beginPath(); cx.arc(x + s * (.25 + (k % 3) * .25), y + s * (.25 + (k / 3 | 0) * .25), s * .09, 0, 7); cx.fill(); }); cx.restore();
}

/* ============================ GAMÃO ============================ */
// pontos 0..23. Você (+) anda de 23 para 0 e tira em -1. Dragão (−) anda de 0 para 23 e tira em 24.
function bgInit() { const p = Array(24).fill(0); p[23] = 2; p[12] = 5; p[7] = 3; p[5] = 5; p[0] = -2; p[11] = -5; p[16] = -3; p[18] = -5; return { p, bar: [0, 0], off: [0, 0] }; }
const bgClone = s => ({ p: s.p.slice(), bar: s.bar.slice(), off: s.off.slice() });
function bgSingle(s, side, d) { // side 0 = você, 1 = dragão
  const out = [], sg = side ? -1 : 1, own = v => v * sg > 0, open = i => s.p[i] * sg >= -1;
  if (s.bar[side]) { const t = side ? d - 1 : 24 - d; if (open(t)) out.push({ f: 'bar', t, d }); return out; }
  const home = side ? s.p.every((v, i) => i >= 18 || v * sg <= 0) : s.p.every((v, i) => i <= 5 || v * sg <= 0);
  for (let i = 0; i < 24; i++) {
    if (!own(s.p[i])) continue; const t = side ? i + d : i - d;
    if (t >= 0 && t <= 23) { if (open(t)) out.push({ f: i, t, d }); }
    else if (home) {
      const exact = side ? t === 24 : t === -1;
      const furthest = side ? s.p.every((v, j) => j >= i || v * sg <= 0) : s.p.every((v, j) => j <= i || v * sg <= 0);
      if (exact || furthest) out.push({ f: i, t: 'off', d });
    }
  }
  return out;
}
function bgApply(s, side, m) {
  const n = bgClone(s), sg = side ? -1 : 1;
  if (m.f === 'bar') n.bar[side]--; else n.p[m.f] -= sg;
  if (m.t === 'off') n.off[side]++; else { if (n.p[m.t] === -sg) { n.p[m.t] = 0; n.bar[1 - side]++; m.hit = true; } n.p[m.t] += sg; }
  return n;
}
function bgSeqs(s, side, dice) { // todas as sequências mais longas
  let best = [], maxL = 0; const seen = new Set();
  const dfs = (st, rest, seq) => {
    let any = false; const tried = new Set();
    for (let k = 0; k < rest.length; k++) {
      if (tried.has(rest[k])) continue; tried.add(rest[k]);
      for (const m of bgSingle(st, side, rest[k])) { any = true; const r2 = rest.slice(); r2.splice(k, 1); dfs(bgApply(st, side, m), r2, seq.concat([m])); if (best.length > 4000) return; }
    }
    if (!any) { const key = JSON.stringify(st) ; if (seq.length > maxL) { maxL = seq.length; best = []; seen.clear(); } if (seq.length === maxL && !seen.has(key)) { seen.add(key); best.push({ seq, st }); } }
  };
  dfs(s, dice, []);
  if (maxL === 1 && dice.length === 2 && dice[0] !== dice[1]) { const hi = Math.max(...dice); if (best.some(b => b.seq[0].d === hi)) best = best.filter(b => b.seq[0].d === hi); }
  return best;
}
function bgEval(s, side) { // positivo = bom para o lado
  const sg = side ? -1 : 1; let pip = [0, 0];
  for (let i = 0; i < 24; i++) { if (s.p[i] > 0) pip[0] += s.p[i] * (i + 1); if (s.p[i] < 0) pip[1] += -s.p[i] * (24 - i); }
  pip[0] += s.bar[0] * 25; pip[1] += s.bar[1] * 25;
  let sc = (pip[1 - side] - pip[side]) * 1.0 + (s.off[side] - s.off[1 - side]) * 8 + s.bar[1 - side] * 14 - s.bar[side] * 14;
  for (let i = 0; i < 24; i++) {
    const v = s.p[i] * sg;
    if (v === 1) { // peça sozinha: perigo se houver inimigo atrás a até 12 casas
      let threat = 0; for (let j = 1; j <= 12; j++) { const k = side ? i - j : i + j; if (k < 0 || k > 23) break; if (s.p[k] * sg < 0) threat += j <= 6 ? 2 : 1; }
      if (s.bar[1 - side]) threat += 2; sc -= threat * (side ? (i >= 12 ? 3 : 1.5) : (i <= 11 ? 3 : 1.5));
    }
    if (v >= 2) { const homeP = side ? i >= 18 : i <= 5; sc += homeP ? 6 : 3; }
  }
  return sc;
}
let bgDiff = 'normal';
R({ id: 'gamao', two: true, name: 'Gamão', emoji: '🎲', color: '#7a3a1a', cat: 'Tabuleiro', desc: 'Corrida de peças com dados', fmt: winFmt,
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root);
    const msg = A.el('div', 'gmsg'); root.appendChild(msg);
    const bar = A.el('div', 'gbar', `<button class="gold" data-b="roll">🎲 Jogar dados</button><button data-b="undo">↶ Voltar</button>`); root.appendChild(bar);
    const rollB = bar.querySelector('[data-b=roll]'), undoB = bar.querySelector('[data-b=undo]');
    let s = bgInit(), turn = -1, dice = [], rest = [], sel = null, turnStart = null, busy = false, over = false, hl = [];
    // geometria
    const top = 40, bot = H - 96, offW = Math.max(26, W * .075), barW = Math.max(22, W * .06), m = 6;
    const colW = (W - m * 2 - barW - offW) / 12, half = (bot - top) / 2, ck = Math.min(colW * .94, half / 5.6);
    const colX = i => { const slot = i >= 12 ? i - 12 : 11 - i; return m + slot * colW + (slot >= 6 ? barW : 0) + colW / 2; };
    const isTop = i => i >= 12;
    const ckPos = (i, k, n) => { const step = n > 5 ? Math.min(ck, (half - ck * .6) / (n - 1)) : ck; const x = colX(i); return isTop(i) ? [x, top + ck / 2 + k * step] : [x, bot - ck / 2 - k * step]; };
    const barX = m + 6 * colW + barW / 2, offX = W - m - offW / 2 + 2;
    const drawCk = (x, y, side, glow) => {
      cx.save(); if (glow) { cx.shadowColor = '#ffd23f'; cx.shadowBlur = 14; }
      const g = cx.createRadialGradient(x - ck * .15, y - ck * .2, ck * .05, x, y, ck * .5);
      if (side === 0) { g.addColorStop(0, '#fff'); g.addColorStop(1, '#d8cdb3'); } else { g.addColorStop(0, '#ff8a8a'); g.addColorStop(1, '#8c1428'); }
      cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, ck / 2 - 1, 0, 7); cx.fill(); cx.shadowBlur = 0;
      cx.strokeStyle = side === 0 ? '#9c8a68' : '#4a0a16'; cx.lineWidth = 1.5; cx.stroke(); cx.beginPath(); cx.arc(x, y, ck * .3, 0, 7); cx.stroke(); cx.restore();
    };
    const draw = () => {
      cx.clearRect(0, 0, W, H);
      const wood = cx.createLinearGradient(0, top, 0, bot); wood.addColorStop(0, '#6e4321'); wood.addColorStop(1, '#4f2e14');
      cx.fillStyle = '#2e1a0b'; rr(cx, m - 4, top - 6, W - 2 * m + 8, bot - top + 12, 12); cx.fill();
      cx.fillStyle = wood; cx.fillRect(m, top, 6 * colW, bot - top); cx.fillRect(m + 6 * colW + barW, top, 6 * colW, bot - top);
      cx.fillStyle = '#3a220f'; cx.fillRect(m + 6 * colW, top, barW, bot - top); cx.fillRect(W - m - offW + 4, top, offW - 4, bot - top);
      for (let i = 0; i < 24; i++) {
        const x = colX(i), t = isTop(i), y0 = t ? top : bot, y1 = t ? top + half * .86 : bot - half * .86;
        cx.fillStyle = i % 2 ? '#e8c38a' : '#a3341f'; if (hl.includes(i)) cx.fillStyle = '#ffd23f';
        cx.beginPath(); cx.moveTo(x - colW / 2 + 1, y0); cx.lineTo(x + colW / 2 - 1, y0); cx.lineTo(x, y1); cx.closePath(); cx.fill();
        const n = Math.abs(s.p[i]), side = s.p[i] > 0 ? 0 : 1;
        for (let k = 0; k < n; k++) { const [px, py] = ckPos(i, k, n); drawCk(px, py, side, sel === i && k === n - 1); }
      }
      // barra
      for (let k = 0; k < s.bar[0]; k++) drawCk(barX, top + half + ck * .6 + k * ck * .55, 0, sel === 'bar' && turn === 0 && k === s.bar[0] - 1);
      for (let k = 0; k < s.bar[1]; k++) drawCk(barX, top + half - ck * .6 - k * ck * .55, 1, sel === 'bar' && turn === 1 && k === s.bar[1] - 1);
      // fora
      if (hl.includes('off')) { cx.fillStyle = 'rgba(255,210,63,.35)'; cx.fillRect(W - m - offW + 4, turn === 1 ? top : top + half, offW - 4, half); }
      const th = Math.min(8, (half - 10) / 15);
      for (let k = 0; k < s.off[0]; k++) { cx.fillStyle = '#efe6d2'; cx.fillRect(offX - offW * .38, bot - 4 - (k + 1) * th, offW * .76, th - 1.5); }
      for (let k = 0; k < s.off[1]; k++) { cx.fillStyle = '#b3263f'; cx.fillRect(offX - offW * .38, top + 4 + k * th, offW * .76, th - 1.5); }
      // dados
      if (dice.length) { const ds = Math.min(40, colW * 1.3), cxm = turn === 0 ? m + 6 * colW + barW + 3 * colW : m + 3 * colW, uniq = dice.length === 2 ? dice : [dice[0], dice[0]];
        const used = dice.length === 4 ? 4 - rest.length : 0;
        uniq.forEach((d, k) => { const dim = dice.length === 4 ? used >= (k + 1) * 2 : !rest.includes(d) || (dice[0] === dice[1] && rest.length < 2 - k); drawDie(cx, cxm - ds - 4 + k * (ds + 8), top + half - ds / 2, ds, d, turn === 0 ? '#fff' : '#d23a4f', turn === 0 ? '#2a1d3d' : '#fff', dim); });
        if (dice.length === 4) { cx.fillStyle = '#ffd23f'; cx.font = '800 13px Inter'; cx.textAlign = 'center'; cx.fillText(`${rest.length}× restantes`, cxm, top + half + ds / 2 + 16); } }
      cx.fillStyle = 'rgba(255,255,255,.75)'; cx.font = '700 11px Inter'; cx.textAlign = 'center';
      cx.fillText(`${NM[0]}: ${pips(0)} pips`, W * .3, bot + 16); cx.fillText(`${NM[1]}: ${pips(1)} pips`, W * .7, bot + 16);
    };
    const pips = side => { let t = s.bar[side] * 25; s.p.forEach((v, i) => { if (side === 0 && v > 0) t += v * (i + 1); if (side === 1 && v < 0) t += -v * (24 - i); }); return t; };
    const two = A.mode === '2p', me = p => two || p === 0, NM = two ? ['Jogador 1', 'Jogador 2'] : ['Você', 'Dragão'];
    const firsts = () => bgSeqs(s, turn, rest).filter(b => b.seq.length).map(b => b.seq[0]);
    const setMsg = t => msg.textContent = t;
    const uiState = () => { rollB.disabled = !(me(turn) && !dice.length) || busy || over; undoB.disabled = !(me(turn) && turnStart && rest.length !== dice.length) || busy; };
    const startTurn = side => {
      turn = side; dice = []; rest = []; sel = null; hl = []; uiState(); draw();
      if (two) setMsg(`Vez do ${NM[side]} (${side ? 'vermelhas' : 'brancas'}): jogue os dados`); else if (side === 0) setMsg('Sua vez: jogue os dados'); else { setMsg('Vez do dragão…'); A.after(cpuTurn, 600); }
    };
    const roll = () => { const a = 1 + A.ri(6), b = 1 + A.ri(6); dice = a === b ? [a, a, a, a] : [a, b]; rest = dice.slice(); A.sfx.tone(300, .08, 'square', .05); A.after(() => A.sfx.tone(380, .08, 'square', .05), 90); };
    const checkEnd = () => { if (s.off[0] === 15 || s.off[1] === 15) { over = true; const w = s.off[0] === 15; if (two) { const t = `${NM[w ? 0 : 1]} venceu! 🎉`; setMsg(t); uiState(); draw(); A.sfx.win(); A.after(() => A.over({ title: t, big: '🏆', sub: `${s.off[0]} × ${s.off[1]} peças retiradas` }), 1000); return true; } setMsg(w ? 'Você venceu! 🎉' : 'O dragão venceu 🐉'); uiState(); draw(); if (w) { addWin(A); A.sfx.win(); } else A.sfx.bad(); A.after(() => A.over({ title: w ? 'Você venceu! 🎉' : 'O dragão venceu', big: w ? '🏆' : '🐉', sub: `${s.off[0]} × ${s.off[1]} peças retiradas` }), 1000); return true; } return false; };
    const afterPlayerMove = () => {
      if (checkEnd()) return;
      if (!rest.length || !firsts().length) { if (rest.length) A.toast('Sem mais jogadas possíveis'); busy = true; uiState(); A.after(() => { busy = false; startTurn(1 - turn); }, 650); return; }
      setMsg('Toque numa peça sua'); uiState(); draw();
    };
    const cpuTurn = () => {
      roll(); draw();
      const all = bgSeqs(s, 1, rest);
      if (!all.length || !all[0].seq.length) { setMsg('O dragão não tem jogada'); return A.after(() => startTurn(0), 1100); }
      let best = all[0], bv = -Infinity; for (const c of all) { const v = bgEval(c.st, 1) + Math.random() * ({ facil: 40, normal: .5 }[bgDiff] || 0); if (v > bv) { bv = v; best = c; } }
      let k = 0; const step = () => { const mv = best.seq[k]; s = bgApply(s, 1, mv); rest.splice(rest.indexOf(mv.d), 1); hl = [mv.t]; mv.hit ? (A.sfx.bad(), A.buzz(40)) : A.sfx.tap(); draw(); k++; if (checkEnd()) return; if (k < best.seq.length) A.after(step, 520); else A.after(() => { hl = []; startTurn(0); }, 700); };
      A.after(step, 700);
    };
    const hitTest = (x, y) => {
      if (x > W - m - offW) return 'off';
      if (Math.abs(x - barX) < barW / 2 + 4) return 'bar';
      if (y < top || y > bot) return null;
      let slot = -1; for (let k = 0; k < 12; k++) { const sx = m + k * colW + (k >= 6 ? barW : 0); if (x >= sx && x < sx + colW) slot = k; }
      if (slot < 0) return null; return y < top + half ? slot + 12 : 11 - slot;
    };
    A.on(rollB, 'click', () => { if (!me(turn) || dice.length || over) return; roll(); turnStart = { s: bgClone(s), rest: rest.slice() }; if (!firsts().length) { setMsg('Sem jogadas possíveis'); draw(); busy = true; uiState(); return A.after(() => { busy = false; startTurn(1 - turn); }, 1300); } setMsg('Toque numa peça sua'); uiState(); draw(); });
    A.on(undoB, 'click', () => { if (!turnStart || busy) return; s = bgClone(turnStart.s); rest = turnStart.rest.slice(); sel = null; hl = []; setMsg('Toque numa peça sua'); uiState(); draw(); });
    A.on(cv, 'click', e => {
      if (!me(turn) || !dice.length || busy || over) return;
      const r = cv.getBoundingClientRect(), t = hitTest(e.clientX - r.left, e.clientY - r.top); if (t === null) return;
      const F = firsts();
      if (sel !== null) { const mv = F.filter(x => x.f === sel && x.t === t).sort((a, b) => b.d - a.d)[0] || F.find(x => x.f === sel && x.t === t); if (mv) { s = bgApply(s, turn, mv); rest.splice(rest.indexOf(mv.d), 1); mv.hit ? (A.sfx.pop(), A.buzz(30)) : A.sfx.tap(); sel = null; hl = []; return afterPlayerMove(); } }
      if (F.some(x => x.f === t)) { sel = t; hl = [...new Set(F.filter(x => x.f === t).map(x => x.t))]; A.sfx.tap(); if (hl.length === 1 && t !== 'bar' && false) {} draw(); }
      else { sel = null; hl = []; draw(); if (s.bar[turn] && t !== 'bar') A.toast('Primeiro tire a peça da barra'); }
    });
    const pick = A.el('div', 'cpanel', `<h4>Gamão</h4><p>Leve suas 15 peças brancas até o canto de baixo à direita e tire-as do tabuleiro. Peça sozinha pode ser capturada!</p><div class="g-row"><button class="chip" data-d="facil">Fácil</button><button class="chip" data-d="normal">Normal</button></div>`);
    pick.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9;background:rgba(14,10,28,.94);border:1.5px solid #d9b25a;border-radius:20px;padding:16px;text-align:center;width:min(320px,88vw);color:#fff';
    if (A.mode) { bgDiff = ['facil', 'normal', 'dificil'][A.d]; draw(); uiState(); startTurn(0); return; }
    root.appendChild(pick); draw(); uiState();
    pick.onclick = e => { const b = e.target.closest('[data-d]'); if (!b) return; bgDiff = b.dataset.d; pick.remove(); startTurn(0); };
  } });

/* ============================ LUDO ============================ */
const LTRACK = (() => { const t = []; const add = (c, r) => t.push([c, r]);
  for (let c = 1; c <= 5; c++) add(c, 6); for (let r = 5; r >= 0; r--) add(6, r); add(7, 0); add(8, 0); for (let r = 1; r <= 5; r++) add(8, r);
  for (let c = 9; c <= 14; c++) add(c, 6); add(14, 7); add(14, 8); for (let c = 13; c >= 9; c--) add(c, 8); for (let r = 9; r <= 14; r++) add(8, r);
  add(7, 14); add(6, 14); for (let r = 13; r >= 9; r--) add(6, r); for (let c = 5; c >= 0; c--) add(c, 8); add(0, 7); add(0, 6); return t; })();
const LHOME = [[1, 7, 1, 0], [7, 1, 0, 1], [13, 7, -1, 0], [7, 13, 0, -1]]; // início e direção da reta final
const LBASE = [[1.5, 1.5], [10.5, 1.5], [10.5, 10.5], [1.5, 10.5]];
const LCOL = ['#2fbf71', '#ffcc2e', '#3a8dde', '#e8384f'], LNAME = ['Verde', 'Amarelo', 'Azul', 'Vermelho'];
const LSAFE = [0, 8, 13, 21, 26, 34, 39, 47];
R({ id: 'ludo', two: true, name: 'Ludo', emoji: '🎯', color: '#e8384f', cat: 'Tabuleiro', desc: 'Até 4 jogadores', fmt: winFmt,
  start(root, A) {
    const pick = A.el('div', 'g-wrap', `<div class="msg">Ludo</div><p style="color:#cfc6ea;text-align:center;max-width:320px;margin:0">Tire 6 para sair da casa. Leve as 4 peças até o centro. Cair em cima de outra peça manda ela de volta!</p><div class="g-row" style="flex-direction:column;width:min(300px,80vw)"><button class="chip" data-n="1" style="height:48px;justify-content:center">🙂 Você contra 3 robôs</button><button class="chip" data-n="2" style="height:48px;justify-content:center">👥 2 jogadores</button><button class="chip" data-n="3" style="height:48px;justify-content:center">👥 3 jogadores</button><button class="chip" data-n="4" style="height:48px;justify-content:center">👥 4 jogadores</button></div>`);
    root.appendChild(pick);
    A.on(pick, 'click', e => { const b = e.target.closest('[data-n]'); if (!b) return; pick.remove(); go(+b.dataset.n); });
    function go(nh) {
      const { cv, cx, W, H } = A.canvas(root);
      const msg = A.el('div', 'gmsg'); root.appendChild(msg);
      // jogadores ativos (ordem de vez: vermelho, verde, amarelo, azul)
      const order = [3, 0, 1, 2]; let active, human;
      if (nh === 1) { active = [3, 0, 1, 2]; human = [3]; } else if (nh === 2) { active = [3, 1]; human = [3, 1]; } else if (nh === 3) { active = [3, 0, 1]; human = [3, 0, 1]; } else { active = [3, 0, 1, 2]; human = [3, 0, 1, 2]; }
      const pcs = [0, 1, 2, 3].map(() => [-1, -1, -1, -1]); // -1 base, 0..50 pista, 51..55 reta final, 56 chegou
      let turn = 3, die = 0, rolled = false, sixes = 0, busy = false, over = false, finished = [], rollAnim = 0;
      const S = Math.min(W - 12, H - 150), cs = S / 15, ox = (W - S) / 2, oy = 44;
      const cell = (pl, p, k) => {
        if (p < 0) { const [bx, by] = LBASE[pl]; return [bx + (k % 2) * 2 + .5, by + (k >> 1) * 2 + .5]; }
        if (p <= 50) { const [c, r] = LTRACK[(13 * pl + p) % 52]; return [c + .5, r + .5]; }
        if (p <= 55) { const [c, r, dc, dr] = LHOME[pl]; return [c + dc * (p - 51) + .5, r + dr * (p - 51) + .5]; }
        return [7.5 + [-.5, .5, .5, -.5][pl] * .9 + (k % 2 - .5) * .35, 7.5 + [-.5, -.5, .5, .5][pl] * .9 + ((k >> 1) - .5) * .35];
      };
      const absPos = (pl, p) => p >= 0 && p <= 50 ? (13 * pl + p) % 52 : -1;
      const anim = {}; // posição desenhada (para animar)
      const drawBoard = () => {
        cx.clearRect(0, 0, W, H);
        cx.fillStyle = '#fbf7ee'; rr(cx, ox - 4, oy - 4, S + 8, S + 8, 14); cx.fill();
        [[0, 0], [9, 0], [9, 9], [0, 9]].forEach(([c, r], pl) => { cx.fillStyle = LCOL[pl]; rr(cx, ox + c * cs + 2, oy + r * cs + 2, cs * 6 - 4, cs * 6 - 4, 12); cx.fill(); cx.fillStyle = '#fff'; rr(cx, ox + (c + 1) * cs, oy + (r + 1) * cs, cs * 4, cs * 4, 10); cx.fill();
          for (let k = 0; k < 4; k++) { const [x, y] = cell(pl, -1, k); cx.fillStyle = LCOL[pl] + '55'; cx.beginPath(); cx.arc(ox + x * cs, oy + y * cs, cs * .55, 0, 7); cx.fill(); } });
        LTRACK.forEach(([c, r], i) => { const st = [0, 13, 26, 39].indexOf(i); cx.fillStyle = st >= 0 ? LCOL[st] : '#fff'; cx.fillRect(ox + c * cs + .5, oy + r * cs + .5, cs - 1, cs - 1); cx.strokeStyle = '#d9d2c0'; cx.strokeRect(ox + c * cs + .5, oy + r * cs + .5, cs - 1, cs - 1); if (LSAFE.includes(i) && st < 0) { cx.fillStyle = '#c9bfa6'; cx.font = `${cs * .6}px sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('★', ox + (c + .5) * cs, oy + (r + .55) * cs); } });
        LHOME.forEach(([c, r, dc, dr], pl) => { for (let k = 0; k < 5; k++) { cx.fillStyle = LCOL[pl]; cx.fillRect(ox + (c + dc * k) * cs + .5, oy + (r + dr * k) * cs + .5, cs - 1, cs - 1); } });
        const C = [ox + 7.5 * cs, oy + 7.5 * cs]; const tri = (pl, a, b) => { cx.fillStyle = LCOL[pl]; cx.beginPath(); cx.moveTo(C[0], C[1]); cx.lineTo(ox + a[0] * cs, oy + a[1] * cs); cx.lineTo(ox + b[0] * cs, oy + b[1] * cs); cx.fill(); };
        tri(0, [6, 6], [6, 9]); tri(1, [6, 6], [9, 6]); tri(2, [9, 6], [9, 9]); tri(3, [6, 9], [9, 9]);
      };
      const movable = pl => [0, 1, 2, 3].filter(k => { const p = pcs[pl][k]; if (p === 56) return false; if (p < 0) return die === 6; return p + die <= 56; });
      const draw = () => {
        drawBoard();
        const can = rolled && human.includes(turn) && !busy ? movable(turn) : [];
        const t = performance.now() / 300;
        for (const pl of active) for (let k = 0; k < 4; k++) {
          const key = pl * 4 + k, target = cell(pl, pcs[pl][k], k); let a = anim[key] || target.slice(); anim[key] = a;
          // peças na mesma casa ficam um pouco deslocadas
          const same = active.flatMap(q => [0, 1, 2, 3].map(j => [q, j])).filter(([q, j]) => pcs[q][j] >= 0 && pcs[q][j] < 56 && pcs[pl][k] >= 0 && pcs[pl][k] < 56 && cell(q, pcs[q][j], j).join() === target.join());
          const idx = same.findIndex(([q, j]) => q === pl && j === k), off = same.length > 1 ? (idx - (same.length - 1) / 2) * .22 : 0;
          const x = ox + (a[0] + off) * cs, y = oy + a[1] * cs, r = cs * (pcs[pl][k] === 56 ? .26 : .38);
          const glow = can.includes(k) && pl === turn; const bounce = glow ? Math.sin(t * 2 + k) * cs * .08 : 0;
          cx.save(); if (glow) { cx.shadowColor = '#000'; cx.shadowBlur = 8; }
          cx.fillStyle = 'rgba(0,0,0,.25)'; cx.beginPath(); cx.ellipse(x, y + r * .7, r * .8, r * .3, 0, 0, 7); cx.fill();
          const g = cx.createRadialGradient(x - r * .3, y - r * .5 + bounce, r * .1, x, y + bounce, r); g.addColorStop(0, '#fff'); g.addColorStop(.35, LCOL[pl]); g.addColorStop(1, '#00000088');
          cx.fillStyle = g; cx.beginPath(); cx.arc(x, y - r * .2 + bounce, r, 0, 7); cx.fill();
          if (glow) { cx.strokeStyle = '#fff'; cx.lineWidth = 2.5; cx.stroke(); }
          cx.restore();
        }
        // dado
        const ds = 52, dx = W / 2 - ds / 2, dy = oy + S + 18;
        cx.fillStyle = LCOL[turn]; rr(cx, dx - 8, dy - 8, ds + 16, ds + 16, 16); cx.fill();
        const face = rollAnim > 0 ? 1 + ((performance.now() / 60) | 0) % 6 : (die || 6);
        drawDie(cx, dx, dy, ds, face, '#fff', '#2a1d3d', !rolled && !human.includes(turn) ? false : false);
        if (!rolled && human.includes(turn) && !busy && !over) { cx.fillStyle = '#fff'; cx.font = '800 13px Inter'; cx.textAlign = 'center'; cx.fillText('Toque no dado', W / 2, dy + ds + 24); }
      };
      A.loop(dt => { if (rollAnim > 0) rollAnim -= dt; for (const pl of active) for (let k = 0; k < 4; k++) { const key = pl * 4 + k, a = anim[key]; if (!a) continue; const t = cell(pl, pcs[pl][k], k); a[0] += (t[0] - a[0]) * Math.min(1, dt * 18); a[1] += (t[1] - a[1]) * Math.min(1, dt * 18); } draw(); });
      const name = pl => nh === 1 ? (pl === 3 ? 'Você' : LNAME[pl]) : LNAME[pl];
      const setMsg = () => { msg.textContent = over ? msg.textContent : `Vez: ${name(turn)}${human.includes(turn) ? (rolled ? ' — escolha uma peça' : '') : ''}`; msg.style.color = LCOL[turn]; };
      const nextTurn = again => {
        if (over) return;
        if (!again) { sixes = 0; let i = order.indexOf(turn); do { i = (i + 1) % 4; } while (!active.includes(order[i]) || finished.includes(order[i])); turn = order[i]; }
        rolled = false; die = 0; setMsg(); if (!human.includes(turn)) A.after(doRoll, 650);
      };
      const doRoll = () => {
        if (rolled || busy || over) return; busy = true; rollAnim = .5; A.sfx.tone(320, .06, 'square', .04);
        A.after(() => {
          die = 1 + A.ri(6); rolled = true; busy = false; A.sfx.tap();
          if (die === 6) sixes++; if (sixes === 3) { A.toast('Três 6 seguidos: passa a vez'); return A.after(() => nextTurn(false), 700); }
          const mv = movable(turn); setMsg();
          if (!mv.length) { msg.textContent = `${name(turn)} tirou ${die}: sem jogada`; } if (!mv.length) return A.after(() => nextTurn(die === 6 && false), 800);
          if (!human.includes(turn)) A.after(() => move(turn, cpuPick(turn, mv)), 500);
          else if (mv.length === 1 && pcs[turn][mv[0]] >= 0) A.after(() => { if (rolled) move(turn, mv[0]); }, 450);
        }, 500);
      };
      const cpuPick = (pl, mv) => {
        if (Math.random() < [.6, .15, 0][A.d]) return mv[A.ri(mv.length)];
        let best = mv[0], bv = -1e9;
        for (const k of mv) {
          const p = pcs[pl][k], np = p < 0 ? 0 : p + die, ab = absPos(pl, np); let v = np - (p < 0 ? -10 : p);
          if (p < 0) v += 35; if (np === 56) v += 45; if (np > 50 && p <= 50) v += 20;
          if (ab >= 0) { for (const q of active) if (q !== pl) for (let j = 0; j < 4; j++) if (absPos(q, pcs[q][j]) === ab && !LSAFE.includes(ab)) v += 60;
            if (LSAFE.includes(ab)) v += 12;
            for (const q of active) if (q !== pl) for (let j = 0; j < 4; j++) { const qa = absPos(q, pcs[q][j]); if (qa < 0) continue; const dist = (ab - qa + 52) % 52; if (dist >= 1 && dist <= 6 && !LSAFE.includes(ab)) v -= 18; } }
          const ca = absPos(pl, p); if (ca >= 0) for (const q of active) if (q !== pl) for (let j = 0; j < 4; j++) { const qa = absPos(q, pcs[q][j]); if (qa < 0) continue; const dist = (ca - qa + 52) % 52; if (dist >= 1 && dist <= 6 && !LSAFE.includes(ca)) v += 10; }
          v += Math.random() * 3; if (v > bv) { bv = v; best = k; }
        }
        return best;
      };
      const move = (pl, k) => {
        if (!rolled) return; rolled = false; busy = true; const p = pcs[pl][k];
        const steps = p < 0 ? [0] : Array.from({ length: die }, (_, i) => p + i + 1); let i = 0;
        const step = () => {
          pcs[pl][k] = steps[i]; A.sfx.tone(600 + i * 40, .04, 'sine', .05); i++;
          if (i < steps.length) return A.after(step, 140);
          let extra = die === 6; const np = pcs[pl][k], ab = absPos(pl, np);
          if (ab >= 0 && !LSAFE.includes(ab)) for (const q of active) if (q !== pl) for (let j = 0; j < 4; j++) if (absPos(q, pcs[q][j]) === ab) { pcs[q][j] = -1; extra = true; A.sfx.bad(); A.buzz(50); A.toast(`${name(pl)} capturou ${name(q)}!`); }
          if (np === 56) { extra = true; A.sfx.good(); }
          busy = false;
          if (pcs[pl].every(x => x === 56)) {
            finished.push(pl); A.sfx.win();
            const left = active.filter(q => !finished.includes(q));
            if (human.includes(pl) && nh === 1) { over = true; msg.textContent = 'Você venceu! 🎉'; addWin(A); return A.after(() => A.over({ title: 'Você venceu! 🎉', big: '🏆', sub: 'Primeiro a chegar!' }), 900); }
            if (nh === 1 || left.length <= 1) { over = true; msg.textContent = `${name(finished[0])} venceu!`; return A.after(() => A.over({ title: `${name(finished[0])} venceu!`, big: '🏆', sub: nh === 1 ? 'Tente de novo!' : finished.map((q, n) => `${n + 1}º ${name(q)}`).join(' · ') }), 900); }
            return nextTurn(false);
          }
          nextTurn(extra);
        };
        step();
      };
      A.on(cv, 'click', e => {
        if (over || busy || !human.includes(turn)) return;
        const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        if (!rolled) { if (y > oy + S) return doRoll(); return; }
        const mv = movable(turn); let best = -1, bd = 1e9;
        for (const k of mv) { const [cxp, cyp] = anim[turn * 4 + k] || cell(turn, pcs[turn][k], k); const d = Math.hypot(ox + cxp * cs - x, oy + cyp * cs - y); if (d < bd) { bd = d; best = k; } }
        if (best >= 0 && bd < cs * 1.3) move(turn, best);
      });
      setMsg(); if (!human.includes(turn)) A.after(doRoll, 600);
    }
  } });

/* ============================ DOMINÓ ============================ */
const tileHTML = (a, b, d, cls = '', v = false) => `<div class="dmn ${v ? 'v' : ''} ${cls}" style="--d:${d}px"><span>${pipHTML(a)}</span><span>${pipHTML(b)}</span></div>`;
R({ id: 'domino', two: true, name: 'Dominó', emoji: '🁫', color: '#3a2a6a', cat: 'Tabuleiro', desc: 'Contra o dragão ou a 2, até 100', fmt: winFmt,
  start(root, A) {
    const w = A.el('div', 'g-wrap'); w.style.justifyContent = 'space-between'; root.appendChild(w);
    w.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;gap:4px"><div class="tally" id="sc"></div><div class="hand" id="opp"></div></div><div class="chain" id="ch"></div><div style="display:flex;flex-direction:column;align-items:center;gap:6px"><div class="msg" id="m"></div><div class="hand" id="me"></div><div class="g-row" id="act"></div></div>`;
    const $ = s => w.querySelector(s); const GOAL = 100;
    let score = [0, 0], hands, stock, chain, ends, turn, busy, over, pend = null, lastNew = null, starter = 0, veil = false;
    const two = A.mode === '2p', NM = two ? ['Jogador 1', 'Jogador 2'] : ['Você', 'Dragão'], V = () => two ? turn : 0;
    // a 2: passa o celular antes de mostrar as pedras de quem joga
    const handOver = (txt) => { if (!two) return; veil = true; render(); A.pass(NM[turn], () => { veil = false; render(); $('#m').textContent = txt || `Vez do ${NM[turn]}`; }); };
    const dS = Math.max(14, Math.min(22, (root.clientWidth - 40) / 20)), dH = Math.max(22, Math.min(38, (root.clientWidth - 70) / 9.5));
    const deal = () => {
      const all = []; for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) all.push([a, b]); A.shuffle(all);
      hands = [all.splice(0, 7), all.splice(0, 7)]; stock = all; chain = []; ends = null; busy = false; pend = null; lastNew = null;
      // começa quem tem a maior pedra dupla
      let bestD = -1; [0, 1].forEach(p => hands[p].forEach(([a, b]) => { if (a === b && a * 2 > bestD) { bestD = a * 2; starter = p; } }));
      if (bestD < 0) starter = Math.random() < .5 ? 0 : 1;
      turn = starter; render(); if (two) return handOver(`${NM[turn]} começa! Toque numa pedra`); if (turn === 1) { $('#m').textContent = 'O dragão começa…'; A.after(cpu, 900); } else $('#m').textContent = 'Você começa! Toque numa pedra';
    };
    const fits = ([a, b]) => { if (!ends) return ['L']; const o = []; if (a === ends[0] || b === ends[0]) o.push('L'); if (a === ends[1] || b === ends[1]) o.push('R'); return o; };
    const place = (p, t, side) => {
      hands[p] = hands[p].filter(x => x !== t); let [a, b] = t;
      if (!ends) { chain.push([a, b]); ends = [a, b]; }
      else if (side === 'L') { if (b !== ends[0]) [a, b] = [b, a]; chain.unshift([a, b]); ends[0] = a; }
      else { if (a !== ends[1]) [a, b] = [b, a]; chain.push([a, b]); ends[1] = b; }
      lastNew = side === 'L' ? 0 : chain.length - 1; A.sfx.tap(); A.buzz(15);
    };
    const render = () => {
      $('#sc').innerHTML = `<span>${NM[0]}<b>${score[0]}</b></span><span>Monte<b>${stock.length}</b></span><span>${NM[1]}<b>${score[1]}</b></span>`;
      $('#opp').innerHTML = hands[1 - V()].map(() => tileHTML(0, 0, dS * .7, 'back', true)).join('');
      $('#ch').innerHTML = chain.map(([a, b], i) => (i === 0 && pend ? `<button class="chip" data-side="L" style="height:30px">◀</button>` : '') + tileHTML(a, b, dS, i === lastNew ? 'new' : '', a === b) + (i === chain.length - 1 && pend ? `<button class="chip" data-side="R" style="height:30px">▶</button>` : '')).join('');
      const mine = (two || turn === 0) && !busy && !over && !veil;
      $('#me').innerHTML = veil ? hands[V()].map(() => tileHTML(0, 0, dH, 'back', true)).join('') : hands[V()].map((t, i) => tileHTML(t[0], t[1], dH, mine ? (fits(t).length ? 'can' : 'dim') : '', true).replace('class="dmn', `data-t="${i}" class="dmn`)).join('');
      const canPlay = hands[V()].some(t => fits(t).length);
      $('#act').innerHTML = mine && !canPlay ? (stock.length ? `<button class="chip" data-a="buy">🂠 Comprar pedra</button>` : `<button class="chip" data-a="pass">Passar a vez</button>`) : '';
    };
    const endRound = (winner, why) => {
      busy = true; const pts = s => hands[s].reduce((a, [x, y]) => a + x + y, 0);
      let w2 = winner; if (w2 === null) { const p0 = pts(0), p1 = pts(1); w2 = p0 === p1 ? -1 : p0 < p1 ? 0 : 1; }
      let gain = 0; if (w2 >= 0) { gain = pts(1 - w2); score[w2] += Math.max(gain, 1); }
      // mostra a mão do dragão
      $('#opp').innerHTML = hands[1 - V()].map(t => tileHTML(t[0], t[1], dS * .8, '', true)).join('');
      $('#m').textContent = (why ? why + ' · ' : '') + (w2 < 0 ? 'Empate na rodada' : two ? `${NM[w2]} fez +${Math.max(gain, 1)}!` : w2 === 0 ? `Você fez +${Math.max(gain, 1)}!` : `Dragão fez +${Math.max(gain, 1)}`);
      w2 === 0 || two ? A.sfx.good() : A.sfx.bad();
      $('#sc').innerHTML = `<span>${NM[0]}<b>${score[0]}</b></span><span>${NM[1]}<b>${score[1]}</b></span>`;
      if ((score[0] >= GOAL || score[1] >= GOAL) && two) { over = true; const w = score[0] > score[1] ? 0 : 1; A.sfx.win(); return A.after(() => A.over({ title: `${NM[w]} venceu! 🎉`, big: `${score[0]} × ${score[1]}`, sub: `Primeiro a ${GOAL} pontos` }), 1600); }
      if (score[0] >= GOAL || score[1] >= GOAL) { over = true; const won = score[0] > score[1]; if (won) { addWin(A); A.sfx.win(); } return A.after(() => A.over({ title: won ? 'Você venceu! 🎉' : 'O dragão venceu', big: `${score[0]} × ${score[1]}`, sub: `Primeiro a ${GOAL} pontos` }), 1600); }
      A.after(deal, 2400);
    };
    const blocked = () => !stock.length && ![0, 1].some(p => hands[p].some(t => fits(t).length));
    const afterMove = p => {
      if (!hands[p].length) return endRound(p, two ? `${NM[p]} bateu!` : p === 0 ? 'Você bateu!' : 'O dragão bateu');
      if (blocked()) return endRound(null, 'Jogo trancado');
      turn = 1 - p; render(); if (two) return handOver(); if (turn === 1) { $('#m').textContent = 'Vez do dragão…'; A.after(cpu, 750); } else $('#m').textContent = 'Sua vez';
    };
    const cpu = () => {
      if (over) return;
      let opts = []; hands[1].forEach(t => fits(t).forEach(sd => opts.push([t, sd])));
      if (!opts.length) { if (stock.length) { hands[1].push(stock.pop()); A.sfx.tone(300, .05); render(); return A.after(cpu, 380); } $('#m').textContent = 'O dragão passou'; turn = 0; render(); if (blocked()) return endRound(null, 'Jogo trancado'); return; }
      opts.sort((x, y) => (y[0][0] + y[0][1] + (y[0][0] === y[0][1] ? 6 : 0)) - (x[0][0] + x[0][1] + (x[0][0] === x[0][1] ? 6 : 0)));
      const [t, sd] = Math.random() < [.6, .2, 0][A.d] ? opts[A.ri(opts.length)] : opts[0]; place(1, t, sd); afterMove(1);
    };
    A.on(w, 'click', e => {
      if (!(two || turn === 0) || busy || over || veil) return; const P = turn;
      const sd = e.target.closest('[data-side]'); if (sd && pend) { place(P, pend, sd.dataset.side); pend = null; return afterMove(P); }
      const a = e.target.closest('[data-a]');
      if (a) { if (a.dataset.a === 'buy' && stock.length) { hands[P].push(stock.pop()); A.sfx.tap(); render(); } else if (a.dataset.a === 'pass') { $('#m').textContent = `${NM[P]} passou`; turn = 1 - P; render(); if (blocked()) return endRound(null, 'Jogo trancado'); if (two) handOver(); else A.after(cpu, 700); } return; }
      const te = e.target.closest('[data-t]'); if (!te) return; const t = hands[P][+te.dataset.t], f = fits(t);
      if (!f.length) { A.buzz(20); return; }
      if (f.length === 2 && ends[0] !== ends[1]) { pend = t; $('#m').textContent = 'Em qual ponta?'; return render(); }
      pend = null; place(P, t, f[0]); afterMove(P);
    });
    deal();
  } });

/* ============================ BATALHA NAVAL ============================ */
const FLEET = [5, 4, 3, 3, 2], FNAME = ['Porta-aviões', 'Encouraçado', 'Cruzador', 'Submarino', 'Lancha'];
function placeFleet() {
  for (;;) { const g = Array(100).fill(-1); let ok = true;
    FLEET.forEach((L, id) => { if (!ok) return; let tries = 0; for (;;) { if (++tries > 200) { ok = false; return; } const h = Math.random() < .5, r = Math.random() * (h ? 10 : 11 - L) | 0, c = Math.random() * (h ? 11 - L : 10) | 0; const cells = Array.from({ length: L }, (_, k) => (r + (h ? 0 : k)) * 10 + c + (h ? k : 0)); if (cells.every(i => g[i] < 0)) { cells.forEach(i => g[i] = id); return; } } });
    if (ok) return g; }
}
function shipSVG(id, L, vert) {
  const W = L * 100, g = `nv${id}${vert ? 'v' : 'h'}${Math.random() * 1e6 | 0}`;
  const hull = `M14 26 L${W - 92} 16 Q${W - 22} 26 ${W - 6} 50 Q${W - 22} 74 ${W - 92} 84 L14 74 Q6 50 14 26Z`;
  const deck = `M22 32 L${W - 96} 24 Q${W - 34} 32 ${W - 20} 50 Q${W - 34} 68 ${W - 96} 76 L22 68 Q16 50 22 32Z`;
  const tur = (x, dir) => `<g transform="translate(${x} 50)"><rect x="${dir > 0 ? 6 : -44}" y="-7" width="38" height="4.5" rx="2" fill="#2d3239"/><rect x="${dir > 0 ? 6 : -44}" y="2.5" width="38" height="4.5" rx="2" fill="#2d3239"/><circle r="15" fill="url(#t${g})" stroke="#3b4048" stroke-width="2"/><circle r="5" fill="#5b616b"/></g>`;
  let body = '', hc1 = '#9aa3ad', hc2 = '#5d6670', dc = '#7d868f';
  if (id === 0) { // porta-aviões
    hc1 = '#8e97a2'; hc2 = '#535b66';
    body = `<path d="M18 22 L${W - 70} 14 L${W - 20} 34 L${W - 18} 66 L${W - 70} 86 L18 78Z" fill="#3a3f46"/>
      <path d="M30 50 H${W - 40}" stroke="#fff" stroke-width="2.5" stroke-dasharray="14 10" opacity=".85"/>
      <path d="M40 74 L${W * .62} 30" stroke="#ffd23f" stroke-width="2" opacity=".7"/>
      <rect x="${W * .55}" y="16" width="70" height="16" rx="3" fill="#6b737d"/><rect x="${W * .58}" y="12" width="30" height="10" rx="2" fill="#8a929c"/><circle cx="${W * .58 + 40}" cy="18" r="5" fill="#cfd6dd"/>
      ${[0.18, 0.3, 0.42].map(f => `<path transform="translate(${W * f} 64) rotate(-90)" d="M0 -9 L3 -2 L11 2 L11 5 L3 4 L2 9 L5 11 L-5 11 L-2 9 L-3 4 L-11 5 L-11 2 L-3 -2Z" fill="#c9d1d9"/>`).join('')}
      <path d="M${W - 120} 36 l60 -10 M${W - 120} 64 l60 10" stroke="#fff" stroke-width="1.5" opacity=".45"/>`;
  } else if (id === 1) { // encouraçado
    body = `<path d="${deck}" fill="#a8875c"/>${Array.from({ length: L * 6 }, (_, k) => `<path d="M${30 + k * 16} 30 V70" stroke="#8a6c45" stroke-width="1" opacity=".6"/>`).join('')}
      <rect x="${W * .36}" y="34" width="${W * .3}" height="32" rx="5" fill="#7e8790"/><rect x="${W * .42}" y="38" width="${W * .16}" height="24" rx="4" fill="#9aa3ad"/><ellipse cx="${W * .5}" cy="50" rx="11" ry="8" fill="#3a3f46"/><circle cx="${W * .62}" cy="50" r="6" fill="#cfd6dd"/>
      ${tur(W * .2, -1)}${tur(W * .78, 1)}${tur(W * .3, -1)}`;
  } else if (id === 2) { // cruzador
    body = `<path d="${deck}" fill="#86909a"/><rect x="${W * .32}" y="36" width="${W * .28}" height="28" rx="5" fill="#a7b0b9"/><rect x="${W * .5}" y="40" width="${W * .08}" height="20" rx="3" fill="#3b4f6b"/><circle cx="${W * .4}" cy="50" r="7" fill="#596270"/><path d="M${W * .4} 50 l14 -12" stroke="#d8dee4" stroke-width="2"/>
      ${tur(W * .76, 1)}${tur(W * .18, -1)}<circle cx="${W - 40}" cy="50" r="3" fill="#ffd23f"/>`;
  } else if (id === 3) { // submarino
    hc1 = '#4a535e'; hc2 = '#1d2228';
    body = `<path d="M24 36 Q${W / 2} 26 ${W - 30} 40 Q${W - 18} 50 ${W - 30} 60 Q${W / 2} 74 24 64Z" fill="#2c333b"/><rect x="${W * .44}" y="40" width="${W * .18}" height="20" rx="10" fill="#14181d"/><rect x="${W * .5}" y="34" width="6" height="32" rx="2" fill="#14181d"/><path d="M18 50 H4 M14 38 L6 30 M14 62 L6 70" stroke="#14181d" stroke-width="4" stroke-linecap="round"/><circle cx="${W * .53}" cy="50" r="3" fill="#ff5050"/>`;
  } else { // lancha
    hc1 = '#ffffff'; hc2 = '#c9d2dc';
    body = `<path d="${deck}" fill="#eef2f6"/><path d="M28 40 L${W - 60} 36 M28 60 L${W - 60} 64" stroke="#ff7a1a" stroke-width="4"/><rect x="${W * .3}" y="34" width="${W * .32}" height="32" rx="8" fill="#2f6ea8"/><path d="M${W * .62} 34 q18 16 0 32" fill="#9fd4ff" stroke="#2f6ea8" stroke-width="3"/><rect x="${W * .12}" y="40" width="22" height="20" rx="4" fill="#c46a2a"/>`;
  }
  const inner = `<defs><linearGradient id="h${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hc1}"/><stop offset=".5" stop-color="${hc2}"/><stop offset="1" stop-color="${hc1}"/></linearGradient><radialGradient id="t${g}" cx=".35" cy=".35"><stop offset="0" stop-color="#b8c0c9"/><stop offset="1" stop-color="#5b636d"/></radialGradient></defs>
    <path d="M10 30 Q-30 50 10 70" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="5" stroke-linecap="round"/><path d="M${W - 6} 50 L${W + 12} 36 M${W - 6} 50 L${W + 12} 64" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>
    <path d="${hull}" fill="url(#h${g})" stroke="rgba(0,0,0,.35)" stroke-width="2"/>${body}`;
  return vert ? `<svg viewBox="0 0 100 ${W}" preserveAspectRatio="none"><g transform="translate(100 0) rotate(90)">${inner}</g></svg>` : `<svg viewBox="0 0 ${W} 100" preserveAspectRatio="none">${inner}</svg>`;
}
function shipLayer(grid, show) { // show(id) -> '' | 'ok' | 'dead' | 'dead new'
  let o = '<div class="ships">';
  FLEET.forEach((L, id) => { const st = show(id); if (!st) return; const cells = []; grid.forEach((v, i) => v === id && cells.push(i)); if (!cells.length) return; const r = cells[0] / 10 | 0, c = cells[0] % 10, vert = cells.length > 1 && cells[1] - cells[0] === 10;
    const svg = shipSVG(id, L, vert).replace('<svg ', `<svg class="${st === 'ok' ? '' : st}" style="left:${c * 10}%;top:${r * 10}%;width:${vert ? 10 : L * 10}%;height:${vert ? L * 10 : 10}%" `); o += svg; });
  return o + '</div>';
}
R({ id: 'naval', two: true, name: 'Batalha Naval', emoji: '🚢', color: '#1d4f86', cat: 'Tabuleiro', desc: 'Afunde a frota do dragão ou de um amigo', fmt: v => `${v} tiros`,
  start(root, A) {
    const w = A.el('div', 'g-wrap'); w.style.gap = '8px'; root.appendChild(w);
    let mine = placeFleet(), theirs = placeFleet(), shotMe = Array(100).fill(0), shotThem = Array(100).fill(0), phase = 'setup', busy = false, shots = 0, last = -1, lastMine = -1;
    let hunt = []; // fila de alvos do dragão
    const two = A.mode === '2p', NM = ['Jogador 1', 'Jogador 2']; let cp = 0;
    // a 2: cada um vê o próprio mar; troca tudo de lado a cada vez
    const swap = () => { [mine, theirs] = [theirs, mine]; [shotMe, shotThem] = [shotThem, shotMe]; [last, lastMine] = [-1, last]; cp = 1 - cp; };
    const sunk = (g, sh, id) => g.every((v, i) => v !== id || sh[i]);
    const draw = () => {
      const theirSunk = FLEET.map((_, id) => sunk(theirs, shotThem, id)), mySunk = FLEET.map((_, id) => sunk(mine, shotMe, id));
      w.innerHTML = phase === 'setup'
        ? `<div class="msg">${two ? `Frota do ${NM[cp]}` : 'Sua frota'}</div><div class="sea big">${shipLayer(mine, () => 'ok')}${mine.map(() => `<i></i>`).join('')}</div><div class="g-row"><button class="chip" data-a="shuf">🔀 Embaralhar</button><button class="chip" data-a="go" style="background:linear-gradient(180deg,#fbe7a6,#d9b25a);color:#2a1a04;border:0">⚓ Começar batalha</button></div>`
        : `<div class="msg" id="m"></div><div class="sea big" id="enemy">${shipLayer(theirs, id => theirSunk[id] ? (last >= 0 && theirs[last] === id ? 'dead new' : 'dead') : '')}${theirs.map((v, i) => { const s = shotThem[i]; let c = ''; if (s) c = v >= 0 ? (theirSunk[v] ? 'sunk' : 'hit') : 'miss'; return `<i data-i="${i}" class="${c} ${i === last ? 'boom' : ''}"></i>`; }).join('')}</div>
          <div class="fleet">${FLEET.map((L, id) => `<span class="${theirSunk[id] ? 'x' : ''}">${FNAME[id]} ${L}</span>`).join('')}</div>
          <div style="display:flex;gap:10px;align-items:center"><div class="sea mine">${shipLayer(mine, id => mySunk[id] ? 'dead' : 'ok')}${mine.map((v, i) => { const s = shotMe[i]; let c = ''; if (s) c = v >= 0 ? (mySunk[v] ? 'sunk' : 'hit') : 'miss'; return `<i class="${c} ${i === lastMine ? 'boom' : ''}"></i>`; }).join('')}</div><div style="font-size:13px;color:#cfc6ea;max-width:120px">Sua frota<br><b style="color:#fff">${FLEET.length - mySunk.filter(Boolean).length}</b> navios vivos<br>Tiros: <b style="color:#fff">${shots}</b></div></div>`;
    };
    const say = t => { const m = w.querySelector('#m'); if (m) m.textContent = t; };
    const cpuShot = () => {
      let i;
      hunt = hunt.filter(k => !shotMe[k]);
      if (Math.random() < [.65, .25, 0][A.d]) { const fr = [...Array(100).keys()].filter(k => !shotMe[k]); i = fr[A.ri(fr.length)]; }
      else if (hunt.length) i = hunt.shift();
      else { const free = []; for (let k = 0; k < 100; k++) if (!shotMe[k] && ((k / 10 | 0) + k % 10) % 2 === 0) free.push(k); const all = free.length ? free : [...Array(100).keys()].filter(k => !shotMe[k]); i = all[A.ri(all.length)]; }
      shotMe[i] = 1; lastMine = i; const v = mine[i];
      if (v >= 0) {
        A.buzz(60); A.sfx.bad();
        if (sunk(mine, shotMe, v)) { hunt = hunt.filter(k => mine[k] !== v || true).filter(k => { const hitsAlive = mine.some((u, j) => u >= 0 && shotMe[j] && !sunk(mine, shotMe, u)); return hitsAlive; }); if (!mine.some((u, j) => u >= 0 && shotMe[j] && !sunk(mine, shotMe, u))) hunt = []; }
        else { // mira em volta, preferindo a linha dos acertos
          const hits = []; for (let k = 0; k < 100; k++) if (shotMe[k] && mine[k] >= 0 && !sunk(mine, shotMe, mine[k])) hits.push(k);
          const r = i / 10 | 0, c = i % 10; const nb = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([y, x]) => y >= 0 && y < 10 && x >= 0 && x < 10).map(([y, x]) => y * 10 + x).filter(k => !shotMe[k]);
          const lineH = hits.some(k => k !== i && (k / 10 | 0) === r && Math.abs(k % 10 - c) === 1), lineV = hits.some(k => k !== i && k % 10 === c && Math.abs((k / 10 | 0) - r) === 1);
          const pref = nb.filter(k => (lineH && (k / 10 | 0) === r) || (lineV && k % 10 === c));
          hunt = [...pref, ...hunt.filter(k => !pref.includes(k)), ...nb.filter(k => !pref.includes(k) && !hunt.includes(k))];
          if (lineH || lineV) { // estende a linha nas duas pontas
            const line = hits.filter(k => lineH ? (k / 10 | 0) === r : k % 10 === c).sort((a, b) => a - b), st = lineH ? 1 : 10;
            const ends = [line[0] - st, line[line.length - 1] + st].filter(k => k >= 0 && k < 100 && !shotMe[k] && (lineH ? (k / 10 | 0) === r : true));
            hunt = [...ends, ...hunt.filter(k => !ends.includes(k))];
          }
        }
      } else A.sfx.tone(220, .1, 'sine', .05);
      draw();
      if (mine.every((v, k) => v < 0 || shotMe[k])) { phase = 'end'; say('O dragão afundou sua frota 🐉'); return A.after(() => A.over({ title: 'Você perdeu', big: '🐉', sub: 'O dragão afundou sua frota' }), 1200); }
      say(v >= 0 ? (sunk(mine, shotMe, v) ? `O dragão afundou seu ${FNAME[v]}!` : 'O dragão acertou um navio seu!') : 'O dragão errou. Sua vez!');
      busy = false;
    };
    A.on(w, 'click', e => {
      const a = e.target.closest('[data-a]');
      if (a) { if (a.dataset.a === 'shuf') { mine = placeFleet(); A.sfx.tap(); draw(); }
        else if (two && cp === 0 && phase === 'setup' && !w.dataset.p2) { w.dataset.p2 = 1; swap(); A.pass(NM[1], draw, 'Agora o Jogador 2 arruma a frota dele. Não olhe, Jogador 1!'); }
        else if (two) { swap(); phase = 'play'; A.pass(NM[0], () => { draw(); say('Toque no mar do adversário para atirar'); }, 'A batalha vai começar!'); }
        else { phase = 'play'; draw(); say('Toque no mar do dragão para atirar'); } return; }
      const c = e.target.closest('[data-i]'); if (!c || phase !== 'play' || busy) return; const i = +c.dataset.i; if (shotThem[i]) return;
      shotThem[i] = 1; shots++; last = i; lastMine = -1; const v = theirs[i]; busy = true;
      if (v >= 0) { A.sfx.pop(); A.buzz(30); } else A.sfx.tone(260, .08, 'sine', .05);
      draw(); say(v >= 0 ? (sunk(theirs, shotThem, v) ? `Você afundou o ${FNAME[v]}! 💥` : 'Acertou! 🔥') : 'Água…');
      if (theirs.every((u, k) => u < 0 || shotThem[k])) { phase = 'end'; A.sfx.win(); if (two) { say(`${NM[cp]} venceu! 🎉`); return A.after(() => A.over({ title: `${NM[cp]} venceu! 🎉`, big: shots, sub: 'tiros no total da batalha' }), 1100); } say('Você venceu! 🎉'); return A.after(() => A.over({ title: 'Vitória no mar! 🎉', big: shots, sub: 'tiros para afundar tudo', value: shots, lower: true }), 1100); }
      if (two) return A.after(() => { swap(); A.pass(NM[cp], () => { draw(); say(lastMine >= 0 && mine[lastMine] >= 0 ? 'O adversário acertou um navio seu! Sua vez' : 'O adversário errou. Sua vez!'); busy = false; }, 'Hora de atirar no mar do adversário'); }, 1100);
      A.after(cpuShot, 800);
    });
    if (two) A.pass(NM[0], draw, 'Arrume a sua frota sem o Jogador 2 ver'); else draw();
  } });

/* ============================ PONTINHOS ============================ */
let dtMode = 'cpu';
R({ id: 'pontinhos', two: true, name: 'Pontinhos', emoji: '⬜', color: '#7a4ae0', cat: 'Tabuleiro', desc: 'Feche mais quadrados', fmt: winFmt,
  start(root, A) {
    const w = A.el('div', 'g-wrap dots'); root.appendChild(w); const N = 5; // quadrados por lado
    w.innerHTML = `<div class="g-row"><button class="chip" data-m="cpu">Contra o dragão</button><button class="chip" data-m="2p">2 jogadores</button></div><div class="msg"></div><svg viewBox="-6 -6 312 312"></svg><div class="tally"></div>`;
    const svg = w.querySelector('svg'), msg = w.querySelector('.msg'), tl = w.querySelector('.tally'); const G = 300 / N;
    let H, V, box, turn, sc, busy, over, lastL;
    const COL = ['#ff6b8a', '#4cc9f0'];
    const reset = () => { H = Array.from({ length: N + 1 }, () => Array(N).fill(-1)); V = Array.from({ length: N }, () => Array(N + 1).fill(-1)); box = Array.from({ length: N }, () => Array(N).fill(-1)); turn = 0; sc = [0, 0]; busy = false; over = false; lastL = null; w.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === dtMode)); draw(); };
    const sides = (r, c, h = H, v = V) => (h[r][c] >= 0) + (h[r + 1][c] >= 0) + (v[r][c] >= 0) + (v[r][c + 1] >= 0);
    const lines = () => { const o = []; for (let r = 0; r <= N; r++) for (let c = 0; c < N; c++) if (H[r][c] < 0) o.push(['h', r, c]); for (let r = 0; r < N; r++) for (let c = 0; c <= N; c++) if (V[r][c] < 0) o.push(['v', r, c]); return o; };
    const adj = ([t, r, c]) => t === 'h' ? [[r - 1, c], [r, c]].filter(([y]) => y >= 0 && y < N) : [[r, c - 1], [r, c]].filter(([, x]) => x >= 0 && x < N);
    const draw = () => {
      let s = '';
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (box[r][c] >= 0) s += `<rect x="${c * G + 3}" y="${r * G + 3}" width="${G - 6}" height="${G - 6}" rx="8" fill="${COL[box[r][c]]}" opacity=".35"/><text x="${c * G + G / 2}" y="${r * G + G / 2 + 9}" text-anchor="middle" font-size="26" font-weight="800" fill="${COL[box[r][c]]}">${dtMode === 'cpu' ? (box[r][c] ? '🐉' : '★') : box[r][c] + 1}</text>`;
      const ln = (t, r, c) => { const own = (t === 'h' ? H : V)[r][c], x1 = c * G, y1 = r * G, x2 = t === 'h' ? x1 + G : x1, y2 = t === 'h' ? y1 : y1 + G; const isL = lastL && lastL.join() === [t, r, c].join();
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${own >= 0 ? COL[own] : 'rgba(255,255,255,.08)'}" stroke-width="${own >= 0 ? (isL ? 9 : 7) : 5}" stroke-linecap="round"/>${own < 0 ? `<rect data-ln="${t},${r},${c}" x="${t === 'h' ? x1 + 6 : x1 - 14}" y="${t === 'h' ? y1 - 14 : y1 + 6}" width="${t === 'h' ? G - 12 : 28}" height="${t === 'h' ? 28 : G - 12}" fill="transparent"/>` : ''}`; };
      for (let r = 0; r <= N; r++) for (let c = 0; c < N; c++) s += ln('h', r, c); for (let r = 0; r < N; r++) for (let c = 0; c <= N; c++) s += ln('v', r, c);
      for (let r = 0; r <= N; r++) for (let c = 0; c <= N; c++) s += `<circle cx="${c * G}" cy="${r * G}" r="6" fill="#f3dc98"/>`;
      svg.innerHTML = s;
      const n0 = dtMode === 'cpu' ? 'Você ★' : 'Jogador 1', n1 = dtMode === 'cpu' ? 'Dragão 🐉' : 'Jogador 2';
      tl.innerHTML = `<span style="color:${COL[0]}">${n0}<b>${sc[0]}</b></span><span style="color:${COL[1]}">${n1}<b>${sc[1]}</b></span>`;
      if (!over) { msg.textContent = turn === 0 ? (dtMode === 'cpu' ? 'Sua vez' : 'Vez do Jogador 1') : (dtMode === 'cpu' ? 'Vez do dragão…' : 'Vez do Jogador 2'); msg.style.color = COL[turn]; }
    };
    const play = L => {
      const [t, r, c] = L; (t === 'h' ? H : V)[r][c] = turn; lastL = L; let got = 0;
      for (const [y, x] of adj(L)) if (sides(y, x) === 4 && box[y][x] < 0) { box[y][x] = turn; got++; }
      sc[turn] += got; got ? A.sfx.good() : A.sfx.tap();
      if (!lines().length) { over = true; draw(); const t2 = sc[0] === sc[1] ? 'Empate!' : dtMode === 'cpu' ? (sc[0] > sc[1] ? 'Você venceu! 🎉' : 'O dragão venceu 🐉') : `Jogador ${sc[0] > sc[1] ? 1 : 2} venceu!`; msg.textContent = t2; msg.style.color = '#f3dc98'; if (dtMode === 'cpu' && sc[0] > sc[1]) { addWin(A); A.sfx.win(); } return A.after(() => A.over({ title: t2, big: `${sc[0]} × ${sc[1]}`, sub: 'quadrados' }), 900); }
      if (!got) turn = 1 - turn; draw();
      if (dtMode === 'cpu' && turn === 1) { busy = true; A.after(cpu, 420); }
    };
    const cpu = () => {
      busy = false; const L = lines();
      if (Math.random() < [.55, .15, 0][A.d]) return play(L[A.ri(L.length)]);
      const completes = L.filter(l => adj(l).some(([y, x]) => sides(y, x) === 3)); if (completes.length) return play(completes[A.ri(completes.length)]);
      const safe = L.filter(l => adj(l).every(([y, x]) => sides(y, x) < 2)); if (safe.length) return play(safe[A.ri(safe.length)]);
      // dá a menor corrente possível
      let best = L[0], bv = 1e9;
      for (const l of L) { const h = H.map(x => x.slice()), v = V.map(x => x.slice()); const set = ([t, r, c]) => (t === 'h' ? h : v)[r][c] = 1; set(l); let give = 0, again = true;
        while (again) { again = false; for (let r = 0; r < N && !again; r++) for (let c = 0; c < N && !again; c++) if (sides(r, c, h, v) === 3) { give++; if (h[r][c] < 0) h[r][c] = 1; else if (h[r + 1][c] < 0) h[r + 1][c] = 1; else if (v[r][c] < 0) v[r][c] = 1; else v[r][c + 1] = 1; again = true; } }
        if (give < bv) { bv = give; best = l; } }
      play(best);
    };
    A.on(w, 'click', e => {
      const m = e.target.closest('[data-m]'); if (m) { dtMode = m.dataset.m; return reset(); }
      const l = e.target.closest('[data-ln]'); if (!l || busy || over || (dtMode === 'cpu' && turn === 1)) return;
      const [t, r, c] = l.dataset.ln.split(','); play([t, +r, +c]);
    });
    reset();
  } });

/* ============================ YATZY ============================ */
const YCATS = [['Uns', d => d.filter(x => x === 1).length], ['Dois', d => d.filter(x => x === 2).length * 2], ['Três', d => d.filter(x => x === 3).length * 3], ['Quatros', d => d.filter(x => x === 4).length * 4], ['Cincos', d => d.filter(x => x === 5).length * 5], ['Seis', d => d.filter(x => x === 6).length * 6],
  ['Trinca', d => cnt(d).some(c => c >= 3) ? sum(d) : 0], ['Quadra', d => cnt(d).some(c => c >= 4) ? sum(d) : 0], ['Full House', d => { const c = cnt(d).filter(Boolean).sort(); return c.join() === '2,3' ? 25 : 0; }],
  ['Seq. pequena', d => { const s = new Set(d); return [[1, 2, 3, 4], [2, 3, 4, 5], [3, 4, 5, 6]].some(q => q.every(x => s.has(x))) ? 30 : 0; }], ['Seq. grande', d => { const s = [...new Set(d)].sort().join(''); return s === '12345' || s === '23456' ? 40 : 0; }],
  ['Yatzy!', d => cnt(d).some(c => c === 5) ? 50 : 0], ['Chance', d => sum(d)]];
const cnt = d => [1, 2, 3, 4, 5, 6].map(v => d.filter(x => x === v).length), sum = d => d.reduce((a, b) => a + b, 0);
R({ id: 'yatzy', name: 'Yatzy', emoji: '🎲', color: '#c2417a', cat: 'Tabuleiro', desc: 'Dados e combinações',
  start(root, A) {
    const w = A.el('div', 'g-wrap'); root.appendChild(w);
    w.innerHTML = `<div class="ytz"><div class="msg" id="m"></div><div class="ydice" id="d"></div><div class="g-row"><button class="chip" id="roll" style="height:46px;padding:0 26px;font-size:15px;background:linear-gradient(180deg,#fbe7a6,#d9b25a);color:#2a1a04;border:0">🎲 Rolar</button></div><div class="ysheet" id="s"></div><div class="tally" id="t"></div></div>`;
    const $ = s => w.querySelector(s);
    let dice = [1, 1, 1, 1, 1], hold = [0, 0, 0, 0, 0], rolls = 0, score = Array(13).fill(null), rollingMask = [];
    const upper = () => score.slice(0, 6).reduce((a, b) => a + (b || 0), 0), bonus = () => upper() >= 63 ? 35 : 0, total = () => score.reduce((a, b) => a + (b || 0), 0) + bonus();
    const render = () => {
      $('#d').innerHTML = dice.map((v, i) => `<button data-d="${i}" class="${hold[i] ? 'hold' : ''} ${rollingMask[i] ? 'roll' : ''}">${pipHTML(rolls ? v : 0)}</button>`).join('');
      $('#roll').disabled = rolls >= 3; $('#roll').textContent = rolls === 0 ? '🎲 Rolar dados' : rolls < 3 ? `🎲 Rolar de novo (${3 - rolls})` : 'Escolha uma linha';
      $('#s').innerHTML = YCATS.map(([n, f], i) => { const done = score[i] !== null, v = done ? score[i] : rolls ? f(dice) : ''; return `<button data-c="${i}" class="${done ? 'done' : rolls ? 'opt' : ''}"><span>${n}</span><b>${v}</b></button>`; }).join('') + `<button disabled><span>Bônus (63+)</span><b>${bonus() ? 35 : `${upper()}/63`}</b></button>`;
      $('#t').innerHTML = `<span>Total<b>${total()}</b></span><span>Recorde<b>${A.best() ?? 0}</b></span>`;
      $('#m').textContent = rolls === 0 ? 'Role os dados' : rolls < 3 ? 'Toque nos dados para guardar' : 'Marque os pontos em uma linha';
      A.score(total() + ' pts');
    };
    A.on($('#roll'), 'click', () => { if (rolls >= 3) return; rollingMask = hold.map(h => !h); dice = dice.map((v, i) => hold[i] ? v : 1 + A.ri(6)); rolls++; A.sfx.tone(300, .06, 'square', .04); A.after(() => A.sfx.tone(420, .06, 'square', .04), 80); render(); rollingMask = []; if (cnt(dice).includes(5)) A.sfx.win(); });
    A.on(w, 'click', e => {
      const d = e.target.closest('[data-d]'); if (d && rolls && rolls < 3) { hold[+d.dataset.d] ^= 1; A.sfx.tap(); return render(); }
      const c = e.target.closest('[data-c]'); if (!c || !rolls) return; const i = +c.dataset.c; if (score[i] !== null) return;
      score[i] = YCATS[i][1](dice); score[i] ? A.sfx.good() : A.sfx.tap(); rolls = 0; hold = [0, 0, 0, 0, 0]; render();
      if (score.every(x => x !== null)) A.after(() => A.over({ title: 'Fim de jogo!', big: total(), sub: 'pontos', value: total() }), 500);
    });
    render();
  } });
})();
