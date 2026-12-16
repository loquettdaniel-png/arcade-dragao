/* Jogos de reflexo: Sequência de Cores, Bate no Goblin */
'use strict';
(() => {
const R = Arcade.register;
const css = document.createElement('style');
css.textContent = `
.simon{display:grid;grid-template-columns:1fr 1fr;gap:14px;width:min(340px,86vw);aspect-ratio:1;padding:14px;border-radius:50%;background:#120d22;box-shadow:0 0 0 6px rgba(217,178,90,.35),0 20px 40px rgba(0,0,0,.5);position:relative}
.simon button{border-radius:12px;opacity:.55;transition:opacity .1s,transform .1s,filter .1s}
.simon button:nth-child(1){border-top-left-radius:100%;background:#2fbf71}.simon button:nth-child(2){border-top-right-radius:100%;background:#e8384f}
.simon button:nth-child(3){border-bottom-left-radius:100%;background:#ffd23f}.simon button:nth-child(4){border-bottom-right-radius:100%;background:#3a86ff}
.simon button.lit{opacity:1;filter:brightness(1.35) drop-shadow(0 0 18px currentColor);transform:scale(.97)}
.simon .mid{position:absolute;inset:32%;border-radius:50%;background:radial-gradient(circle,#2a2148,#120d22);display:grid;place-items:center;font:800 34px Cinzel,serif;color:#f3dc98;box-shadow:0 0 0 6px #120d22;pointer-events:none}
.holes{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;width:min(360px,90vw)}
.hole{position:relative;aspect-ratio:1;border-radius:50%;overflow:hidden;background:radial-gradient(ellipse at 50% 70%,#0a0612 40%,#3a2a1a 41%,#5a4128 70%);box-shadow:inset 0 -6px 0 rgba(0,0,0,.3)}
.hole .mob{position:absolute;left:12%;right:12%;bottom:-80%;height:78%;display:grid;place-items:center;font-size:min(14vw,58px);transition:bottom .12s ease-out;filter:drop-shadow(0 4px 4px rgba(0,0,0,.4))}
.hole.up .mob{bottom:8%}
.hole.hit .mob{transform:scale(.8) rotate(-12deg);filter:brightness(1.6)}
.tbar{width:min(360px,90vw);height:10px;border-radius:9px;background:rgba(255,255,255,.1);overflow:hidden}
.tbar i{display:block;height:100%;background:linear-gradient(90deg,#d9b25a,#f3dc98);transition:width .2s linear}
`;
document.head.appendChild(css);

/* ---------- Sequência de Cores ---------- */
R({ id: 'cores', name: 'Sequência de Cores', emoji: '🎵', color: '#1f9e8a', cat: 'Reflexo', desc: 'Repita a sequência', fmt: v => v + ' rodadas',
  start(root, A) {
    const w = A.el('div', 'g-wrap'); root.appendChild(w);
    w.innerHTML = `<div class="msg" id="m">Toque no meio para começar</div><div class="simon" id="s"><button data-k="0"></button><button data-k="1"></button><button data-k="2"></button><button data-k="3"></button><div class="mid" id="mid">▶</div></div>`;
    const $ = s => w.querySelector(s), btn = [...w.querySelectorAll('[data-k]')], F = [392, 330, 262, 196];
    let seq = [], pos = 0, lock = true, started = false;
    const lit = (k, ms) => { btn[k].classList.add('lit'); A.sfx.tone(F[k], ms / 1000, 'sine', .14); A.after(() => btn[k].classList.remove('lit'), ms); };
    const playSeq = () => {
      lock = true; $('#m').textContent = 'Preste atenção…'; $('#mid').textContent = seq.length; const gap = Math.max([420, 260, 190][A.d], [760, 600, 480][A.d] - seq.length * 25);
      seq.forEach((k, i) => A.after(() => lit(k, gap * .7), 500 + i * gap));
      A.after(() => { lock = false; pos = 0; $('#m').textContent = 'Sua vez!'; }, 500 + seq.length * gap);
    };
    const next = () => { seq.push(A.ri(4)); A.score(`Rodada ${seq.length}`); playSeq(); };
    A.on($('#s'), 'pointerdown', e => {
      if (!started) { started = true; next(); return; }
      const b = e.target.closest('[data-k]'); if (!b || lock) return;
      const k = +b.dataset.k; lit(k, 220);
      if (k !== seq[pos]) { lock = true; A.sfx.bad(); A.buzz(120); const n = seq.length - 1; A.after(() => A.over({ title: 'Errou a sequência', big: n, sub: n === 1 ? 'rodada completa' : 'rodadas completas', value: n }), 500); return; }
      if (++pos === seq.length) { lock = true; $('#m').textContent = 'Boa!'; A.after(next, 700); }
    });
  } });

/* ---------- Bate no Goblin ---------- */
R({ id: 'goblin', name: 'Bate no Goblin', emoji: '👺', color: '#7a9e1f', cat: 'Reflexo', desc: '30 segundos', fmt: v => v + ' pts',
  start(root, A) {
    const w = A.el('div', 'g-wrap'); root.appendChild(w);
    w.innerHTML = `<div class="msg" id="m">Bata nos goblins! Fuja das bombas 💣</div><div class="tbar"><i id="tb" style="width:100%"></i></div><div class="holes" id="h">${Array.from({ length: 9 }, (_, i) => `<div class="hole" data-i="${i}"><div class="mob"></div></div>`).join('')}</div>`;
    const $ = s => w.querySelector(s), holes = [...w.querySelectorAll('.hole')];
    const TOTAL = 30; let left = TOTAL, score = 0, combo = 0, over = false, state = Array(9).fill(null);
    A.score('0 pts');
    const pop = () => {
      if (over) return;
      const free = state.map((s, i) => s ? -1 : i).filter(i => i >= 0); if (!free.length) return;
      const i = free[A.ri(free.length)], r = Math.random(), type = r < .12 ? 'bomb' : r < .22 ? 'gold' : 'gob';
      const life = Math.max([700, 450, 340][A.d], [1500, 1100, 850][A.d] - (TOTAL - left) * 22);
      state[i] = type; holes[i].querySelector('.mob').textContent = type === 'bomb' ? '💣' : type === 'gold' ? '🤑' : '👺'; holes[i].classList.add('up');
      A.after(() => { if (state[i] === type) { if (type !== 'bomb') combo = 0; state[i] = null; holes[i].classList.remove('up', 'hit'); } }, life);
    };
    const spawnLoop = () => { if (over) return; pop(); if (Math.random() < Math.min(.6, (TOTAL - left) / 40)) pop(); A.after(spawnLoop, Math.max(330, 750 - (TOTAL - left) * 14)); };
    A.after(spawnLoop, 600);
    A.every(() => { if (over) return; left -= .25; $('#tb').style.width = (left / TOTAL * 100) + '%'; if (left <= 0) { over = true; A.sfx.win(); A.over({ title: 'Tempo esgotado!', big: score, sub: 'pontos', value: score }); } }, 250);
    A.on($('#h'), 'pointerdown', e => {
      const h = e.target.closest('.hole'); if (!h || over) return; const i = +h.dataset.i, t = state[i]; if (!t) return;
      state[i] = null; h.classList.add('hit');
      if (t === 'bomb') { score = Math.max(0, score - 5); combo = 0; A.sfx.bad(); A.buzz(100); w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake'); $('#m').textContent = '−5 💥'; }
      else { combo++; const p = (t === 'gold' ? 3 : 1) * (combo >= 5 ? 2 : 1); score += p; A.sfx.tone(600 + combo * 40, .08, 'square', .05); A.buzz(15); $('#m').textContent = combo >= 5 ? `Combo ×2! +${p}` : `+${p}`; }
      A.score(score + ' pts');
      A.after(() => h.classList.remove('up', 'hit'), 150);
    });
  } });
})();
