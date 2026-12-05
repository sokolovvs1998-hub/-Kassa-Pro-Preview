// Kassa Pro: cache only this application's own resources.
const CACHE = 'kassa-preview-v3-cache-5cda2d9';
const ROOT = new URL('./', self.location.href);
const HOME = new URL('index.html', ROOT).href;
self.addEventListener('install', e => {
  const files=['','index.html','src/finance/core.js','src/finance/sqlite-storage.js','src/finance/receipt.js','src/finance/scan-ui.js','manifest.json','icon.svg','vendor/pdf.min.js','vendor/pdf.worker.min.js',...['tesseract.min.js','worker.min.js','tesseract-core-lstm.wasm.js','tesseract-core-simd-lstm.wasm.js','opencv.js','jsQR.js','rus.traineddata','eng.traineddata'].map(f=>'vendor/scan/'+f)];
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(files.map(f=>new URL(f,ROOT).href))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('kassa-preview-v3-cache-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== ROOT.origin || !url.pathname.startsWith(ROOT.pathname)) return;
  e.respondWith(fetch(e.request).then(async response => {
    if (response.ok && response.type === 'basic') {
      const c = await caches.open(CACHE);
      await c.put(e.request, response.clone()).catch(() => {});
    }
    return response;
  }).catch(async () => {
    const c = await caches.open(CACHE);
    return (await c.match(e.request)) || (e.request.mode === 'navigate' ? await c.match(HOME) : null) || Response.error();
  }));
});
