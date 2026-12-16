/* Quebra-cabeças 1: Sudoku, Rainhas, Nonogramas, Shikaku, Somas Cruzadas, Liga as Cores, Preencher Caminho, Ordena as Cores */
'use strict';
const PZ = (() => {
const rnd = n => Math.random() * n | 0;
const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- Sudoku ---------- */
function sdCount(g, limit, out) {
  const R = new Int32Array(9), C = new Int32Array(9), B = new Int32Array(9); const cells = [];
  for (let i = 0; i < 81; i++) { const v = g[i]; if (v) { const m = 1 << v; const r = i / 9 | 0, c = i % 9, b = (r / 3 | 0) * 3 + (c / 3 | 0); if ((R[r] | C[c] | B[b]) & m) return 0; R[r] |= m; C[c] |= m; B[b] |= m; } else cells.push(i); }
  const g2 = g.slice(); let n = 0; const rand = !!out && out.rand;
  const rec = () => {
    let bi = -1, bm = 0, bc = 10;
    for (const i of cells) { if (g2[i]) continue; const r = i / 9 | 0, c = i % 9, b = (r / 3 | 0) * 3 + (c / 3 | 0); const m = ~(R[r] | C[c] | B[b]) & 0x3FE; let k = 0, x = m; while (x) { x &= x - 1; k++; } if (k < bc) { bc = k; bi = i; bm = m; if (k <= 1) break; } }
    if (bi < 0) { n++; if (out && !out.sol) out.sol = g2.slice(); return n >= limit; }
    if (!bc) return false;
    const r = bi / 9 | 0, c = bi % 9, b = (r / 3 | 0) * 3 + (c / 3 | 0); const vs = []; for (let v = 1; v <= 9; v++) if (bm & (1 << v)) vs.push(v); if (rand) shuf(vs);
    for (const v of vs) { const m = 1 << v; g2[bi] = v; R[r] |= m; C[c] |= m; B[b] |= m; if (rec()) return true; R[r] &= ~m; C[c] &= ~m; B[b] &= ~m; g2[bi] = 0; }
    return false;
  };
  rec(); return n;
}
function sdGen(clues) {
  const o = { rand: true }; sdCount(Array(81).fill(0), 1, o); const sol = o.sol, g = sol.slice();
  const order = shuf([...Array(41).keys()]); let filled = 81;
  for (const i of order) { if (filled <= clues) break; const j = 80 - i; const a = g[i], b = g[j]; g[i] = 0; g[j] = 0; if (sdCount(g, 2) !== 1) { g[i] = a; g[j] = b; } else filled -= i === j ? 1 : 2; }
  return { puz: g, sol };
}

/* ---------- Rainhas ---------- */
function qnSolve(N, reg, limit, out) {
  let n = 0; const col = Array(N).fill(false), rg = Array(N).fill(false), pos = [];
  const rec = r => { if (r === N) { n++; if (out) out.push(pos.slice()); return n >= limit; } for (let c = 0; c < N; c++) { if (col[c] || rg[reg[r * N + c]]) continue; if (r && Math.abs(pos[r - 1] - c) < 2) continue; col[c] = rg[reg[r * N + c]] = true; pos[r] = c; if (rec(r + 1)) return true; col[c] = rg[reg[r * N + c]] = false; } return false; };
  rec(0); return n;
}
function qnGen(N) {
  const nbs = i => { const y = i / N | 0, x = i % N, o = []; if (y) o.push(i - N); if (y < N - 1) o.push(i + N); if (x) o.push(i - 1); if (x < N - 1) o.push(i + 1); return o; };
  const connected = (reg, r, skip) => { const cells = []; for (let i = 0; i < N * N; i++) if (reg[i] === r && i !== skip) cells.push(i); if (!cells.length) return false; const seen = new Set([cells[0]]), st = [cells[0]]; while (st.length) { const i = st.pop(); for (const j of nbs(i)) if (j !== skip && reg[j] === r && !seen.has(j)) { seen.add(j); st.push(j); } } return seen.size === cells.length; };
  for (let t = 0; t < 60; t++) {
    const pos = []; const okp = r => { if (r === N) return true; for (const c of shuf([...Array(N).keys()])) { if (pos.includes(c) || (r && Math.abs(pos[r - 1] - c) < 2)) continue; pos[r] = c; if (okp(r + 1)) return true; } pos.length = r; return false; };
    if (!okp(0)) continue;
    const reg = Array(N * N).fill(-1); pos.forEach((c, r) => reg[r * N + c] = r);
    const wgt = [...Array(N)].map(() => Math.random() ** 2 + .05); let left = N * N - N;
    while (left) { let x = Math.random() * wgt.reduce((a, b) => a + b, 0), r0 = 0; while (x > wgt[r0]) { x -= wgt[r0]; r0++; } r0 = Math.min(r0, N - 1);
      const fr = []; for (let i = 0; i < N * N; i++) if (reg[i] === r0) for (const j of nbs(i)) if (reg[j] < 0) fr.push(j);
      if (!fr.length) { wgt[r0] *= .5; if (wgt.every(v => v < 1e-6)) break; continue; } reg[fr[rnd(fr.length)]] = r0; left--; }
    if (reg.includes(-1)) continue;
    const isQ = i => pos[i / N | 0] === i % N;
    for (let it = 0; it < 400; it++) {
      const sols = []; const n = qnSolve(N, reg, 2, sols); if (n === 1) return { reg, sol: pos };
      const alt = sols.find(s => s.join() !== pos.join()); if (!alt) break;
      const cand = shuf(alt.map((c, r) => r * N + c).filter(i => !isQ(i))); let fixed = false;
      for (const cell of cand) { const opts = shuf([...new Set(nbs(cell).map(j => reg[j]).filter(r => r !== reg[cell]))]); for (const r2 of opts) { if (!connected(reg, reg[cell], cell)) break; reg[cell] = r2; fixed = true; break; } if (fixed) break; }
      if (!fixed) break;
    }
  }
  return null;
}

/* ---------- Nonogramas ---------- */
const clue = line => { const o = []; let k = 0; for (const v of line) { if (v) k++; else if (k) { o.push(k); k = 0; } } if (k) o.push(k); return o.length ? o : [0]; };
function nnLine(known, cl) { // known: 1 cheio, 0 vazio, -1 ?  -> devolve linha deduzida ou null
  const L = known.length, blocks = cl[0] === 0 ? [] : cl; let acc = null; let cnt = 0;
  const cur = Array(L).fill(0);
  const rec = (b, start) => {
    if (cnt > 20000) return;
    if (b === blocks.length) { for (let i = start; i < L; i++) if (known[i] === 1) return; cnt++; const line = cur.slice(); for (let i = start; i < L; i++) line[i] = 0; if (!acc) acc = line; else for (let i = 0; i < L; i++) if (acc[i] !== line[i]) acc[i] = -1; return; }
    const len = blocks[b]; let rest = 0; for (let k = b + 1; k < blocks.length; k++) rest += blocks[k] + 1;
    for (let s = start; s + len + rest <= L; s++) {
      let ok = true; for (let i = start; i < s; i++) if (known[i] === 1) { ok = false; break; } if (!ok) break;
      for (let i = s; i < s + len; i++) if (known[i] === 0) { ok = false; break; }
      if (ok && s + len < L && known[s + len] === 1) ok = false;
      if (ok) { for (let i = start; i < s; i++) cur[i] = 0; for (let i = s; i < s + len; i++) cur[i] = 1; if (s + len < L) cur[s + len] = 0; rec(b + 1, s + len + 1); }
    }
  };
  rec(0, 0); return acc;
}
function nnSolvable(R, C, rows, cols) {
  const g = Array(R * C).fill(-1); let changed = true;
  while (changed) { changed = false;
    for (let r = 0; r < R; r++) { const line = g.slice(r * C, r * C + C); if (!line.includes(-1)) continue; const d = nnLine(line, rows[r]); if (!d) return false; d.forEach((v, c) => { if (v !== -1 && g[r * C + c] === -1) { g[r * C + c] = v; changed = true; } }); }
    for (let c = 0; c < C; c++) { const line = []; for (let r = 0; r < R; r++) line.push(g[r * C + c]); if (!line.includes(-1)) continue; const d = nnLine(line, cols[c]); if (!d) return false; d.forEach((v, r) => { if (v !== -1 && g[r * C + c] === -1) { g[r * C + c] = v; changed = true; } }); }
  }
  return !g.includes(-1);
}
function nnGen(N) {
  for (let t = 0; t < 500; t++) {
    const g = Array(N * N).fill(0).map(() => Math.random() < .58 ? 1 : 0);
    const rows = [...Array(N)].map((_, r) => clue(g.slice(r * N, r * N + N))), cols = [...Array(N)].map((_, c) => clue([...Array(N)].map((_, r) => g[r * N + c])));
    if (rows.some(x => x[0] === 0) || cols.some(x => x[0] === 0)) continue;
    if (nnSolvable(N, N, rows, cols)) return { g, rows, cols };
  }
}

/* ---------- Shikaku ---------- */
function shGen(N, maxA) {
  const rects = []; const split = (r, c, h, w) => {
    const a = h * w; if (a <= maxA && (a <= 3 || Math.random() < .35)) { rects.push([r, c, h, w]); return; }
    const canH = h >= 2, canW = w >= 2; let vert = canW && (!canH || (w > h ? Math.random() < .75 : Math.random() < .3));
    if (vert) { const k = 1 + rnd(w - 1); split(r, c, h, k); split(r, c + k, h, w - k); } else { const k = 1 + rnd(h - 1); split(r, c, k, w); split(r + k, c, h - k, w); }
  };
  split(0, 0, N, N);
  if (rects.some(([, , h, w]) => h * w < 2)) return shGen(N, maxA);
  return rects.map(([r, c, h, w]) => ({ r, c, h, w, cell: (r + rnd(h)) * N + c + rnd(w) }));
}

/* ---------- Caminhos (backbite) ---------- */
function hamPath(Rr, Cc) {
  let path = []; for (let r = 0; r < Rr; r++) for (let c = 0; c < Cc; c++) path.push(r * Cc + (r % 2 ? Cc - 1 - c : c));
  const nb = i => { const r = i / Cc | 0, c = i % Cc, o = []; if (r) o.push(i - Cc); if (r < Rr - 1) o.push(i + Cc); if (c) o.push(i - 1); if (c < Cc - 1) o.push(i + 1); return o; };
  const steps = Rr * Cc * 30;
  for (let s = 0; s < steps; s++) {
    if (Math.random() < .5) path.reverse();
    const end = path[path.length - 1], ns = nb(end), x = ns[rnd(ns.length)]; const k = path.indexOf(x);
    if (k === path.length - 2) continue;
    const tail = path.slice(k + 1).reverse(); path = path.slice(0, k + 1).concat(tail);
  }
  return path;
}
function flowGen(N) {
  const p = hamPath(N, N); const segs = []; let i = 0; const mx = Math.max(4, Math.round(N * 1.6));
  while (i < p.length) { let L = 3 + rnd(mx - 2); if (p.length - (i + L) < 3) L = p.length - i; segs.push(p.slice(i, i + L)); i += L; }
  return segs;
}

/* ---------- Ordenar (tubos) ---------- */
function sortSolvable(tubes, cap, one, limit = 150000) {
  const key = t => t.map(x => x.join(',')).sort().join('|'); const seen = new Set(); let nodes = 0;
  const done = t => t.every(x => !x.length || (x.length === cap && x.every(v => v === x[0])));
  const rec = t => {
    if (done(t)) return true; if (++nodes > limit) return false; const k = key(t); if (seen.has(k)) return false; seen.add(k);
    for (let a = 0; a < t.length; a++) { const A = t[a]; if (!A.length) continue; const top = A[A.length - 1]; let run = 0; for (let k2 = A.length - 1; k2 >= 0 && A[k2] === top; k2--) run++; if (run === A.length && run === cap) continue;
      let emptyTried = false;
      for (let b = 0; b < t.length; b++) { if (a === b) continue; const B = t[b]; if (B.length >= cap) continue; if (B.length && B[B.length - 1] !== top) continue; if (!B.length) { if (emptyTried || run === A.length) continue; emptyTried = true; }
        const n = one ? 1 : Math.min(run, cap - B.length); const t2 = t.map(x => x.slice()); for (let k2 = 0; k2 < n; k2++) t2[b].push(t2[a].pop()); if (rec(t2)) return true; } }
    return false;
  };
  return rec(tubes);
}
function sortGen(nc, cap, one) {
  for (let t = 0; t < 30; t++) {
    const all = shuf([...Array(nc * cap)].map((_, i) => i % nc)); const tubes = [];
    for (let k = 0; k < nc; k++) tubes.push(all.slice(k * cap, k * cap + cap)); tubes.push([], []);
    if (tubes.slice(0, nc).some(x => x.every(v => v === x[0]))) continue;
    if (sortSolvable(tubes.map(x => x.slice()), cap, one)) return tubes;
  }
  const all = shuf([...Array(nc * cap)].map((_, i) => i % nc)); const tubes = []; for (let k = 0; k < nc; k++) tubes.push(all.slice(k * cap, k * cap + cap)); tubes.push([], []); return tubes;
}
return { rnd, shuf, sdCount, sdGen, qnSolve, qnGen, clue, nnGen, nnSolvable, shGen, hamPath, flowGen, sortGen, sortSolvable };
})();

(() => {
if (typeof Arcade === 'undefined') return;
const R = Arcade.register, { rnd, shuf } = PZ;
const css = document.createElement('style');
css.textContent = `
.pg{display:grid;grid-template-columns:repeat(var(--n),1fr);touch-action:none;user-select:none;-webkit-user-select:none}
.pz-top{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap}
.pz-lv{font:800 14px Inter;color:#f3dc98;background:rgba(217,178,90,.14);border:1px solid rgba(217,178,90,.35);padding:5px 12px;border-radius:999px}
.pz-pick{position:absolute;inset:0;display:grid;place-items:center;background:rgba(10,6,22,.82);z-index:40;animation:fadein .25s;padding:12px}
.pz-pick>div{background:linear-gradient(180deg,#2a1f4a,#1a1330);border:1.5px solid #d9b25a;border-radius:22px;padding:18px 16px;text-align:center;color:#fff;width:min(380px,94vw);max-height:86%;display:flex;flex-direction:column;gap:12px;animation:popin .3s cubic-bezier(.3,1.5,.5,1)}
.pz-pick h4{margin:0;font:800 21px Cinzel,serif;color:#f3dc98}
.pz-go{font:800 16px Inter;padding:13px;border-radius:14px;border:0;background:linear-gradient(180deg,#fbe7a6,#d9b25a);color:#2a1a04;box-shadow:0 4px 0 #9c7a2e}
.pz-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;overflow-y:auto;padding:4px}
.pz-grid button{position:relative;aspect-ratio:1;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.07);color:#cfc6ea;font:800 17px Inter}
.pz-grid button.ok{background:rgba(61,220,151,.18);border-color:rgba(61,220,151,.5);color:#fff}
.pz-grid button.ok small{position:absolute;right:4px;top:2px;font-size:10px;color:#3ddc97}
.pz-grid button.nx{background:linear-gradient(180deg,#fbe7a6,#d9b25a);color:#2a1a04;border:0;box-shadow:0 0 12px rgba(255,210,63,.6)}
.pz-lvbtn{cursor:pointer}
.pz-lvbtn::after{content:" ▾";opacity:.7}
.pz-flash{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;z-index:30}
.pz-flash>div{background:rgba(20,14,40,.9);border:1.5px solid #3ddc97;border-radius:18px;padding:12px 22px;font:800 20px Inter;color:#fff;text-align:center;box-shadow:0 0 30px rgba(61,220,151,.4);animation:flashin 1.1s ease forwards}
.pz-flash small{display:block;font:600 13px Inter;color:#3ddc97;margin-top:3px}
@keyframes flashin{0%{transform:scale(.5);opacity:0}18%{transform:scale(1.08);opacity:1}30%{transform:scale(1)}80%{opacity:1}100%{opacity:0;transform:translateY(-20px)}}
.pz-done{position:absolute;inset:0;display:grid;place-items:center;background:rgba(10,6,22,.6);z-index:20;animation:fadein .3s}
.pz-done>div{background:linear-gradient(180deg,#2a1f4a,#1a1330);border:1.5px solid #d9b25a;border-radius:22px;padding:20px 22px;text-align:center;color:#fff;min-width:240px;animation:popin .35s cubic-bezier(.3,1.5,.5,1)}
.pz-done h4{margin:0 0 4px;font:800 22px Cinzel,serif;color:#f3dc98}
.pz-done p{margin:0 0 14px;color:#cfc6ea}
.pz-done button{height:46px;padding:0 26px;border-radius:14px;background:linear-gradient(180deg,#fbe7a6,#d9b25a);color:#2a1a04;font:800 15px Inter}
@keyframes fadein{from{opacity:0}}@keyframes popin{from{transform:scale(.6);opacity:0}}
.sdk{width:min(94vw,440px);aspect-ratio:1;background:#7a6aa8;gap:1px;border:2px solid #d9b25a;border-radius:10px;overflow:hidden}
.sdk i{background:#1d1638;display:grid;place-items:center;font:700 min(6vw,24px) Inter;font-style:normal;color:#8fd0ff;position:relative}
.sdk i.g{color:#fff;font-weight:800}
.sdk i.c3{box-shadow:inset -2px 0 0 #d9b25a}.sdk i.r3{border-bottom:2px solid #d9b25a}
.sdk i.hl{background:#2a2150}.sdk i.same{background:#3d3270}.sdk i.sel{background:#5a4aa0}
.sdk i.bad{color:#ff5d73}
.sdk i small{position:absolute;inset:1px;display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);font:600 min(2.4vw,10px) Inter;color:#a99be0}
.sdk i small b{display:grid;place-items:center;font-weight:600}
.npad{display:grid;grid-template-columns:repeat(9,1fr);gap:5px;width:min(94vw,440px)}
.npad button{height:48px;border-radius:12px;background:rgba(255,255,255,.08);color:#fff;font:800 20px Inter;border:1px solid rgba(255,255,255,.1)}
.npad button.out{opacity:.25}
.qn{width:min(94vw,440px);aspect-ratio:1;gap:0;border:2.5px solid #1a1330;border-radius:8px;overflow:hidden}
.qn i{position:relative;display:grid;place-items:center;font-style:normal;font-size:min(6vw,26px);box-shadow:inset 0 0 0 .5px rgba(0,0,0,.25)}
.qn i.x::after{content:"✕";font-size:55%;color:rgba(0,0,0,.5);font-weight:800}
.qn i.q::after{content:"👑"}
.qn i.bad{background-image:repeating-linear-gradient(45deg,rgba(220,0,40,.45) 0 4px,transparent 4px 9px)!important}
.nng{display:grid;gap:0;user-select:none;touch-action:none}
.nng .cl{font:700 11px/1.15 Inter;color:#cfc6ea;display:flex;align-items:flex-end;justify-content:center;text-align:center;padding:2px}
.nng .cl.rw{justify-content:flex-end;align-items:center;padding-right:5px;gap:4px}
.nng .cl.ok{color:#5a5080}
.nng i{background:#f6f1ff;box-shadow:inset 0 0 0 .5px #9a8fc4;display:block;position:relative}
.nng i.f{background:#2a1d5a;box-shadow:inset 0 0 0 .5px #5a4aa0}
.nng i.x::after{content:"✕";position:absolute;inset:0;display:grid;place-items:center;color:#c47a8a;font-weight:800;font-size:70%}
.nng i.b5{border-right:1.5px solid #5a4aa0}.nng i.d5{border-bottom:1.5px solid #5a4aa0}
.shk{width:min(94vw,440px);aspect-ratio:1;position:relative;background:#f6f1ff;border-radius:10px;overflow:hidden;touch-action:none}
.shk i{position:absolute;box-shadow:inset 0 0 0 .5px #c9bfe8;display:grid;place-items:center;font:800 min(5.5vw,22px) Inter;font-style:normal;color:#2a1d5a;z-index:2}
.shk b{position:absolute;border-radius:8px;border:2.5px solid rgba(0,0,0,.35);z-index:1;transition:opacity .15s}
.sums{display:grid;gap:4px;width:min(94vw,440px);user-select:none}
.sums .t{display:grid;place-items:center;font:800 15px Inter;color:#f3dc98;border-radius:10px;background:rgba(217,178,90,.12)}
.sums .t.ok{background:#2fbf71;color:#fff}
.sums i{aspect-ratio:1;border-radius:12px;display:grid;place-items:center;font:800 min(6vw,24px) Inter;font-style:normal;color:#fff;background:rgba(255,255,255,.1);transition:all .15s}
.sums i.off{opacity:.18;transform:scale(.85)}
.sums i.keep{box-shadow:0 0 0 3px #ffd23f inset}
.flow{width:min(94vw,440px);aspect-ratio:1;background:#0c0a18;border-radius:10px;touch-action:none;display:block;border:2px solid #3a2f66}
.tubes{display:flex;flex-wrap:wrap;gap:14px 10px;justify-content:center;max-width:440px;padding:10px}
.tube{width:46px;border:3px solid rgba(255,255,255,.5);border-top:0;border-radius:0 0 24px 24px;display:flex;flex-direction:column-reverse;padding:3px;gap:2px;background:rgba(255,255,255,.06);transition:transform .2s;overflow:hidden}
.tube.sel{transform:translateY(-16px);border-color:#ffd23f}
.tube s{display:block;width:100%;flex:none;text-decoration:none;border-radius:4px}
.tube s:first-child{border-radius:4px 4px 20px 20px}
.tube.full{border-color:#3ddc97;box-shadow:0 0 14px rgba(61,220,151,.5)}
`;
document.head.appendChild(css);
const PAL = ['#ff5d73', '#4cc9f0', '#ffd23f', '#3ddc97', '#a28cff', '#ff9f43', '#f06bd8', '#1f6fe5', '#8ad94a', '#ffffff', '#8a5a2e', '#16c7b5', '#c41d4d', '#6b6b80', '#ffb3c7', '#2e7d32'];
const fmtT = v => v >= 60 ? `${Math.floor(v / 60)}min ${v % 60}s` : v + 's';
// painel de nível concluído
function done(root, A, title, sub, btn, cb) {
  A.sfx.win(); A.buzz([30, 40, 60]);
  if ((btn === 'Próximo nível' || btn === 'Próximo') && A.solved && A.solved()) return;
  if (btn === 'Próximo nível') { const f = A.el('div', 'pz-flash', `<div>${title}<small>${sub}</small></div>`); root.appendChild(f); A.after(() => { f.remove(); cb(); }, 1100); return; }
  const p = A.el('div', 'pz-done', `<div><h4>${title}</h4><p>${sub}</p><button>${btn}</button></div>`); root.appendChild(p);
  p.querySelector('button').onclick = () => { p.remove(); cb(); };
}
// jogos por nível: nível salvo como recorde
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
const lvFmt = v => 'nível ' + v;
// posição do dedo -> célula
const cellAt = (el, n, e, m = n) => { const r = el.getBoundingClientRect(); const x = Math.floor((e.clientX - r.left) / r.width * m), y = Math.floor((e.clientY - r.top) / r.height * n); return x < 0 || y < 0 || x >= m || y >= n ? -1 : y * m + x; };

/* ======================= SUDOKU ======================= */
let sdLv = 'facil';
R({ id: 'sudoku', name: 'Sudoku', emoji: '🔢', color: '#5a4aa0', cat: 'Quebra-cabeça', desc: 'Fácil até Mestre', fmt: fmtT,
  start(root, A) {
    const w = A.el('div', 'g-wrap'); w.style.gap = '10px'; root.appendChild(w);
    const LV = { facil: ['Fácil', 40], medio: ['Médio', 33], dificil: ['Difícil', 28], mestre: ['Mestre', 24] };
    w.innerHTML = `<div class="pz-top">${Object.entries(LV).map(([k, [n]]) => `<button class="chip" data-lv="${k}">${n}</button>`).join('')}</div><div class="tally" id="info"></div><div class="pg sdk" style="--n:9"></div><div class="npad"></div><div class="g-row"><button class="chip" data-a="notes">✏️ Notas: não</button><button class="chip" data-a="erase">⌫ Apagar</button><button class="chip" data-a="hint">💡 Dica</button></div>`;
    const grid = w.querySelector('.sdk'), pad = w.querySelector('.npad'), info = w.querySelector('#info');
    pad.innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-n="${n}">${n}</button>`).join('');
    let puz, sol, cur, notes, sel = -1, noteMode = false, time = 0, errs = 0, over = false, hints = 3, timer;
    const newGame = () => {
      w.querySelectorAll('[data-lv]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lv === sdLv));
      ({ puz, sol } = PZ.sdGen(LV[sdLv][1])); cur = puz.slice(); notes = Array.from({ length: 81 }, () => new Set()); sel = -1; time = 0; errs = 0; over = false; hints = 3; render();
    };
    timer = A.every(() => { if (!over && puz) { time++; info.innerHTML = `<span>⏱️ ${fmtT(time)}</span><span>❌ Erros<b>${errs}/3</b></span><span>💡<b>${hints}</b></span>`; } }, 1000);
    const render = () => {
      const sv = sel >= 0 ? cur[sel] : 0, sr = sel / 9 | 0, sc = sel % 9, sb = (sr / 3 | 0) * 3 + (sc / 3 | 0);
      grid.innerHTML = cur.map((v, i) => { const r = i / 9 | 0, c = i % 9, b = (r / 3 | 0) * 3 + (c / 3 | 0); let cl = []; if (puz[i]) cl.push('g'); if (c % 3 === 2 && c < 8) cl.push('c3'); if (r % 3 === 2 && r < 8) cl.push('r3');
        if (sel >= 0) { if (i === sel) cl.push('sel'); else if (sv && v === sv) cl.push('same'); else if (r === sr || c === sc || b === sb) cl.push('hl'); }
        if (v && v !== sol[i]) cl.push('bad');
        return `<i data-i="${i}" class="${cl.join(' ')}">${v || (notes[i].size ? `<small>${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<b>${notes[i].has(n) ? n : ''}</b>`).join('')}</small>` : '')}</i>`; }).join('');
      pad.querySelectorAll('button').forEach(b => b.classList.toggle('out', cur.filter((v, i) => v === +b.dataset.n && v === sol[i]).length >= 9));
      w.querySelector('[data-a=notes]').textContent = `✏️ Notas: ${noteMode ? 'sim' : 'não'}`; w.querySelector('[data-a=notes]').setAttribute('aria-pressed', noteMode);
      info.innerHTML = `<span>⏱️ ${fmtT(time)}</span><span>❌ Erros<b>${errs}/3</b></span><span>💡<b>${hints}</b></span>`;
    };
    const put = n => {
      if (sel < 0 || puz[sel] || over) return;
      if (noteMode) { if (cur[sel]) return; notes[sel].has(n) ? notes[sel].delete(n) : notes[sel].add(n); A.sfx.tap(); return render(); }
      cur[sel] = n; notes[sel].clear();
      if (n !== sol[sel]) { errs++; A.sfx.bad(); A.buzz(60); if (errs >= 3) { over = true; render(); return A.after(() => A.over({ title: 'Fim de jogo', big: '3 erros', sub: 'Tente de novo!' }), 700); } }
      else { A.sfx.pop(); const r = sel / 9 | 0, c = sel % 9; for (let k = 0; k < 9; k++) { notes[r * 9 + k].delete(n); notes[k * 9 + c].delete(n); } const br = (r / 3 | 0) * 3, bc = (c / 3 | 0) * 3; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) notes[(br + y) * 9 + bc + x].delete(n); }
      render();
      if (cur.every((v, i) => v === sol[i])) { over = true; A.after(() => A.over({ title: `Sudoku ${LV[sdLv][0]} resolvido! 🎉`, big: fmtT(time), sub: `${errs} ${errs === 1 ? 'erro' : 'erros'}`, value: time, lower: true }), 500); }
    };
    A.on(w, 'click', e => {
      const lv = e.target.closest('[data-lv]'); if (lv) { sdLv = lv.dataset.lv; return newGame(); }
      const c = e.target.closest('[data-i]'); if (c) { sel = +c.dataset.i; A.sfx.tap(); return render(); }
      const n = e.target.closest('[data-n]'); if (n) return put(+n.dataset.n);
      const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'notes') { noteMode = !noteMode; render(); }
      if (a.dataset.a === 'erase' && sel >= 0 && !puz[sel]) { cur[sel] = 0; notes[sel].clear(); render(); }
      if (a.dataset.a === 'hint' && hints > 0 && !over) { let i = sel >= 0 && !puz[sel] && cur[sel] !== sol[sel] ? sel : cur.findIndex((v, k) => v !== sol[k]); if (i < 0) return; hints--; sel = i; const nm = noteMode; noteMode = false; put(sol[i]); noteMode = nm; }
    });
    A.on(window, 'keydown', e => { if (/^[1-9]$/.test(e.key)) put(+e.key); });
    newGame();
  } });

/* ======================= RAINHAS ======================= */
const QLV = [['Fácil', 6], ['Médio', 7], ['Difícil', 8], ['Extra', 9], ['Ultra', 10]];
const QCOL = ['#ffb3ba', '#ffdfba', '#fff5ba', '#baffc9', '#bae1ff', '#d7baff', '#ffbaf0', '#c9f2e7', '#e8d5b0', '#c3c8d8'];
let qLv = 0;
R({ id: 'rainhas', name: 'Rainhas', emoji: '👑', color: '#d94f8a', cat: 'Quebra-cabeça', desc: 'Uma por linha, coluna e cor', fmt: v => v + (v === 1 ? ' resolvido' : ' resolvidos'),
  start(root, A) {
    const w = A.el('div', 'g-wrap'); w.style.gap = '10px'; root.appendChild(w);
    w.innerHTML = `<div class="pz-top">${QLV.map(([n], i) => `<button class="chip" data-lv="${i}">${n}</button>`).join('')}</div><div class="msg" style="font-size:14px;color:#cfc6ea;font-weight:600">Uma 👑 em cada linha, coluna e cor. Elas não podem se encostar.</div><div class="pg qn"></div><div class="tally" id="t"></div><div class="g-row"><button class="chip" data-a="clear">🧹 Limpar</button><button class="chip" data-a="hint">💡 Dica</button></div>`;
    const grid = w.querySelector('.qn'); let N, reg, sol, st, time = 0, over = false, drag = null;
    const newGame = () => {
      w.querySelectorAll('[data-lv]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.lv === qLv));
      N = QLV[qLv][1]; grid.innerHTML = '<div class="msg" style="grid-column:1/-1;padding:40px">Gerando…</div>'; grid.style.setProperty('--n', N);
      A.after(() => { const g = PZ.qnGen(N); reg = g.reg; sol = g.sol; st = Array(N * N).fill(0); time = 0; over = false; render(); }, 30);
    };
    A.every(() => { if (!over && st) { time++; w.querySelector('#t').innerHTML = `<span>⏱️ ${fmtT(time)}</span><span>👑<b>${st.filter(v => v === 2).length}/${N}</b></span>`; } }, 1000);
    const bad = () => { const b = new Set(), Q = []; st.forEach((v, i) => v === 2 && Q.push(i));
      for (const a of Q) for (const c of Q) { if (a >= c) continue; const ra = a / N | 0, ca = a % N, rc = c / N | 0, cc = c % N; if (ra === rc || ca === cc || reg[a] === reg[c] || (Math.abs(ra - rc) <= 1 && Math.abs(ca - cc) <= 1)) { b.add(a); b.add(c); } } return b; };
    const render = () => {
      const B = bad();
      grid.innerHTML = st.map((v, i) => { const r = i / N | 0, c = i % N; const bt = r === 0 || reg[i - N] !== reg[i], bl = c === 0 || reg[i - 1] !== reg[i]; return `<i data-i="${i}" class="${v === 1 ? 'x' : v === 2 ? 'q' : ''} ${B.has(i) ? 'bad' : ''}" style="background:${QCOL[reg[i]]};${bt ? 'border-top:2.5px solid #1a1330;' : ''}${bl ? 'border-left:2.5px solid #1a1330;' : ''}"></i>`; }).join('');
      w.querySelector('#t').innerHTML = `<span>⏱️ ${fmtT(time)}</span><span>👑<b>${st.filter(v => v === 2).length}/${N}</b></span>`;
      if (st.filter(v => v === 2).length === N && !B.size) { over = true; const n = (A.best() || 0) + 1; A.record(n); done(root, A, 'Resolvido! 👑', `${QLV[qLv][0]} em ${fmtT(time)}`, 'Próximo', newGame); }
    };
    // toque: vazio -> ✕ -> 👑 ; arrastar marca vários ✕
    A.on(grid, 'pointerdown', e => { if (over || !st) return; const i = cellAt(grid, N, e); if (i < 0) return; drag = { i, moved: false, val: st[i] === 0 ? 1 : null }; });
    A.on(grid, 'pointermove', e => { if (!drag || drag.val === null) return; const i = cellAt(grid, N, e); if (i < 0 || i === drag.i && !drag.moved) return; if (!drag.moved) { drag.moved = true; st[drag.i] = 1; } if (st[i] === 0) { st[i] = 1; render(); } });
    A.on(window, 'pointerup', () => { if (!drag) return; if (!drag.moved) { const i = drag.i; st[i] = (st[i] + 1) % 3; st[i] === 2 ? A.sfx.pop() : A.sfx.tap(); } render(); drag = null; });
    A.on(w, 'click', e => {
      const lv = e.target.closest('[data-lv]'); if (lv) { qLv = +lv.dataset.lv; return newGame(); }
      const a = e.target.closest('[data-a]'); if (!a || !st || over) return;
      if (a.dataset.a === 'clear') { st.fill(0); render(); }
      if (a.dataset.a === 'hint') { const r = sol.findIndex((c, r2) => st[r2 * N + c] !== 2); if (r < 0) return; for (let c = 0; c < N; c++) if (st[r * N + c] === 2) st[r * N + c] = 0; st[r * N + sol[r]] = 2; A.sfx.good(); render(); }
    });
    newGame();
  } });

/* ======================= NONOGRAMAS ======================= */
const NLV = [['5×5', 5], ['8×8', 8], ['10×10', 10]];
let nLv = 0;
R({ id: 'nonograma', name: 'Nonogramas', emoji: '🖼️', color: '#2a7a8a', cat: 'Quebra-cabeça', desc: 'Pinte pelos números', fmt: v => v + (v === 1 ? ' resolvido' : ' resolvidos'),
  start(root, A) {
    const w = A.el('div', 'g-wrap'); w.style.gap = '10px'; root.appendChild(w);
    w.innerHTML = `<div class="pz-top">${NLV.map(([n], i) => `<button class="chip" data-lv="${i}">${n}</button>`).join('')}</div><div class="nng"></div><div class="g-row"><button class="chip" data-a="fill">⬛ Pintar</button><button class="chip" data-a="x">✕ Marcar vazio</button></div><div class="tally" id="t"></div>`;
    const G = w.querySelector('.nng'); let N, P, st, mode = 'fill', over, lives, drag = null;
    const newGame = () => { w.querySelectorAll('[data-lv]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.lv === nLv)); N = NLV[nLv][1]; P = PZ.nnGen(N); st = Array(N * N).fill(0); over = false; lives = 3; build(); };
    const build = () => {
      const cw = Math.min(40, Math.floor((Math.min(root.clientWidth, 460) - 30 - N * 9) / N)), clW = Math.max(...P.rows.map(r => r.length)) * 11 + 12, clH = Math.max(...P.cols.map(c => c.length)) * 13 + 6;
      G.style.gridTemplateColumns = `${clW}px repeat(${N},${cw}px)`; G.style.gridTemplateRows = `${clH}px repeat(${N},${cw}px)`;
      let h = '<div></div>' + P.cols.map((c, i) => `<div class="cl" data-cc="${i}">${c.join('<br>')}</div>`).join('');
      for (let r = 0; r < N; r++) { h += `<div class="cl rw" data-rc="${r}">${P.rows[r].map(x => `<span>${x}</span>`).join('')}</div>`; for (let c = 0; c < N; c++) h += `<i data-i="${r * N + c}" class="${c % 5 === 4 && c < N - 1 ? 'b5' : ''} ${r % 5 === 4 && r < N - 1 ? 'd5' : ''}"></i>`; }
      G.innerHTML = h; paint();
    };
    const paint = () => {
      G.querySelectorAll('[data-i]').forEach(e => { const v = st[+e.dataset.i]; e.classList.toggle('f', v === 1); e.classList.toggle('x', v === 2); });
      for (let r = 0; r < N; r++) G.querySelector(`[data-rc="${r}"]`).classList.toggle('ok', PZ.clue(st.slice(r * N, r * N + N).map(v => v === 1)).join() === P.rows[r].join());
      for (let c = 0; c < N; c++) G.querySelector(`[data-cc="${c}"]`).classList.toggle('ok', PZ.clue([...Array(N)].map((_, r) => st[r * N + c] === 1)).join() === P.cols[c].join());
      w.querySelectorAll('[data-a]').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === mode));
      w.querySelector('#t').innerHTML = `<span>Vidas ${'❤️'.repeat(lives)}${'🖤'.repeat(3 - lives)}</span><span>Resolvidos<b>${A.best() || 0}</b></span>`;
    };
    const act = i => {
      if (st[i]) return false; const want = mode === 'fill' ? 1 : 2, truth = P.g[i] ? 1 : 2;
      if (want !== truth) { st[i] = truth; lives--; A.sfx.bad(); A.buzz(80); drag = null; paint(); if (!lives) { over = true; A.after(() => A.over({ title: 'Sem vidas', big: '🖤', sub: 'Tente outro desenho' }), 600); } return false; }
      st[i] = want; want === 1 ? A.sfx.tone(520 + (i % N) * 20, .04, 'sine', .05) : null;
      // linhas completas: marca o resto com ✕
      const r = i / N | 0, c = i % N;
      if ([...Array(N)].every((_, k) => !P.g[r * N + k] || st[r * N + k] === 1)) for (let k = 0; k < N; k++) if (!st[r * N + k]) st[r * N + k] = 2;
      if ([...Array(N)].every((_, k) => !P.g[k * N + c] || st[k * N + c] === 1)) for (let k = 0; k < N; k++) if (!st[k * N + c]) st[k * N + c] = 2;
      paint();
      if (P.g.every((v, k) => !v || st[k] === 1)) { over = true; A.record((A.best() || 0) + 1); A.after(() => { st = st.map(v => v === 1 ? 1 : 0); paint(); done(root, A, 'Desenho completo! 🖼️', `${NLV[nLv][0]} resolvido`, 'Próximo', newGame); }, 300); }
      return true;
    };
    A.on(G, 'pointerdown', e => { const c = e.target.closest('[data-i]'); if (!c || over) return; e.preventDefault(); drag = { last: +c.dataset.i }; act(+c.dataset.i); });
    A.on(G, 'pointermove', e => { if (!drag || over) return; const el = document.elementFromPoint(e.clientX, e.clientY); const c = el && el.closest && el.closest('[data-i]'); if (!c) return; const i = +c.dataset.i; if (i !== drag.last) { drag.last = i; act(i); } });
    A.on(window, 'pointerup', () => drag = null);
    A.on(w, 'click', e => { const lv = e.target.closest('[data-lv]'); if (lv) { nLv = +lv.dataset.lv; return newGame(); } const a = e.target.closest('[data-a]'); if (a) { mode = a.dataset.a; paint(); } });
    newGame();
  } });

/* ======================= SHIKAKU ======================= */
R({ id: 'shikaku', name: 'Shikaku', emoji: '▭', color: '#3a8dde', cat: 'Quebra-cabeça', desc: 'Divida em retângulos', fmt: lvFmt,
  start(root, A) {
    const L = levels(A, root, () => newGame()); const w = A.el('div', 'g-wrap'); root.appendChild(w);
    w.innerHTML = `<div class="pz-top"><span class="pz-lv" id="lv"></span></div><div class="msg" style="font-size:14px;color:#cfc6ea;font-weight:600">Arraste para desenhar retângulos. Cada um tem 1 número = sua área.</div><div class="shk"></div><div class="g-row"><button class="chip" data-a="clear">🧹 Limpar</button></div>`;
    const box = w.querySelector('.shk'); let N, P, rects, drag = null, over, lvl;
    const newGame = () => { lvl = L.get(); const gv = lvl + [0, 3, 7][A.d]; N = Math.min(10, 5 + Math.floor((gv - 1) / 3)); P = PZ.shGen(N, N <= 6 ? 6 : 9); rects = []; over = false; w.querySelector('#lv').textContent = `Nível ${lvl}`; render(); };
    const render = (prev) => {
      const s = 100 / N; let h = '';
      rects.concat(prev ? [prev] : []).forEach((r, k) => { const ok = r === prev ? null : rectOk(r); h += `<b style="left:${r.c * s}%;top:${r.r * s}%;width:${r.w * s}%;height:${r.h * s}%;background:${r === prev ? 'rgba(90,74,160,.25)' : PAL[k % PAL.length] + (ok ? 'cc' : '66')};border-color:${ok ? 'rgba(0,0,0,.35)' : 'rgba(0,0,0,.2)'}"></b>`; });
      for (let i = 0; i < N * N; i++) { const p = P.find(q => q.cell === i); h += `<i style="left:${(i % N) * s}%;top:${(i / N | 0) * s}%;width:${s}%;height:${s}%">${p ? p.h * p.w : ''}</i>`; }
      box.innerHTML = h;
    };
    const inR = (r, i) => { const y = i / N | 0, x = i % N; return y >= r.r && y < r.r + r.h && x >= r.c && x < r.c + r.w; };
    const rectOk = r => { const nums = P.filter(p => inR(r, p.cell)); return nums.length === 1 && nums[0].h * nums[0].w === r.h * r.w; };
    const mk = (a, b) => { const y1 = Math.min(a / N | 0, b / N | 0), y2 = Math.max(a / N | 0, b / N | 0), x1 = Math.min(a % N, b % N), x2 = Math.max(a % N, b % N); return { r: y1, c: x1, h: y2 - y1 + 1, w: x2 - x1 + 1 }; };
    A.on(box, 'pointerdown', e => { if (over) return; const i = cellAt(box, N, e); if (i < 0) return; e.preventDefault(); drag = { a: i, b: i }; render(mk(i, i)); });
    A.on(box, 'pointermove', e => { if (!drag) return; const i = cellAt(box, N, e); if (i < 0 || i === drag.b) return; drag.b = i; render(mk(drag.a, i)); });
    A.on(window, 'pointerup', () => {
      if (!drag) return; const r = mk(drag.a, drag.b); drag = null;
      if (r.h * r.w === 1) { const k = rects.findIndex(q => inR(q, r.r * N + r.c)); if (k >= 0) { rects.splice(k, 1); A.sfx.tap(); } return render(); }
      rects = rects.filter(q => !(q.r < r.r + r.h && r.r < q.r + q.h && q.c < r.c + r.w && r.c < q.c + q.w)); rects.push(r); rectOk(r) ? A.sfx.pop() : A.sfx.tap(); render();
      const cov = Array(N * N).fill(0); rects.forEach(q => { for (let i = 0; i < N * N; i++) if (inR(q, i)) cov[i]++; });
      if (cov.every(v => v === 1) && rects.every(rectOk)) { over = true; L.win(lvl); done(root, A, 'Perfeito! ▭', `Nível ${lvl} concluído`, 'Próximo nível', newGame); }
    });
    A.on(w, 'click', e => { if (e.target.closest('[data-a=clear]')) { rects = []; render(); } });
    newGame();
  } });

/* ======================= SOMAS CRUZADAS ======================= */
R({ id: 'somas', name: 'Somas Cruzadas', emoji: '➕', color: '#2fbf71', cat: 'Quebra-cabeça', desc: 'Apague até bater as somas', fmt: lvFmt,
  start(root, A) {
    const L = levels(A, root, () => newGame()); const w = A.el('div', 'g-wrap'); root.appendChild(w);
    w.innerHTML = `<div class="pz-top"><span class="pz-lv" id="lv"></span><span class="pz-lv" id="hp"></span></div><div class="msg" style="font-size:14px;color:#cfc6ea;font-weight:600">Apague números até cada linha e coluna somar o alvo.</div><div class="sums"></div><div class="g-row"><button class="chip" data-a="off">🧽 Apagar</button><button class="chip" data-a="keep">⭕ Manter</button></div>`;
    const G = w.querySelector('.sums'); let N, num, keep, st, mode = 'off', over, lvl, lives;
    const newGame = () => {
      lvl = L.get(); const gv = lvl + [0, 3, 7][A.d]; N = Math.min(8, 3 + Math.ceil(gv / 3)); over = false; lives = 3;
      do { num = [...Array(N * N)].map(() => 1 + rnd(9)); keep = num.map(() => Math.random() < .55); } while ([...Array(N)].some((_, r) => ![...Array(N)].some((_, c) => keep[r * N + c])) || [...Array(N)].some((_, c) => ![...Array(N)].some((_, r) => keep[r * N + c])) || keep.every(Boolean));
      st = Array(N * N).fill(0); G.style.gridTemplateColumns = `36px repeat(${N},1fr)`; w.querySelector('#lv').textContent = `Nível ${lvl}`; render();
    };
    const tR = r => [...Array(N)].reduce((a, _, c) => a + (keep[r * N + c] ? num[r * N + c] : 0), 0), tC = c => [...Array(N)].reduce((a, _, r) => a + (keep[r * N + c] ? num[r * N + c] : 0), 0);
    const okR = r => [...Array(N)].every((_, c) => keep[r * N + c] ? st[r * N + c] !== 1 : st[r * N + c] === 1), okC = c => [...Array(N)].every((_, r) => keep[r * N + c] ? st[r * N + c] !== 1 : st[r * N + c] === 1);
    const render = () => {
      let h = '<div></div>' + [...Array(N)].map((_, c) => `<div class="t ${okC(c) ? 'ok' : ''}">${tC(c)}</div>`).join('');
      for (let r = 0; r < N; r++) { h += `<div class="t ${okR(r) ? 'ok' : ''}">${tR(r)}</div>`; for (let c = 0; c < N; c++) { const i = r * N + c; h += `<i data-i="${i}" class="${st[i] === 1 ? 'off' : st[i] === 2 ? 'keep' : ''}">${num[i]}</i>`; } }
      G.innerHTML = h; w.querySelectorAll('[data-a]').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === mode)); w.querySelector('#hp').textContent = '❤️'.repeat(lives) + '🖤'.repeat(3 - lives);
    };
    A.on(w, 'click', e => {
      const a = e.target.closest('[data-a]'); if (a) { mode = a.dataset.a; return render(); }
      const c = e.target.closest('[data-i]'); if (!c || over) return; const i = +c.dataset.i; if (st[i]) return;
      const right = mode === 'off' ? !keep[i] : keep[i];
      if (!right) { lives--; A.sfx.bad(); A.buzz(70); st[i] = keep[i] ? 2 : 1; if (!lives) { over = true; render(); return A.after(() => A.over({ title: 'Sem vidas', big: '🖤', sub: `Você chegou ao nível ${lvl}` }), 600); } }
      else { st[i] = mode === 'off' ? 1 : 2; A.sfx.pop(); }
      for (let r = 0; r < N; r++) if (okR(r)) for (let k = 0; k < N; k++) if (!st[r * N + k]) st[r * N + k] = 2;
      for (let k = 0; k < N; k++) if (okC(k)) for (let r = 0; r < N; r++) if (!st[r * N + k]) st[r * N + k] = 2;
      // linha que já tem todos os apagados certos: completa sozinha
      for (let r = 0; r < N; r++) if ([...Array(N)].every((_, k) => keep[r * N + k] || st[r * N + k] === 1)) for (let k = 0; k < N; k++) if (!st[r * N + k]) st[r * N + k] = 2;
      for (let k = 0; k < N; k++) if ([...Array(N)].every((_, r) => keep[r * N + k] || st[r * N + k] === 1)) for (let r = 0; r < N; r++) if (!st[r * N + k]) st[r * N + k] = 2;
      render();
      if ([...Array(N)].every((_, r) => okR(r)) && [...Array(N)].every((_, k) => okC(k))) { over = true; L.win(lvl); done(root, A, 'Somas certas! ➕', `Nível ${lvl} concluído`, 'Próximo nível', newGame); }
    });
    newGame();
  } });

/* ======================= LIGA AS CORES ======================= */
function pathGame(root, A, opts) {
  // opts: kind 'flow' ou 'fill'
  const L = levels(A, root, () => newGame()); const w = A.el('div', 'g-wrap'); root.appendChild(w);
  w.innerHTML = `<div class="pz-top"><span class="pz-lv" id="lv"></span><span class="pz-lv" id="pc"></span></div><div class="msg" style="font-size:14px;color:#cfc6ea;font-weight:600">${opts.help}</div><canvas class="flow"></canvas><div class="g-row"><button class="chip" data-a="undo">↶ Voltar</button><button class="chip" data-a="clear">🧹 Recomeçar</button></div>`;
  const cv = w.querySelector('canvas'); const S = Math.min(root.clientWidth * .94, 440); const DPR = Math.min(2, devicePixelRatio || 1);
  cv.width = cv.height = S * DPR; cv.style.width = cv.style.height = S + 'px'; const cx = cv.getContext('2d'); cx.scale(DPR, DPR);
  let N, M, segs, paths, ends, walls, cur = null, over, lvl, hist = [];
  const newGame = () => {
    lvl = L.get(); const gv = lvl + [0, 3, 7][A.d]; over = false; hist = [];
    if (opts.kind === 'flow') { N = M = Math.min(10, 5 + Math.floor((gv - 1) / 3)); segs = PZ.flowGen(N); ends = segs.map(s => [s[0], s[s.length - 1]]); paths = segs.map(() => []); walls = new Set(); }
    else { N = M = Math.min(9, 4 + Math.floor((gv - 1) / 3)); const p = PZ.hamPath(N, M); const cut = Math.min(N, rnd(N + 1)); walls = new Set(p.slice(p.length - cut)); paths = [[p[0]]]; ends = [[p[0], -1]]; segs = [p]; }
    w.querySelector('#lv').textContent = `Nível ${lvl}`; draw();
  };
  const cs = () => S / N, ctr = i => [(i % M + .5) * cs(), ((i / M | 0) + .5) * cs()];
  const owner = i => paths.findIndex(p => p.includes(i));
  const filled = () => paths.reduce((a, p) => a + p.length, 0);
  const free = () => N * M - walls.size;
  const draw = () => {
    const c = cs(); cx.clearRect(0, 0, S, S);
    for (let i = 0; i < N * M; i++) { const x = (i % M) * c, y = (i / M | 0) * c; if (walls.has(i)) { cx.fillStyle = '#05040a'; cx.fillRect(x, y, c, c); continue; } const o = owner(i); cx.fillStyle = o >= 0 ? (opts.kind === 'flow' ? PAL[o % PAL.length] + '33' : '#6a58b8') : '#2c2452'; cx.fillRect(x + 1, y + 1, c - 2, c - 2); }
    cx.lineCap = cx.lineJoin = 'round';
    paths.forEach((p, k) => { if (p.length < 2) return; cx.strokeStyle = opts.kind === 'flow' ? PAL[k % PAL.length] : '#ffd23f'; cx.lineWidth = c * (opts.kind === 'flow' ? .34 : .3); cx.beginPath(); p.forEach((i, j) => { const [x, y] = ctr(i); j ? cx.lineTo(x, y) : cx.moveTo(x, y); }); cx.stroke(); });
    if (opts.kind === 'flow') ends.forEach(([a, b], k) => [a, b].forEach(i => { const [x, y] = ctr(i); cx.fillStyle = PAL[k % PAL.length]; cx.beginPath(); cx.arc(x, y, c * .34, 0, 7); cx.fill(); cx.strokeStyle = 'rgba(255,255,255,.5)'; cx.lineWidth = 2; cx.stroke(); }));
    else { const [x, y] = ctr(ends[0][0]); cx.fillStyle = '#ffd23f'; cx.beginPath(); cx.arc(x, y, c * .32, 0, 7); cx.fill(); const p = paths[0], [hx, hy] = ctr(p[p.length - 1]); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(hx, hy, c * .2, 0, 7); cx.fill(); }
    w.querySelector('#pc').textContent = opts.kind === 'flow' ? `${paths.filter((p, k) => p.length > 1 && p[0] !== undefined && ends[k].includes(p[p.length - 1]) && ends[k].includes(p[0]) && p[0] !== p[p.length - 1]).length}/${ends.length} ligados` : `${Math.round(filled() / free() * 100)}%`;
  };
  const adj = (a, b) => Math.abs((a / M | 0) - (b / M | 0)) + Math.abs(a % M - b % M) === 1;
  const complete = k => { const p = paths[k]; return p.length > 1 && ends[k].includes(p[0]) && ends[k].includes(p[p.length - 1]) && p[0] !== p[p.length - 1]; };
  const check = () => {
    if (opts.kind === 'flow') { if (ends.every((_, k) => complete(k))) { if (filled() === N * M) { over = true; L.win(lvl); done(root, A, 'Tudo ligado! 🌈', `Nível ${lvl} concluído`, 'Próximo nível', newGame); } else A.toast('Ligou tudo! Agora preencha todos os quadrados'); } }
    else if (filled() === free()) { over = true; L.win(lvl); done(root, A, 'Caminho completo! ✨', `Nível ${lvl} concluído`, 'Próximo nível', newGame); }
  };
  A.on(cv, 'pointerdown', e => {
    if (over) return; const i = cellAt(cv, N, e, M); if (i < 0 || walls.has(i)) return; e.preventDefault();
    hist.push(JSON.stringify(paths));
    if (opts.kind === 'flow') {
      const ek = ends.findIndex(x => x.includes(i));
      if (ek >= 0) { paths[ek] = [i]; cur = ek; }
      else { const o = owner(i); if (o < 0) { hist.pop(); return; } const p = paths[o]; paths[o] = p.slice(0, p.indexOf(i) + 1); cur = o; }
    } else { const p = paths[0], k = p.indexOf(i); if (k < 0) { hist.pop(); return; } paths[0] = p.slice(0, k + 1); cur = 0; }
    A.sfx.tap(); draw();
  });
  A.on(cv, 'pointermove', e => {
    if (cur === null || over) return; const i = cellAt(cv, N, e, M); if (i < 0 || walls.has(i)) return; const p = paths[cur], last = p[p.length - 1]; if (i === last) return;
    if (p.length > 1 && i === p[p.length - 2]) { p.pop(); draw(); return; }
    if (!adj(i, last)) return;
    if (opts.kind === 'flow') {
      if (complete(cur)) return; const ek = ends.findIndex(x => x.includes(i)); if (ek >= 0 && ek !== cur) return;
      const k = p.indexOf(i); if (k >= 0) { paths[cur] = p.slice(0, k + 1); draw(); return; }
      const o = owner(i); if (o >= 0 && o !== cur) { const q = paths[o]; paths[o] = q.slice(0, q.indexOf(i)); A.sfx.tone(260, .05); }
      paths[cur].push(i); A.sfx.tone(400 + paths[cur].length * 25, .04, 'sine', .04); if (complete(cur)) { A.sfx.pop(); A.buzz(20); }
    } else { if (p.includes(i)) return; p.push(i); A.sfx.tone(300 + p.length * 12, .04, 'sine', .04); }
    draw();
  });
  A.on(window, 'pointerup', () => { if (cur === null) return; cur = null; draw(); check(); });
  A.on(w, 'click', e => { const a = e.target.closest('[data-a]'); if (!a || over) return; if (a.dataset.a === 'clear') { hist.push(JSON.stringify(paths)); paths = opts.kind === 'flow' ? segs.map(() => []) : [[ends[0][0]]]; } else if (hist.length) paths = JSON.parse(hist.pop()); draw(); });
  newGame();
}
R({ id: 'ligacores', name: 'Liga as Cores', emoji: '🌈', color: '#f06bd8', cat: 'Quebra-cabeça', desc: 'Una os pontos iguais', fmt: lvFmt, start(root, A) { pathGame(root, A, { kind: 'flow', help: 'Ligue cada par de cores e preencha todo o quadro.' }); } });
R({ id: 'caminho', name: 'Preencher Caminho', emoji: '〰️', color: '#ffb400', cat: 'Quebra-cabeça', desc: 'Passe por todas as casas', fmt: lvFmt, start(root, A) { pathGame(root, A, { kind: 'fill', help: 'Comece no ponto amarelo e passe por todas as casas com um só traço.' }); } });

/* ======================= ORDENA AS CORES ======================= */
R({ id: 'ordena', name: 'Ordena as Cores', emoji: '🧪', color: '#16c7b5', cat: 'Quebra-cabeça', desc: 'Separe os líquidos', fmt: lvFmt,
  start(root, A) {
    const L = levels(A, root, () => newGame()), CAP = 4; const w = A.el('div', 'g-wrap'); root.appendChild(w);
    w.innerHTML = `<div class="pz-top"><span class="pz-lv" id="lv"></span></div><div class="tubes"></div><div class="g-row"><button class="chip" data-a="undo">↶ Desfazer</button><button class="chip" data-a="add">➕ Tubo extra</button><button class="chip" data-a="new">🔄 Recomeçar</button></div>`;
    const T = w.querySelector('.tubes'); let tubes, start, sel = -1, hist, lvl, extra, over;
    const newGame = () => { lvl = L.get(); const gv = lvl + [0, 3, 7][A.d]; const nc = Math.min(12, 3 + Math.floor((gv - 1) / 2)); tubes = PZ.sortGen(nc, CAP, false); start = JSON.stringify(tubes); sel = -1; hist = []; extra = true; over = false; w.querySelector('#lv').textContent = `Nível ${lvl}`; render(); };
    const segH = Math.min(36, (root.clientHeight - 260) / 2 / CAP);
    const render = () => {
      T.innerHTML = tubes.map((t, i) => `<div class="tube ${i === sel ? 'sel' : ''} ${t.length === CAP && t.every(v => v === t[0]) ? 'full' : ''}" data-t="${i}" style="height:${segH * CAP + 12}px">${t.map(v => `<s style="height:${segH - 2}px;background:linear-gradient(90deg,${PAL[v]},${PAL[v]}cc)"></s>`).join('')}</div>`).join('');
      w.querySelector('[data-a=add]').disabled = !extra;
    };
    A.on(w, 'click', e => {
      const a = e.target.closest('[data-a]');
      if (a) { if (a.dataset.a === 'undo' && hist.length) { tubes = JSON.parse(hist.pop()); sel = -1; render(); } if (a.dataset.a === 'add' && extra) { extra = false; hist.push(JSON.stringify(tubes)); tubes.push([]); render(); } if (a.dataset.a === 'new') { tubes = JSON.parse(start); hist = []; sel = -1; extra = true; render(); } return; }
      const t = e.target.closest('[data-t]'); if (!t || over) return; const i = +t.dataset.t;
      if (sel < 0) { if (tubes[i].length) { sel = i; A.sfx.tap(); render(); } return; }
      if (sel === i) { sel = -1; return render(); }
      const Aa = tubes[sel], B = tubes[i], top = Aa[Aa.length - 1];
      if (B.length >= CAP || (B.length && B[B.length - 1] !== top)) { A.buzz(25); sel = tubes[i].length ? i : -1; return render(); }
      hist.push(JSON.stringify(tubes)); let n = 0; while (Aa.length && Aa[Aa.length - 1] === top && B.length < CAP) { B.push(Aa.pop()); n++; }
      A.sfx.tone(300 + B.length * 80, .12, 'sine', .07); sel = -1; render();
      if (B.length === CAP && B.every(v => v === B[0])) A.sfx.pop();
      if (tubes.every(x => !x.length || (x.length === CAP && x.every(v => v === x[0])))) { over = true; L.win(lvl); done(root, A, 'Tudo separado! 🧪', `Nível ${lvl} concluído`, 'Próximo nível', newGame); }
    });
    newGame();
  } });
})();
if (typeof module !== 'undefined') module.exports = PZ;
