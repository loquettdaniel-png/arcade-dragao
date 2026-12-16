/* Tabuleiro 4: Trilha, Cinco em Linha, Resta Um, Mahjong */
'use strict';
(() => {
const R = Arcade.register;
const winFmt = v => v + (v === 1 ? ' vitória' : ' vitórias');
const css = document.createElement('style');
css.textContent = `
.bsvg{width:min(94vw,430px);height:auto;touch-action:manipulation;stroke:none;fill:none;filter:drop-shadow(0 10px 24px rgba(0,0,0,.5))}
.mjw{position:relative;touch-action:manipulation}
.mj{position:absolute;border-radius:7px;background:linear-gradient(160deg,#fffdf4,#efe4c8);box-shadow:3px 4px 0 #c9b98f,4px 6px 0 #8a7a55,5px 8px 10px rgba(0,0,0,.45);display:grid;place-items:center;font:700 20px "Noto Serif CJK SC","Noto Sans CJK SC",serif;line-height:1;transition:transform .15s,opacity .25s,filter .15s;cursor:pointer;user-select:none}
.mj .n{position:absolute;left:5px;top:3px;font:800 11px Inter}
.mj.lock{filter:brightness(.78) saturate(.7)}
.mj.sel{transform:translateY(-5px);box-shadow:0 0 0 3px #ffd23f,3px 4px 0 #c9b98f,4px 6px 0 #8a7a55,0 10px 18px rgba(0,0,0,.5)}
.mj.hint{animation:mjh .6s ease-in-out 3}
.mj.out{opacity:0;transform:scale(.6) translateY(-20px);pointer-events:none}
@keyframes mjh{50%{box-shadow:0 0 0 4px #3ddc97,3px 4px 0 #c9b98f,0 0 20px #3ddc97}}
.mj .s{display:flex;flex-direction:column;align-items:center;gap:1px}
.mj .s small{font-size:13px}
`;
document.head.appendChild(css);
const svgEl = (tag, at) => `<${tag} ${Object.entries(at).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`;
const woodDefs = `<defs><linearGradient id="wd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c8935a"/><stop offset=".5" stop-color="#b07a42"/><stop offset="1" stop-color="#8f5d2c"/></linearGradient>
  <pattern id="grain" width="60" height="12" patternUnits="userSpaceOnUse"><path d="M0 6 Q15 2 30 6 T60 6" stroke="rgba(80,40,10,.18)" stroke-width="1.4" fill="none"/></pattern>
  <radialGradient id="pw" cx=".35" cy=".3"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#e9e2d4"/><stop offset="1" stop-color="#a99f8c"/></radialGradient>
  <radialGradient id="pb" cx=".35" cy=".3"><stop offset="0" stop-color="#6b6b78"/><stop offset=".5" stop-color="#2a2a33"/><stop offset="1" stop-color="#0b0b10"/></radialGradient>
  <radialGradient id="pg" cx=".35" cy=".3"><stop offset="0" stop-color="#fff6c8"/><stop offset=".45" stop-color="#e0b04a"/><stop offset="1" stop-color="#8a5f12"/></radialGradient>
  <filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="1.5" dy="2.5" stdDeviation="1.8" flood-color="#000" flood-opacity=".5"/></filter></defs>`;

/* ============================ TRILHA ============================ */
const TP = []; for (let k = 0; k < 3; k++) { const o = k; [[o, o], [3, o], [6 - o, o], [6 - o, 3], [6 - o, 6 - o], [3, 6 - o], [o, 6 - o], [o, 3]].forEach(p => TP.push(p)); }
const TADJ = TP.map(() => []); for (let k = 0; k < 3; k++) for (let j = 0; j < 8; j++) { const a = k * 8 + j, b = k * 8 + (j + 1) % 8; TADJ[a].push(b); TADJ[b].push(a); if (j % 2 && k < 2) { TADJ[a].push(a + 8); TADJ[a + 8].push(a); } }
const TMILLS = []; for (let k = 0; k < 3; k++) for (const j of [0, 2, 4, 6]) TMILLS.push([k * 8 + j, k * 8 + j + 1, k * 8 + (j + 2) % 8]); for (const j of [1, 3, 5, 7]) TMILLS.push([j, 8 + j, 16 + j]);
const inMill = (b, i) => b[i] >= 0 && TMILLS.some(m => m.includes(i) && m.every(x => b[x] === b[i]));
let tlMode = 'cpu';
R({ id: 'trilha', two: true, name: 'Trilha', emoji: '⚪', color: '#8f5d2c', cat: 'Tabuleiro', desc: 'Forme fileiras de três', fmt: winFmt,
  start(root, A) {
    const w = A.el('div', 'g-wrap'); root.appendChild(w);
    w.innerHTML = `<div class="g-row"><button class="chip" data-m="cpu">Contra o dragão</button><button class="chip" data-m="2p">2 jogadores</button></div><div class="msg"></div><svg class="bsvg" viewBox="-40 -40 680 680"></svg><div class="tally"></div>`;
    const svg = w.querySelector('svg'), msg = w.querySelector('.msg'), tl = w.querySelector('.tally');
    let b, hand, turn, sel, removing, over, last, busy;
    const G = 100, XY = i => [TP[i][0] * G, TP[i][1] * G];
    const reset = () => { b = Array(24).fill(-1); hand = [9, 9]; turn = 0; sel = -1; removing = false; over = false; last = -1; busy = false; w.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', x.dataset.m === tlMode)); draw(); };
    const count = (bd, p) => bd.filter(v => v === p).length;
    const moves = (bd, hd, p) => { // lista [de, para]
      const o = []; if (hd[p] > 0) { bd.forEach((v, i) => v < 0 && o.push([-1, i])); return o; }
      const fly = count(bd, p) === 3; bd.forEach((v, i) => { if (v !== p) return; (fly ? bd.map((u, j) => u < 0 ? j : -1).filter(j => j >= 0) : TADJ[i].filter(j => bd[j] < 0)).forEach(j => o.push([i, j])); }); return o; };
    const removable = (bd, p) => { const opp = bd.map((v, i) => v === 1 - p ? i : -1).filter(i => i >= 0); const free = opp.filter(i => !inMill(bd, i)); return free.length ? free : opp; };
    const apply = (bd, hd, p, [f, t]) => { const nb = bd.slice(), nh = hd.slice(); if (f < 0) nh[p]--; else nb[f] = -1; nb[t] = p; return [nb, nh, inMill(nb, t)]; };
    const lost = (bd, hd, p) => (hd[p] === 0 && count(bd, p) < 3) || !moves(bd, hd, p).length;
    const evalB = (bd, hd, p) => { const q = 1 - p; let s = (count(bd, p) + hd[p] - count(bd, q) - hd[q]) * 100; TMILLS.forEach(m => { const a = m.filter(x => bd[x] === p).length, c = m.filter(x => bd[x] === q).length, e = m.filter(x => bd[x] < 0).length; if (a === 2 && e === 1) s += 18; if (c === 2 && e === 1) s -= 22; }); if (!hd[p] && !hd[q]) s += (moves(bd, hd, p).length - moves(bd, hd, q).length) * 3; return s; };
    const search = (bd, hd, p, d, al, be) => {
      if (lost(bd, hd, p)) return -9999 - d; if (d === 0) return evalB(bd, hd, p);
      let best = -1e9;
      for (const mv of moves(bd, hd, p)) { const [nb, nh, mill] = apply(bd, hd, p, mv); const opts = mill ? removable(nb, p).map(r => { const x = nb.slice(); x[r] = -1; return x; }) : [nb];
        for (const x of opts) { const v = -search(x, nh, 1 - p, d - 1, -be, -al); if (v > best) best = v; if (best > al) al = best; if (al >= be) return best; } }
      return best;
    };
    const cpu = () => {
      const p = 1, D = [1, 2, 3][A.d]; let best = null, bv = -1e9;
      for (const mv of A.shuffle(moves(b, hand, p))) { const [nb, nh, mill] = apply(b, hand, p, mv); const rs = mill ? removable(nb, p) : [-1];
        for (const r of rs) { const x = nb.slice(); if (r >= 0) x[r] = -1; const v = -search(x, nh, 0, D - 1, -1e9, 1e9) + Math.random() * [80, 6, 1][A.d]; if (v > bv) { bv = v; best = [mv, r]; } } }
      const [[f, t], r] = best; place(f, t); if (r >= 0) A.after(() => { b[r] = -1; last = -1; A.sfx.bad(); A.buzz(40); end(); }, 500); else end();
    };
    const place = (f, t) => { if (f < 0) hand[turn]--; else b[f] = -1; b[t] = turn; last = t; A.sfx.tone(turn ? 380 : 520, .08, 'triangle', .07); draw(); };
    const end = () => { turn = 1 - turn; sel = -1; removing = false; busy = false; if (lost(b, hand, turn)) return finish(1 - turn); draw(); if (tlMode === 'cpu' && turn === 1) { busy = true; A.after(cpu, 550); } };
    const finish = p => { over = true; draw(); const t = tlMode === 'cpu' ? (p === 0 ? 'Você venceu! 🎉' : 'O dragão venceu 🐉') : `${p ? 'Pretas' : 'Brancas'} venceram!`; msg.textContent = t; if (tlMode === 'cpu' && p === 0) { A.record((A.best() || 0) + 1); A.sfx.win(); } A.after(() => A.over({ title: t, big: p === 0 ? '⚪' : '⚫', sub: 'Trilha' }), 1100); };
    const draw = () => {
      let s = woodDefs + `<rect x="-36" y="-36" width="672" height="672" rx="26" fill="url(#wd)"/><rect x="-36" y="-36" width="672" height="672" rx="26" fill="url(#grain)"/><rect x="-24" y="-24" width="648" height="648" rx="18" fill="none" stroke="rgba(60,30,5,.45)" stroke-width="4"/>`;
      const L = (a, c) => { const [x1, y1] = XY(a), [x2, y2] = XY(c); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#3d2310" stroke-width="7" stroke-linecap="round"/>`; };
      TADJ.forEach((ns, a) => ns.forEach(c => { if (c > a) s += L(a, c); }));
      const hints = new Set(); if (!over && !(tlMode === 'cpu' && turn === 1)) { if (removing) removable(b, turn).forEach(i => hints.add(i)); else moves(b, hand, turn).forEach(([f, t]) => { if (f === sel || (f < 0)) hints.add(t); }); }
      TP.forEach((_, i) => { const [x, y] = XY(i); s += `<circle cx="${x}" cy="${y}" r="11" fill="#3d2310"/>`; if (b[i] < 0 && hints.has(i) && (sel >= 0 || hand[turn] > 0)) s += `<circle cx="${x}" cy="${y}" r="17" fill="rgba(255,210,63,.35)"/>`; });
      TP.forEach((_, i) => { if (b[i] < 0) return; const [x, y] = XY(i); const m = inMill(b, i); s += `<g filter="url(#sh)"><circle cx="${x}" cy="${y}" r="33" fill="url(#${b[i] ? 'pb' : 'pw'})"/><circle cx="${x}" cy="${y}" r="22" fill="none" stroke="${b[i] ? 'rgba(255,255,255,.15)' : 'rgba(0,0,0,.12)'}" stroke-width="3"/></g>`;
        if (m) s += `<circle cx="${x}" cy="${y}" r="37" fill="none" stroke="#ffd23f" stroke-width="3" opacity=".8"/>`;
        if (i === sel) s += `<circle cx="${x}" cy="${y}" r="39" fill="none" stroke="#3ddc97" stroke-width="5"/>`;
        if (i === last) s += `<circle cx="${x}" cy="${y}" r="6" fill="#ff5d73"/>`;
        if (removing && hints.has(i)) s += `<circle cx="${x}" cy="${y}" r="38" fill="none" stroke="#ff5d73" stroke-width="5" stroke-dasharray="8 6"/>`; });
      TP.forEach((_, i) => { const [x, y] = XY(i); s += `<circle data-i="${i}" cx="${x}" cy="${y}" r="44" fill="transparent"/>`; });
      svg.innerHTML = s;
      const nm = tlMode === 'cpu' ? ['Você ⚪', 'Dragão ⚫'] : ['Brancas ⚪', 'Pretas ⚫'];
      tl.innerHTML = nm.map((n, p) => `<span>${n}<br><small>mão <b>${hand[p]}</b> · tabuleiro <b>${count(b, p)}</b></small></span>`).join('');
      if (!over) msg.textContent = removing ? 'Trilha! Tire uma peça do adversário' : tlMode === 'cpu' && turn === 1 ? 'O dragão está pensando…' : `${tlMode === 'cpu' ? 'Sua vez' : 'Vez das ' + (turn ? 'Pretas' : 'Brancas')}: ${hand[turn] ? 'coloque uma peça' : count(b, turn) === 3 ? 'voe para qualquer casa!' : 'mova uma peça'}`;
    };
    A.on(w, 'click', e => {
      const m = e.target.closest('[data-m]'); if (m) { tlMode = m.dataset.m; reset(); return; }
      const c = e.target.closest('[data-i]'); if (!c || over || busy || (tlMode === 'cpu' && turn === 1)) return; const i = +c.dataset.i;
      if (removing) { if (!removable(b, turn).includes(i)) return A.buzz(20); b[i] = -1; last = -1; A.sfx.bad(); return end(); }
      if (hand[turn] > 0) { if (b[i] >= 0) return A.buzz(20); place(-1, i); if (inMill(b, i)) { removing = true; A.sfx.good(); draw(); } else end(); return; }
      if (b[i] === turn) { sel = i; A.sfx.tap(); draw(); return; }
      if (sel >= 0 && b[i] < 0 && moves(b, hand, turn).some(([f, t]) => f === sel && t === i)) { place(sel, i); sel = -1; if (inMill(b, i)) { removing = true; A.sfx.good(); draw(); } else end(); } else A.buzz(20);
    });
    reset();
  } });

/* ============================ CINCO EM LINHA ============================ */
let gkMode = 'cpu';
R({ id: 'cinco', two: true, name: 'Cinco em Linha', emoji: '⚫', color: '#3a3a44', cat: 'Tabuleiro', desc: 'Alinhe cinco pedras', fmt: winFmt,
  start(root, A) {
    const N = 13, w = A.el('div', 'g-wrap'); root.appendChild(w);
    w.innerHTML = `<div class="g-row"><button class="chip" data-m="cpu">Contra o dragão</button><button class="chip" data-m="2p">2 jogadores</button></div><div class="msg"></div><svg class="bsvg" viewBox="-30 -30 ${(N - 1) * 40 + 60} ${(N - 1) * 40 + 60}"></svg><div class="tally"></div>`;
    const svg = w.querySelector('svg'), msg = w.querySelector('.msg'), tl = w.querySelector('.tally');
    let b, turn, over, last, line, busy, tally = [0, 0];
    const DIRS = [[1, 0], [0, 1], [1, 1], [1, -1]], at = (x, y) => x < 0 || y < 0 || x >= N || y >= N ? -2 : b[y * N + x];
    const reset = () => { b = Array(N * N).fill(-1); turn = 0; over = false; last = -1; line = null; busy = false; w.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', x.dataset.m === gkMode)); draw(); };
    const five = (i, p) => { const x = i % N, y = i / N | 0; for (const [dx, dy] of DIRS) { const L = [i]; for (const s of [1, -1]) for (let k = 1; k < 5; k++) { if (at(x + dx * k * s, y + dy * k * s) !== p) break; L.push((y + dy * k * s) * N + x + dx * k * s); } if (L.length >= 5) return L; } return null; };
    const SC = [0, 10, 100, 1200, 12000, 1e6];
    const scoreAt = (i, p) => { const x = i % N, y = i / N | 0; let s = 0; for (const [dx, dy] of DIRS) { let n = 1, open = 0; for (const sg of [1, -1]) { let k = 1; while (at(x + dx * k * sg, y + dy * k * sg) === p) { n++; k++; } if (at(x + dx * k * sg, y + dy * k * sg) === -1) open++; } if (n >= 5) s += SC[5]; else if (open) s += SC[n] * (open === 2 ? 2 : .5); } return s; };
    const cpu = () => {
      const D = A.d; let best = -1, bv = -1;
      const near = i => { const x = i % N, y = i / N | 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (at(x + dx, y + dy) >= 0) return true; return false; };
      const cand = b.map((v, i) => v < 0 && near(i) ? i : -1).filter(i => i >= 0); if (!cand.length) cand.push((N >> 1) * N + (N >> 1));
      for (const i of cand) { const v = scoreAt(i, 1) * [1, 1.1, 1.15][D] + scoreAt(i, 0) * [.55, 1, 1.05][D] + Math.random() * [900, 40, 5][D]; if (v > bv) { bv = v; best = i; } }
      play(best);
    };
    const play = i => {
      b[i] = turn; last = i; A.sfx.tone(turn ? 330 : 540, .07, 'triangle', .07); const L = five(i, turn);
      if (L) { over = true; line = L; tally[turn]++; draw(); const t = gkMode === 'cpu' ? (turn === 0 ? 'Você venceu! 🎉' : 'O dragão venceu 🐉') : `${turn ? 'Brancas' : 'Pretas'} venceram!`; msg.textContent = t; if (gkMode === 'cpu' && turn === 0) { A.record((A.best() || 0) + 1); A.sfx.win(); } A.after(() => A.over({ title: t, big: '5 em linha', sub: `${tally[0]} × ${tally[1]}` }), 1300); return; }
      if (b.every(v => v >= 0)) { over = true; msg.textContent = 'Empate!'; draw(); return; }
      turn = 1 - turn; draw(); if (gkMode === 'cpu' && turn === 1) { busy = true; A.after(() => { busy = false; cpu(); }, 380); }
    };
    const draw = () => {
      const S = (N - 1) * 40; let s = woodDefs + `<rect x="-28" y="-28" width="${S + 56}" height="${S + 56}" rx="16" fill="url(#wd)"/><rect x="-28" y="-28" width="${S + 56}" height="${S + 56}" rx="16" fill="url(#grain)"/>`;
      for (let k = 0; k < N; k++) s += `<line x1="0" y1="${k * 40}" x2="${S}" y2="${k * 40}" stroke="#3d2310" stroke-width="1.6"/><line x1="${k * 40}" y1="0" x2="${k * 40}" y2="${S}" stroke="#3d2310" stroke-width="1.6"/>`;
      [[3, 3], [9, 3], [6, 6], [3, 9], [9, 9]].forEach(([x, y]) => s += `<circle cx="${x * 40}" cy="${y * 40}" r="4.5" fill="#3d2310"/>`);
      b.forEach((v, i) => { if (v < 0) return; const x = i % N * 40, y = (i / N | 0) * 40; s += `<circle cx="${x}" cy="${y}" r="17.5" fill="url(#${v ? 'pw' : 'pb'})" filter="url(#sh)"/>`; if (i === last) s += `<circle cx="${x}" cy="${y}" r="5" fill="#ff5d73"/>`; });
      if (line) line.forEach(i => s += `<circle cx="${i % N * 40}" cy="${(i / N | 0) * 40}" r="20" fill="none" stroke="#ffd23f" stroke-width="4"/>`);
      for (let i = 0; i < N * N; i++) if (b[i] < 0) s += `<rect data-i="${i}" x="${i % N * 40 - 20}" y="${(i / N | 0) * 40 - 20}" width="40" height="40" fill="transparent"/>`;
      svg.innerHTML = s;
      const nm = gkMode === 'cpu' ? ['Você ⚫', 'Dragão ⚪'] : ['Pretas ⚫', 'Brancas ⚪']; tl.innerHTML = nm.map((n, p) => `<span>${n} <b>${tally[p]}</b></span>`).join('');
      if (!over) msg.textContent = gkMode === 'cpu' ? (turn ? 'O dragão está pensando…' : 'Sua vez: alinhe 5 pedras') : `Vez das ${turn ? 'Brancas ⚪' : 'Pretas ⚫'}`;
    };
    A.on(w, 'click', e => {
      const m = e.target.closest('[data-m]'); if (m) { gkMode = m.dataset.m; tally = [0, 0]; reset(); return; }
      const c = e.target.closest('[data-i]'); if (!c || over || busy || (gkMode === 'cpu' && turn === 1)) return; play(+c.dataset.i);
    });
    reset();
  } });

/* ============================ RESTA UM ============================ */
R({ id: 'restaum', name: 'Resta Um', emoji: '🔘', color: '#a0612a', cat: 'Quebra-cabeça', desc: 'Pule até sobrar um pino', fmt: v => v + (v === 1 ? ' pino' : ' pinos'),
  start(root, A) {
    const w = A.el('div', 'g-wrap'); root.appendChild(w);
    w.innerHTML = `<div class="msg">Pule um pino por cima do outro</div><svg class="bsvg" viewBox="-60 -60 720 720"></svg><div class="g-row"><button class="chip" data-a="undo">↶ Desfazer</button><button class="chip" data-a="new">🔄 Recomeçar</button></div><div class="tally"></div>`;
    const svg = w.querySelector('svg'), msg = w.querySelector('.msg'), tl = w.querySelector('.tally');
    const ok = (x, y) => x >= 0 && y >= 0 && x < 7 && y < 7 && ((x >= 2 && x <= 4) || (y >= 2 && y <= 4));
    let b, sel, hist, over;
    const reset = () => { b = {}; for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) if (ok(x, y)) b[x + ',' + y] = !(x === 3 && y === 3); sel = null; hist = []; over = false; draw(); };
    const left = () => Object.values(b).filter(Boolean).length;
    const jumps = k => { const [x, y] = k.split(',').map(Number), o = []; if (!b[k]) return o; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = (x + dx) + ',' + (y + dy), t = (x + 2 * dx) + ',' + (y + 2 * dy); if (b[m] && t in b && !b[t]) o.push([t, m]); } return o; };
    const anyMove = () => Object.keys(b).some(k => jumps(k).length);
    const draw = () => {
      let s = woodDefs + `<circle cx="300" cy="300" r="350" fill="url(#wd)"/><circle cx="300" cy="300" r="350" fill="url(#grain)"/><circle cx="300" cy="300" r="332" fill="none" stroke="rgba(60,30,5,.4)" stroke-width="5"/>`;
      const tg = sel ? jumps(sel).map(j => j[0]) : [];
      Object.keys(b).forEach(k => { const [x, y] = k.split(',').map(Number), cx = x * 100, cy = y * 100; s += `<circle cx="${cx}" cy="${cy}" r="19" fill="#5a3416"/><circle cx="${cx}" cy="${cy + 3}" r="15" fill="#2e1a0b"/>`;
        if (tg.includes(k)) s += `<circle cx="${cx}" cy="${cy}" r="26" fill="rgba(61,220,151,.35)" stroke="#3ddc97" stroke-width="3"/>`;
        if (b[k]) s += `<g filter="url(#sh)"><circle cx="${cx}" cy="${cy - 4}" r="30" fill="url(#pg)"/><circle cx="${cx - 9}" cy="${cy - 14}" r="8" fill="rgba(255,255,255,.55)"/></g>${k === sel ? `<circle cx="${cx}" cy="${cy - 4}" r="36" fill="none" stroke="#3ddc97" stroke-width="5"/>` : ''}`;
        s += `<circle data-k="${k}" cx="${cx}" cy="${cy}" r="48" fill="transparent"/>`; });
      svg.innerHTML = s; const n = left(); tl.innerHTML = `<span>Pinos <b>${n}</b></span><span>Recorde <b>${A.best() ?? '—'}</b></span>`; A.score(n + ' pinos');
    };
    A.on(w, 'click', e => {
      const a = e.target.closest('[data-a]'); if (a) { if (a.dataset.a === 'new') reset(); else { const h = hist.pop(); if (h) { b = h; sel = null; over = false; draw(); } } A.sfx.tap(); return; }
      const c = e.target.closest('[data-k]'); if (!c || over) return; const k = c.dataset.k;
      if (b[k]) { sel = jumps(k).length ? k : null; if (!sel) A.buzz(20); else A.sfx.tap(); draw(); return; }
      if (sel) { const j = jumps(sel).find(x => x[0] === k); if (!j) return A.buzz(20); hist.push({ ...b }); b[sel] = false; b[j[1]] = false; b[k] = true; sel = null; A.sfx.tone(420 + (33 - left()) * 12, .08); draw();
        if (!anyMove()) { over = true; const n = left(), perfect = n === 1 && b['3,3']; msg.textContent = n === 1 ? (perfect ? 'Perfeito! O último ficou no meio! 🏆' : 'Resta um! 🎉') : `Sem jogadas: sobraram ${n}`; if (n === 1) A.sfx.win(); A.after(() => A.over({ title: n === 1 ? 'Resta Um! 🎉' : 'Sem jogadas', big: n, sub: n === 1 ? (perfect ? 'perfeito, no centro!' : 'pino sobrando') : 'pinos sobrando', value: n, lower: true }), 1200); } }
    });
    reset();
  } });

/* ============================ MAHJONG ============================ */
const MJF = (() => { const f = []; const NUM = ['一', '二', '三', '四', '五', '六', '七', '八', '九'];
  for (let i = 0; i < 9; i++) f.push({ k: 'c' + i, h: `<span class="s"><span style="color:#1b1b2a">${NUM[i]}</span><small style="color:#c4261b">萬</small></span>` });
  for (let i = 0; i < 9; i++) f.push({ k: 'b' + i, h: `<span class="s"><span style="color:#1d7a3a;font:900 22px Inter">${i + 1}</span><small>🎋</small></span>` });
  for (let i = 0; i < 9; i++) f.push({ k: 'o' + i, h: `<span class="s"><span style="color:#1f4f9a;font:900 22px Inter">${i + 1}</span><small style="color:#c4261b">◉</small></span>` });
  ['東', '南', '西', '北'].forEach((c, i) => f.push({ k: 'w' + i, h: `<span style="font-size:26px;color:#1b1b2a">${c}</span>` }));
  [['中', '#c4261b'], ['發', '#1d7a3a'], ['白', '#1f4f9a']].forEach(([c, col], i) => f.push({ k: 'd' + i, h: `<span style="font-size:26px;color:${col}">${c}</span>` }));
  f.push({ k: 'fl', h: ['🌸', '🌺', '🌻', '🌼'] }); f.push({ k: 'se', h: ['🍀', '☀️', '🍂', '❄️'] }); return f; })();
R({ id: 'mahjong', name: 'Mahjong', emoji: '🀄', color: '#1d7a3a', cat: 'Quebra-cabeça', desc: 'Pares de peças livres', fmt: v => Math.floor(v / 60) + 'min ' + v % 60 + 's',
  start(root, A) {
    const w = A.el('div', 'g-wrap'); root.appendChild(w); w.style.gap = '10px';
    w.innerHTML = `<div class="tally" id="t"></div><div class="mjw"></div><div class="g-row"><button class="chip" data-a="hint">💡 Dica</button><button class="chip" data-a="shuf">🔀 Embaralhar</button><button class="chip" data-a="new">🔄 Novo</button></div>`;
    const box = w.querySelector('.mjw'), tEl = w.querySelector('#t');
    const LAY = []; for (let y = 0; y < 6; y++) for (let x = 0; x < 8; x++) LAY.push([x, y, 0]); for (let y = 0; y < 4; y++) for (let x = 0; x < 5; x++) LAY.push([x + 1.5, y + 1, 1]); for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) LAY.push([x + 3, y + 2, 2]);
    const tw = Math.min(54, (Math.min(root.clientWidth, 460) - 30) / 8.4), th = tw * 1.28, dz = Math.max(4, tw * .1);
    box.style.width = (tw * 8 + 12) + 'px'; box.style.height = (th * 6 + 14) + 'px';
    let tiles, sel, time, started, won, shufLeft, hints;
    const blockedBy = (t, list) => list.some(o => o !== t && !o.gone && o.z === t.z + 1 && Math.abs(o.x - t.x) < 1 && Math.abs(o.y - t.y) < 1);
    const sideOpen = (t, list) => { const L = list.some(o => o !== t && !o.gone && o.z === t.z && Math.abs(o.y - t.y) < 1 && Math.abs(o.x - (t.x - 1)) < .01), Rr = list.some(o => o !== t && !o.gone && o.z === t.z && Math.abs(o.y - t.y) < 1 && Math.abs(o.x - (t.x + 1)) < .01); return !L || !Rr; };
    const isFree = (t, list = tiles) => !t.gone && !blockedBy(t, list) && sideOpen(t, list);
    const match = (a, b) => a.f.k === b.f.k;
    const build = () => { // monta de trás para frente para sempre ter solução
      for (let tries = 0; tries < 200; tries++) {
        const list = LAY.map(([x, y, z], i) => ({ i, x, y, z, gone: false })), faces = A.shuffle(MJF.slice()); let ok = true;
        for (const f of faces) { const fr = list.filter(t => isFree(t, list)); if (fr.length < 2) { ok = false; break; } const a = fr.splice(A.ri(fr.length), 1)[0], b = fr[A.ri(fr.length)]; a.gone = true; b.gone = true;
          const sub = Array.isArray(f.h) ? A.shuffle(f.h.slice()) : null; a.f = f; b.f = f; a.h = sub ? `<span style="font-size:26px">${sub[0]}</span>` : f.h; b.h = sub ? `<span style="font-size:26px">${sub[1]}</span>` : f.h; }
        if (ok) { list.forEach(t => t.gone = false); return list; } }
      return null;
    };
    const reset = () => { tiles = build(); sel = null; time = 0; won = false; shufLeft = [5, 3, 1][A.d]; hints = [99, 5, 2][A.d]; render(); };
    const pairsLeft = () => { const fr = tiles.filter(t => isFree(t)); for (let i = 0; i < fr.length; i++) for (let j = i + 1; j < fr.length; j++) if (match(fr[i], fr[j])) return [fr[i], fr[j]]; return null; };
    const render = () => {
      box.innerHTML = tiles.map(t => t.gone ? '' : `<div class="mj ${isFree(t) || A.d === 2 ? '' : 'lock'} ${sel === t ? 'sel' : ''}" data-i="${t.i}" style="left:${t.x * tw - t.z * dz + 4}px;top:${t.y * th - t.z * dz + 4}px;width:${tw - 3}px;height:${th - 3}px;z-index:${t.z * 100 + Math.round(t.y * 10 + t.x)};font-size:${tw * .42}px">${t.h}</div>`).join('');
      const n = tiles.filter(t => !t.gone).length; tEl.innerHTML = `<span>⏱️ ${Math.floor(time / 60)}:${String(time % 60).padStart(2, '0')}</span><span>Peças <b>${n}</b></span><span>💡 ${hints > 50 ? '∞' : hints}</span><span>🔀 ${shufLeft}</span>`;
    };
    A.every(() => { if (started && !won) { time++; const s = tEl.querySelector('span'); if (s) s.textContent = `⏱️ ${Math.floor(time / 60)}:${String(time % 60).padStart(2, '0')}`; } }, 1000);
    A.on(w, 'click', e => {
      const a = e.target.closest('[data-a]');
      if (a) { const k = a.dataset.a; A.sfx.tap();
        if (k === 'new') { reset(); started = false; }
        if (k === 'hint') { if (hints <= 0) return A.toast('Acabaram as dicas'); const p = pairsLeft(); if (!p) return A.toast('Sem pares livres: embaralhe!'); hints--; render(); p.forEach(t => box.querySelector(`[data-i="${t.i}"]`).classList.add('hint')); }
        if (k === 'shuf') { if (shufLeft <= 0) return A.toast('Sem embaralhadas'); shufLeft--; const live = tiles.filter(t => !t.gone), fs = A.shuffle(live.map(t => [t.f, t.h])); live.forEach((t, i) => { t.f = fs[i][0]; t.h = fs[i][1]; }); sel = null; render(); }
        return; }
      const el = e.target.closest('[data-i]'); if (!el || won) return; started = true; const t = tiles[+el.dataset.i];
      if (!isFree(t)) { el.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 200); return A.buzz(20); }
      if (!sel) { sel = t; A.sfx.tap(); render(); return; }
      if (sel === t) { sel = null; render(); return; }
      if (match(sel, t)) { const a1 = box.querySelector(`[data-i="${sel.i}"]`); a1.classList.add('out'); el.classList.add('out'); const s0 = sel; sel = null; A.sfx.good(); A.buzz(15);
        A.after(() => { s0.gone = true; t.gone = true; render();
          if (tiles.every(x => x.gone)) { won = true; A.sfx.win(); A.after(() => A.over({ title: 'Mahjong completo! 🀄', big: `${Math.floor(time / 60)}min ${time % 60}s`, sub: 'de tempo', value: time, lower: true }), 600); }
          else if (!pairsLeft()) A.toast(shufLeft > 0 ? 'Sem pares livres: toque em Embaralhar' : 'Sem jogadas…'); }, 230); }
      else { sel = t; A.sfx.tap(); render(); }
    });
    reset();
  } });
})();
