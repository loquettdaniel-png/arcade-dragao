/* Quebra-cabeças 4: Torre de Hanói, Senha, Luzes */
'use strict';
(() => {
const R = Arcade.register;
const css = document.createElement('style');
css.textContent = `
.hn{position:relative;width:min(94vw,440px);height:300px;border-radius:18px;background:linear-gradient(180deg,#2a1f4a,#1a1330);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08),0 12px 28px rgba(0,0,0,.4);overflow:hidden}
.hn .base{position:absolute;left:4%;right:4%;bottom:22px;height:18px;border-radius:8px;background:linear-gradient(180deg,#c8935a,#8f5d2c);box-shadow:0 6px 10px rgba(0,0,0,.4)}
.hn .peg{position:absolute;bottom:40px;width:33.33%;height:230px;cursor:pointer}
.hn .peg::before{content:"";position:absolute;left:50%;bottom:0;width:12px;height:200px;margin-left:-6px;border-radius:6px 6px 0 0;background:linear-gradient(90deg,#8f5d2c,#d9a56a,#8f5d2c)}
.hn .peg.hl::after{content:"";position:absolute;inset:0;border-radius:14px;background:rgba(255,210,63,.1);box-shadow:inset 0 0 0 2px rgba(255,210,63,.4)}
.hn .dk{position:absolute;height:22px;border-radius:11px;transition:left .22s cubic-bezier(.3,1.2,.5,1),bottom .22s cubic-bezier(.3,1.2,.5,1);box-shadow:inset 0 -5px 0 rgba(0,0,0,.22),inset 0 4px 0 rgba(255,255,255,.35),0 3px 5px rgba(0,0,0,.35);pointer-events:none}
.mm{display:flex;flex-direction:column;gap:6px;width:min(94vw,380px)}
.mm .row{display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:14px;background:rgba(255,255,255,.04)}
.mm .row.cur{background:rgba(255,210,63,.1);box-shadow:inset 0 0 0 1.5px rgba(255,210,63,.5)}
.mm .n{width:18px;font:700 12px Inter;color:#8f86ad}
.mm .pegs{display:flex;gap:8px;flex:1}
.mm .pg{width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.25),rgba(0,0,0,.35));box-shadow:inset 0 2px 4px rgba(0,0,0,.6)}
.mm .pg.f{box-shadow:inset 0 -3px 0 rgba(0,0,0,.25),inset 0 3px 0 rgba(255,255,255,.4),0 2px 4px rgba(0,0,0,.4)}
.mm .fb{display:grid;grid-template-columns:repeat(3,10px);gap:3px}
.mm .fb i{width:10px;height:10px;border-radius:50%;background:rgba(255,255,255,.1)}
.mm .fb i.b{background:#111;box-shadow:0 0 0 1.5px #ffd23f}.mm .fb i.w{background:#fff}
.mmpal{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.mmpal button{width:44px;height:44px;border-radius:50%;box-shadow:inset 0 -4px 0 rgba(0,0,0,.25),inset 0 4px 0 rgba(255,255,255,.35),0 3px 6px rgba(0,0,0,.4)}
.mmpal button:active{transform:scale(.9)}
.lo{display:grid;gap:8px;width:min(92vw,400px)}
.lo button{aspect-ratio:1;border-radius:16px;background:linear-gradient(160deg,#2c2452,#1c163a);box-shadow:inset 0 0 0 1px rgba(255,255,255,.06),0 4px 0 #0e0a20;transition:background .15s,box-shadow .15s,transform .1s}
.lo button.on{background:radial-gradient(circle at 50% 40%,#fff8c8,#ffd23f 45%,#e08a1e);box-shadow:0 0 22px rgba(255,210,63,.65),0 4px 0 #9a5a10}
.lo button:active{transform:translateY(3px)}
.lo button.hint{outline:3px dashed #3ddc97;outline-offset:-6px}
`;
document.head.appendChild(css);

/* ============================ TORRE DE HANÓI ============================ */
R({ id: 'hanoi', name: 'Torre de Hanói', emoji: '🗼', color: '#b8862b', cat: 'Quebra-cabeça', desc: 'Mude a torre de lugar', fmt: v => v + ' movimentos',
  start(root, A) {
    const N = [4, 5, 7][A.d], MIN = 2 ** N - 1;
    const w = A.el('div', 'g-wrap'); root.appendChild(w);
    w.innerHTML = `<div class="msg">Leve a torre inteira para o último pino</div><div class="hn"><div class="base"></div>${[0, 1, 2].map(i => `<div class="peg" data-p="${i}" style="left:${i * 33.33}%"></div>`).join('')}</div><div class="tally" id="t"></div><div class="g-row"><button class="chip" data-a="undo">↶ Desfazer</button><button class="chip" data-a="new">🔄 Recomeçar</button></div>`;
    const box = w.querySelector('.hn'), t = w.querySelector('#t'), msg = w.querySelector('.msg');
    const COL = ['#ff5d73', '#ff9f43', '#ffd23f', '#3ddc97', '#4cc9f0', '#a28cff', '#f06bd8'];
    let pegs, sel, moves, hist, over;
    const disks = Array.from({ length: N }, (_, i) => { const d = A.el('div', 'dk'); d.style.background = `linear-gradient(180deg,${COL[i]},${COL[i]}cc)`; box.appendChild(d); return d; });
    const reset = () => { pegs = [Array.from({ length: N }, (_, i) => N - 1 - i), [], []]; sel = -1; moves = 0; hist = []; over = false; draw(); };
    const draw = () => {
      const W = box.clientWidth, dh = Math.min(22, 180 / N);
      pegs.forEach((p, pi) => p.forEach((d, k) => { const el = disks[d], ww = W * .3 * (.35 + .65 * (d + 1) / N); el.style.width = ww + 'px'; el.style.height = (dh - 2) + 'px'; el.style.left = (W * (pi + .5) / 3 - ww / 2) + 'px'; const lifted = sel === pi && k === p.length - 1; el.style.bottom = (lifted ? 250 : 40 + k * dh) + 'px'; }));
      box.querySelectorAll('.peg').forEach((e, i) => e.classList.toggle('hl', i === sel));
      t.innerHTML = `<span>Movimentos <b>${moves}</b></span><span>Mínimo possível <b>${MIN}</b></span>`; A.score(moves + ' mov.');
    };
    A.on(w, 'click', e => {
      const a = e.target.closest('[data-a]'); if (a) { if (a.dataset.a === 'new') reset(); else { const h = hist.pop(); if (h) { pegs = h; moves++; sel = -1; draw(); } } A.sfx.tap(); return; }
      const pe = e.target.closest('[data-p]'); if (!pe || over) return; const p = +pe.dataset.p;
      if (sel < 0) { if (!pegs[p].length) return A.buzz(20); sel = p; A.sfx.tone(500, .05); draw(); return; }
      if (sel === p) { sel = -1; draw(); return; }
      const d = pegs[sel][pegs[sel].length - 1], top = pegs[p][pegs[p].length - 1];
      if (top !== undefined && top < d) { A.sfx.bad(); A.buzz(40); msg.textContent = 'Não pode pôr um disco maior em cima de um menor!'; sel = -1; draw(); return; }
      hist.push(pegs.map(x => x.slice())); pegs[sel].pop(); pegs[p].push(d); sel = -1; moves++; A.sfx.tone(340 + d * 50, .07, 'triangle', .07); msg.textContent = 'Leve a torre inteira para o último pino'; draw();
      if (pegs[2].length === N) { over = true; A.sfx.win(); msg.textContent = moves === MIN ? 'Perfeito! No mínimo de movimentos! 🏆' : 'Torre completa! 🎉'; A.after(() => A.over({ title: moves === MIN ? 'Perfeito! 🏆' : 'Torre completa! 🗼', big: moves, sub: `movimentos (mínimo ${MIN})`, value: moves, lower: true }), 1000); }
    });
    reset(); A.after(draw, 50);
  } });

/* ============================ SENHA ============================ */
R({ id: 'senha', name: 'Senha', emoji: '🔐', color: '#7a4ae0', cat: 'Quebra-cabeça', desc: 'Descubra o código de cores', fmt: v => v + (v === 1 ? ' tentativa' : ' tentativas'),
  start(root, A) {
    const L = [4, 4, 5][A.d], TRIES = [10, 9, 9][A.d], REP = A.d > 0, NC = [6, 6, 7][A.d];
    const COL = ['#ff5d73', '#ffd23f', '#3ddc97', '#4cc9f0', '#a28cff', '#ff9f43', '#f5f5f5'].slice(0, NC);
    const w = A.el('div', 'g-wrap'); root.appendChild(w); w.style.gap = '10px';
    let code, rows, cur, over;
    const reset = () => { const pool = COL.map((_, i) => i); code = REP ? Array.from({ length: L }, () => A.ri(NC)) : A.shuffle(pool).slice(0, L); rows = []; cur = []; over = false; draw(); };
    const fb = g => { let b = 0, wh = 0; const cc = code.slice(), gg = g.slice(); gg.forEach((v, i) => { if (v === cc[i]) { b++; cc[i] = gg[i] = -1; } }); gg.forEach(v => { if (v < 0) return; const k = cc.indexOf(v); if (k >= 0) { wh++; cc[k] = -1; } }); return [b, wh]; };
    const draw = () => {
      const all = [...rows, ...(over ? [] : [{ g: cur, cur: true }])]; while (all.length < TRIES) all.push({ g: [] });
      const peg = (v) => `<span class="pg ${v !== undefined ? 'f' : ''}" style="${v !== undefined ? `background:radial-gradient(circle at 35% 30%,#fff8,${COL[v]} 45%,${COL[v]})` : ''}"></span>`;
      w.innerHTML = `<div class="msg">${over ? (rows.length && rows[rows.length - 1].f[0] === L ? 'Você quebrou a senha! 🔓' : 'Era esta a senha:') : `Descubra a senha de ${L} cores${REP ? ' (pode repetir cor)' : ''}`}</div>
        ${over ? `<div class="mm"><div class="row cur"><span class="n">🔑</span><div class="pegs">${code.map(peg).join('')}</div></div></div>` : ''}
        <div class="mm">${all.slice(0, TRIES).map((r, i) => `<div class="row ${r.cur ? 'cur' : ''}"><span class="n">${i + 1}</span><div class="pegs">${Array.from({ length: L }, (_, k) => peg(r.g[k])).join('')}</div><div class="fb">${r.f ? [...Array(r.f[0]).fill('b'), ...Array(r.f[1]).fill('w'), ...Array(L - r.f[0] - r.f[1]).fill('')].map(c => `<i class="${c}"></i>`).join('') : Array(L).fill('<i></i>').join('')}</div></div>`).join('')}</div>
        ${over ? '<button class="chip" data-a="new">🔄 Nova senha</button>' : `<div class="mmpal">${COL.map((c, i) => `<button data-c="${i}" style="background:radial-gradient(circle at 35% 30%,#fff8,${c} 45%,${c})"></button>`).join('')}</div><div class="g-row"><button class="chip" data-a="del">⌫ Apagar</button><button class="chip" data-a="ok" ${cur.length === L ? '' : 'disabled'} style="${cur.length === L ? 'background:linear-gradient(180deg,#fbe7a6,#d9b25a);color:#2a1a04;border:0' : ''}">✔ Testar</button></div>
        <div style="font-size:12px;color:#8f86ad;text-align:center">⚫ cor certa no lugar certo · ⚪ cor certa no lugar errado</div>`}`;
      A.score(`${rows.length}/${TRIES}`);
    };
    A.on(w, 'click', e => {
      const c = e.target.closest('[data-c]'); if (c && !over) { if (cur.length < L) { cur.push(+c.dataset.c); A.sfx.tone(400 + cur.length * 60, .05); draw(); } return; }
      const a = e.target.closest('[data-a]'); if (!a) return; const k = a.dataset.a;
      if (k === 'new') { reset(); return; } if (k === 'del') { cur.pop(); A.sfx.tap(); draw(); return; }
      if (k === 'ok' && cur.length === L) { const f = fb(cur); rows.push({ g: cur, f }); cur = [];
        if (f[0] === L) { over = true; A.sfx.win(); draw(); const n = rows.length; A.after(() => A.over({ title: 'Senha descoberta! 🔓', big: n, sub: n === 1 ? 'tentativa' : 'tentativas', value: n, lower: true }), 1200); return; }
        if (rows.length >= TRIES) { over = true; A.sfx.bad(); draw(); A.after(() => A.over({ title: 'Não foi dessa vez', big: '🔒', sub: 'A senha está na tela' }), 1800); return; }
        f[0] || f[1] ? A.sfx.good() : A.sfx.tone(220, .1); draw(); }
    });
    reset();
  } });

/* ============================ LUZES ============================ */
R({ id: 'luzes', name: 'Luzes', emoji: '💡', color: '#e0a11e', cat: 'Quebra-cabeça', desc: 'Apague todas as lâmpadas', fmt: v => v + (v === 1 ? ' fase' : ' fases'),
  start(root, A) {
    const N = [4, 5, 6][A.d]; let g, moves, sol, solved = 0, busy = false;
    const w = A.el('div', 'g-wrap'); root.appendChild(w);
    w.innerHTML = `<div class="msg">Toque para trocar a lâmpada e as vizinhas. Apague todas!</div><div class="lo" style="grid-template-columns:repeat(${N},1fr)"></div><div class="tally" id="t"></div><div class="g-row"><button class="chip" data-a="hint">💡 Dica</button><button class="chip" data-a="re">🔄 Recomeçar</button></div>`;
    const G = w.querySelector('.lo'), t = w.querySelector('#t'); let start, hintAt = -1, solStart = [];
    const flip = (b, i) => { const x = i % N, y = i / N | 0; [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < N && Y < N) b[Y * N + X] ^= 1; }); };
    const newPuzzle = () => { const k = Math.min(N * N - 2, [3, 4, 5][A.d] + solved); do { g = Array(N * N).fill(0); sol = new Set(); while (sol.size < k) sol.add(A.ri(N * N)); sol.forEach(i => flip(g, i)); } while (g.every(v => !v)); start = g.slice(); solStart = [...sol]; moves = 0; hintAt = -1; draw(); };
    const draw = () => { G.innerHTML = g.map((v, i) => `<button data-i="${i}" class="${v ? 'on' : ''} ${i === hintAt ? 'hint' : ''}"></button>`).join(''); t.innerHTML = `<span>Fase <b>${solved + 1}</b></span><span>Toques <b>${moves}</b></span><span>Acesas <b>${g.filter(Boolean).length}</b></span>`; A.score(`Fase ${solved + 1}`); };
    A.on(w, 'click', e => {
      const a = e.target.closest('[data-a]'); if (a) { A.sfx.tap(); if (a.dataset.a === 're') { g = start.slice(); moves = 0; sol = new Set(solStart); hintAt = -1; draw(); } else { const s = [...sol]; hintAt = s.length ? s[0] : -1; draw(); } return; }
      const b = e.target.closest('[data-i]'); if (!b || busy) return; const i = +b.dataset.i; flip(g, i); moves++; if (sol.has(i)) sol.delete(i); else sol.add(i); hintAt = -1; A.sfx.tone(g[i] ? 700 : 420, .05, 'sine', .06); draw();
      if (g.every(v => !v)) { busy = true; solved++; A.record(solved); if (A.solved && A.solved()) return; A.sfx.win(); A.toast(`Fase ${solved} completa! ✨`); A.after(() => { busy = false; newPuzzle(); }, 1100); }
    });
    newPuzzle();
  } });
})();
