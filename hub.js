/* Arcade do Dragão: lista de jogos e o motor que todos usam */
'use strict';
const Arcade = (() => {
  const $ = s => document.querySelector(s);
  const GAMES = [];
  const CATS = ['Todos', 'Cartas', 'Tabuleiro', 'Quebra-cabeça', 'Ação', 'Reflexo', '2 jogadores'];
  let cat = 'Todos', q = '';
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  /* recordes */
  const KEY = 'arc.v1';
  let SV; try { SV = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { SV = {}; }
  SV.best = SV.best || {}; SV.diff = SV.diff || {}; if (SV.sound === undefined) SV.sound = true;
  /* dificuldade: escolhida antes de começar. Jogos que já têm a sua própria escolha ficam de fora */
  const DIFF = [['facil', 'Fácil', '🟢', 'Para relaxar e aprender'], ['medio', 'Médio', '🟡', 'Equilibrado'], ['dificil', 'Difícil', '🔴', 'Desafio de verdade']];
  const NODIFF = new Set(['voo', 'sudoku', 'rainhas', 'nonograma', 'damas', 'xadrez', 'reversi', 'mancala', 'gamao', 'velha', 'spider', 'antiestresse', 'festa', 'yatzy', 'restaum']);
  const hasDiff = g => g && !g.href && !NODIFF.has(g.id);
  const bkey = () => cur.id + (hasDiff(cur) && api.diff !== 'medio' ? '~' + api.diff : '');
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(SV)); } catch (e) {} };

  /* som simples, sem arquivos */
  let AC = null;
  function tone(f, d = .1, type = 'triangle', v = .08, slide = 0) {
    if (!SV.sound) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
      o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + .02);
    } catch (e) {}
  }
  const sfx = {
    tap: () => tone(520, .05), good: () => { tone(660, .08); setTimeout(() => tone(990, .12), 60); },
    bad: () => tone(200, .3, 'sawtooth', .1, -120), win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, .14), i * 80)),
    pop: () => tone(880, .06, 'square', .04), tone
  };
  const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

  /* tudo que um jogo cria fica registrado para ser limpo ao sair */
  let cur = null, subs = [];
  const track = f => subs.push(f);
  function clean() { subs.forEach(f => { try { f(); } catch (e) {} }); subs = []; }

  const api = {
    sfx, buzz,
    score(txt) { $('#gScore').textContent = txt; },
    best() { return SV.best[bkey()]; },
    diff: 'medio', d: 1,
    // guarda recorde; menor = melhor quando lower é true. Devolve true se for recorde novo.
    record(v, lower) { const k = bkey(), b = SV.best[k]; const n = b === undefined || (lower ? v < b : v > b); if (n) { SV.best[k] = v; save(); } return n; },
    over({ title, big, sub, value, lower }) {
      const rec = value !== undefined ? api.record(value, lower) : false;
      $('#oTitle').textContent = title; $('#oBig').textContent = big ?? ''; $('#oSub').textContent = sub || ''; $('#oRec').hidden = !rec;
      $('#over').hidden = false; rec ? sfx.win() : null;
    },
    on(el, ev, fn, opt) { el.addEventListener(ev, fn, opt); track(() => el.removeEventListener(ev, fn, opt)); },
    loop(fn) { let last = performance.now(), id, alive = true; const f = now => { if (!alive) return; const dt = Math.min(.033, (now - last) / 1000); last = now; fn(dt); id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); const stop = () => { alive = false; cancelAnimationFrame(id); }; track(stop); return stop; },
    after(fn, ms) { const id = setTimeout(fn, ms); track(() => clearTimeout(id)); return id; },
    every(fn, ms) { const id = setInterval(fn, ms); track(() => clearInterval(id)); return id; },
    canvas(root) {
      const cv = document.createElement('canvas'); root.appendChild(cv);
      const DPR = Math.min(2, window.devicePixelRatio || 1), W = root.clientWidth, H = root.clientHeight;
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
      const cx = cv.getContext('2d'); cx.setTransform(DPR, 0, 0, DPR, 0, 0);
      return { cv, cx, W, H };
    },
    // deslizar o dedo: chama fn com {x,y} da direção
    swipe(el, fn) {
      let sx = 0, sy = 0, on = false;
      api.on(el, 'pointerdown', e => { on = true; sx = e.clientX; sy = e.clientY; });
      api.on(el, 'pointermove', e => { if (!on) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.hypot(dx, dy) > 24) { fn(Math.abs(dx) > Math.abs(dy) ? { x: Math.sign(dx), y: 0 } : { x: 0, y: Math.sign(dy) }); sx = e.clientX; sy = e.clientY; } });
      api.on(window, 'pointerup', () => { on = false; });
      api.on(window, 'keydown', e => { const m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (m) { fn({ x: m[0], y: m[1] }); e.preventDefault(); } });
    },
    el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; },
    toast(s) { toast(s); },
    rnd: (a, b) => a + Math.random() * (b - a), ri: n => Math.floor(Math.random() * n),
    shuffle: a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  };

  function register(g) { GAMES.push(g); }

  /* telas */
  function renderHub() {
    $('#count').textContent = `${GAMES.length} jogos · sem comerciais`;
    $('#cats').innerHTML = CATS.map(c => `<button data-cat="${c}" aria-pressed="${c === cat}">${c}</button>`).join('');
    const list = GAMES.filter(g => (cat === 'Todos' || g.cat === cat || (cat === '2 jogadores' && g.two)) && (!q || norm(g.name + ' ' + g.desc).includes(norm(q))));
    $('#grid').innerHTML = list.map((g, i) => {
      const b = SV.best[g.id];
      return `<button class="gc" data-g="${g.id}" style="--c:${g.color};animation-delay:${i * 35}ms"><span class="em">${g.emoji}</span><h3>${g.name}</h3><small>${g.desc}</small>${b !== undefined ? `<span class="rec">🏆 ${g.fmt ? g.fmt(b) : b}</span>` : ''}</button>`;
    }).join('') || '<p class="foot">Nenhum jogo encontrado.</p>';
  }
  function open(id, push = true) {
    const g = GAMES.find(x => x.id === id); if (!g) return;
    if (g.href) { location.href = g.href; return; }
    cur = g; $('#hub').hidden = true; $('#play').hidden = false; $('#gTitle').textContent = g.name;
    if (push) history.pushState({ g: id }, '', '#' + id);
    if (hasDiff(g)) pickDiff(); else { api.diff = 'medio'; api.d = 1; run(); }
  }
  function setDiff(k) { api.diff = k; api.d = DIFF.findIndex(x => x[0] === k); const d = DIFF[api.d]; $("#gTitle").innerHTML = `<span class="gt">${cur.name}</span><button class="dchip d${api.d}" id="dchip">${d[2]} ${d[1]}</button>`; }
  function pickDiff() {
    clean(); const st = $('#stage'); st.innerHTML = ''; $('#over').hidden = true; api.score(''); $('#gTitle').textContent = cur.name;
    const last = SV.diff[cur.id] || 'medio', g = cur;
    const p = document.createElement('div'); p.className = 'dpick';
    p.innerHTML = `<div><span class="em">${g.emoji}</span><h4>${g.name}</h4><p>Escolha a dificuldade</p>${DIFF.map(([k, n, e, t], i) => `<button data-d="${k}" class="d${i} ${k === last ? 'last' : ''}"><b>${e} ${n}</b><small>${t}</small>${SV.best[g.id + (k === 'medio' ? '' : '~' + k)] !== undefined ? `<i>🏆 ${g.fmt ? g.fmt(SV.best[g.id + (k === 'medio' ? '' : '~' + k)]) : SV.best[g.id + (k === 'medio' ? '' : '~' + k)]}</i>` : ''}</button>`).join('')}</div>`;
    st.appendChild(p);
    p.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; sfx.tap(); SV.diff[g.id] = b.dataset.d; save(); setDiff(b.dataset.d); run(); });
  }
  function run() {
    clean(); const st = $('#stage'); st.innerHTML = ''; $('#over').hidden = true; api.score('');
    try { cur.start(st, api); } catch (e) { console.error(e); toast('Ops, esse jogo deu erro'); }
  }
  function close() { clean(); cur = null; $('#stage').innerHTML = ''; $('#play').hidden = true; $('#hub').hidden = false; renderHub(); window.scrollTo(0, 0); }

  let tt;
  function toast(s) { const t = $('#toast'); t.textContent = s; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 1800); }

  function boot() {
    $('#grid').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) { sfx.tap(); open(b.dataset.g); } });
    $('#search').addEventListener('input', e => { q = e.target.value.trim(); renderHub(); });
    $('#cats').addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (b) { cat = b.dataset.cat; renderHub(); } });
    $('#back').addEventListener('click', () => history.state && history.state.g ? history.back() : close());
    $('#restart').addEventListener('click', () => { sfx.tap(); if (hasDiff(cur) && $('.dpick')) return; run(); });
    $('#gTitle').addEventListener('click', e => { if (e.target.closest('#dchip') && cur) { sfx.tap(); pickDiff(); } });
    $('#again').addEventListener('click', () => { sfx.tap(); run(); });
    $('#leave').addEventListener('click', () => history.state && history.state.g ? history.back() : close());
    window.addEventListener('popstate', () => { if (cur) close(); });
    document.addEventListener('contextmenu', e => { if (cur) e.preventDefault(); });
    renderHub();
    const h = location.hash.slice(1); if (h && GAMES.some(g => g.id === h && !g.href)) { history.replaceState(null, '', location.pathname); open(h); }
    if ('serviceWorker' in navigator) {
      try {
        const had = !!navigator.serviceWorker.controller; let done = false;
        navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !done && !cur) { done = true; location.reload(); } });
        navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') r.update().catch(() => {}); })).catch(() => {});
      } catch (e) {}
    }
  }
  return { register, boot, api };
})();
