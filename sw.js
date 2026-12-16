// sitata.uz xizmat ishchisi (service worker): oflayn ishlash va push-eslatmalar.
// Sayt fayllari o'zgarganda VERSIYA ni oshiring — eski kesh tozalanadi.
const VERSIYA = "sitata-v173";
const ASOSIY = [
  "./", "index.html", "uslub.css", "dizayn.css", "ikonkalar/belgi.svg", "ikonkalar/favicon.svg", "ikonkalar/tirnoq.svg", "manifest.webmanifest",
  "js/mavzu.js", "js/belgilar.js", "js/til.js", "js/tarjima.js", "js/malumotlar.js", "js/oyin.js", "js/oyinjon.js", "js/profil.js", "js/statistika.js", "js/yonmenyu.js", "js/sahifalar.js", "js/birga.js", "js/daraja.js", "js/kitobcha.js", "js/liga.js", "js/javon.js", "js/fayllar.js", "js/oquvchi.js", "js/rasm-tahrir.js", "js/avatar.js", "js/iqtiboslar.js", "js/guruhlar.js", "js/tayyorgarlik.js", "js/nishonlar.js", "js/adabiyot.js", "js/duel.js", "js/jang.js", "js/kitobduel.js", "js/xulosa.js", "js/telegram.js", "js/tgkirish.js", "js/kutibol.js", "js/pwa.js", "js/panel.js", "js/qidiruv.js", "js/yuqori.js", "js/tavsiyalar.js", "js/boshlash.js",
  "ikonkalar/ikonka-192.png", "ikonkalar/ikonka-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSIYA).then((c) => c.addAll(ASOSIY)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((k) => Promise.all(k.filter((n) => n !== VERSIYA && !n.startsWith("sitata-kitob")).map((n) => caches.delete(n))))   // yuklab olingan kitoblar saqlanadi
    .then(() => self.clients.claim()));
});

// Sahifa, JS, CSS — avval internetdan (yangilanishlar darhol ko'rinsin), bo'lmasa keshdan.
// Rasmlar va ikonkalar — avval keshdan. Shriftlar va kutubxona — keshdan, fonda yangilanadi.
// Supabase so'rovlariga tegmaymiz.
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const ozimiz = url.origin === self.location.origin;
  const tashqiKesh = /fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net/.test(url.host);
  if (!ozimiz && !tashqiKesh) return;
  // Profil manzili sitata.uz/mirzo — serverda bunday fayl yo'q; saytning o'zini (index.html) beramiz, u manzilni o'qiydi
  if (ozimiz && req.mode === "navigate" && /^\/@?[A-Za-z0-9_]{3,20}$/.test(url.pathname) && !/^\/(index|sw|muallif|ru|en)$/i.test(url.pathname)) {
    e.respondWith(fetch(new URL("./", self.registration.scope)).then((j) => (j.ok ? saqla(new Request("index.html"), j) : j))
      .catch(() => caches.match("index.html")));
    return;
  }

  if (ozimiz && /\/(rasmlar|ikonkalar)\//.test(url.pathname)) {
    e.respondWith(caches.match(req).then((bor) => bor || fetch(req).then((j) => saqla(req, j))));
    return;
  }
  if (tashqiKesh) {
    e.respondWith(caches.match(req).then((bor) => {
      const tarmoq = fetch(req).then((j) => saqla(req, j)).catch(() => bor);
      return bor || tarmoq;
    }));
    return;
  }
  // JS/CSS: brauzer HTTP keshini chetlab, serverdan tekshirib olamiz (o'zgarmagan bo'lsa 304 — tez), yangilanish darhol ko'rinsin
  const tarmoq = req.mode === "navigate" ? fetch(req) : fetch(req, { cache: "no-cache" });
  e.respondWith(tarmoq.then((j) => saqla(req, j)).catch(() =>
    caches.match(req, { ignoreSearch: req.mode === "navigate" }).then((bor) => bor || caches.match("index.html"))));
});

function saqla(req, javob) {
  if (javob && (javob.ok || javob.type === "opaque")) {
    const nusxa = javob.clone();
    caches.open(VERSIYA).then((c) => c.put(req, nusxa));
  }
  return javob;
}

// ---------- Push-eslatmalar ----------
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || "sitata.uz", {
    body: d.body || "",
    icon: d.icon || "ikonkalar/ikonka-192.png",
    image: d.rasm,
    badge: "ikonkalar/ikonka-192.png",
    tag: d.tag,
    data: { url: d.url || "./" },
    lang: "uz",
  }));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const manzil = new URL(e.notification.data && e.notification.data.url || "./", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((oynalar) => {
    for (const o of oynalar) {
      if (o.url.startsWith(self.registration.scope) && "focus" in o) { o.navigate(manzil); return o.focus(); }
    }
    return self.clients.openWindow(manzil);
  }));
});
