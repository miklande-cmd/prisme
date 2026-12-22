const V = "66f9f6665e02", F = ["./","app.bin","manifest.webmanifest","logo-prisme-192.png","logo-prisme-512.png"];
const db = f => new Promise((ok, no) => { const r = indexedDB.open("prisme-app", 1); r.onupgradeneeded = () => r.result.createObjectStore("f"); r.onerror = () => no(r.error); r.onsuccess = () => { const t = r.result.transaction("f", "readwrite"), q = f(t.objectStore("f")); t.oncomplete = () => { r.result.close(); ok(q && q.result); }; t.onerror = t.onabort = () => { r.result.close(); no(t.error); }; }; });
const load = async () => { const L = await Promise.all(F.map(async f => { const r = await fetch(f, { cache: "reload" }); if (!r.ok) throw new Error(f); return [f, { b: await r.arrayBuffer(), t: r.headers.get("content-type") }]; })); await db(s => { for (const [k, v] of L) s.put(v, k); return s.put(V, "version"); }); };
self.addEventListener("install", e => e.waitUntil(load().then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url), k = u.href.split(/[?#]/)[0].slice(self.registration.scope.length).replace(/^(index\.html)?$/, "./");
  if (e.request.method !== "GET" || !F.includes(k)) return;
  e.respondWith(db(s => s.get(k)).catch(() => null).then(x => x ? new Response(x.b, { headers: { "content-type": x.t || "" } }) : fetch(e.request)));
});
