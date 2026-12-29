// Modo offline. O scripts/montar.mjs escreve antes disto a versão e a lista de arquivos.
// O GitHub Pages divide a mesma origem entre apps: aqui só se mexe em cache "alvorada-".
const { versao, arquivos } = self.ALVORADA || { versao: 'dev', arquivos: [] };
const CACHE = `alvorada-${versao}`;

// addAll é tudo ou nada: se um arquivo falhar, a versão anterior continua valendo inteira.
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(arquivos.map((a) => new Request(a, { cache: 'reload' })))));
});

// Sem skipWaiting: a versão nova só assume quando o app antigo é fechado, sem misturar arquivos.
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((nomes) => Promise.all(nomes.filter((n) => n.startsWith('alvorada-') && n !== CACHE).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});

// A página vem da rede, para pegar versão nova. Rede lenta ou ausente cai na guardada.
async function pagina(pedido) {
  let daRede;
  try {
    daRede = await fetch(pedido, { signal: AbortSignal.timeout(3000) });
    if (daRede.ok || daRede.type === 'opaqueredirect') return daRede;
  } catch { /* sem rede */ }
  return (await caches.match('./', { cacheName: CACHE })) || daRede || fetch(pedido);
}

// Os outros arquivos têm a versão no endereço: o guardado serve sempre.
const arquivo = async (pedido) => (await caches.match(pedido)) || fetch(pedido);

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  e.respondWith(e.request.mode === 'navigate' ? pagina(e.request) : arquivo(e.request));
});
