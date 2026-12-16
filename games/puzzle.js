/* Quebra-cabeças: Memória, Deslizante, Forca */
'use strict';
(() => {
const R = Arcade.register;
const css = document.createElement('style');
css.textContent = `
.mem{display:grid;grid-template-columns:repeat(4,1fr);gap:9px;width:min(380px,92vw)}
.card{aspect-ratio:3/4;perspective:600px;padding:0}
.card .in{position:relative;width:100%;height:100%;transition:transform .35s;transform-style:preserve-3d}
.card.up .in,.card.ok .in{transform:rotateY(180deg)}
.card .f,.card .b{position:absolute;inset:0;border-radius:14px;display:grid;place-items:center;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.card .f{background:linear-gradient(150deg,#5b3fb0,#2c1f63);box-shadow:inset 0 0 0 2px rgba(217,178,90,.5)}
.card .f::after{content:"";width:46%;height:46%;background:url(icons/dragon.svg) center/contain no-repeat;opacity:.85}
.card .b{background:#fff8e6;transform:rotateY(180deg);font-size:min(10vw,40px)}
.card.ok .b{background:#d8f8e4;box-shadow:0 0 0 3px #3ddc97}
.slide{position:relative;width:min(360px,90vw);aspect-ratio:1;border-radius:18px;background:#120d22;padding:6px;box-shadow:0 0 0 3px rgba(217,178,90,.4)}
.slide button{position:absolute;border-radius:12px;font:800 min(8vw,32px) Cinzel,serif;color:#2a1a04;background:linear-gradient(160deg,#fbe7a6,#d9b25a 70%,#b8892c);box-shadow:inset 0 -4px 0 rgba(0,0,0,.2);transition:left .12s,top .12s}
.slide button.ok{background:linear-gradient(160deg,#c8f7da,#3ddc97 70%,#24a46b)}
.hang svg{width:150px;height:150px;stroke:#f3dc98;stroke-width:5;fill:none;stroke-linecap:round}
.word{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;font:800 28px Cinzel,serif;min-height:44px}
.word span{width:28px;border-bottom:3px solid #d9b25a;text-align:center}
.word span.sp{border:0}
.word span.miss{color:#ff6b8a}
.kb{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;width:min(400px,94vw)}
.kb button{height:46px;border-radius:10px;background:rgba(255,255,255,.1);font:800 17px Inter}
.kb button.y{background:#2f9e5e}.kb button.n{background:rgba(255,255,255,.03);color:#5e5680}
.hint{color:#a99fc8;font-weight:700;font-size:14px;text-transform:uppercase;letter-spacing:.12em}
`;
document.head.appendChild(css);

/* ---------- Memória ---------- */
const POOL = ['🐉', '🔥', '💎', '👑', '🗡️', '🛡️', '🏰', '⭐', '🌙', '🍄', '🦄', '🧙', '🪙', '🐺', '🦅', '🌋'];
R({ id: 'memoria', name: 'Memória', emoji: '🃏', color: '#5b3fb0', cat: 'Quebra-cabeça', desc: 'Ache os pares', fmt: v => v + (v === 1 ? ' jogada' : ' jogadas'),
  start(root, A) {
    const w = A.el('div', 'g-wrap'); root.appendChild(w);
    const pairs = A.shuffle(POOL.slice()).slice(0, [6, 10, 15][A.d]), deck = A.shuffle([...pairs, ...pairs]);
    w.innerHTML = `<div class="mem" style="grid-template-columns:repeat(${[4, 4, 5][A.d]},1fr)">${deck.map((e, i) => `<button class="card" data-i="${i}"><div class="in"><div class="f"></div><div class="b">${e}</div></div></button>`).join('')}</div>`;
    const cards = [...w.querySelectorAll('.card')]; let open = [], moves = 0, found = 0, lock = false;
    A.score('0 jogadas');
    A.on(w, 'click', e => {
      const c = e.target.closest('.card'); if (!c || lock || c.classList.contains('up') || c.classList.contains('ok')) return;
      c.classList.add('up'); A.sfx.tap(); open.push(c);
      if (open.length < 2) return;
      moves++; A.score(moves + (moves === 1 ? ' jogada' : ' jogadas')); const [a, b] = open; open = [];
      if (deck[a.dataset.i] === deck[b.dataset.i]) { A.after(() => { a.classList.add('ok'); b.classList.add('ok'); A.sfx.good(); }, 250); if (++found === pairs.length) A.after(() => A.over({ title: 'Você achou tudo! 🎉', big: moves, sub: 'jogadas', value: moves, lower: true }), 800); }
      else { lock = true; A.after(() => { a.classList.remove('up'); b.classList.remove('up'); lock = false; }, 750); }
    });
  } });

/* ---------- Deslizante ---------- */
R({ id: 'desliza', name: 'Deslizante', emoji: '🔢', color: '#b8862b', cat: 'Quebra-cabeça', desc: 'Ponha em ordem', fmt: v => v + ' movimentos',
  start(root, A) {
    const w = A.el('div', 'g-wrap'); root.appendChild(w);
    const N = [3, 4, 5][A.d]; let t = [...Array(N * N - 1).keys()].map(i => i + 1).concat(0), moves = 0, done = false;
    const nbs = i => { const r = Math.floor(i / N), c = i % N, o = []; if (r) o.push(i - N); if (r < N - 1) o.push(i + N); if (c) o.push(i - 1); if (c < N - 1) o.push(i + 1); return o; };
    let e = t.indexOf(0), prev = -1;
    for (let k = 0; k < 250; k++) { const opts = nbs(e).filter(x => x !== prev); const j = opts[A.ri(opts.length)]; [t[e], t[j]] = [t[j], t[e]]; prev = e; e = j; }
    w.innerHTML = `<p class="hint">Deixe de 1 a 15 em ordem</p><div class="slide" id="b"></div>`;
    const b = w.querySelector('#b'); const btns = {};
    for (let v = 1; v < N * N; v++) { const x = A.el('button', '', v); x.dataset.v = v; b.appendChild(x); btns[v] = x; }
    const paint = () => { const s = `calc((100% - 12px) / ${N})`; t.forEach((v, i) => { if (!v) return; const x = btns[v]; x.style.width = x.style.height = `calc(${s} - 6px)`; x.style.left = `calc(6px + ${s} * ${i % N} + 3px)`; x.style.top = `calc(6px + ${s} * ${Math.floor(i / N)} + 3px)`; x.classList.toggle('ok', v === i + 1); }); A.score(moves + ' movimentos'); };
    A.on(b, 'click', ev => {
      const x = ev.target.closest('[data-v]'); if (!x || done) return;
      const i = t.indexOf(+x.dataset.v), z = t.indexOf(0), r = Math.floor(i / N), c = i % N, zr = Math.floor(z / N), zc = z % N;
      if (r !== zr && c !== zc) return;
      const step = r === zr ? (zc > c ? -1 : 1) : (zr > r ? -N : N);
      for (let k = z; k !== i; k += step) { t[k] = t[k + step]; } t[i] = 0;
      moves++; A.sfx.tap(); paint();
      if (t.every((v, k) => k === N * N - 1 ? v === 0 : v === k + 1)) { done = true; A.after(() => A.over({ title: 'Resolvido! 🎉', big: moves, sub: 'movimentos', value: moves, lower: true }), 400); }
    });
    paint();
  } });

/* ---------- Forca ---------- */
const WORDS = {
  'Animais': ['ELEFANTE', 'GIRAFA', 'CROCODILO', 'PINGUIM', 'TUBARAO', 'BORBOLETA', 'CAMALEAO', 'TARTARUGA', 'CANGURU', 'JACARE', 'PAPAGAIO', 'GOLFINHO', 'ESQUILO', 'CORUJA', 'ONCA PINTADA', 'TAMANDUA'],
  'Frutas': ['ABACAXI', 'MELANCIA', 'MORANGO', 'MARACUJA', 'JABUTICABA', 'GOIABA', 'FRAMBOESA', 'ABACATE', 'TANGERINA', 'CARAMBOLA', 'PITANGA', 'ACEROLA'],
  'Países': ['ARGENTINA', 'JAPAO', 'PORTUGAL', 'AUSTRALIA', 'CANADA', 'EGITO', 'MEXICO', 'ALEMANHA', 'NORUEGA', 'MARROCOS', 'COREIA DO SUL', 'ESTADOS UNIDOS'],
  'Objetos': ['GUARDA CHUVA', 'TELESCOPIO', 'CELULAR', 'MOCHILA', 'LANTERNA', 'TESOURA', 'CHUVEIRO', 'TRAVESSEIRO', 'BICICLETA', 'COMPUTADOR', 'GELADEIRA', 'VENTILADOR'],
  'Esportes': ['FUTEBOL', 'BASQUETE', 'VOLEIBOL', 'NATACAO', 'SKATE', 'SURFE', 'JUDO', 'HANDEBOL', 'CICLISMO', 'ATLETISMO', 'TENIS DE MESA']
};
R({ id: 'forca', name: 'Forca', emoji: '🔤', color: '#c04848', cat: 'Quebra-cabeça', desc: 'Adivinhe a palavra', fmt: v => v + ' seguidas',
  start(root, A) {
    const w = A.el('div', 'g-wrap'); root.appendChild(w);
    let streak = 0; const LIM = [9, 6, 4][A.d];
    const PARTS = ['<circle cx="100" cy="52" r="13"/>', '<path d="M100 65v35"/>', '<path d="M100 74l-16 14"/>', '<path d="M100 74l16 14"/>', '<path d="M100 100l-14 22"/>', '<path d="M100 100l14 22"/>'];
    const round = () => {
      const cats = Object.keys(WORDS), cat = cats[A.ri(cats.length)], word = WORDS[cat][A.ri(WORDS[cat].length)];
      const got = new Set(), miss = new Set(); let over = false;
      w.innerHTML = `<p class="hint">${cat}</p><div class="hang"><svg viewBox="0 0 150 150"><path d="M20 140h70M40 140V12h60v26"/><g id="p"></g></svg></div><div class="word" id="wd"></div><div class="msg" id="m"></div><div class="kb" id="kb">${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => `<button data-l="${l}">${l}</button>`).join('')}</div>`;
      const $ = s => w.querySelector(s);
      const paint = (reveal) => { $('#wd').innerHTML = word.split('').map(ch => ch === ' ' ? '<span class="sp"></span>' : `<span class="${reveal && !got.has(ch) ? 'miss' : ''}">${got.has(ch) || reveal ? ch : ''}</span>`).join(''); $('#p').innerHTML = PARTS.slice(0, Math.ceil(miss.size * 6 / LIM)).join(''); A.score(`❤️ ${6 - miss.size} · 🔥 ${streak}`); };
      paint();
      A.on($('#kb'), 'click', e => {
        const b = e.target.closest('[data-l]'); if (!b || over || b.disabled) return; const l = b.dataset.l; b.disabled = true;
        if (word.includes(l)) { got.add(l); b.className = 'y'; A.sfx.pop(); } else { miss.add(l); b.className = 'n'; A.sfx.bad(); A.buzz(30); }
        paint();
        if (word.split('').every(ch => ch === ' ' || got.has(ch))) { over = true; streak++; A.record(streak); A.sfx.win(); $('#m').textContent = `Acertou! 🎉 ${streak} seguida${streak > 1 ? 's' : ''}`; A.after(round, 1600); }
        else if (miss.size >= LIM) { over = true; paint(true); const s = streak; streak = 0; A.after(() => A.over({ title: 'Enforcado!', big: word, value: s, sub: s ? `Você acertou ${s} seguida${s > 1 ? 's' : ''}` : 'Tente de novo!' }), 900); }
      });
    };
    round();
  } });
})();
