/* Jogos de tabuleiro: Jogo da Velha, Lig 4, Campo Minado */
'use strict';
(() => {
const R = Arcade.register;
const css = document.createElement('style');
css.textContent = `
.ttt{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;width:min(330px,86vw);aspect-ratio:1}
.ttt button{border-radius:20px;background:rgba(255,255,255,.07);border:1.5px solid rgba(255,255,255,.1);font:800 min(18vw,72px)/1 Cinzel,serif;display:grid;place-items:center}
.ttt button.x{color:#ff6b8a;text-shadow:0 0 18px rgba(255,107,138,.6)}
.ttt button.o{color:#f3dc98;text-shadow:0 0 18px rgba(243,220,152,.6)}
.ttt button.w{background:rgba(217,178,90,.25);border-color:#d9b25a}
.ttt button span{animation:pin .25s ease-out}
@keyframes pin{from{transform:scale(.3);opacity:0}}
.c4{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;width:min(370px,94vw);padding:8px;border-radius:18px;background:linear-gradient(180deg,#2f55d4,#203c9c);box-shadow:0 10px 30px rgba(0,0,0,.4),inset 0 2px 0 rgba(255,255,255,.2)}
.c4 i{aspect-ratio:1;border-radius:50%;background:#0d1530;box-shadow:inset 0 3px 6px rgba(0,0,0,.6);display:block}
.c4 i.r{background:radial-gradient(circle at 35% 30%,#ff9aa8,#e8384f 60%,#a01d30);animation:drop .35s cubic-bezier(.3,1.4,.5,1)}
.c4 i.y{background:radial-gradient(circle at 35% 30%,#fff3b0,#ffd23f 60%,#c99a00);animation:drop .35s cubic-bezier(.3,1.4,.5,1)}
.c4 i.w{outline:3px solid #fff;outline-offset:-3px}
@keyframes drop{from{transform:translateY(calc(var(--d) * -100%))}}
.mines{display:grid;gap:3px;touch-action:manipulation}
.mines button{aspect-ratio:1;border-radius:7px;background:linear-gradient(180deg,#5a4b8f,#463a75);box-shadow:inset 0 -3px 0 rgba(0,0,0,.25);font:800 16px Inter;display:grid;place-items:center;padding:0}
.mines button.o{background:#241c3d;box-shadow:none}
.mines button.b{background:#e8384f}
.mines .n1{color:#4cc9f0}.mines .n2{color:#3ddc97}.mines .n3{color:#ff9f43}.mines .n4{color:#a28cff}.mines .n5{color:#ff5d73}.mines .n6{color:#4ff0e0}.mines .n7{color:#fff}.mines .n8{color:#aaa}
`;
document.head.appendChild(css);

const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

/* ---------- Jogo da Velha ---------- */
let tttMode = 'cpu', tttLevel = 'dificil';
R({ id: 'velha', two: true, name: 'Jogo da Velha', emoji: '❌', color: '#c2417a', cat: 'Tabuleiro', desc: 'Contra o dragão ou a 2', fmt: v => v + (v === 1 ? ' vitória' : ' vitórias'),
  start(root, A) {
    const w = A.el('div', 'g-wrap'); root.appendChild(w);
    let b, turn, done, tally = { x: 0, o: 0, e: 0 };
    w.innerHTML = `<div class="g-row"><button class="chip" data-m="cpu">Contra o dragão</button><button class="chip" data-m="2p">2 jogadores</button></div>
      <div class="g-row" id="lv"><button class="chip" data-l="facil">Fácil</button><button class="chip" data-l="medio">Médio</button><button class="chip" data-l="dificil">Difícil</button></div>
      <div class="msg" id="tm"></div><div class="ttt" id="tb"></div><div class="tally" id="tt"></div>`;
    const $ = s => w.querySelector(s);
    const win = bd => { for (const l of LINES) if (bd[l[0]] && bd[l[0]] === bd[l[1]] && bd[l[0]] === bd[l[2]]) return l; return null; };
    const mm = (bd, p) => { const l = win(bd); if (l) return bd[l[0]] === 'o' ? 10 : -10; if (bd.every(Boolean)) return 0; let best = p === 'o' ? -99 : 99; bd.forEach((v, i) => { if (v) return; bd[i] = p; const s = mm(bd, p === 'o' ? 'x' : 'o'); bd[i] = ''; best = p === 'o' ? Math.max(best, s - (s > 0 ? 1 : 0)) : Math.min(best, s + (s < 0 ? 1 : 0)); }); return best; };
    const cpuMove = () => { const free = b.map((v, i) => v ? -1 : i).filter(i => i >= 0); if (Math.random() < ({ facil: .55, medio: .22 }[tttLevel] || 0)) return free[A.ri(free.length)]; let bi = free[0], bs = -99; for (const i of A.shuffle(free.slice())) { b[i] = 'o'; const s = mm(b, 'x'); b[i] = ''; if (s > bs) { bs = s; bi = i; } } return bi; };
    const paint = () => {
      ['cpu', '2p'].forEach(m => $(`[data-m="${m}"]`).setAttribute('aria-pressed', tttMode === m)); ['facil', 'medio', 'dificil'].forEach(l => $(`[data-l="${l}"]`).setAttribute('aria-pressed', tttLevel === l)); $('#lv').style.visibility = tttMode === 'cpu' ? 'visible' : 'hidden';
      const l = win(b); $('#tb').innerHTML = b.map((v, i) => `<button data-i="${i}" class="${v} ${l && l.includes(i) ? 'w' : ''}">${v ? `<span>${v.toUpperCase()}</span>` : ''}</button>`).join('');
      const nX = tttMode === 'cpu' ? 'Você' : 'X', nO = tttMode === 'cpu' ? 'Dragão' : 'O';
      $('#tt').innerHTML = `<span>${nX}<b>${tally.x}</b></span><span>Empates<b>${tally.e}</b></span><span>${nO}<b>${tally.o}</b></span>`;
    };
    const reset = () => { b = Array(9).fill(''); turn = 'x'; done = false; $('#tm').textContent = tttMode === 'cpu' ? 'Sua vez (X)' : 'Vez do X'; paint(); };
    const finish = () => {
      const l = win(b);
      if (l) { const p = b[l[0]]; tally[p]++; done = true; if (tttMode === 'cpu') { if (p === 'x') { A.sfx.win(); $('#tm').textContent = 'Você venceu! 🎉'; A.record((A.best() || 0) + 1); } else { A.sfx.bad(); $('#tm').textContent = 'O dragão venceu 🐉'; } } else { A.sfx.win(); $('#tm').textContent = `${p.toUpperCase()} venceu!`; } }
      else if (b.every(Boolean)) { tally.e++; done = true; $('#tm').textContent = 'Deu velha! Empate'; A.sfx.tone(400, .2); }
      paint(); if (done) A.after(reset, 1400); return done;
    };
    A.on(w, 'click', e => {
      const m = e.target.closest('[data-m]'), lv = e.target.closest('[data-l]'), c = e.target.closest('[data-i]');
      if (m) { tttMode = m.dataset.m; tally = { x: 0, o: 0, e: 0 }; reset(); return; }
      if (lv) { tttLevel = lv.dataset.l; tally = { x: 0, o: 0, e: 0 }; reset(); return; }
      if (!c || done || b[+c.dataset.i] || (tttMode === 'cpu' && turn === 'o')) return;
      b[+c.dataset.i] = turn; A.sfx.tap(); if (finish()) return;
      turn = turn === 'x' ? 'o' : 'x';
      if (tttMode === 'cpu') { $('#tm').textContent = 'O dragão está pensando…'; paint(); A.after(() => { b[cpuMove()] = 'o'; A.sfx.pop(); if (!finish()) { turn = 'x'; $('#tm').textContent = 'Sua vez (X)'; paint(); } }, 450); }
      else { $('#tm').textContent = `Vez do ${turn.toUpperCase()}`; paint(); }
    });
    A.score('');
    reset();
  } });

/* ---------- Lig 4 ---------- */
let c4Mode = 'cpu';
R({ id: 'lig4', two: true, name: 'Lig 4', emoji: '🔴', color: '#2f55d4', cat: 'Tabuleiro', desc: 'Junte 4 em linha', fmt: v => v + (v === 1 ? ' vitória' : ' vitórias'),
  start(root, A) {
    const w = A.el('div', 'g-wrap'); root.appendChild(w);
    const C = 7, RW = 6; let g, turn, done, last = -1, wl = [];
    w.innerHTML = `<div class="g-row"><button class="chip" data-m="cpu">Contra o dragão</button><button class="chip" data-m="2p">2 jogadores</button></div><div class="msg" id="m"></div><div class="c4" id="b"></div><div class="tally" id="tl"></div>`;
    const $ = s => w.querySelector(s); let tally = { r: 0, y: 0 };
    const at = (bd, r, c) => bd[r * C + c];
    const rowFor = (bd, c) => { for (let r = RW - 1; r >= 0; r--) if (!at(bd, r, c)) return r; return -1; };
    const winLine = (bd, p) => { const D = [[0, 1], [1, 0], [1, 1], [1, -1]]; for (let r = 0; r < RW; r++) for (let c = 0; c < C; c++) for (const [dr, dc] of D) { const L = []; for (let k = 0; k < 4; k++) { const rr = r + dr * k, cc = c + dc * k; if (rr < 0 || rr >= RW || cc < 0 || cc >= C || at(bd, rr, cc) !== p) break; L.push(rr * C + cc); } if (L.length === 4) return L; } return null; };
    const evalB = bd => { let s = 0; const D = [[0, 1], [1, 0], [1, 1], [1, -1]]; for (let r = 0; r < RW; r++) { if (at(bd, r, 3) === 'y') s += 3; else if (at(bd, r, 3) === 'r') s -= 3; for (let c = 0; c < C; c++) for (const [dr, dc] of D) { let y = 0, rd = 0, ok = true; for (let k = 0; k < 4; k++) { const rr = r + dr * k, cc = c + dc * k; if (rr < 0 || rr >= RW || cc < 0 || cc >= C) { ok = false; break; } const v = at(bd, rr, cc); if (v === 'y') y++; else if (v === 'r') rd++; } if (!ok || (y && rd)) continue; if (y === 3) s += 5; else if (y === 2) s += 2; if (rd === 3) s -= 6; else if (rd === 2) s -= 2; } } return s; };
    const ORDER = [3, 2, 4, 1, 5, 0, 6];
    const ab = (bd, d, a, b, max) => {
      if (winLine(bd, 'y')) return 10000 + d; if (winLine(bd, 'r')) return -10000 - d; if (d === 0 || bd.every(Boolean)) return evalB(bd);
      let best = max ? -1e9 : 1e9;
      for (const c of ORDER) { const r = rowFor(bd, c); if (r < 0) continue; bd[r * C + c] = max ? 'y' : 'r'; const s = ab(bd, d - 1, a, b, !max); bd[r * C + c] = ''; if (max) { best = Math.max(best, s); a = Math.max(a, s); } else { best = Math.min(best, s); b = Math.min(b, s); } if (a >= b) break; }
      return best;
    };
    const cpuCol = () => { let bc = 3, bs = -1e9; for (const c of ORDER) { const r = rowFor(g, c); if (r < 0) continue; g[r * C + c] = 'y'; const s = ab(g, [1, 3, 6][A.d], -1e9, 1e9, false) + A.rnd(0, [60, 4, 1][A.d]); g[r * C + c] = ''; if (s > bs) { bs = s; bc = c; } } return bc; };
    const paint = () => {
      ['cpu', '2p'].forEach(m => $(`[data-m="${m}"]`).setAttribute('aria-pressed', c4Mode === m));
      $('#b').innerHTML = g.map((v, i) => `<i data-c="${i % C}" class="${v} ${wl.includes(i) ? 'w' : ''}" ${i === last ? `style="--d:${Math.floor(i / C) + 1}"` : 'style="animation:none"'}></i>`).join('');
      $('#tl').innerHTML = c4Mode === 'cpu' ? `<span>🔴 Você<b>${tally.r}</b></span><span>🟡 Dragão<b>${tally.y}</b></span>` : `<span>🔴<b>${tally.r}</b></span><span>🟡<b>${tally.y}</b></span>`;
    };
    const reset = () => { g = Array(C * RW).fill(''); turn = 'r'; done = false; last = -1; wl = []; $('#m').textContent = c4Mode === 'cpu' ? 'Sua vez: toque numa coluna' : 'Vez do vermelho 🔴'; paint(); };
    const play = c => {
      const r = rowFor(g, c); if (r < 0) return false; g[r * C + c] = turn; last = r * C + c; A.sfx.tone(turn === 'r' ? 420 : 520, .08);
      const L = winLine(g, turn);
      if (L) { wl = L; done = true; tally[turn]++; if (c4Mode === 'cpu') { if (turn === 'r') { $('#m').textContent = 'Você venceu! 🎉'; A.sfx.win(); A.record((A.best() || 0) + 1); } else { $('#m').textContent = 'O dragão venceu 🐉'; A.sfx.bad(); } } else { $('#m').textContent = (turn === 'r' ? 'Vermelho' : 'Amarelo') + ' venceu!'; A.sfx.win(); } A.after(reset, 2200); }
      else if (g.every(Boolean)) { done = true; $('#m').textContent = 'Empate!'; A.after(reset, 1800); }
      paint(); return true;
    };
    A.on(w, 'click', e => {
      const m = e.target.closest('[data-m]'); if (m) { c4Mode = m.dataset.m; tally = { r: 0, y: 0 }; reset(); return; }
      const cell = e.target.closest('[data-c]'); if (!cell || done || (c4Mode === 'cpu' && turn === 'y')) return;
      if (!play(+cell.dataset.c)) return;
      if (done) return;
      turn = turn === 'r' ? 'y' : 'r';
      if (c4Mode === 'cpu') { $('#m').textContent = 'O dragão está pensando…'; A.after(() => { play(cpuCol()); if (!done) { turn = 'r'; $('#m').textContent = 'Sua vez'; } }, 380); }
      else $('#m').textContent = turn === 'r' ? 'Vez do vermelho 🔴' : 'Vez do amarelo 🟡';
    });
    A.score(''); reset();
  } });

/* ---------- Campo Minado ---------- */
R({ id: 'minas', name: 'Campo Minado', emoji: '💣', color: '#5a4b8f', cat: 'Quebra-cabeça', desc: 'Ache as bombas', fmt: v => v + 's',
  start(root, A) {
    const w = A.el('div', 'g-wrap'); root.appendChild(w);
    const C = 9, RW = 12, M = [11, 17, 25][A.d]; let cells, started = false, over = false, flag = false, opened = 0, time = 0, flags = 0;
    w.innerHTML = `<div class="g-row"><button class="chip" id="mode" aria-pressed="false">⛏️ Cavar</button><span class="chip" id="info"></span></div><div class="mines" id="g" style="grid-template-columns:repeat(${C},1fr);width:min(390px,94vw,calc((100vh - 230px) * ${C / RW}))"></div><p style="margin:0;color:#a99fc8;font-size:13px">Segure uma casa para pôr bandeira 🚩</p>`;
    const $ = s => w.querySelector(s);
    cells = Array.from({ length: C * RW }, () => ({ m: false, n: 0, o: false, f: false }));
    const nb = i => { const r = Math.floor(i / C), c = i % C, out = []; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { if (!dr && !dc) continue; const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < RW && cc >= 0 && cc < C) out.push(rr * C + cc); } return out; };
    const plant = safe => { const ban = new Set([safe, ...nb(safe)]); let k = 0; while (k < M) { const i = A.ri(C * RW); if (cells[i].m || ban.has(i)) continue; cells[i].m = true; k++; } cells.forEach((c, i) => c.n = nb(i).filter(j => cells[j].m).length); };
    const info = () => { $('#info').textContent = `💣 ${M - flags} · ⏱️ ${time}s`; A.score(`⏱️ ${time}s`); };
    const paint = () => { $('#g').innerHTML = cells.map((c, i) => `<button data-i="${i}" class="${c.o ? 'o' : ''} ${c.o && c.m ? 'b' : ''} ${c.o && c.n ? 'n' + c.n : ''}">${c.f && !c.o ? '🚩' : c.o ? (c.m ? '💣' : c.n || '') : ''}</button>`).join(''); info(); };
    const open = i => { const st = [i]; while (st.length) { const j = st.pop(), c = cells[j]; if (c.o || c.f) continue; c.o = true; opened++; if (!c.n && !c.m) st.push(...nb(j)); } };
    const act = (i, asFlag) => {
      if (over) return; const c = cells[i]; if (c.o) return;
      if (asFlag) { c.f = !c.f; flags += c.f ? 1 : -1; A.sfx.tap(); A.buzz(15); paint(); return; }
      if (c.f) return;
      if (!started) { started = true; plant(i); A.every(() => { if (!over) { time++; info(); } }, 1000); }
      if (c.m) { over = true; cells.forEach(x => { if (x.m) x.o = true; }); paint(); A.sfx.bad(); A.buzz(150); w.classList.add('shake'); A.after(() => A.over({ title: 'Boom! 💥', big: '💣', sub: 'Você achou uma bomba' }), 900); return; }
      open(i); A.sfx.pop(); paint();
      if (opened === C * RW - M) { over = true; A.sfx.win(); A.after(() => A.over({ title: 'Você venceu! 🎉', big: time + 's', sub: 'tempo para limpar o campo', value: time, lower: true }), 400); }
    };
    let pressT = null, longDone = false;
    A.on(w, 'pointerdown', e => { const b = e.target.closest('[data-i]'); if (!b) return; longDone = false; pressT = setTimeout(() => { longDone = true; act(+b.dataset.i, true); }, 380); });
    const cancel = () => clearTimeout(pressT); A.on(w, 'pointerup', cancel); A.on(w, 'pointerleave', cancel); A.on(w, 'pointercancel', cancel);
    A.on(w, 'click', e => {
      if (e.target.closest('#mode')) { flag = !flag; $('#mode').textContent = flag ? '🚩 Bandeira' : '⛏️ Cavar'; $('#mode').setAttribute('aria-pressed', flag); return; }
      const b = e.target.closest('[data-i]'); if (!b || longDone) return; act(+b.dataset.i, flag);
    });
    paint();
  } });
})();
