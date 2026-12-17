/* Mais 10 jogos: mico, maior ou menor, hex, palitos, binário, canos, corte, toupeira, pinball, conta rápida */
'use strict';
(() => {
const R = Arcade.register, TAU = Math.PI * 2;
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const hud = (cx, W, l, c, r) => { cx.save(); cx.fillStyle = 'rgba(8,6,20,.5)'; rr(cx, 10, 10, W - 20, 40, 14); cx.fill(); cx.strokeStyle = 'rgba(255,255,255,.12)'; cx.lineWidth = 1; cx.stroke(); cx.fillStyle = '#fff'; cx.font = '800 15px Inter'; cx.textBaseline = 'middle'; cx.textAlign = 'left'; cx.fillText(l, 24, 30); cx.textAlign = 'center'; cx.fillText(c, W / 2, 30); cx.textAlign = 'right'; cx.fillText(r, W - 24, 30); cx.restore(); };
const tip = (cx, W, y, t) => { cx.save(); cx.font = '800 14px Inter'; const w = cx.measureText(t).width + 40; cx.fillStyle = 'rgba(8,6,20,.62)'; rr(cx, W / 2 - w / 2, y - 21, w, 42, 14); cx.fill(); cx.strokeStyle = 'rgba(255,255,255,.15)'; cx.stroke(); cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(t, W / 2, y); cx.restore(); };
const pt = (cv, e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const burst = (list, x, y, c, n = 14, v = 220) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = Math.random() * v; list.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: .5 + Math.random() * .4, c, r: 2 + Math.random() * 2.5 }); } };
const parts = (cx, list, dt, g = 300) => { for (const q of list) { q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += g * dt; cx.globalAlpha = Math.max(0, Math.min(1, q.t * 2)); cx.fillStyle = q.c; cx.beginPath(); cx.arc(q.x, q.y, q.r, 0, TAU); cx.fill(); } cx.globalAlpha = 1; return list.filter(q => q.t > 0); };
const floats = (cx, list, dt) => { for (const p of list) { p.t -= dt; p.y -= 36 * dt; cx.globalAlpha = Math.max(0, Math.min(1, p.t * 2)); cx.fillStyle = p.c || '#ffd23f'; cx.font = '900 19px Inter'; cx.textAlign = 'center'; cx.fillText(p.s, p.x, p.y); } cx.globalAlpha = 1; return list.filter(p => p.t > 0); };
const winFmt = v => v + (v === 1 ? ' vitória' : ' vitórias');
const css = (id, s) => { if (document.getElementById(id)) return; const st = document.createElement('style'); st.id = id; st.textContent = s; document.head.appendChild(st); };
css('nv3css', `
.nv-felt{position:absolute;inset:0;background:radial-gradient(120% 80% at 50% 30%,#1f7a4a,#0d3d26 70%,#072316)}
.nv-card{position:relative;width:var(--w,64px);height:calc(var(--w,64px) * 1.4);border-radius:calc(var(--w,64px) * .12);background:linear-gradient(155deg,#fff,#f5f0e4 60%,#e8e0cc);box-shadow:0 2px 0 rgba(0,0,0,.15),0 8px 16px -6px rgba(0,0,0,.6);display:grid;place-items:center;color:#1b1b2a;flex:none;transition:transform .25s cubic-bezier(.2,.8,.2,1),margin .25s}
.nv-card.back{background:repeating-linear-gradient(45deg,#7a1a2a 0 6px,#8f2234 6px 12px);border:3px solid #f3e6c8}
.nv-card.back::after{content:"🐉";font-size:calc(var(--w,64px) * .42);filter:drop-shadow(0 2px 2px rgba(0,0,0,.4))}
.nv-card .em{font-size:calc(var(--w,64px) * .62);line-height:1}
.nv-card .rk{position:absolute;left:8%;top:4%;font:900 calc(var(--w,64px) * .3)/1 Inter;letter-spacing:-.04em}
.nv-card .rk2{position:absolute;right:8%;bottom:4%;font:900 calc(var(--w,64px) * .3)/1 Inter;transform:rotate(180deg)}
.nv-card .su{font-size:calc(var(--w,64px) * .55)}
.nv-card.red{color:#d3263b}
.nv-card.sel{transform:translateY(-14px)}
.nv-card.pick:active{transform:translateY(-8px) scale(1.04)}
.nv-hand{display:flex;justify-content:center;align-items:flex-end;min-height:110px;padding:0 10px;max-width:100vw}
.nv-hand .nv-card+.nv-card{margin-left:calc(var(--ov,-26px))}
.nv-pl{display:flex;flex-direction:column;align-items:center;gap:6px}
.nv-pl small{font:800 13px Inter;color:#e9f5ec;padding:4px 12px;border-radius:999px;background:rgba(0,0,0,.3)}
.nv-pl.on small{background:#ffd23f;color:#3a2a00}
.nv-btn{height:46px;padding:0 20px;border-radius:14px;border:0;font:800 15px Inter;color:#1d1405;background:linear-gradient(180deg,#fbe7a6,#d9b25a 60%,#b8892c);box-shadow:0 4px 0 #7a5512}
.nv-btn:active{transform:translateY(3px);box-shadow:0 1px 0 #7a5512}
.nv-btn.alt{background:linear-gradient(180deg,#9fd0ff,#4c8cf0 60%,#2a5ac0);color:#fff;box-shadow:0 4px 0 #1a3a80}
.nv-btn:disabled{opacity:.4}
@keyframes nvflip{from{transform:rotateY(90deg) scale(.9)}}
.nv-flip{animation:nvflip .3s ease-out}
@keyframes nvpop{0%{transform:scale(.6);opacity:0}60%{transform:scale(1.1)}}
.nv-pop{animation:nvpop .35s ease-out}
`);

/* ============================ MICO ============================ */
const ANIM = ['🐶', '🐱', '🐭', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐔'];
R({ id: 'mico', name: 'Mico', emoji: '🐒', color: '#a8662a', cat: 'Cartas', desc: 'Forme pares e não fique com o mico',
  start(root, A) {
    const D = A.d, NP = [8, 10, 12][D];
    const felt = A.el('div', 'nv-felt'); root.appendChild(felt);
    const w = A.el('div', 'g-wrap'); w.style.justifyContent = 'space-between'; w.style.padding = '16px 6px 18px'; root.appendChild(w);
    w.innerHTML = `<div class="g-row" style="gap:22px"><div class="nv-pl" data-p="1"><div class="nv-hand" style="--ov:-34px;min-height:70px"></div><small>Dragão 1</small></div><div class="nv-pl" data-p="2"><div class="nv-hand" style="--ov:-34px;min-height:70px"></div><small>Dragão 2</small></div></div>
      <div class="msg" style="color:#fff;text-shadow:0 2px 6px rgba(0,0,0,.5)"></div><div style="display:flex;gap:8px;font-size:30px;min-height:44px" class="nv-pairs"></div>
      <div class="nv-pl" data-p="0"><div class="nv-hand"></div><small>Você</small></div><button class="nv-btn alt nv-shuf">🔀 Embaralhar</button>`;
    const hands = [[], [], []], msg = w.querySelector('.msg'), pairsEl = w.querySelector('.nv-pairs');
    let deck = []; for (let i = 0; i < NP; i++) deck.push(ANIM[i], ANIM[i]); deck.push('🐒'); deck = A.shuffle(deck);
    deck.forEach((c, i) => hands[i % 3].push(c));
    const dropPairs = p => { const h = hands[p], out = []; const cnt = {}; h.forEach(c => cnt[c] = (cnt[c] || 0) + 1); for (const c in cnt) if (c !== '🐒' && cnt[c] >= 2) { out.push(c); let k = 2; for (let i = h.length - 1; i >= 0 && k; i--) if (h[i] === c) { h.splice(i, 1); k--; } } return out; };
    [0, 1, 2].forEach(dropPairs); hands.forEach(h => A.shuffle(h));
    let turn = 0, busy = false, done = false;
    const active = () => [0, 1, 2].filter(p => hands[p].length);
    const nextFrom = p => { for (let k = 1; k <= 2; k++) { const q = (p + k) % 3; if (hands[q].length) return q; } return -1; };
    const W0 = Math.min(64, (innerWidth - 40) / Math.max(5, hands[0].length * .55));
    const draw = (hl = -1) => {
      [1, 2].forEach(p => { const el = w.querySelector(`[data-p="${p}"] .nv-hand`); el.innerHTML = hands[p].map((_, i) => `<div class="nv-card back ${turn === 0 && nextFrom(0) === p && !busy && !done ? 'pick' : ''}" data-c="${p}:${i}" style="--w:44px"></div>`).join(''); w.querySelector(`[data-p="${p}"]`).classList.toggle('on', turn === p && !done); });
      w.querySelector('[data-p="0"] .nv-hand').innerHTML = hands[0].map((c, i) => `<div class="nv-card ${i === hl ? 'nv-pop sel' : ''}" style="--w:${W0}px"><span class="em">${c}</span></div>`).join('');
      w.querySelector('[data-p="0"]').classList.toggle('on', turn === 0 && !done);
      w.querySelector('[data-p="0"] .nv-hand').style.setProperty('--ov', hands[0].length > 6 ? `-${W0 * .42}px` : '-8px');
    };
    const say = s => msg.textContent = s;
    const take = (p, from, idx) => { const c = hands[from].splice(idx, 1)[0]; hands[p].push(c); const pr = dropPairs(p); if (pr.length) { A.sfx.good(); pairsEl.innerHTML = `<span class="nv-pop">${pr[0]}${pr[0]}</span>`; } else A.sfx.tap();
      if (p !== 0 && D > 0) A.shuffle(hands[p]); return [c, pr.length > 0]; };
    const check = () => { const act = active(); if (act.length <= 1) { done = true; const loser = act[0] ?? hands.findIndex(h => h.includes('🐒')); draw(); const win = loser !== 0;
        say(win ? (loser === 1 ? 'O Dragão 1 ficou com o mico!' : 'O Dragão 2 ficou com o mico!') : 'Você ficou com o mico! 🐒'); win ? A.sfx.win() : A.sfx.bad(); if (win) A.record((A.best() || 0) + 1);
        A.after(() => A.over({ title: win ? 'Você venceu! 🎉' : 'Ficou com o mico! 🐒', big: '🐒', sub: win ? 'Você se livrou do mico' : 'Na próxima você escapa', win }), 1300); return true; } return false; };
    const advance = () => { if (check()) return; let n = (turn + 1) % 3; while (!hands[n].length) n = (n + 1) % 3; turn = n; draw();
      if (turn === 0) { say(`Sua vez: puxe uma carta do Dragão ${nextFrom(0)}`); busy = false; } else { busy = true; say(`Dragão ${turn} está escolhendo…`); A.after(cpu, 900); } };
    const cpu = () => { const from = nextFrom(turn); if (from < 0) return advance(); const idx = Math.floor(Math.random() * hands[from].length); const [c, pr] = take(turn, from, idx);
      say(from === 0 ? `Dragão ${turn} puxou ${c} de você${pr ? ' e formou par!' : ''}` : `Dragão ${turn} puxou uma carta${pr ? ' e formou par!' : ''}`); draw(); A.after(advance, 1000); };
    A.on(w, 'click', e => { if (e.target.closest('.nv-shuf')) { A.shuffle(hands[0]); A.sfx.tap(); draw(); return; }
      const el = e.target.closest('[data-c]'); if (!el || busy || done || turn !== 0) return; const [p, i] = el.dataset.c.split(':').map(Number); if (p !== nextFrom(0)) return;
      busy = true; const [c, pr] = take(0, p, i); draw(pr ? -1 : hands[0].length - 1); say(c === '🐒' ? 'Ih! Você puxou o mico! 🐒' : pr ? `Você puxou ${c} e formou par!` : `Você puxou ${c}`); A.after(advance, 1100); });
    draw(); if (!check()) say(`Sua vez: puxe uma carta do Dragão ${nextFrom(0)}`);
  } });

/* ============================ MAIOR OU MENOR ============================ */
R({ id: 'maior', name: 'Maior ou Menor', emoji: '🃏', color: '#2a6a9a', cat: 'Cartas', desc: 'Adivinhe a próxima carta', fmt: v => v + ' acertos',
  start(root, A) {
    const D = A.d; const felt = A.el('div', 'nv-felt'); root.appendChild(felt);
    const w = A.el('div', 'g-wrap'); root.appendChild(w);
    const RK = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], SU = ['♠', '♥', '♦', '♣'];
    let deck = [], cur, score = 0, lives = [3, 2, 1][D], streak = 0, busy = false;
    const newDeck = () => { deck = []; for (let r = 0; r < 13; r++) for (let s = 0; s < 4; s++) deck.push([r, s]); A.shuffle(deck); };
    newDeck(); cur = deck.pop();
    const card = (c, cls = '') => `<div class="nv-card ${c[1] === 1 || c[1] === 2 ? 'red' : ''} ${cls}" style="--w:min(36vw,150px)"><span class="rk">${RK[c[0]]}</span><span class="su">${SU[c[1]]}</span><span class="rk2">${RK[c[0]]}</span></div>`;
    w.innerHTML = `<div class="msg" style="color:#fff;font-size:20px;text-shadow:0 2px 6px rgba(0,0,0,.5)">A próxima carta será maior ou menor?</div><div class="g-row" style="align-items:center;gap:20px"><div class="nv-cur"></div><div class="nv-card back" style="--w:min(26vw,100px);opacity:.9"></div></div>
      <div class="g-row" style="gap:12px"><button class="nv-btn" data-g="1">⬆️ Maior</button><button class="nv-btn alt" data-g="-1">⬇️ Menor</button></div><div class="tally"></div><div class="nv-hist" style="display:flex;gap:4px;flex-wrap:wrap;justify-content:center;max-width:92vw"></div>`;
    const curEl = w.querySelector('.nv-cur'), msg = w.querySelector('.msg'), tl = w.querySelector('.tally'), hist = w.querySelector('.nv-hist');
    const odds = () => { const hi = deck.filter(c => c[0] > cur[0]).length, lo = deck.filter(c => c[0] < cur[0]).length; return [hi, lo]; };
    const paint = (cls) => { curEl.innerHTML = card(cur, cls); const [hi, lo] = odds(); tl.innerHTML = `<span>acertos <b>${score}</b></span><span>vidas <b>${'❤️'.repeat(lives)}</b></span>${D === 0 ? `<span style="font-size:12px">maior ${Math.round(hi / deck.length * 100)}% · menor ${Math.round(lo / deck.length * 100)}%</span>` : ''}`; A.score(`${score} acertos`); };
    paint('nv-flip');
    A.on(w, 'click', e => { const b = e.target.closest('[data-g]'); if (!b || busy) return; busy = true; if (!deck.length) newDeck(); const g = +b.dataset.g, nx = deck.pop();
      const ok = nx[0] === cur[0] ? D < 2 : (nx[0] > cur[0]) === (g > 0); hist.insertAdjacentHTML('afterbegin', `<span style="font:800 13px Inter;padding:3px 7px;border-radius:7px;background:#fff;color:${nx[1] === 1 || nx[1] === 2 ? '#d3263b' : '#1b1b2a'}">${RK[nx[0]]}${SU[nx[1]]}</span>`); if (hist.children.length > 14) hist.lastChild.remove();
      cur = nx; if (ok) { score++; streak++; A.sfx.good(); msg.textContent = streak >= 3 ? `Acertou! ${streak} seguidas 🔥` : 'Acertou! ✅'; } else { lives--; streak = 0; A.sfx.bad(); A.buzz(60); msg.textContent = nx[0] === cur[0] ? 'Igual! Não valeu ❌' : 'Errou! ❌'; }
      paint('nv-flip');
      if (lives <= 0) { A.after(() => A.over({ title: 'Acabaram as vidas! 🃏', big: score, sub: 'acertos', value: score }), 900); return; }
      A.after(() => busy = false, 350); });
  } });

/* ============================ HEX ============================ */
let hxMode = 'cpu';
R({ id: 'hex', two: true, name: 'Hex', emoji: '⬡', color: '#c0392b', cat: 'Tabuleiro', desc: 'Ligue os seus dois lados', fmt: winFmt,
  start(root, A) {
    const w = A.el('div', 'g-wrap'); root.appendChild(w);
    w.innerHTML = `<div class="g-row"><button class="chip" data-m="cpu">Contra o dragão</button><button class="chip" data-m="2p">2 jogadores</button></div><div class="msg"></div><svg class="bsvg" style="width:min(98vw,520px)"></svg><div class="tally"></div>`;
    const svg = w.querySelector('svg'), msg = w.querySelector('.msg'), tl = w.querySelector('.tally');
    let n, b, turn, over, busy, last, win;
    const NB = (r, c) => [[r, c - 1], [r, c + 1], [r - 1, c], [r - 1, c + 1], [r + 1, c], [r + 1, c - 1]].filter(([a, d]) => a >= 0 && d >= 0 && a < n && d < n);
    const dist = (bd, p) => { // 0-1 BFS: pedras próprias custam 0, vazias 1
      const D = new Array(n * n).fill(1e9), dq = []; const cost = (r, c) => bd[r * n + c] === p ? 0 : bd[r * n + c] < 0 ? 1 : 1e9;
      for (let k = 0; k < n; k++) { const [r, c] = p === 0 ? [0, k] : [k, 0], co = cost(r, c); if (co < 1e9 && co < D[r * n + c]) { D[r * n + c] = co; co ? dq.push([r, c]) : dq.unshift([r, c]); } }
      while (dq.length) { const [r, c] = dq.shift(), d0 = D[r * n + c]; for (const [a, e] of NB(r, c)) { const co = cost(a, e); if (co >= 1e9) continue; const nd = d0 + co; if (nd < D[a * n + e]) { D[a * n + e] = nd; co ? dq.push([a, e]) : dq.unshift([a, e]); } } }
      let best = 1e9; for (let k = 0; k < n; k++) best = Math.min(best, p === 0 ? D[(n - 1) * n + k] : D[k * n + n - 1]); return best; };
    const reset = () => { n = hxMode === '2p' ? 9 : [7, 9, 9][A.d]; b = Array(n * n).fill(-1); turn = 0; over = false; busy = false; last = -1; win = null; w.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', x.dataset.m === hxMode)); draw(); };
    const evalMove = (bd, i, p) => { const x = bd.slice(); x[i] = p; return dist(x, 1 - p) - dist(x, p); };
    const cpu = () => { const p = 1, empt = b.map((v, i) => v < 0 ? i : -1).filter(i => i >= 0), cr = (n - 1) / 2;
      let sc = empt.map(i => { const r = Math.floor(i / n), c = i % n; return [i, evalMove(b, i, p) * 10 - Math.hypot(r - cr, c - cr) * .3 + Math.random() * [14, 3, .2][A.d]]; }).sort((a, z) => z[1] - a[1]);
      if (A.d === 2) { sc = sc.slice(0, 7).map(([i]) => { const x = b.slice(); x[i] = p; let worst = 1e9; for (let j = 0; j < x.length; j++) if (x[j] < 0) { worst = Math.min(worst, -evalMove(x, j, 0)); } return [i, worst]; }).sort((a, z) => z[1] - a[1]); }
      place(sc[0][0]); };
    const place = i => { b[i] = turn; last = i; A.sfx.tone(turn ? 360 : 540, .08, 'triangle', .07); if (dist(b, turn) === 0) return finish(turn); turn = 1 - turn; draw(); if (hxMode === 'cpu' && turn === 1) { busy = true; A.after(() => { busy = false; cpu(); }, 450); } };
    const finish = p => { over = true; win = p; draw(); const t = hxMode === 'cpu' ? (p === 0 ? 'Você venceu! 🎉' : 'O dragão venceu 🐉') : `${p ? 'Azul' : 'Vermelho'} venceu!`; msg.textContent = t; if (hxMode === 'cpu' && p === 0) { A.record((A.best() || 0) + 1); A.sfx.win(); } A.after(() => A.over({ title: t, big: p ? '🔷' : '🔴', sub: 'Hex' }), 1200); };
    const draw = () => {
      const s = 34, hw = s * Math.sqrt(3), X = (r, c) => (c + r / 2) * hw, Y = r => r * s * 1.5, Wd = X(n - 1, n - 1) + hw, Hd = Y(n - 1) + 2 * s;
      svg.setAttribute('viewBox', `${-hw * .9} ${-s * 1.9} ${Wd + hw * .8} ${Hd + s * 1.8}`);
      const hexP = (x, y, k = 1) => Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 3 * i + Math.PI / 6; return `${(x + Math.cos(a) * s * k).toFixed(1)},${(y + Math.sin(a) * s * k).toFixed(1)}`; }).join(' ');
      let o = `<defs><radialGradient id="hr" cx=".35" cy=".3"><stop offset="0" stop-color="#ff9a8a"/><stop offset="1" stop-color="#b0222a"/></radialGradient><radialGradient id="hb" cx=".35" cy=".3"><stop offset="0" stop-color="#9ad0ff"/><stop offset="1" stop-color="#1f5ab0"/></radialGradient></defs>`;
      // bordas coloridas
      const e1 = [X(0, 0) - hw / 2, Y(0) - s * 1.3], e2 = [X(0, n - 1) + hw / 2, Y(0) - s * 1.3], e3 = [X(n - 1, n - 1) + hw / 2, Y(n - 1) + s * 1.3], e4 = [X(n - 1, 0) - hw / 2, Y(n - 1) + s * 1.3], C = [(e1[0] + e3[0]) / 2, (e1[1] + e3[1]) / 2];
      o += `<polygon points="${e1} ${e2} ${C}" fill="#d8443a"/><polygon points="${e4} ${e3} ${C}" fill="#d8443a"/><polygon points="${e1} ${e4} ${C}" fill="#2f7ad8"/><polygon points="${e2} ${e3} ${C}" fill="#2f7ad8"/>`;
      const hum = !over && !(hxMode === 'cpu' && turn === 1);
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const i = r * n + c, x = X(r, c), y = Y(r), v = b[i];
        o += `<polygon points="${hexP(x, y, .97)}" fill="${(r + c) % 2 ? '#f1e6cf' : '#e9dcc0'}" stroke="#8a6a3a" stroke-width="1.5"/>`;
        if (v >= 0) o += `<circle cx="${x}" cy="${y + 2}" r="${s * .72}" fill="rgba(0,0,0,.25)"/><circle cx="${x}" cy="${y}" r="${s * .72}" fill="url(#${v ? 'hb' : 'hr'})"/>`;
        if (i === last) o += `<circle cx="${x}" cy="${y}" r="${s * .22}" fill="rgba(255,255,255,.75)"/>`;
        o += `<polygon data-i="${i}" points="${hexP(x, y)}" fill="transparent" ${hum && v < 0 ? 'style="cursor:pointer"' : ''}/>`; }
      svg.innerHTML = o;
      const nm = hxMode === 'cpu' ? ['Você 🔴 (cima↔baixo)', 'Dragão 🔷 (esq↔dir)'] : ['Vermelho 🔴 (cima↔baixo)', 'Azul 🔷 (esq↔dir)'];
      tl.innerHTML = nm.map((t, p) => `<span style="${turn === p && !over ? 'color:#fff' : ''}">${t}</span>`).join('');
      if (!over) msg.textContent = hxMode === 'cpu' ? (turn ? 'O dragão está pensando…' : 'Sua vez: ligue o vermelho de cima ao de baixo') : `Vez do ${turn ? 'Azul' : 'Vermelho'}`;
    };
    A.on(w, 'click', e => { const m = e.target.closest('[data-m]'); if (m) { hxMode = m.dataset.m; reset(); return; } const c = e.target.closest('[data-i]'); if (!c || over || busy || (hxMode === 'cpu' && turn === 1)) return; const i = +c.dataset.i; if (b[i] >= 0) return A.buzz(20); place(i); });
    reset();
  } });

/* ============================ PALITOS ============================ */
let plMode = 'cpu';
R({ id: 'palitos', two: true, name: 'Palitos', emoji: '🥢', color: '#b5762a', cat: 'Tabuleiro', desc: 'Quem tirar o último palito perde', fmt: winFmt,
  start(root, A) {
    const w = A.el('div', 'g-wrap'); root.appendChild(w);
    w.innerHTML = `<div class="g-row"><button class="chip" data-m="cpu">Contra o dragão</button><button class="chip" data-m="2p">2 jogadores</button></div><div class="msg"></div>
      <div class="pl-b" style="display:flex;flex-direction:column;gap:14px;padding:22px 18px;border-radius:24px;background:linear-gradient(160deg,#5a3a1e,#3a2410);box-shadow:inset 0 2px 0 rgba(255,255,255,.12),0 20px 40px -10px rgba(0,0,0,.7);width:min(94vw,420px)"></div>
      <button class="nv-btn pl-go" disabled>Tirar</button><div class="tally"></div>`;
    const bd = w.querySelector('.pl-b'), msg = w.querySelector('.msg'), go = w.querySelector('.pl-go'), tl = w.querySelector('.tally');
    let h, turn, sel, over, busy;
    const P = s => { const ones = s.filter(x => x > 1).length === 0; if (ones) return s.filter(x => x === 1).length % 2 === 1; return s.reduce((a, x) => a ^ x, 0) === 0; }; // posição perdedora para quem joga (misère)
    const reset = () => { h = [1, 3, 5, 7]; turn = 0; sel = null; over = false; busy = false; w.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', x.dataset.m === plMode)); draw(); };
    const draw = () => {
      bd.innerHTML = h.map((n, r) => `<div style="display:flex;justify-content:center;gap:12px;min-height:72px;align-items:center">${Array.from({ length: n }, (_, i) => { const on = sel && sel.r === r && i >= n - sel.k; return `<div data-r="${r}" data-i="${i}" style="width:14px;height:68px;border-radius:7px;cursor:pointer;position:relative;transition:transform .15s,opacity .15s;transform:${on ? 'translateY(-8px) rotate(-6deg)' : 'none'};opacity:${on ? .55 : 1};background:linear-gradient(90deg,#f6dcaa,#e2b878 60%,#c99a58);box-shadow:0 4px 6px rgba(0,0,0,.45)"><div style="position:absolute;top:-6px;left:-3px;width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ff8a7a,#c0251a 70%,#7a1010)"></div></div>`; }).join('') || '<span style="color:rgba(255,255,255,.25);font:700 13px Inter">vazio</span>'}</div>`).join('');
      go.disabled = !sel || busy || over; go.textContent = sel ? `Tirar ${sel.k} palito${sel.k > 1 ? 's' : ''}` : 'Toque nos palitos';
      const left = h.reduce((a, x) => a + x, 0); tl.innerHTML = `<span>restam <b>${left}</b></span>`;
      if (!over) msg.textContent = plMode === 'cpu' ? (turn ? 'O dragão está pensando…' : 'Sua vez: tire palitos de uma fileira') : `Vez do Jogador ${turn + 1}`;
    };
    const apply = (r, k) => { h[r] -= k; sel = null; A.sfx.tone(300 + k * 60, .08, 'triangle', .07); if (h.every(x => !x)) return finish(1 - turn); turn = 1 - turn; draw(); if (plMode === 'cpu' && turn === 1) { busy = true; draw(); A.after(cpu, 800); } };
    const cpu = () => { busy = false; let mv = null; if (Math.random() < [.3, .7, 1][A.d]) { for (let r = 0; r < 4 && !mv; r++) for (let k = 1; k <= h[r] && !mv; k++) { const s = h.slice(); s[r] -= k; if (s.some(x => x) && P(s)) mv = [r, k]; } }
      if (!mv) { const rs = h.map((x, i) => x ? i : -1).filter(i => i >= 0); const r = rs[Math.floor(Math.random() * rs.length)]; const k = h.filter(x => x).length === 1 ? Math.max(1, h[r] - 1) : 1 + Math.floor(Math.random() * Math.min(2, h[r])); mv = [r, Math.min(h[r], k)]; }
      apply(mv[0], mv[1]); };
    const finish = loser => { over = true; draw(); const t = plMode === 'cpu' ? (loser === 1 ? 'Você venceu! 🎉' : 'O dragão venceu 🐉') : `Jogador ${2 - loser} venceu!`; msg.textContent = t; if (plMode === 'cpu' && loser === 1) { A.record((A.best() || 0) + 1); A.sfx.win(); } else A.sfx.bad(); A.after(() => A.over({ title: t, big: '🥢', sub: 'Quem tirou o último palito perdeu' }), 1100); };
    A.on(w, 'click', e => { const m = e.target.closest('[data-m]'); if (m) { plMode = m.dataset.m; reset(); return; }
      if (e.target.closest('.pl-go')) { if (sel && !busy && !over) apply(sel.r, sel.k); return; }
      const s = e.target.closest('[data-r]'); if (!s || over || busy || (plMode === 'cpu' && turn === 1)) return; const r = +s.dataset.r, i = +s.dataset.i, k = h[r] - i; sel = sel && sel.r === r && sel.k === k ? null : { r, k }; A.sfx.tap(); draw(); });
    reset();
  } });

/* ============================ BINÁRIO ============================ */
R({ id: 'binario', name: 'Sol e Lua', emoji: '☀️', color: '#d9a21a', cat: 'Quebra-cabeça', desc: 'Nunca três iguais seguidos', fmt: v => 'nível ' + v,
  start(root, A) {
    const w = A.el('div', 'g-wrap'); root.appendChild(w);
    w.innerHTML = `<div class="msg"></div><div class="bn-g" style="display:grid;gap:4px;padding:10px;border-radius:18px;background:rgba(255,255,255,.06);box-shadow:0 20px 40px -10px rgba(0,0,0,.6)"></div><div style="color:var(--dim);font:600 13px Inter;text-align:center;max-width:340px">Cada linha e coluna tem o mesmo número de ☀️ e 🌙, e nunca três iguais seguidos.</div><button class="nv-btn alt bn-r">↺ Limpar</button>`;
    const g = w.querySelector('.bn-g'), msg = w.querySelector('.msg');
    let lvl = 1, n, sol, fixed, cur, done;
    const ok = (a, n2, i) => { const r = Math.floor(i / n2), c = i % n2, v = a[i];
      if (c >= 2 && a[i - 1] === v && a[i - 2] === v) return false; if (r >= 2 && a[i - n2] === v && a[i - 2 * n2] === v) return false;
      let rc = 0, cc = 0; for (let k = 0; k <= c; k++) if (a[r * n2 + k] === v) rc++; for (let k = 0; k <= r; k++) if (a[k * n2 + c] === v) cc++; return rc <= n2 / 2 && cc <= n2 / 2; };
    const genSol = n2 => { const a = Array(n2 * n2).fill(-1); let steps = 0; const bt = i => { if (i === n2 * n2) return true; if (++steps > 200000) return false; for (const v of Math.random() < .5 ? [0, 1] : [1, 0]) { a[i] = v; if (ok(a, n2, i) && bt(i + 1)) return true; } a[i] = -1; return false; }; return bt(0) ? a : null; };
    const gen = () => { n = lvl <= 2 ? 6 : lvl <= 5 ? 8 : 10; do sol = genSol(n); while (!sol); const keep = n === 6 ? .5 : n === 8 ? .42 : .38; fixed = sol.map(() => Math.random() < keep); cur = sol.map((v, i) => fixed[i] ? v : -1); done = false; draw(); };
    const errs = () => { const bad = new Set(); for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const i = r * n + c, v = cur[i]; if (v < 0) continue;
        if (c >= 2 && cur[i - 1] === v && cur[i - 2] === v) [i, i - 1, i - 2].forEach(x => bad.add(x)); if (r >= 2 && cur[i - n] === v && cur[i - 2 * n] === v) [i, i - n, i - 2 * n].forEach(x => bad.add(x)); }
      for (let k = 0; k < n; k++) for (const v of [0, 1]) { const row = [...Array(n)].map((_, c) => k * n + c), col = [...Array(n)].map((_, r) => r * n + k); for (const L of [row, col]) if (L.filter(i => cur[i] === v).length > n / 2) L.filter(i => cur[i] === v).forEach(i => bad.add(i)); } return bad; };
    const draw = () => { const S = Math.min(52, Math.floor((Math.min(innerWidth, 480) - 50) / n)), bad = errs(); g.style.gridTemplateColumns = `repeat(${n},${S}px)`;
      g.innerHTML = cur.map((v, i) => `<button data-i="${i}" style="width:${S}px;height:${S}px;border-radius:${S * .22}px;border:0;display:grid;place-items:center;font-size:${S * .55}px;background:${bad.has(i) ? 'rgba(255,93,115,.45)' : v === 0 ? 'linear-gradient(160deg,#ffe28a,#f0a91a)' : v === 1 ? 'linear-gradient(160deg,#5a6ad8,#2a2f7a)' : 'rgba(255,255,255,.08)'};box-shadow:${fixed[i] ? 'inset 0 0 0 3px rgba(255,255,255,.35)' : '0 3px 0 rgba(0,0,0,.25)'}">${v === 0 ? '☀️' : v === 1 ? '🌙' : ''}</button>`).join('');
      msg.textContent = done ? 'Resolvido! ✨' : `Nível ${lvl} · ${n}×${n}`; A.score(`Nível ${lvl}`); };
    A.on(w, 'click', e => { if (e.target.closest('.bn-r')) { cur = sol.map((v, i) => fixed[i] ? v : -1); A.sfx.tap(); draw(); return; }
      const b = e.target.closest('[data-i]'); if (!b || done) return; const i = +b.dataset.i; if (fixed[i]) return A.buzz(15); cur[i] = cur[i] === -1 ? 0 : cur[i] === 0 ? 1 : -1; A.sfx.tone(cur[i] === 0 ? 700 : cur[i] === 1 ? 440 : 300, .05, 'sine', .05);
      if (cur.every(v => v >= 0) && !errs().size) { done = true; draw(); A.sfx.win(); A.record(lvl); if (A.solved && A.solved()) return; A.after(() => { lvl++; gen(); }, 1200); return; } draw(); });
    gen();
  } });

/* ============================ CANOS ============================ */
R({ id: 'canos', name: 'Canos', emoji: '🚰', color: '#2a8ac8', cat: 'Quebra-cabeça', desc: 'Gire os canos e leve água a todos', fmt: v => 'nível ' + v,
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root);
    let lvl = 1, n, m, rot, ang, tg, src, wet, done, t = 0, ps = [], moves = 0;
    const R1 = x => ((x << 1) | (x >> 3)) & 15;
    const gen = () => { n = Math.min(8, 4 + Math.floor((lvl - 1) / 2)); m = Array(n * n).fill(0); src = Math.floor(n / 2) * n + Math.floor(n / 2);
      const seen = new Set([src]), st = [src]; while (st.length) { const c = st[st.length - 1], r = Math.floor(c / n), k = c % n; const nb = [[r - 1, k, 1, 4], [r, k + 1, 2, 8], [r + 1, k, 4, 1], [r, k - 1, 8, 2]].filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n && !seen.has(a * n + b));
        if (!nb.length) { st.pop(); continue; } const [a, b, d1, d2] = nb[Math.floor(Math.random() * nb.length)]; m[c] |= d1; m[a * n + b] |= d2; seen.add(a * n + b); if (Math.random() < .7) st.push(a * n + b); else st.splice(Math.floor(Math.random() * st.length), 0, a * n + b); }
      rot = m.map(() => Math.floor(Math.random() * 4)); if (rot.every(r => r === 0)) rot[0] = 1; tg = rot.map(r => r * Math.PI / 2); ang = tg.slice(); done = false; moves = 0; flow(); };
    const mask = i => { let x = m[i]; for (let k = 0; k < rot[i]; k++) x = R1(x); return x; };
    const flow = () => { wet = new Set([src]); const q = [src]; while (q.length) { const c = q.shift(), r = Math.floor(c / n), k = c % n, mc = mask(c);
        for (const [a, b, d1, d2] of [[r - 1, k, 1, 4], [r, k + 1, 2, 8], [r + 1, k, 4, 1], [r, k - 1, 8, 2]]) { if (a < 0 || b < 0 || a >= n || b >= n) continue; const j = a * n + b; if (!wet.has(j) && (mc & d1) && (mask(j) & d2)) { wet.add(j); q.push(j); } } } };
    gen();
    A.on(cv, 'pointerdown', e => { if (done) return; const [x, y] = pt(cv, e), S = Math.min((W - 24) / n, (H - 170) / n), ox = (W - S * n) / 2, oy = 76 + (H - 170 - S * n) / 2; const c = Math.floor((x - ox) / S), r = Math.floor((y - oy) / S); if (c < 0 || r < 0 || c >= n || r >= n) return;
      const i = r * n + c; rot[i] = (rot[i] + 1) % 4; tg[i] += Math.PI / 2; moves++; A.sfx.tone(420, .04, 'square', .03); flow();
      if (wet.size === n * n) { done = true; A.sfx.win(); for (let k = 0; k < 40; k++) burst(ps, ox + Math.random() * S * n, oy + Math.random() * S * n, '#8fe8ff', 1, 120); A.record(lvl); if (A.solved && A.solved()) return; A.after(() => { lvl++; gen(); }, 1400); } });
    A.loop(dt => {
      t += dt; const S = Math.min((W - 24) / n, (H - 170) / n), ox = (W - S * n) / 2, oy = 76 + (H - 170 - S * n) / 2;
      const bg = cx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#2a3a4a'); bg.addColorStop(1, '#141c26'); cx.fillStyle = bg; cx.fillRect(0, 0, W, H);
      cx.fillStyle = 'rgba(255,255,255,.03)'; for (let y = 0; y < H; y += 24) for (let x = (y / 24 % 2) * 24; x < W; x += 48) cx.fillRect(x, y, 24, 24);
      cx.fillStyle = 'rgba(0,0,0,.35)'; rr(cx, ox - 8, oy - 6, S * n + 16, S * n + 18, 14); cx.fill(); cx.fillStyle = '#5a6a5a'; rr(cx, ox - 8, oy - 8, S * n + 16, S * n + 16, 14); cx.fill();
      for (let i = 0; i < n * n; i++) { const r = Math.floor(i / n), c = i % n, X = ox + c * S + S / 2, Y = oy + r * S + S / 2;
        ang[i] += (tg[i] - ang[i]) * Math.min(1, dt * 16);
        cx.fillStyle = (r + c) % 2 ? '#7f9a6a' : '#86a272'; cx.fillRect(X - S / 2 + 1, Y - S / 2 + 1, S - 2, S - 2);
        cx.save(); cx.translate(X, Y); cx.rotate(ang[i]); const wt = wet.has(i), mm = m[i];
        for (const [bit, a] of [[1, -Math.PI / 2], [2, 0], [4, Math.PI / 2], [8, Math.PI]]) if (mm & bit) { cx.save(); cx.rotate(a); cx.fillStyle = '#4a4a52'; cx.fillRect(0, -S * .19, S / 2 + 1, S * .38); cx.fillStyle = wt ? '#4cc9f0' : '#9aa0aa'; cx.fillRect(0, -S * .12, S / 2 + 1, S * .24); if (wt) { cx.fillStyle = 'rgba(255,255,255,.5)'; const off = (t * 40) % (S * .25); for (let z = off; z < S / 2; z += S * .25) cx.fillRect(z, -S * .05, S * .06, S * .05); } cx.restore(); }
        cx.fillStyle = '#4a4a52'; cx.beginPath(); cx.arc(0, 0, S * .2, 0, TAU); cx.fill(); cx.fillStyle = wt ? '#4cc9f0' : '#9aa0aa'; cx.beginPath(); cx.arc(0, 0, S * .13, 0, TAU); cx.fill(); cx.restore();
        const deg = [1, 2, 4, 8].filter(b => mm & b).length;
        if (i === src) { cx.fillStyle = '#2a6ab0'; rr(cx, X - S * .3, Y - S * .3, S * .6, S * .6, S * .12); cx.fill(); cx.fillStyle = '#8fe8ff'; cx.font = `${S * .38}px system-ui`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('💧', X, Y + 1); }
        else if (deg === 1) { cx.fillStyle = wet.has(i) ? '#3ddc97' : '#c8a070'; cx.beginPath(); cx.arc(X, Y, S * .22, 0, TAU); cx.fill(); cx.font = `${S * .3}px system-ui`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(wet.has(i) ? '🌻' : '🌱', X, Y + 1); } }
      ps = parts(cx, ps, dt, 200);
      hud(cx, W, `🚰 Nível ${lvl}`, `${wet.size}/${n * n}`, `giros ${moves}`);
      if (done) tip(cx, W, oy + S * n / 2, 'Água para todos! 💧'); else if (lvl === 1 && moves === 0) tip(cx, W, H - 50, 'Toque num cano para girar');
      A.score(`Nível ${lvl}`);
    });
  } });

/* ============================ CORTE AS FRUTAS ============================ */
R({ id: 'corte', name: 'Corte as Frutas', emoji: '🍉', color: '#2fa34a', cat: 'Reflexo', desc: 'Deslize para cortar, fuja das bombas', fmt: v => v + ' frutas',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root); const D = A.d;
    const FR = [['🍉', '#ff5d73'], ['🍊', '#ff9f43'], ['🍎', '#e84a5f'], ['🍋', '#ffe066'], ['🍍', '#ffd23f'], ['🥝', '#7fd34a'], ['🍑', '#ffb38a'], ['🍇', '#b07cff']];
    let items = [], halves = [], splats = [], trail = [], score = 0, lives = 3, wave = 1.2, over = false, started = false, t = 0, ps = [], fl = [], down = false, last = null;
    const throwOne = bomb => { const x = W * (.15 + Math.random() * .7), tx = W * (.2 + Math.random() * .6), apex = H * (.12 + Math.random() * .3), vy0 = Math.sqrt(2 * 700 * (H + 30 - apex)), Tm = 2 * vy0 / 700; items.push({ x, y: H + 30, vx: (tx - x) / Tm, vy: -vy0, bomb, f: FR[Math.floor(Math.random() * FR.length)], rot: 0, vr: (Math.random() - .5) * 6, r: 30 }); };
    const doWave = () => { const lv = Math.min(1, score / 80), n = 1 + Math.floor(Math.random() * (2 + lv * 3)); for (let i = 0; i < n; i++) A.after(() => { if (!over) throwOne(Math.random() < [.08, .13, .18][D] + lv * .06); }, i * 220); A.sfx.tone(200, .1, 'sine', .04, 100); };
    const seg = (ax, ay, bx, by, px, py) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, k = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)); return Math.hypot(ax + dx * k - px, ay + dy * k - py); };
    A.on(cv, 'pointerdown', e => { started = true; down = true; last = pt(cv, e); trail = [[...last, t]]; });
    A.on(window, 'pointerup', () => { down = false; last = null; });
    A.on(cv, 'pointermove', e => { if (!down || over) return; const p = pt(cv, e); trail.push([...p, t]); let cut = 0;
      for (const it of items) if (!it.cut && seg(last[0], last[1], p[0], p[1], it.x, it.y) < it.r) { it.cut = true;
        if (it.bomb) { over = true; A.sfx.tone(80, .6, 'sawtooth', .15, -40); A.buzz([100, 50, 150]); burst(ps, it.x, it.y, '#ffb347', 50, 400); fl.push({ x: it.x, y: it.y - 30, s: 'BUM!', t: 1.2, c: '#ff5d73' }); A.after(() => A.over({ title: 'Cortou uma bomba! 💣', big: score, sub: 'frutas cortadas', value: score }), 1100); break; }
        cut++; score++; const a = Math.atan2(p[1] - last[1], p[0] - last[0]); for (const s of [-1, 1]) halves.push({ x: it.x, y: it.y, vx: it.vx * .5 + Math.cos(a + Math.PI / 2) * s * 120, vy: it.vy * .3 + Math.sin(a + Math.PI / 2) * s * 120, rot: a, vr: s * 4, f: it.f, s, a, t: 1.6 });
        splats.push({ x: it.x, y: it.y, c: it.f[1], t: 2.5, r: 20 + Math.random() * 14 }); burst(ps, it.x, it.y, it.f[1], 12, 200); A.sfx.tone(600 + Math.random() * 300, .06, 'triangle', .06, -300); }
      if (cut >= 3) { score += cut; fl.push({ x: p[0], y: p[1] - 30, s: `Combo x${cut}! +${cut}`, t: 1.1 }); A.sfx.win(); }
      last = p; });
    A.loop(dt => {
      t += dt;
      if (!over && started) { wave -= dt; if (wave <= 0 && !items.some(i => !i.cut)) { doWave(); wave = Math.max(.6, [1.4, 1.1, .9][D] - score * .005); }
        for (const it of items) { it.vy += 700 * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.rot += it.vr * dt; if (!it.cut && !it.bomb && it.vy > 0 && it.y > H + 40) { it.cut = true; lives--; A.sfx.bad(); fl.push({ x: Math.max(40, Math.min(W - 40, it.x)), y: H - 60, s: '✖', t: 1, c: '#ff5d73' }); if (lives <= 0) { over = true; A.after(() => A.over({ title: 'Deixou cair 3 frutas! 🍉', big: score, sub: 'frutas cortadas', value: score }), 700); } } }
        items = items.filter(i => !i.cut && i.y < H + 80); }
      const bg = cx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#6a4428'); bg.addColorStop(1, '#3a2414'); cx.fillStyle = bg; cx.fillRect(0, 0, W, H);
      for (let x = 0; x < W; x += 64) { cx.fillStyle = 'rgba(0,0,0,.18)'; cx.fillRect(x, 0, 3, H); cx.strokeStyle = 'rgba(255,220,170,.05)'; cx.lineWidth = 1; for (let y = (x * 7) % 40; y < H; y += 40) { cx.beginPath(); cx.moveTo(x + 8, y); cx.quadraticCurveTo(x + 32, y + 10, x + 58, y); cx.stroke(); } }
      splats.forEach(s => { s.t -= dt; cx.globalAlpha = Math.max(0, Math.min(.5, s.t / 3)); cx.fillStyle = s.c; cx.beginPath(); cx.arc(s.x, s.y, s.r, 0, TAU); cx.fill(); for (let k = 0; k < 5; k++) { cx.beginPath(); cx.arc(s.x + Math.cos(k * 1.3) * s.r * 1.2, s.y + Math.sin(k * 1.3) * s.r * 1.2, s.r * .25, 0, TAU); cx.fill(); } }); cx.globalAlpha = 1; splats = splats.filter(s => s.t > 0);
      cx.textAlign = 'center'; cx.textBaseline = 'middle';
      for (const it of items) { cx.save(); cx.translate(it.x, it.y); cx.rotate(it.rot); if (it.bomb) { cx.fillStyle = '#1a1a22'; cx.beginPath(); cx.arc(0, 0, 24, 0, TAU); cx.fill(); cx.fillStyle = 'rgba(255,255,255,.25)'; cx.beginPath(); cx.arc(-8, -8, 7, 0, TAU); cx.fill(); cx.strokeStyle = '#a08060'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(0, -24); cx.quadraticCurveTo(8, -34, 4, -40); cx.stroke(); cx.fillStyle = Math.random() < .5 ? '#ffd23f' : '#ff5d73'; cx.beginPath(); cx.arc(4, -42, 4 + Math.random() * 2, 0, TAU); cx.fill(); cx.fillStyle = '#ff3a3a'; cx.font = '900 16px Inter'; cx.fillText('✖', 0, 2); }
        else { cx.font = '56px system-ui'; cx.fillText(it.f[0], 0, 2); } cx.restore(); }
      for (const h of halves) { h.t -= dt; h.vy += 700 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.rot += h.vr * dt; cx.save(); cx.translate(h.x, h.y); cx.rotate(h.rot); cx.beginPath(); cx.rect(-40, h.s > 0 ? 0 : -40, 80, 40); cx.clip(); cx.rotate(-h.a); cx.font = '56px system-ui'; cx.globalAlpha = Math.min(1, h.t); cx.fillText(h.f[0], 0, 2); cx.restore(); } cx.globalAlpha = 1; halves = halves.filter(h => h.t > 0 && h.y < H + 80);
      trail = trail.filter(p => t - p[2] < .15); if (trail.length > 1) { cx.lineCap = 'round'; cx.lineJoin = 'round'; for (let i = 1; i < trail.length; i++) { const k = i / trail.length; cx.strokeStyle = `rgba(255,255,255,${k * .9})`; cx.lineWidth = 2 + k * 8; cx.beginPath(); cx.moveTo(trail[i - 1][0], trail[i - 1][1]); cx.lineTo(trail[i][0], trail[i][1]); cx.stroke(); } }
      ps = parts(cx, ps, dt, 500); fl = floats(cx, fl, dt);
      hud(cx, W, `🍉 ${score}`, '', [0, 1, 2].map(i => i < 3 - lives ? '❌' : '⚪').join(''));
      if (!started) tip(cx, W, H * .5, 'Deslize o dedo para cortar as frutas');
      A.score(`${score} frutas`);
    });
  } });

/* ============================ TOUPEIRAS ============================ */
R({ id: 'toupeira', name: 'Pega Toupeira', emoji: '🐹', color: '#8a5a2a', cat: 'Reflexo', desc: 'Toque nas toupeiras rapidinho', fmt: v => v + ' pts',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root); const D = A.d;
    const holes = []; const GW = Math.min(W - 40, 380), cw = GW / 3, gy = Math.max(110, (H - cw * 3 * .95) / 2 + 20);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) holes.push({ x: (W - GW) / 2 + cw * (c + .5), y: gy + r * cw * .95 + cw * .5, m: null });
    let time = 45, score = 0, combo = 0, spawnT = .6, over = false, started = false, t = 0, ps = [], fl = [], hammer = null;
    const spawn = () => { const free = holes.filter(h => !h.m); if (!free.length) return; const h = free[Math.floor(Math.random() * free.length)], r = Math.random();
      const k = r < .1 ? 'ouro' : r < .1 + [.08, .14, .2][D] ? 'bomba' : r < .38 ? 'capacete' : 'normal'; h.m = { k, up: 0, st: 'sobe', stay: ([1.3, 1, .75][D] - Math.min(.35, score * .004)) * (k === 'ouro' ? .6 : 1), hp: k === 'capacete' ? 2 : 1, hit: 0 }; };
    A.on(cv, 'pointerdown', e => { if (over) return; started = true; const [x, y] = pt(cv, e); hammer = { x, y, t: .15 };
      let hitAny = false; for (const h of holes) { const m = h.m; if (!m || m.st === 'desce' && m.up < .3 || m.hit) continue; if (Math.abs(x - h.x) < cw * .42 && y > h.y - cw * .75 && y < h.y + cw * .25) { hitAny = true;
          if (m.k === 'bomba') { m.hit = 1; m.st = 'desce'; combo = 0; time = Math.max(0, time - 5); A.sfx.bad(); A.buzz(80); burst(ps, h.x, h.y - 30, '#ffb347', 24, 240); fl.push({ x: h.x, y: h.y - 70, s: '-5s', t: 1, c: '#ff5d73' }); }
          else { m.hp--; A.sfx.tone(m.k === 'capacete' && m.hp > 0 ? 900 : 300, .07, 'square', .06); if (m.hp <= 0) { m.hit = 1; m.st = 'desce'; combo++; const v = (m.k === 'ouro' ? 5 : m.k === 'capacete' ? 2 : 1) + (combo >= 5 ? 1 : 0); score += v; fl.push({ x: h.x, y: h.y - 70, s: `+${v}${combo >= 5 ? ' 🔥' : ''}`, t: .9, c: m.k === 'ouro' ? '#ffd23f' : '#fff' }); burst(ps, h.x, h.y - 30, m.k === 'ouro' ? '#ffd23f' : '#fff6c0', 12, 180); } } break; } }
      if (!hitAny) { combo = 0; A.sfx.tone(140, .04, 'triangle', .03); } });
    const mole = (k, s) => { // toupeira desenhada
      if (k === 'bomba') { cx.fillStyle = '#1a1a22'; cx.beginPath(); cx.arc(0, -s * .3, s * .32, 0, TAU); cx.fill(); cx.fillStyle = 'rgba(255,255,255,.3)'; cx.beginPath(); cx.arc(-s * .1, -s * .42, s * .08, 0, TAU); cx.fill(); cx.strokeStyle = '#a08060'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(0, -s * .62); cx.quadraticCurveTo(s * .1, -s * .75, s * .05, -s * .82); cx.stroke(); cx.fillStyle = '#ffd23f'; cx.beginPath(); cx.arc(s * .05, -s * .84, 4 + Math.random() * 2, 0, TAU); cx.fill(); return; }
      const body = k === 'ouro' ? ['#ffe28a', '#d9a21a'] : ['#a8764a', '#6b4226']; const g = cx.createLinearGradient(-s * .35, -s * .7, s * .35, 0); g.addColorStop(0, body[0]); g.addColorStop(1, body[1]); cx.fillStyle = g; cx.beginPath(); cx.ellipse(0, -s * .2, s * .34, s * .5, 0, Math.PI, 0); cx.lineTo(s * .34, s * .2); cx.lineTo(-s * .34, s * .2); cx.fill();
      cx.fillStyle = '#f2d2b0'; cx.beginPath(); cx.ellipse(0, -s * .2, s * .2, s * .16, 0, 0, TAU); cx.fill(); cx.fillStyle = '#ff7a9a'; cx.beginPath(); cx.ellipse(0, -s * .3, s * .07, s * .05, 0, 0, TAU); cx.fill();
      cx.fillStyle = '#111'; for (const q of [-1, 1]) { cx.beginPath(); cx.arc(q * s * .13, -s * .46, s * .05, 0, TAU); cx.fill(); } cx.fillStyle = '#fff'; cx.fillRect(-s * .05, -s * .2, s * .04, s * .07); cx.fillRect(s * .01, -s * .2, s * .04, s * .07);
      if (k === 'capacete') { cx.fillStyle = '#ffd23f'; cx.beginPath(); cx.ellipse(0, -s * .58, s * .36, s * .2, 0, Math.PI, 0); cx.fill(); cx.fillRect(-s * .42, -s * .6, s * .84, s * .06); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(0, -s * .68, s * .06, 0, TAU); cx.fill(); }
      if (k === 'ouro') { cx.fillStyle = '#fff'; cx.font = `${s * .2}px system-ui`; cx.textAlign = 'center'; cx.fillText('✨', s * .3, -s * .7); } };
    A.loop(dt => {
      t += dt;
      if (!over && started) { time -= dt; if (time <= 0) { time = 0; over = true; A.sfx.win(); A.after(() => A.over({ title: 'Tempo esgotado! 🐹', big: score, sub: 'pontos', value: score }), 500); }
        spawnT -= dt; if (spawnT <= 0) { spawn(); if (Math.random() < .25 + score * .004) spawn(); spawnT = Math.max(.32, [.9, .7, .55][D] - score * .006); }
        for (const h of holes) { const m = h.m; if (!m) continue; if (m.st === 'sobe') { m.up = Math.min(1, m.up + dt * 7); if (m.up >= 1) m.st = 'fica'; } else if (m.st === 'fica') { m.stay -= dt; if (m.stay <= 0) { m.st = 'desce'; if (m.k !== 'bomba') combo = 0; } } else { m.up -= dt * 6; if (m.up <= 0) h.m = null; } } }
      const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8fd3ff'); g.addColorStop(.18, '#c8ecff'); g.addColorStop(.19, '#7fc35a'); g.addColorStop(1, '#3f8a2e'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      cx.fillStyle = 'rgba(30,80,20,.25)'; for (let i = 0; i < 90; i++) { const x = (i * 47) % W, y = H * .2 + (i * 89) % (H * .8); cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + 3, y - 9); cx.lineTo(x + 6, y); cx.fill(); }
      for (const h of holes) { const s = cw * .9; cx.fillStyle = '#5a3a1a'; cx.beginPath(); cx.ellipse(h.x, h.y, s * .42, s * .15, 0, 0, TAU); cx.fill(); cx.fillStyle = '#2a1808'; cx.beginPath(); cx.ellipse(h.x, h.y + 2, s * .36, s * .11, 0, 0, TAU); cx.fill();
        if (h.m) { cx.save(); cx.beginPath(); cx.rect(h.x - s / 2, h.y - s * 1.2, s, s * 1.2 + 2); cx.clip(); cx.translate(h.x, h.y + s * .7 * (1 - h.m.up) + (h.m.hit ? Math.random() * 3 : 0)); mole(h.m.k, s); if (h.m.hit && h.m.k !== 'bomba') { cx.fillStyle = '#fff'; cx.font = `${s * .18}px system-ui`; cx.textAlign = 'center'; cx.fillText('💫', 0, -s * .75); } cx.restore(); }
        cx.fillStyle = '#6b4a2a'; cx.beginPath(); cx.ellipse(h.x, h.y + s * .06, s * .44, s * .1, 0, 0, Math.PI); cx.fill(); }
      if (hammer) { hammer.t -= dt; cx.save(); cx.translate(hammer.x + 20, hammer.y - 10); cx.rotate(hammer.t > .08 ? -.2 : -.9); cx.fillStyle = '#8a5a2a'; cx.fillRect(-4, 0, 8, 50); cx.fillStyle = '#c8303a'; rr(cx, -22, -14, 44, 24, 6); cx.fill(); cx.restore(); if (hammer.t <= 0) hammer = null; }
      ps = parts(cx, ps, dt, 400); fl = floats(cx, fl, dt);
      cx.fillStyle = 'rgba(0,0,0,.3)'; rr(cx, 20, 56, W - 40, 8, 4); cx.fill(); cx.fillStyle = time > 10 ? '#3ddc97' : '#ff5d73'; rr(cx, 20, 56, (W - 40) * time / 45, 8, 4); cx.fill();
      hud(cx, W, `🐹 ${score}`, combo >= 3 ? `combo ${combo}` : '', `⏱️ ${Math.ceil(time)}s`);
      if (!started) tip(cx, W, H * .5, 'Toque nas toupeiras · cuidado com as bombas');
      A.score(`${score} pts`);
    });
  } });

/* ============================ PINBALL ============================ */
R({ id: 'pinball', name: 'Pinball', emoji: '🎰', color: '#8a2ab0', cat: 'Ação', desc: 'Flippers, bumpers e muitos pontos', fmt: v => v + ' pts',
  start(root, A) {
    const { cv, cx, W, H } = A.canvas(root); const D = A.d;
    const L = 22, Rx = W - 22, T = 64, FY = H - 110, FL = Math.min(78, W * .19), GAP = 30;
    const walls = [[L, T + 60, L, FY - 70], [Rx, T + 60, Rx, FY - 70], [L, T + 60, L + 60, T], [L + 60, T, Rx - 60, T], [Rx - 60, T, Rx, T + 60],
      [L, FY - 70, W / 2 - GAP - FL, FY - 6], [Rx, FY - 70, W / 2 + GAP + FL, FY - 6]];
    const slings = [[L + 40, FY - 150, L + 40, FY - 90, L + 80, FY - 70], [Rx - 40, FY - 150, Rx - 40, FY - 90, Rx - 80, FY - 70]];
    const sl = []; slings.forEach(s => { sl.push([s[0], s[1], s[4], s[5]]); walls.push([s[0], s[1], s[2], s[3]], [s[2], s[3], s[4], s[5]]); });
    const bumpers = [[W / 2, T + 110, 26], [W / 2 - 70, T + 180, 24], [W / 2 + 70, T + 180, 24], [W / 2, T + 250, 20]];
    const lanes = [[W / 2 - 60, T + 40], [W / 2, T + 40], [W / 2 + 60, T + 40]];
    const fl = [{ px: W / 2 - GAP - FL, py: FY, s: 1, a: .5, w: 0, up: false }, { px: W / 2 + GAP + FL, py: FY, s: -1, a: .5, w: 0, up: false }];
    let ball = null, balls = [3, 3, 2][D], score = 0, mult = 1, lit = [0, 0, 0], over = false, t = 0, ps = [], fls = [], flash = [0, 0, 0, 0], launchT = 0;
    const launch = () => { ball = { x: W / 2 + (Math.random() - .5) * 60, y: T + 300, vx: (Math.random() - .5) * 200, vy: -500 }; A.sfx.tone(300, .3, 'sine', .08, 500); };
    const key = (i, v) => { fl[i].up = v; if (v) A.sfx.tone(180, .04, 'square', .05); };
    A.on(cv, 'pointerdown', e => { const [x] = pt(cv, e); if (!ball && !over) { launch(); return; } key(x < W / 2 ? 0 : 1, true); });
    A.on(window, 'pointerup', () => { key(0, false); key(1, false); });
    A.on(window, 'keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'z') key(0, true); if (e.key === 'ArrowRight' || e.key === 'm') key(1, true); if (e.code === 'Space' && !ball && !over) launch(); });
    A.on(window, 'keyup', e => { if (e.key === 'ArrowLeft' || e.key === 'z') key(0, false); if (e.key === 'ArrowRight' || e.key === 'm') key(1, false); });
    const tipEnd = f => { const a = f.s > 0 ? f.a : Math.PI - f.a; return [f.px + Math.cos(a) * FL, f.py + Math.sin(a) * FL]; };
    const collide = (x1, y1, x2, y2, rad, e, sv) => { const b = ball, dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy, k = Math.max(0, Math.min(1, ((b.x - x1) * dx + (b.y - y1) * dy) / L2)), cxp = x1 + dx * k, cyp = y1 + dy * k, ddx = b.x - cxp, ddy = b.y - cyp, d = Math.hypot(ddx, ddy);
      if (d >= rad || d === 0) return false; const nx = ddx / d, ny = ddy / d; b.x = cxp + nx * rad; b.y = cyp + ny * rad; const svx = sv ? sv(cxp, cyp)[0] : 0, svy = sv ? sv(cxp, cyp)[1] : 0; const rvn = (b.vx - svx) * nx + (b.vy - svy) * ny; if (rvn < 0) { b.vx -= (1 + e) * rvn * nx; b.vy -= (1 + e) * rvn * ny; } return true; };
    const add = (v, x, y) => { score += v * mult; if (v >= 50) fls.push({ x, y, s: '+' + v * mult, t: .7 }); };
    A.loop(dt => {
      t += dt;
      for (const f of fl) { const tgt = f.up ? -.45 : .5, na = f.a + Math.sign(tgt - f.a) * Math.min(Math.abs(tgt - f.a), 22 * dt); f.w = (na - f.a) / Math.max(dt, 1e-4); f.a = na; }
      if (ball && !over) { const N = 8, h = dt / N, BR = 10;
        for (let s = 0; s < N && ball; s++) { const b = ball; b.vy += 900 * h; b.x += b.vx * h; b.y += b.vy * h;
          for (const w of walls) collide(w[0], w[1], w[2], w[3], BR, .45);
          sl.forEach((s2, i) => { if (collide(s2[0], s2[1], s2[2], s2[3], BR, .45)) { const nx = s2[3] - s2[1], ny = -(s2[2] - s2[0]), l = Math.hypot(nx, ny), sg = i ? -1 : 1; b.vx += sg * nx / l * 380; b.vy += sg * ny / l * 380; add(10, b.x, b.y); A.sfx.tone(500, .04, 'square', .04); } });
          bumpers.forEach(([x, y, r], i) => { const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy); if (d < r + BR) { const nx = dx / d, ny = dy / d; b.x = x + nx * (r + BR); b.y = y + ny * (r + BR); const sp = Math.max(520, Math.hypot(b.vx, b.vy)); b.vx = nx * sp; b.vy = ny * sp; flash[i] = .2; add(100, x, y - r - 10); A.sfx.tone(700 + i * 120, .06, 'triangle', .07); burst(ps, x + nx * r, y + ny * r, '#ffd23f', 6, 140); } });
          fl.forEach(f => { const [ex, ey] = tipEnd(f); collide(f.px, f.py, ex, ey, BR + 5, .3, (x, y) => { const rx = x - f.px, ry = y - f.py, w = f.w * f.s; return [-w * ry, w * rx]; }); });
          const sp = Math.hypot(b.vx, b.vy); if (sp > 1500) { b.vx *= 1500 / sp; b.vy *= 1500 / sp; }
          lanes.forEach(([x, y], i) => { if (!lit[i] && Math.hypot(b.x - x, b.y - y) < 16) { lit[i] = 1; add(250, x, y + 30); A.sfx.good(); if (lit.every(Boolean)) { lit = [0, 0, 0]; mult = Math.min(5, mult + 1); add(1000, W / 2, T + 80); fls.push({ x: W / 2, y: H / 2, s: `Multiplicador x${mult}!`, t: 1.5 }); A.sfx.win(); } } });
          if (b.y > H + 20) { ball = null; balls--; A.sfx.bad(); A.buzz(80); mult = 1; if (balls <= 0) { over = true; A.after(() => A.over({ title: 'Fim de jogo! 🎰', big: score, sub: 'pontos', value: score }), 700); } } } }
      // mesa
      const bg = cx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1a0a3a'); bg.addColorStop(1, '#3a0a4a'); cx.fillStyle = bg; cx.fillRect(0, 0, W, H);
      cx.strokeStyle = 'rgba(255,255,255,.04)'; cx.lineWidth = 1; for (let y = T; y < H; y += 30) { cx.beginPath(); cx.moveTo(L, y); cx.lineTo(Rx, y); cx.stroke(); }
      const sg = cx.createRadialGradient(W / 2, T + 180, 10, W / 2, T + 180, 200); sg.addColorStop(0, 'rgba(255,100,200,.25)'); sg.addColorStop(1, 'rgba(255,100,200,0)'); cx.fillStyle = sg; cx.fillRect(0, 0, W, H);
      cx.font = '900 30px Inter'; cx.textAlign = 'center'; cx.fillStyle = 'rgba(255,210,63,.12)'; cx.fillText('DRAGÃO', W / 2, H * .55); cx.font = '800 14px Inter'; cx.fillText(`x${mult}`, W / 2, H * .55 + 26);
      cx.lineCap = 'round'; for (const w of walls) { cx.strokeStyle = '#c8b0ff'; cx.lineWidth = 6; cx.shadowColor = '#b07cff'; cx.shadowBlur = 12; cx.beginPath(); cx.moveTo(w[0], w[1]); cx.lineTo(w[2], w[3]); cx.stroke(); } cx.shadowBlur = 0;
      slings.forEach(s => { cx.fillStyle = 'rgba(255,93,115,.35)'; cx.beginPath(); cx.moveTo(s[0], s[1]); cx.lineTo(s[2], s[3]); cx.lineTo(s[4], s[5]); cx.fill(); });
      lanes.forEach(([x, y], i) => { cx.fillStyle = lit[i] ? '#ffd23f' : 'rgba(255,255,255,.15)'; if (lit[i]) { cx.shadowColor = '#ffd23f'; cx.shadowBlur = 14; } cx.beginPath(); cx.arc(x, y, 9, 0, TAU); cx.fill(); cx.shadowBlur = 0; });
      bumpers.forEach(([x, y, r], i) => { flash[i] = Math.max(0, flash[i] - dt); const g = cx.createRadialGradient(x - r * .3, y - r * .3, 2, x, y, r); g.addColorStop(0, flash[i] ? '#fff' : '#ffb0e0'); g.addColorStop(1, flash[i] ? '#ffd23f' : '#c8307a'); cx.fillStyle = g; cx.shadowColor = '#ff5db0'; cx.shadowBlur = flash[i] ? 30 : 12; cx.beginPath(); cx.arc(x, y, r + (flash[i] ? 3 : 0), 0, TAU); cx.fill(); cx.shadowBlur = 0; cx.strokeStyle = '#fff'; cx.lineWidth = 3; cx.beginPath(); cx.arc(x, y, r * .55, 0, TAU); cx.stroke(); });
      fl.forEach(f => { const [ex, ey] = tipEnd(f); cx.strokeStyle = '#ff5d73'; cx.lineWidth = 16; cx.beginPath(); cx.moveTo(f.px, f.py); cx.lineTo(ex, ey); cx.stroke(); cx.strokeStyle = '#ffc0c8'; cx.lineWidth = 5; cx.beginPath(); cx.moveTo(f.px, f.py); cx.lineTo(ex, ey); cx.stroke(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(f.px, f.py, 5, 0, TAU); cx.fill(); });
      if (ball) { const g = cx.createRadialGradient(ball.x - 3, ball.y - 3, 1, ball.x, ball.y, 10); g.addColorStop(0, '#fff'); g.addColorStop(1, '#8a8fa8'); cx.fillStyle = g; cx.beginPath(); cx.arc(ball.x, ball.y, 10, 0, TAU); cx.fill(); }
      ps = parts(cx, ps, dt, 0); fls = floats(cx, fls, dt);
      hud(cx, W, `🎰 ${score}`, mult > 1 ? `x${mult}` : '', '⚪'.repeat(Math.max(0, balls)));
      if (!ball && !over) tip(cx, W, H * .62, 'Toque para lançar · lados = flippers');
      A.score(`${score} pts`);
    });
  } });

/* ============================ CONTA RÁPIDA ============================ */
R({ id: 'contas', name: 'Conta Rápida', emoji: '➕', color: '#3a8a5a', cat: 'Reflexo', desc: 'Resolva o máximo de contas', fmt: v => v + ' acertos',
  start(root, A) {
    const D = A.d, w = A.el('div', 'g-wrap'); root.appendChild(w);
    w.innerHTML = `<div style="width:min(92vw,420px);height:10px;border-radius:5px;background:rgba(255,255,255,.1);overflow:hidden"><div class="ct-t" style="height:100%;width:100%;background:linear-gradient(90deg,#3ddc97,#ffd23f);border-radius:5px"></div></div>
      <div class="tally"></div><div class="ct-q" style="font:900 min(15vw,64px)/1.1 Inter;color:#fff;text-shadow:0 6px 20px rgba(0,0,0,.4);padding:26px 10px;min-height:1.2em;text-align:center"></div>
      <div class="ct-a" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;width:min(92vw,420px)"></div><div class="msg" style="min-height:30px"></div>`;
    const tb = w.querySelector('.ct-t'), q = w.querySelector('.ct-q'), an = w.querySelector('.ct-a'), msg = w.querySelector('.msg'), tl = w.querySelector('.tally');
    const T0 = 60; let time = T0, score = 0, combo = 0, ans, over = false, started = false;
    const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const next = () => { const ops = D === 0 ? ['+', '-'] : D === 1 ? ['+', '-', '×'] : ['+', '-', '×', '÷']; const op = ops[Math.floor(Math.random() * ops.length)], lv = Math.min(1, score / 25); let a, b;
      if (op === '+') { a = r(2, [12, 40, 90][D] * (1 + lv)); b = r(2, [9, 30, 80][D] * (1 + lv)); ans = a + b; } else if (op === '-') { a = r(5, [20, 60, 120][D] * (1 + lv)); b = r(1, a); ans = a - b; } else if (op === '×') { a = r(2, [0, 9, 12][D]); b = r(2, 10); ans = a * b; } else { b = r(2, 10); ans = r(2, 12); a = ans * b; }
      q.innerHTML = `<span class="nv-pop" style="display:inline-block">${a} ${op} ${b}</span>`; const opts = new Set([ans]); while (opts.size < 4) { const d = r(1, Math.max(3, Math.round(ans * .2))); const v = ans + (Math.random() < .5 ? -d : d); if (v >= 0) opts.add(v); }
      const cols = ['#e84a5f', '#3a7bd5', '#f0a020', '#2fa36b']; an.innerHTML = A.shuffle([...opts]).map((v, i) => `<button data-v="${v}" style="height:74px;border-radius:18px;border:0;font:900 30px Inter;color:#fff;background:linear-gradient(180deg,${cols[i]},${cols[i]}cc);box-shadow:0 5px 0 rgba(0,0,0,.3)">${v}</button>`).join(''); };
    const paint = () => { tl.innerHTML = `<span>acertos <b>${score}</b></span><span>combo <b>${combo}</b></span>`; A.score(`${score} acertos`); };
    A.on(an, 'click', e => { const b = e.target.closest('[data-v]'); if (!b || over) return; started = true;
      if (+b.dataset.v === ans) { score++; combo++; const bonus = combo % 5 === 0 ? 3 : 0; time = Math.min(T0, time + bonus); A.sfx.tone(600 + Math.min(combo, 12) * 40, .08, 'triangle', .07); msg.textContent = bonus ? `Combo ${combo}! +3s ⏱️` : ['Isso!', 'Boa!', 'Certo!', 'Mandou bem!'][score % 4]; }
      else { combo = 0; time = Math.max(0, time - 3); A.sfx.bad(); A.buzz(50); msg.textContent = `Era ${ans} · -3s`; b.style.opacity = .4; }
      paint(); next(); });
    A.loop(dt => { if (over || !started) return; time -= dt; tb.style.width = Math.max(0, time / T0 * 100) + '%'; if (time <= 0) { over = true; A.sfx.win(); A.after(() => A.over({ title: 'Tempo esgotado! ➕', big: score, sub: 'contas certas', value: score }), 300); } });
    msg.textContent = 'O tempo começa na primeira resposta'; paint(); next();
  } });

})();
