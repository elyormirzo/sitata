// ===== QULAY O'QISH: sozlamalar, PDF «Matn» ko'rinishi, skanerlangan sahifalarni matnga aylantirish (OCR) =====
// - «Aa» paneli: harf o'lchami, fon (ko'zni charchatmaydigan ranglar, tun), qator oralig'i, shrift — brauzerda eslab qolinadi.
// - PDF: «Asl» (sahifa rasmi, masshtab) yoki «Matn» (matn qayta teriladi: telefon ekraniga moslashadi).
//   Matnli PDF — matn PDF ichidan olinadi; skanerlangan (rasm) PDF — Tesseract.js bilan qurilmaning o'zida tanib olinadi.
//   Tanilgan sahifalar shu qurilmada saqlanadi (IndexedDB) — keyingi safar darrov ochiladi.
// - Rasmlar (JPEG, PNG…) tanlansa — bitta PDF kitobga yig'iladi (jsPDF), keyin oddiy PDF kabi yuklanadi.

const TESSERACT_JS = "https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/tesseract.min.js";
const JSPDF_JS = "https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js";

// ---------- Sozlamalar ----------
// [nom, fon, matn rangi, sarlavha fon, chegara, PDF sahifalar orasidagi fon]
const OQ_FONLAR = {
  oq:     ["Oq",      "#FFFFFF", "#1F1A14", "#F6F4EF", "#E2DDD2", "#E9E6DF"],
  qogoz:  ["Qog'oz",  "#FBF5E6", "#3B2A1A", "#F3EAD5", "#DCCDAD", "#E9DFCA"],
  sepiya: ["Sepiya",  "#F1E4C8", "#4A3622", "#E8D8B6", "#CDB88F", "#DCCAA3"],
  yashil: ["Yashil",  "#DDE8D3", "#26331F", "#D0DEC4", "#AFC3A0", "#C5D5B8"],
  tun:    ["Tun",     "#1B1813", "#CDC1AC", "#13110D", "#352E24", "#0E0C09"],
};
const OQ_SHRIFTLAR = { serif: "Lora, Georgia, serif", sans: "Inter, system-ui, sans-serif" };
const OQ_SOZ_KALIT = "sitataOquvchiSoz";
const oqSoz = Object.assign({ olcham: 19, oraliq: 1.7, shrift: "serif", fon: null, zum: 1 }, xotiradanOl(OQ_SOZ_KALIT, {}) || {});
const oqFon = () => OQ_FONLAR[oqSoz.fon] ? oqSoz.fon : (document.documentElement.dataset.mavzu === "tun" ? "tun" : "qogoz");

function oqSozQoll(o) {
  if (!o) return;
  const [, fon, rang, bosh, chegara, orqa] = OQ_FONLAR[oqFon()];
  const s = o.style;
  s.setProperty("--oq-fon", fon); s.setProperty("--oq-rang", rang); s.setProperty("--oq-bosh", bosh);
  s.setProperty("--oq-chegara", chegara); s.setProperty("--oq-orqa", orqa);
  s.setProperty("--oq-olcham", oqSoz.olcham + "px"); s.setProperty("--oq-oraliq", String(oqSoz.oraliq));
  s.setProperty("--oq-shrift", OQ_SHRIFTLAR[oqSoz.shrift] || OQ_SHRIFTLAR.serif);
  o.dataset.fon = oqFon();
  if (typeof epubKitob !== "undefined" && epubKitob && epubKitob.rendition) oqEpubQoll(epubKitob.rendition);
}

function oqEpubQoll(r) {
  const [, fon, rang] = OQ_FONLAR[oqFon()];
  try {
    r.themes.override("color", rang, true);
    r.themes.override("background", fon, true);
    r.themes.override("font-family", OQ_SHRIFTLAR[oqSoz.shrift] || OQ_SHRIFTLAR.serif, true);
    r.themes.override("line-height", String(oqSoz.oraliq), true);
    r.themes.fontSize(oqSoz.olcham + "px");
  } catch (e) { /* eski epub.js — jim */ }
}

function oqSozniOzgartir(o, ozgarish) {
  Object.assign(oqSoz, ozgarish);
  xotiragaYoz(OQ_SOZ_KALIT, oqSoz);
  oqSozQoll(o);
  o.dispatchEvent(new CustomEvent("oq-soz", { detail: ozgarish }));
  const p = o.querySelector(".oq-soz");
  if (p) p.replaceWith(oqSozPaneli(o));
}

// «Aa» tugmasi va paneli
function oqAaTugmasi(o) {
  const b = yarat("button", "oq-aa", "Aa"); b.type = "button";
  b.setAttribute("aria-label", t("O'qish sozlamalari")); b.title = t("O'qish sozlamalari");
  b.addEventListener("click", (e) => {
    e.stopPropagation();
    const bor = o.querySelector(".oq-soz");
    if (bor) bor.remove(); else o.appendChild(oqSozPaneli(o));
  });
  o.addEventListener("click", (e) => { const p = o.querySelector(".oq-soz"); if (p && !p.contains(e.target)) p.remove(); });
  return b;
}

function oqSozPaneli(o) {
  const p = yarat("div", "oq-soz"); p.setAttribute("role", "dialog"); p.setAttribute("aria-label", t("O'qish sozlamalari"));
  p.addEventListener("click", (e) => e.stopPropagation());
  const qator = (nom, ...el) => { const q = yarat("div", "oq-soz-qator"); q.append(yarat("span", "oq-soz-nom", t(nom)), ...el); p.appendChild(q); };
  const tugma = (matn, sinf, f, faol) => {
    const b = yarat("button", "oq-soz-tugma" + (sinf ? " " + sinf : "") + (faol ? " faol" : ""), matn); b.type = "button";
    b.addEventListener("click", f); return b;
  };
  const aslmi = o.dataset.rejim === "asl";
  if (aslmi) {
    const z = Math.round(oqSoz.zum * 100);
    qator("Masshtab",
      tugma("−", "", () => oqSozniOzgartir(o, { zum: Math.max(0.6, Math.round((oqSoz.zum - 0.2) * 10) / 10) })),
      yarat("b", "oq-soz-qiymat", z + "%"),
      tugma("+", "", () => oqSozniOzgartir(o, { zum: Math.min(2.4, Math.round((oqSoz.zum + 0.2) * 10) / 10) })));
  } else {
    qator("Harf o'lchami",
      tugma("A−", "kichik-a", () => oqSozniOzgartir(o, { olcham: Math.max(13, oqSoz.olcham - 1) })),
      yarat("b", "oq-soz-qiymat", String(oqSoz.olcham)),
      tugma("A+", "katta-a", () => oqSozniOzgartir(o, { olcham: Math.min(34, oqSoz.olcham + 1) })));
  }
  const fonlar = yarat("div", "oq-fonlar");
  Object.entries(OQ_FONLAR).forEach(([k, [nom, fon, rang]]) => {
    const b = tugma("Aa", "oq-fon" + (oqFon() === k ? " faol" : ""), () => oqSozniOzgartir(o, { fon: k }));
    b.style.background = fon; b.style.color = rang; b.title = t(nom); b.setAttribute("aria-label", t(nom));
    fonlar.appendChild(b);
  });
  qator("Fon", fonlar);
  if (!aslmi) {
    const or = yarat("div", "oq-guruh");
    [[1.45, "Zich"], [1.7, "O'rta"], [2, "Keng"]].forEach(([v, nom]) => or.appendChild(tugma(t(nom), "", () => oqSozniOzgartir(o, { oraliq: v }), oqSoz.oraliq === v)));
    qator("Qator oralig'i", or);
    const sh = yarat("div", "oq-guruh");
    [["serif", "Lora"], ["sans", "Inter"]].forEach(([k, nom]) => {
      const b = tugma(nom, "", () => oqSozniOzgartir(o, { shrift: k }), oqSoz.shrift === k);
      b.style.fontFamily = OQ_SHRIFTLAR[k]; sh.appendChild(b);
    });
    qator("Shrift", sh);
  }
  return p;
}

// ---------- Tanilgan sahifalar keshi (IndexedDB) ----------
let oqBazaVada = null;
function oqBaza() {
  if (oqBazaVada) return oqBazaVada;
  oqBazaVada = new Promise((ok) => {
    try {
      const r = indexedDB.open("sitataOquvchi", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("sahifalar");
      r.onsuccess = () => ok(r.result); r.onerror = () => ok(null);
    } catch (e) { ok(null); }
  });
  return oqBazaVada;
}
async function keshOl(kalit) {
  const db = await oqBaza(); if (!db) return null;
  return new Promise((ok) => {
    try { const q = db.transaction("sahifalar").objectStore("sahifalar").get(kalit); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); }
    catch (e) { ok(null); }
  });
}
async function keshYoz(kalit, qiymat) {
  const db = await oqBaza(); if (!db) return;
  try { db.transaction("sahifalar", "readwrite").objectStore("sahifalar").put(qiymat, kalit); } catch (e) {}
}

// ---------- Qatorlardan xatboshi: tire bilan bo'lingan so'zlarni qo'shish, sahifa raqamlarini tashlash ----------
function qatorlardanBlok(qatorlar, natija) {
  let m = "";
  for (const q0 of qatorlar) {
    const q = String(q0 || "").replace(/\s+/g, " ").trim();
    if (!q) continue;
    if (!m) m = q;
    else if (/[\-‐¬]$/.test(m) && /^\p{Ll}/u.test(q)) m = m.replace(/[\-‐¬]$/, "") + q;
    else m += " " + q;
  }
  m = m.trim();
  if (!m || /^[\d\s\-–—.,]+$/.test(m) || m.replace(/[^\p{L}]/gu, "").length < 2) return;
  const sarlavha = m.length < 70 && !/[.,;:!?…»"”)]$/.test(m) && m === m.toUpperCase() && /\p{Lu}/u.test(m);
  natija.push({ t: sarlavha ? "h" : "p", m });
}

// Matnli PDF sahifasi: qatorlarni yig'ish va xatboshilarga ajratish (bo'shliq, xatboshi chekinishi, qisqa oxirgi qator)
function pdfMatniniTartibla(tc) {
  const qatorlar = [];
  let joriy = null, oldingi = null;
  for (const i of tc.items) {
    if (typeof i.str !== "string") continue;
    const x = i.transform[4], y = i.transform[5], h = Math.abs(i.height || i.transform[3] || 10);
    if (!joriy || Math.abs(y - joriy.y) > Math.max(2, h * 0.5) || (oldingi && oldingi.hasEOL && i.str.trim())) {
      if (!i.str.trim() && !joriy) { oldingi = i; continue; }
      joriy = { y, x, x2: x + (i.width || 0), h, m: "" }; qatorlar.push(joriy);
    } else if (joriy.m && i.str && !/\s$/.test(joriy.m) && !/^\s/.test(i.str) && x - joriy.x2 > h * 0.15) joriy.m += " ";
    joriy.m += i.str;
    if (i.str.trim()) { joriy.x = Math.min(joriy.x, x); joriy.x2 = Math.max(joriy.x2, x + (i.width || 0)); joriy.h = Math.max(joriy.h, h); }
    oldingi = i;
  }
  const toza = qatorlar.filter((q) => q.m.trim());
  if (!toza.length) return [];
  const orta = (r) => { const s = [...r].sort((a, b) => a - b); return s[Math.floor(s.length / 2)] || 0; };
  const oraliqlar = toza.slice(1).map((q, i) => toza[i].y - q.y).filter((g) => g > 0);
  const gm = orta(oraliqlar) || 14;
  const chap = orta(toza.map((q) => q.x));
  const ong = Math.max(...toza.map((q) => q.x2));
  const kenglik = Math.max(1, ong - chap);
  const natija = [];
  let guruh = [];
  toza.forEach((q, i) => {
    const old = toza[i - 1];
    const yangi = !old
      || (old.y - q.y) > gm * 1.45 || (old.y - q.y) < 0
      || q.x - chap > q.h * 0.8
      || (old.x2 < chap + kenglik * 0.78 && /[.!?:…»"”]$/.test(old.m.trim()));
    if (yangi && guruh.length) { qatorlardanBlok(guruh, natija); guruh = []; }
    guruh.push(q.m);
  });
  if (guruh.length) qatorlardanBlok(guruh, natija);
  return natija;
}

// ---------- OCR (Tesseract.js) ----------
const OCR_TILLAR = { uzb: "O'zbek (lotin)", "uzb_cyrl+rus": "Ўзбек (кирилл)", rus: "Русский", eng: "English" };
const standartOcrTil = () => (TIL === "ru" ? "rus" : TIL === "en" ? "eng" : "uzb");
const kitobOcrTili = (id) => xotiradanOl("sitataOcrTil:" + id, null) || standartOcrTil();
let ocrIshchi = null, ocrIshchiTil = null, ocrJarayon = null, ocrBand = false, ocrBoshTaymer = null;
const ocrNavbatlar = { tez: [], sekin: [] };   // tez — o'quvchi ochib turgan sahifa; sekin — orqa fondagi qayta ishlash

async function ocrIshchiOl(til) {
  if (ocrIshchi && ocrIshchiTil === til) return ocrIshchi;
  if (ocrIshchi) { try { await ocrIshchi.terminate(); } catch (e) {} ocrIshchi = null; }
  if (!window.Tesseract) await skriptYukla(TESSERACT_JS);
  ocrIshchi = await window.Tesseract.createWorker(til.split("+"), 1, { logger: (m) => { if (ocrJarayon) ocrJarayon(m); } });
  ocrIshchiTil = til;
  return ocrIshchi;
}
function ocrNavbat(f, tez = true) {
  return new Promise((ok, xato) => { (tez ? ocrNavbatlar.tez : ocrNavbatlar.sekin).push({ f, ok, xato }); ocrYurit(); });
}
async function ocrYurit() {
  if (ocrBand) return;
  ocrBand = true; clearTimeout(ocrBoshTaymer);
  for (;;) {
    const ish = ocrNavbatlar.tez.shift() || ocrNavbatlar.sekin.shift();
    if (!ish) break;
    try { ish.ok(await ish.f()); } catch (e) { ish.xato(e); }
  }
  ocrBand = false;
  // Bir daqiqa ish bo'lmasa — xotirani bo'shatamiz
  ocrBoshTaymer = setTimeout(() => { if (!ocrBand && ocrIshchi) { const w = ocrIshchi; ocrIshchi = null; ocrIshchiTil = null; w.terminate().catch(() => {}); } }, 60000);
}

// O'zbek lotin matnidagi o' / g' belgilarini bir xil ko'rinishga keltirish
const ozbekBelgilari = (m) => m.replace(/([oOgG])[`´'’ʼ‛]/g, "$1ʻ");

async function sahifaniTani(sahifa, til, xabar) {
  const w = await ocrIshchiOl(til);
  const v = sahifa.getViewport({ scale: 1 });
  const vp = sahifa.getViewport({ scale: Math.min(3.2, 2000 / v.width) });
  const c = document.createElement("canvas"); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
  await sahifa.render({ canvasContext: ctx, viewport: vp }).promise;
  // Kulrangga o'tkazib, kontrastni cho'zamiz — skanerdagi xira, sarg'aygan matn yaxshiroq taniladi
  const img = ctx.getImageData(0, 0, c.width, c.height), d = img.data;
  const gist = new Uint32Array(256);
  for (let i = 0; i < d.length; i += 16) gist[Math.round(d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114)]++;
  const jami = gist.reduce((a, b) => a + b, 0);
  let min = 0, max = 255, yig = 0;
  for (let i = 0; i < 256; i++) { yig += gist[i]; if (yig > jami * 0.01) { min = i; break; } }
  yig = 0;
  for (let i = 255; i >= 0; i--) { yig += gist[i]; if (yig > jami * 0.05) { max = i; break; } }
  const k = 255 / Math.max(40, max - min);
  for (let i = 0; i < d.length; i += 4) {
    const g = Math.max(0, Math.min(255, (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114 - min) * k));
    d[i] = d[i + 1] = d[i + 2] = g;
  }
  ctx.putImageData(img, 0, 0);
  ocrJarayon = xabar;
  try {
    const { data } = await w.recognize(c, {}, { text: true, blocks: true });
    const natija = [];
    const toza = til === "uzb" ? ozbekBelgilari : (x) => x;
    const paragraflar = (data.blocks || []).flatMap((b) => b.paragraphs || []);
    if (paragraflar.length) {
      paragraflar.forEach((p) => qatorlardanBlok((p.lines || []).filter((l) => l.confidence > 30 || (l.text || "").trim().length > 4).map((l) => toza(l.text || "")), natija));
    } else String(data.text || "").split(/\n\s*\n/).forEach((x) => qatorlardanBlok(x.split("\n").map(toza), natija));
    return natija;
  } finally { ocrJarayon = null; }
}

// ---------- Sahifa matni: baza → qurilma keshi → PDF matni yoki OCR ----------
// ctx: { k, hujjat, m, egasi, db: Map(sahifa → bloklar), til: () => "uzb" }
const sahifaVadalari = new Map();
const matnId = (k) => (k.matn_id != null ? k.matn_id : k.id);   // birga o'qishda — asl javon kitobining id si
async function bazadanMatn(m, k) {
  const r = new Map();
  if (!m || !k.fayl_yoli || !/^\d+$/.test(String(matnId(k)))) return r;
  try {
    for (let dan = 0; dan < 20000; dan += 500) {
      const { data, error } = await m.from("kitob_matni").select("sahifa,bloklar").eq("kitob_id", matnId(k)).eq("fayl_yoli", k.fayl_yoli).order("sahifa").range(dan, dan + 499);
      if (error || !Array.isArray(data)) break;
      data.forEach((x) => r.set(x.sahifa, x.bloklar));
      if (data.length < 500) break;
    }
  } catch (e) {}
  return r;
}
async function sahifaBloklari(ctx, n, xabar, tez = true) {
  if (ctx.db && ctx.db.has(n)) return ctx.db.get(n);
  const sahifa = await ctx.hujjat.getPage(n);
  const tc = await sahifa.getTextContent();
  const matnli = tc.items.reduce((x, i) => x + (i.str ? i.str.trim().length : 0), 0) >= 25;
  const til = matnli ? "pdf" : ctx.til();
  const kalit = `v1:${ctx.k.id}:${ctx.k.fayl_yoli || ""}:${n}:${til}`;
  if (sahifaVadalari.has(kalit)) return sahifaVadalari.get(kalit);
  const vada = (async () => {
    let b = await keshOl(kalit);
    if (!b) {
      b = matnli ? pdfMatniniTartibla(tc) : await ocrNavbat(() => sahifaniTani(sahifa, til, xabar || (() => {})), tez);
      keshYoz(kalit, b);
    }
    if (ctx.egasi && ctx.m && ctx.k.fayl_yoli) {
      ctx.m.from("kitob_matni").upsert({ kitob_id: matnId(ctx.k), fayl_yoli: ctx.k.fayl_yoli, sahifa: n, bloklar: b, usul: matnli ? "pdf" : "ocr" }).then(() => {}, () => {});
    }
    if (ctx.db) ctx.db.set(n, b);
    return b;
  })();
  sahifaVadalari.set(kalit, vada);
  vada.catch(() => sahifaVadalari.delete(kalit));
  return vada;
}

// ---------- Kitobni yuklangandan keyin qayta ishlash (orqa fonda, sahifama-sahifa) ----------
const ishlovHolati = new Map();      // kitob_id → { n, N, tugadi, xato }
const navbatdagiKitoblar = new Set();
let ishlovZanjiri = Promise.resolve();
const ishlovBayrogi = (k) => "sitataIshlov:" + k.fayl_yoli;
function ishlovXabari(id, h) { ishlovHolati.set(id, h); window.dispatchEvent(new CustomEvent("kitob-ishlov", { detail: id })); }

function kitobniNavbatga(m, k, fayl) {
  if (!BAZA_YOQIQ || !m || !k || !k.fayl_yoli || faylTuri(k.fayl_nomi || k.fayl_yoli) !== "pdf") return;
  if (xotiradanOl(ishlovBayrogi(k), false)) { ishlovHolati.set(k.id, { tugadi: true }); return; }
  if (navbatdagiKitoblar.has(k.fayl_yoli)) return;
  navbatdagiKitoblar.add(k.fayl_yoli);
  ishlovZanjiri = ishlovZanjiri.then(() => kitobniQaytaIshla(m, k, fayl)).catch(() => {});
}

async function kitobniQaytaIshla(m, k, fayl) {
  try {
    // Avval bazada qancha sahifa tayyorligini tekshiramiz (faylni keraksiz yuklamaslik uchun)
    if (k.sahifalar) {
      const { count } = await m.from("kitob_matni").select("sahifa", { count: "exact", head: true }).eq("kitob_id", k.id).eq("fayl_yoli", k.fayl_yoli);
      if (count != null && count >= k.sahifalar) { xotiragaYoz(ishlovBayrogi(k), true); ishlovXabari(k.id, { tugadi: true }); return; }
    }
    ishlovXabari(k.id, { n: 0, N: k.sahifalar || 0 });
    let buf;
    if (fayl) buf = await fayl.arrayBuffer();
    else { const { data: blob } = await m.storage.from("kitoblar").download(k.fayl_yoli); if (!blob) throw new Error("yuklab"); buf = await blob.arrayBuffer(); }
    const pdfjs = await pdfjsTayyorla();
    const hujjat = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
    const N = hujjat.numPages;
    const ctx = { k, hujjat, m, egasi: true, db: await bazadanMatn(m, k), til: () => kitobOcrTili(k.id) };
    for (let n = 1; n <= N; n++) {
      if (!ctx.db.has(n)) await sahifaBloklari(ctx, n, null, false);
      ishlovXabari(k.id, { n, N });
      await new Promise((ok) => setTimeout(ok, 30));
    }
    xotiragaYoz(ishlovBayrogi(k), true);
    ishlovXabari(k.id, { tugadi: true, N });
    try { hujjat.destroy(); } catch (e) {}
  } catch (e) {
    ishlovXabari(k.id, { xato: true });
  } finally { navbatdagiKitoblar.delete(k.fayl_yoli); }
}

// Javondagi kitob kartasida: «✨ Qayta ishlanmoqda 34 / 300» yoki «✨ Qulay o'qishga tayyor»
function ishlovBelgisi(m, k) {
  const el = yarat("span", "ishlov-belgi");
  const chiz = () => {
    const h = ishlovHolati.get(k.id);
    el.className = "ishlov-belgi" + (h && !h.tugadi && !h.xato ? " jarayon" : "");
    if (!h) { el.textContent = ""; return; }
    if (h.tugadi) { el.textContent = t("✨ Qulay o'qishga tayyor"); return; }
    if (h.xato) { el.textContent = t("Qayta ishlash to'xtadi — kitobni ochsangiz, davom etadi"); return; }
    el.textContent = h.N ? t("✨ Kitob qayta ishlanmoqda: {n} / {N} sahifa", { n: h.n, N: h.N }) : t("✨ Kitob qayta ishlanmoqda…");
    if (h.N) el.style.setProperty("--ulush", (h.n / h.N * 100).toFixed(1) + "%");
  };
  const tingla = (e) => { if (!el.isConnected) { window.removeEventListener("kitob-ishlov", tingla); return; } if (e.detail === k.id) chiz(); };
  window.addEventListener("kitob-ishlov", tingla);
  kitobniNavbatga(m, k);
  chiz();
  return el;
}

// ---------- PDF o'quvchi ----------
let oqTozalash = null;
function oqTozala() {
  if (oqTozalash) { try { oqTozalash(); } catch (e) {} oqTozalash = null; }
  ocrNavbatlar.tez.length = 0;   // yopilgan o'quvchining navbatdagi sahifalari kerak emas (orqa fondagi ish davom etadi)
}

async function pdfjsTayyorla() {
  if (!window.pdfjsLib) await skriptYukla(PDFJS + "pdf.min.js");
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + "pdf.worker.min.js";
  return window.pdfjsLib;
}

async function pdfOquvchi(tana, url, k, joyYoz, jaminiBelgila, o, bosh, m, egasi) {
  const pdfjs = await pdfjsTayyorla();
  const [buf, db] = await Promise.all([fetch(url).then((r) => r.arrayBuffer()), bazadanMatn(m, k)]);
  const hujjat = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
  const N = hujjat.numPages;
  if (jaminiBelgila) jaminiBelgila(N);
  const SAH_KALIT = "sitataPdfSahifa:" + k.id, REJIM_KALIT = "sitataPdfRejim:" + k.id, TIL_KALIT = "sitataOcrTil:" + k.id;
  const tayyorBazada = db.size >= N;

  // Skanerlanganmi? — birinchi sahifalardagi matn miqdoriga qarab
  let belgi = 0;
  const tekshir = Math.min(N, 4);
  for (let n = 1; n <= tekshir; n++) {
    const tc = await (await hujjat.getPage(n)).getTextContent();
    belgi += tc.items.reduce((s, i) => s + (i.str ? i.str.trim().length : 0), 0);
  }
  const skaner = belgi < 40 * tekshir;
  let rejim = xotiradanOl(REJIM_KALIT, null) || "matn";
  let ocrTil = kitobOcrTili(k.id);
  let joriy = Math.min(N, Math.max(1, xotiradanOl(SAH_KALIT, 1) || 1));
  let versiya = 0, kuzatuvchi = null, sahifalar = [];
  const ctx = { k, hujjat, m, egasi: !!egasi, db, til: () => ocrTil };
  if (egasi && !tayyorBazada) kitobniNavbatga(m, k);   // orqa fondagi qayta ishlash ham davom etsin

  // Sarlavhadagi boshqaruv: «Matn / Asl» va (skaner bo'lsa) tanish tili
  const rejimTugma = yarat("button", "oq-rejim"); rejimTugma.type = "button";
  const tilTanla = yarat("select", "oq-til"); tilTanla.setAttribute("aria-label", t("Kitob tili (matnni tanish uchun)"));
  Object.entries(OCR_TILLAR).forEach(([v, nom]) => { const op = yarat("option", "", nom); op.value = v; op.selected = v === ocrTil; tilTanla.appendChild(op); });
  const aa = bosh.querySelector(".oq-aa");
  bosh.insertBefore(rejimTugma, aa); if (skaner && egasi !== false) bosh.insertBefore(tilTanla, rejimTugma);

  const joriySahifa = () => {
    if (tana.scrollTop + tana.clientHeight >= tana.scrollHeight - 4) return N;
    const chiziq = tana.scrollTop + tana.clientHeight / 3;
    let n = 1;
    for (const s of sahifalar) { if (s.offsetTop <= chiziq) n = Number(s.dataset.n); else break; }
    return n;
  };
  const sahifagaBor = (n) => { const s = sahifalar[n - 1]; if (s) tana.scrollTop = Math.max(0, s.offsetTop - 8); };
  let kech = null;
  const surildi = () => {
    clearTimeout(kech);
    kech = setTimeout(() => {
      if (!sahifalar.length) return;
      joriy = joriySahifa(); xotiragaYoz(SAH_KALIT, joriy);
      if (joyYoz) joyYoz(joriy / N, joriy);
    }, 300);
  };
  tana.addEventListener("scroll", surildi);

  // --- «Asl» ko'rinish: sahifa rasmlari, masshtab bilan ---
  async function aslniChiz() {
    const v = versiya;
    const quti = yarat("div", "oquvchi-pdf-sahifalar"); tana.appendChild(quti);
    const kenglik = Math.round(Math.min(tana.clientWidth - 16, 900) * oqSoz.zum);
    quti.classList.toggle("oq-zum", oqSoz.zum > 1);
    const chizilgan = new Set();
    const chiz = async (s) => {
      const n = Number(s.dataset.n); if (chizilgan.has(n)) return; chizilgan.add(n);
      const sahifa = await hujjat.getPage(n);
      if (v !== versiya) return;
      const vp0 = sahifa.getViewport({ scale: 1 });
      const vp = sahifa.getViewport({ scale: (kenglik / vp0.width) * Math.min(window.devicePixelRatio || 1, 2) });
      const c = yarat("canvas"); c.width = vp.width; c.height = vp.height; c.style.width = "100%";
      await sahifa.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
      if (v !== versiya) return;
      s.insertBefore(c, s.firstChild); s.style.height = "auto";
    };
    const v1 = (await hujjat.getPage(1)).getViewport({ scale: 1 }), nisbat = v1.height / v1.width;
    for (let n = 1; n <= N; n++) {
      const s = yarat("div", "pdf-sahifa"); s.style.height = Math.round(kenglik * nisbat) + "px"; s.style.width = kenglik + "px"; s.dataset.n = n;
      s.appendChild(yarat("span", "pdf-raqam", `${n} / ${N}`));
      quti.appendChild(s); sahifalar.push(s);
    }
    kuzatuvchi = new IntersectionObserver((ys) => ys.forEach((y) => { if (y.isIntersecting) chiz(y.target); }), { root: tana, rootMargin: "800px 0px" });
    sahifalar.forEach((s) => kuzatuvchi.observe(s));
  }

  // --- «Matn» ko'rinish: tayyor matn bazadan; bo'lmasa sahifa ko'ringanda matnga aylantiriladi ---
  function matnniChiz() {
    const v = versiya;
    const quti = yarat("div", "oquvchi-matn oq-pdf-matn"); tana.appendChild(quti);
    if (skaner && db.size < N) {
      const e = yarat("div", "oq-eslatma");
      e.append(yarat("b", "", t("🔍 Bu kitob skanerlangan (sahifalari rasm)")),
        yarat("span", "", t("Sahifalar matnga aylantirilmoqda — tayyorlari darrov ochiladi. Tanishda xato bo'lishi mumkin: «Asl» tugmasi asl sahifani ko'rsatadi.")));
      quti.appendChild(e);
    }
    for (let n = 1; n <= N; n++) {
      const s = yarat("section", "oq-sahifa"); s.dataset.n = n;
      s.appendChild(yarat("p", "oq-kutish", t("{n}-sahifa…", { n })));
      quti.appendChild(s); sahifalar.push(s);
    }
    const tayyor = new Set();
    const aylantir = async (s) => {
      const n = Number(s.dataset.n); if (tayyor.has(n)) return; tayyor.add(n);
      const kutish = s.querySelector(".oq-kutish");
      let bloklar = null;
      try {
        if (!db.has(n) && kutish) kutish.textContent = t("{n}-sahifa navbatda…", { n });
        bloklar = await sahifaBloklari(ctx, n, (m) => {
          if (!kutish || v !== versiya) return;
          kutish.textContent = /recogniz/.test(m.status || "")
            ? t("🔍 {n}-sahifa matnga aylantirilmoqda… {f}%", { n, f: Math.round((m.progress || 0) * 100) })
            : t("Matnni tanish vositasi yuklanmoqda…");
        });
      } catch (e) {
        if (v !== versiya) return;
        tayyor.delete(n);
        if (kutish) kutish.textContent = t("{n}-sahifani o'qib bo'lmadi.", { n });
        return;
      }
      if (v !== versiya || !s.isConnected) return;
      const eskiH = s.offsetHeight, tepada = s.offsetTop + eskiH <= tana.scrollTop + 2;
      s.innerHTML = "";
      bloklar.forEach((b) => s.appendChild(yarat(b.t === "h" ? "h3" : "p", b.t === "h" ? "oq-sarlavha" : "", b.m)));
      if (!bloklar.length) {
        const bo = yarat("div", "oq-bosh-sahifa");
        const kor = yarat("button", "matn-tugma", t("Sahifa rasmini ko'rish")); kor.type = "button";
        kor.addEventListener("click", async () => {
          kor.disabled = true;
          const sahifa = await hujjat.getPage(n);
          const v0 = sahifa.getViewport({ scale: 1 });
          const vp = sahifa.getViewport({ scale: (Math.min(quti.clientWidth, 700) / v0.width) * Math.min(window.devicePixelRatio || 1, 2) });
          const c = yarat("canvas", "oq-rasm"); c.width = vp.width; c.height = vp.height;
          await sahifa.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
          bo.replaceWith(c);
        });
        bo.append(yarat("span", "", t("Bu sahifada matn yo'q (rasm yoki bo'sh sahifa).")), kor);
        s.appendChild(bo);
      }
      s.appendChild(yarat("p", "oq-raqam", `— ${n} —`));
      s.classList.add("tayyor");
      if (tepada) tana.scrollTop += s.offsetHeight - eskiH;   // yuqoridagi sahifa o'zgarsa — o'qilayotgan joy sakramasin
    };
    kuzatuvchi = new IntersectionObserver((ys) => ys.forEach((y) => { if (y.isIntersecting) aylantir(y.target); }), { root: tana, rootMargin: "700px 0px" });
    sahifalar.forEach((s) => kuzatuvchi.observe(s));
  }

  async function chiz() {
    versiya++;
    if (kuzatuvchi) kuzatuvchi.disconnect();
    sahifalar = [];
    tana.innerHTML = "";
    o.dataset.rejim = rejim;
    rejimTugma.textContent = rejim === "asl" ? t("📖 Matn") : t("📄 Asl");
    rejimTugma.title = rejim === "asl" ? t("Qulay o'qish: matn ekranga moslashadi") : t("Kitobning asl sahifalari");
    tilTanla.classList.toggle("yashirin", rejim === "asl");
    const p = o.querySelector(".oq-soz"); if (p) p.replaceWith(oqSozPaneli(o));
    if (rejim === "asl") await aslniChiz(); else matnniChiz();
    requestAnimationFrame(() => { sahifagaBor(joriy); if (joyYoz) joyYoz(joriy / N, joriy); });
  }

  rejimTugma.addEventListener("click", () => {
    joriy = joriySahifa();
    rejim = rejim === "asl" ? "matn" : "asl"; xotiragaYoz(REJIM_KALIT, rejim);
    chiz();
  });
  tilTanla.addEventListener("change", () => {
    joriy = joriySahifa(); ocrTil = tilTanla.value; xotiragaYoz(TIL_KALIT, ocrTil);
    db.clear(); xotiragaYoz(ishlovBayrogi(k), false);   // boshqa tilda qaytadan taniladi
    chiz();
  });
  const sozOzgardi = (e) => { if (rejim === "asl" && e.detail && "zum" in e.detail) { joriy = joriySahifa(); chiz(); } };
  o.addEventListener("oq-soz", sozOzgardi);
  oqTozalash = () => { versiya++; if (kuzatuvchi) kuzatuvchi.disconnect(); tana.removeEventListener("scroll", surildi); };
  await chiz();
}

// ---------- Rasmlardan PDF kitob ----------
const RASM_KENGAYTMA = /^(jpe?g|png|webp|gif|bmp|heic|heif|avif)$/;
const rasmFaylmi = (f) => (f.type || "").startsWith("image/") || RASM_KENGAYTMA.test(kengaytma(f.name));

// Tanlangan fayllar → yuklanadigan bitta fayl: bitta kitob fayli bo'lsa — o'zi; faqat rasmlar bo'lsa — PDF
async function fayllarniTayyorla(fayllar, xabarchi) {
  const r = [...(fayllar || [])];
  if (!r.length) return null;
  if (r.length === 1 && !rasmFaylmi(r[0])) return r[0];
  if (!r.every(rasmFaylmi)) throw new Error("aralash");
  return rasmlardanPdf(r, xabarchi);
}

async function rasmniOch(f) {
  try { return await createImageBitmap(f, { imageOrientation: "from-image" }); }
  catch (e) {
    const url = URL.createObjectURL(f);
    try {
      const img = new Image(); img.src = url;
      await img.decode();
      return img;
    } catch (e2) { throw new Error("rasm"); } finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
  }
}

async function rasmlardanPdf(rasmlar, xabarchi) {
  if (!window.jspdf) await skriptYukla(JSPDF_JS);
  rasmlar.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  let doc = null;
  for (let i = 0; i < rasmlar.length; i++) {
    if (xabarchi) xabarchi(t("Rasmlar kitobga yig'ilmoqda: {i} / {n}", { i: i + 1, n: rasmlar.length }));
    const r = await rasmniOch(rasmlar[i]);
    const w = r.width || r.naturalWidth, h = r.height || r.naturalHeight;
    const s = Math.min(1, 2000 / Math.max(w, h));
    const c = document.createElement("canvas"); c.width = Math.round(w * s); c.height = Math.round(h * s);
    const ctx = c.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(r, 0, 0, c.width, c.height);
    if (r.close) r.close();
    const pw = c.width * 0.75, ph = c.height * 0.75, yon = pw > ph ? "l" : "p";
    if (!doc) doc = new window.jspdf.jsPDF({ unit: "pt", format: [pw, ph], orientation: yon, compress: true });
    else doc.addPage([pw, ph], yon);
    doc.addImage(c.toDataURL("image/jpeg", 0.82), "JPEG", 0, 0, pw, ph);
    await new Promise((ok) => setTimeout(ok, 0));
  }
  const nom = fayldanNom(rasmlar[0].name).replace(/\s*\d+$/, "") || "Kitob";
  return new File([doc.output("blob")], nom + ".pdf", { type: "application/pdf" });
}
