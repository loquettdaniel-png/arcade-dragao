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
  SV.best = SV.best || {}; SV.diff = SV.diff || {}; if (SV.sound === undefined) SV.sound = true; if (SV.vib === undefined) SV.vib = true; SV.recent = SV.recent || [];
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
  const buzz = ms => { if (!SV.vib) return; try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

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
      $('#oIc').style.setProperty('--c', cur.color); $('#oIc').innerHTML = `<em>${cur.emoji}</em>`;
      const bv = SV.best[bkey()]; $('#oBest').textContent = !rec && bv !== undefined ? `Seu recorde: ${cur.fmt ? cur.fmt(bv) : bv}` : ''; $('#oBest').hidden = rec || bv === undefined;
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
  const ic = (g, c = '') => `<span class="ic ${c}" style="--c:${g.color}"><em>${g.emoji}</em></span>`;
  const fmtB = (g, b) => g.fmt ? g.fmt(b) : b;
  const FEAT = [['truco', 'Truco paulista com dupla, zap e mão de onze'], ['sinuca', 'Mesa realista com física de verdade'], ['corrida', 'Acelere numa pista 3D cheia de curvas'], ['xadrez', 'O clássico dos clássicos contra o dragão'], ['boliche', 'Strike! Dez frames com pontuação oficial'], ['mahjong', 'Ache os pares nas três camadas']];
  const SECS = ['Cartas', 'Tabuleiro', 'Quebra-cabeça', 'Ação', 'Reflexo'];
  let heroT = null;
  const tile = (g, a = 'data-g') => `<button class="tl" ${a}="${g.id}">${ic(g)}<b>${g.name}</b><small>${g.desc}</small></button>`;
  const item = (g, i) => { const b = SV.best[g.id]; return `<button class="li" data-g="${g.id}" style="animation-delay:${Math.min(i, 14) * 25}ms">${ic(g)}<span class="lt"><b>${g.name}</b><small>${g.desc}</small>${b !== undefined ? `<em>🏆 ${fmtB(g, b)}</em>` : ''}</span><span class="go">Jogar</span></button>`; };
  const section = (title, games, a, more) => `<section class="sec"><div class="sh2"><h2>${title}</h2>${more ? `<button data-more="${more}">Ver todos <span>${games.length}</span></button>` : ''}</div><div class="row">${games.map(g => tile(g, a)).join('')}</div></section>`;
  function renderHub() {
    $('#count').textContent = `Versão 2.0 · ${GAMES.length} jogos · Seus recordes ficam salvos neste aparelho`;
    $('#cats').innerHTML = CATS.map(c => `<button data-cat="${c}" aria-pressed="${c === cat}">${c}</button>`).join('');
    clearInterval(heroT);
    const byId = id => GAMES.find(g => g.id === id);
    if (cat === 'Todos' && !q) {
      const feat = FEAT.map(([id, t]) => [byId(id), t]).filter(x => x[0]);
      const rec = SV.recent.map(byId).filter(Boolean);
      $('#grid').innerHTML = `<section class="hero"><div class="hs" id="hs">${feat.map(([g, t]) => `<button class="hc" data-h="${g.id}" style="--c:${g.color}"><span class="hart"><em>${g.emoji}</em></span><span class="htx"><small>Em destaque · ${g.cat}</small><b>${g.name}</b><span>${t}</span><i>Jogar agora</i></span></button>`).join('')}</div><div class="dots" id="dots">${feat.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div></section>`
        + (rec.length ? section('Continue jogando', rec, 'data-h') : '')
        + SECS.map(c => section(c, GAMES.filter(g => g.cat === c), 'data-g', c)).join('')
        + section('Para jogar em 2', GAMES.filter(g => g.two), 'data-h', '2 jogadores');
      const hs = $('#hs'), dots = [...$('#dots').children]; let hi = 0;
      hs.addEventListener('scroll', () => { const i = Math.round(hs.scrollLeft / hs.clientWidth); if (i !== hi) { hi = i; dots.forEach((d, k) => d.classList.toggle('on', k === i)); } }, { passive: true });
      let touched = 0; hs.addEventListener('pointerdown', () => touched = Date.now());
      heroT = setInterval(() => { if (cur || Date.now() - touched < 8000 || document.hidden) return; hs.scrollTo({ left: ((hi + 1) % feat.length) * hs.clientWidth, behavior: 'smooth' }); }, 5000);
      return;
    }
    const list = GAMES.filter(g => (cat === 'Todos' || g.cat === cat || (cat === '2 jogadores' && g.two)) && (!q || norm(g.name + ' ' + g.desc + ' ' + g.cat).includes(norm(q))));
    $('#grid').innerHTML = `<div class="lh">${q ? `Resultados para “${q.replace(/[<>&]/g, '')}”` : cat}<span>${list.length} ${list.length === 1 ? 'jogo' : 'jogos'}</span></div><div class="list">${list.map(item).join('')}</div>` + (list.length ? '' : '<p class="empty">Nenhum jogo encontrado.<br><small>Tente outro nome.</small></p>');
  }
  function open(id, push = true) {
    const g = GAMES.find(x => x.id === id); if (!g) return;
    if (g.href) { location.href = g.href; return; }
    cur = g; SV.recent = [id, ...SV.recent.filter(x => x !== id)].slice(0, 10); save(); $('#hub').hidden = true; $('#play').hidden = false; $('#gTitle').textContent = g.name;
    if (push) history.pushState({ g: id }, '', '#' + id);
    if (hasDiff(g)) pickDiff(); else { api.diff = 'medio'; api.d = 1; run(); }
  }
  function setDiff(k) { api.diff = k; api.d = DIFF.findIndex(x => x[0] === k); const d = DIFF[api.d]; $("#gTitle").innerHTML = `<span class="gt">${cur.name}</span><button class="dchip d${api.d}" id="dchip">${d[2]} ${d[1]}</button>`; }
  function pickDiff() {
    clean(); const st = $('#stage'); st.innerHTML = ''; $('#over').hidden = true; api.score(''); $('#gTitle').textContent = cur.name;
    const last = SV.diff[cur.id] || 'medio', g = cur;
    const p = document.createElement('div'); p.className = 'dpick';
    p.innerHTML = `<div>${ic(g, 'big')}<h4>${g.name}</h4><p>${g.desc}</p><p class="ds">Escolha a dificuldade</p>${DIFF.map(([k, n, e, t], i) => `<button data-d="${k}" class="d${i} ${k === last ? 'last' : ''}"><b>${e} ${n}</b><small>${t}</small>${SV.best[g.id + (k === 'medio' ? '' : '~' + k)] !== undefined ? `<i>🏆 ${g.fmt ? g.fmt(SV.best[g.id + (k === 'medio' ? '' : '~' + k)]) : SV.best[g.id + (k === 'medio' ? '' : '~' + k)]}</i>` : ''}</button>`).join('')}</div>`;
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
    $('#grid').addEventListener('click', e => { const m = e.target.closest('[data-more]'); if (m) { sfx.tap(); cat = m.dataset.more; renderHub(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; } const b = e.target.closest('[data-g],[data-h]'); if (b) { sfx.tap(); open(b.dataset.g || b.dataset.h); } });
    const sh = $('#sheet'), oS = $('#optSound'), oV = $('#optVib');
    $('#cfg').addEventListener('click', () => { oS.checked = SV.sound; oV.checked = SV.vib; $('#aboutN').textContent = `Versão 2.0 · ${GAMES.length} jogos · Sem anúncios`; sh.hidden = false; sfx.tap(); });
    oS.addEventListener('change', () => { SV.sound = oS.checked; save(); sfx.tap(); });
    oV.addEventListener('change', () => { SV.vib = oV.checked; save(); buzz(30); });
    $('#optReset').addEventListener('click', () => { if (confirm('Apagar todos os recordes? Isso não pode ser desfeito.')) { SV.best = {}; SV.recent = []; save(); renderHub(); toast('Recordes apagados'); } });
    sh.addEventListener('click', e => { if (e.target === sh || e.target.id === 'sheetOk') sh.hidden = true; });
    setTimeout(() => { const s = $('#splash'); if (s) { s.classList.add('out'); setTimeout(() => s.remove(), 500); } }, 900);
    $('#search').addEventListener('input', e => { q = e.target.value.trim(); renderHub(); });
    $('#cats').addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (b) { sfx.tap(); cat = b.dataset.cat; renderHub(); b.scrollIntoView && $(`[data-cat="${cat}"]`).scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } });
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
