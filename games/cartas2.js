/* Mais cartas: Vinte-e-Um, Paciência Pirâmide, Três Picos */
'use strict';
(() => {
const { R, RANKS, SUITS, deck, table, panel, fmtT } = window.CARDS;
const css = document.createElement('style');
css.textContent = `
.bjt{position:absolute;left:0;right:0;text-align:center;font:800 15px Inter;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.6);z-index:600;pointer-events:none}
.bjt b{display:inline-block;min-width:34px;padding:2px 10px;border-radius:999px;background:rgba(0,0,0,.35);margin-left:6px}
.bjt b.bust{background:#c4261b}.bjt b.bj{background:#d9b25a;color:#2a1a04}
.chips{position:absolute;left:0;right:0;display:flex;justify-content:center;gap:10px;z-index:700}
.chip-c{width:56px;height:56px;border-radius:50%;display:grid;place-items:center;font:900 14px Inter;color:#fff;border:4px dashed rgba(255,255,255,.75);box-shadow:0 4px 0 rgba(0,0,0,.35),inset 0 0 0 4px rgba(0,0,0,.15);text-shadow:0 1px 2px rgba(0,0,0,.5);transition:transform .1s}
.chip-c:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(0,0,0,.35)}
.chip-c.c10{background:radial-gradient(circle,#4cc9f0 55%,#1f8fbf 56%)}.chip-c.c25{background:radial-gradient(circle,#3ddc97 55%,#1a9a62 56%)}.chip-c.c50{background:radial-gradient(circle,#ff5d73 55%,#c4263b 56%)}.chip-c.c100{background:radial-gradient(circle,#2a2a30 55%,#111 56%);color:#ffd23f}
.chip-c:disabled{opacity:.35}
.bjres{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);z-index:820;padding:10px 22px;border-radius:18px;font:900 24px Inter;color:#fff;background:rgba(0,0,0,.65);border:2px solid #d9b25a;animation:popin .35s cubic-bezier(.3,1.5,.5,1);pointer-events:none;white-space:nowrap}
.bjres.win{border-color:#3ddc97;color:#3ddc97}.bjres.lose{border-color:#ff5d73;color:#ff8a9a}
.bjhint{position:absolute;left:0;right:0;text-align:center;font:700 13px Inter;color:#ffd23f;z-index:600;pointer-events:none}
.pc.free{cursor:pointer}
.pc.lock{filter:brightness(.72)}
@keyframes popin{from{transform:translate(-50%,-50%) scale(.4);opacity:0}}
`;
document.head.appendChild(css);

/* ============ VINTE-E-UM ============ */
R({ id: 'vinteum', name: 'Vinte-e-Um', emoji: '🂱', color: '#0f6b45', cat: 'Cartas', desc: 'Chegue perto de 21 sem estourar', fmt: v => v + ' fichas',
  start(root, A) {
    const T = table(root, A, 6.4);
    const START = [2000, 1000, 500][A.d];
    let shoe = [], dealer = [], me = [], bank = START, bet = 0, phase = 'bet', peak = START, hideHole = true;
    const newShoe = () => { shoe = A.shuffle(deck(A.d === 2 ? 4 : 2)); shoe.forEach((c, i) => { c.up = true; c.id = i; }); };
    newShoe();
    const val = h => { let t = 0, a = 0; for (const c of h) { t += c.r === 1 ? 11 : Math.min(10, c.r); if (c.r === 1) a++; } while (t > 21 && a) { t -= 10; a--; } return { t, soft: a > 0 }; };
    const isBJ = h => h.length === 2 && val(h).t === 21;
    const dT = A.el('div', 'bjt'), mT = A.el('div', 'bjt'), hint = A.el('div', 'bjhint'), chips = A.el('div', 'chips'); [dT, mT, hint, chips].forEach(e => T.felt.appendChild(e));
    const info = A.el('div', 'cinfo'); T.felt.appendChild(info);
    const tools = T.tools([['hit', '➕ Pedir'], ['stand', '✋ Parar'], ['dbl', '2× Dobrar'], ['clr', '✖ Limpar'], ['deal', '🂠 Dar cartas']]);
    const dy = 74, my = T.H * .5, row = (h, y) => { const sp = Math.min(T.cw * .62, (T.W - 30 - T.cw) / Math.max(1, h.length - 1)), w = sp * (h.length - 1) + T.cw, x0 = (T.W - w) / 2; return h.map((c, i) => [x0 + i * sp, y]); };
    const SHOE = { id: 5000, s: 0, r: 1, up: false };
    const basic = () => { const { t, soft } = val(me), up = Math.min(10, dealer[1].r === 1 ? 11 : dealer[1].r); if (soft) return t >= 19 || (t === 18 && up <= 8) ? 'Parar' : 'Pedir'; if (t >= 17) return 'Parar'; if (t >= 13 && up <= 6) return 'Parar'; if (t === 12 && up >= 4 && up <= 6) return 'Parar'; if ((t === 10 || t === 11) && me.length === 2) return 'Dobrar'; return 'Pedir'; };
    const render = () => {
      T.hideAll(); T.put(SHOE, T.W - T.cw - 8, 8, 2, false);
      row(dealer, dy).forEach(([x, y], i) => T.put(dealer[i], x, y, 10 + i, !(i === 0 && hideHole)));
      row(me, my).forEach(([x, y], i) => T.put(me[i], x, y, 30 + i, true));
      const dv = val(hideHole ? dealer.slice(1) : dealer), mv = val(me);
      dT.style.top = (dy + T.ch + 6) + 'px'; dT.innerHTML = dealer.length ? `🐉 Banca <b class="${dv.t > 21 ? 'bust' : !hideHole && isBJ(dealer) ? 'bj' : ''}">${hideHole ? dv.t + ' + ?' : dv.t}</b>` : '';
      mT.style.top = (my + T.ch + 6) + 'px'; mT.innerHTML = me.length ? `🙂 Você <b class="${mv.t > 21 ? 'bust' : isBJ(me) ? 'bj' : ''}">${mv.t}</b>` : '';
      info.innerHTML = `<span>🪙 ${bank} fichas</span><span>Aposta <b>${bet}</b></span>`; A.score(`🪙 ${bank}`);
      chips.style.top = (T.H - 140) + 'px'; chips.style.display = phase === 'bet' ? 'flex' : 'none';
      chips.innerHTML = [10, 25, 50, 100].map(v => `<button class="chip-c c${v}" data-c="${v}" ${bank < v ? 'disabled' : ''}>${v}</button>`).join('');
      hint.style.top = (my + T.ch + 34) + 'px'; hint.textContent = phase === 'play' && A.d === 0 ? `💡 Dica: ${basic()}` : phase === 'bet' ? (bet ? 'Toque em Dar cartas' : 'Escolha sua aposta nas fichas') : '';
      const tb = k => tools.querySelector(`[data-t="${k}"]`);
      tb('hit').hidden = tb('stand').hidden = tb('dbl').hidden = phase !== 'play'; tb('dbl').disabled = me.length !== 2 || bank < bet; tb('deal').hidden = tb('clr').hidden = phase !== 'bet'; tb('deal').disabled = !bet;
    };
    const draw = () => { if (shoe.length < 15) newShoe(); return shoe.pop(); };
    const result = (txt, cls, win) => { bank += win; peak = Math.max(peak, bank); A.record(peak); const r = A.el('div', 'bjres ' + cls, txt); T.felt.appendChild(r); A.after(() => r.remove(), 1700);
      cls === 'win' ? A.sfx.win() : cls === 'lose' ? A.sfx.bad() : A.sfx.tap();
      A.after(() => { if (bank < 10) { A.over({ title: 'Acabaram as fichas', big: peak, sub: 'seu máximo de fichas', value: peak }); return; } phase = 'bet'; bet = Math.min(bet, bank); dealer = []; me = []; render(); }, 1800); };
    const finish = () => {
      phase = 'dealer'; hideHole = false; render();
      const step = () => { const { t, soft } = val(dealer); if (t < 17 && val(me).t <= 21) { dealer.push(draw()); A.sfx.tap(); render(); A.after(step, 650); return; }
        const d = val(dealer).t, m = val(me).t;
        if (m > 21) result('Estourou! 💥', 'lose', 0);
        else if (d > 21) result('A banca estourou! +' + bet, 'win', bet * 2);
        else if (m > d) result('Você ganhou! +' + bet, 'win', bet * 2);
        else if (m < d) result('A banca ganhou', 'lose', 0);
        else result('Empate', '', bet); };
      A.after(step, 600);
    };
    const deal = () => {
      bank -= bet; phase = 'deal'; hideHole = true; dealer = []; me = [];
      const seq = [me, dealer, me, dealer]; seq.forEach((h, i) => A.after(() => { h.push(draw()); A.sfx.tap(); render(); if (i === 3) {
        if (isBJ(me) || isBJ(dealer)) { hideHole = false; render(); if (isBJ(me) && isBJ(dealer)) result('Empate de 21', '', bet); else if (isBJ(me)) result('VINTE-E-UM! +' + Math.floor(bet * 1.5), 'win', bet + Math.floor(bet * 2.5) - bet); else result('A banca fez 21', 'lose', 0); }
        else { phase = 'play'; render(); } } }, 250 + i * 330));
    };
    A.on(T.felt, 'click', e => {
      const c = e.target.closest('[data-c]'); if (c && phase === 'bet') { const v = +c.dataset.c; if (bet + v <= bank) { bet += v; A.sfx.pop(); render(); } return; }
      const t = e.target.closest('[data-t]'); if (!t || t.disabled) return; const k = t.dataset.t;
      if (k === 'deal' && phase === 'bet' && bet) deal();
      if (k === 'clr' && phase === 'bet') { bet = 0; A.sfx.tap(); render(); }
      if (phase !== 'play') return;
      if (k === 'hit') { me.push(draw()); A.sfx.tap(); render(); if (val(me).t > 21) finish(); else if (val(me).t === 21) finish(); }
      if (k === 'stand') finish();
      if (k === 'dbl' && me.length === 2 && bank >= bet) { bank -= bet; bet *= 2; me.push(draw()); render(); A.after(finish, 500); }
    });
        render();
    const help = panel(T, A, `<h4>Vinte-e-Um 🂱</h4><p>Some mais pontos que a banca sem passar de <b>21</b>. Figuras valem 10 e o Ás vale 1 ou 11. Você começa com <b>${START}</b> fichas.</p><button class="go">Apostar!</button>`);
    help.querySelector('.go').onclick = () => { help.remove(); A.sfx.tap(); };
  } });

/* ============ base para Pirâmide e Três Picos ============ */
function peakGame(root, A, kind) {
  const isPy = kind === 'py';
  const cols = isPy ? 7.4 : 10.4;
  const T = table(root, A, cols, isPy ? 'wine' : 'blue');
  const info = A.el('div', 'cinfo'); T.felt.appendChild(info);
  const tools = T.tools([['undo', '↶ Desfazer'], ['new', '🔀 Novo jogo']]);
  let lay, stock, waste, sel = null, hist = [], time = 0, started = false, won = false, passes = 0, streak = 0, best = 0, score = 0;
  const MAXP = isPy ? [99, 3, 1][A.d] : 1;
  const unit = T.cw * (isPy ? 1.04 : 1), rowH = T.ch * (isPy ? .52 : .5), top = 40;
  const deal = () => {
    const d = A.shuffle(deck()); d.forEach(c => c.up = false); lay = [];
    if (isPy) { for (let r = 0; r < 7; r++) for (let j = 0; j <= r; j++) lay.push({ c: d.pop(), r, x: (6 - r) / 2 + j }); }
    else { const R0 = [[1.5, 4.5, 7.5], [1, 2, 4, 5, 7, 8], [.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]]; R0.forEach((xs, r) => xs.forEach(x => lay.push({ c: d.pop(), r, x }))); }
    stock = d; waste = isPy ? [] : [stock.pop()]; waste.forEach(c => c.up = true); sel = null; hist = []; passes = 0; streak = 0; best = 0; score = 0; won = false; reg(); render();
  };
  const covered = L => lay.some(o => !o.gone && o.r === L.r + 1 && Math.abs(o.x - L.x) === .5);
  const free = L => !L.gone && !covered(L);
  const W0 = (T.W - (isPy ? 7 : 10) * unit) / 2;
  const pos = L => [W0 + L.x * unit + (isPy ? 0 : 0), top + L.r * rowH];
  const sx = T.W / 2 - T.cw - 12, sy = top + (isPy ? 6 : 3) * rowH + T.ch + 30;
  const render = () => {
    T.hideAll();
    lay.forEach((L, i) => { if (L.gone) return; const [x, y] = pos(L), f = free(L); if (!isPy) L.c.up = L.c.up || f; const e = T.put(L.c, x, y, 10 + L.r * 20 + i, isPy ? true : L.c.up); e.classList.toggle('free', f); e.classList.toggle('lock', isPy && !f); e.classList.toggle('sel', sel === L.c.id); e.classList.remove('dim'); });
    stock.forEach((c, i) => T.put(c, sx - Math.min(i, 6) * .6, sy - Math.min(i, 6) * .6, 200 + i, false));
    waste.forEach((c, i) => { const e = T.put(c, sx + T.cw + 24 + Math.min(waste.length - 1 - i, 2) * -0, sy, 300 + i, true); e.classList.toggle('sel', sel === c.id && i === waste.length - 1); e.classList.remove('lock', 'dim'); });
    const left = lay.filter(L => !L.gone).length;
    info.innerHTML = `<span>⏱️ ${fmtT(time)}</span><span>Restam <b>${left}</b></span>${isPy ? `<span>Monte ${MAXP > 50 ? '∞' : `${Math.max(0, MAXP - passes)}×`}</span>` : `<span>Sequência <b>${streak}</b></span><span>${score} pts</span>`}`;
    A.score(isPy ? `${left} cartas` : `${score} pts`);
  };
  const tick = () => { if (!started) { started = true; A.every(() => { if (!won) { time++; info.querySelector('span').textContent = `⏱️ ${fmtT(time)}`; } }, 1000); } };
  const save = () => hist.push(JSON.stringify({ g: lay.map(L => [L.gone, L.c.up]), s: stock.map(c => c.id), w: waste.map(c => c.id), passes, streak, score }));
  const all = new Map(); const reg = () => { lay.forEach(L => all.set(L.c.id, L.c)); stock.forEach(c => all.set(c.id, c)); waste.forEach(c => all.set(c.id, c)); };
  const undo = () => { const h = hist.pop(); if (!h) return; const o = JSON.parse(h); lay.forEach((L, i) => { L.gone = o.g[i][0]; L.c.up = o.g[i][1]; }); stock = o.s.map(id => all.get(id)); waste = o.w.map(id => all.get(id)); stock.forEach(c => c.up = false); waste.forEach(c => c.up = true); passes = o.passes; streak = o.streak; score = o.score; sel = null; render(); };
  const check = () => { if (lay.every(L => L.gone)) { won = true; A.sfx.win(); const v = isPy ? time : score + 500; A.after(() => A.over({ title: isPy ? 'Pirâmide limpa! 🔺' : 'Os três picos! ⛰️', big: isPy ? fmtT(time) : v + ' pts', sub: isPy ? 'de tempo' : 'pontos', value: v, lower: isPy }), 700); return true; }
    if (!isPy && !stock.length && !lay.some(L => free(L) && near(L.c, waste[waste.length - 1]))) { won = true; A.sfx.bad(); A.after(() => A.over({ title: 'Sem jogadas', big: score + ' pts', sub: `faltaram ${lay.filter(L => !L.gone).length} cartas`, value: score }), 600); } return false; };
  const near = (a, b) => b && (Math.abs(a.r - b.r) === 1 || Math.abs(a.r - b.r) === 12);
  const val = c => c.r;
  const drawStock = () => {
    if (stock.length) { save(); const c = stock.pop(); c.up = true; waste.push(c); if (!isPy) streak = 0; A.sfx.tap(); }
    else if (isPy && waste.length && passes + 1 < MAXP) { save(); passes++; stock = waste.reverse(); waste = []; stock.forEach(c => c.up = false); A.sfx.tone(300, .1); }
    else { A.buzz(20); if (isPy && !stock.length) A.toast(MAXP > 50 ? 'Monte vazio' : 'Acabaram as voltas do monte'); }
    sel = null; render(); if (!isPy) check();
  };
  const remove = items => { save(); items.forEach(it => { if (it.L) it.L.gone = true; else waste.pop(); }); A.sfx.good(); A.buzz(15); sel = null; render(); check(); };
  A.on(T.felt, 'click', e => {
    if (won) return; const t = e.target.closest('[data-t]');
    if (t) { if (t.dataset.t === 'undo') { undo(); A.sfx.tap(); } else { A.sfx.tap(); deal(); } return; }
    const ce = e.target.closest('.pc'); if (!ce) return; tick(); const id = +ce.dataset.id;
    if (stock.some(c => c.id === id)) return drawStock();
    const L = lay.find(o => o.c.id === id && !o.gone), wt = waste[waste.length - 1], isW = wt && wt.id === id;
    if (!isPy) { if (L && free(L) && near(L.c, wt)) { save(); L.gone = true; L.c.up = true; waste.push(L.c); streak++; score += streak * 10; best = Math.max(best, streak); A.sfx.tone(500 + Math.min(streak, 12) * 50, .08); render(); check(); } else T.no(id); return; }
    // pirâmide: pares que somam 13
    if (!(L && free(L)) && !isW) return T.no(id);
    const cur = L ? L.c : wt;
    if (cur.r === 13) return remove([L ? { L } : { w: 1 }]);
    if (sel === null) { sel = id; A.sfx.tap(); render(); return; }
    if (sel === id) { sel = null; render(); return; }
    const sL = lay.find(o => o.c.id === sel && !o.gone), sc = sL ? sL.c : wt && wt.id === sel ? wt : null;
    if (sc && val(sc) + val(cur) === 13) return remove([sL ? { L: sL } : { w: 1 }, L ? { L } : { w: 1 }]);
    sel = id; T.no(id); render();
  });
  deal();
  const help = panel(T, A, isPy ? `<h4>Pirâmide 🔺</h4><p>Junte duas cartas livres que somem <b>13</b> (Ás=1, Valete=11, Dama=12). O <b>Rei</b> sai sozinho. Toque no monte para virar mais cartas.</p><button class="go">Jogar</button>` : `<h4>Três Picos ⛰️</h4><p>Toque numa carta livre que seja <b>um a mais ou um a menos</b> que a carta virada embaixo (o Rei liga com o Ás). Faça sequências longas para ganhar mais pontos!</p><button class="go">Jogar</button>`);
  help.querySelector('.go').onclick = () => { help.remove(); A.sfx.tap(); };
}
R({ id: 'piramide', name: 'Pirâmide', emoji: '🔺', color: '#7a2440', cat: 'Cartas', desc: 'Pares que somam 13', fmt: fmtT, start(root, A) { peakGame(root, A, 'py'); } });
R({ id: 'trespicos', name: 'Três Picos', emoji: '⛰️', color: '#1f4f8a', cat: 'Cartas', desc: 'Sequências para cima e para baixo', fmt: v => v + ' pts', start(root, A) { peakGame(root, A, 'tp'); } });
})();
