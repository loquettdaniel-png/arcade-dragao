/* Voo do Dragão: segure para voar, desvie das pedras e pegue moedas */
'use strict';
(() => {
const $ = s => document.querySelector(s);
const cv = $('#c'), cx = cv.getContext('2d');
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const TAU = Math.PI * 2;

/* ---------- Salvamento ---------- */
const KEY = 'vd.v1';
const DEF = { best: 0, coins: 0, skin: 'ouro', owned: ['ouro'], up: { magnet: 0, fire: 0, shield: 0 }, sound: true, plays: 0 };
let SV;
try { SV = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY)) || {}); SV.up = Object.assign({}, DEF.up, SV.up); } catch (e) { SV = JSON.parse(JSON.stringify(DEF)); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(SV)); } catch (e) {} };

/* ---------- Dragões ---------- */
const SKINS = [
  { id: 'ouro', name: 'Dourado', price: 0, body: '#d9a93a', belly: '#f6e2a6', wing: '#b8862b', mem: '#e8c46a', dark: '#6e4c10', eye: '#2a1a04', trail: '#f3dc98' },
  { id: 'rubi', name: 'Rubi', price: 300, body: '#d2453f', belly: '#f7c59a', wing: '#9c2a2a', mem: '#e8705f', dark: '#5a1414', eye: '#ffe08a', trail: '#ff9a6b' },
  { id: 'safira', name: 'Safira', price: 600, body: '#3a78d8', belly: '#bfe0ff', wing: '#244f9e', mem: '#6aa6f0', dark: '#122a5a', eye: '#fff', trail: '#9fd2ff' },
  { id: 'esmeralda', name: 'Esmeralda', price: 1000, body: '#2fa56e', belly: '#d4f5c4', wing: '#1d6f4a', mem: '#59c98e', dark: '#0d3b26', eye: '#ffe08a', trail: '#9ff0b8' },
  { id: 'gelo', name: 'Cristal de Gelo', price: 1600, body: '#a9e4f2', belly: '#ffffff', wing: '#6fbcd6', mem: '#d6f6ff', dark: '#2d6d86', eye: '#123', trail: '#e8fbff' },
  { id: 'sombra', name: 'Sombra', price: 2500, body: '#2b2438', belly: '#6d5a91', wing: '#17121f', mem: '#4b3a6b', dark: '#000', eye: '#c77dff', trail: '#b07cff' },
  { id: 'lava', name: 'Lava', price: 4000, body: '#3a2522', belly: '#ff8a3d', wing: '#24130f', mem: '#ff5a1f', dark: '#120806', eye: '#ffd23f', trail: '#ff7a2a' },
  { id: 'real', name: 'Imperador', price: 7500, body: '#f4f1ea', belly: '#f3dc98', wing: '#d9b25a', mem: '#fff4cf', dark: '#8a6210', eye: '#7a1fa2', trail: '#ffe9a8' }
];
const skin = () => SKINS.find(s => s.id === SV.skin) || SKINS[0];
const UPS = [
  { id: 'magnet', name: 'Ímã', icon: '🧲', max: 5, base: 150, desc: l => `Puxa moedas por ${6 + l * 2}s` },
  { id: 'fire', name: 'Bafo de Fogo', icon: '🔥', max: 5, base: 200, desc: l => `Fogo dura ${(4 + l * 1.5).toFixed(1).replace('.0', '')}s` },
  { id: 'shield', name: 'Escudo Inicial', icon: '🛡️', max: 3, base: 400, desc: l => l ? `Começa com escudo em ${[0, 35, 70, 100][l]}% das partidas` : 'Chance de começar com escudo' }
];
const upPrice = (u, l) => Math.round(u.base * Math.pow(2, l));

/* ---------- Som (sintetizado, sem arquivos) ---------- */
let AC = null;
function tone(f, d = .12, type = 'sine', v = .12, slide = 0) {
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
  coin: () => { tone(988, .08, 'square', .05); setTimeout(() => tone(1319, .12, 'square', .05), 55); },
  gem: () => { tone(1047, .1, 'triangle', .1); setTimeout(() => tone(1568, .18, 'triangle', .1), 70); },
  power: () => { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, .12, 'triangle', .1), i * 60)); },
  boom: () => { tone(140, .35, 'sawtooth', .16, -100); },
  hit: () => { tone(220, .4, 'sawtooth', .18, -180); setTimeout(() => tone(110, .5, 'square', .12, -60), 90); },
  shield: () => { tone(600, .25, 'triangle', .14, -300); },
  click: () => tone(660, .05, 'triangle', .06)
};
const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

/* ---------- Tela ---------- */
let W = 0, H = 0, K = 1, DPR = 1;
let ridges = [];
function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = window.innerWidth; H = window.innerHeight; K = H / 760;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  cx.setTransform(DPR, 0, 0, DPR, 0, 0);
  buildBg();
}
// montanhas em camadas, desenhadas com senos para repetir sem emenda
function ridge(L, base, amp, seed) {
  const ph = [seed * 1.7, seed * 3.1, seed * 5.3, seed * 2.2], pts = [];
  for (let i = 0; i <= 80; i++) {
    const x = i / 80 * L, a = x / L * TAU;
    pts.push([x, base - amp * (Math.sin(a + ph[0]) * .45 + Math.sin(a * 3 + ph[1]) * .3 + Math.sin(a * 7 + ph[2]) * .17 + Math.abs(Math.sin(a * 11 + ph[3])) * .12)]);
  }
  return { L, pts };
}
function buildBg() {
  const L = Math.max(W * 2, 900);
  ridges = [
    { r: ridge(L, H * .72, H * .16, 1), f: .08, c: 0 },
    { r: ridge(L, H * .8, H * .14, 2), f: .16, c: 1 },
    { r: ridge(L, H * .88, H * .1, 3), f: .3, c: 2 }
  ];
  stars = Array.from({ length: 70 }, () => ({ x: Math.random() * W, y: Math.random() * H * .6, s: Math.random() * 1.6 + .4, p: Math.random() * TAU }));
  clouds = Array.from({ length: 6 }, (_, i) => ({ x: Math.random() * W * 1.5, y: rnd(.08, .5) * H, s: rnd(.6, 1.4), f: rnd(.1, .35) }));
}
let stars = [], clouds = [];

// céu muda com a distância: dia → pôr do sol → noite → amanhecer
const SKY = [
  ['#6fb6ff', '#bfe3ff', '#ffe9c2', [[120, 150, 200], [90, 120, 175], [60, 85, 130]]],
  ['#ff8a5c', '#ffb36b', '#ffe0a0', [[150, 90, 110], [110, 60, 95], [70, 35, 70]]],
  ['#120c2a', '#2a1d55', '#4b2f6b', [[45, 35, 85], [32, 24, 64], [20, 14, 42]]],
  ['#5b5fa8', '#e59ab0', '#ffd6a0', [[110, 100, 150], [80, 72, 125], [50, 44, 90]]]
];
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
function skyAt(d) {
  const cyc = (d / 1600) % SKY.length, i = Math.floor(cyc), t = cyc - i, a = SKY[i], b = SKY[(i + 1) % SKY.length];
  const e = t < .7 ? 0 : (t - .7) / .3, s = e * e * (3 - 2 * e);
  return { top: mix(hex(a[0]), hex(b[0]), s), mid: mix(hex(a[1]), hex(b[1]), s), bot: mix(hex(a[2]), hex(b[2]), s), m: a[3].map((c, k) => mix(c, b[3][k], s)), night: (i === 2 ? 1 - s : i === 1 ? s : 0) };
}

/* ---------- Desenho do dragão ---------- */
function drawDragon(g, x, y, sc, ang, flap, S, t, glow) {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(sc, sc);
  if (glow) { g.shadowColor = glow; g.shadowBlur = 22; }
  const w = Math.sin(flap);
  // cauda
  g.strokeStyle = S.body; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-14, 2); g.quadraticCurveTo(-34, 8 + Math.sin(t * 6) * 5, -50, -2 + Math.sin(t * 6 + 1) * 7); g.stroke();
  g.lineWidth = 3.5; g.beginPath(); g.moveTo(-48, -2 + Math.sin(t * 6 + 1) * 7); g.lineTo(-58, -4 + Math.sin(t * 6 + 1.4) * 8); g.stroke();
  g.fillStyle = S.dark; const tx = -58, ty = -4 + Math.sin(t * 6 + 1.4) * 8;
  g.beginPath(); g.moveTo(tx + 4, ty); g.lineTo(tx - 6, ty - 7); g.lineTo(tx - 3, ty); g.lineTo(tx - 6, ty + 7); g.closePath(); g.fill();
  // asa de trás
  g.fillStyle = S.wing; g.globalAlpha = .9;
  g.beginPath(); g.moveTo(-2, -6); g.lineTo(-14, -6 - 30 * w); g.lineTo(-30, -2 - 18 * w); g.lineTo(-18, 0); g.closePath(); g.fill(); g.globalAlpha = 1;
  // corpo
  const bg = g.createLinearGradient(0, -14, 0, 14); bg.addColorStop(0, S.body); bg.addColorStop(1, S.dark);
  g.fillStyle = bg; g.beginPath(); g.ellipse(0, 0, 23, 13, 0, 0, TAU); g.fill();
  g.fillStyle = S.belly; g.beginPath(); g.ellipse(2, 6, 17, 6, 0, 0, TAU); g.fill();
  // espinhos nas costas
  g.fillStyle = S.dark;
  for (let i = 0; i < 4; i++) { const sx = -14 + i * 8; g.beginPath(); g.moveTo(sx - 3, -11 + i * .3); g.lineTo(sx, -18); g.lineTo(sx + 3, -11); g.closePath(); g.fill(); }
  // pescoço e cabeça
  g.fillStyle = S.body; g.beginPath(); g.ellipse(18, -6, 9, 8, -.5, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(26, -11, 10, 8, 0, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(35, -8, 8, 5, .15, 0, TAU); g.fill();
  // chifres
  g.fillStyle = S.dark;
  g.beginPath(); g.moveTo(20, -16); g.quadraticCurveTo(12, -26, 6, -27); g.quadraticCurveTo(14, -21, 24, -15); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(24, -18); g.quadraticCurveTo(20, -28, 15, -31); g.quadraticCurveTo(22, -24, 28, -17); g.closePath(); g.fill();
  // olho e narina
  g.shadowBlur = 0;
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(29, -13, 3.6, 3, 0, 0, TAU); g.fill();
  g.fillStyle = S.eye; g.beginPath(); g.arc(30.2, -13, 1.8, 0, TAU); g.fill();
  g.fillStyle = S.dark; g.beginPath(); g.arc(40, -9, 1.1, 0, TAU); g.fill();
  // perninhas
  g.strokeStyle = S.dark; g.lineWidth = 3;
  g.beginPath(); g.moveTo(8, 10); g.lineTo(11, 16); g.moveTo(-8, 10); g.lineTo(-6, 16); g.stroke();
  // asa da frente
  const wx = 4, wy = -7, tipX = -6, tipY = -8 - 44 * w, midX = -26, midY = -6 - 26 * w;
  g.fillStyle = S.mem; g.strokeStyle = S.dark; g.lineWidth = 2.2; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(wx, wy); g.lineTo(tipX, tipY); g.quadraticCurveTo(midX + 4, midY - 6 * w, midX, midY);
  g.quadraticCurveTo(-18, -4, -10, -2); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(wx, wy); g.lineTo(midX, midY); g.moveTo(wx, wy); g.lineTo((tipX + midX) / 2 + 2, (tipY + midY) / 2 - 4 * w); g.stroke();
  g.restore();
}

/* ---------- Estado do jogo ---------- */
let mode = 'menu';
let t = 0, dist = 0, speed = 0, shake = 0, slow = 1, coinsRun = 0, nextAt = 0;
const D = { x: 0, y: 0, vy: 0, flap: 0, alive: true };
let hold = false;
let rocks = [], coins = [], bats = [], powers = [], parts = [], floats = [];
const P = { shield: 0, magnet: 0, fire: 0 };
const pwDur = () => ({ magnet: 6 + SV.up.magnet * 2, fire: 4 + SV.up.fire * 1.5 });

function reset() {
  t = 0; dist = 0; speed = 300 * K; shake = 0; slow = 1; coinsRun = 0; nextAt = W * .9;
  D.x = W * .27; D.y = H * .42; D.vy = 0; D.alive = true;
  rocks = []; coins = []; bats = []; powers = []; parts = []; floats = [];
  P.shield = Math.random() < [0, .35, .7, 1][SV.up.shield] ? 1 : 0; P.magnet = 0; P.fire = 0;
}
const lavaY = () => H - 46 * K;
const topY = () => 30 * K;

/* ---------- Criação dos obstáculos ---------- */
function rockShape(r) { const n = 9, pts = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, rr = r * rnd(.78, 1.08); pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); } return pts; }
function addRock(x, y, r, still) { rocks.push({ x, y, r, rot: rnd(0, TAU), vr: rnd(-1, 1), bob: !still && Math.random() < .35 ? rnd(20, 60) * K : 0, ph: rnd(0, TAU), y0: y, pts: rockShape(r), hot: Math.random() < .2 }); }
function addCoinLine(x, y, n, wave) { for (let i = 0; i < n; i++) coins.push({ x: x + i * 34 * K, y: y + (wave ? Math.sin(i / n * TAU) * wave : 0), gem: false, ph: i * .4 }); }
function spawn() {
  const x0 = W + 60 * K, lo = topY() + 50 * K, hi = lavaY() - 60 * K, lv = Math.min(1, dist / 9000);
  const roll = Math.random();
  let w = 0;
  if (roll < .42) { // campo de pedras com moedas
    const n = 2 + Math.floor(Math.random() * (2 + lv * 2));
    for (let i = 0; i < n; i++) addRock(x0 + i * rnd(150, 230) * K, rnd(lo, hi), rnd(24, 40 + lv * 14) * K);
    if (Math.random() < .6) addCoinLine(x0 + 60 * K, rnd(lo, hi), 5, 0);
    w = n * 190 * K;
  } else if (roll < .6) { // parede com passagem
    // a passagem fica sempre longe da lava e do teto, e as pedras da parede não se mexem
    const mid = (lo + hi) / 2, span = (hi - lo) * .3, gapY = rnd(mid - span, mid + span), gap = (230 - lv * 30) * K;
    for (let y = topY() + 20 * K; y < lavaY() - 10 * K; y += 62 * K) if (Math.abs(y - gapY) > gap / 2 + 30 * K) addRock(x0, y, rnd(28, 32) * K, true);
    addCoinLine(x0 - 34 * 2 * K, gapY, 5, 0);
    w = 420 * K;
  } else if (roll < .76) { // morcegos
    const n = 1 + Math.floor(Math.random() * (1 + lv * 3));
    for (let i = 0; i < n; i++) bats.push({ x: x0 + i * 110 * K, y0: rnd(lo, hi), y: 0, amp: rnd(30, 80) * K, ph: rnd(0, TAU), v: rnd(60, 140) * K, dead: false });
    addCoinLine(x0, rnd(lo, hi), 6, 40 * K);
    w = (180 + n * 110) * K;
  } else { // trilha de moedas
    addCoinLine(x0, rnd(lo + 30 * K, hi - 30 * K), 10, rnd(30, 90) * K);
    if (Math.random() < .25) coins.push({ x: x0 + 380 * K, y: rnd(lo, hi), gem: true, ph: 0 });
    w = 380 * K;
  }
  if (Math.random() < .11) powers.push({ x: x0 + w + 80 * K, y: rnd(lo, hi), type: ['shield', 'magnet', 'fire'][Math.floor(Math.random() * 3)], ph: 0 });
  nextAt = dist + w + (260 - lv * 110) * K;
}

/* ---------- Partículas ---------- */
function burst(x, y, n, col, sp = 220, life = .6, sz = 3) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(.3, 1) * sp * K; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, sz: rnd(.6, 1.4) * sz * K, col }); } }
function float(x, y, txt, col) { floats.push({ x, y, txt, col, life: .9 }); }

/* ---------- Lógica ---------- */
function update(dt) {
  t += dt;
  if (mode !== 'play') { // demonstração no menu
    dist += 120 * K * dt; D.x = W * .5 + 10 * K; D.y = H * .88 + Math.sin(t * 2) * 10 * K; D.flap += dt * 9;
    if (Math.random() < .5) parts.push({ x: D.x - 50 * K, y: D.y, vx: -80 * K, vy: rnd(-20, 20) * K, life: .7, max: .7, sz: rnd(1, 2.5) * K, col: skin().trail });
    stepParts(dt); return;
  }
  const sd = dt * slow;
  if (!D.alive) { slow = Math.max(.15, slow - dt * 1.6); stepParts(sd); D.vy += 1600 * K * sd; D.y += D.vy * sd; shake *= .9; return; }
  speed = Math.min(620 * K, (300 + dist / 32) * K);
  dist += speed * sd;
  if (dist >= nextAt) spawn();
  // voo
  D.vy += (hold ? -2500 : 1500) * K * sd;
  D.vy = clamp(D.vy, -520 * K, 620 * K);
  D.y += D.vy * sd;
  D.flap += sd * (hold ? 22 : 8);
  if (D.y < topY() + 18 * K) { D.y = topY() + 18 * K; D.vy = Math.max(0, D.vy); }
  if (hold && Math.random() < .7) parts.push({ x: D.x - 40 * K, y: D.y + rnd(-6, 6) * K, vx: -speed * .5, vy: rnd(10, 60) * K, life: .5, max: .5, sz: rnd(1.5, 3) * K, col: skin().trail });
  // poderes
  for (const k of ['magnet', 'fire']) if (P[k] > 0) P[k] = Math.max(0, P[k] - sd);
  const mx = (o, k) => { o.x -= speed * sd * k; };
  rocks.forEach(r => { mx(r, 1); r.rot += r.vr * sd; if (r.bob) r.y = r.y0 + Math.sin(t * 1.6 + r.ph) * r.bob; });
  bats.forEach(b => { b.x -= (speed + b.v) * sd; b.y = b.y0 + Math.sin(t * 3 + b.ph) * b.amp; });
  coins.forEach(c => {
    mx(c, 1);
    if (P.magnet > 0) { const dx = D.x - c.x, dy = D.y - c.y, d = Math.hypot(dx, dy); if (d < 260 * K) { c.x += dx / d * 700 * K * sd; c.y += dy / d * 700 * K * sd; } }
  });
  powers.forEach(p => mx(p, 1));
  // fogo destrói o que está na frente
  if (P.fire > 0) {
    for (let i = 0; i < 3; i++) parts.push({ x: D.x + 40 * K, y: D.y - 8 * K, vx: rnd(380, 620) * K, vy: rnd(-70, 70) * K, life: .35, max: .35, sz: rnd(4, 9) * K, col: Math.random() < .5 ? '#ffb347' : '#ff5a1f', fire: 1 });
    const burn = o => o.x > D.x && o.x < D.x + 230 * K && Math.abs(o.y - D.y) < 70 * K;
    rocks = rocks.filter(r => { if (burn(r)) { burst(r.x, r.y, 16, '#ffb347', 260, .6, 4); burst(r.x, r.y, 10, '#6b5a4c', 200, .7, 5); sfx.boom(); return false; } return true; });
    bats.forEach(b => { if (!b.dead && burn(b)) { b.dead = true; burst(b.x, b.y, 14, '#ffb347'); float(b.x, b.y, '+5', '#ffe08a'); coinsRun += 5; } });
  }
  // colisões
  const dr = 15 * K;
  for (const c of coins) if (!c.got && Math.hypot(c.x - D.x, c.y - D.y) < dr + 14 * K) {
    c.got = true; const v = c.gem ? 10 : 1; coinsRun += v;
    burst(c.x, c.y, c.gem ? 16 : 6, c.gem ? '#9ff0ff' : '#ffe08a', 160, .4, 2.5); c.gem ? sfx.gem() : sfx.coin(); if (c.gem) float(c.x, c.y, '+10', '#9ff0ff');
  }
  for (const p of powers) if (!p.got && Math.hypot(p.x - D.x, p.y - D.y) < dr + 20 * K) {
    p.got = true; sfx.power(); buzz(20);
    if (p.type === 'shield') P.shield = 1; else P[p.type] = pwDur()[p.type];
    float(p.x, p.y, { shield: 'Escudo!', magnet: 'Ímã!', fire: 'Fogo!' }[p.type], '#fff');
    burst(p.x, p.y, 20, '#fff', 200, .5, 3);
  }
  let hit = null;
  for (const r of rocks) if (Math.hypot(r.x - D.x, r.y - D.y) < r.r * .82 + dr) { hit = r; break; }
  if (!hit) for (const b of bats) if (!b.dead && Math.hypot(b.x - D.x, b.y - D.y) < 14 * K + dr) { hit = b; break; }
  if (hit) {
    if (P.shield) {
      P.shield = 0; sfx.shield(); buzz(40); shake = 10;
      burst(hit.x, hit.y, 22, '#9fd2ff', 260, .6, 4);
      if (hit.r) rocks = rocks.filter(r => r !== hit); else hit.dead = true;
    } else die();
  }
  if (D.y > lavaY() - 6 * K) { if (P.shield) { P.shield = 0; D.vy = -560 * K; sfx.shield(); shake = 10; burst(D.x, lavaY(), 20, '#ff7a2a'); } else die(true); }
  // limpa o que saiu da tela
  rocks = rocks.filter(r => r.x > -80 * K); coins = coins.filter(c => !c.got && c.x > -40); bats = bats.filter(b => !b.dead && b.x > -60); powers = powers.filter(p => !p.got && p.x > -40);
  stepParts(sd); shake *= .88;
  hud();
}
function stepParts(dt) {
  for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.fire ? -60 : 120) * K * dt; p.life -= dt; }
  parts = parts.filter(p => p.life > 0);
  if (parts.length > 500) parts.splice(0, parts.length - 500);
  for (const f of floats) { f.y -= 50 * K * dt; f.life -= dt; }
  floats = floats.filter(f => f.life > 0);
}
function die(lava) {
  D.alive = false; shake = 18; sfx.hit(); buzz([60, 40, 90]);
  burst(D.x, D.y, 40, lava ? '#ff7a2a' : skin().trail, 320, .9, 4);
  D.vy = -380 * K;
  setTimeout(gameOver, 1100);
}

/* ---------- Desenho ---------- */
function drawRock(r) {
  cx.save(); cx.translate(r.x, r.y); cx.rotate(r.rot);
  const g = cx.createRadialGradient(-r.r * .3, -r.r * .4, r.r * .1, 0, 0, r.r * 1.1);
  g.addColorStop(0, r.hot ? '#a5604a' : '#9a8f86'); g.addColorStop(.6, r.hot ? '#5a2e24' : '#5f5650'); g.addColorStop(1, r.hot ? '#2a1410' : '#2e2925');
  cx.fillStyle = g; cx.beginPath(); r.pts.forEach(([x, y], i) => i ? cx.lineTo(x, y) : cx.moveTo(x, y)); cx.closePath(); cx.fill();
  cx.strokeStyle = r.hot ? 'rgba(255,140,60,.8)' : 'rgba(0,0,0,.35)'; cx.lineWidth = r.hot ? 2 : 1.5;
  if (r.hot) { cx.shadowColor = '#ff7a2a'; cx.shadowBlur = 12; }
  cx.beginPath(); cx.moveTo(r.pts[1][0] * .4, r.pts[1][1] * .4); cx.lineTo(r.pts[4][0] * .5, r.pts[4][1] * .5); cx.lineTo(r.pts[6][0] * .3, r.pts[6][1] * .3); cx.stroke();
  cx.restore();
}
function drawBat(b) {
  const f = Math.sin(t * 18 + b.ph);
  cx.save(); cx.translate(b.x, b.y); cx.scale(K, K);
  cx.fillStyle = '#2a1f3d';
  cx.beginPath(); cx.moveTo(0, 0); cx.quadraticCurveTo(-14, -14 * f - 6, -26, -4 * f); cx.quadraticCurveTo(-16, 2, -8, 4); cx.closePath(); cx.fill();
  cx.beginPath(); cx.moveTo(0, 0); cx.quadraticCurveTo(14, -14 * f - 6, 26, -4 * f); cx.quadraticCurveTo(16, 2, 8, 4); cx.closePath(); cx.fill();
  cx.beginPath(); cx.ellipse(0, 2, 8, 9, 0, 0, TAU); cx.fill();
  cx.beginPath(); cx.moveTo(-6, -4); cx.lineTo(-5, -12); cx.lineTo(-1, -6); cx.moveTo(6, -4); cx.lineTo(5, -12); cx.lineTo(1, -6); cx.fill();
  cx.fillStyle = '#ff4d6d'; cx.beginPath(); cx.arc(-3, 0, 1.8, 0, TAU); cx.arc(3, 0, 1.8, 0, TAU); cx.fill();
  cx.restore();
}
function drawCoin(c) {
  const s = Math.abs(Math.cos(t * 4 + c.ph)), r = (c.gem ? 12 : 10) * K;
  cx.save(); cx.translate(c.x, c.y + Math.sin(t * 3 + c.ph) * 3 * K);
  if (c.gem) {
    cx.shadowColor = '#7fe8ff'; cx.shadowBlur = 16; cx.rotate(t * 1.5);
    const g = cx.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#e8fdff'); g.addColorStop(.5, '#5fd4f5'); g.addColorStop(1, '#2276b8');
    cx.fillStyle = g; cx.beginPath(); cx.moveTo(0, -r * 1.2); cx.lineTo(r, 0); cx.lineTo(0, r * 1.2); cx.lineTo(-r, 0); cx.closePath(); cx.fill();
  } else {
    cx.scale(Math.max(.15, s), 1);
    const g = cx.createRadialGradient(-r * .3, -r * .4, 1, 0, 0, r); g.addColorStop(0, '#fff6c8'); g.addColorStop(.35, '#f3d36b'); g.addColorStop(1, '#b8861a');
    cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, r, 0, TAU); cx.fill();
    cx.strokeStyle = 'rgba(122,85,18,.7)'; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(0, 0, r * .65, 0, TAU); cx.stroke();
  }
  cx.restore();
}
const PCOL = { shield: '#7fc8ff', magnet: '#ff6b8a', fire: '#ff9a3d' }, PICO = { shield: '🛡️', magnet: '🧲', fire: '🔥' };
function drawPower(p) {
  const y = p.y + Math.sin(t * 3) * 5 * K, r = 20 * K;
  cx.save(); cx.translate(p.x, y);
  cx.shadowColor = PCOL[p.type]; cx.shadowBlur = 20;
  cx.fillStyle = 'rgba(255,255,255,.18)'; cx.strokeStyle = PCOL[p.type]; cx.lineWidth = 3;
  cx.beginPath(); cx.arc(0, 0, r, 0, TAU); cx.fill(); cx.stroke();
  cx.shadowBlur = 0; cx.font = `${20 * K}px system-ui`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(PICO[p.type], 0, 1);
  cx.restore();
}
function draw() {
  const sk = skyAt(mode === 'play' ? dist / K : dist / K + 400);
  cx.save();
  if (shake > .5) cx.translate(rnd(-shake, shake), rnd(-shake, shake));
  // céu
  const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, rgb(sk.top)); g.addColorStop(.55, rgb(sk.mid)); g.addColorStop(1, rgb(sk.bot));
  cx.fillStyle = g; cx.fillRect(-20, -20, W + 40, H + 40);
  // estrelas
  if (sk.night > .05) for (const s of stars) { cx.globalAlpha = sk.night * (.5 + .5 * Math.sin(t * 2 + s.p)); cx.fillStyle = '#fff'; cx.fillRect(s.x, s.y, s.s, s.s); }
  cx.globalAlpha = 1;
  // sol/lua
  cx.save(); cx.globalAlpha = .9; cx.shadowColor = sk.night > .5 ? '#cfd8ff' : '#fff3c4'; cx.shadowBlur = 40;
  cx.fillStyle = sk.night > .5 ? '#eef1ff' : '#fff5d6'; cx.beginPath(); cx.arc(W * .78, H * .18, 26 * K, 0, TAU); cx.fill(); cx.restore();
  // nuvens
  for (const c of clouds) {
    const x = ((c.x - dist * c.f) % (W * 1.6) + W * 1.6) % (W * 1.6) - W * .3;
    cx.fillStyle = `rgba(255,255,255,${.35 - sk.night * .25})`;
    cx.beginPath(); cx.ellipse(x, c.y, 60 * c.s * K, 18 * c.s * K, 0, 0, TAU); cx.ellipse(x + 30 * c.s * K, c.y - 10 * c.s * K, 36 * c.s * K, 18 * c.s * K, 0, 0, TAU); cx.ellipse(x - 34 * c.s * K, c.y - 4 * c.s * K, 30 * c.s * K, 14 * c.s * K, 0, 0, TAU); cx.fill();
  }
  // montanhas
  for (const rd of ridges) {
    const { L, pts } = rd.r, off = -((dist * rd.f) % L);
    cx.fillStyle = rgb(sk.m[rd.c]);
    for (let k = 0; k < 3; k++) {
      const ox = off + k * L; if (ox > W) break;
      cx.beginPath(); cx.moveTo(ox, H); pts.forEach(([x, y]) => cx.lineTo(ox + x, y)); cx.lineTo(ox + L, H); cx.closePath(); cx.fill();
    }
  }
  // névoa dourada
  const fog = cx.createLinearGradient(0, H * .55, 0, H); fog.addColorStop(0, 'rgba(255,200,120,0)'); fog.addColorStop(1, 'rgba(255,140,60,.25)');
  cx.fillStyle = fog; cx.fillRect(0, H * .55, W, H * .45);

  if (mode === 'play' || mode === 'pause') {
    powers.forEach(drawPower); coins.forEach(drawCoin); rocks.forEach(drawRock); bats.forEach(drawBat);
  }
  // partículas
  for (const p of parts) { cx.globalAlpha = Math.max(0, p.life / p.max); cx.fillStyle = p.col; cx.beginPath(); cx.arc(p.x, p.y, p.sz * (p.fire ? 1 + (1 - p.life / p.max) : 1), 0, TAU); cx.fill(); }
  cx.globalAlpha = 1;
  // dragão
  if (mode === 'play' || mode === 'pause' || mode === 'over' || mode === 'menu' || mode === 'shop') {
    if (mode !== 'over' || D.y < H + 60) {
      const ang = mode === 'play' ? clamp(D.vy / (900 * K), -.5, .7) : Math.sin(t * 2) * .08;
      const sc = (mode === 'play' || mode === 'pause') ? K * 1.05 : K * 1.4;
      drawDragon(cx, D.x, D.y, sc, ang, D.flap, skin(), t, P.fire > 0 ? '#ff7a2a' : null);
      if (mode === 'play' && P.shield) { cx.strokeStyle = 'rgba(127,200,255,.8)'; cx.fillStyle = 'rgba(127,200,255,.15)'; cx.lineWidth = 2.5; cx.beginPath(); cx.arc(D.x, D.y - 4 * K, 40 * K + Math.sin(t * 6) * 2, 0, TAU); cx.fill(); cx.stroke(); }
      if (mode === 'play' && P.magnet > 0) { cx.strokeStyle = `rgba(255,107,138,${.25 + .2 * Math.sin(t * 8)})`; cx.lineWidth = 2; cx.beginPath(); cx.arc(D.x, D.y, 60 * K + (t * 80 % 30) * K, 0, TAU); cx.stroke(); }
    }
  }
  // lava
  if (mode === 'play' || mode === 'pause' || mode === 'over') {
    const ly = lavaY();
    const lg = cx.createLinearGradient(0, ly - 10 * K, 0, H); lg.addColorStop(0, '#ffd23f'); lg.addColorStop(.25, '#ff7a2a'); lg.addColorStop(1, '#8a1c0a');
    cx.save(); cx.shadowColor = '#ff5a1f'; cx.shadowBlur = 30; cx.fillStyle = lg;
    cx.beginPath(); cx.moveTo(0, H);
    for (let x = 0; x <= W + 20; x += 20) cx.lineTo(x, ly + Math.sin(x * .03 + t * 3 + dist * .01) * 5 * K + Math.sin(x * .07 - t * 2) * 3 * K);
    cx.lineTo(W, H); cx.closePath(); cx.fill(); cx.restore();
    if (Math.random() < .3 && mode === 'play') parts.push({ x: rnd(0, W), y: ly, vx: -speed * .3, vy: -rnd(60, 160) * K, life: .8, max: .8, sz: rnd(1, 2.5) * K, col: '#ffb347', fire: 1 });
  }
  // textos flutuantes
  cx.textAlign = 'center'; cx.font = `800 ${18 * K}px Cinzel, Georgia, serif`;
  for (const f of floats) { cx.globalAlpha = Math.min(1, f.life * 2); cx.fillStyle = f.col; cx.strokeStyle = 'rgba(0,0,0,.5)'; cx.lineWidth = 3; cx.strokeText(f.txt, f.x, f.y); cx.fillText(f.txt, f.x, f.y); }
  cx.globalAlpha = 1;
  cx.restore();
}

/* ---------- HUD ---------- */
const hScore = $('#hScore'), hCoins = $('#hCoins'), pw = $('#pw');
let lastHud = '';
function hud() {
  const m = Math.floor(dist / (40 * K));
  const pws = [P.shield ? `<div>🛡️</div>` : '', P.magnet > 0 ? `<div>🧲<i style="--p:${P.magnet / pwDur().magnet * 100}%;--c:#ff6b8a"></i></div>` : '', P.fire > 0 ? `<div>🔥<i style="--p:${P.fire / pwDur().fire * 100}%;--c:#ff9a3d"></i></div>` : ''].join('');
  const s = m + '|' + coinsRun + '|' + pws;
  if (s === lastHud) return; lastHud = s;
  hScore.textContent = m; hCoins.textContent = coinsRun; pw.innerHTML = pws;
}

/* ---------- Telas ---------- */
const show = id => { for (const s of ['menu', 'over', 'pause', 'shop']) $('#' + s).hidden = s !== id; $('#hud').hidden = !(id === null); };
function toMenu() { mode = 'menu'; dist = 0; parts = []; refresh(); show('menu'); }
function refresh() {
  $('#mBest').textContent = SV.best; $('#mCoins').textContent = SV.coins; $('#sCoins').textContent = SV.coins;
  $('#sndBtn').textContent = 'Som: ' + (SV.sound ? 'ligado' : 'desligado');
}
function play() { reset(); mode = 'play'; show(null); hold = false; SV.plays++; save(); }
function gameOver() {
  if (mode !== 'play') return;
  mode = 'over';
  const m = Math.floor(dist / (40 * K)), rec = m > SV.best;
  if (rec) SV.best = m;
  SV.coins += coinsRun; save();
  $('#oScore').textContent = m; $('#oBest').textContent = SV.best; $('#oCoins').textContent = coinsRun; $('#oRec').hidden = !rec;
  refresh(); show('over');
  if (rec) { sfx.power(); }
}
function pause() { if (mode !== 'play' || !D.alive) return; mode = 'pause'; show('pause'); }
function resume() { mode = 'play'; show(null); hold = false; last = performance.now(); }

/* ---------- Loja ---------- */
let shopTab = 'skins', shopFrom = 'menu';
function openShop() { shopFrom = mode === 'over' ? 'over' : 'menu'; mode = 'shop'; refresh(); renderShop(); show('shop'); }
function renderShop() {
  document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === shopTab));
  const L = $('#shopList');
  if (shopTab === 'skins') {
    L.innerHTML = SKINS.map(s => {
      const own = SV.owned.includes(s.id), on = SV.skin === s.id;
      return `<div class="item ${on ? 'on' : ''}"><canvas width="240" height="160" data-prev="${s.id}"></canvas><h3>${s.name}</h3>
        ${on ? '<button class="eq" disabled>Usando</button>' : own ? `<button data-eq="${s.id}">Usar</button>` : `<button class="buy" data-buy="${s.id}" ${SV.coins < s.price ? 'disabled' : ''}><i class="coin"></i>${s.price}</button>`}</div>`;
    }).join('');
    L.querySelectorAll('canvas[data-prev]').forEach(c => { const g = c.getContext('2d'); g.translate(120, 92); drawDragon(g, 0, 0, 2.2, -.08, 1.1, SKINS.find(s => s.id === c.dataset.prev), 0.3); });
  } else {
    L.innerHTML = UPS.map(u => {
      const l = SV.up[u.id], max = l >= u.max, pr = upPrice(u, l);
      return `<div class="item"><div class="ico">${u.icon}</div><h3>${u.name}</h3><div class="lv">${Array.from({ length: u.max }, (_, i) => `<i class="${i < l ? 'f' : ''}"></i>`).join('')}</div><p>${u.desc(l)}</p>
        ${max ? '<button class="eq" disabled>Máximo</button>' : `<button class="buy" data-up="${u.id}" ${SV.coins < pr ? 'disabled' : ''}><i class="coin"></i>${pr}</button>`}</div>`;
    }).join('');
  }
}
$('#shopList').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.buy) { const s = SKINS.find(x => x.id === b.dataset.buy); if (SV.coins >= s.price) { SV.coins -= s.price; SV.owned.push(s.id); SV.skin = s.id; sfx.power(); toast(`${s.name} desbloqueado!`); } }
  if (b.dataset.eq) { SV.skin = b.dataset.eq; sfx.click(); }
  if (b.dataset.up) { const u = UPS.find(x => x.id === b.dataset.up), pr = upPrice(u, SV.up[u.id]); if (SV.coins >= pr) { SV.coins -= pr; SV.up[u.id]++; sfx.power(); toast(`${u.name} melhorado!`); } }
  save(); refresh(); renderShop();
});
document.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { shopTab = b.dataset.t; sfx.click(); renderShop(); } });

let toastT;
function toast(s) { const el = $('#toast'); el.textContent = s; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 1800); }

/* ---------- Controles ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a; sfx.click();
  if (a === 'play') play();
  if (a === 'shop') openShop();
  if (a === 'menu') toMenu();
  if (a === 'resume') resume();
  if (a === 'back') { if (shopFrom === 'over') { mode = 'over'; show('over'); } else toMenu(); }
  if (a === 'snd') { SV.sound = !SV.sound; save(); refresh(); }
});
$('#pauseBtn').addEventListener('pointerdown', e => { e.stopPropagation(); pause(); });
cv.addEventListener('pointerdown', e => { if (mode === 'play') { hold = true; e.preventDefault(); } });
const up = () => { hold = false; };
window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); window.addEventListener('blur', up);
window.addEventListener('keydown', e => { if (e.code === 'Space' || e.code === 'ArrowUp') { if (mode === 'play') hold = true; else if (mode === 'menu' || mode === 'over') play(); e.preventDefault(); } if (e.code === 'Escape' || e.code === 'KeyP') mode === 'pause' ? resume() : pause(); });
window.addEventListener('keyup', e => { if (e.code === 'Space' || e.code === 'ArrowUp') hold = false; });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
document.addEventListener('contextmenu', e => e.preventDefault());
window.addEventListener('resize', resize);

/* ---------- Laço principal ---------- */
let last = performance.now();
function loop(now) {
  const dt = Math.min(.033, (now - last) / 1000); last = now;
  if (mode !== 'pause') update(dt);
  draw();
  requestAnimationFrame(loop);
}
window.__vd = () => ({ y: D.y, vy: D.vy, H, K, mode, m: Math.floor(dist / (40 * K)), coins: coinsRun, alive: D.alive, near: rocks.concat(bats).filter(o => o.x > D.x - 20 && o.x < D.x + 260 * K).map(o => [o.x - D.x, o.y - D.y, o.r || 14 * K]) });
resize(); refresh(); toMenu();
requestAnimationFrame(loop);

})();
