// Makes the arcade installable and playable offline.
// Online, pages always come from the network, so a new game build shows straight away.
// Games are found through the PLAY links on the home page: nothing to edit here for a new game.
const CACHE = 'mygames-v1';
const SHELL = ['/', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/apple-touch-icon.png'];

// "/games/x/", "/games/x" and "/games/x/index.html" are the same page.
const keyOf = url => {
  const u = new URL(url, self.location.origin);
  return u.origin + (u.pathname.replace(/\/index(\.html)?$/, '/').replace(/\/+$/, '') || '/');
};

async function save(url, res) {
  // Browsers refuse a redirected response for a page, so store a clean copy.
  const clean = new Response(await res.blob(), { status: 200, headers: res.headers });
  await (await caches.open(CACHE)).put(keyOf(url), clean);
}

async function fetchAndSave(url) {
  const res = await fetch(url, { cache: 'no-cache' });
  if (res.status !== 200) throw new Error(url + ' returned ' + res.status);
  await save(url, res);
}

async function saveGames() {
  const home = await caches.match(keyOf('/'));
  const html = home ? await home.text() : '';
  const games = [...new Set([...html.matchAll(/href="\/?(games\/[^"#?]+)"/g)].map(m => '/' + m[1]))];
  await Promise.allSettled(games.map(fetchAndSave));
}

self.addEventListener('install', e => e.waitUntil(
  Promise.all(SHELL.map(fetchAndSave)).then(saveGames).then(() => self.skipWaiting())
));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('mygames-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin || request.headers.has('range')) return;
  const network = fetch(request);
  e.waitUntil(network.then(async res => {
    if (res.status !== 200) return;
    await save(request.url, res.clone());
    if (request.mode === 'navigate' && keyOf(request.url) === keyOf('/')) await saveGames();
  }).catch(() => {}));
  e.respondWith(network.catch(async () => (await caches.match(keyOf(request.url))) || Response.error()));
});
