/* Truco paulista: dupla (2×2) ou mano a mano (1×1) contra o computador */
'use strict';
(() => {
const { R, deck, table, seats, handPos, trickXY, panel } = window.CARDS;
const css = document.createElement('style');
css.textContent = `
.tbub{position:absolute;z-index:850;padding:8px 16px;border-radius:16px;background:#fff;color:#c4261b;font:900 22px Inter;box-shadow:0 8px 22px rgba(0,0,0,.45);pointer-events:none;white-space:nowrap;animation:tbub 1.7s ease forwards}
.tbub.ok{color:#1f7a4a}.tbub.info{color:#2a1f4a;font-size:17px}
@keyframes tbub{0%{transform:translate(-50%,-50%) scale(.3);opacity:0}12%{transform:translate(-50%,-50%) scale(1.15) rotate(-4deg);opacity:1}22%{transform:translate(-50%,-50%) scale(1) rotate(0)}85%{opacity:1;transform:translate(-50%,-50%)}100%{opacity:0;transform:translate(-50%,-70%)}}
.vlab{position:absolute;z-index:600;font:700 11px Inter;color:rgba(255,255,255,.85);text-align:center;text-shadow:0 1px 2px #000;pointer-events:none}
.vlab b{display:block;color:#ffd23f;font-size:12.5px}
.cpanel .row3{display:flex;gap:8px;flex-wrap:wrap}
.cpanel .row3 button{flex:1;min-width:84px;height:46px;border-radius:12px;font:800 15px Inter;background:rgba(255,255,255,.1);color:#fff}
.cpanel .row3 .hot{background:linear-gradient(180deg,#ff6b5a,#c4261b)}
.cpanel .row3 .gold{background:linear-gradient(180deg,#fbe7a6,#d9b25a);color:#2a1a04}
.ctools button.hot{background:linear-gradient(180deg,#ff6b5a,#c4261b);border:0;font-weight:900;letter-spacing:.04em;min-width:110px}
.ctools button.on{background:#ffd23f;color:#2a1a04}
.ctools button:disabled{opacity:.35}
.pc.mani::before{content:"★";position:absolute;right:7%;top:2%;color:#e0a100;font:900 calc(var(--cw) * .24)/1 system-ui;text-shadow:0 0 3px #fff}
.pc.won{box-shadow:0 0 0 3px #3ddc97,0 0 18px #3ddc97}
.pc.cov{filter:brightness(.8)}
.tmark{display:inline-flex;gap:3px}.tmark i{font-style:normal}
`;
document.head.appendChild(css);

const ORD = [4, 5, 6, 7, 12, 11, 13, 1, 2, 3];            // do mais fraco ao mais forte
const SPOW = { 2: 0, 0: 1, 1: 2, 3: 3 };                   // pica-fumo ♦ < espadilha ♠ < copas ♥ < zap ♣
const MNAME = { 3: 'Zap', 1: 'Copas', 0: 'Espadilha', 2: 'Pica-fumo' };
const CALL = { 3: 'TRUCO!', 6: 'SEIS!', 9: 'NOVE!', 12: 'DOZE!' };
const RN = { 1: 'Ás', 11: 'Valete', 12: 'Dama', 13: 'Rei' };
let trMode = '2x2';

R({ id: 'truco', two: true, name: 'Truco', emoji: '🤠', color: '#b3261e', cat: 'Cartas', desc: 'Truco paulista com manilha', fmt: v => v + (v === 1 ? ' vitória' : ' vitórias'),
  start(root, A) {
    const T = table(root, A, 5);
    const D = A.d;
    let P, NAMES, EM, S = [], info, vlab, tools, bTruco, bCob;
    let score = [0, 0], val = 1, raiser = -1, dealer = 0, hands = {}, vira = null, mani = 0, played = [], rounds = [], starter = 0, turn = 0, phase = 'idle', pend = null, onze = -1, ferro = false, cob = false, over = false, asked = false, gen = 0;
    // a 2 jogadores (mano a mano): os dois humanos nos lugares 0 e 2; "me" é quem está vendo o celular
    const two = A.mode === '2p'; let me = 0, veil = false;
    const isMe = p => two ? p === me : p === 0, human = p => two || p === 0;
    const vis = p => two && me === 2 ? (p + 2) % 4 : p;
    const TN = two ? ['Jogador 1', 'Jogador 2'] : ['Vocês', 'Eles'];
    const team = p => P.indexOf(p) % 2;
    const nextP = p => P[(P.indexOf(p) + 1) % P.length];
    const pw = x => x.cov ? -1 : x.c.r === mani ? 100 + SPOW[x.c.s] : ORD.indexOf(x.c.r);
    const cp = c => c.r === mani ? 100 + SPOW[c.s] : ORD.indexOf(c.r);
    const nextVal = () => val === 1 ? 3 : val + 3;
    const canRaise = tm => !over && !pend && val < 12 && raiser !== tm && onze < 0 && !ferro;
    const DECK1 = { id: 1001, s: 0, r: 1, up: false }, DECK2 = { id: 1002, s: 0, r: 1, up: false };
    const vx = 8, vy = () => T.H * .5;

    const bubble = (p, txt, cls = '') => {
      if (typeof p === 'number') p = vis(p);
      const pos = { 0: [T.W / 2, T.H - T.ch - 96], 1: [74, T.H * .24 + 46], 2: [T.W / 2, 128], 3: [T.W - 74, T.H * .24 + 46], c: [T.W / 2, T.H * .42] }[p];
      const b = A.el('div', 'tbub ' + cls, txt); b.style.left = pos[0] + 'px'; b.style.top = pos[1] + 'px'; T.felt.appendChild(b); A.after(() => b.remove(), 1750);
    };
    const hud = () => {
      const mk = rounds.map(r => r < 0 ? '<i>➖</i>' : r === 0 ? '<i>✅</i>' : '<i>❌</i>').join('');
      info.innerHTML = two ? `<span>1️⃣ <b>${score[0]}</b></span><span>2️⃣ <b>${score[1]}</b></span>` : `<span>🙂 Nós <b>${score[0]}</b></span><span>Eles <b>${score[1]}</b></span>`;
      info.innerHTML += `<span>Vale <b>${val}</b></span>${rounds.length ? `<span class="tmark">${mk}</span>` : ''}`;
      A.score(`${score[0]} × ${score[1]}`);
      const nv = nextVal(); bTruco.textContent = val >= 12 ? 'DOZE' : CALL[nv]; bTruco.disabled = veil || !(phase === 'play' && isMe(turn) && canRaise(team(turn)));
      bCob.disabled = veil || !(phase === 'play' && isMe(turn) && rounds.length > 0 && !ferro); bCob.classList.toggle('on', cob && !bCob.disabled);
    };
    const render = (atDeck = false) => {
      T.hideAll();
      const [dx, dy] = [vx, vy()];
      T.put(DECK1, dx + 4, dy + 4, 3, false); T.put(DECK2, dx + 2, dy + 2, 4, false);
      if (vira) { const e = T.put(vira, dx + T.cw * .55, dy - 6, 6, true); e.style.transform += ' rotate(8deg)'; e.classList.remove('dim', 'won', 'mani', 'cov'); }
      vlab.style.left = (dx - 2) + 'px'; vlab.style.top = (dy - 34) + 'px'; vlab.innerHTML = vira ? `Vira <b>Manilha: ${RN[mani] || mani}</b>` : '';
      P.forEach(p => {
        const h = hands[p] || [];
        if (p === (two ? me : 0)) h.forEach((c, i) => {
          const [x, y] = atDeck ? [dx, dy] : handPos(T, 3, i + (3 - h.length) / 2);
          const e = T.put(c, x, y, 100 + i, !ferro && !veil); e.classList.toggle('dim', phase !== 'play' || !isMe(turn)); e.classList.toggle('mani', !ferro && c.r === mani); e.classList.remove('won', 'cov'); e.classList.add('mine');
        });
        else { const sh = onze === 0 && trMode === '2x2' && p === 2 && phase === 'onze'; if (sh) h.forEach((c, i) => { const e = T.put(c, T.W / 2 - T.cw * 1.1 + i * T.cw * .75, 96, 60 + i, true); e.classList.remove('dim', 'won', 'cov'); e.classList.toggle('mani', c.r === mani); });
          const s = S[vis(p)]; if (s) { s.querySelector('small').textContent = h.length ? `${h.length} carta${h.length > 1 ? 's' : ''}` : '—'; s.classList.toggle('turn', phase === 'play' && turn === p); } }
      });
      const top = played.length ? Math.max(...played.map(pw)) : -9;
      played.forEach((x, i) => { const [tx, ty] = trickXY(T, vis(x.p)); const e = T.put(x.c, tx, ty - T.ch * .08, 50 + i, !x.cov && !(ferro && false)); e.classList.remove('dim', 'mani', 'mine'); e.classList.toggle('cov', x.cov); e.classList.toggle('won', phase === 'judge' && pw(x) === top && top >= 0); });
      hud();
    };

    // força da mão para o computador decidir
    const strength = p => (hands[p] || []).reduce((a, c) => { const v = cp(c); return a + (v >= 100 ? 3.4 + (v - 100) * .45 : v >= 9 ? 2.2 : v >= 8 ? 1.8 : v >= 7 ? 1.35 : v >= 6 ? 1 : .35 + v * .08); }, 0);
    const teamStr = tm => { const ps = P.filter(p => team(p) === tm && p !== 0); const best = Math.max(0, ...ps.map(strength)); const r0 = rounds.filter(r => r === tm).length, r1 = rounds.filter(r => r === 1 - tm).length; return best + r0 * 1.6 - r1 * 1.4; };
    const noise = () => (Math.random() - .5) * [2.4, 1, .35][D];

    const newGame = () => { score = [0, 0]; over = false; dealer = P[A.ri(P.length)]; newHand(); };
    const newHand = () => {
      const g = ++gen;
      const d = A.shuffle(deck().filter(c => c.r < 8 || c.r > 10)); d.forEach(c => c.up = false);
      hands = {}; P.forEach(p => hands[p] = d.splice(0, 3));
      vira = d.pop(); vira.up = true; mani = ORD[(ORD.indexOf(vira.r) + 1) % 10];
      played = []; rounds = []; val = 1; raiser = -1; pend = null; cob = false; asked = false;
      dealer = nextP(dealer); starter = nextP(dealer); turn = starter;
      ferro = score[0] === 11 && score[1] === 11; onze = ferro ? -1 : score[0] === 11 ? 0 : score[1] === 11 ? 1 : -1;
      phase = 'deal'; render(true); A.sfx.tone(300, .08, 'triangle', .05);
      A.after(() => { if (g !== gen) return; render(); A.sfx.tap(); }, 120);
      A.after(() => {
        if (g !== gen) return;
        if (ferro) { bubble('c', 'Mão de ferro! Cartas no escuro 🙈', 'info'); return A.after(() => startTurn(), 1300); }
        if (two && onze >= 0) { // a 2: quem está com 11 decide
          const who = onze === 0 ? 0 : 2; phase = 'onze';
          return view(who, () => { const pn = panel(T, A, `<h4>Mão de onze! ✋</h4><p>${NAMES[who]}, você está com 11. Jogar vale <b>3</b> tentos. Correr dá <b>1</b> para o outro.</p><div class="row3"><button class="gold" data-o="go">Jogar</button><button data-o="run">Correr</button></div>`);
            pn.onclick = e => { const b = e.target.closest('[data-o]'); if (!b) return; pn.remove(); A.sfx.tap(); if (b.dataset.o === 'go') { val = 3; phase = 'idle'; bubble(who, 'Vamos jogar!', 'ok'); A.after(startTurn, 900); } else endHand(1 - onze, 1, `${NAMES[who]} correu da mão de onze`); }; });
        }
        if (onze === 0) {
          phase = 'onze'; render();
          const pn = panel(T, A, `<h4>Mão de onze! ✋</h4><p>Vocês estão com 11. ${trMode === '2x2' ? 'Veja suas cartas e as do parceiro lá em cima. ' : ''}Jogar vale <b>3</b> tentos. Correr dá <b>1</b> para eles.</p><div class="row3"><button class="gold" data-o="go">Jogar</button><button data-o="run">Correr</button></div>`);
          pn.onclick = e => { const b = e.target.closest('[data-o]'); if (!b) return; pn.remove(); A.sfx.tap(); if (b.dataset.o === 'go') { val = 3; phase = 'idle'; bubble(0, 'Vamos jogar!', 'ok'); A.after(startTurn, 900); } else endHand(1, 1, 'Vocês correram da mão de onze'); };
          return;
        }
        if (onze === 1) {
          const ps = P.filter(p => team(p) === 1); const st = Math.max(...ps.map(strength)) + noise();
          if (st >= 3.6) { val = 3; bubble(ps[0], 'Vamos jogar a de onze!'); A.after(startTurn, 1300); }
          else { bubble(ps[0], 'Corri!', 'ok'); A.after(() => endHand(0, 1, 'Eles correram da mão de onze'), 900); }
          return;
        }
        startTurn();
      }, 650);
    };
    // a 2: passa o celular para quem vai agir
    const view = (p, cb) => { if (!two || (me === p && !veil)) { render(); return cb && cb(); } veil = true; render(); A.pass(NAMES[p], () => { me = p; veil = false; relabel(); render(); cb && cb(); }, 'Não deixe o outro jogador ver as suas cartas!'); };
    const relabel = () => { if (!two || !S[2]) return; const p = vis(2); S[2].querySelector('span').textContent = NAMES[p]; S[2].querySelector('.av').textContent = EM[p]; };
    const startTurn = () => {
      if (over) return; phase = 'play'; asked = false;
      if (two) return view(turn);
      render();
      if (turn !== 0) A.after(() => cpuTurn(turn), 650 + Math.random() * 450);
    };
    const cpuTurn = p => {
      if (over || phase !== 'play' || turn !== p) return;
      const tm = team(p);
      if (!asked && canRaise(tm)) {
        const st = teamStr(tm) + noise(); const bluff = Math.random() < [.03, .07, .1][D];
        if (st > 4.3 || (bluff && rounds.length < 2)) { asked = true; return ask(p); }
      }
      cpuPlay(p);
    };
    const cpuPlay = p => {
      const h = hands[p].slice().sort((a, b) => cp(a) - cp(b)); let c;
      if (ferro || Math.random() < [.35, .08, 0][D]) c = h[A.ri(h.length)];
      else if (!played.length) {
        if (!rounds.length) c = h.length === 3 ? (cp(h[2]) >= 100 && cp(h[1]) >= 7 ? h[1] : h[2]) : h[h.length - 1];
        else if (rounds[rounds.length - 1] === team(p) || rounds[0] === team(p)) c = h[h.length - 1];
        else c = h[h.length - 1];
      } else {
        const top = Math.max(...played.map(pw)), tops = played.filter(x => pw(x) === top), tt = new Set(tops.map(x => team(x.p)));
        const mine = tt.size === 1 && tt.has(team(p)), last = played.length === P.length - 1;
        if (mine && (last || top >= 8)) c = h[0];
        else { const beat = h.filter(x => cp(x) > top); if (beat.length) c = beat[0]; else { const tie = h.find(x => cp(x) === top); c = tie && rounds[0] === team(p) ? tie : h[0]; } }
      }
      play(p, c, false);
    };
    const play = (p, c, cov) => {
      hands[p] = hands[p].filter(x => x !== c); c.up = true; played.push({ p, c, cov }); cob = false;
      A.sfx.tone(cov ? 240 : 460 + played.length * 40, .07, 'triangle', .06);
      if (played.length === P.length) { phase = 'judge'; render(); A.after(judge, 1100); }
      else { turn = nextP(turn); startTurn(); }
    };
    const judge = () => {
      if (over) return;
      const top = Math.max(...played.map(pw)), tops = played.filter(x => pw(x) === top), tt = new Set(tops.map(x => team(x.p)));
      const res = top < 0 ? -1 : tt.size === 1 ? [...tt][0] : -1; rounds.push(res);
      if (res === 0) A.sfx.good(); else if (res === 1) A.sfx.tone(260, .15, 'sine', .07); else bubble('c', 'Empachou! ⚖️', 'info');
      const w = winner();
      if (w !== undefined) return A.after(() => endHand(w, val), 700);
      if (res >= 0) starter = tops[0].p;
      played = []; turn = starter; A.after(startTurn, 450); phase = 'idle'; render();
    };
    const winner = () => {
      const w = [0, 0]; rounds.forEach(r => r >= 0 && w[r]++); if (w[0] >= 2) return 0; if (w[1] >= 2) return 1;
      const [a, b, c] = rounds;
      if (rounds.length >= 2) { if (a === -1 && b !== -1) return b; if (a !== -1 && b === -1) return a; }
      if (rounds.length === 3) return c !== -1 ? c : a !== -1 ? a : -2;
      return undefined;
    };
    const endHand = (tm, pts, why) => {
      phase = 'end'; pend = null; gen++;
      if (tm >= 0) score[tm] = Math.min(12, score[tm] + pts);
      const msg = why || (tm === -2 ? 'Empatou tudo, ninguém marca' : two && tm >= 0 ? `${TN[tm]} ganhou a mão! +${pts}` : tm === 0 ? `Vocês ganharam a mão! +${pts}` : `Eles ganharam a mão +${pts}`);
      bubble('c', msg, tm === 0 || two ? 'ok' : 'info'); if (tm === 0 || two) A.sfx.win(); render();
      if (score[0] >= 12 || score[1] >= 12) {
        over = true; const won = score[0] >= 12;
        if (two) return A.after(() => A.over({ title: `${TN[won ? 0 : 1]} venceu! 🏆`, big: `${score[0]} × ${score[1]}`, sub: 'Truco mano a mano' }), 1700);
        if (won) A.record((A.best() || 0) + 1);
        return A.after(() => A.over({ title: won ? 'Vocês venceram! 🏆' : 'Eles venceram 🐉', big: `${score[0]} × ${score[1]}`, sub: won ? 'Que partida de truco!' : 'Tente de novo!' }), 1700);
      }
      A.after(() => { played = []; newHand(); }, 1900);
    };
    // pedidos de truco
    const ask = p => {
      const to = nextVal(); pend = { p, tm: team(p), to }; phase = 'resp'; render();
      bubble(p, CALL[to]); A.buzz([40, 30, 40]); A.sfx.tone(180, .25, 'sawtooth', .07, 160);
      const other = 1 - pend.tm;
      if (two) return A.after(() => view(other === 0 ? 0 : 2, humanResp), 900);
      if (other === 0) A.after(humanResp, 700); else A.after(cpuResp, 1100);
    };
    const humanResp = () => {
      const { p, to } = pend;
      const pn = panel(T, A, `<h4>${NAMES[p]} pediu ${CALL[to]}</h4><p>Aceitando, a mão vale <b>${to}</b>. Correndo, ${two ? NAMES[p] : 'eles'} ganha${two ? '' : 'm'} <b>${val}</b>.</p><div class="row3"><button class="gold" data-r="ok">Aceito</button><button data-r="run">Correr</button>${to < 12 ? `<button class="hot" data-r="up">${CALL[to + 3]}</button>` : ''}</div>`);
      pn.onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; pn.remove(); A.sfx.tap(); respond(two ? me : 0, b.dataset.r); };
    };
    const cpuResp = () => {
      const tm = 1 - pend.tm, st = teamStr(tm) + noise(), need = [2.3, 2.7, 2.9][D] + (pend.to - 3) * .12;
      respond(P.find(q => team(q) === tm && q !== 0), st > need + 1.9 && pend.to < 12 ? 'up' : st > need ? 'ok' : 'run');
    };
    const respond = (who, r) => {
      const { tm, to } = pend; const resp = who === 0 ? 0 : who;
      if (r === 'run') { bubble(resp, 'Corri! 🏃', 'ok'); pend = null; return A.after(() => endHand(tm, val, two ? `${NAMES[resp]} correu! ${TN[tm]} +${val}` : tm === 0 ? `Eles correram! +${val}` : `Vocês correram. Eles +${val}`), 900); }
      val = to; raiser = tm;
      if (r === 'ok') { bubble(resp, 'Desce! 👊', 'ok'); pend = null; phase = 'play'; if (two) { A.after(() => view(turn), 1000); return; } render(); if (turn !== 0) A.after(() => cpuPlay(turn), 1100); return; }
      pend = null; A.after(() => ask(resp === 0 ? 0 : resp), 300);
    };

    // controles do jogador
    A.on(T.felt, 'click', e => {
      const t = e.target.closest('[data-t]');
      if (t) {
        if (t.dataset.t === 'truco' && phase === 'play' && isMe(turn) && !veil && canRaise(team(turn))) { A.sfx.tap(); ask(turn); }
        if (t.dataset.t === 'cob' && !t.disabled) { cob = !cob; A.sfx.tap(); hud(); }
        return;
      }
      const ce = e.target.closest('.pc'); if (!ce || phase !== 'play' || !isMe(turn) || veil) return;
      const c = (hands[turn] || []).find(x => x.id === +ce.dataset.id); if (!c) return;
      play(turn, c, cob && rounds.length > 0);
    });

    const setup = () => {
      P = trMode === '2x2' ? [0, 1, 2, 3] : [0, 2];
      NAMES = two ? ['Jogador 1', '', 'Jogador 2', ''] : trMode === '2x2' ? ['Você', 'Bia', 'Leo', 'Duda'] : ['Você', '', 'Dragão', ''];
      EM = two ? ['1️⃣', '', '2️⃣', ''] : trMode === '2x2' ? ['🙂', '🦊', '🐻', '🐼'] : ['🙂', '', '🐉', ''];
      S = seats(T, A, NAMES, EM); S.forEach((s, i) => { if (!s) return; if (!NAMES[i]) { s.remove(); S[i] = null; return; } s.querySelector('span').textContent = NAMES[i] + (trMode === '2x2' ? (i === 2 ? ' · parceiro' : '') : ''); });
      info = A.el('div', 'cinfo'); T.felt.appendChild(info);
      vlab = A.el('div', 'vlab'); T.felt.appendChild(vlab);
      tools = T.tools([['truco', 'TRUCO!'], ['cob', '🙈 Coberta']]); bTruco = tools.querySelector('[data-t="truco"]'); bTruco.classList.add('hot'); bCob = tools.querySelector('[data-t="cob"]');
      newGame();
    };
    if (two) { trMode = '1x1'; return setup(); }
    const pick = panel(T, A, `<h4>Truco 🤠</h4><p>Truco paulista: a carta depois da <b>vira</b> é a manilha (♣ Zap &gt; ♥ Copas &gt; ♠ Espadilha &gt; ♦ Pica-fumo). Depois vem 3, 2, Ás, Rei, Valete, Dama, 7, 6, 5, 4. Ganha a mão quem fizer 2 de 3 rodadas. Quem chegar a <b>12 tentos</b> vence!</p><div class="row3"><button class="gold" data-m="2x2">👥 Em dupla (2×2)</button><button data-m="1x1">🤜 Mano a mano</button></div>`);
    pick.onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; trMode = b.dataset.m; pick.remove(); A.sfx.tap(); setup(); };
  } });
})();
