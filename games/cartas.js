/* Jogos de cartas: Paciência, Spider, Spiderette, FreeCell, Copas, Espadas, Oito Maluco */
'use strict';
(() => {
const R = Arcade.register;
const css = document.createElement('style');
css.textContent = `
.felt{position:absolute;inset:0;overflow:hidden;background:radial-gradient(120% 90% at 50% 20%,#1f7a4a,#0f4a2c 70%,#0a3520)}
.felt.blue{background:radial-gradient(120% 90% at 50% 20%,#1f4f8a,#132f5a 70%,#0b1f3d)}
.felt.wine{background:radial-gradient(120% 90% at 50% 20%,#7a2440,#4a1427 70%,#2e0b18)}
.pc{position:absolute;left:0;top:0;width:var(--cw);height:var(--ch);border-radius:calc(var(--cw) * .11);background:linear-gradient(155deg,#ffffff,#f7f3e8 60%,#ece6d6);box-shadow:0 1px 2px rgba(0,0,0,.35),0 0 0 1px rgba(0,0,0,.12);color:#1b1b2a;transition:transform .2s cubic-bezier(.2,.8,.2,1),filter .15s;will-change:transform;overflow:hidden;cursor:pointer}
.pc.rd{color:#d3263b}
.pc b{position:absolute;left:7%;top:3%;font:800 calc(var(--cw) * .36)/1 Inter,system-ui;letter-spacing:-.04em}
.pc i{position:absolute;left:8%;top:calc(var(--cw) * .4);font:400 calc(var(--cw) * .3)/1 system-ui;font-style:normal}
.pc em{position:absolute;right:7%;bottom:6%;font:400 calc(var(--cw) * .62)/1 system-ui;font-style:normal;opacity:.95}
.pc.fc em{right:6%;bottom:5%;left:auto;width:64%;height:56%;display:grid;place-items:center;border-radius:calc(var(--cw) * .07);background:linear-gradient(180deg,#fdf1d6,#f1d9a4);border:1.5px solid currentColor;box-shadow:inset 0 0 0 2px #fff7e2,inset 0 0 0 3px #c99a3e;font:400 calc(var(--cw) * .4)/1 system-ui;opacity:1;overflow:hidden}
.pc.fc.rd em{background:linear-gradient(180deg,#fde4e0,#f4bcb3)}
.pc.fc em span{filter:drop-shadow(0 1px 1px rgba(0,0,0,.3))}
.pc.ace em{right:50%;bottom:50%;transform:translate(50%,50%);font-size:calc(var(--cw) * .72);filter:drop-shadow(0 1px 1px rgba(0,0,0,.25))}
.felt::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.35;mix-blend-mode:overlay;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E")}
.felt::after{content:"";position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 80px rgba(0,0,0,.55)}
.pc.bk{background:repeating-linear-gradient(45deg,#3b2a7a 0 6px,#2c1f63 6px 12px);box-shadow:inset 0 0 0 calc(var(--cw) * .06) #fdfcf8,0 1px 2px rgba(0,0,0,.35)}
.pc.bk *{display:none}
.pc.bk::after{content:"";position:absolute;inset:22%;background:url(icons/dragon.svg) center/contain no-repeat;opacity:.9}
.pc.sel{filter:brightness(.82) drop-shadow(0 0 6px #ffd23f);box-shadow:0 0 0 3px #ffd23f}
.pc.dim{filter:brightness(.6)}
.pc.no{animation:cno .3s}
@keyframes cno{25%{margin-left:-5px}75%{margin-left:5px}}
.slot{position:absolute;width:var(--cw);height:var(--ch);border-radius:calc(var(--cw) * .11);border:2px dashed rgba(255,255,255,.25);display:grid;place-items:center;color:rgba(255,255,255,.35);font:700 calc(var(--cw) * .4)/1 system-ui}
.ctools{position:absolute;left:0;right:0;bottom:0;display:flex;gap:8px;justify-content:center;padding:8px 8px calc(env(safe-area-inset-bottom) + 8px);background:linear-gradient(0deg,rgba(0,0,0,.45),transparent);z-index:900}
.ctools button{height:40px;padding:0 14px;border-radius:12px;background:rgba(0,0,0,.4);border:1px solid rgba(255,255,255,.2);color:#fff;font:700 14px Inter}
.seat{position:absolute;display:flex;flex-direction:column;align-items:center;gap:3px;font:700 13px Inter;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.5);z-index:500;pointer-events:none}
.seat .av{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font-size:24px;background:rgba(0,0,0,.35);border:2px solid rgba(255,255,255,.3)}
.seat.turn .av{border-color:#ffd23f;box-shadow:0 0 12px #ffd23f}
.seat small{font-weight:600;font-size:11.5px;opacity:.9}
.cpanel{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:800;background:rgba(14,10,28,.92);border:1.5px solid rgba(217,178,90,.6);border-radius:20px;padding:16px;text-align:center;color:#fff;width:min(330px,88vw)}
.cpanel h4{margin:0 0 8px;font:800 18px Cinzel,serif;color:#f3dc98}
.cpanel p{margin:0 0 10px;color:#cfc6ea;font-size:14px}
.cpanel .bids{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}
.cpanel .bids button,.cpanel .suits button{height:40px;border-radius:10px;background:rgba(255,255,255,.1);color:#fff;font:800 16px Inter}
.cpanel .suits{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.cpanel .suits button{height:56px;font-size:30px;background:#fdfcf8}
.cpanel .go{margin-top:10px;width:100%;height:44px;border-radius:12px;background:linear-gradient(180deg,#fbe7a6,#d9b25a);color:#2a1a04;font:800 15px Inter}
.cpanel table{width:100%;border-collapse:collapse;font-size:14px;margin-bottom:8px}
.cpanel td{padding:5px;border-bottom:1px solid rgba(255,255,255,.1)}
.cpanel td:last-child{text-align:right;font-weight:800}
.cinfo{position:absolute;left:8px;right:8px;top:6px;display:flex;justify-content:center;gap:10px;font:700 12.5px Inter;color:rgba(255,255,255,.85);z-index:600;pointer-events:none;flex-wrap:wrap}
.cinfo span{background:rgba(0,0,0,.3);padding:3px 9px;border-radius:999px}
`;
document.head.appendChild(css);

/* ---------- utilidades das cartas ---------- */
const SUITS = ['♠', '♥', '♦', '♣'], RANKS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const red = s => s === 1 || s === 2;
const deck = (n = 1, suits = [0, 1, 2, 3]) => { const d = []; let id = 0; for (let k = 0; k < n; k++) for (const s of [0, 1, 2, 3]) for (let r = 1; r <= 13; r++) d.push({ s: suits[(s) % suits.length], r, id: id++, up: false }); return d; };
const fmtT = v => v >= 60 ? `${Math.floor(v / 60)}min ${v % 60}s` : v + 's';

function cardEl(c) {
  const e = document.createElement('div'); e.className = 'pc'; e.dataset.id = c.id;
  e.innerHTML = `<b>${RANKS[c.r]}</b><i>${SUITS[c.s]}</i><em>${c.r > 10 ? `<span>${['💂', '👸', '🤴'][c.r - 11]}</span>` : SUITS[c.s]}</em>`;
  if (red(c.s)) e.classList.add('rd'); if (c.r > 10) e.classList.add('fc'); if (c.r === 1) e.classList.add('ace');
  return e;
}
// mesa com cartas que se movem suavemente
function table(root, A, cols, theme) {
  const felt = A.el('div', 'felt ' + (theme || '')); root.appendChild(felt);
  const W = root.clientWidth, H = root.clientHeight, pad = 6, gap = Math.max(3, Math.min(8, W * .012));
  const cw = Math.min(88, Math.floor((W - pad * 2 - gap * (cols - 1)) / cols)), ch = Math.round(cw * 1.42);
  felt.style.setProperty('--cw', cw + 'px'); felt.style.setProperty('--ch', ch + 'px');
  const x0 = (W - (cols * cw + (cols - 1) * gap)) / 2, X = i => x0 + i * (cw + gap);
  const els = new Map();
  const T = {
    felt, W, H, cw, ch, gap, pad, X,
    put(c, x, y, z, up = c.up) {
      let e = els.get(c.id); if (!e) { e = cardEl(c); els.set(c.id, e); felt.appendChild(e); }
      e.style.transform = `translate(${x}px,${y}px)`; e.style.zIndex = z; e.classList.toggle('bk', !up); e.hidden = false; return e;
    },
    hideAll() { els.forEach(e => e.hidden = true); },
    el: id => els.get(+id),
    slot(x, y, txt = '') { const s = A.el('div', 'slot', txt); s.style.transform = `translate(${x}px,${y}px)`; felt.appendChild(s); return s; },
    no(id) { const e = els.get(+id); if (e) { e.classList.remove('no'); void e.offsetWidth; e.classList.add('no'); } A.buzz(20); },
    tools(btns) { const t = A.el('div', 'ctools'); t.innerHTML = btns.map(([k, l]) => `<button data-t="${k}">${l}</button>`).join(''); felt.appendChild(t); return t; },
    reset() { els.forEach(e => e.remove()); els.clear(); }
  };
  return T;
}
// coluna em leque que se aperta para caber na tela
function fanY(pile, y0, maxH, ch) {
  let down = ch * .13, up = ch * .27; const need = pile.reduce((a, c, i) => i === pile.length - 1 ? a : a + (c.up ? up : down), 0);
  if (need > maxH - ch && need > 0) { const k = (maxH - ch) / need; down *= k; up *= k; }
  const ys = []; let y = y0; pile.forEach(c => { ys.push(y); y += c.up ? up : down; }); return ys;
}

/* ============ PACIÊNCIA (Klondike) ============ */
let klDraw3 = false;
R({ id: 'paciencia', name: 'Paciência', emoji: '🂡', color: '#1f7a4a', cat: 'Cartas', desc: 'A clássica Klondike', fmt: fmtT,
  start(root, A) {
    klDraw3 = A.d === 2;
    const T = table(root, A, 7);
    const d = A.shuffle(deck()); let st = { stock: [], waste: [], f: [[], [], [], []], t: [[], [], [], [], [], [], []] };
    for (let i = 0; i < 7; i++) for (let j = 0; j <= i; j++) { const c = d.pop(); c.up = j === i; st.t[i].push(c); }
    st.stock = d;
    let hist = [], moves = 0, time = 0, started = false, won = false;
    const yTop = T.pad + 26, yTab = yTop + T.ch + T.gap * 2, maxH = T.H - yTab - 62;
    T.slot(T.X(0), yTop, '↻'); for (let i = 0; i < 4; i++) T.slot(T.X(3 + i), yTop, 'A'); for (let i = 0; i < 7; i++) T.slot(T.X(i), yTab, 'K');
    const info = A.el('div', 'cinfo'); T.felt.appendChild(info);
    const tools = T.tools([['undo', '↶ Desfazer'], ['mode', klDraw3 ? 'Virar 3' : 'Virar 1'], ['auto', '⚡ Completar']]);
    const hud = () => { info.innerHTML = `<span>⏱️ ${fmtT(time)}</span><span>🃏 ${moves} jogadas</span>`; A.score(''); tools.querySelector('[data-t=auto]').hidden = !(st.stock.length === 0 && st.waste.length === 0 && st.t.every(p => p.every(c => c.up))) || won; };
    const render = () => {
      T.hideAll();
      st.stock.forEach((c, i) => T.put(c, T.X(0), yTop - Math.min(i, 4) * .4, 10 + i, false));
      const wv = klDraw3 ? 3 : 1; st.waste.forEach((c, i) => { const k = Math.max(0, i - (st.waste.length - wv)); T.put(c, T.X(1) + k * T.cw * .28, yTop, 100 + i, true); });
      st.f.forEach((p, k) => p.forEach((c, i) => T.put(c, T.X(3 + k), yTop, 200 + i, true)));
      st.t.forEach((p, k) => { const ys = fanY(p, yTab, maxH, T.ch); p.forEach((c, i) => T.put(c, T.X(k), ys[i], 300 + i)); });
      hud();
    };
    const save = () => { hist.push(JSON.stringify(st)); if (hist.length > 200) hist.shift(); if (!started) { started = true; A.every(() => { if (!won) { time++; hud(); } }, 1000); } };
    const fIdx = c => { for (let k = 0; k < 4; k++) { const p = st.f[k], tp = p[p.length - 1]; if ((!tp && c.r === 1) || (tp && tp.s === c.s && tp.r === c.r - 1)) return k; } return -1; };
    const tOk = (c, k) => { const p = st.t[k], tp = p[p.length - 1]; return tp ? (tp.up && red(tp.s) !== red(c.s) && tp.r === c.r + 1) : c.r === 13; };
    const flip = () => st.t.forEach(p => { if (p.length && !p[p.length - 1].up) p[p.length - 1].up = true; });
    const fr = () => { const o = [0, 0, 0, 0]; st.f.forEach(p => { if (p.length) o[p[0].s] = p.length; }); return o; };
    const autoF = () => { // manda para cima as cartas que já não fazem falta
      let moved = true; while (moved) { moved = false; const f = fr();
        const srcs = [st.waste, ...st.t];
        for (const p of srcs) { const c = p[p.length - 1]; if (!c || !c.up) continue; const opp = red(c.s) ? [0, 3] : [1, 2]; if (c.r > 2 && !opp.every(o => f[o] >= c.r - 1)) continue; const k = fIdx(c); if (k >= 0) { st.f[k].push(p.pop()); flip(); moved = true; break; } }
      } };
    const checkWin = () => { if (!won && st.f.every(p => p.length === 13)) { won = true; A.sfx.win(); A.after(() => A.over({ title: 'Você venceu! 🎉', big: fmtT(time), sub: `${moves} jogadas`, value: time, lower: true }), 600); } };
    const done = () => { moves++; flip(); autoF(); render(); checkWin(); };
    const where = id => { if (st.waste.length && st.waste[st.waste.length - 1].id === id) return ['w', 0, st.waste.length - 1]; for (let k = 0; k < 7; k++) { const i = st.t[k].findIndex(c => c.id === id); if (i >= 0) return ['t', k, i]; } for (let k = 0; k < 4; k++) { const i = st.f[k].findIndex(c => c.id === id); if (i >= 0) return ['f', k, i]; } if (st.stock.some(c => c.id === id)) return ['s']; return null; };
    A.on(T.felt, 'click', e => {
      const tb = e.target.closest('[data-t]');
      if (tb) { const t = tb.dataset.t;
        if (t === 'undo' && hist.length) { st = JSON.parse(hist.pop()); moves++; render(); }
        if (t === 'mode') { klDraw3 = !klDraw3; tb.textContent = klDraw3 ? 'Virar 3' : 'Virar 1'; render(); }
        if (t === 'auto') { const step = () => { let any = false; for (const p of st.t) { const c = p[p.length - 1]; if (!c) continue; const k = fIdx(c); if (k >= 0) { st.f[k].push(p.pop()); any = true; break; } } render(); if (any) { A.sfx.tap(); A.after(step, 70); } else checkWin(); }; step(); }
        return; }
      const ce = e.target.closest('.pc'), slotStock = !ce && e.target.closest('.slot');
      const r = e.clientY - T.felt.getBoundingClientRect().top, cl = e.clientX - T.felt.getBoundingClientRect().left;
      if ((ce && where(+ce.dataset.id)?.[0] === 's') || (slotStock && r < yTop + T.ch && cl < T.X(1))) {
        save(); if (st.stock.length) { const n = klDraw3 ? 3 : 1; for (let i = 0; i < n && st.stock.length; i++) { const c = st.stock.pop(); c.up = true; st.waste.push(c); } } else { st.stock = st.waste.reverse().map(c => ({ ...c, up: false })); st.waste = []; }
        A.sfx.tap(); done(); return;
      }
      if (!ce) return; const id = +ce.dataset.id, w = where(id); if (!w) return;
      const [type, k, i] = w;
      if (type === 'w') { const c = st.waste[st.waste.length - 1]; const fk = fIdx(c); if (fk >= 0) { save(); st.f[fk].push(st.waste.pop()); A.sfx.pop(); return done(); } for (let j = 0; j < 7; j++) if (tOk(c, j)) { save(); st.t[j].push(st.waste.pop()); A.sfx.tap(); return done(); } return T.no(id); }
      if (type === 'f') { if (i !== st.f[k].length - 1) return; const c = st.f[k][i]; for (let j = 0; j < 7; j++) if (st.t[j].length && tOk(c, j)) { save(); st.t[j].push(st.f[k].pop()); A.sfx.tap(); return done(); } return T.no(id); }
      if (type === 't') {
        const p = st.t[k], c = p[i]; if (!c.up) return T.no(id);
        if (i === p.length - 1) { const fk = fIdx(c); if (fk >= 0) { save(); st.f[fk].push(p.pop()); A.sfx.pop(); return done(); } }
        const order = [...Array(7).keys()].map(j => (k + 1 + j) % 7).filter(j => j !== k);
        const tgt = order.find(j => st.t[j].length && tOk(c, j)) ?? (i > 0 || c.r !== 13 ? order.find(j => !st.t[j].length && tOk(c, j)) : undefined);
        if (tgt === undefined) return T.no(id);
        save(); st.t[tgt].push(...p.splice(i)); A.sfx.tap(); done();
      }
    });
    render();
  } });

/* ============ SPIDER e SPIDERETTE ============ */
function spiderGame(root, A, cols, decks, suitsN, deal) {
  const T = table(root, A, cols, 'blue');
  const suits = suitsN === 1 ? [0] : suitsN === 2 ? [0, 1] : [0, 1, 2, 3];
  const all = A.shuffle(deck(decks, suits));
  let st = { t: Array.from({ length: cols }, () => []), stock: [], done: [] };
  deal.forEach((n, k) => { for (let j = 0; j < n; j++) { const c = all.pop(); c.up = j === n - 1; st.t[k].push(c); } });
  st.stock = all;
  let hist = [], moves = 0, time = 0, started = false, won = false;
  const yTop = T.pad + 26, yTab = yTop + 2, rowY = T.H - 56 - T.ch * .55, maxH = rowY - 4 - yTab;
  for (let i = 0; i < cols; i++) T.slot(T.X(i), yTab);
  const info = A.el('div', 'cinfo'); T.felt.appendChild(info);
  T.tools([['undo', '↶ Desfazer'], ['deal', '🂠 Distribuir']]);
  const total = decks * 4;
  const hud = () => { info.innerHTML = `<span>⏱️ ${fmtT(time)}</span><span>🃏 ${moves}</span><span>✅ ${st.done.length}/${total}</span><span>🂠 ${Math.ceil(st.stock.length / cols)}</span>`; };
  const render = () => {
    T.hideAll();
    st.t.forEach((p, k) => { const ys = fanY(p, yTab, maxH, T.ch); p.forEach((c, i) => T.put(c, T.X(k), ys[i], 10 + i)); });
    st.stock.forEach((c, i) => T.put(c, T.X(cols - 1) - Math.floor(i / cols) * 6, rowY, 600 + i, false));
    st.done.forEach((run, k) => run.forEach((c, i) => T.put(c, T.X(0) + k * 10, rowY, 700 + k * 13 + i, true)));
    hud();
  };
  const save = () => { hist.push(JSON.stringify(st)); if (hist.length > 150) hist.shift(); if (!started) { started = true; A.every(() => { if (!won) { time++; hud(); } }, 1000); } };
  const runOk = (p, i) => { for (let j = i; j < p.length - 1; j++) if (p[j].s !== p[j + 1].s || p[j].r !== p[j + 1].r + 1) return false; return p[i].up; };
  const settle = () => {
    st.t.forEach(p => { if (p.length >= 13) { const i = p.length - 13; if (p[i].r === 13 && runOk(p, i)) { st.done.push(p.splice(i)); A.sfx.win(); } } if (p.length && !p[p.length - 1].up) p[p.length - 1].up = true; });
    if (!won && st.done.length === total) { won = true; A.after(() => A.over({ title: 'Você venceu! 🕷️', big: fmtT(time), sub: `${moves} jogadas`, value: time, lower: true }), 700); }
  };
  A.on(T.felt, 'click', e => {
    const tb = e.target.closest('[data-t]');
    if (tb) { if (tb.dataset.t === 'undo' && hist.length) { st = JSON.parse(hist.pop()); moves++; render(); }
      if (tb.dataset.t === 'deal') { if (!st.stock.length) return A.toast('Acabaram as cartas do monte'); if (st.t.some(p => !p.length)) return A.toast('Preencha as colunas vazias antes'); save(); for (let k = 0; k < cols && st.stock.length; k++) { const c = st.stock.pop(); c.up = true; st.t[k].push(c); } moves++; A.sfx.tap(); settle(); render(); }
      return; }
    const ce = e.target.closest('.pc'); if (!ce) return; const id = +ce.dataset.id;
    if (st.stock.some(c => c.id === id)) { return T.felt.querySelector('[data-t=deal]').click(); }
    let k = -1, i = -1; st.t.forEach((p, kk) => { const ii = p.findIndex(c => c.id === id); if (ii >= 0) { k = kk; i = ii; } }); if (k < 0) return;
    const p = st.t[k]; if (!runOk(p, i)) return T.no(id);
    const c = p[i], order = [...Array(cols).keys()].map(j => (k + 1 + j) % cols).filter(j => j !== k);
    const top = j => st.t[j][st.t[j].length - 1];
    const tgt = order.find(j => top(j) && top(j).r === c.r + 1 && top(j).s === c.s) ?? order.find(j => top(j) && top(j).r === c.r + 1) ?? (i > 0 ? order.find(j => !st.t[j].length) : undefined);
    if (tgt === undefined) return T.no(id);
    save(); st.t[tgt].push(...p.splice(i)); moves++; A.sfx.tap(); settle(); render();
  });
  render();
}
let spSuits = 1;
R({ id: 'spider', name: 'Paciência Spider', emoji: '🕷️', color: '#2a3f8a', cat: 'Cartas', desc: '1, 2 ou 4 naipes', fmt: fmtT,
  start(root, A) {
    const pick = A.el('div', 'g-wrap'); root.appendChild(pick);
    pick.innerHTML = `<div class="msg">Escolha a dificuldade</div><div class="g-row"><button class="chip" data-n="1">♠ 1 naipe (fácil)</button><button class="chip" data-n="2">♠♥ 2 naipes</button><button class="chip" data-n="4">♠♥♦♣ 4 naipes</button></div>`;
    A.on(pick, 'click', e => { const b = e.target.closest('[data-n]'); if (!b) return; spSuits = +b.dataset.n; pick.remove(); spiderGame(root, A, 10, 2, spSuits, [6, 6, 6, 6, 5, 5, 5, 5, 5, 5]); });
  } });
R({ id: 'spiderette', name: 'Spiderette', emoji: '🕸️', color: '#5a2a8a', cat: 'Cartas', desc: 'Spider com 7 colunas', fmt: fmtT,
  start(root, A) { spiderGame(root, A, 7, 1, [1, 2, 4][A.d], [1, 2, 3, 4, 5, 6, 7]); } });

/* ============ FREECELL ============ */
R({ id: 'freecell', name: 'FreeCell', emoji: '🂮', color: '#1d5b8f', cat: 'Cartas', desc: 'Quase toda partida tem solução', fmt: fmtT,
  start(root, A) {
    const T = table(root, A, 8, 'blue');
    const d = A.shuffle(deck()); let st = { t: Array.from({ length: 8 }, () => []), c: [null, null, null, null], f: [[], [], [], []] };
    d.forEach((c, i) => { c.up = true; st.t[i % 8].push(c); });
    if (A.d !== 1) st.t.forEach(p => { const aces = p.filter(c => c.r === 1 || (A.d === 0 && c.r === 2)), rest = p.filter(c => !aces.includes(c)); p.length = 0; if (A.d === 0) p.push(...rest, ...aces.sort((a, b) => b.r - a.r)); else p.push(...aces, ...rest); });
    let hist = [], moves = 0, time = 0, started = false, won = false;
    const yTop = T.pad + 26, yTab = yTop + T.ch + T.gap * 2, maxH = T.H - yTab - 62;
    for (let i = 0; i < 4; i++) { T.slot(T.X(i), yTop, ''); T.slot(T.X(4 + i), yTop, 'A'); } for (let i = 0; i < 8; i++) T.slot(T.X(i), yTab);
    const info = A.el('div', 'cinfo'); T.felt.appendChild(info); T.tools([['undo', '↶ Desfazer']]);
    const hud = () => { info.innerHTML = `<span>⏱️ ${fmtT(time)}</span><span>🃏 ${moves} jogadas</span>`; };
    const render = () => { T.hideAll(); st.c.forEach((c, k) => c && T.put(c, T.X(k), yTop, 10)); st.f.forEach((p, k) => p.forEach((c, i) => T.put(c, T.X(4 + k), yTop, 20 + i))); st.t.forEach((p, k) => { const ys = fanY(p, yTab, maxH, T.ch); p.forEach((c, i) => T.put(c, T.X(k), ys[i], 100 + i)); }); hud(); };
    const save = () => { hist.push(JSON.stringify(st)); if (!started) { started = true; A.every(() => { if (!won) { time++; hud(); } }, 1000); } };
    const fIdx = c => { for (let k = 0; k < 4; k++) { const p = st.f[k], tp = p[p.length - 1]; if ((!tp && c.r === 1) || (tp && tp.s === c.s && tp.r === c.r - 1)) return k; } return -1; };
    const ok = (c, j) => { const tp = st.t[j][st.t[j].length - 1]; return !tp || (red(tp.s) !== red(c.s) && tp.r === c.r + 1); };
    const runOk = (p, i) => { for (let j = i; j < p.length - 1; j++) if (red(p[j].s) === red(p[j + 1].s) || p[j].r !== p[j + 1].r + 1) return false; return true; };
    const cap = toEmpty => (st.c.filter(x => !x).length + 1) * 2 ** (st.t.filter(p => !p.length).length - (toEmpty ? 1 : 0));
    const fr = () => { const o = [0, 0, 0, 0]; st.f.forEach(p => { if (p.length) o[p[0].s] = p.length; }); return o; };
    const autoF = () => { let m = true; while (m) { m = false; const f = fr();
      const tryC = (c, rm) => { if (!c) return false; const opp = red(c.s) ? [0, 3] : [1, 2]; if (c.r > 2 && !opp.every(o => f[o] >= c.r - 1)) return false; const k = fIdx(c); if (k < 0) return false; rm(); st.f[k].push(c); return true; };
      for (let k = 0; k < 4 && !m; k++) m = tryC(st.c[k], () => st.c[k] = null);
      for (const p of st.t) { if (m) break; m = tryC(p[p.length - 1], () => p.pop()); } } };
    const done = () => { moves++; autoF(); render(); if (!won && st.f.every(p => p.length === 13)) { won = true; A.sfx.win(); A.after(() => A.over({ title: 'Você venceu! 🎉', big: fmtT(time), sub: `${moves} jogadas`, value: time, lower: true }), 600); } };
    A.on(T.felt, 'click', e => {
      if (e.target.closest('[data-t=undo]')) { if (hist.length) { st = JSON.parse(hist.pop()); moves++; render(); } return; }
      const ce = e.target.closest('.pc'); if (!ce) return; const id = +ce.dataset.id;
      const ci = st.c.findIndex(c => c && c.id === id);
      if (ci >= 0) { const c = st.c[ci], fk = fIdx(c); if (fk >= 0) { save(); st.c[ci] = null; st.f[fk].push(c); A.sfx.pop(); return done(); }
        const j = [...Array(8).keys()].find(j => st.t[j].length && ok(c, j)) ?? [...Array(8).keys()].find(j => !st.t[j].length); if (j === undefined) return T.no(id); save(); st.c[ci] = null; st.t[j].push(c); A.sfx.tap(); return done(); }
      let k = -1, i = -1; st.t.forEach((p, kk) => { const ii = p.findIndex(c => c.id === id); if (ii >= 0) { k = kk; i = ii; } }); if (k < 0) return;
      const p = st.t[k], c = p[i], n = p.length - i; if (!runOk(p, i)) return T.no(id);
      if (n === 1) { const fk = fIdx(c); if (fk >= 0) { save(); st.f[fk].push(p.pop()); A.sfx.pop(); return done(); } }
      const order = [...Array(8).keys()].map(j => (k + 1 + j) % 8).filter(j => j !== k);
      let j = order.find(j => st.t[j].length && ok(c, j) && n <= cap(false));
      if (j === undefined && i > 0) j = order.find(j => !st.t[j].length && n <= cap(true));
      if (j !== undefined) { save(); st.t[j].push(...p.splice(i)); A.sfx.tap(); return done(); }
      if (n === 1) { const fc = st.c.findIndex(x => !x); if (fc >= 0) { save(); st.c[fc] = p.pop(); A.sfx.tap(); return done(); } }
      T.no(id);
    });
    render();
  } });

/* ============ MESA DE 4 JOGADORES (Copas, Espadas, Oito Maluco) ============ */
const V = c => c.r === 1 ? 14 : c.r;
const sortHand = h => h.sort((a, b) => a.s - b.s || V(a) - V(b));
function seats(T, A, names, emojis) {
  const pos = [[T.W / 2, T.H - 18], [34, T.H * .24], [T.W / 2, 66], [T.W - 34, T.H * .24]];
  return names.map((n, i) => { if (i === 0) return null; const s = A.el('div', 'seat', `<div class="av">${emojis[i]}</div><span>${n}</span><small></small>`); s.style.left = Math.max(2, Math.min(T.W - 94, pos[i][0] - 46)) + 'px'; s.style.top = (pos[i][1] - 30) + 'px'; s.style.width = '92px'; T.felt.appendChild(s); return s; });
}
function handPos(T, n, i) { const usable = T.W - 16 - T.cw, sp = n > 1 ? Math.min(T.cw * .92, usable / (n - 1)) : 0, w = sp * (n - 1) + T.cw; return [(T.W - w) / 2 + i * sp, T.H - T.ch - 70]; }
const trickXY = (T, p) => { const cx = T.W / 2 - T.cw / 2, cy = T.H * .42 - T.ch / 2; return [[cx, cy + T.ch * .45], [cx - T.cw * .9, cy], [cx, cy - T.ch * .45], [cx + T.cw * .9, cy]][p]; };
const seatXY = (T, p) => [[T.W / 2, T.H], [-T.cw, T.H * .42], [T.W / 2, -T.ch], [T.W + T.cw, T.H * .42]][p];
function panel(T, A, html) { const p = A.el('div', 'cpanel', html); T.felt.appendChild(p); return p; }

/* ---------- Copas ---------- */
R({ id: 'copas', name: 'Copas', emoji: '♥️', color: '#b3263f', cat: 'Cartas', desc: 'Fuja dos pontos', fmt: v => v + (v === 1 ? ' vitória' : ' vitórias'),
  start(root, A) {
    const NAMES = ['Você', 'Bia', 'Leo', 'Duda'], EM = ['🙂', '🦊', '🐻', '🐼'];
    const T = table(root, A, 7.6, 'wine'); const S = seats(T, A, NAMES, EM);
    let scores = [0, 0, 0, 0], round = 0, hands, taken, trick, leader, turn, broken, first, passSel = new Set(), busy = false, tricksN;
    const isQS = c => c.s === 0 && c.r === 12, pts = c => c.s === 1 ? 1 : isQS(c) ? 13 : 0;
    const info = A.el('div', 'cinfo'); T.felt.appendChild(info);
    const hud = () => { info.innerHTML = NAMES.map((n, i) => `<span>${n}: ${scores[i]}${taken ? ` (+${taken[i]})` : ''}</span>`).join(''); S.forEach((s, i) => { if (s) { s.classList.toggle('turn', turn === i && !busy); s.querySelector('small').textContent = hands ? `${hands[i].length} cartas` : ''; } }); };
    const legal = p => {
      const h = hands[p];
      if (!trick.length) { if (first) return h.filter(c => c.s === 3 && c.r === 2); if (!broken && h.some(c => c.s !== 1)) return h.filter(c => c.s !== 1); return h; }
      const ls = trick[0].c.s, f = h.filter(c => c.s === ls); if (f.length) return f;
      if (first) { const np = h.filter(c => !pts(c)); if (np.length) return np; } return h;
    };
    const render = () => {
      T.hideAll();
      const h = hands[0], L = turn === 0 && !busy && !passSel.size && phase === 'play' ? new Set(legal(0).map(c => c.id)) : null;
      h.forEach((c, i) => { const [x, y] = handPos(T, h.length, i); const e = T.put(c, x, y - (passSel.has(c.id) ? 18 : 0), 100 + i, true); e.classList.toggle('dim', !!L && !L.has(c.id)); e.classList.toggle('sel', passSel.has(c.id)); });
      trick.forEach((t, i) => { const [x, y] = trickXY(T, t.p); const e = T.put(t.c, x, y, 50 + i, true); e.classList.remove('dim', 'sel'); });
      hud();
    };
    let phase = 'pass';
    const deal = () => {
      const d = A.shuffle(deck()); hands = [0, 1, 2, 3].map(p => sortHand(d.slice(p * 13, p * 13 + 13).map(c => ({ ...c, up: true })))); taken = [0, 0, 0, 0]; trick = []; broken = false; first = true; tricksN = 0;
      const dir = round % 4; passSel = new Set();
      if (dir === 3) { phase = 'play'; startPlay(); return; }
      phase = 'pass'; render();
      const pn = panel(T, A, `<h4>Passe 3 cartas</h4><p>para ${['a esquerda (Bia)', 'a direita (Duda)', 'a frente (Leo)'][dir]}</p><button class="go" disabled>Escolha 3 cartas</button>`);
      pn.style.top = '30%';
      const btn = pn.querySelector('.go');
      const onSel = e => { const ce = e.target.closest('.pc'); if (!ce || phase !== 'pass') return; const id = +ce.dataset.id; if (!hands[0].some(c => c.id === id)) return; passSel.has(id) ? passSel.delete(id) : passSel.size < 3 && passSel.add(id); A.sfx.tap(); btn.disabled = passSel.size !== 3; btn.textContent = passSel.size === 3 ? 'Passar' : `Escolha ${3 - passSel.size} carta${3 - passSel.size === 1 ? '' : 's'}`; render(); };
      T.felt.addEventListener('click', onSel);
      btn.onclick = () => {
        T.felt.removeEventListener('click', onSel); pn.remove();
        const give = [0, 1, 2, 3].map(p => p === 0 ? hands[0].filter(c => passSel.has(c.id)) : cpuPass(p));
        const to = p => (p + [1, 3, 2][dir]) % 4;
        give.forEach((g, p) => { hands[p] = hands[p].filter(c => !g.includes(c)); });
        give.forEach((g, p) => hands[to(p)].push(...g)); hands.forEach(sortHand); passSel = new Set(); phase = 'play'; startPlay();
      };
    };
    const cpuPass = p => { const h = hands[p].slice().sort((a, b) => (isQS(b) ? 99 : b.s === 0 && V(b) > 12 ? 50 : b.s === 1 ? V(b) + 10 : V(b)) - (isQS(a) ? 99 : a.s === 0 && V(a) > 12 ? 50 : a.s === 1 ? V(a) + 10 : V(a))); return h.slice(0, 3); };
    const startPlay = () => { leader = hands.findIndex(h => h.some(c => c.s === 3 && c.r === 2)); turn = leader; render(); next(); };
    const cpuPick = p => {
      if (Math.random() < [.5, .12, 0][A.d]) { const L0 = legal(p); return L0[A.ri(L0.length)]; }
      const L = legal(p).slice().sort((a, b) => V(a) - V(b));
      if (!trick.length) { const safe = L.filter(c => !(c.s === 0 && V(c) >= 12)); return (safe.length ? safe : L)[0]; }
      const ls = trick[0].c.s;
      if (L[0].s === ls) {
        const win = Math.max(...trick.filter(t => t.c.s === ls).map(t => V(t.c))), hasPts = trick.some(t => pts(t.c));
        if (ls === 0 && L.some(isQS) && trick.some(t => t.c.s === 0 && V(t.c) > 12)) return L.find(isQS);
        const under = L.filter(c => V(c) < win && !isQS(c));
        if (trick.length === 3 && !hasPts) { const hi = L.filter(c => !isQS(c)); return (hi.length ? hi : L)[hi.length ? hi.length - 1 : 0]; }
        if (under.length) return under[under.length - 1];
        const nq = L.filter(c => !isQS(c)); return (nq.length ? nq : L)[0];
      }
      return L.find(isQS) || [...L].reverse().find(c => c.s === 1) || L[L.length - 1];
    };
    const play = (p, c) => {
      hands[p] = hands[p].filter(x => x.id !== c.id); if (c.s === 1) broken = true;
      const [sx, sy] = seatXY(T, p); if (p) T.put(c, sx, sy, 60, true);
      trick.push({ p, c }); A.sfx.tap(); requestAnimationFrame(() => render());
      if (trick.length === 4) {
        busy = true; const ls = trick[0].c.s, w = trick.filter(t => t.c.s === ls).sort((a, b) => V(b.c) - V(a.c))[0].p;
        A.after(() => { taken[w] += trick.reduce((a, t) => a + pts(t.c), 0); const [x, y] = seatXY(T, w); trick.forEach(t => T.put(t.c, x, y, 60, true)); A.after(() => { trick = []; first = false; leader = w; turn = w; busy = false; tricksN++; if (tricksN === 13) endHand(); else { render(); next(); } }, 350); }, 800);
      } else { turn = (p + 1) % 4; next(); }
    };
    const next = () => { render(); if (turn !== 0 && !busy) A.after(() => play(turn, cpuPick(turn)), 520); };
    const endHand = () => {
      const moon = taken.findIndex(t => t === 26);
      if (moon >= 0) { taken = taken.map((t, i) => i === moon ? 0 : 26); A.toast(`${NAMES[moon]} levou todos os pontos! 🌙`); }
      scores = scores.map((s, i) => s + taken[i]); round++; hud();
      const end = Math.max(...scores) >= 100, order = [0, 1, 2, 3].sort((a, b) => scores[a] - scores[b]);
      const pn = panel(T, A, `<h4>${end ? 'Fim de jogo' : `Fim da rodada ${round}`}</h4><table>${order.map(i => `<tr><td>${EM[i]} ${NAMES[i]}</td><td>+${taken[i]}</td><td>${scores[i]}</td></tr>`).join('')}</table><button class="go">${end ? 'Ver resultado' : 'Próxima rodada'}</button>`);
      pn.querySelector('.go').onclick = () => { pn.remove(); if (end) { const won = order[0] === 0; if (won) { const w = (A.best() || 0) + 1; A.over({ title: 'Você venceu! 🏆', big: scores[0], sub: `pontos · ${w} ${w === 1 ? 'vitória' : 'vitórias'}`, value: w }); } else A.over({ title: `${NAMES[order[0]]} venceu`, big: `${order.indexOf(0) + 1}º`, sub: `lugar · você fez ${scores[0]} pontos` }); } else deal(); };
    };
    A.on(T.felt, 'click', e => { if (phase !== 'play' || turn !== 0 || busy) return; const ce = e.target.closest('.pc'); if (!ce) return; const id = +ce.dataset.id; const c = legal(0).find(x => x.id === id); if (!c) { if (hands[0].some(x => x.id === id)) T.no(id); return; } play(0, c); });
    const help = panel(T, A, `<h4>Copas</h4><p>Cada ♥ vale 1 ponto e a Dama de ♠ vale 13. Quem fizer menos pontos ganha. O jogo acaba quando alguém passa de 100.</p><button class="go">Começar</button>`);
    help.querySelector('.go').onclick = () => { help.remove(); deal(); };
  } });

/* ---------- Espadas ---------- */
R({ id: 'espadas', name: 'Espadas', emoji: '♠️', color: '#263a5a', cat: 'Cartas', desc: 'Em dupla, aposte as vazas', fmt: v => v + (v === 1 ? ' vitória' : ' vitórias'),
  start(root, A) {
    const NAMES = ['Você', 'Bia', 'Leo', 'Duda'], EM = ['🙂', '🦊', '🐻', '🐼'], GOAL = 300;
    const T = table(root, A, 7.6); const S = seats(T, A, NAMES, EM);
    let score = [0, 0], bags = [0, 0], hands, bids, won, trick, turn, broken, busy = false, dealer = 3, nTricks, phase = 'bid';
    const team = p => p % 2; // 0: você e Leo, 1: Bia e Duda
    const info = A.el('div', 'cinfo'); T.felt.appendChild(info);
    const hud = () => { info.innerHTML = `<span>Você+Leo: ${score[0]}</span><span>Bia+Duda: ${score[1]}</span>`; S.forEach((s, i) => { if (s) { s.classList.toggle('turn', turn === i && !busy && phase === 'play'); s.querySelector('small').textContent = bids && bids[i] !== null ? `${won[i]}/${bids[i]} vazas` : ''; } }); A.score(bids && bids[0] !== null ? `Você: ${won[0]}/${bids[0]}` : ''); };
    const legal = p => { const h = hands[p]; if (!trick.length) return !broken && h.some(c => c.s !== 0) ? h.filter(c => c.s !== 0) : h; const f = h.filter(c => c.s === trick[0].c.s); return f.length ? f : h; };
    const winner = () => { const sp = trick.filter(t => t.c.s === 0), pool = sp.length ? sp : trick.filter(t => t.c.s === trick[0].c.s); return pool.sort((a, b) => V(b.c) - V(a.c))[0]; };
    const render = () => { T.hideAll(); const h = hands[0], L = turn === 0 && !busy && phase === 'play' ? new Set(legal(0).map(c => c.id)) : null; h.forEach((c, i) => { const [x, y] = handPos(T, h.length, i); const e = T.put(c, x, y, 100 + i, true); e.classList.toggle('dim', !!L && !L.has(c.id)); e.classList.remove('sel'); }); trick.forEach((t, i) => { const [x, y] = trickXY(T, t.p); T.put(t.c, x, y, 50 + i, true).classList.remove('dim'); }); hud(); };
    const cpuBid = p => { const h = hands[p]; let b = 0; h.forEach(c => { if (c.s === 0) { if (V(c) >= 12) b += 1; } else if (V(c) === 14) b += 1; else if (V(c) === 13 && h.filter(x => x.s === c.s).length <= 4) b += .7; }); const sp = h.filter(c => c.s === 0).length; if (sp > 3) b += sp - 3; return Math.max(1, Math.round(b)); };
    const deal = () => {
      const d = A.shuffle(deck()); hands = [0, 1, 2, 3].map(p => sortHand(d.slice(p * 13, p * 13 + 13).map(c => ({ ...c, up: true })))); bids = [null, null, null, null]; won = [0, 0, 0, 0]; trick = []; broken = false; nTricks = 0; phase = 'bid'; dealer = (dealer + 1) % 4; turn = (dealer + 1) % 4; render();
      const bidNext = () => {
        if (bids.every(b => b !== null)) { phase = 'play'; turn = (dealer + 1) % 4; render(); next(); return; }
        if (turn !== 0) { bids[turn] = cpuBid(turn); A.toast(`${NAMES[turn]} apostou ${bids[turn]}`); turn = (turn + 1) % 4; render(); A.after(bidNext, 650); return; }
        const pn = panel(T, A, `<h4>Quantas vazas você faz?</h4><p>Leo (sua dupla) ${bids[2] !== null ? 'apostou ' + bids[2] : 'ainda não apostou'}. 0 = "nulo" (vale 100 se não fizer nenhuma).</p><div class="bids">${Array.from({ length: 14 }, (_, i) => `<button data-b="${i}">${i}</button>`).join('')}</div>`);
        pn.style.top = '30%';
        pn.onclick = e => { const b = e.target.closest('[data-b]'); if (!b) return; bids[0] = +b.dataset.b; pn.remove(); turn = 1; render(); A.after(bidNext, 300); };
      };
      A.after(bidNext, 400);
    };
    const cpuPick = p => {
      if (Math.random() < [.5, .12, 0][A.d]) { const L0 = legal(p); return L0[A.ri(L0.length)]; }
      const L = legal(p).slice().sort((a, b) => V(a) - V(b)), need = bids[p] + bids[(p + 2) % 4] - won[p] - won[(p + 2) % 4];
      if (!trick.length) { const hi = L.filter(c => V(c) === 14); return need > 0 && hi.length ? hi[0] : L[0]; }
      const w = winner(), partnerWins = team(w.p) === team(p);
      const beats = c => (c.s === 0 && w.c.s !== 0) || (c.s === w.c.s && V(c) > V(w.c));
      if (partnerWins || need <= 0) { const nb = L.filter(c => !beats(c)); return nb.length ? nb[0] : L[0]; }
      const b = L.filter(beats); return b.length ? b[0] : L[0];
    };
    const play = (p, c) => {
      hands[p] = hands[p].filter(x => x.id !== c.id); if (c.s === 0) broken = true;
      const [sx, sy] = seatXY(T, p); if (p) T.put(c, sx, sy, 60, true); trick.push({ p, c }); A.sfx.tap(); requestAnimationFrame(render);
      if (trick.length === 4) { busy = true; const w = winner().p; A.after(() => { won[w]++; const [x, y] = seatXY(T, w); trick.forEach(t => T.put(t.c, x, y, 60, true)); A.after(() => { trick = []; turn = w; busy = false; if (++nTricks === 13) endHand(); else { render(); next(); } }, 350); }, 800); }
      else { turn = (p + 1) % 4; next(); }
    };
    const next = () => { render(); if (turn !== 0 && !busy && phase === 'play') A.after(() => play(turn, cpuPick(turn)), 520); };
    const endHand = () => {
      const lines = [];
      for (const t of [0, 1]) {
        let d = 0; const ps = [t, t + 2];
        ps.forEach(p => { if (bids[p] === 0) { d += won[p] === 0 ? 100 : -100; lines.push(`${NAMES[p]} nulo ${won[p] === 0 ? '✔ +100' : '✘ −100'}`); } });
        const bid = ps.reduce((a, p) => a + bids[p], 0), got = ps.reduce((a, p) => a + won[p], 0);
        if (bid > 0) { if (got >= bid) { d += bid * 10 + (got - bid); bags[t] += got - bid; if (bags[t] >= 10) { bags[t] -= 10; d -= 100; lines.push('10 sobras: −100'); } } else d -= bid * 10; }
        score[t] += d; lines.push(`${t ? 'Bia+Duda' : 'Você+Leo'}: apostou ${bid}, fez ${got} → ${d >= 0 ? '+' : ''}${d}`);
      }
      hud(); const end = score.some(s => s >= GOAL) && score[0] !== score[1];
      const pn = panel(T, A, `<h4>${end ? 'Fim de jogo' : 'Fim da mão'}</h4><p>${lines.join('<br>')}</p><table><tr><td>Você + Leo</td><td>${score[0]}</td></tr><tr><td>Bia + Duda</td><td>${score[1]}</td></tr></table><button class="go">${end ? 'Ver resultado' : 'Próxima mão'}</button>`);
      pn.querySelector('.go').onclick = () => { pn.remove(); if (end) { if (score[0] > score[1]) { const w = (A.best() || 0) + 1; A.over({ title: 'Vocês venceram! 🏆', big: `${score[0]} × ${score[1]}`, sub: `${w} ${w === 1 ? 'vitória' : 'vitórias'}`, value: w }); } else A.over({ title: 'Bia e Duda venceram', big: `${score[0]} × ${score[1]}`, sub: 'Tente de novo!' }); } else deal(); };
    };
    A.on(T.felt, 'click', e => { if (phase !== 'play' || turn !== 0 || busy) return; const ce = e.target.closest('.pc'); if (!ce) return; const id = +ce.dataset.id, c = legal(0).find(x => x.id === id); if (!c) { if (hands[0].some(x => x.id === id)) T.no(id); return; } play(0, c); });
    const help = panel(T, A, `<h4>Espadas</h4><p>Você joga em dupla com o Leo. Cada um aposta quantas vazas vai ganhar. ♠ sempre ganha dos outros naipes. Quem chegar a ${GOAL} pontos vence.</p><button class="go">Começar</button>`);
    help.querySelector('.go').onclick = () => { help.remove(); deal(); };
  } });

/* ---------- Oito Maluco ---------- */
R({ id: 'oito', name: 'Oito Maluco', emoji: '🎴', color: '#c76a12', cat: 'Cartas', desc: 'Descarte tudo primeiro', fmt: v => v + (v === 1 ? ' vitória' : ' vitórias'),
  start(root, A) {
    const NAMES = ['Você', 'Bia', 'Leo', 'Duda'], EM = ['🙂', '🦊', '🐻', '🐼'];
    const T = table(root, A, 7.6); const S = seats(T, A, NAMES, EM);
    const d = A.shuffle(deck()).map(c => ({ ...c, up: true }));
    let hands = [0, 1, 2, 3].map(() => sortHand(d.splice(0, 6))), pile = [], suit, turn = 0, busy = false, drew = 0, over = false;
    while (d[d.length - 1].r === 8) d.unshift(d.pop()); pile.push(d.pop()); suit = pile[0].s;
    const info = A.el('div', 'cinfo'); T.felt.appendChild(info);
    const cx = T.W / 2, cy = T.H * .42 - T.ch / 2;
    const tools = T.tools([['draw', '🂠 Comprar'], ['pass', 'Passar']]);
    const can = c => c.r === 8 || c.s === suit || c.r === pile[pile.length - 1].r;
    const render = () => {
      T.hideAll();
      d.forEach((c, i) => T.put(c, cx - T.cw - 8 - Math.min(i, 6) * .5, cy, 10 + i, false));
      pile.slice(-5).forEach((c, i) => T.put(c, cx + 8 + i * 1.5, cy, 30 + i, true).classList.remove('dim'));
      const h = hands[0]; h.forEach((c, i) => { const [x, y] = handPos(T, h.length, i); T.put(c, x, y, 100 + i, true).classList.toggle('dim', turn === 0 && !busy && !can(c)); });
      [1, 2, 3].forEach(p => hands[p].forEach((c, i) => { const [sx, sy] = [[0, 0], [8, T.H * .42 - T.ch / 2 + i * 6 - hands[p].length * 3], [T.W / 2 - T.cw / 2 + i * 8 - hands[p].length * 4, 112], [T.W - T.cw - 8, T.H * .42 - T.ch / 2 + i * 6 - hands[p].length * 3]][p]; T.put(c, sx, sy, 200 + i, false); }));
      info.innerHTML = `<span>Naipe da vez: <b style="color:${red(suit) ? '#ff8a9a' : '#fff'}">${SUITS[suit]}</b></span>`;
      S.forEach((s, i) => { if (s) { s.classList.toggle('turn', turn === i); s.querySelector('small').textContent = `${hands[i].length} cartas`; } });
      tools.querySelector('[data-t=draw]').disabled = turn !== 0 || drew >= 3 || busy; tools.querySelector('[data-t=pass]').hidden = !(turn === 0 && drew >= 3 && !hands[0].some(can));
    };
    const refill = () => { if (!d.length && pile.length > 1) { const top = pile.pop(); d.push(...A.shuffle(pile)); pile = [top]; } };
    const finish = p => { over = true; A.after(() => { if (p === 0) { const w = (A.best() || 0) + 1; A.over({ title: 'Você venceu! 🎉', big: '🏆', sub: `${w} ${w === 1 ? 'vitória' : 'vitórias'}`, value: w }); } else A.over({ title: `${NAMES[p]} venceu`, big: EM[p], sub: 'Tente de novo!' }); }, 600); };
    const play = (p, c, chosen) => {
      hands[p] = hands[p].filter(x => x.id !== c.id); pile.push(c); suit = c.r === 8 ? chosen : c.s; A.sfx.tap();
      if (c.r === 8) A.toast(`${NAMES[p]} mudou para ${SUITS[suit]}`);
      if (!hands[p].length) { render(); return finish(p); }
      turn = (p + 1) % 4; drew = 0; render(); next();
    };
    const cpu = p => {
      const h = hands[p], ok = h.filter(can);
      if (!ok.length) { refill(); if (d.length && drew < 3) { h.push(d.pop()); drew++; render(); return A.after(() => cpu(p), 380); } turn = (p + 1) % 4; drew = 0; render(); return next(); }
      const non8 = ok.filter(c => c.r !== 8); const c = Math.random() < [.5, .12, 0][A.d] ? ok[A.ri(ok.length)] : (non8.length ? non8 : ok).sort((a, b) => V(b) - V(a))[0];
      const cnt = [0, 0, 0, 0]; h.forEach(x => { if (x.id !== c.id && x.r !== 8) cnt[x.s]++; });
      play(p, c, cnt.indexOf(Math.max(...cnt)));
    };
    const next = () => { if (over) return; if (turn !== 0) { busy = true; A.after(() => { busy = false; cpu(turn); }, 650); } render(); };
    A.on(T.felt, 'click', e => {
      if (turn !== 0 || busy || over) return;
      const t = e.target.closest('[data-t]');
      if (t) { if (t.dataset.t === 'draw' && drew < 3) { refill(); if (d.length) { hands[0].push(d.pop()); sortHand(hands[0]); drew++; A.sfx.tap(); render(); } } if (t.dataset.t === 'pass') { turn = 1; drew = 0; next(); } return; }
      const ce = e.target.closest('.pc'); if (!ce) return; const id = +ce.dataset.id;
      if (d.some(c => c.id === id)) return tools.querySelector('[data-t=draw]').click();
      const c = hands[0].find(x => x.id === id); if (!c) return; if (!can(c)) return T.no(id);
      if (c.r === 8) { const pn = panel(T, A, `<h4>Escolha o naipe</h4><div class="suits">${SUITS.map((s, i) => `<button data-s="${i}" style="color:${red(i) ? '#d3263b' : '#1b1b2a'}">${s}</button>`).join('')}</div>`); pn.onclick = ev => { const b = ev.target.closest('[data-s]'); if (!b) return; pn.remove(); play(0, c, +b.dataset.s); }; return; }
      play(0, c);
    });
    render();
    const help = panel(T, A, `<h4>Oito Maluco</h4><p>Jogue uma carta do mesmo naipe ou do mesmo número da mesa. O <b>8</b> vale qualquer hora e muda o naipe. Sem jogada? Compre até 3 cartas. Quem descartar tudo primeiro vence!</p><button class="go">Começar</button>`);
    help.querySelector('.go').onclick = () => help.remove();
  } });
window.CARDS = { R, SUITS, RANKS, red, deck, cardEl, table, fanY, seats, handPos, trickXY, seatXY, panel, fmtT };
})();
