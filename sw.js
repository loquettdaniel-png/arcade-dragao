// Arcade do Dragão: sempre pega a versão mais nova quando tem internet; sem internet usa a cópia salva
const V = 'arc-v11';
const SHELL = ['./', 'index.html', 'hub.css', 'hub.js', 'games/classicos.js', 'games/tabuleiro.js', 'games/reflexo.js', 'games/puzzle.js', 'games/cartas.js', 'games/truco.js', 'games/cartas2.js', 'games/tab4.js', 'games/puz4.js', 'games/tab2.js', 'games/tab3.js', 'games/puz2.js', 'games/puz3.js', 'games/acao2.js', 'games/acao3.js', 'games/acao4.js', 'games/meus.js', 'games/meus2.js', 'games/mais.js', 'games/novos1.js', 'games/novos2.js', 'games/novos3.js', 'manifest.webmanifest', 'icons/arc-192.png', 'icons/dragon.svg', 'games/voo/', 'games/voo/index.html', 'games/voo/game.css', 'games/voo/game.js', 'games/voo/icons/dragon.svg', 'games/voo/icons/vd-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('arc-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const save = res => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(V).then(c => c.put(e.request, cp)); } return res; };
  if (u.origin === location.origin) {
    // arquivos do app: internet primeiro (sem cache do navegador), cópia salva se estiver offline
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(save).catch(() => caches.match(e.request).then(hit => hit || caches.match('index.html'))));
    return;
  }
  // fontes: cópia salva primeiro
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(save)));
});
