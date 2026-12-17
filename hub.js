/* Arcade do Dragão: lista de jogos e o motor que todos usam */
'use strict';
const Arcade = (() => {
  const $ = s => document.querySelector(s);
  const GAMES = [];
  const CATS = ['Todos', 'Criados por mim', 'Cartas', 'Tabuleiro', 'Quebra-cabeça', 'Ação', 'Reflexo', '2 jogadores'];
  let cat = 'Todos', q = '';
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  /* recordes */
  const KEY = 'arc.v1';
  let SV; try { SV = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { SV = {}; }
  SV.best = SV.best || {}; SV.diff = SV.diff || {}; if (SV.sound === undefined) SV.sound = true; if (SV.vib === undefined) SV.vib = true; SV.recent = SV.recent || []; SV.drg = SV.drg || {};
  /* dificuldade: escolhida antes de começar. Jogos que já têm a sua própria escolha ficam de fora */
  const DIFF = [['facil', 'Fácil', '🟢', 'Para relaxar e aprender'], ['medio', 'Médio', '🟡', 'Equilibrado'], ['dificil', 'Difícil', '🔴', 'Desafio de verdade']];
  /* modos: contra o dragão (com dificuldade) ou 2 jogadores */
  const NOPICK = new Set(['voo', 'festa', 'antiestresse']);
  // jogos com adversário de verdade e modo de 2 pessoas no mesmo celular
  const VS = new Set(['velha', 'lig4', 'damas', 'xadrez', 'reversi', 'mancala', 'ludo', 'pontinhos', 'trilha', 'cinco', 'futebol', 'hoquei', 'pong', 'sinuca', 'gamao', 'truco', 'domino', 'naval', 'onca', 'tanques', 'hex', 'palitos']);
  // jogos contra robôs: 2 jogadores vira um duelo (cada um joga a sua partida)
  const WINONLY = new Set(['copas', 'espadas', 'oito', 'mico']);
  // meta do dragão nos jogos de um jogador: [fácil, médio, difícil], tipo (hi = mais é melhor, lo = menos, t = tempo)
  const DRG = { cobra: [8, 12, 15, 'hi'], tijolos: [150, 250, 300, 'hi'], torre: [8, 12, 14, 'hi'], cores: [5, 7, 8, 'hi'], goblin: [25, 35, 40, 'hi'], memoria: [12, 20, 32, 'lo'], desliza: [40, 120, 300, 'lo'], forca: [3, 3, 2, 'hi'], minas: [60, 110, 200, 't'],
    paciencia: [360, 330, 400, 't'], spider: [600, 600, 600, 't'], spiderette: [300, 450, 700, 't'], freecell: [420, 360, 420, 't'], vinteum: [3000, 1600, 900, 'hi'], piramide: [240, 220, 220, 't'], trespicos: [300, 350, 350, 'hi'], restaum: [5, 3, 2, 'lo'], mahjong: [300, 260, 300, 't'],
    hanoi: [20, 40, 160, 'lo'], senha: [6, 6, 7, 'lo'], xpuzzle: [3, 4, 5, 'hi'], yatzy: [150, 170, 190, 'hi'], sudoku: [600, 600, 600, 't'], dardos: [250, 320, 380, 'hi'], arco: [50, 65, 75, 'hi'], blocos: [400, 500, 600, 'hi'], madeira: [400, 500, 600, 'hi'],
    fusao: [800, 1200, 1600, 'hi'], corrida: [2000, 3000, 3500, 'hi'], cobras: [40, 55, 70, 'hi'], basquete: [16, 20, 22, 'hi'], boliche: [80, 100, 120, 'hi'], minigolfe: [32, 27, 24, 'lo'], luzes: [40, 60, 90, 't'],
    sapo: [15, 25, 35, 'hi'], foguete: [3, 5, 7, 'hi'], pizza: [8, 10, 12, 'hi'], frutas: [25, 40, 55, 'hi'], corda: [150, 250, 350, 'hi'], ritmo: [4000, 7000, 9000, 'hi'], castelo: [25, 40, 55, 'hi'], pesca: [250, 400, 550, 'hi'], orbita: [12, 20, 28, 'hi'],
    bolhas: [500, 800, 1100, 'hi'], nave: [1500, 2500, 3500, 'hi'], termo: [5, 4, 4, 'lo'],
    robo: [150, 250, 350, 'hi'], abelha: [15, 25, 35, 'hi'], vulcao: [80, 140, 200, 'hi'], mergulho: [12, 20, 28, 'hi'], trem: [10, 15, 20, 'hi'], cruzamento: [30, 45, 60, 'hi'], cometa: [8, 12, 16, 'hi'], bombeiro: [12, 18, 24, 'hi'], balao: [150, 220, 300, 'hi'],
    maior: [8, 7, 6, 'hi'], corte: [30, 45, 60, 'hi'], toupeira: [35, 45, 55, 'hi'], pinball: [2000, 3500, 5000, 'hi'], contas: [18, 22, 26, 'hi'] };
  const LVT = [90, 75, 60, 't']; // jogos de níveis: tempo para resolver um nível
  const hasDiff = g => g && !g.href && !NOPICK.has(g.id);
  const kind = g => VS.has(g.id) ? 'vs' : WINONLY.has(g.id) ? 'win' : 'solo';
  const bkey = () => cur.id + (hasDiff(cur) && api.diff !== 'medio' ? '~' + api.diff : '');
  const fmtS = t => { t = Math.round(t); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
  let CH = null; // desafio em andamento: {kind:'dragon'|'duel', ...}
  const MR = Math.random;
  const seeded = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const drgSpec = g => DRG[g.id] || LVT;
  const drgTarget = (g, d) => { const sp = drgSpec(g), k = g.id + '~' + d, v = SV.drg[k]; return v !== undefined ? v : sp[d]; };
  const drgFmt = (g, v) => { const t = drgSpec(g)[3]; return t === 't' ? fmtS(v) : g.fmt && DRG[g.id] ? g.fmt(v) : v; };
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
    diff: 'medio', d: 1, mode: 'cpu',
    // guarda recorde; menor = melhor quando lower é true. Devolve true se for recorde novo.
    record(v, lower) { if (CH && CH.kind === 'duel') return false; const k = bkey(), b = SV.best[k]; const n = b === undefined || (lower ? v < b : v > b); if (n) { SV.best[k] = v; save(); } return n; },
    over(o) {
      if (CH && !o._hub) return challengeOver(o);
      const { title, big, sub, value, lower } = o;
      const rec = value !== undefined && !o.norec ? api.record(value, lower) : false;
      $('#oTitle').textContent = title; $('#oBig').textContent = big ?? ''; $('#oSub').textContent = sub || ''; $('#oRec').hidden = !rec;
      $('#oIc').style.setProperty('--c', cur.color); $('#oIc').innerHTML = `<em>${o.icon || cur.emoji}</em>`;
      const bv = SV.best[bkey()]; $('#oBest').textContent = o.best || (!rec && bv !== undefined && !CH ? `Seu recorde: ${cur.fmt ? cur.fmt(bv) : bv}` : ''); $('#oBest').hidden = !$('#oBest').textContent;
      $('#again').textContent = o.again || 'Jogar de novo'; againFn = o.againFn || null;
      $('#over').hidden = false; rec || o.cheer ? sfx.win() : null;
      const ov = $('#over'); ov.querySelectorAll('.cf').forEach(x => x.remove()); if (rec || o.cheer || isWin(o)) { const cf = document.createElement('div'); cf.className = 'cf'; const C = ['#ffd23f', '#ff5d73', '#3ddc97', '#4cc9f0', '#b07cff', '#ff9f43'];
        cf.innerHTML = Array.from({ length: 46 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${C[i % 6]};animation-delay:${Math.random() * .6}s;animation-duration:${1.8 + Math.random() * 1.4}s;--r:${Math.random() * 720 - 360}deg;--x:${Math.random() * 120 - 60}px;width:${6 + Math.random() * 6}px;height:${8 + Math.random() * 8}px"></i>`).join(''); ov.appendChild(cf); setTimeout(() => cf.remove(), 4000); }
    },
    // cortina de passar o celular (jogos com cartas escondidas a 2)
    pass(who, cb, sub) {
      const st = $('#stage'); const p = document.createElement('div'); p.className = 'dpick turn pass';
      p.innerHTML = `<div><span class="ic big" style="--c:${/2/.test(who) ? '#e8475f' : '#4c7cf0'}"><em>${/2/.test(who) ? '2️⃣' : '1️⃣'}</em></span><h4>Vez do ${who}</h4><p>${sub || 'Não deixe o outro jogador ver as suas peças!'}</p><p class="ds">Passe o celular</p><button class="go2"><b>Estou pronto ▸</b></button></div>`;
      st.appendChild(p); const k = () => { p.remove(); cb && cb(); }; p.querySelector('button').onclick = () => { sfx.tap(); k(); };
      track(() => p.remove());
    },
    // jogos de níveis avisam quando o nível foi resolvido; num desafio a partida termina aí
    solved() { if (!CH || CH.done) return false; const t = (performance.now() - CH.t0) / 1000; challengeOver({ value: Math.round(t), lower: true, big: fmtS(t), timed: true }); return true; },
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
  const FEAT = [['pinball', 'Novo! Flippers, bumpers e multiplicador'], ['robo', 'Criado por Daniel: corra, pule e pegue engrenagens'], ['pizza', 'Criado por Daniel: monte as pizzas dos clientes'], ['onca', 'Jogo da Onça: o clássico indígena brasileiro'], ['truco', 'Truco paulista com dupla, zap e mão de onze'], ['sinuca', 'Mesa realista com física de verdade'], ['corrida', 'Acelere numa pista 3D cheia de curvas'], ['xadrez', 'O clássico dos clássicos contra o dragão'], ['boliche', 'Strike! Dez frames com pontuação oficial'], ['mahjong', 'Ache os pares nas três camadas']];
  const SECS = ['Criados por mim', 'Cartas', 'Tabuleiro', 'Quebra-cabeça', 'Ação', 'Reflexo'];
  let heroT = null;
  const NEW = new Set(['robo', 'abelha', 'vulcao', 'mergulho', 'trem', 'cruzamento', 'cometa', 'bombeiro', 'balao', 'pintor', 'mico', 'maior', 'hex', 'palitos', 'binario', 'canos', 'corte', 'toupeira', 'pinball', 'contas']);
  const tile = (g, a = 'data-g') => `<button class="tl" ${a}="${g.id}">${NEW.has(g.id) ? '<i class="nw">NOVO</i>' : ''}${ic(g)}<b>${g.name}</b><small>${g.desc}</small></button>`;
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
        + SECS.map(c => section(c, GAMES.filter(g => g.cat === c).sort((a, z) => NEW.has(z.id) - NEW.has(a.id)), 'data-g', c)).join('')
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
    CH = null; api.mode = 'cpu'; if (hasDiff(g)) pickDiff(); else { api.diff = 'medio'; api.d = 1; run(); }
  }
  let againFn = null;
  function setDiff(k) { api.diff = k; api.d = DIFF.findIndex(x => x[0] === k); const d = DIFF[api.d]; const lab = api.mode === '2p' ? '👥 2J' : `${d[2]} ${d[1]}`; $("#gTitle").innerHTML = `<span class="gt">${cur.name}</span><button class="dchip d${api.mode === '2p' ? 3 : api.d}" id="dchip">${lab}</button>`; }
  const isWin = o => o.win !== undefined ? o.win : /^(Você venceu|Vocês venceram|Vitória)/.test(o.title || '');
  // resultado comparável de uma partida
  function resultOf(o) {
    if (kind(cur) === 'win') { const w = isWin(o); return { v: w ? 1 : 0, lower: false, txt: w ? 'Venceu 🏆' : 'Perdeu' }; }
    if (o.value === undefined || o.value === null) return { v: null, txt: 'Não completou' };
    const sp = drgSpec(cur), t = o.timed || sp[3] === 't';
    return { v: o.value, lower: !!o.lower, txt: t ? fmtS(o.value) : cur.fmt && !o.timed ? cur.fmt(o.value) : String(o.big ?? o.value) };
  }
  const beats = (a, b) => a.v === null ? (b.v === null ? 0 : -1) : b.v === null ? 1 : a.v === b.v ? 0 : ((a.lower ? a.v < b.v : a.v > b.v) ? 1 : -1);
  function challengeOver(o) {
    if (CH.done) return; CH.done = true;
    const r = resultOf(o);
    if (CH.kind === 'dragon') {
      if (r.v !== null && !o.timed) api.record(r.v, r.lower);
      const tg = { v: CH.target, lower: CH.lower }, w = beats(r, tg) > 0, tie = beats(r, tg) === 0;
      const k = cur.id + '~' + api.diff; SV.drg[k] = Math.max(1, Math.round(CH.target * (w ? (CH.lower ? .9 : 1.12) : (CH.lower ? 1.08 : .92)))); save();
      api.over({ _hub: 1, title: w ? 'Você venceu o Dragão! 🏆' : tie ? 'Empate com o Dragão!' : 'O Dragão venceu 🐉', icon: w ? '🏆' : '🐉', big: r.txt, sub: `Você: ${r.txt} · Dragão: ${drgFmt(cur, CH.target)}`, best: w ? '🐉 O dragão vai treinar e voltar mais forte!' : '🐉 Na próxima o dragão pega mais leve', cheer: w });
      if (!w) sfx.bad();
      return;
    }
    CH.res[CH.p - 1] = r;
    if (CH.p === 1) { api.over({ _hub: 1, title: 'Jogador 1 terminou!', icon: '1️⃣', big: r.txt, sub: 'Agora é a vez do Jogador 2', again: 'Vez do Jogador 2 ▸', againFn: () => { CH.p = 2; turnCard(); } }); return; }
    const [a, b] = CH.res, c = beats(a, b);
    api.over({ _hub: 1, title: c === 0 ? 'Empate! 🤝' : `Jogador ${c > 0 ? 1 : 2} venceu! 🏆`, icon: c === 0 ? '🤝' : '🏆', big: c === 0 ? '=' : `J${c > 0 ? 1 : 2}`, sub: `Jogador 1: ${a.txt} · Jogador 2: ${b.txt}`, again: 'Jogar de novo', againFn: startDuel, cheer: true });
  }
  function turnCard() {
    clean(); Math.random = MR; const st = $('#stage'); st.innerHTML = ''; $('#over').hidden = true; api.score('');
    const p = document.createElement('div'); p.className = 'dpick turn';
    const same = kind(cur) === 'solo' ? 'Os dois jogam a mesma partida.' : 'Cada um joga uma partida contra os robôs.';
    p.innerHTML = `<div><span class="ic big" style="--c:${CH.p === 1 ? '#4c7cf0' : '#e8475f'}"><em>${CH.p === 1 ? '1️⃣' : '2️⃣'}</em></span><h4>Vez do Jogador ${CH.p}</h4><p>${CH.p === 1 ? `${same} Quem for melhor vence!` : `O Jogador 1 fez <b>${CH.res[0].txt}</b>. Consegue superar?`}</p><p class="ds">Passe o celular para o Jogador ${CH.p}</p><button class="go2" data-go="1"><b>Começar ▸</b></button></div>`;
    st.appendChild(p); $('#gGoal').hidden = false; $('#gGoal').textContent = `J${CH.p}`;
    p.querySelector('[data-go]').onclick = () => { sfx.tap(); run(); };
  }
  function startDuel() { CH = { kind: 'duel', p: 1, res: [], seed: (MR() * 1e9) | 0 }; turnCard(); }
  function pickDiff() {
    clean(); CH = null; Math.random = MR; const st = $('#stage'); st.innerHTML = ''; $('#over').hidden = true; api.score(''); $('#gTitle').textContent = cur.name; $('#gGoal').hidden = true;
    const last = SV.diff[cur.id] || 'medio', g = cur, kd = kind(g);
    const bestOf = k => SV.best[g.id + (k === 'medio' ? '' : '~' + k)];
    const info = (k, i, t) => kd === 'solo' ? `Meta do dragão: ${drgFmt(g, drgTarget(g, i))}` : t;
    const p2 = kd === 'vs' ? ['Os dois no mesmo celular, um contra o outro'] : ['Cada um joga a sua vez e quem for melhor vence'];
    const p = document.createElement('div'); p.className = 'dpick';
    p.innerHTML = `<div>${ic(g, 'big')}<h4>${g.name}</h4><p>${g.desc}</p><p class="ds">🐉 Contra o Dragão</p>${DIFF.map(([k, n, e, t], i) => `<button data-d="${k}" class="d${i} ${k === last ? 'last' : ''}"><b>${e} ${n}</b><small>${info(k, i, t)}</small>${bestOf(k) !== undefined ? `<i>🏆 ${fmtB(g, bestOf(k))}</i>` : ''}</button>`).join('')}<p class="ds">👥 Com um amigo</p><button data-p2="1" class="d3 ${last === '2p' ? 'last' : ''}"><b>👥 2 jogadores</b><small>${p2[0]}</small></button></div>`;
    st.appendChild(p);
    p.addEventListener('click', e => {
      const b = e.target.closest('[data-d],[data-p2]'); if (!b) return; sfx.tap();
      if (b.dataset.p2) { SV.diff[g.id] = '2p'; save(); api.mode = '2p'; setDiff('medio'); if (kd === 'vs') { CH = null; run(); } else startDuel(); return; }
      SV.diff[g.id] = b.dataset.d; save(); api.mode = 'cpu'; setDiff(b.dataset.d);
      if (kd === 'solo') { const sp = drgSpec(g); CH = { kind: 'dragon', target: drgTarget(g, api.d), lower: sp[3] !== 'hi' }; } else CH = null;
      run();
    });
  }
  function run() {
    clean(); const st = $('#stage'); st.innerHTML = ''; $('#over').hidden = true; api.score(''); st.className = ''; $('#play').style.setProperty('--gc', cur.color);
    if (CH) { CH.done = false; CH.t0 = performance.now(); if (CH.kind === 'dragon') CH.target = drgTarget(cur, api.d); if (CH.kind === 'duel') { Math.random = seeded(CH.seed); $('#gGoal').textContent = `J${CH.p}`; } else $('#gGoal').textContent = `🐉 ${drgFmt(cur, CH.target)}`; $('#gGoal').hidden = false; } else { Math.random = MR; $('#gGoal').hidden = true; }
    try { cur.start(st, api); } catch (e) { console.error(e); toast('Ops, esse jogo deu erro'); }
    if (VS.has(cur.id) && hasDiff(cur)) {
      // o jogo tinha seus próprios botões de modo: escolhe por ele e esconde
      const m = st.querySelector(`[data-m="${api.mode}"]`); if (m) m.click();
      const n = st.querySelector(`[data-n="${api.mode === '2p' ? 2 : 1}"]`); if (n && api.mode === 'cpu') n.click();
      if (m && api.mode === 'cpu') { const l = st.querySelector(`[data-l="${api.diff}"]`); if (l) l.click(); }
      if (m || n) st.className = 'hubmode m' + api.mode;
    }
  }
  function close() { clean(); CH = null; Math.random = MR; cur = null; $('#stage').innerHTML = ''; $('#play').hidden = true; $('#hub').hidden = false; renderHub(); window.scrollTo(0, 0); }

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
    $('#restart').addEventListener('click', () => { sfx.tap(); if (hasDiff(cur) && $('.dpick')) return; if (CH && CH.kind === 'duel') return startDuel(); run(); });
    $('#gTitle').addEventListener('click', e => { if (e.target.closest('#dchip') && cur) { sfx.tap(); pickDiff(); } });
    $('#again').addEventListener('click', () => { sfx.tap(); if (againFn) { const f = againFn; againFn = null; return f(); } if (CH && CH.kind === 'duel') return startDuel(); run(); });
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
