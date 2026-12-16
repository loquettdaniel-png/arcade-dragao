/* Tabuleiro 2: Damas, Xadrez, Puzzles de Xadrez, Reversi, Mancala */
'use strict';
(() => {
const R = Arcade.register;
const css = document.createElement('style');
css.textContent = `
.bd{position:relative;display:grid;grid-template-columns:repeat(var(--n),1fr);border-radius:12px;overflow:hidden;box-shadow:0 12px 30px rgba(0,0,0,.45),0 0 0 3px rgba(217,178,90,.55);touch-action:manipulation;flex:none}
.bd>i{position:relative;display:block}
.bd.wood>i.lt{background:#f0d9b5}.bd.wood>i.dk{background:#b58863}
.bd.dama>i.lt{background:#f3e3c3}.bd.dama>i.dk{background:#7a4a2a}
.bd.grn>i{background:#1f8a54;box-shadow:inset 0 0 0 .5px rgba(0,0,0,.35)}
.bd>i.sel{box-shadow:inset 0 0 0 999px rgba(255,210,63,.45)}
.bd>i.last{box-shadow:inset 0 0 0 999px rgba(255,226,120,.32)}
.bd>i.chk{background:radial-gradient(circle,#ff3b3b 0,#ff3b3b55 45%,transparent 70%)!important}
.bd>i.mv::after{content:"";position:absolute;inset:36%;border-radius:50%;background:rgba(20,20,40,.35)}
.bd.grn>i.mv::after{background:rgba(255,255,255,.35);inset:40%}
.bd>i.cp::after{content:"";position:absolute;inset:4%;border-radius:50%;border:calc(var(--S) * .008) solid rgba(20,20,40,.4)}
.pcs{position:absolute;inset:0;pointer-events:none}
.pcs b{position:absolute;left:0;top:0;width:calc(100% / var(--n));height:calc(100% / var(--n));display:grid;place-items:center;transition:transform .22s cubic-bezier(.3,.8,.3,1);font-weight:400}
.pcs b.w{color:#fff;text-shadow:0 0 2px #000,0 0 1px #000,0 2px 2px rgba(0,0,0,.5)}
.pcs b.k{color:#1b1424;text-shadow:0 0 2px rgba(255,255,255,.7),0 2px 2px rgba(0,0,0,.35)}
.pcs b.ch{font-size:calc(var(--S) / 8 * .8);line-height:1;font-family:"Segoe UI Symbol","Noto Sans Symbols2","DejaVu Sans",sans-serif}
.disc{width:80%;height:80%;border-radius:50%;display:grid;place-items:center;font-size:calc(var(--S) / var(--n) * .42)}
.disc.w{background:radial-gradient(circle at 35% 30%,#fff,#efe6d2 55%,#c7b89a);box-shadow:0 3px 0 #9c8a68,0 5px 6px rgba(0,0,0,.4);color:#b8892a}
.disc.k{background:radial-gradient(circle at 35% 30%,#ff8a8a,#b3263f 55%,#6e1022);box-shadow:0 3px 0 #4a0a16,0 5px 6px rgba(0,0,0,.4);color:#ffd23f}
.disc.rw{background:radial-gradient(circle at 35% 30%,#fff,#e9e9ee 60%,#b9b9c4);box-shadow:0 2px 3px rgba(0,0,0,.5)}
.disc.rk{background:radial-gradient(circle at 35% 30%,#555,#1a1a1f 60%,#000);box-shadow:0 2px 3px rgba(0,0,0,.5)}
.disc.flip{animation:dflip .35s}
@keyframes dflip{50%{transform:scaleX(0)}}
.disc.new{animation:dpop .25s}
@keyframes dpop{from{transform:scale(.2)}}
.disc.hint{background:transparent;box-shadow:none}
.cpanel2{position:absolute;inset:0;display:grid;place-items:center;background:rgba(0,0,0,.45);z-index:50}
.cpanel2>div{background:#1b1430;border:1.5px solid #d9b25a;border-radius:18px;padding:14px;display:flex;gap:8px}
.cpanel2 button{width:58px;height:58px;border-radius:12px;background:#f0d9b5;font-size:42px;line-height:1;color:#1b1424}
.lives{font-size:18px;letter-spacing:2px}
.kalah{display:grid;grid-template-columns:1fr repeat(6,1.05fr) 1fr;grid-template-rows:1fr 1fr;gap:6px;width:min(96vw,520px);padding:10px;border-radius:22px;background:linear-gradient(180deg,#8a5a2e,#5e3a1a);box-shadow:0 12px 30px rgba(0,0,0,.45),inset 0 2px 0 rgba(255,255,255,.2)}
.kalah button{position:relative;border-radius:999px;background:radial-gradient(circle at 50% 35%,#3a2412,#4f3119 70%);box-shadow:inset 0 4px 8px rgba(0,0,0,.6);aspect-ratio:1/1.15;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:2px;padding:6px;overflow:hidden}
.kalah .st{grid-row:1/3;aspect-ratio:auto}
.kalah .st0{grid-column:8}.kalah .st1{grid-column:1}
.kalah button.can{box-shadow:inset 0 4px 8px rgba(0,0,0,.6),0 0 0 2px #ffd23f}
.kalah button.hit{animation:khit .4s}
@keyframes khit{50%{filter:brightness(1.8)}}
.kalah s{width:9px;height:9px;border-radius:50%;text-decoration:none;box-shadow:inset -1px -1px 2px rgba(0,0,0,.4)}
.kalah em{position:absolute;bottom:2px;left:0;right:0;text-align:center;font:800 12px Inter;font-style:normal;color:#ffe9b0;text-shadow:0 1px 2px #000}
.kalah .st em{font-size:18px;bottom:auto;top:6px}
`;
document.head.appendChild(css);

/* tabuleiro genérico com peças animadas */
function Board(root, A, n, theme, spare = 200) {
  const wrap = A.el('div', 'g-wrap'); root.appendChild(wrap);
  const top = A.el('div', 'g-row'), msg = A.el('div', 'msg'), bot = A.el('div', 'tally');
  const S = Math.floor(Math.min(root.clientWidth - 14, root.clientHeight - spare, 560));
  const bd = A.el('div', 'bd ' + theme); bd.style.cssText = `width:${S}px;height:${S}px;--n:${n};--S:${S}px`;
  bd.innerHTML = Array.from({ length: n * n }, (_, i) => `<i data-i="${i}"></i>`).join('') + '<div class="pcs"></div>';
  wrap.append(top, msg, bd, bot);
  const cells = [...bd.querySelectorAll('i')], layer = bd.querySelector('.pcs');
  const base = cells.map((_, i) => ((i / n | 0) + i % n) % 2 ? 'dk' : 'lt');
  const xy = i => `translate(${(i % n) * 100}%,${(i / n | 0) * 100}%)`;
  return {
    wrap, top, msg, bot, bd, S, cells,
    mark(m) { cells.forEach((c, i) => c.className = base[i] + (m[i] ? ' ' + m[i] : '')); },
    draw(list) {
      layer.innerHTML = list.map(p => `<b class="${p.cls || ''}" style="transform:${xy(p.from ?? p.i)}" data-to="${p.i}">${p.html}</b>`).join('');
      if (list.some(p => p.from !== undefined)) requestAnimationFrame(() => requestAnimationFrame(() => layer.querySelectorAll('b').forEach(e => e.style.transform = xy(+e.dataset.to))));
    },
    chips(groups) { top.innerHTML = groups.map(g => g.map(([k, v, l]) => `<button class="chip" data-${k}="${v}">${l}</button>`).join('')).join('<span style="width:6px"></span>'); },
    press(k, v) { top.querySelectorAll(`[data-${k}]`).forEach(b => b.setAttribute('aria-pressed', b.dataset[k] === String(v))); }
  };
}
const winFmt = v => v + (v === 1 ? ' vitória' : ' vitórias');
const addWin = A => A.record((A.best() || 0) + 1);

/* ======================= DAMAS (regras brasileiras) ======================= */
const DD = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const sg = v => v > 0 ? 1 : v < 0 ? -1 : 0;
function dmMoves(b, side) {
  const caps = [], simple = [];
  for (let i = 0; i < 64; i++) {
    if (sg(b[i]) !== side) continue;
    const r0 = i >> 3, c0 = i & 7, king = Math.abs(b[i]) === 2;
    const at = (r, c) => { const j = r * 8 + c; return j === i ? 0 : b[j]; };
    const inn = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
    const dfs = (r, c, cap, path) => {
      let ext = false;
      for (const [dr, dc] of DD) {
        if (king) {
          let rr = r + dr, cc = c + dc; while (inn(rr, cc) && at(rr, cc) === 0) { rr += dr; cc += dc; }
          if (!inn(rr, cc)) continue; const j = rr * 8 + cc; if (sg(at(rr, cc)) !== -side || cap.includes(j)) continue;
          let lr = rr + dr, lc = cc + dc; while (inn(lr, lc) && at(lr, lc) === 0) { ext = true; dfs(lr, lc, [...cap, j], [...path, lr * 8 + lc]); lr += dr; lc += dc; }
        } else {
          const rr = r + dr, cc = c + dc, lr = r + 2 * dr, lc = c + 2 * dc; if (!inn(lr, lc)) continue; const j = rr * 8 + cc;
          if (sg(at(rr, cc)) === -side && !cap.includes(j) && at(lr, lc) === 0) { ext = true; dfs(lr, lc, [...cap, j], [...path, lr * 8 + lc]); }
        }
      }
      if (!ext && cap.length) caps.push({ f: i, path, cap });
    };
    dfs(r0, c0, [], []);
    for (const [dr, dc] of DD) {
      if (!king && dr !== -side) continue;
      let r = r0 + dr, c = c0 + dc; while (inn(r, c) && b[r * 8 + c] === 0) { simple.push({ f: i, path: [r * 8 + c], cap: [] }); if (!king) break; r += dr; c += dc; }
    }
  }
  if (caps.length) { const mx = Math.max(...caps.map(m => m.cap.length)); return caps.filter(m => m.cap.length === mx); }
  return simple;
}
function dmApply(b, m) { const n = b.slice(), p = n[m.f]; n[m.f] = 0; m.cap.forEach(j => n[j] = 0); const t = m.path[m.path.length - 1]; n[t] = (p === 1 && t < 8) || (p === -1 && t >= 56) ? p * 2 : p; return n; }
function dmEval(b) { let s = 0; for (let i = 0; i < 64; i++) { const v = b[i]; if (!v) continue; const r = i >> 3, c = i & 7; const ctr = (c > 1 && c < 6 ? 4 : 0); if (v === 1) s += 100 + (7 - r) * 4 + ctr; else if (v === -1) s -= 100 + r * 4 + ctr; else s += v > 0 ? 330 : -330; } return s; }
function dmSearch(b, side, d, a, bt) {
  const ms = dmMoves(b, side); if (!ms.length) return -100000 - d; if (d === 0 && !ms[0].cap.length) return side * dmEval(b);
  for (const m of ms) { const v = -dmSearch(dmApply(b, m), -side, Math.max(0, d - 1), -bt, -a); if (v >= bt) return bt; if (v > a) a = v; } return a;
}
let dmMode = 'cpu', dmLv = 'medio';
R({ id: 'damas', two: true, name: 'Damas', emoji: '⛀', color: '#8a4a22', cat: 'Tabuleiro', desc: 'Regras brasileiras', fmt: winFmt,
  start(root, A) {
    const B = Board(root, A, 8, 'dama', 230);
    B.chips([[['m', 'cpu', 'Contra o dragão'], ['m', '2p', '2 jogadores']], [['l', 'facil', 'Fácil'], ['l', 'medio', 'Médio'], ['l', 'dificil', 'Difícil']]]);
    let b, turn, sel, moves, last, busy, over, quiet, hist;
    const reset = () => {
      b = Array(64).fill(0); for (let i = 0; i < 64; i++) if (((i >> 3) + (i & 7)) % 2) { if (i < 24) b[i] = -1; else if (i >= 40) b[i] = 1; }
      turn = 1; sel = -1; last = null; busy = false; over = false; quiet = 0; hist = []; B.press('m', dmMode); B.press('l', dmLv);
      B.top.querySelectorAll('[data-l]').forEach(x => x.style.display = dmMode === 'cpu' ? '' : 'none'); render();
    };
    const render = (anim) => {
      moves = dmMoves(b, turn); const mk = {};
      if (last) { mk[last.f] = 'last'; mk[last.path[last.path.length - 1]] = 'last'; }
      const mine = !busy && (dmMode === '2p' || turn === 1);
      if (mine && sel >= 0) { mk[sel] = 'sel'; moves.filter(m => m.f === sel).forEach(m => mk[m.path[m.path.length - 1]] = 'mv'); }
      else if (mine && moves[0]?.cap.length) new Set(moves.map(m => m.f)).forEach(f => mk[f] = 'sel');
      B.mark(mk);
      B.draw(b.map((v, i) => v ? { i, from: anim && anim.t === i ? anim.f : undefined, html: `<div class="disc ${v > 0 ? 'w' : 'k'}">${Math.abs(v) === 2 ? '♛' : ''}</div>` } : null).filter(Boolean));
      const cw = b.filter(v => v > 0).length, ck = b.filter(v => v < 0).length;
      B.bot.innerHTML = `<span>⚪ Brancas<b>${cw}</b></span><span>🔴 Vermelhas<b>${ck}</b></span>`;
      if (!over) B.msg.textContent = dmMode === 'cpu' ? (turn === 1 ? (moves[0]?.cap.length ? 'Captura obrigatória!' : 'Sua vez') : 'O dragão está pensando…') : `Vez das ${turn === 1 ? 'brancas' : 'vermelhas'}${moves[0]?.cap.length ? ' · capture!' : ''}`;
    };
    const play = m => {
      busy = true; hist.push(b.slice()); const steps = [m.f, ...m.path]; let k = 0; const p = b[m.f];
      const stepAnim = () => {
        const nb = b.slice(); nb[m.f] = 0; nb[steps[k]] = 0; m.cap.slice(0, k).forEach(j => nb[j] = 0); nb[steps[k + 1]] = p;
        const save = b; b = nb; render({ f: steps[k], t: steps[k + 1] }); b = save; m.cap.length ? A.sfx.pop() : A.sfx.tap(); k++;
        if (k < steps.length - 1) A.after(stepAnim, 260); else A.after(finish, 240);
      };
      const finish = () => {
        b = dmApply(b, m); last = m; quiet = m.cap.length || Math.abs(p) === 1 ? 0 : quiet + 1; turn = -turn; sel = -1; busy = false; render();
        const ms = dmMoves(b, turn);
        if (!ms.length) return end(-turn);
        if (quiet >= 40) return end(0);
        if (dmMode === 'cpu' && turn === -1) A.after(cpu, 380);
      };
      stepAnim();
    };
    const end = w => {
      over = true; B.msg.textContent = w === 0 ? 'Empate!' : dmMode === 'cpu' ? (w === 1 ? 'Você venceu! 🎉' : 'O dragão venceu 🐉') : `${w === 1 ? 'Brancas' : 'Vermelhas'} venceram!`;
      if (dmMode === 'cpu' && w === 1) { A.sfx.win(); addWin(A); } else if (w === -1 && dmMode === 'cpu') A.sfx.bad(); else A.sfx.win();
      A.after(() => A.over({ title: B.msg.textContent, big: w === 1 ? '🏆' : w === -1 ? (dmMode === 'cpu' ? '🐉' : '🏆') : '🤝', sub: 'Jogar de novo?' }), 900);
    };
    const cpu = () => {
      const ms = dmMoves(b, -1); if (!ms.length) return;
      const depth = { facil: 1, medio: 3, dificil: 6 }[dmLv]; let best = ms[0], bv = -Infinity;
      for (const m of A.shuffle(ms.slice())) { const v = -dmSearch(dmApply(b, m), 1, depth, -Infinity, Infinity) + (dmLv === 'facil' ? Math.random() * 120 : 0); if (v > bv) { bv = v; best = m; } }
      play(best);
    };
    A.on(B.wrap, 'click', e => {
      const m = e.target.closest('[data-m]'), l = e.target.closest('[data-l]');
      if (m) { dmMode = m.dataset.m; return reset(); } if (l) { dmLv = l.dataset.l; return reset(); }
      const c = e.target.closest('[data-i]'); if (!c || busy || over || (dmMode === 'cpu' && turn !== 1)) return; const i = +c.dataset.i;
      const mv = moves.find(x => x.f === sel && x.path[x.path.length - 1] === i);
      if (mv) return play(mv);
      if (moves.some(x => x.f === i)) { sel = i; A.sfx.tap(); render(); }
      else if (sg(b[i]) === turn) { A.buzz(20); B.msg.textContent = moves[0]?.cap.length ? 'Você precisa capturar (o máximo de peças)!' : 'Essa peça não pode andar'; }
    });
    reset();
  } });

/* ======================= XADREZ ======================= */
function chessCore(G) {
  const KN = [-21, -19, -12, -8, 8, 12, 19, 21], BD = [-11, -9, 9, 11], RD = [-10, -1, 1, 10], QD = BD.concat(RD);
  const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  const isW = p => p >= 'A' && p <= 'Z', low = p => p.toLowerCase();
  const PST = {
    p: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
    n: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
    b: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
    r: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
    q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
    k: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
    e: [-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50]
  };
  G.fen = f => { const [pos, side, cas, ep] = f.split(' '); const b = Array(120).fill(' '); for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) b[21 + r * 10 + c] = '.'; let r = 0, c = 0; for (const ch of pos) { if (ch === '/') { r++; c = 0; } else if (/\d/.test(ch)) c += +ch; else { b[21 + r * 10 + c] = ch; c++; } } return { b, w: side === 'w', cas: cas === '-' ? '' : cas, ep: ep && ep !== '-' ? 21 + (8 - +ep[1]) * 10 + ep.charCodeAt(0) - 97 : 0, hm: 0 }; };
  const attacked = G.attacked = (b, s, byW) => {
    if (byW) { if (b[s + 9] === 'P' || b[s + 11] === 'P') return true; } else if (b[s - 9] === 'p' || b[s - 11] === 'p') return true;
    const n = byW ? 'N' : 'n', bb = byW ? 'B' : 'b', rr = byW ? 'R' : 'r', qq = byW ? 'Q' : 'q', kk = byW ? 'K' : 'k';
    for (const d of KN) if (b[s + d] === n) return true;
    for (const d of QD) if (b[s + d] === kk) return true;
    for (const d of BD) { let t = s + d; while (b[t] === '.') t += d; if (b[t] === bb || b[t] === qq) return true; }
    for (const d of RD) { let t = s + d; while (b[t] === '.') t += d; if (b[t] === rr || b[t] === qq) return true; }
    return false;
  };
  const gen = G.gen = (st, capsOnly) => {
    const b = st.b, w = st.w, ms = [];
    for (let s = 21; s < 99; s++) {
      const p = b[s]; if (p === '.' || p === ' ' || isW(p) !== w) continue; const t = low(p);
      if (t === 'p') {
        const d = w ? -10 : 10, row = (s - 21) / 10 | 0, start = w ? 6 : 1, last = w ? 0 : 7;
        const add = (to, cap) => { if (((to - 21) / 10 | 0) === last) for (const pr of 'qrbn') ms.push({ f: s, t: to, c: cap, pr: w ? pr.toUpperCase() : pr }); else ms.push({ f: s, t: to, c: cap }); };
        if (b[s + d] === '.' && (!capsOnly || ((s + d - 21) / 10 | 0) === last)) { add(s + d, '.'); if (!capsOnly && row === start && b[s + 2 * d] === '.') ms.push({ f: s, t: s + 2 * d, c: '.', fl: '2' }); }
        for (const to of [s + d - 1, s + d + 1]) { const q = b[to]; if (q !== '.' && q !== ' ' && isW(q) !== w) add(to, q); else if (to === st.ep && q === '.') ms.push({ f: s, t: to, c: w ? 'p' : 'P', fl: 'ep' }); }
      } else {
        const dirs = t === 'n' ? KN : t === 'b' ? BD : t === 'r' ? RD : QD, slide = t === 'b' || t === 'r' || t === 'q';
        for (const d of dirs) { let to = s + d; for (;;) { const q = b[to]; if (q === ' ') break; if (q === '.') { if (!capsOnly) ms.push({ f: s, t: to, c: '.' }); } else { if (isW(q) !== w) ms.push({ f: s, t: to, c: q }); break; } if (!slide) break; to += d; } }
        if (t === 'k' && !capsOnly) {
          const K = w ? 95 : 25, R = w ? 'R' : 'r', cs = st.cas;
          if (s === K && cs.includes(w ? 'K' : 'k') && b[K + 1] === '.' && b[K + 2] === '.' && b[K + 3] === R && !attacked(b, K, !w) && !attacked(b, K + 1, !w) && !attacked(b, K + 2, !w)) ms.push({ f: K, t: K + 2, c: '.', fl: 'K' });
          if (s === K && cs.includes(w ? 'Q' : 'q') && b[K - 1] === '.' && b[K - 2] === '.' && b[K - 3] === '.' && b[K - 4] === R && !attacked(b, K, !w) && !attacked(b, K - 1, !w) && !attacked(b, K - 2, !w)) ms.push({ f: K, t: K - 2, c: '.', fl: 'Q' });
        }
      }
    }
    return ms;
  };
  const make = G.make = (st, m) => {
    const b = st.b.slice(), p = b[m.f]; b[m.t] = m.pr || p; b[m.f] = '.';
    if (m.fl === 'ep') b[m.t + (st.w ? 10 : -10)] = '.';
    if (m.fl === 'K') { b[m.f + 3] = '.'; b[m.f + 1] = st.w ? 'R' : 'r'; }
    if (m.fl === 'Q') { b[m.f - 4] = '.'; b[m.f - 1] = st.w ? 'R' : 'r'; }
    let cas = st.cas; if (cas) for (const [q, r] of [[95, 'KQ'], [98, 'K'], [91, 'Q'], [25, 'kq'], [28, 'k'], [21, 'q']]) if (m.f === q || m.t === q) for (const ch of r) cas = cas.replace(ch, '');
    return { b, w: !st.w, cas, ep: m.fl === '2' ? (m.f + m.t) / 2 : 0, hm: low(p) === 'p' || m.c !== '.' ? 0 : st.hm + 1 };
  };
  const kingOk = (n, wMoved) => !attacked(n.b, n.b.indexOf(wMoved ? 'K' : 'k'), !wMoved);
  G.legal = st => gen(st).filter(m => kingOk(make(st, m), st.w));
  const inCheck = G.inCheck = st => attacked(st.b, st.b.indexOf(st.w ? 'K' : 'k'), !st.w);
  const evalS = st => {
    const b = st.b; let s = 0, mat = 0;
    for (let i = 21; i < 99; i++) { const p = b[i]; if (p !== '.' && p !== ' ' && low(p) !== 'p' && low(p) !== 'k') mat += VAL[low(p)]; }
    const endg = mat < 2600;
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const p = b[21 + r * 10 + c]; if (p === '.') continue; let t = low(p); const tb = t === 'k' && endg ? 'e' : t; if (isW(p)) s += VAL[t] + PST[tb][r * 8 + c]; else s -= VAL[t] + PST[tb][(7 - r) * 8 + c]; }
    return st.w ? s : -s;
  };
  const mvv = (b, m) => (m.c !== '.' ? VAL[low(m.c)] * 10 - VAL[low(b[m.f])] / 10 + 1000 : 0) + (m.pr ? 800 : 0);
  let nodes = 0, deadline = 0, stop = false;
  const qs = (st, a, bt, qd) => {
    const sp = evalS(st); if (sp >= bt) return bt; if (sp > a) a = sp; if (qd > 6) return a;
    const ms = gen(st, true); ms.sort((x, y) => mvv(st.b, y) - mvv(st.b, x));
    for (const m of ms) { const n = make(st, m); if (!kingOk(n, st.w)) continue; const v = -qs(n, -bt, -a, qd + 1); if (v >= bt) return bt; if (v > a) a = v; }
    return a;
  };
  const ab = (st, d, a, bt, ply) => {
    if ((++nodes & 1023) === 0 && Date.now() > deadline) stop = true; if (stop) return 0;
    if (st.hm >= 100) return 0;
    const chk = inCheck(st); if (chk) d++;
    if (d <= 0) return qs(st, a, bt, 0);
    const ms = gen(st); ms.sort((x, y) => mvv(st.b, y) - mvv(st.b, x)); let any = false;
    for (const m of ms) { const n = make(st, m); if (!kingOk(n, st.w)) continue; any = true; const v = -ab(n, d - 1, -bt, -a, ply + 1); if (stop) return 0; if (v >= bt) return bt; if (v > a) a = v; }
    if (!any) return chk ? -100000 + ply : 0;
    return a;
  };
  G.best = (st, lv) => {
    const ms = G.legal(st); if (!ms.length) return null;
    deadline = Date.now() + (lv === 'dificil' ? 1400 : 700); stop = false; nodes = 0;
    if (lv === 'facil') { let bv = -1e9, bm = ms[0]; for (const m of ms) { const v = -ab(make(st, m), 0, -1e9, 1e9, 1) + Math.random() * 180; if (v > bv) { bv = v; bm = m; } } return bm; }
    for (let i = ms.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [ms[i], ms[j]] = [ms[j], ms[i]]; }
    const maxD = lv === 'medio' ? 2 : 6;
    let best = ms[0], order = ms.slice().sort((x, y) => mvv(st.b, y) - mvv(st.b, x));
    for (let d = 1; d <= maxD; d++) {
      let a = -1e9, bm = null; const scored = [];
      for (const m of order) { const v = -ab(make(st, m), d - 1, -1e9, -a, 1); if (stop) break; scored.push([v, m]); if (v > a) { a = v; bm = m; } }
      if (bm) best = bm;
      if (stop || a > 90000) break; order = scored.sort((x, y) => y[0] - x[0]).map(x => x[1]).concat(order.filter(m => !scored.some(s => s[1] === m)));
    }
    return best;
  };
  return G;
}
const CE = chessCore({});
let chessWorker = null;
const getWorker = () => chessWorker || (chessWorker = new Worker(URL.createObjectURL(new Blob([`const E=(${chessCore})({});onmessage=e=>postMessage(E.best(e.data.st,e.data.lv))`], { type: 'text/javascript' }))));
const GL = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
const glyph = p => GL[p.toLowerCase()] + '︎';
const s120 = i => 21 + (i >> 3) * 10 + (i & 7), s64 = s => ((s - 21) / 10 | 0) * 8 + (s - 21) % 10;
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

function chessBoardUI(B, getSt, getLast) {
  return (sel, targets, anim) => {
    const st = getSt(), mk = {}, last = getLast();
    if (last) { mk[s64(last.f)] = 'last'; mk[s64(last.t)] = 'last'; }
    if (sel) { mk[s64(sel)] = 'sel'; targets.forEach(m => mk[s64(m.t)] = m.c !== '.' ? 'cp' : 'mv'); }
    if (CE.inCheck(st)) mk[s64(st.b.indexOf(st.w ? 'K' : 'k'))] = 'chk';
    B.mark(mk);
    const L = []; for (let i = 0; i < 64; i++) { const p = st.b[s120(i)]; if (p !== '.') L.push({ i, html: glyph(p), cls: 'ch ' + (p < 'a' ? 'w' : 'k'), from: anim && anim.t === s120(i) ? s64(anim.f) : undefined }); }
    B.draw(L);
  };
}
function promoAsk(B, A, w, cb) {
  const p = A.el('div', 'cpanel2', `<div>${'qrbn'.split('').map(x => `<button data-p="${x}">${glyph(x)}</button>`).join('')}</div>`);
  B.bd.appendChild(p); p.onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; p.remove(); cb(w ? b.dataset.p.toUpperCase() : b.dataset.p); };
}

let chMode = 'cpu', chLv = 'medio';
R({ id: 'xadrez', two: true, name: 'Xadrez', emoji: '♞', color: '#6b4a2a', cat: 'Tabuleiro', desc: 'Contra o dragão ou a 2', fmt: winFmt,
  start(root, A) {
    const B = Board(root, A, 8, 'wood', 230);
    B.chips([[['m', 'cpu', 'Contra o dragão'], ['m', '2p', '2 jogadores']], [['l', 'facil', 'Fácil'], ['l', 'medio', 'Médio'], ['l', 'dificil', 'Difícil']]]);
    const undoB = A.el('button', 'chip', '↶ Desfazer'); B.wrap.appendChild(undoB);
    let st, sel, legal, last, hist, busy, over, reps, token = 0;
    const draw = chessBoardUI(B, () => st, () => last);
    const key = s => s.b.join('') + s.w + s.cas + s.ep;
    const reset = () => { st = CE.fen(START); sel = 0; last = null; hist = []; busy = false; over = false; reps = {}; token++; B.press('m', chMode); B.press('l', chLv); B.top.querySelectorAll('[data-l]').forEach(x => x.style.display = chMode === 'cpu' ? '' : 'none'); upd(); };
    const capt = () => { const cnt = s => [...st.b].filter(x => x === s).length, full = { p: 8, n: 2, b: 2, r: 2, q: 1 }; let w = '', k = ''; for (const t of 'qrbnp') { w += glyph(t).repeat(Math.max(0, full[t] - cnt(t))); k += glyph(t).repeat(Math.max(0, full[t] - cnt(t.toUpperCase()))); } return [k, w]; };
    const upd = anim => {
      legal = CE.legal(st); draw(sel, sel ? legal.filter(m => m.f === sel) : [], anim);
      const [lostW, lostB] = capt(); B.bot.innerHTML = `<span style="font-size:18px;color:#fff">${lostB || '&nbsp;'}</span><span style="font-size:18px;color:#bbb">${lostW || '&nbsp;'}</span>`;
      if (over) return;
      const chk = CE.inCheck(st), who = chMode === 'cpu' ? (st.w ? 'Sua vez' : 'O dragão está pensando…') : `Vez das ${st.w ? 'brancas' : 'pretas'}`;
      B.msg.textContent = (chk ? 'Xeque! ' : '') + who;
    };
    const end = (txt, wWin) => {
      over = true; B.msg.textContent = txt;
      if (chMode === 'cpu' && wWin === true) { addWin(A); A.sfx.win(); } else if (chMode === 'cpu' && wWin === false) A.sfx.bad(); else A.sfx.tone(440, .3);
      A.after(() => A.over({ title: txt, big: wWin === null ? '🤝' : chMode === 'cpu' ? (wWin ? '🏆' : '🐉') : '♚', sub: 'Jogar de novo?' }), 1100);
    };
    const insufficient = () => { const pcs = st.b.filter(x => x !== '.' && x !== ' ' && x.toLowerCase() !== 'k'); return pcs.length === 0 || (pcs.length === 1 && 'nNbB'.includes(pcs[0])); };
    const doMove = m => {
      hist.push({ st, last, reps: { ...reps } }); const cap = m.c !== '.';
      st = CE.make(st, m); last = m; sel = 0; const k = key(st); reps[k] = (reps[k] || 0) + 1;
      cap ? A.sfx.pop() : A.sfx.tap(); upd(m);
      if (!legal.length) { if (CE.inCheck(st)) { const whiteWon = !st.w; return end(chMode === 'cpu' ? (whiteWon ? 'Xeque-mate! Você venceu 🎉' : 'Xeque-mate! O dragão venceu') : `Xeque-mate! ${whiteWon ? 'Brancas' : 'Pretas'} vencem`, chMode === 'cpu' ? whiteWon : true); } return end('Afogamento: empate', null); }
      if (st.hm >= 100) return end('Empate (50 lances)', null);
      if (reps[k] >= 3) return end('Empate por repetição', null);
      if (insufficient()) return end('Empate: material insuficiente', null);
      if (CE.inCheck(st)) A.buzz(30);
      if (chMode === 'cpu' && !st.w) cpu();
    };
    const cpu = () => {
      busy = true; const tk = token, t0 = Date.now();
      const w = getWorker(); w.onmessage = e => { if (tk !== token) return; const m = e.data; A.after(() => { if (tk !== token) return; busy = false; if (m) doMove(legal.find(x => x.f === m.f && x.t === m.t && x.pr === m.pr) || m); }, Math.max(0, 450 - (Date.now() - t0))); };
      w.postMessage({ st, lv: chLv });
    };
    A.on(undoB, 'click', () => { if (busy || !hist.length) return; let h = hist.pop(); if (chMode === 'cpu' && !h.st.w && hist.length) h = hist.pop(); st = h.st; last = h.last; reps = h.reps; over = false; sel = 0; token++; upd(); });
    A.on(B.wrap, 'click', e => {
      const m = e.target.closest('[data-m]'), l = e.target.closest('[data-l]');
      if (m) { chMode = m.dataset.m; return reset(); } if (l) { chLv = l.dataset.l; return reset(); }
      const c = e.target.closest('[data-i]'); if (!c || busy || over || (chMode === 'cpu' && !st.w)) return;
      const s = s120(+c.dataset.i), p = st.b[s];
      const opts = legal.filter(x => x.f === sel && x.t === s);
      if (opts.length) { if (opts.length > 1) return promoAsk(B, A, st.w, pr => doMove(opts.find(x => x.pr === pr))); return doMove(opts[0]); }
      if (p !== '.' && (p < 'a') === st.w) { sel = sel === s ? 0 : s; A.sfx.tap(); upd(); } else if (sel) { sel = 0; upd(); }
    });
    reset();
  } });

/* ======================= PUZZLES DE XADREZ (mate em 1, gerados na hora) ======================= */
function makeMate1() {
  const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  for (let tries = 0; tries < 40000; tries++) {
    const b = Array(120).fill(' '); for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) b[21 + r * 10 + c] = '.';
    const free = () => { for (;;) { const s = 21 + (Math.random() * 8 | 0) * 10 + (Math.random() * 8 | 0); if (b[s] === '.') return s; } };
    const bk = 21 + (Math.random() < .7 ? (Math.random() * 2 | 0) * 10 : (Math.random() * 8 | 0) * 10) + (Math.random() * 8 | 0); b[bk] = 'k';
    const wk = free(); if (Math.abs(((wk - 21) / 10 | 0) - ((bk - 21) / 10 | 0)) < 2 && Math.abs((wk - 21) % 10 - (bk - 21) % 10) < 2) continue; b[wk] = 'K';
    const nw = 2 + (Math.random() * 3 | 0), nb = 1 + (Math.random() * 4 | 0);
    let bad = false; const W = shuf(['Q', 'R', 'R', 'B', 'B', 'N', 'N', 'P', 'P', 'P']), K = shuf(['q', 'r', 'r', 'b', 'n', 'p', 'p', 'p', 'p']);
    for (let i = 0; i < nw; i++) { const p = W[i], s = free(); if (p === 'P' && (s < 41 || s > 88)) { bad = true; break; } b[s] = p; }
    for (let i = 0; i < nb; i++) { const p = K[i], s = free(); if (p === 'p' && (s < 31 || s > 78)) { bad = true; break; } b[s] = p; }
    if (bad) continue;
    const st = { b, w: true, cas: '', ep: 0, hm: 0 };
    if (CE.attacked(b, bk, true) || CE.attacked(b, wk, false)) continue;
    const L = CE.legal(st); if (L.length < 10) continue;
    if (!CE.legal({ ...st, w: false }).length) continue;
    const mates = L.filter(m => { const n = CE.make(st, m); return CE.inCheck(n) && !CE.legal(n).length; });
    if (mates.length !== 1) continue;
    const mt = mates[0]; if (mt.pr && mt.pr !== 'Q') continue;
    return st;
  }
  return CE.fen('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1');
}
R({ id: 'xpuzzle', name: 'Puzzles de Xadrez', emoji: '🧩', color: '#3f6b2a', cat: 'Quebra-cabeça', desc: 'Ache o xeque-mate', fmt: v => v + ' seguidos',
  start(root, A) {
    const B = Board(root, A, 8, 'wood', 210);
    let st, sel = 0, legal, last = null, solved = 0, lives = [5, 3, 1][A.d], busy = false;
    const draw = chessBoardUI(B, () => st, () => last);
    const upd = anim => { legal = CE.legal(st); draw(sel, sel ? legal.filter(m => m.f === sel) : [], anim); B.bot.innerHTML = `<span>Resolvidos<b>${solved}</b></span><span class="lives">${'❤️'.repeat(lives)}${'🖤'.repeat([5, 3, 1][A.d] - lives)}</span>`; A.score(solved + ' ✔'); };
    const next = () => { st = makeMate1(); last = null; sel = 0; busy = false; B.msg.textContent = 'Brancas jogam e dão mate em 1'; upd(); };
    A.on(B.wrap, 'click', e => {
      const c = e.target.closest('[data-i]'); if (!c || busy) return; const s = s120(+c.dataset.i), p = st.b[s];
      const m = legal.find(x => x.f === sel && x.t === s && (!x.pr || x.pr === 'Q'));
      if (m) {
        const prev = st; st = CE.make(st, m); last = m; sel = 0; upd(m); busy = true;
        if (CE.inCheck(st) && !CE.legal(st).length) { solved++; A.sfx.win(); B.msg.textContent = 'Xeque-mate! ✔'; A.after(next, 1000); }
        else { lives--; A.sfx.bad(); A.buzz(60); B.msg.textContent = lives ? 'Não é mate… tente de novo' : 'Acabaram as vidas'; A.after(() => { if (!lives) return A.over({ title: 'Fim da sequência', big: solved, sub: solved === 1 ? 'puzzle resolvido' : 'puzzles resolvidos', value: solved }); st = prev; last = null; busy = false; upd(); }, 900); }
        return;
      }
      if (p !== '.' && p < 'a') { sel = sel === s ? 0 : s; A.sfx.tap(); upd(); } else if (sel) { sel = 0; upd(); }
    });
    next();
  } });

/* ======================= REVERSI ======================= */
const RW8 = [100, -20, 10, 5, 5, 10, -20, 100, -20, -50, -2, -2, -2, -2, -50, -20, 10, -2, 1, 1, 1, 1, -2, 10, 5, -2, 1, 0, 0, 1, -2, 5, 5, -2, 1, 0, 0, 1, -2, 5, 10, -2, 1, 1, 1, 1, -2, 10, -20, -50, -2, -2, -2, -2, -50, -20, 100, -20, 10, 5, 5, 10, -20, 100];
const D8 = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
function rvFlips(b, i, p) { if (b[i]) return []; const r0 = i >> 3, c0 = i & 7, out = []; for (const [dr, dc] of D8) { const line = []; let r = r0 + dr, c = c0 + dc; while (r >= 0 && r < 8 && c >= 0 && c < 8 && b[r * 8 + c] === -p) { line.push(r * 8 + c); r += dr; c += dc; } if (line.length && r >= 0 && r < 8 && c >= 0 && c < 8 && b[r * 8 + c] === p) out.push(...line); } return out; }
const rvMoves = (b, p) => { const o = []; for (let i = 0; i < 64; i++) if (!b[i]) { const f = rvFlips(b, i, p); if (f.length) o.push([i, f]); } return o; };
const rvPlay = (b, p, [i, f]) => { const n = b.slice(); n[i] = p; f.forEach(j => n[j] = p); return n; };
function rvSearch(b, p, d, a, bt) {
  const ms = rvMoves(b, p);
  if (d === 0 || (!ms.length && !rvMoves(b, -p).length)) { let s = 0, cnt = 0; for (let i = 0; i < 64; i++) { s += b[i] * RW8[i]; cnt += b[i]; } if (!ms.length && !rvMoves(b, -p).length) return p * cnt * 1000; return p * s + (ms.length - rvMoves(b, -p).length) * 4; }
  if (!ms.length) return -rvSearch(b, -p, d - 1, -bt, -a);
  for (const m of ms) { const v = -rvSearch(rvPlay(b, p, m), -p, d - 1, -bt, -a); if (v >= bt) return bt; if (v > a) a = v; } return a;
}
let rvMode = 'cpu', rvLv = 'medio';
R({ id: 'reversi', two: true, name: 'Reversi', emoji: '⚫', color: '#1f8a54', cat: 'Tabuleiro', desc: 'Vire as peças do rival', fmt: winFmt,
  start(root, A) {
    const B = Board(root, A, 8, 'grn', 230);
    B.chips([[['m', 'cpu', 'Contra o dragão'], ['m', '2p', '2 jogadores']], [['l', 'facil', 'Fácil'], ['l', 'medio', 'Médio'], ['l', 'dificil', 'Difícil']]]);
    let b, p, busy, over, flipped = [], placed = -1;
    const reset = () => { b = Array(64).fill(0); b[27] = b[36] = -1; b[28] = b[35] = 1; p = 1; busy = false; over = false; flipped = []; placed = -1; B.press('m', rvMode); B.press('l', rvLv); B.top.querySelectorAll('[data-l]').forEach(x => x.style.display = rvMode === 'cpu' ? '' : 'none'); render(); };
    const render = () => {
      const ms = rvMoves(b, p), mk = {}; if (!busy && !over && (rvMode === '2p' || p === 1)) ms.forEach(([i]) => mk[i] = 'mv'); if (placed >= 0) mk[placed] = 'last'; B.mark(mk);
      B.draw(b.map((v, i) => v ? { i, html: `<div class="disc ${v > 0 ? 'rk' : 'rw'} ${flipped.includes(i) ? 'flip' : i === placed ? 'new' : ''}"></div>` } : null).filter(Boolean));
      const nb = b.filter(v => v === 1).length, nw = b.filter(v => v === -1).length;
      B.bot.innerHTML = `<span>⚫ ${rvMode === 'cpu' ? 'Você' : 'Pretas'}<b>${nb}</b></span><span>⚪ ${rvMode === 'cpu' ? 'Dragão' : 'Brancas'}<b>${nw}</b></span>`;
      if (!over) B.msg.textContent = rvMode === 'cpu' ? (p === 1 ? 'Sua vez (pretas)' : 'O dragão está pensando…') : `Vez das ${p === 1 ? 'pretas' : 'brancas'}`;
    };
    const after = () => {
      if (!rvMoves(b, p).length) {
        if (!rvMoves(b, -p).length) { over = true; const nb = b.filter(v => v === 1).length, nw = b.filter(v => v === -1).length; const t = nb === nw ? 'Empate!' : rvMode === 'cpu' ? (nb > nw ? 'Você venceu! 🎉' : 'O dragão venceu 🐉') : (nb > nw ? 'Pretas venceram!' : 'Brancas venceram!'); B.msg.textContent = t; render(); if (rvMode === 'cpu' && nb > nw) { addWin(A); A.sfx.win(); } return A.after(() => A.over({ title: t, big: `${nb} × ${nw}`, sub: 'Jogar de novo?' }), 1000); }
        A.toast(`${rvMode === 'cpu' ? (p === 1 ? 'Você' : 'O dragão') : p === 1 ? 'Pretas' : 'Brancas'} sem jogada: passa a vez`); p = -p;
      }
      render(); if (rvMode === 'cpu' && p === -1) { busy = true; render(); A.after(cpu, 500); }
    };
    const move = m => { b = rvPlay(b, p, m); placed = m[0]; flipped = m[1]; A.sfx.pop(); p = -p; render(); after(); };
    const cpu = () => {
      const ms = rvMoves(b, -1), d = { facil: 0, medio: 2, dificil: 4 }[rvLv]; let best = ms[0], bv = -Infinity;
      for (const m of A.shuffle(ms.slice())) { const v = (rvLv === 'facil' ? m[1].length + Math.random() * 3 : -rvSearch(rvPlay(b, -1, m), 1, d, -Infinity, Infinity)); if (v > bv) { bv = v; best = m; } }
      busy = false; move(best);
    };
    A.on(B.wrap, 'click', e => {
      const m = e.target.closest('[data-m]'), l = e.target.closest('[data-l]');
      if (m) { rvMode = m.dataset.m; return reset(); } if (l) { rvLv = l.dataset.l; return reset(); }
      const c = e.target.closest('[data-i]'); if (!c || busy || over || (rvMode === 'cpu' && p !== 1)) return;
      const i = +c.dataset.i, f = rvFlips(b, i, p); if (!f.length) return A.buzz(20); move([i, f]);
    });
    reset();
  } });

/* ======================= MANCALA (Kalah) ======================= */
function kSow(s, pl, pit) { // devolve [novo estado, joga de novo?]
  const b = s.slice(); let n = b[pit], i = pit; b[pit] = 0; const skip = pl === 0 ? 13 : 6;
  while (n) { i = (i + 1) % 14; if (i === skip) continue; b[i]++; n--; }
  const own = pl === 0 ? i >= 0 && i <= 5 : i >= 7 && i <= 12, store = pl === 0 ? 6 : 13;
  if (own && b[i] === 1 && b[12 - i] > 0) { b[store] += b[12 - i] + 1; b[i] = 0; b[12 - i] = 0; }
  const e0 = b.slice(0, 6).every(x => !x), e1 = b.slice(7, 13).every(x => !x);
  if (e0 || e1) { for (let k = 0; k < 6; k++) { b[6] += b[k]; b[k] = 0; b[13] += b[7 + k]; b[7 + k] = 0; } }
  return [b, i === store && !(e0 || e1)];
}
const kMoves = (b, pl) => [0, 1, 2, 3, 4, 5].map(k => pl === 0 ? k : 7 + k).filter(i => b[i] > 0);
function kSearch(b, pl, d, a, bt) {
  const ms = kMoves(b, pl); if (!d || !ms.length) return (pl === 0 ? 1 : -1) * (b[6] - b[13]);
  for (const m of ms) { const [nb, again] = kSow(b, pl, m); const v = again ? kSearch(nb, pl, d - 1, a, bt) : -kSearch(nb, 1 - pl, d - 1, -bt, -a); if (v >= bt) return bt; if (v > a) a = v; } return a;
}
const SEED = ['#ff6b8a', '#ffd23f', '#4cc9f0', '#3ddc97', '#a28cff', '#ff9f43'];
let kMode = 'cpu', kLv = 'medio';
R({ id: 'mancala', two: true, name: 'Mancala', emoji: '🥜', color: '#8a5a2e', cat: 'Tabuleiro', desc: 'Semeie e capture', fmt: winFmt,
  start(root, A) {
    const w = A.el('div', 'g-wrap'); root.appendChild(w);
    w.innerHTML = `<div class="g-row"><button class="chip" data-m="cpu">Contra o dragão</button><button class="chip" data-m="2p">2 jogadores</button></div><div class="g-row" id="lv"><button class="chip" data-l="facil">Fácil</button><button class="chip" data-l="medio">Médio</button><button class="chip" data-l="dificil">Difícil</button></div><div class="msg"></div><div class="kalah"></div><div class="tally"></div><p style="color:#bfb3df;font-size:13px;text-align:center;max-width:340px;margin:0">Toque numa cova sua para espalhar as sementes. Se a última cair no seu depósito, jogue de novo!</p>`;
    const kb = w.querySelector('.kalah'), msg = w.querySelector('.msg'), tl = w.querySelector('.tally');
    let b, pl, busy, over, hit = -1;
    const cells = []; for (let i = 0; i < 14; i++) { const e = A.el('button'); e.dataset.k = i; cells[i] = e; }
    cells[6].className = 'st st0'; cells[13].className = 'st st1';
    kb.append(cells[13]); for (let k = 12; k >= 7; k--) kb.append(cells[k]); kb.append(cells[6]); for (let k = 0; k < 6; k++) kb.append(cells[k]);
    cells.forEach((e, i) => { if (i < 6) e.style.gridRow = 2; else if (i > 6 && i < 13) e.style.gridRow = 1; });
    const reset = () => { b = [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0]; pl = 0; busy = false; over = false; w.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', x.dataset.m === kMode)); w.querySelectorAll('[data-l]').forEach(x => x.setAttribute('aria-pressed', x.dataset.l === kLv)); w.querySelector('#lv').style.visibility = kMode === 'cpu' ? 'visible' : 'hidden'; render(); };
    const render = () => {
      const ms = busy || over || (kMode === 'cpu' && pl === 1) ? [] : kMoves(b, pl);
      cells.forEach((e, i) => { const n = b[i]; e.innerHTML = Array.from({ length: Math.min(n, 18) }, (_, k) => `<s style="background:${SEED[(i * 3 + k) % 6]}"></s>`).join('') + `<em>${n}</em>`; e.classList.toggle('can', ms.includes(i)); e.classList.toggle('hit', i === hit); });
      const n0 = kMode === 'cpu' ? 'Você' : 'Jogador 1', n1 = kMode === 'cpu' ? 'Dragão' : 'Jogador 2';
      tl.innerHTML = `<span>${n0} (embaixo)<b>${b[6]}</b></span><span>${n1}<b>${b[13]}</b></span>`;
      if (!over) msg.textContent = kMode === 'cpu' ? (pl === 0 ? 'Sua vez' : 'O dragão está pensando…') : `Vez do ${pl === 0 ? 'Jogador 1 (embaixo)' : 'Jogador 2 (em cima)'}`;
    };
    const play = pit => {
      busy = true; const [nb, again] = kSow(b, pl, pit);
      // animação: semente por semente
      let n = b[pit], i = pit; const skip = pl === 0 ? 13 : 6; const tmp = b.slice(); tmp[pit] = 0; b = tmp; render();
      const step = () => {
        if (!n) { b = nb; hit = -1; busy = false; if (!again) pl = 1 - pl; else if (!over) A.toast('Jogue de novo!'); render(); return check(); }
        i = (i + 1) % 14; if (i === skip) return step(); b[i]++; n--; hit = i; A.sfx.tone(500 + i * 30, .05, 'sine', .05); render(); A.after(step, 120);
      };
      A.after(step, 120);
    };
    const check = () => {
      if (b.slice(0, 6).every(x => !x) && b.slice(7, 13).every(x => !x)) {
        over = true; const t = b[6] === b[13] ? 'Empate!' : kMode === 'cpu' ? (b[6] > b[13] ? 'Você venceu! 🎉' : 'O dragão venceu 🐉') : (b[6] > b[13] ? 'Jogador 1 venceu!' : 'Jogador 2 venceu!');
        msg.textContent = t; render(); if (kMode === 'cpu' && b[6] > b[13]) { addWin(A); A.sfx.win(); }
        return A.after(() => A.over({ title: t, big: `${b[6]} × ${b[13]}`, sub: 'Jogar de novo?' }), 900);
      }
      if (kMode === 'cpu' && pl === 1) A.after(cpu, 550);
    };
    const cpu = () => { const ms = kMoves(b, 1), d = { facil: 1, medio: 4, dificil: 8 }[kLv]; let best = ms[0], bv = -Infinity; for (const m of A.shuffle(ms.slice())) { const [nb, again] = kSow(b, 1, m); const v = (again ? kSearch(nb, 1, d, -Infinity, Infinity) : -kSearch(nb, 0, d, -Infinity, Infinity)) + (kLv === 'facil' ? Math.random() * 6 : 0); if (v > bv) { bv = v; best = m; } } play(best); };
    A.on(w, 'click', e => {
      const m = e.target.closest('[data-m]'), l = e.target.closest('[data-l]');
      if (m) { kMode = m.dataset.m; return reset(); } if (l) { kLv = l.dataset.l; return reset(); }
      const c = e.target.closest('[data-k]'); if (!c || busy || over || (kMode === 'cpu' && pl === 1)) return;
      const i = +c.dataset.k; if (kMoves(b, pl).includes(i)) play(i); else A.buzz(20);
    });
    reset();
  } });
})();
