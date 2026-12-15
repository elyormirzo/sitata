// ===== MUALLIF SAHIFALARI (Google uchun statik HTML) =====
// js/malumotlar.js dagi mualliflar va iqtiboslardan har bir muallifga alohida sahifa yasaydi:
//   /muallif/<slug>/      — o'zbekcha      /ru/muallif/<slug>/ — ruscha      /en/muallif/<slug>/ — inglizcha
//   /muallif/, /ru/muallif/, /en/muallif/ — barcha mualliflar ro'yxati
//   sitemap.xml, robots.txt
// Sayt hash (#muallif/...) bilan ishlaydi — Google bunday sahifalarni deyarli indekslamaydi, shuning uchun bu sahifalar kerak.
// Mualliflar yoki iqtiboslar o'zgarganda qayta ishga tushiring:  node asboblar/muallif-sahifalari.js
// Bugungi «Kim aytgan?» iqtibosi sahifada yashiriladi (muallif/kun.js) — o'yin javobi oshkor bo'lmasin.
const fs = require("fs"), path = require("path"), vm = require("vm");
const SAYT = path.join(__dirname, ".."), MANZIL = "https://sitata.uz";
const oqi = (f) => fs.readFileSync(path.join(SAYT, f), "utf8");

// ---------- Ma'lumotlarni yuklash ----------
const ctx = {
  window: {}, console, Intl,
  document: { documentElement: {} },
  localStorage: { getItem: () => null, setItem() {} },
  location: { search: "" }, navigator: { languages: ["uz"] },
};
vm.createContext(ctx);
vm.runInContext(oqi("js/til.js") + "\n;globalThis.__t = TARJIMA;", ctx);
vm.runInContext(oqi("js/tarjima.js"), ctx);
vm.runInContext(oqi("js/malumotlar.js") + "\n;globalThis.__n = { MUALLIFLAR, IQTIBOSLAR, muallifSlug };", ctx);
const { MUALLIFLAR, IQTIBOSLAR, muallifSlug } = ctx.__n, TARJIMA = ctx.__t;

// ---------- Matnlar ----------
const MATN = {
  uz: {
    sarlavha: "{n} — iqtiboslar, hikmatli so'zlar va tarjimai hol", qisqa: "{n} iqtiboslari",
    tavsif: "{n} ({k}, {y}) iqtiboslari va hikmatli so'zlari, qisqacha tarjimai hol. {s} ta iqtibos.",
    iqtiboslari: "Iqtiboslari", mualliflar: "Mualliflar", bosh: "Bosh sahifa", oxshash: "O'xshash mualliflar",
    oyin: "«Kim aytgan?» — har kuni yangi iqtibos, muallifini toping", oyinTugma: "O'ynash →",
    saytda: "Saytda ochish", karta: "Karta yasash", yashirin: "Bu muallifning bitta iqtibosi bugungi «Kim aytgan?» o'yinida — avval o'ynab ko'ring.",
    royxatSarlavha: "Mualliflar — iqtiboslar va hikmatli so'zlar", royxatTavsif: "{m} ta mashhur shoir, yozuvchi, olim va faylasufning iqtiboslari va qisqacha tarjimai holi.",
    royxatIzoh: "{m} ta muallif · {s} ta iqtibos", manba: "Portret: Wikimedia Commons",
  },
  ru: {
    sarlavha: "{n} — цитаты, афоризмы и биография", qisqa: "Цитаты: {n}",
    tavsif: "Цитаты и афоризмы: {n} ({k}, {y}), краткая биография. Цитат: {s}.",
    iqtiboslari: "Цитаты", mualliflar: "Авторы", bosh: "Главная", oxshash: "Похожие авторы",
    oyin: "«Кто сказал?» — каждый день новая цитата, угадайте автора", oyinTugma: "Играть →",
    saytda: "Открыть на сайте", karta: "Создать карточку", yashirin: "Одна цитата этого автора — в сегодняшней игре «Кто сказал?». Сначала сыграйте.",
    royxatSarlavha: "Авторы — цитаты и афоризмы", royxatTavsif: "Цитаты и краткие биографии: {m} известных поэтов, писателей, учёных и философов.",
    royxatIzoh: "Авторов: {m} · цитат: {s}", manba: "Портрет: Wikimedia Commons",
  },
  en: {
    sarlavha: "{n} — quotes, sayings and biography", qisqa: "{n} quotes",
    tavsif: "Quotes and sayings by {n} ({k}, {y}) with a short biography. {s} quotes.",
    iqtiboslari: "Quotes", mualliflar: "Authors", bosh: "Home", oxshash: "Similar authors",
    oyin: "“Who said it?” — a new quote every day, guess the author", oyinTugma: "Play →",
    saytda: "Open on the site", karta: "Make a card", yashirin: "One quote by this author is in today's “Who said it?” game — play it first.",
    royxatSarlavha: "Authors — quotes and sayings", royxatTavsif: "Quotes and short biographies of {m} famous poets, writers, scientists and philosophers.",
    royxatIzoh: "{m} authors · {s} quotes", manba: "Portrait: Wikimedia Commons",
  },
};
const TILLAR = ["uz", "ru", "en"];
const t = (til, s) => (til === "uz" ? s : (TARJIMA[til] && TARJIMA[til][s]) || s);
const q = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k]);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ism = (k, til) => (til === "uz" ? k : MUALLIFLAR[k]["ism_" + til] || k);
const RIM = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI"];
function davr(a, til) {
  if (til === "ru") return a < 0 ? RIM[-a] + " в. до н. э." : RIM[a] + " век";
  if (til === "en") { const n = Math.abs(a), s = n % 100 >= 11 && n % 100 <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" })[n % 10] || "th"; return `${n}${s} century${a < 0 ? " BC" : ""}`; }
  return a < 0 ? "Mil. av. " + RIM[-a] + " asr" : RIM[a] + " asr";
}
function yillar(m, til) {
  const y = m.yillar;
  if (!y) return davr(m.davr, til);
  if (til === "uz") return y;
  let r;
  if ((r = /^(\d+)-yilda tug'ilgan$/.exec(y))) return (til === "ru" ? "род. " : "born ") + r[1];
  if ((r = /^mil\. av\. ([IVX]+) asr$/.exec(y))) return davr(-RIM.indexOf(r[1]), til);
  if ((r = /^mil\. av\. (\d+) – mil\. (\d+)$/.exec(y))) return til === "ru" ? `${r[1]} до н. э. – ${r[2]} н. э.` : `${r[1]} BC – AD ${r[2]}`;
  if ((r = /^mil\. av\. (\d+)–(\d+)$/.exec(y))) return til === "ru" ? `${r[1]}–${r[2]} до н. э.` : `${r[1]}–${r[2]} BC`;
  return y;
}
const prefiks = (til) => (til === "uz" ? "" : "/" + til);
const sahifaManzili = (til, slug) => `${prefiks(til)}/muallif/${slug ? slug + "/" : ""}`;

// Iqtibos shu tilda: matn, asar (tarjimasi yo'q bo'lsa — chiqmaydi)
const iqMatn = (iq, til) => (til === "uz" ? iq.matn : iq[til]);
const iqAsar = (iq, til) => (til === "uz" ? iq.asar : iq["asar_" + til]) || "";
const muallifIqtiboslari = (k, til) => IQTIBOSLAR.map((iq, i) => ({ iq, i })).filter(({ iq }) => iq.muallif === k && iqMatn(iq, til));

function oxshashlar(k) {
  const a = MUALLIFLAR[k];
  return Object.keys(MUALLIFLAR).filter((x) => x !== k).map((x) => {
    const b = MUALLIFLAR[x];
    return { x, ball: (b.kasb === a.kasb) * 2 + (b.yurt === a.yurt) * 1.5 + Math.max(0, 3 - Math.abs(b.davr - a.davr)) * 0.5 };
  }).sort((p, r) => r.ball - p.ball || p.x.localeCompare(r.x)).slice(0, 6).map((o) => o.x);
}

// ---------- Umumiy qolip ----------
const USLUB = `
:root{--fon:#F3ECDD;--karta:#FFFBF2;--matn:#2E2418;--xira:#6B5B47;--urgu:#8C4A2F;--chiziq:#E2D5BC;--yashil:#4F5B3A;--chaqiruv:#4F5B3A}
@media (prefers-color-scheme:dark){:root{--fon:#1C1813;--karta:#26201A;--matn:#EDE3D1;--xira:#B3A48C;--urgu:#E0A27F;--chiziq:#3A3127;--yashil:#9DB07A;--chaqiruv:#3D4A2C}}
*{box-sizing:border-box}
body{margin:0;background:var(--fon);color:var(--matn);font:16px/1.6 Inter,system-ui,sans-serif}
a{color:var(--urgu)}
.ich{max-width:760px;margin:0 auto;padding:0 16px 48px}
.tepa{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 0;border-bottom:1px solid var(--chiziq)}
.logo{font:600 22px/1 "Playfair Display",Georgia,serif;color:var(--matn);text-decoration:none}
.logo span{color:var(--urgu)}
.tillar a{margin-left:10px;font-size:14px;text-decoration:none;color:var(--xira)}
.tillar a[aria-current]{color:var(--matn);font-weight:600}
.yol{font-size:14px;color:var(--xira);margin:16px 0 8px}
.yol a{color:var(--xira)}
.bosh{display:flex;gap:20px;align-items:center;margin:12px 0 8px}
.bosh img{width:112px;height:112px;border-radius:50%;object-fit:cover;flex:none;background:var(--chiziq)}
h1{font:600 clamp(26px,6vw,36px)/1.15 "Playfair Display",Georgia,serif;margin:0 0 6px}
.meta{color:var(--xira);margin:0}
.bio{font-size:17px;margin:18px 0}
h2{font:600 22px/1.3 "Playfair Display",Georgia,serif;margin:32px 0 12px}
.iq{background:var(--karta);border:1px solid var(--chiziq);border-radius:14px;padding:18px 20px;margin:0 0 12px}
.iq blockquote{margin:0;font:500 19px/1.5 Lora,Georgia,serif;white-space:pre-line}
.iq p{margin:8px 0 0;color:var(--xira);font-size:14px}
.iq.yashirin blockquote{display:none}
.chaqiruv{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;background:var(--chaqiruv);color:#fff;border-radius:14px;padding:16px 20px;margin:28px 0}
.chaqiruv a{background:#fff;color:#2E2418;text-decoration:none;font-weight:600;padding:10px 18px;border-radius:999px}
.royxat{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;padding:0;list-style:none}
.royxat a{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;background:var(--karta);border:1px solid var(--chiziq);border-radius:14px;padding:14px 10px;text-decoration:none;color:var(--matn);height:100%}
.royxat img{width:64px;height:64px;border-radius:50%;object-fit:cover;background:var(--chiziq)}
.royxat small{color:var(--xira)}
.havolalar{display:flex;flex-wrap:wrap;gap:8px 18px;margin:8px 0}
.past{border-top:1px solid var(--chiziq);margin-top:40px;padding-top:16px;font-size:14px;color:var(--xira)}
@media (max-width:480px){.bosh{flex-direction:column;align-items:flex-start}.bosh img{width:96px;height:96px}}
`;
const SHRIFT = '<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Lora:wght@500&family=Playfair+Display:wght@600&display=swap" rel="stylesheet">';

function qolip({ til, slug, sarlavha, tavsif, rasm, ichi, jsonld }) {
  const alt = TILLAR.map((x) => `<link rel="alternate" hreflang="${x}" href="${MANZIL}${sahifaManzili(x, slug)}">`).join("")
    + `<link rel="alternate" hreflang="x-default" href="${MANZIL}${sahifaManzili("uz", slug)}">`;
  const tillar = TILLAR.map((x) => `<a href="${sahifaManzili(x, slug)}" hreflang="${x}"${x === til ? ' aria-current="page"' : ""}>${{ uz: "O'zb", ru: "Рус", en: "Eng" }[x]}</a>`).join("");
  return `<!doctype html>
<html lang="${til}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(sarlavha)} | sitata.uz</title>
<meta name="description" content="${esc(tavsif)}">
<link rel="canonical" href="${MANZIL}${sahifaManzili(til, slug)}">${alt}
<meta property="og:type" content="${slug ? "profile" : "website"}"><meta property="og:site_name" content="sitata.uz">
<meta property="og:title" content="${esc(sarlavha)}"><meta property="og:description" content="${esc(tavsif)}">
<meta property="og:url" content="${MANZIL}${sahifaManzili(til, slug)}">${rasm ? `<meta property="og:image" content="${MANZIL}/${esc(rasm)}">` : ""}
<meta name="theme-color" content="#4F5B3A">
<link rel="icon" type="image/png" href="/ikonkalar/favicon-64.png">
${SHRIFT}
<style>${USLUB}</style>
<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, "\\u003c")}</script>
</head>
<body>
<div class="ich">
<header class="tepa"><a class="logo" href="/?til=${til}">“sitata<span>.uz</span></a><nav class="tillar" aria-label="Til">${tillar}</nav></header>
${ichi}
<footer class="past"><a href="/?til=${til}">sitata.uz</a> · <a href="${sahifaManzili(til)}">${MATN[til].mualliflar}</a> · <a href="/rasmlar/manbalar.txt">${MATN[til].manba}</a></footer>
</div>
</body>
</html>
`;
}

// ---------- Muallif sahifasi ----------
function muallifSahifasi(k, til) {
  const m = MUALLIFLAR[k], M = MATN[til], slug = muallifSlug(k), n = ism(k, til);
  const iqlar = muallifIqtiboslari(k, til);
  const bio = (til !== "uz" && m["bio_" + til]) || m.bio || "";
  const meta = `${t(til, m.kasb)} · ${yillar(m, til)} · ${t(til, m.yurt)}`;
  const iqHtml = iqlar.map(({ iq, i }) => {
    const asar = iqAsar(iq, til);
    return `<figure class="iq" data-i="${i}"><blockquote>${esc(iqMatn(iq, til))}</blockquote>${asar ? `<p>— ${esc(asar)}</p>` : ""}</figure>`;
  }).join("\n");
  const oxshash = oxshashlar(k).map((x) => `<a href="${sahifaManzili(til, muallifSlug(x))}">${esc(ism(x, til))}</a>`).join("");
  const ichi = `
<nav class="yol" aria-label="breadcrumb"><a href="/?til=${til}">${M.bosh}</a> › <a href="${sahifaManzili(til)}">${M.mualliflar}</a> › ${esc(n)}</nav>
<main>
<div class="bosh"><img src="/${esc(m.rasm)}" alt="${esc(n)}" width="112" height="112"><div><h1>${esc(n)}</h1><p class="meta">${esc(meta)}</p></div></div>
${bio ? `<p class="bio">${esc(bio)}</p>` : ""}
<h2>${M.iqtiboslari}</h2>
${iqHtml}
<div class="chaqiruv"><span>${M.oyin}</span><a href="/?til=${til}#kim-aytgan">${M.oyinTugma}</a></div>
<div class="havolalar"><a href="/?til=${til}#muallif/${slug}">${M.saytda}</a><a href="/?til=${til}#karta">${M.karta}</a></div>
<h2>${M.oxshash}</h2>
<div class="havolalar">${oxshash}</div>
</main>
<script src="/muallif/kun.js" data-matn="${esc(M.yashirin)}" defer></script>`;
  const jsonld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Person", name: n, alternateName: [k, m.ism_ru, m.ism_en].filter((x) => x && x !== n), description: bio, image: `${MANZIL}/${m.rasm}`, jobTitle: t(til, m.kasb), url: `${MANZIL}${sahifaManzili(til, slug)}` },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: M.bosh, item: MANZIL + "/" },
        { "@type": "ListItem", position: 2, name: M.mualliflar, item: MANZIL + sahifaManzili(til) },
        { "@type": "ListItem", position: 3, name: n, item: MANZIL + sahifaManzili(til, slug) },
      ] },
      ...iqlar.slice(0, 10).map(({ iq }) => ({ "@type": "Quotation", text: iqMatn(iq, til), spokenByCharacter: { "@type": "Person", name: n }, inLanguage: til })),
    ],
  };
  return qolip({
    til, slug, rasm: m.rasm, ichi, jsonld,
    sarlavha: q(M.sarlavha, { n }),
    tavsif: q(M.tavsif, { n, k: t(til, m.kasb).toLowerCase(), y: yillar(m, til), s: iqlar.length }) + (bio ? " " + bio.split(/(?<=\.)\s/)[0] : ""),
  });
}

// ---------- Mualliflar ro'yxati ----------
function royxatSahifasi(til) {
  const M = MATN[til];
  const kalitlar = Object.keys(MUALLIFLAR).filter((k) => muallifIqtiboslari(k, til).length)
    .sort((a, b) => ism(a, til).localeCompare(ism(b, til), til));
  const jami = kalitlar.reduce((s, k) => s + muallifIqtiboslari(k, til).length, 0);
  const li = kalitlar.map((k) => `<li><a href="${sahifaManzili(til, muallifSlug(k))}"><img src="/${esc(MUALLIFLAR[k].rasm)}" alt="" width="64" height="64" loading="lazy"><b>${esc(ism(k, til))}</b><small>${esc(t(til, MUALLIFLAR[k].kasb))} · ${esc(yillar(MUALLIFLAR[k], til))}</small></a></li>`).join("\n");
  const ichi = `
<nav class="yol" aria-label="breadcrumb"><a href="/?til=${til}">${M.bosh}</a> › ${M.mualliflar}</nav>
<main>
<h1>${M.royxatSarlavha}</h1>
<p class="meta">${q(M.royxatIzoh, { m: kalitlar.length, s: jami })}</p>
<div class="chaqiruv"><span>${M.oyin}</span><a href="/?til=${til}#kim-aytgan">${M.oyinTugma}</a></div>
<ul class="royxat">
${li}
</ul>
</main>
<script src="/muallif/kun.js" defer></script>`;
  const jsonld = { "@context": "https://schema.org", "@type": "CollectionPage", name: M.royxatSarlavha, url: MANZIL + sahifaManzili(til),
    mainEntity: { "@type": "ItemList", itemListElement: kalitlar.map((k, i) => ({ "@type": "ListItem", position: i + 1, url: MANZIL + sahifaManzili(til, muallifSlug(k)), name: ism(k, til) })) } };
  return { html: qolip({ til, slug: "", ichi, jsonld, sarlavha: M.royxatSarlavha, tavsif: q(M.royxatTavsif, { m: kalitlar.length }) }), kalitlar };
}

// ---------- Bugungi o'yin iqtibosini yashirish (js/oyin.js dagi tartib bilan bir xil) ----------
function kunSkripti() {
  const oyin = oqi("js/oyin.js");
  const son = (nom) => Number((oyin.match(new RegExp(nom + "\\s*=\\s*(\\d+)")) || [])[1]);
  const ALMASHDI = son("TOPLAM2_ALMASHDI"), ESKI = son("ESKI_TOPLAM2"), SONI = son("TOPLAM2_SONI");
  if (!ALMASHDI || !ESKI || !SONI) throw new Error("js/oyin.js dan o'yin tartibi o'qilmadi");
  const r = [...IQTIBOSLAR.slice(ESKI, SONI), ...IQTIBOSLAR.slice(0, ESKI)].filter((iq) => MUALLIFLAR[iq.muallif] && MUALLIFLAR[iq.muallif].rasm);
  const guruh = new Map();
  r.forEach((iq) => { if (!guruh.has(iq.muallif)) guruh.set(iq.muallif, []); guruh.get(iq.muallif).push(iq); });
  const tartib = [];
  for (let qoldi = true; qoldi;) { qoldi = false; guruh.forEach((x) => { if (x.length) { tartib.push(IQTIBOSLAR.indexOf(x.shift())); qoldi = true; } }); }
  const profil = oqi("js/profil.js");
  const URL_ = (profil.match(/SUPABASE_URL = "([^"]+)"/) || [])[1], KALIT = (profil.match(/SUPABASE_KALIT = "([^"]+)"/) || [])[1];
  if (!URL_ || !KALIT) throw new Error("js/profil.js dan Supabase manzili o'qilmadi");
  return `// Avtomatik yasalgan (asboblar/muallif-sahifalari.js).
// 1) Statistika: sahifa ochilganini yozadi (js/statistika.js bilan bir xil: brauzerdagi tasodifiy id, ism/email/IP yo'q).
// 2) Bugungi «Kim aytgan?» iqtibosini muallif sahifasida yashiradi.
(function () {
  if (navigator.webdriver) return;
  var id; try { id = localStorage.getItem("sitataMehmon"); if (!/^[a-z0-9]{12,32}$/.test(id || "")) { id = ""; for (var i = 0; i < 12; i++) id += Math.floor(Math.random() * 36).toString(36); id += Date.now().toString(36); localStorage.setItem("sitataMehmon", id); } } catch (e) { return; }
  var til = document.documentElement.lang;
  var yoz = function (bolim, manba) {
    try { fetch(${JSON.stringify(URL_ + "/rest/v1/rpc/tashrif_yoz")}, { method: "POST", keepalive: true,
      headers: { apikey: ${JSON.stringify(KALIT)}, Authorization: "Bearer " + ${JSON.stringify(KALIT)}, "Content-Type": "application/json" },
      body: JSON.stringify({ p_mehmon: id, p_bolim: bolim, p_til: til, p_manba: manba || null }) }).catch(function () {}); } catch (e) {}
  };
  var bugun = new Date(Date.now() + 5 * 3600 * 1000).toISOString().slice(0, 10), oldin = null;
  try { oldin = sessionStorage.getItem("sitataKirishKuni"); sessionStorage.setItem("sitataKirishKuni", bugun); } catch (e) {}
  if (oldin !== bugun) {
    var h = ""; try { h = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : ""; } catch (e) {}
    var m = !h || h === location.hostname ? null : /(^|\.)google\./.test(h) ? "google" : /(^|\.)yandex\./.test(h) || h === "ya.ru" ? "yandex"
      : /(^|\.)(t\.me|telegram\.org|telegram\.me)$/.test(h) ? "telegram" : h.replace(/[^a-z0-9.-]/g, "").slice(0, 40);
    yoz("_kirish", m);
  }
  yoz("muallif-sahifa");
})();
(function () {
  var T = ${JSON.stringify(tartib)}, A = ${ALMASHDI};
  var kun = Math.floor((Date.now() + 5 * 3600 * 1000) / 86400000);
  if (kun < A) return;
  var el = document.querySelector('.iq[data-i="' + T[(kun - A) % T.length] + '"]');
  if (!el) return;
  // O'yinni bugun o'ynab bo'lganlarga — yashirmaymiz (js/oyin.js: OYIN_KALITI)
  var til = document.documentElement.lang;
  try { var h = JSON.parse(localStorage.getItem(til === "uz" ? "kimAytganJoy" : "kimAytganJoy_" + til) || "null"); if (h && h.kun === kun && h.tugadi) return; } catch (e) {}
  var s = document.currentScript || document.querySelector('script[data-matn]');
  el.classList.add("yashirin");
  var p = document.createElement("p"); p.textContent = s.getAttribute("data-matn") + " ";
  var a = document.createElement("a"); a.href = "/#kim-aytgan"; a.textContent = "→"; p.appendChild(a);
  var eski = el.querySelector("p"); if (eski) eski.remove();
  el.appendChild(p);
})();
`;
}

// ---------- Yozish ----------
const yoz = (f, matn) => { const p = path.join(SAYT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, matn); };
for (const til of TILLAR) fs.rmSync(path.join(SAYT, prefiks(til).slice(1), "muallif"), { recursive: true, force: true });
const urllar = ["/"];
let soni = 0;
for (const til of TILLAR) {
  const { html, kalitlar } = royxatSahifasi(til);
  yoz(path.join(prefiks(til).slice(1), "muallif/index.html"), html);
  urllar.push(sahifaManzili(til));
  for (const k of kalitlar) {
    yoz(path.join(prefiks(til).slice(1), "muallif", muallifSlug(k), "index.html"), muallifSahifasi(k, til));
    urllar.push(sahifaManzili(til, muallifSlug(k)));
    soni++;
  }
}
yoz("muallif/kun.js", kunSkripti());
const bugun = new Date().toISOString().slice(0, 10);
yoz("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urllar.map((u) => `  <url><loc>${MANZIL}${u}</loc><lastmod>${bugun}</lastmod></url>`).join("\n")}\n</urlset>\n`);
yoz("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${MANZIL}/sitemap.xml\n`);
console.log(`Muallif sahifalari: ${soni} ta (3 tilda), sitemap: ${urllar.length} ta manzil`);
