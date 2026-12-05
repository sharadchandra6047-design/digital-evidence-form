// Keeps a copy of the form in the browser so the link opens without internet.
// Online: fetch the latest version (and refresh the copy). Offline or very slow: use the copy.
const CACHE = "evidence-form";
const FILES = ["./", "./index.html"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const fromCache = () => caches.match(req, {ignoreSearch: true}).then(r => r || caches.match("./index.html"));
  const fromNet = fetch(req).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return r;
  });
  // ponytail: 4 s cap on a slow network, then the saved copy; raise it if updates keep missing on slow links
  const slow = new Promise(res => setTimeout(() => fromCache().then(r => r && res(r)), 4000));
  e.respondWith(Promise.race([fromNet, slow]).catch(fromCache));
});
