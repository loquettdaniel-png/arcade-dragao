/* Quebra-cabeças 2: Porcas e Parafusos, Escape, Flechas, Pintura de Labirinto, Tap Match, Números Iguais, Caça-Palavras, Antiestresse */
'use strict';
const PZ3 = (() => {
const rnd = n => Math.random() * n | 0;
const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* ---------- Escape (carros) ---------- */
function rhSolve(cars, limit = 60000) { // cars: {r,c,len,h}; carro 0 é o vermelho (linha 2, horizontal)
  const N = 6, key = s => s.join(','), start = cars.map(c => c.h ? c.c : c.r);
  const occ = s => { const g = new Int8Array(36).fill(-1); cars.forEach((c, k) => { for (let j = 0; j < c.len; j++) g[c.h ? c.r * N + s[k] + j : (s[k] + j) * N + c.c] = k; }); return g; };
  const seen = new Map([[key(start), 0]]); let q = [start], d = 0;
  while (q.length) {
    const nq = [];
    for (const s of q) {
      if (s[0] === 4) return { moves: d };
      const g = occ(s);
      cars.forEach((c, k) => { for (const dir of [-1, 1]) { let p = s[k]; for (;;) { p += dir; if (p < 0 || p + c.len > N) break; const cell = dir < 0 ? p : p + c.len - 1; const idx = c.h ? c.r * N + cell : cell * N + c.c; if (g[idx] >= 0) break; const ns = s.slice(); ns[k] = p; const kk = key(ns); if (!seen.has(kk)) { seen.set(kk, d + 1); nq.push(ns); } } } });
      if (seen.size > limit) return null;
    }
    q = nq; d++;
  }
  return null;
}
function rhGen(target, budget = 350) {
  let best = null; const t0 = Date.now();
  while (Date.now() - t0 < budget || !best) {
    const N = 6, g = new Int8Array(36).fill(-1), cars = [];
    const put = (c) => { for (let j = 0; j < c.len; j++) { const i = c.h ? c.r * N + c.c + j : (c.r + j) * N + c.c; if (g[i] >= 0) return false; } for (let j = 0; j < c.len; j++) g[c.h ? c.r * N + c.c + j : (c.r + j) * N + c.c] = cars.length; cars.push(c); return true; };
    put({ r: 2, c: rnd(3), len: 2, h: true });
    const n = 7 + rnd(6); let tries = 0;
    while (cars.length < n + 1 && tries++ < 200) { const h = Math.random() < .5, len = Math.random() < .25 ? 3 : 2; const r = h ? rnd(6) : rnd(7 - len), c = h ? rnd(7 - len) : rnd(6); if (h && r === 2) continue; put({ r, c, len, h }); }
    const s = rhSolve(cars); if (!s || s.moves < 2) continue;
    if (!best || s.moves > best.moves) best = { cars, moves: s.moves };
    if (best.moves >= target) break;
  }
  return best;
}
/* ---------- Flechas ---------- */
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // cima, direita, baixo, esquerda (dx,dy)
function arGen(W, H, fill) {
  const g = Array(W * H).fill(-1); for (let i = 0; i < W * H; i++) if (Math.random() < fill) g[i] = rnd(4);
  const clear = (g2, i) => { const [dx, dy] = DIRS[g2[i]]; let x = i % W + dx, y = (i / W | 0) + dy; while (x >= 0 && x < W && y >= 0 && y < H) { if (g2[y * W + x] >= 0) return false; x += dx; y += dy; } return true; };
  for (let it = 0; it < 500; it++) {
    const g2 = g.slice(); let ch = true; while (ch) { ch = false; for (let i = 0; i < W * H; i++) if (g2[i] >= 0 && clear(g2, i)) { g2[i] = -1; ch = true; } }
    const left = []; g2.forEach((v, i) => v >= 0 && left.push(i)); if (!left.length) return g;
    const i = left[rnd(left.length)]; const opts = shuf([0, 1, 2, 3]).filter(d => { const t = g2.slice(); t[i] = d; return clear(t, i); });
    if (opts.length) g[i] = opts[0]; else g[i] = -1;
  }
  return g;
}
/* ---------- Labirinto de pintura ---------- */
function mzGen(W, H, target) {
  for (let t = 0; t < 50; t++) {
    const open = new Uint8Array(W * H), prot = new Uint8Array(W * H); const st = rnd(W * H); let cur = st; open[cur] = 1; let cnt = 1, steps = 0;
    while (cnt < W * H * target && steps++ < 4000) {
      const d = rnd(4), [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][d]; let x = cur % W, y = cur / W | 0;
      let maxL = 0; for (let k = 1; ; k++) { const nx = x + dx * k, ny = y + dy * k; if (nx < 0 || ny < 0 || nx >= W || ny >= H || prot[ny * W + nx]) break; maxL = k; }
      if (!maxL) continue;
      // se já existe caminho aberto, a bola só para numa parede: escolha um tamanho que termine antes de uma parede (ou na borda)
      const L = 1 + rnd(maxL); const ex = x + dx * (L + 1), ey = y + dy * (L + 1);
      let okStop = ex < 0 || ey < 0 || ex >= W || ey >= H || !open[ey * W + ex];
      if (!okStop) continue;
      for (let k = 1; k <= L; k++) { const i = (y + dy * k) * W + x + dx * k; if (!open[i]) { open[i] = 1; cnt++; } }
      if (!(ex < 0 || ey < 0 || ex >= W || ey >= H)) prot[ey * W + ex] = 1;
      cur = (y + dy * L) * W + x + dx * L;
    }
    if (cnt >= W * H * target * .9) return { open, start: st };
  }
  return null;
}
return { rhSolve, rhGen, arGen, mzGen, DIRS };
})();

(() => {
if (typeof Arcade === 'undefined') return;
const R = Arcade.register;
const rnd = n => Math.random() * n | 0;
const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const css = document.createElement('style');
css.textContent = `
.bolts{display:flex;flex-wrap:wrap;gap:18px 14px;justify-content:center;max-width:440px;padding:10px}
.bolt{position:relative;width:58px;display:flex;flex-direction:column-reverse;align-items:center;padding-bottom:10px;transition:transform .2s}
.bolt::before{content:"";position:absolute;bottom:10px;top:0;left:50%;width:12px;transform:translateX(-50%);border-radius:6px 6px 0 0;background:repeating-linear-gradient(180deg,#c9ccd6 0 4px,#8d92a3 4px 7px)}
.bolt::after{content:"";position:absolute;bottom:0;left:0;right:0;height:12px;border-radius:6px;background:linear-gradient(180deg,#a8adbd,#6b7082)}
.bolt.sel{transform:translateY(-12px)}
.bolt.sel s:last-child{transform:translateY(-14px);filter:brightness(1.2)}
.bolt.full::after{background:linear-gradient(180deg,#6ee7b7,#2fbf71)}
.bolt s{position:relative;z-index:1;width:52px;flex:none;text-decoration:none;clip-path:polygon(12% 0,88% 0,100% 50%,88% 100%,12% 100%,0 50%);box-shadow:inset 0 -5px 0 rgba(0,0,0,.25),inset 0 4px 0 rgba(255,255,255,.35);transition:transform .2s;margin-top:2px}
.rh{position:relative;width:min(90vw,380px);aspect-ratio:1;background:#2a2150;border-radius:14px;box-shadow:0 0 0 6px #4a3a80,0 12px 30px rgba(0,0,0,.4);touch-action:none}
.rh .gridbg{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.06) 1px,transparent 1px);background-size:16.666% 16.666%}
.rh .exit{position:absolute;right:-10px;top:33.33%;height:16.66%;width:10px;background:#ffd23f;border-radius:0 6px 6px 0;box-shadow:0 0 12px #ffd23f}
.rh b{position:absolute;border-radius:10px;box-shadow:inset 0 -5px 0 rgba(0,0,0,.25),inset 0 3px 0 rgba(255,255,255,.3),0 3px 8px rgba(0,0,0,.4);transition:left .12s,top .12s;display:grid;place-items:center;font-size:22px}
.rh b.drag{transition:none;filter:brightness(1.12)}
.arw{display:grid;gap:3px;width:min(94vw,420px);touch-action:manipulation}
.arw i{aspect-ratio:1;border-radius:10px;display:grid;place-items:center;font-style:normal;font-weight:900;font-size:min(6vw,24px);color:#fff;transition:transform .35s ease-in,opacity .35s}
.arw i.a{background:linear-gradient(180deg,#5a4aa0,#3d3270);box-shadow:inset 0 -3px 0 rgba(0,0,0,.3)}
.arw i.no{animation:cno .3s;background:#a3263f}
.arw i.e{background:rgba(255,255,255,.03)}
.tm{position:relative;width:min(94vw,420px);touch-action:manipulation}
.tm b{position:absolute;border-radius:10px;background:linear-gradient(180deg,#fffaf0,#efe3c8);box-shadow:0 4px 0 #b9a77e,0 6px 8px rgba(0,0,0,.35);display:grid;place-items:center;transition:filter .2s,transform .2s}
.tm b.lock{filter:brightness(.5) saturate(.6)}
.tray{display:flex;gap:4px;padding:6px;border-radius:14px;background:rgba(0,0,0,.35);border:1.5px solid rgba(217,178,90,.5);min-height:58px;width:min(94vw,400px);justify-content:flex-start}
.tray b{width:calc((100% - 24px) / 7);aspect-ratio:1;border-radius:9px;background:linear-gradient(180deg,#fffaf0,#efe3c8);display:grid;place-items:center;font-size:24px;animation:dpop .2s}
.nm{display:grid;grid-template-columns:repeat(9,1fr);gap:3px;width:min(94vw,420px);max-height:56vh;overflow:auto;padding:2px}
.nm i{aspect-ratio:1;border-radius:9px;display:grid;place-items:center;font:800 min(6vw,24px) Inter;font-style:normal;background:rgba(255,255,255,.08);color:#fff;transition:all .15s}
.nm i.x{background:transparent;color:transparent}
.nm i.sel{background:#ffd23f;color:#2a1a04;transform:scale(1.08)}
.nm i.hint{box-shadow:0 0 0 3px #3ddc97}
.ws{display:grid;gap:0;width:min(94vw,430px);touch-action:none;user-select:none;position:relative;background:#f6f1ff;border-radius:12px;padding:4px}
.ws i{aspect-ratio:1;display:grid;place-items:center;font:800 min(4.6vw,19px) Inter;font-style:normal;color:#2a1d5a;position:relative;z-index:1}
.ws svg{position:absolute;inset:4px;width:calc(100% - 8px);height:calc(100% - 8px);z-index:0;stroke:none;fill:none;pointer-events:none}
.wlist{display:flex;flex-wrap:wrap;gap:5px 10px;justify-content:center;max-width:430px;font:700 13px Inter;color:#cfc6ea}
.wlist s{opacity:.4}
.popit{display:grid;gap:4px;padding:14px;border-radius:40px;touch-action:none;user-select:none;box-shadow:0 12px 30px rgba(0,0,0,.4),inset 0 2px 0 rgba(255,255,255,.4)}
.popit i{aspect-ratio:1;border-radius:50%;box-shadow:inset 0 -6px 8px rgba(0,0,0,.25),inset 0 5px 6px rgba(255,255,255,.55),0 3px 4px rgba(0,0,0,.2);transition:box-shadow .12s,transform .12s}
.popit i.p{box-shadow:inset 0 6px 9px rgba(0,0,0,.35),inset 0 -3px 5px rgba(255,255,255,.3);transform:scale(.94)}
.popit i.h{visibility:hidden}
`;
document.head.appendChild(css);
const PAL = ['#ff5d73', '#4cc9f0', '#ffd23f', '#3ddc97', '#a28cff', '#ff9f43', '#f06bd8', '#1f6fe5', '#8ad94a', '#ffffff', '#8a5a2e', '#16c7b5'];
const lvFmt = v => 'nível ' + v;
function done(root, A, title, sub, btn, cb) {
  A.sfx.win(); A.buzz([30, 40, 60]);
  if ((btn === 'Próximo nível' || btn === 'Próximo') && A.solved && A.solved()) return;
  if (btn === 'Próximo nível') { const f = A.el('div', 'pz-flash', `<div>${title}<small>${sub}</small></div>`); root.appendChild(f); A.after(() => { f.remove(); cb(); }, 1100); return; }
  const p = A.el('div', 'pz-done', `<div><h4>${title}</h4><p>${sub}</p><button>${btn}</button></div>`); root.appendChild(p);
  p.querySelector('button').onclick = () => { p.remove(); cb(); };
}
function levels(A, root, go) {
  let cur = (A.best() || 0) + 1;
  const L = { get: () => cur, win: n => { A.record(n); cur = n + 1; } };
  if (!root || !levels.pick) return L;
  const pick = () => {
    const best = A.best() || 0, top = Math.max(40, best + 10);
    const p = A.el('div', 'pz-pick', `<div><h4>Escolha o nível</h4><button class="pz-go">▶ Continuar · Nível ${best + 1}</button><div class="pz-grid">${Array.from({ length: top }, (_, i) => i + 1).map(n => `<button data-n="${n}" class="${n <= best ? 'ok' : n === best + 1 ? 'nx' : ''}">${n}${n <= best ? '<small>✓</small>' : ''}</button>`).join('')}</div></div>`);
    root.appendChild(p);
    const choose = n => { cur = n; p.remove(); A.sfx.tap(); go(); };
    p.querySelector('.pz-go').onclick = () => choose(best + 1);
    p.querySelectorAll('[data-n]').forEach(b => b.onclick = () => choose(+b.dataset.n));
    const nx = p.querySelector('.nx'); if (nx) nx.scrollIntoView({ block: 'center' });
  };
  pick();
  A.after(() => { const lv = root.querySelector('#lv'); if (lv) { lv.classList.add('pz-lvbtn'); lv.title = 'Trocar nível'; A.on(lv, 'click', () => { if (!root.querySelector('.pz-pick')) pick(); }); } }, 0);
  return L;
}
function wrapLv(root, A, html) { const w = A.el('div', 'g-wrap'); root.appendChild(w); w.innerHTML = `<div class="pz-top"><span class="pz-lv" id="lv"></span><span class="pz-lv" id="ex" style="display:none"></span></div>` + html; return w; }

/* ======================= PORCAS E PARAFUSOS ======================= */
R({ id: 'porcas', name: 'Porcas e Parafusos', emoji: '🔩', color: '#6b7082', cat: 'Quebra-cabeça', desc: 'Separe as porcas por cor', fmt: lvFmt,
  start(root, A) {
    const L = levels(A, root, () => newGame()), CAP = 4; const w = wrapLv(root, A, `<div class="bolts"></div><div class="g-row"><button class="chip" data-a="undo">↶ Desfazer</button><button class="chip" data-a="add">➕ Parafuso extra</button><button class="chip" data-a="new">🔄 Recomeçar</button></div>`);
    const Bx = w.querySelector('.bolts'); let bolts, start, sel = -1, hist, lvl, extra, over;
    const nutH = Math.min(30, (root.clientHeight - 280) / 2 / CAP);
    const newGame = () => { lvl = L.get(); const gv = lvl + [0, 3, 7][A.d]; const nc = Math.min(10, 3 + Math.floor((gv - 1) / 2)); bolts = PZ.sortGen(nc, CAP, true); start = JSON.stringify(bolts); sel = -1; hist = []; extra = true; over = false; w.querySelector('#lv').textContent = `Nível ${lvl}`; render(); };
    const render = () => {
      Bx.innerHTML = bolts.map((t, i) => `<div class="bolt ${i === sel ? 'sel' : ''} ${t.length === CAP && t.every(v => v === t[0]) ? 'full' : ''}" data-t="${i}" style="height:${nutH * CAP + 36}px">${t.map(v => `<s style="height:${nutH - 2}px;background:linear-gradient(90deg,${PAL[v]}aa,${PAL[v]} 40%,${PAL[v]}cc)"></s>`).join('')}</div>`).join('');
      w.querySelector('[data-a=add]').disabled = !extra;
    };
    A.on(w, 'click', e => {
      const a = e.target.closest('[data-a]');
      if (a) { if (a.dataset.a === 'undo' && hist.length) { bolts = JSON.parse(hist.pop()); sel = -1; render(); } if (a.dataset.a === 'add' && extra) { extra = false; hist.push(JSON.stringify(bolts)); bolts.push([]); render(); } if (a.dataset.a === 'new') { bolts = JSON.parse(start); hist = []; sel = -1; extra = true; render(); } return; }
      const t = e.target.closest('[data-t]'); if (!t || over) return; const i = +t.dataset.t;
      if (sel < 0) { if (bolts[i].length) { sel = i; A.sfx.tone(700, .04, 'square', .03); render(); } return; }
      if (sel === i) { sel = -1; return render(); }
      const Aa = bolts[sel], B = bolts[i], top = Aa[Aa.length - 1];
      if (B.length >= CAP || (B.length && B[B.length - 1] !== top)) { A.buzz(25); sel = B.length ? i : -1; return render(); }
      hist.push(JSON.stringify(bolts)); B.push(Aa.pop()); A.sfx.tone(500 + B.length * 70, .07, 'triangle', .07); sel = -1; render();
      if (B.length === CAP && B.every(v => v === B[0])) { A.sfx.pop(); A.buzz(20); }
      if (bolts.every(x => !x.length || (x.length === CAP && x.every(v => v === x[0])))) { over = true; L.win(lvl); done(root, A, 'Tudo apertado! 🔩', `Nível ${lvl} concluído`, 'Próximo nível', newGame); }
    });
    newGame();
  } });

/* ======================= ESCAPE ======================= */
const CARC = ['#3a8dde', '#2fbf71', '#ff9f43', '#a28cff', '#16c7b5', '#f06bd8', '#8ad94a', '#ffd23f', '#6b7082', '#c97b3a', '#1f6fe5', '#ff7aa8', '#7a6aa8'];
R({ id: 'escape', name: 'Escape', emoji: '🚗', color: '#e8384f', cat: 'Quebra-cabeça', desc: 'Tire o carro vermelho', fmt: lvFmt,
  start(root, A) {
    const L = levels(A, root, () => newGame()); const w = wrapLv(root, A, `<div class="msg" style="font-size:14px;color:#cfc6ea;font-weight:600">Arraste os carros e leve o vermelho até a saída →</div><div class="rh"><div class="gridbg"></div><div class="exit"></div></div><div class="tally" id="t"></div><div class="g-row"><button class="chip" data-a="undo">↶ Desfazer</button><button class="chip" data-a="new">🔄 Recomeçar</button></div>`);
    const box = w.querySelector('.rh'); let cars, init, pos, moves, min, lvl, hist, drag = null, over;
    const newGame = () => { lvl = L.get(); const gv = lvl + [0, 3, 7][A.d]; const g = PZ3.rhGen(Math.min(22, 3 + gv)); cars = g.cars; min = g.moves; init = cars.map(c => c.h ? c.c : c.r); pos = init.slice(); moves = 0; hist = []; over = false; w.querySelector('#lv').textContent = `Nível ${lvl}`; build(); };
    const build = () => { box.querySelectorAll('b').forEach(b => b.remove()); cars.forEach((c, k) => { const b = A.el('b', '', k === 0 ? '🚗' : ''); b.dataset.k = k; b.style.background = k === 0 ? 'linear-gradient(180deg,#ff6b7d,#d3263b)' : `linear-gradient(180deg,${CARC[k % CARC.length]},${CARC[k % CARC.length]}bb)`; box.appendChild(b); }); place(); };
    const place = () => { const s = 100 / 6; box.querySelectorAll('b').forEach(b => { const k = +b.dataset.k, c = cars[k], p = drag && drag.k === k ? drag.p : pos[k]; const r = c.h ? c.r : p, cc = c.h ? p : c.c; b.style.left = `calc(${cc * s}% + 3px)`; b.style.top = `calc(${r * s}% + 3px)`; b.style.width = `calc(${(c.h ? c.len : 1) * s}% - 6px)`; b.style.height = `calc(${(c.h ? 1 : c.len) * s}% - 6px)`; }); w.querySelector('#t').innerHTML = `<span>Movimentos<b>${moves}</b></span><span>Mínimo<b>${min}</b></span>`; };
    const range = k => { const c = cars[k], g = new Int8Array(36).fill(-1); cars.forEach((o, j) => { if (j === k) return; for (let t = 0; t < o.len; t++) g[o.h ? o.r * 6 + pos[j] + t : (pos[j] + t) * 6 + o.c] = j; }); let lo = pos[k], hi = pos[k]; const free = p => c.h ? g[c.r * 6 + p] < 0 : g[p * 6 + c.c] < 0; while (lo - 1 >= 0 && free(lo - 1)) lo--; while (hi + c.len < 6 && free(hi + c.len)) hi++; return [lo, hi]; };
    A.on(box, 'pointerdown', e => { const b = e.target.closest('b'); if (!b || over) return; e.preventDefault(); const k = +b.dataset.k, [lo, hi] = range(k); drag = { k, p: pos[k], sx: e.clientX, sy: e.clientY, lo, hi, p0: pos[k] }; b.classList.add('drag'); });
    A.on(window, 'pointermove', e => { if (!drag) return; const c = cars[drag.k], cell = box.clientWidth / 6; const d = (c.h ? e.clientX - drag.sx : e.clientY - drag.sy) / cell; drag.p = Math.max(drag.lo, Math.min(drag.hi + (drag.k === 0 && drag.hi === 4 ? .6 : 0), drag.p0 + d)); place(); });
    A.on(window, 'pointerup', () => {
      if (!drag) return; const k = drag.k, np = Math.max(drag.lo, Math.min(drag.hi, Math.round(drag.p))); box.querySelector(`[data-k="${k}"]`).classList.remove('drag'); drag = null;
      if (np !== pos[k]) { hist.push(pos.slice()); pos[k] = np; moves++; A.sfx.tone(380, .06, 'triangle', .06); }
      place();
      if (pos[0] === 4) { over = true; const b = box.querySelector('[data-k="0"]'); b.style.transition = 'left .45s ease-in'; b.style.left = '110%'; A.sfx.good(); L.win(lvl); A.after(() => done(root, A, 'Escapou! 🚗💨', `${moves} movimentos (mínimo ${min})`, 'Próximo nível', newGame), 500); }
    });
    A.on(w, 'click', e => { const a = e.target.closest('[data-a]'); if (!a || over) return; if (a.dataset.a === 'undo' && hist.length) { pos = hist.pop(); moves++; place(); } if (a.dataset.a === 'new') { pos = init.slice(); moves = 0; hist = []; place(); } });
    newGame();
  } });

/* ======================= FLECHAS ======================= */
const ARROW = ['↑', '→', '↓', '←'];
R({ id: 'flechas', name: 'Flechas', emoji: '➡️', color: '#5a4aa0', cat: 'Quebra-cabeça', desc: 'Solte as flechas na ordem certa', fmt: lvFmt,
  start(root, A) {
    const L = levels(A, root, () => newGame()); const w = wrapLv(root, A, `<div class="msg" style="font-size:14px;color:#cfc6ea;font-weight:600">Toque numa flecha para ela voar. Se bater em outra, perde uma vida!</div><div class="arw"></div><div class="tally" id="t"></div>`);
    const G = w.querySelector('.arw'); let Wd, Hd, g, lives, lvl, over, busy;
    const newGame = () => { lvl = L.get(); const gv = lvl + [0, 3, 7][A.d]; Wd = Math.min(8, 4 + Math.floor((gv - 1) / 3)); Hd = Math.min(10, Wd + 1 + (gv > 6 ? 1 : 0)); g = PZ3.arGen(Wd, Hd, Math.min(.92, .7 + gv * .02)); lives = 3; over = false; busy = false; G.style.gridTemplateColumns = `repeat(${Wd},1fr)`; G.style.width = `min(94vw,${Math.min(440, Wd * 60)}px)`; w.querySelector('#lv').textContent = `Nível ${lvl}`; render(); };
    const render = () => { G.innerHTML = g.map((v, i) => `<i data-i="${i}" class="${v >= 0 ? 'a' : 'e'}">${v >= 0 ? ARROW[v] : ''}</i>`).join(''); w.querySelector('#t').innerHTML = `<span>Vidas ${'❤️'.repeat(lives)}${'🖤'.repeat(3 - lives)}</span><span>Restam<b>${g.filter(v => v >= 0).length}</b></span>`; };
    A.on(G, 'click', e => {
      const c = e.target.closest('[data-i]'); if (!c || over || busy) return; const i = +c.dataset.i, d = g[i]; if (d < 0) return;
      const [dx, dy] = PZ3.DIRS[d]; let x = i % Wd + dx, y = (i / Wd | 0) + dy, hit = -1;
      while (x >= 0 && x < Wd && y >= 0 && y < Hd) { if (g[y * Wd + x] >= 0) { hit = y * Wd + x; break; } x += dx; y += dy; }
      if (hit >= 0) { lives--; A.sfx.bad(); A.buzz(70); c.classList.remove('no'); void c.offsetWidth; c.classList.add('no'); const h = G.querySelector(`[data-i="${hit}"]`); h.classList.remove('no'); void h.offsetWidth; h.classList.add('no'); w.querySelector('#t').innerHTML = `<span>Vidas ${'❤️'.repeat(lives)}${'🖤'.repeat(3 - lives)}</span><span>Restam<b>${g.filter(v => v >= 0).length}</b></span>`; if (!lives) { over = true; A.after(() => A.over({ title: 'Sem vidas', big: '💔', sub: `Você parou no nível ${lvl}` }), 600); } return; }
      busy = true; A.sfx.tone(600, .08, 'sine', .06); c.style.transform = `translate(${dx * 600}px,${dy * 600}px)`; c.style.opacity = 0;
      A.after(() => { g[i] = -1; busy = false; render(); if (g.every(v => v < 0)) { over = true; L.win(lvl); done(root, A, 'Tudo livre! ➡️', `Nível ${lvl} concluído`, 'Próximo nível', newGame); } }, 260);
    });
    newGame();
  } });

/* ======================= PINTURA DE LABIRINTO ======================= */
R({ id: 'labirinto', name: 'Pintura de Labirinto', emoji: '🖌️', color: '#16c7b5', cat: 'Quebra-cabeça', desc: 'Deslize e pinte tudo', fmt: lvFmt,
  start(root, A) {
    const L = levels(A, root, () => newGame()); const w = wrapLv(root, A, `<div class="msg" style="font-size:14px;color:#cfc6ea;font-weight:600">Deslize o dedo: a bola rola até bater na parede e pinta o caminho.</div><canvas style="touch-action:none;border-radius:14px"></canvas><div class="g-row"><button class="chip" data-a="new">🔄 Recomeçar</button></div>`);
    const cv = w.querySelector('canvas'); const DPR = Math.min(2, devicePixelRatio || 1); let cx, S, W, H, cs, mz, paint, ball, anim = null, lvl, over, hue;
    const newGame = () => {
      lvl = L.get(); const gv = lvl + [0, 3, 7][A.d]; W = Math.min(11, 5 + Math.floor((gv - 1) / 2)); H = Math.min(15, W + 2 + Math.floor(gv / 4)); mz = PZ3.mzGen(W, H, .55); hue = (gv * 47) % 360;
      cs = Math.floor(Math.min((root.clientWidth - 24) / W, (root.clientHeight - 230) / H)); cv.width = W * cs * DPR; cv.height = H * cs * DPR; cv.style.width = W * cs + 'px'; cv.style.height = H * cs + 'px'; cx = cv.getContext('2d'); cx.setTransform(DPR, 0, 0, DPR, 0, 0);
      paint = new Uint8Array(W * H); paint[mz.start] = 1; ball = { x: mz.start % W, y: mz.start / W | 0 }; over = false; w.querySelector('#lv').textContent = `Nível ${lvl}`; draw();
    };
    const draw = () => {
      cx.fillStyle = '#1a1330'; cx.fillRect(0, 0, W * cs, H * cs);
      for (let i = 0; i < W * H; i++) { const x = (i % W) * cs, y = (i / W | 0) * cs; if (!mz.open[i]) { cx.fillStyle = '#3d3270'; cx.fillRect(x + 1, y + 1, cs - 2, cs - 2); cx.fillStyle = '#4a3d85'; cx.fillRect(x + 1, y + 1, cs - 2, 4); continue; } cx.fillStyle = paint[i] ? `hsl(${hue + ((i % W) + (i / W | 0)) * 4},80%,62%)` : '#f6f1ff'; cx.fillRect(x, y, cs, cs); }
      const bx = (anim ? anim.x : ball.x) * cs + cs / 2, by = (anim ? anim.y : ball.y) * cs + cs / 2;
      const g = cx.createRadialGradient(bx - cs * .12, by - cs * .15, 2, bx, by, cs * .4); g.addColorStop(0, '#fff'); g.addColorStop(1, `hsl(${hue},70%,35%)`); cx.fillStyle = g; cx.beginPath(); cx.arc(bx, by, cs * .36, 0, 7); cx.fill();
    };
    const roll = ({ x: dx, y: dy }) => {
      if (anim || over) return; let x = ball.x, y = ball.y; const path = [];
      while (true) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H || !mz.open[ny * W + nx]) break; x = nx; y = ny; path.push([x, y]); }
      if (!path.length) return; anim = { x: ball.x, y: ball.y }; const sx = ball.x, sy = ball.y; ball = { x, y }; let t = 0; const dur = Math.max(.08, path.length * .045);
      const stop = A.loop(dt => { t += dt; const k = Math.min(1, t / dur), d = k * path.length; anim.x = sx + dx * d; anim.y = sy + dy * d; for (let j = 0; j < Math.floor(d + .01) && j < path.length; j++) { const [px, py] = path[j]; if (!paint[py * W + px]) { paint[py * W + px] = 1; } } draw(); if (k >= 1) { stop(); anim = null; path.forEach(([px, py]) => paint[py * W + px] = 1); draw(); A.sfx.tone(320 + path.length * 30, .06, 'sine', .05); check(); } });
    };
    const check = () => { for (let i = 0; i < W * H; i++) if (mz.open[i] && !paint[i]) return; over = true; L.win(lvl); A.after(() => done(root, A, 'Tudo pintado! 🖌️', `Nível ${lvl} concluído`, 'Próximo nível', newGame), 250); };
    A.swipe(cv, roll);
    A.on(w, 'click', e => { if (e.target.closest('[data-a=new]') && !anim) { paint = new Uint8Array(W * H); paint[mz.start] = 1; ball = { x: mz.start % W, y: mz.start / W | 0 }; over = false; draw(); } });
    newGame();
  } });

/* ======================= TAP MATCH ======================= */
const TM_IC = ['🍓', '🍋', '🍇', '🥝', '🍑', '🍒', '🥥', '🍉', '🌽', '🥕', '🍄', '🌸', '⭐', '💎', '🍩', '🧁'];
R({ id: 'tapmatch', name: 'Tap Match', emoji: '🍓', color: '#ff7a59', cat: 'Quebra-cabeça', desc: 'Junte 3 peças iguais', fmt: lvFmt,
  start(root, A) {
    const L = levels(A, root, () => newGame()); const w = wrapLv(root, A, `<div class="tm"></div><div class="tray"></div><div class="g-row"><button class="chip" data-a="undo">↶ Voltar (1)</button><button class="chip" data-a="out">⤴ Tirar 3 (1)</button><button class="chip" data-a="shuf">🔀 Misturar (2)</button></div>`);
    w.style.gap = '10px'; const B = w.querySelector('.tm'), T = w.querySelector('.tray');
    let tiles, tray, side, lvl, over, pw, ts, boost, last;
    const newGame = () => {
      lvl = L.get(); const gv = lvl + [0, 3, 7][A.d]; const layers = Math.min(5, 2 + Math.floor(gv / 2)), types = Math.min(TM_IC.length, 5 + gv), cols = 7, rows = 8;
      pw = Math.min(root.clientWidth * .94, 420); ts = pw / cols; B.style.height = ts * rows + 10 + 'px';
      const slots = []; for (let z = 0; z < layers; z++) { const o = z % 2 ? .5 : 0; const nc = cols - (z % 2 ? 1 : 0), nr = rows - (z % 2 ? 1 : 0) - Math.floor(z / 2);
        for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) if (Math.random() < .62 - z * .06) slots.push({ x: c + o, y: r + o + Math.floor(z / 2) * .5, z }); }
      let n = slots.length - slots.length % 3; shuf(slots); const use = slots.slice(0, Math.min(n, 3 * Math.max(6, Math.min(30, 6 + lvl * 3))));
      const kinds = []; for (let i = 0; i < use.length / 3; i++) { const t = i % types; kinds.push(t, t, t); } shuf(kinds);
      tiles = use.map((s, i) => ({ ...s, t: kinds[i], id: i, gone: false })); tray = []; side = []; over = false; boost = { undo: 1, out: 1, shuf: 2 }; last = null;
      w.querySelector('#lv').textContent = `Nível ${lvl}`; render();
    };
    const blocked = t => tiles.some(o => !o.gone && o.z > t.z && Math.abs(o.x - t.x) < 1 && Math.abs(o.y - t.y) < 1);
    const render = () => {
      B.innerHTML = tiles.filter(t => !t.gone).sort((a, b) => a.z - b.z).map(t => `<b data-id="${t.id}" class="${blocked(t) ? 'lock' : ''}" style="left:${t.x * ts + 2}px;top:${t.y * ts + 2}px;width:${ts - 4}px;height:${ts - 4}px;font-size:${ts * .55}px;z-index:${t.z + 1}">${TM_IC[t.t]}</b>`).join('') + side.map((t, k) => `<b data-side="${k}" style="left:${k * (ts * .9) + (pw - 3 * ts * .9) / 2}px;top:${B.clientHeight - ts * .9}px;width:${ts * .85}px;height:${ts * .85}px;font-size:${ts * .5}px;z-index:20;outline:2px solid #ffd23f">${TM_IC[t.t]}</b>`).join('');
      T.innerHTML = tray.map(t => `<b>${TM_IC[t.t]}</b>`).join('') + Array(7 - tray.length).fill('<b style="background:rgba(255,255,255,.06);animation:none"></b>').join('');
      w.querySelector('[data-a=undo]').textContent = `↶ Voltar (${boost.undo})`; w.querySelector('[data-a=out]').textContent = `⤴ Tirar 3 (${boost.out})`; w.querySelector('[data-a=shuf]').textContent = `🔀 Misturar (${boost.shuf})`;
    };
    const addTray = t => {
      const k = tray.map(x => x.t).lastIndexOf(t.t); if (k >= 0) tray.splice(k + 1, 0, t); else tray.push(t);
      const same = tray.filter(x => x.t === t.t); if (same.length >= 3) { A.after(() => { tray = tray.filter(x => x.t !== t.t || !same.slice(0, 3).includes(x)); A.sfx.good(); A.buzz(20); last = null; render(); check(); }, 180); }
      else A.sfx.tap();
      render(); check();
    };
    const check = () => {
      if (!tiles.some(t => !t.gone) && !tray.length && !side.length) { if (!over) { over = true; L.win(lvl); done(root, A, 'Tudo limpo! 🍓', `Nível ${lvl} concluído`, 'Próximo nível', newGame); } return; }
      if (tray.length >= 7 && !over) { const cnt = {}; tray.forEach(x => cnt[x.t] = (cnt[x.t] || 0) + 1); if (Object.values(cnt).some(v => v >= 3)) return; over = true; A.sfx.bad(); A.after(() => A.over({ title: 'Bandeja cheia!', big: '😵', sub: `Você parou no nível ${lvl}` }), 500); }
    };
    A.on(w, 'click', e => {
      if (over) return; const a = e.target.closest('[data-a]');
      if (a) { const k = a.dataset.a;
        if (k === 'undo' && boost.undo && last) { boost.undo--; tray = tray.filter(x => x !== last); if (last.fromSide) side.push(last); else last.gone = false; last = null; render(); }
        if (k === 'out' && boost.out && tray.length) { boost.out--; side = tray.splice(0, 3).map(x => ({ ...x, fromSide: true })); render(); }
        if (k === 'shuf' && boost.shuf) { boost.shuf--; const live = tiles.filter(t => !t.gone), ks = shuf(live.map(t => t.t)); live.forEach((t, i) => t.t = ks[i]); A.sfx.pop(); render(); }
        return; }
      const sd = e.target.closest('[data-side]'); if (sd) { if (tray.length >= 7) return; const t = side.splice(+sd.dataset.side, 1)[0]; last = t; return addTray(t); }
      const b = e.target.closest('[data-id]'); if (!b || tray.length >= 7) return; const t = tiles[+b.dataset.id]; if (blocked(t)) { A.buzz(15); return; }
      t.gone = true; last = t; addTray(t);
    });
    newGame();
  } });

/* ======================= NÚMEROS IGUAIS ======================= */
R({ id: 'numiguais', name: 'Números Iguais', emoji: '🔟', color: '#1f6fe5', cat: 'Quebra-cabeça', desc: 'Iguais ou que somam 10', fmt: lvFmt,
  start(root, A) {
    const L = levels(A, root, () => newGame()); const w = wrapLv(root, A, `<div class="msg" style="font-size:13.5px;color:#cfc6ea;font-weight:600;max-width:360px">Junte dois números iguais (5 e 5) ou que somam 10 (3 e 7). Eles precisam estar lado a lado, sem nada no meio.</div><div class="nm"></div><div class="tally" id="t"></div><div class="g-row"><button class="chip" data-a="add">➕ Mais números</button><button class="chip" data-a="hint">💡 Dica</button></div>`);
    const G = w.querySelector('.nm'); let a, sel, adds, hints, lvl, over, score, hintP = null;
    const newGame = () => { lvl = L.get(); const gv = lvl + [0, 3, 7][A.d]; const n = Math.min(45, 24 + gv * 3); a = []; for (let i = 0; i < n; i++) a.push(1 + rnd(9)); sel = -1; adds = 5; hints = 3; over = false; score = 0; w.querySelector('#lv').textContent = `Nível ${lvl}`; render(); };
    const C = 9;
    const pairOk = (i, j) => {
      if (i === j || a[i] === 0 || a[j] === 0) return false; if (!(a[i] === a[j] || a[i] + a[j] === 10)) return false;
      const [p, q] = i < j ? [i, j] : [j, i]; let ok = true; for (let k = p + 1; k < q; k++) if (a[k]) { ok = false; break; } if (ok) return true; // ordem de leitura
      const r1 = p / C | 0, c1 = p % C, r2 = q / C | 0, c2 = q % C, dr = Math.sign(r2 - r1), dc = Math.sign(c2 - c1);
      if (!(r1 === r2 || c1 === c2 || Math.abs(r2 - r1) === Math.abs(c2 - c1))) return false;
      let r = r1 + dr, c = c1 + dc; while (r !== r2 || c !== c2) { if (a[r * C + c]) return false; r += dr; c += dc; } return true;
    };
    const findPair = () => { for (let i = 0; i < a.length; i++) if (a[i]) for (let j = i + 1; j < a.length; j++) if (a[j] && pairOk(i, j)) return [i, j]; return null; };
    const render = () => {
      G.innerHTML = a.map((v, i) => `<i data-i="${i}" class="${!v ? 'x' : ''} ${i === sel ? 'sel' : ''} ${hintP && hintP.includes(i) ? 'hint' : ''}">${v || ''}</i>`).join('');
      w.querySelector('#t').innerHTML = `<span>Pontos<b>${score}</b></span><span>Restam<b>${a.filter(Boolean).length}</b></span>`;
      w.querySelector('[data-a=add]').textContent = `➕ Mais números (${adds})`; w.querySelector('[data-a=hint]').textContent = `💡 Dica (${hints})`;
    };
    const tidy = () => { // remove linhas vazias
      const rows = []; for (let r = 0; r * C < a.length; r++) rows.push(a.slice(r * C, r * C + C));
      const keep = rows.filter((row, k) => row.some(Boolean) || k === rows.length - 1 && row.length < C && row.some(Boolean)); const removed = rows.length - keep.length; a = keep.flat(); if (removed) { score += removed * 10; A.sfx.good(); }
      while (a.length && !a[a.length - 1]) a.pop();
    };
    const stuck = () => { if (!findPair() && !adds) { over = true; A.after(() => A.over({ title: 'Sem jogadas', big: score, sub: `pontos · nível ${lvl}` }), 500); } };
    A.on(w, 'click', e => {
      if (over) return; const b = e.target.closest('[data-a]');
      if (b) { if (b.dataset.a === 'add' && adds) { adds--; a = a.concat(a.filter(Boolean)); A.sfx.pop(); sel = -1; hintP = null; render(); stuck(); } if (b.dataset.a === 'hint' && hints) { const p = findPair(); if (p) { hints--; hintP = p; render(); } else A.toast(adds ? 'Sem pares: use ➕' : 'Sem pares'); } return; }
      const c = e.target.closest('[data-i]'); if (!c) return; const i = +c.dataset.i; if (!a[i]) return;
      if (sel < 0) { sel = i; A.sfx.tap(); return render(); }
      if (sel === i) { sel = -1; return render(); }
      if (pairOk(sel, i)) { a[sel] = 0; a[i] = 0; score += 2; sel = -1; hintP = null; A.sfx.pop(); A.buzz(15); tidy(); render();
        if (!a.some(Boolean)) { over = true; L.win(lvl); return done(root, A, 'Tabuleiro limpo! 🔟', `Nível ${lvl} · ${score} pontos`, 'Próximo nível', newGame); }
        return stuck(); }
      A.buzz(25); sel = i; render();
    });
    newGame();
  } });

/* ======================= CAÇA-PALAVRAS ======================= */
const WS_THEMES = {
  'Animais': ['GATO', 'CACHORRO', 'LEAO', 'TIGRE', 'ZEBRA', 'GIRAFA', 'MACACO', 'COBRA', 'PANDA', 'CAVALO', 'COELHO', 'PATO', 'URSO', 'LOBO', 'RAPOSA', 'BALEIA', 'TUBARAO', 'POLVO', 'CORUJA', 'SAPO', 'JACARE', 'ARARA'],
  'Frutas': ['BANANA', 'MACA', 'UVA', 'LARANJA', 'MANGA', 'MORANGO', 'ABACAXI', 'PERA', 'KIWI', 'MELANCIA', 'LIMAO', 'COCO', 'CEREJA', 'GOIABA', 'CAJU', 'ACEROLA', 'AMORA', 'MAMAO'],
  'Escola': ['LAPIS', 'CADERNO', 'BORRACHA', 'MOCHILA', 'LIVRO', 'REGUA', 'ESTOJO', 'PROVA', 'RECREIO', 'LOUSA', 'CANETA', 'TESOURA', 'COLA', 'AULA', 'NOTA', 'TAREFA', 'MESA'],
  'Esportes': ['FUTEBOL', 'VOLEI', 'BASQUETE', 'TENIS', 'NATACAO', 'JUDO', 'SKATE', 'SURFE', 'CORRIDA', 'HANDEBOL', 'XADREZ', 'BOXE', 'CICLISMO', 'GOL', 'BOLA', 'TIME'],
  'Cores': ['AZUL', 'VERMELHO', 'AMARELO', 'VERDE', 'ROXO', 'ROSA', 'PRETO', 'BRANCO', 'CINZA', 'MARROM', 'DOURADO', 'PRATA', 'BEGE', 'LILAS', 'VINHO'],
  'Países': ['BRASIL', 'JAPAO', 'CHINA', 'CANADA', 'MEXICO', 'ITALIA', 'FRANCA', 'PORTUGAL', 'ESPANHA', 'EGITO', 'CHILE', 'PERU', 'INDIA', 'RUSSIA', 'ALEMANHA', 'GRECIA'],
  'Tecnologia': ['CELULAR', 'TECLADO', 'MOUSE', 'TELA', 'INTERNET', 'CONSOLE', 'CONTROLE', 'FONE', 'CAMERA', 'ROBO', 'WIFI', 'PIXEL', 'JOGO', 'SENHA', 'BATERIA'],
  'Corpo': ['CABECA', 'BRACO', 'PERNA', 'MAO', 'OLHO', 'NARIZ', 'BOCA', 'ORELHA', 'JOELHO', 'OMBRO', 'DEDO', 'PESCOCO', 'CORACAO', 'CEREBRO', 'DENTE']
};
R({ id: 'cacapalavras', name: 'Caça-Palavras', emoji: '🔤', color: '#7a4ae0', cat: 'Quebra-cabeça', desc: 'Ache todas as palavras', fmt: lvFmt,
  start(root, A) {
    const L = levels(A, root, () => newGame()); const w = wrapLv(root, A, `<div class="msg" id="th"></div><div class="ws"><svg></svg></div><div class="wlist"></div>`); w.style.gap = '10px';
    const G = w.querySelector('.ws'), svg = G.querySelector('svg'); let N, grid, words, found, lvl, drag = null, over, theme;
    const newGame = () => {
      lvl = L.get(); const gv = lvl + [0, 3, 7][A.d]; N = Math.min(12, 8 + Math.floor((gv - 1) / 2)); const names = Object.keys(WS_THEMES); theme = names[(gv - 1) % names.length];
      const dirs = [[1, 0], [0, 1], [1, 1], [1, -1]].concat(lvl > 2 ? [[-1, 0], [0, -1]] : []).concat(lvl > 4 ? [[-1, -1], [-1, 1]] : []);
      const want = Math.min(12, 6 + Math.floor(lvl / 2));
      for (;;) { grid = Array(N * N).fill(''); words = []; for (const wd of shuf(WS_THEMES[theme].filter(x => x.length <= N).slice())) { if (words.length >= want) break; let ok = false;
          for (let t = 0; t < 120 && !ok; t++) { const [dx, dy] = dirs[rnd(dirs.length)], x0 = rnd(N), y0 = rnd(N), xe = x0 + dx * (wd.length - 1), ye = y0 + dy * (wd.length - 1); if (xe < 0 || xe >= N || ye < 0 || ye >= N) continue;
            let fits = true; for (let k = 0; k < wd.length; k++) { const c = grid[(y0 + dy * k) * N + x0 + dx * k]; if (c && c !== wd[k]) { fits = false; break; } }
            if (fits) { for (let k = 0; k < wd.length; k++) grid[(y0 + dy * k) * N + x0 + dx * k] = wd[k]; words.push({ w: wd, a: y0 * N + x0, b: ye * N + xe }); ok = true; } } }
        if (words.length >= Math.min(want, 5)) break; }
      const AB = 'AAAEEEIOOUBCDFGHJLMNPRSTVRSTL'; grid = grid.map(c => c || AB[rnd(AB.length)]);
      found = []; over = false; w.querySelector('#lv').textContent = `Nível ${lvl}`; w.querySelector('#th').textContent = `Tema: ${theme}`;
      G.style.gridTemplateColumns = `repeat(${N},1fr)`; G.querySelectorAll('i').forEach(e => e.remove()); grid.forEach((c, i) => { const e = A.el('i', '', c); e.dataset.i = i; G.appendChild(e); }); draw();
    };
    const lineCells = (a, b) => { const ay = a / N | 0, ax = a % N, by = b / N | 0, bx = b % N, dx = Math.sign(bx - ax), dy = Math.sign(by - ay); if (!(ax === bx || ay === by || Math.abs(bx - ax) === Math.abs(by - ay))) return null; const o = []; let x = ax, y = ay; for (;;) { o.push(y * N + x); if (x === bx && y === by) break; x += dx; y += dy; } return o; };
    const cap = (a, b, col, op) => { const s = 100 / N, x1 = (a % N + .5) * s, y1 = ((a / N | 0) + .5) * s, x2 = (b % N + .5) * s, y2 = ((b / N | 0) + .5) * s; return `<line x1="${x1}%" y1="${y1}%" x2="${x2}%" y2="${y2}%" stroke="${col}" stroke-opacity="${op}" stroke-width="${Math.max(18, 300 / N)}" stroke-linecap="round"/>`; };
    const draw = () => { svg.innerHTML = found.map((f, k) => cap(f.a, f.b, PAL[k % PAL.length], .55)).join('') + (drag && drag.b >= 0 && lineCells(drag.a, drag.b) ? cap(drag.a, drag.b, '#5a4aa0', .45) : ''); w.querySelector('.wlist').innerHTML = words.map(x => found.some(f => f.w === x.w) ? `<s>${x.w}</s>` : `<span>${x.w}</span>`).join(''); };
    const cellOf = e => { const el = document.elementFromPoint(e.clientX, e.clientY); const c = el && el.closest && el.closest('.ws i'); return c ? +c.dataset.i : -1; };
    A.on(G, 'pointerdown', e => { if (over) return; const i = cellOf(e); if (i < 0) return; e.preventDefault(); drag = { a: i, b: i }; draw(); });
    A.on(window, 'pointermove', e => { if (!drag) return; const i = cellOf(e); if (i >= 0 && i !== drag.b && lineCells(drag.a, i)) { drag.b = i; draw(); } });
    A.on(window, 'pointerup', () => {
      if (!drag) return; const cells = lineCells(drag.a, drag.b); const d = drag; drag = null;
      if (cells && cells.length > 1) { const s = cells.map(i => grid[i]).join(''), rev = [...s].reverse().join('');
        const hit = words.find(x => !found.some(f => f.w === x.w) && (x.w === s || x.w === rev) && ((x.a === d.a && x.b === d.b) || (x.a === d.b && x.b === d.a) || x.w === s || x.w === rev));
        if (hit) { found.push({ w: hit.w, a: d.a, b: d.b }); A.sfx.good(); A.buzz(20); if (found.length === words.length) { over = true; L.win(lvl); A.after(() => done(root, A, 'Achou todas! 🔤', `Nível ${lvl} · ${theme}`, 'Próximo nível', newGame), 300); } }
        else A.sfx.tap(); }
      draw();
    });
    newGame();
  } });

/* ======================= ANTIESTRESSE ======================= */
const POPS = {
  'Círculo': n => { const o = []; const c = (n - 1) / 2; for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) o.push(Math.hypot(r - c, k - c) <= c + .3); return o; },
  'Coração': () => '0110110 1111111 1111111 1111111 0111110 0011100 0001000'.split(' ').join('').split('').map(x => x === '1'),
  'Quadrado': n => Array(n * n).fill(true),
  'Estrela': () => '0001000 0011100 1111111 0111110 0011100 0110110 1100011'.split(' ').join('').split('').map(x => x === '1')
};
R({ id: 'antiestresse', name: 'Antiestresse', emoji: '🫧', color: '#f06bd8', cat: 'Reflexo', desc: 'Estoure as bolhas', fmt: v => v + ' bolhas',
  start(root, A) {
    const w = A.el('div', 'g-wrap'); root.appendChild(w);
    w.innerHTML = `<div class="g-row">${Object.keys(POPS).map(k => `<button class="chip" data-s="${k}">${k}</button>`).join('')}</div><div class="popit"></div><div class="tally" id="t"></div>`;
    const P = w.querySelector('.popit'); let shape = 'Círculo', st, mask, side = 0, total = 0, drag = false, n = 7;
    const set = () => { mask = shape === 'Círculo' || shape === 'Quadrado' ? POPS[shape](n) : POPS[shape](); st = mask.map(() => false); side = 0; render(); w.querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === shape)); };
    const render = () => {
      const sz = Math.min(root.clientWidth * .9, 380); P.style.width = sz + 'px'; P.style.gridTemplateColumns = `repeat(${n},1fr)`;
      P.style.background = `linear-gradient(135deg,hsl(${side ? 200 : 320},80%,70%),hsl(${side ? 260 : 20},90%,68%))`;
      P.innerHTML = mask.map((m, i) => `<i data-i="${i}" class="${!m ? 'h' : ''} ${st[i] ? 'p' : ''}" style="background:hsl(${((i / n | 0) * 360 / n + side * 180) % 360},85%,${st[i] ? 55 : 65}%)"></i>`).join('');
      w.querySelector('#t').innerHTML = `<span>Bolhas estouradas<b>${total}</b></span>`;
    };
    const pop = i => { if (!mask[i] || st[i]) return; st[i] = true; total++; A.sfx.tone(260 + Math.random() * 120, .05, 'sine', .12); A.buzz(8); const e = P.querySelector(`[data-i="${i}"]`); if (e) { e.classList.add('p'); e.style.background = `hsl(${((i / n | 0) * 360 / n + side * 180) % 360},85%,55%)`; }
      w.querySelector('#t').innerHTML = `<span>Bolhas estouradas<b>${total}</b></span>`; A.record(total);
      if (mask.every((m, k) => !m || st[k])) A.after(() => { side ^= 1; st = mask.map(() => false); A.sfx.pop(); render(); }, 350); };
    A.on(P, 'pointerdown', e => { e.preventDefault(); drag = true; const c = e.target.closest('[data-i]'); if (c) pop(+c.dataset.i); });
    A.on(P, 'pointermove', e => { if (!drag) return; const el = document.elementFromPoint(e.clientX, e.clientY); const c = el && el.closest && el.closest('.popit [data-i]'); if (c) pop(+c.dataset.i); });
    A.on(window, 'pointerup', () => drag = false);
    A.on(w, 'click', e => { const b = e.target.closest('[data-s]'); if (b) { shape = b.dataset.s; set(); } });
    set();
  } });
})();
if (typeof module !== 'undefined') module.exports = PZ3;
