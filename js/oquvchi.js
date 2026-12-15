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
const OQ_SHRIFTLAR = { serif: "Literata, Lora, Georgia, serif", sans: "-apple-system, BlinkMacSystemFont, Inter, system-ui, sans-serif" };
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
    [["serif", "Literata"], ["sans", "Inter"]].forEach(([k, nom]) => {
      const b = tugma(nom, "", () => oqSozniOzgartir(o, { shrift: k }), oqSoz.shrift === k);
      b.style.fontFamily = OQ_SHRIFTLAR[k]; sh.appendChild(b);
    });
    qator("Shrift", sh);
    if (!(oqJoriy && oqJoriy.epub)) p.appendChild(korinishQismi(o));
    if (oqJoriy && !oqJoriy.himoya) p.appendChild(belgilarQismi(o));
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
let OCR_KENGLIK = 1600;   // sahifa shu kenglikda (piksel) tanib olinadi — o'lchovda 2000 bilan aniqlik bir xil, tezroq
const OCR_TILLAR = { uzb: "O'zbek (lotin)", "uzb_cyrl+rus": "Ўзбек (кирилл)", rus: "Русский", eng: "English" };
const standartOcrTil = () => (TIL === "ru" ? "rus" : TIL === "en" ? "eng" : "uzb");
const kitobOcrTili = (id) => xotiradanOl("sitataOcrTil:" + id, null) || standartOcrTil();

// Bir vaqtda nechta sahifa tanilsin: protsessor yadrolari va xotiraga qarab (telefonda odatda 2–3, kompyuterda 3–4)
const OCR_PARALLEL = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1, (navigator.deviceMemory || 4) >= 4 ? 4 : 2));
const ocrIshchilar = [];   // { w, til, band, xabar }
const ocrNavbatlar = { tez: [], sekin: [] };   // tez — o'quvchi ochib turgan sahifa; sekin — orqa fondagi qayta ishlash
let ocrFaol = 0, ocrSekinFaol = 0, ocrBoshTaymer = null;

// Bo'sh ishchini olish (kerak bo'lsa yangisini yaratish yoki boshqa tilga o'tkazish)
async function ocrIshchiOl(til) {
  let i = ocrIshchilar.find((x) => !x.band && x.til === til);
  if (!i && ocrIshchilar.length < OCR_PARALLEL) {
    i = { w: null, til, band: true, xabar: null };
    ocrIshchilar.push(i);
    try {
      if (!window.Tesseract) await skriptYukla(TESSERACT_JS);
      i.w = await window.Tesseract.createWorker(til.split("+"), 1, { logger: (m) => { if (i.xabar) i.xabar(m); } });
    } catch (e) { ocrIshchilar.splice(ocrIshchilar.indexOf(i), 1); throw e; }
    return i;
  }
  if (!i) {
    i = ocrIshchilar.find((x) => !x.band);
    if (!i) throw new Error("band");
    i.band = true;
    try { await i.w.reinitialize(til.split("+"), 1); i.til = til; }
    catch (e) { try { await i.w.terminate(); } catch (x) {} i.w = await window.Tesseract.createWorker(til.split("+"), 1, { logger: (m) => { if (i.xabar) i.xabar(m); } }); i.til = til; }
    return i;
  }
  i.band = true;
  return i;
}
function ocrNavbat(f, tez = true) {
  return new Promise((ok, xato) => { (tez ? ocrNavbatlar.tez : ocrNavbatlar.sekin).push({ f, ok, xato, tez }); ocrYurit(); });
}
function ocrYurit() {
  clearTimeout(ocrBoshTaymer);
  // Bitta ishchini o'quvchi uchun bo'sh qoldiramiz — ochiq sahifa orqa fondagi ish ortidan kutib qolmasin
  const sekinChegara = OCR_PARALLEL >= 3 && typeof oqJoriy !== "undefined" && oqJoriy ? OCR_PARALLEL - 1 : OCR_PARALLEL;
  while (ocrFaol < OCR_PARALLEL) {
    let ish = ocrNavbatlar.tez.shift();
    if (!ish && ocrSekinFaol < sekinChegara) ish = ocrNavbatlar.sekin.shift();
    if (!ish) break;
    ocrFaol++; if (!ish.tez) ocrSekinFaol++;
    Promise.resolve().then(ish.f).then(ish.ok, ish.xato).finally(() => {
      ocrFaol--; if (!ish.tez) ocrSekinFaol--;
      ocrYurit();
    });
  }
  if (!ocrFaol) {
    // Bir daqiqa ish bo'lmasa — xotirani bo'shatamiz
    ocrBoshTaymer = setTimeout(() => {
      if (ocrFaol) return;
      ocrIshchilar.splice(0).forEach((i) => { if (i.w) i.w.terminate().catch(() => {}); });
    }, 60000);
  }
}

// OCR da yopishib qolgan so'zlarni ajratish: «qiling40Yashirin» → «qiling 40 Yashirin», «yuvishOdamlar» → «yuvish Odamlar»
const ocrTozala = (m) => String(m || "")
  .replace(/(\p{Ll})(\d)/gu, "$1 $2")
  .replace(/(\d)(\p{Lu})/gu, "$1 $2")
  .replace(/(\p{Ll}{2})(\p{Lu}\p{Ll}{2})/gu, "$1 $2");

// O'zbek lotin matnidagi o' / g' belgilarini bir xil ko'rinishga keltirish
const ozbekBelgilari = (m) => m.replace(/([oOgG])[`´'’ʼ‛]/g, "$1ʻ");

async function sahifaniTani(sahifa, til, xabar) {
  const ishchi = await ocrIshchiOl(til);
  try { return await sahifaniTaniIshchida(sahifa, til, xabar, ishchi); }
  finally { ishchi.band = false; ishchi.xabar = null; }
}
async function sahifaniTaniIshchida(sahifa, til, xabar, ishchi) {
  const w = ishchi.w;
  const v = sahifa.getViewport({ scale: 1 });
  const vp = sahifa.getViewport({ scale: Math.min(3.2, OCR_KENGLIK / v.width) });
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
  ishchi.xabar = xabar;
  {
    const { data } = await w.recognize(c, {}, { text: true, blocks: true });
    const natija = [];
    const toza = til === "uzb" ? ozbekBelgilari : (x) => x;
    const paragraflar = (data.blocks || []).flatMap((b) => b.paragraphs || []);
    if (paragraflar.length) {
      paragraflar.forEach((p) => {
        const qatorlar = (p.lines || []).filter((l) => l.confidence >= 55 || (l.confidence >= 35 && matnSifati(l.text) >= 0.7));
        const kenglik = (l) => (l.bbox ? l.bbox.x1 - l.bbox.x0 : 0);
        const eng = Math.max(1, ...qatorlar.map(kenglik));
        // Qisqa qator (sarlavha, muallif, xatbosh oxiri) — guruh shu yerda tugaydi
        let guruh = [];
        qatorlar.forEach((l) => {
          guruh.push(toza(l.text || ""));
          if (kenglik(l) < eng * 0.72) { qatorlardanBlok(guruh, natija); guruh = []; }
        });
        if (guruh.length) qatorlardanBlok(guruh, natija);
      });
    } else String(data.text || "").split(/\n\s*\n/).forEach((x) => qatorlardanBlok(x.split("\n").map(toza), natija));
    const toza2 = natija.filter((b) => matnSifati(b.m) >= 0.55).map((b) => ({ ...b, m: ocrTozala(b.m) }));
    // Tanish ishonchi past (bezakli shrift, rasm, jadval) — sahifa asl rasmi bilan ko'rsatiladi
    if (typeof data.confidence === "number" && data.confidence < 62 && toza2.length) toza2.unshift({ t: "rasm", m: "" });
    return toza2;
  }
}

// ---------- Matn sifati ----------
// Ba'zi PDF larda matn buzuq shrift kodlashi bilan saqlangan: ekranda to'g'ri, ichida esa «HKnOGDG?AP9iT».
// Bunday matn va OCR ning ma'nosiz qatorlari aniqlanadi: so'zlarning qanchasi «haqiqiy so'z»ga o'xshaydi.
const UNLI_HARF = /[aeiouyаеёиоуыэюяўөүæøåäöü]/i;
function matnSifati(matn) {
  const asl = String(matn || "");
  // Ko'rinmas boshqaruv belgilari (\u0001…) — buzuq shrift kodlashining aniq belgisi
  const boshqaruv = (asl.match(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFD]/g) || []).length;
  if (boshqaruv > 2 && boshqaruv / Math.max(1, asl.length) > 0.005) return 0;
  const s = asl.replace(/\s+/g, " ").trim();
  if (s.length < 24) return 1;
  const belgilar = (s.match(/[?\[\]{}#$%^*<>\\|~=+@_]/g) || []).length / s.length;
  // Betaraf bo'laklar hisobga olinmaydi: raqamlar («2024-yil», «9:30»), tire, haqiqiy bir harfli so'zlar (va, и, в, a, I…)
  const betaraf = (w) => /^[—–-]+$/.test(w) || /^[(«"“]?\d[\d.,:\/–-]*(-?\p{L}{1,6})?[).,;:»"”]?$/u.test(w) || /^[«"“(]?[aiuoeyаиявсукоюжбAIUOEYАИЯВСУКОЮЖБ][,.;:)»"”]?$/u.test(w);
  const hammasi = s.split(" ").filter((w) => !betaraf(w));
  if (!hammasi.length) return 1;
  const sozlar = hammasi.filter((w) => w.replace(/[^\p{L}]/gu, "").length >= 2);
  if (!sozlar.length) return 0;
  let yaxshi = 0;
  for (const w of sozlar) {
    const x = w.replace(/^[«"“„(\[‘'—–-]+|[»"”).,;:!?…'’—–-]+$/gu, "");
    if (/^[\p{L}ʻʼ'’‘\-]+$/u.test(x) && UNLI_HARF.test(x) && !/\p{Ll}\p{Lu}/u.test(x)) yaxshi++;
  }
  // Haqiqiy so'zlar barcha bo'laklarga nisbatan (OCR chiqindisi — asosan bitta harf va tinish belgilari)
  return (yaxshi / hammasi.length) * (belgilar > 0.02 ? 0.5 : 1);
}
const bloklarYaroqli = (b) => matnSifati((b || []).map((x) => x.m).join(" ")) >= 0.6;

// ---------- Sahifa matni: baza → qurilma keshi → PDF matni yoki OCR ----------
// ctx: { k, hujjat, m, egasi, db: Map(sahifa → bloklar), til: () => "uzb" }
const sahifaVadalari = new Map();
const matnId = (k) => (k.matn_id != null ? k.matn_id : k.id);   // birga o'qishda — asl javon kitobining id si
async function bazadanMatn(m, k) {
  const r = new Map();
  if (!m || !k.fayl_yoli || !/^\d+$/.test(String(matnId(k)))) return r;
  try {
    for (let dan = 0; dan < 20000; dan += 500) {
      const { data, error } = await m.from("kitob_matni").select("sahifa,bloklar,usul").eq("kitob_id", matnId(k)).eq("fayl_yoli", k.fayl_yoli).order("sahifa").range(dan, dan + 499);
      if (error || !Array.isArray(data)) break;
      data.forEach((x) => { if (x.usul !== "pdf" || bloklarYaroqli(x.bloklar)) r.set(x.sahifa, x.bloklar); });
      if (data.length < 500) break;
    }
  } catch (e) {}
  return r;
}
async function sahifaBloklari(ctx, n, xabar, tez = true) {
  if (ctx.db && ctx.db.has(n)) return ctx.db.get(n);
  const sahifa = await ctx.hujjat.getPage(n);
  const tc = await sahifa.getTextContent();
  let matnli = tc.items.reduce((x, i) => x + (i.str ? i.str.trim().length : 0), 0) >= 25;
  const pdfBloklar = matnli ? pdfMatniniTartibla(tc) : null;
  if (matnli && !bloklarYaroqli(pdfBloklar)) matnli = false;   // buzuq kodlangan matn — sahifani rasm sifatida o'qiymiz
  const til = matnli ? "pdf" : ctx.til();
  const kalit = `v2:${ctx.k.id}:${ctx.k.fayl_yoli || ""}:${n}:${til}`;
  if (sahifaVadalari.has(kalit)) return sahifaVadalari.get(kalit);
  const vada = (async () => {
    let b = await keshOl(kalit);
    if (!b) {
      b = matnli ? pdfBloklar : await ocrNavbat(() => sahifaniTani(sahifa, til, xabar || (() => {})), tez);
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
const ishlovBayrogi = (k) => "sitataIshlov2:" + k.fayl_yoli;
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
    // Avval bazada qancha yaroqli sahifa borligini tekshiramiz (faylni keraksiz yuklamaslik uchun)
    const tayyor = await bazadanMatn(m, k);
    if (k.sahifalar && tayyor.size >= k.sahifalar) { xotiragaYoz(ishlovBayrogi(k), true); ishlovXabari(k.id, { tugadi: true }); return; }
    ishlovXabari(k.id, { n: 0, N: k.sahifalar || 0 });
    let buf;
    if (fayl) buf = await fayl.arrayBuffer();
    else buf = await (await kitobFayliniOl(m, k)).arrayBuffer();
    const pdfjs = await pdfjsTayyorla();
    const hujjat = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
    const N = hujjat.numPages;
    const ctx = { k, hujjat, m, egasi: true, db: tayyor, til: () => kitobOcrTili(k.id) };
    // O'qilayotgan joydan boshlaymiz (keyin boshiga qaytamiz) — kerakli sahifalar birinchi tayyor bo'ladi
    const boshi = Math.min(N, Math.max(1, xotiradanOl("sitataPdfSahifa:" + k.id, 0) || k.sahifa || 1));
    const tartib = [];
    for (let n = boshi; n <= N; n++) tartib.push(n);
    for (let n = 1; n < boshi; n++) tartib.push(n);
    let keyingi = 0, tayyorSoni = tartib.filter((n) => ctx.db.has(n)).length;
    ishlovXabari(k.id, { n: tayyorSoni, N });
    // Bir nechta sahifa bir vaqtda (OCR_PARALLEL); matnli sahifalar bir zumda o'tadi
    await Promise.all(Array.from({ length: OCR_PARALLEL }, async () => {
      while (keyingi < tartib.length) {
        const n = tartib[keyingi++];
        if (ctx.db.has(n)) continue;
        await sahifaBloklari(ctx, n, null, false);
        ishlovXabari(k.id, { n: ++tayyorSoni, N });
        await new Promise((ok) => setTimeout(ok, 20));
      }
    }));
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
    if (h.tugadi) { el.textContent = t("Qulay o'qishga tayyor"); return; }
    if (h.xato) { el.textContent = t("Qayta ishlash to'xtadi — kitobni ochsangiz, davom etadi"); return; }
    el.textContent = h.N ? t("Kitob qayta ishlanmoqda: {n} / {N} sahifa", { n: h.n, N: h.N }) : t("Kitob qayta ishlanmoqda…");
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
  if (typeof ttsToxtat === "function") ttsToxtat();
  if (oqTozalashQoshimcha) { try { oqTozalashQoshimcha(); } catch (e) {} oqTozalashQoshimcha = null; }
  oqJoriy = null;
  epubQoyilgan.clear();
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
  let belgi = 0, namuna = "";
  const tekshir = Math.min(N, 6);
  for (let n = 1; n <= tekshir; n++) {
    const tc = await (await hujjat.getPage(n)).getTextContent();
    belgi += tc.items.reduce((s, i) => s + (i.str ? i.str.trim().length : 0), 0);
    namuna += " " + tc.items.map((i) => i.str || "").join(" ");
  }
  const skaner = belgi < 40 * tekshir || matnSifati(namuna) < 0.6;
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
    if (o.classList.contains("varaq")) {   // varaqlash rejimi: ekran markazidagi sahifa
      const el = koringanElement(tana);
      const s = el && el.closest("[data-n]");
      return s ? Number(s.dataset.n) : joriy;
    }
    if (tana.scrollTop + tana.clientHeight >= tana.scrollHeight - 4) return N;
    const chiziq = tana.scrollTop + tana.clientHeight / 3;
    let n = 1;
    for (const s of sahifalar) { if (s.offsetTop <= chiziq) n = Number(s.dataset.n); else break; }
    return n;
  };
  const sahifagaBor = (n) => {
    const s = sahifalar[n - 1]; if (!s) return;
    if (o.classList.contains("varaq")) oqKorsat(s, true); else tana.scrollTop = Math.max(0, s.offsetTop - 8);
  };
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
      e.append(yarat("b", "", t("Bu kitob skanerlangan (sahifalari rasm)")),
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
            ? t("{n}-sahifa matnga aylantirilmoqda… {f}%", { n, f: Math.round((m.progress || 0) * 100) })
            : t("Matnni tanish vositasi yuklanmoqda…");
        });
      } catch (e) {
        if (v !== versiya) return;
        tayyor.delete(n);
        if (kutish) kutish.textContent = t("{n}-sahifani o'qib bo'lmadi.", { n });
        return;
      }
      if (v !== versiya || !s.isConnected) return;
      const varaqda = o.classList.contains("varaq");
      const yakor = varaqda ? oqYakor(tana) : null;
      const eskiH = s.offsetHeight, tepada = !varaqda && s.offsetTop + eskiH <= tana.scrollTop + 2;
      s.innerHTML = "";
      const sahifaRasmi = async (joy) => {
        const sahifa = await hujjat.getPage(n);
        const v0 = sahifa.getViewport({ scale: 1 });
        const vp = sahifa.getViewport({ scale: (Math.min(quti.clientWidth || 600, 700) / v0.width) * Math.min(window.devicePixelRatio || 1, 2) });
        const c = yarat("canvas", "oq-rasm"); c.width = vp.width; c.height = vp.height;
        await sahifa.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
        joy.replaceWith(c);
      };
      const matnlar = bloklar.filter((b) => b.t !== "rasm" && b.m).map((b) => (skaner ? { ...b, m: ocrTozala(b.m) } : b));
      // Skanerlangan kitob muqovasi va ishonchi past sahifalar — asl ko'rinishda (kitobdek), matni ostida yig'ilgan
      const rasmli = matnlar.length && (bloklar.some((b) => b.t === "rasm") || (skaner && n === 1));
      if (rasmli) {
        const joy = yarat("div", "oq-rasm-joy"); s.appendChild(joy); sahifaRasmi(joy).catch(() => joy.remove());
        const d = yarat("details", "oq-rasm-matni");
        d.appendChild(yarat("summary", "", t("Matnini ko'rsatish")));
        matnlar.forEach((b) => d.appendChild(yarat(b.t === "h" ? "h3" : "p", b.t === "h" ? "oq-sarlavha" : "", b.m)));
        s.appendChild(d);
      } else matnlar.forEach((b) => s.appendChild(yarat(b.t === "h" ? "h3" : "p", b.t === "h" ? "oq-sarlavha" : "", b.m)));
      if (!matnlar.length) {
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
      oqBelgilarniQoll(s);
      if (tepada) tana.scrollTop += s.offsetHeight - eskiH;   // yuqoridagi sahifa o'zgarsa — o'qilayotgan joy sakramasin
      if (yakor) oqYakorTikla(tana, yakor);
      oqVaraqHisob();
    };
    kuzatuvchi = new IntersectionObserver((ys) => ys.forEach((y) => { if (y.isIntersecting) aylantir(y.target); }), { root: tana, rootMargin: "700px" });
    sahifalar.forEach((s) => kuzatuvchi.observe(s));
  }

  async function chiz() {
    versiya++;
    if (kuzatuvchi) kuzatuvchi.disconnect();
    sahifalar = [];
    tana.innerHTML = "";
    o.dataset.rejim = rejim;
    rejimTugma.textContent = rejim === "asl" ? t("Matn") : t("Asl");
    rejimTugma.title = rejim === "asl" ? t("Qulay o'qish: matn ekranga moslashadi") : t("Kitobning asl sahifalari");
    tilTanla.classList.toggle("yashirin", rejim === "asl");
    const p = o.querySelector(".oq-soz"); if (p) p.replaceWith(oqSozPaneli(o));
    if (rejim === "asl") await aslniChiz(); else matnniChiz();
    oqVaraqQoll();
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
  // Mundarija uchun: PDF ichidagi mundarija (outline) yoki tanilgan sarlavhalar
  if (oqJoriy) oqJoriy.pdf = {
    sahifagaBor: (n) => { joriy = n; sahifagaBor(n); },
    mundarija: async () => {
      const r0 = [];
      try {
        const yur = async (bandlar, chuqur) => {
          for (const b of bandlar || []) {
            let n = null;
            try {
              let d = b.dest; if (typeof d === "string") d = await hujjat.getDestination(d);
              if (Array.isArray(d)) n = (typeof d[0] === "number" ? d[0] : await hujjat.getPageIndex(d[0])) + 1;
            } catch (e) {}
            if (b.title && n) r0.push({ nom: b.title, n, chuqur });
            if (chuqur < 2) await yur(b.items, chuqur + 1);
          }
        };
        await yur(await hujjat.getOutline(), 0);
      } catch (e) {}
      if (r0.length) return r0;
      [...db.entries()].sort((a, b) => a[0] - b[0]).forEach(([n, bl]) => (bl || []).forEach((x) => { if (x.t === "h") r0.push({ nom: x.m, n, chuqur: 0 }); }));
      return r0;
    },
  };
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

// =====================================================================
// ===== BELGILASH, IQTIBOS, MUNDARIJA, VARAQLASH VA OVOZLI O'QISH =====
// =====================================================================
// Matnni belgilasangiz — pastda: 🖍 Belgilash · ❝ Iqtibos (lentaga) · 🖼 Karta · ⧉ Nusxa.
// Belgilar bazada (oqish_belgilari) saqlanadi — telefon va kompyuterda bir xil; internet bo'lmasa — qurilmada.
// ☰ — mundarija (EPUB/PDF ichidagi yoki matndagi sarlavhalardan). «Aa» → Ko'rinish: aylantirish yoki kitobdek varaqlash.
// 🎧 — ovoz chiqarib o'qish: xatboshilar ketma-ket, o'qilayotgani ajratiladi, tezlik va uyqu taymeri. EPUB da ham ishlaydi.

let oqJoriy = null;   // { o, tana, k, himoya, kalit, pdf?, epub? }
const belgilarKaliti = (k) => "sitataBelgilar:" + matnId(k) + ":" + (k.fayl_yoli || "");
const belgilarOl = () => (oqJoriy ? xotiradanOl(oqJoriy.kalit, []) || [] : []);
const belgilarYoz = (r) => { if (oqJoriy) xotiragaYoz(oqJoriy.kalit, r.slice(-500)); };
const oqXatboshilar = (el) => [...el.querySelectorAll("p, h3, h4")].filter((p) => !p.closest(".oq-eslatma, .oq-bosh-sahifa, details:not([open])") && !p.matches(".oq-kutish, .oq-raqam, .bosh-holat") && !p.querySelector("p") && p.textContent.trim());
const varaqmi = () => !!(oqJoriy && oqJoriy.o.classList.contains("varaq"));
const epubmi = () => !!(oqJoriy && oqJoriy.epub);

function oqXabar(matn) {
  if (!oqJoriy) return;
  const x = yarat("div", "oq-toast", matn);
  oqJoriy.o.appendChild(x);
  requestAnimationFrame(() => x.classList.add("korin"));
  setTimeout(() => { x.classList.remove("korin"); setTimeout(() => x.remove(), 300); }, 2600);
}

// ---------- Ko'rinadigan joy: aylantirish va varaqlash rejimlari uchun umumiy ----------
// Ekran markazidagi (yoki yuqorisidagi) element
function koringanElement(tana) {
  const r = tana.getBoundingClientRect();
  const x = r.left + (varaqmi() ? 40 : r.width / 2), y = r.top + (varaqmi() ? r.height / 2 : Math.min(120, r.height / 3));
  const el = document.elementFromPoint(x, y);
  return el && tana.contains(el) ? el : null;
}
// Ekranda ko'rinib turgan birinchi xatbosh
function birinchiKoringan(xb, tana) {
  const r = tana.getBoundingClientRect();
  return xb.find((p) => { const q = p.getBoundingClientRect(); return q.bottom > r.top + 4 && q.right > r.left + 4 && q.left < r.right - 4 && q.top < r.bottom - 4; }) || null;
}
// Elementni ko'rsatish: varaqlashda — u turgan sahifaga o'tish
function oqKorsat(el, yuqoriga) {
  if (!el || !oqJoriy) return;
  const tana = oqJoriy.tana;
  if (varaqmi()) {
    const W = tana.clientWidth;
    const x = el.getBoundingClientRect().left - tana.getBoundingClientRect().left + tana.scrollLeft;
    tana.scrollLeft = Math.max(0, Math.floor((x + 2) / W) * W);
    oqVaraqHisob();
  } else el.scrollIntoView({ block: yuqoriga ? "start" : "center" });
}
function oqYakor(tana) { const el = birinchiKoringan(oqXatboshilar(tana), tana) || koringanElement(tana); return el ? { el } : null; }
function oqYakorTikla(tana, y) { if (y && y.el && y.el.isConnected) oqKorsat(y.el, true); }
// Qancha o'qilgan (0…1)
function oqUlush(tana) {
  return varaqmi() ? tana.scrollLeft / Math.max(1, tana.scrollWidth - tana.clientWidth) : tana.scrollTop / Math.max(1, tana.scrollHeight - tana.clientHeight);
}

// ---------- Varaqlash rejimi (kitobdek sahifama-sahifa) ----------
function oqVaraqQoll() {
  if (!oqJoriy) return;
  const { o, tana } = oqJoriy;
  const matn = tana.querySelector(".oquvchi-matn");
  const yoq = !!oqSoz.varaq && !!matn && o.dataset.rejim !== "asl" && !epubmi();
  const yakor = matn ? oqYakor(tana) : null;
  o.classList.toggle("varaq", yoq);
  let son = o.querySelector(".oq-varaq-son");
  if (!yoq) {
    if (matn) matn.style.cssText = "";
    if (son) son.remove();
    if (yakor) requestAnimationFrame(() => oqYakorTikla(tana, yakor));
    return;
  }
  const W = tana.clientWidth;
  const ikki = W >= 1000;
  const g = ikki ? 36 : Math.max(18, Math.round((W - 700) / 2));
  matn.style.cssText = `width:${W}px;height:100%;max-width:none;margin:0;box-sizing:border-box;padding:28px ${g}px 44px;` +
    `column-count:${ikki ? 2 : 1};column-gap:${2 * g}px;column-fill:auto;`;
  if (!son) { son = yarat("div", "oq-varaq-son"); o.appendChild(son); }
  requestAnimationFrame(() => { if (yakor) oqYakorTikla(tana, yakor); oqVaraqHisob(); });
}
function oqVaraqHisob() {
  if (!varaqmi()) return;
  const { o, tana } = oqJoriy;
  const W = tana.clientWidth;
  const son = o.querySelector(".oq-varaq-son");
  if (son) son.textContent = `${Math.round(tana.scrollLeft / W) + 1} / ${Math.max(1, Math.ceil((tana.scrollWidth - 4) / W))}`;
}
function oqVaraqla(qadam) {
  if (!varaqmi()) return;
  const tana = oqJoriy.tana, W = tana.clientWidth;
  const n = Math.round(tana.scrollLeft / W) + qadam;
  const max = Math.ceil((tana.scrollWidth - 4) / W) - 1;
  tana.scrollTo({ left: Math.max(0, Math.min(max, n)) * W, behavior: "smooth" });
  setTimeout(oqVaraqHisob, 350);
}
function oqVaraqBoshqaruvi(o, tana) {
  // Chap/o'ng chetga bosish, surish va klaviatura
  tana.addEventListener("click", (e) => {
    if (!varaqmi() || e.target.closest("button, a, mark, select, input, textarea")) return;
    const sel = window.getSelection(); if (sel && !sel.isCollapsed) return;
    const r = tana.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
    if (x < 0.3) oqVaraqla(-1); else if (x > 0.7) oqVaraqla(1);
  });
  let x0 = null, y0 = null;
  tana.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  tana.addEventListener("touchend", (e) => {
    if (!varaqmi() || x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    const sel = window.getSelection(); if (sel && !sel.isCollapsed) return;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) oqVaraqla(dx < 0 ? 1 : -1);
  });
  const tugmalar = (e) => {
    if (!varaqmi() || e.target.closest("textarea, input, select")) return;
    if (["ArrowRight", "PageDown", " "].includes(e.key)) { e.preventDefault(); oqVaraqla(1); }
    if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); oqVaraqla(-1); }
  };
  document.addEventListener("keydown", tugmalar);
  let kech = null;
  const olcham = () => { clearTimeout(kech); kech = setTimeout(oqVaraqQoll, 200); };
  window.addEventListener("resize", olcham);
  tana.addEventListener("scroll", () => { if (varaqmi()) oqVaraqHisob(); }, { passive: true });
  const eski = oqTozalashQoshimcha;
  oqTozalashQoshimcha = () => { document.removeEventListener("keydown", tugmalar); window.removeEventListener("resize", olcham); if (eski) eski(); };
}

// O'quvchi ochilganda chaqiriladi (fayllar.js → oquvchiniOch)
function oqQulayliklar(o, tana, k, bosh, { himoya, tur }) {
  oqJoriy = { o, tana, k, himoya, kalit: belgilarKaliti(k) };
  if (tur === "audio" || tur === "yuklab") return;
  const aa = bosh.querySelector(".oq-aa");
  const mund = yarat("button", "oq-aa oq-mundarija", "☰"); mund.type = "button";
  mund.title = t("Mundarija"); mund.setAttribute("aria-label", t("Mundarija"));
  mund.addEventListener("click", (e) => { e.stopPropagation(); mundarijaPaneli(); });
  bosh.insertBefore(mund, aa);
  if ("speechSynthesis" in window) {
    const tingla = yarat("button", "oq-aa oq-tingla"); tingla.innerHTML = ikonka("quloqchin", 19); tingla.type = "button";
    tingla.title = t("Ovoz chiqarib o'qish"); tingla.setAttribute("aria-label", t("Ovoz chiqarib o'qish"));
    tingla.addEventListener("click", (e) => { e.stopPropagation(); ttsBoshla(); });
    bosh.insertBefore(tingla, mund);
  }
  oqVaraqBoshqaruvi(o, tana);
  o.addEventListener("oq-soz", (e) => { if (e.detail && ("varaq" in e.detail || "olcham" in e.detail || "oraliq" in e.detail || "shrift" in e.detail)) requestAnimationFrame(oqVaraqQoll); });
  if (himoya) return;   // birga o'qishda himoyalangan kitob — belgilash/nusxa yo'q
  let kech = null;
  const tekshir = () => { clearTimeout(kech); kech = setTimeout(tanlovniTekshir, 250); };
  document.addEventListener("selectionchange", tekshir);
  const eskiTozala = oqTozalashQoshimcha;
  oqTozalashQoshimcha = () => { document.removeEventListener("selectionchange", tekshir); if (eskiTozala) eskiTozala(); };
  belgilarniSinxronla();
}
let oqTozalashQoshimcha = null;

// Matnli kitob chizilgach (TXT/FB2/DOCX) — belgilar, varaqlash
function oqMatnTayyor(tana) {
  oqBelgilarniQoll(tana);
  oqVaraqQoll();
}

// ---------- Belgilar bazada: qurilmalar o'rtasida bir xil ----------
async function belgilarniSinxronla() {
  if (!oqJoriy || !BAZA_YOQIQ || !mening) return;
  const joriy = oqJoriy;
  try {
    const m = await mijozOl();
    const { data, error } = await m.from("oqish_belgilari").select("belgi_id,malumot").eq("kitob_kalit", joriy.kalit).limit(1000);
    if (error || !Array.isArray(data) || oqJoriy !== joriy) return;
    const bazada = new Map(data.map((x) => [x.belgi_id, { ...x.malumot, id: x.belgi_id }]));
    const mahalliy = belgilarOl();
    // Faqat shu qurilmada bo'lganlarni (internetsiz qo'shilgan) bazaga yuklaymiz
    const yuklash = mahalliy.filter((b) => !bazada.has(b.id) && !b.ochirildi);
    if (yuklash.length) m.from("oqish_belgilari").upsert(yuklash.map((b) => ({ kitob_kalit: joriy.kalit, belgi_id: b.id, malumot: belgiMalumoti(b) }))).then(() => {}, () => {});
    const ochirilgan = new Set(mahalliy.filter((b) => b.ochirildi).map((b) => b.id));
    if (ochirilgan.size) m.from("oqish_belgilari").delete().eq("kitob_kalit", joriy.kalit).in("belgi_id", [...ochirilgan]).then(() => {}, () => {});
    const birlashgan = [...bazada.values()].filter((b) => !ochirilgan.has(b.id));
    yuklash.forEach((b) => birlashgan.push(b));
    birlashgan.sort((a, b) => (a.v || 0) - (b.v || 0));
    belgilarYoz(birlashgan);
    const matn = joriy.tana.querySelector(".oquvchi-matn"); if (matn) oqBelgilarniQoll(matn);
    if (joriy.epub) epubBelgilarniQoll();
  } catch (e) {}
}
const belgiMalumoti = (b) => { const { id, ochirildi, ...q } = b; return q; };
async function belgiBazaga(b) {
  if (!BAZA_YOQIQ || !mening || !oqJoriy) return;
  try { const m = await mijozOl(); await m.from("oqish_belgilari").upsert({ kitob_kalit: oqJoriy.kalit, belgi_id: b.id, malumot: belgiMalumoti(b) }); } catch (e) {}
}

// ---------- Belgilash paneli ----------
function tanlovPaneli(matn, { sahifa, belgila, tozala }) {
  const { o } = oqJoriy;
  const eski = o.querySelector(".oq-tanlov"); if (eski) eski.remove();
  const p = yarat("div", "oq-tanlov"); p.setAttribute("role", "toolbar");
  const tugma = (matnT, f) => { const b = yarat("button", "", matnT); b.type = "button"; b.addEventListener("mousedown", (e) => e.preventDefault()); b.addEventListener("click", (e) => { e.stopPropagation(); f(); }); p.appendChild(b); };
  tugma(t("Belgilash"), () => { belgila(); tozala(); p.remove(); oqXabar(t("Belgilandi — «Aa» → Belgilarim")); });
  tugma(t("❝ Iqtibos"), () => { p.remove(); iqtibosOynasi(matn, sahifa); });
  tugma(t("Karta"), () => {
    if (typeof karta === "undefined") return;
    karta.manba = "ozim"; karta.ozim = { matn: matn.slice(0, 400), muallif: oqJoriy.k.muallif || "", asar: oqJoriy.k.kitob || "" };
    oquvchiniYop(); location.hash = "#karta";
  });
  tugma(t("⧉ Nusxa"), async () => {
    try { await navigator.clipboard.writeText(matn + (oqJoriy.k.kitob ? `\n— ${oqJoriy.k.muallif ? oqJoriy.k.muallif + ", " : ""}«${oqJoriy.k.kitob}»` : "")); oqXabar(t("Nusxa olindi")); } catch (e) {}
    p.remove();
  });
  o.appendChild(p);
}

function tanlovniTekshir() {
  if (!oqJoriy || epubmi()) return;
  const { o } = oqJoriy;
  const sel = window.getSelection();
  const matn = sel && !sel.isCollapsed ? sel.toString().replace(/\s+/g, " ").trim() : "";
  const range = matn ? sel.getRangeAt(0) : null;
  const ota = range && (range.commonAncestorContainer.nodeType === 1 ? range.commonAncestorContainer : range.commonAncestorContainer.parentElement);
  const ichida = ota && ota.closest(".oquvchi-matn");
  if (!matn || matn.length < 2 || !ichida) { const eski = o.querySelector(".oq-tanlov"); if (eski) eski.remove(); return; }
  const sahifa = (() => { const el = range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement; const s = el && el.closest(".oq-sahifa"); return s ? Number(s.dataset.n) : null; })();
  tanlovPaneli(matn, { sahifa, belgila: () => belgiQosh(range, matn, sahifa), tozala: () => sel.removeAllRanges() });
}

function belgiQosh(range, matn, sahifa) {
  const konteyner = oqJoriy.tana.querySelector(".oquvchi-matn");
  if (!konteyner) return;
  const bolaklar = [];
  oqXatboshilar(konteyner).forEach((p) => {
    if (!range.intersectsNode(p)) return;
    const r = document.createRange(); r.selectNodeContents(p);
    if (p.contains(range.startContainer)) r.setStart(range.startContainer, range.startOffset);
    if (p.contains(range.endContainer)) r.setEnd(range.endContainer, range.endOffset);
    const s = r.toString().replace(/\s+/g, " ").trim();
    if (s.length > 1) bolaklar.push(s);
  });
  if (!bolaklar.length) return;
  const b = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), s: bolaklar, m: matn.slice(0, 300), n: sahifa, v: Date.now() };
  belgilarYoz([...belgilarOl(), b]);
  belgiBazaga(b);
  oqBelgilarniQoll(konteyner);
}

// Saqlangan belgilarni chizilgan matnga qo'yish (sahifa chizilganda ham chaqiriladi)
function oqBelgilarniQoll(el) {
  if (!oqJoriy || !el) return;
  const belgilar = belgilarOl().filter((b) => Array.isArray(b.s) && !b.ochirildi);
  if (!belgilar.length) return;
  const xatboshilar = oqXatboshilar(el);
  belgilar.forEach((b) => b.s.forEach((seg, i) => {
    const id = b.id + "-" + i;
    if (el.querySelector(`mark[data-b="${id}"]`)) return;
    const p = xatboshilar.find((x) => x.textContent.replace(/\s+/g, " ").includes(seg));
    if (p) matnniBelgila(p, seg, id, b.id);
  }));
}
function matnniBelgila(p, seg, id, asosiyId) {
  const toza = (x) => x.replace(/\s+/g, " ");
  const w0 = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
  const tugunlar = []; let jami = "";
  while (w0.nextNode()) { tugunlar.push([w0.currentNode, jami.length]); jami += toza(w0.currentNode.nodeValue); }
  const i = jami.indexOf(seg); if (i < 0) return;
  const j = i + seg.length;
  const qismlar = [];
  tugunlar.forEach(([n, a]) => {
    const b = a + toza(n.nodeValue).length, s = Math.max(i, a), e = Math.min(j, b);
    if (s < e && toza(n.nodeValue) === n.nodeValue) qismlar.push([n, s - a, e - a]);
  });
  qismlar.forEach(([n, s, e]) => {
    try {
      const r = document.createRange(); r.setStart(n, s); r.setEnd(n, e);
      const m = document.createElement("mark"); m.className = "oq-belgi"; m.dataset.b = id; m.dataset.asosiy = asosiyId;
      r.surroundContents(m);
    } catch (x) {}
  });
}

function belginiOchir(id) {
  const r = belgilarOl();
  const b = r.find((x) => x.id === id);
  // Internet bo'lmasa ham o'chirilgani eslab qolinadi (keyingi sinxronlashda bazadan o'chadi)
  belgilarYoz(r.map((x) => (x.id === id ? { ...x, ochirildi: true } : x)));
  if (BAZA_YOQIQ && mening && oqJoriy) {
    const kalit = oqJoriy.kalit;
    mijozOl().then((m) => m.from("oqish_belgilari").delete().eq("kitob_kalit", kalit).eq("belgi_id", id))
      .then((res) => { if (res && !res.error && oqJoriy && oqJoriy.kalit === kalit) belgilarYoz(belgilarOl().filter((x) => x.id !== id)); }, () => {});
  }
  if (!oqJoriy) return;
  oqJoriy.tana.querySelectorAll(`mark[data-asosiy="${id}"]`).forEach((m) => m.replaceWith(...m.childNodes));
  if (b && b.cfi && oqJoriy.epub) { try { oqJoriy.epub.r.annotations.remove(b.cfi, "highlight"); } catch (e) {} }
}

// «Aa» panelidagi «Belgilarim» qismi
function belgilarQismi(o) {
  const belgilar = belgilarOl().filter((b) => !b.ochirildi);
  const q = yarat("div", "oq-soz-qator oq-belgilar");
  q.appendChild(yarat("span", "oq-soz-nom", t("Belgilarim") + (belgilar.length ? ` (${belgilar.length})` : "")));
  if (!belgilar.length) { q.appendChild(yarat("small", "oq-bosh", t("Matnni belgilab, «Belgilash» ni bosing."))); return q; }
  const r = yarat("ul", "oq-belgilar-royxat");
  [...belgilar].reverse().forEach((b) => {
    const li = yarat("li");
    const bor = yarat("button", "oq-belgi-matn", (b.n ? `${b.n}-bet · ` : "") + b.m.slice(0, 90) + (b.m.length > 90 ? "…" : "")); bor.type = "button";
    bor.addEventListener("click", () => {
      const p = o.querySelector(".oq-soz"); if (p) p.remove();
      if (b.cfi && oqJoriy && oqJoriy.epub) { oqJoriy.epub.r.display(b.cfi); return; }
      const m = o.querySelector(`mark[data-asosiy="${b.id}"]`);
      if (m) { oqKorsat(m); m.classList.add("yonib"); setTimeout(() => m.classList.remove("yonib"), 1500); return; }
      if (b.n && oqJoriy && oqJoriy.pdf) oqJoriy.pdf.sahifagaBor(b.n);
    });
    const ol = yarat("button", "oq-belgi-ol", "✕"); ol.type = "button"; ol.setAttribute("aria-label", t("O'chirish"));
    ol.addEventListener("click", () => { belginiOchir(b.id); const p = o.querySelector(".oq-soz"); if (p) p.replaceWith(oqSozPaneli(o)); });
    li.append(bor, ol); r.appendChild(li);
  });
  q.appendChild(r);
  return q;
}

// «Aa» panelidagi «Ko'rinish»: aylantirish yoki varaqlash
function korinishQismi(o) {
  const q = yarat("div", "oq-soz-qator");
  q.appendChild(yarat("span", "oq-soz-nom", t("Ko'rinish")));
  const g = yarat("div", "oq-guruh");
  [[false, "↕ Aylantirish"], [true, "Varaqlash"]].forEach(([v, nom]) => {
    const b = yarat("button", "oq-soz-tugma" + (!!oqSoz.varaq === v ? " faol" : ""), t(nom)); b.type = "button";
    b.addEventListener("click", () => oqSozniOzgartir(o, { varaq: v }));
    g.appendChild(b);
  });
  q.appendChild(g);
  return q;
}

// ---------- Mundarija ----------
async function mundarijaPaneli() {
  if (!oqJoriy) return;
  const { o, tana } = oqJoriy;
  const eski = o.querySelector(".oq-soz"); if (eski) { eski.remove(); if (eski.classList.contains("oq-mund")) return; }
  const p = yarat("div", "oq-soz oq-mund"); p.addEventListener("click", (e) => e.stopPropagation());
  p.appendChild(yarat("span", "oq-soz-nom", t("Mundarija")));
  const r = yarat("ul", "oq-mund-royxat");
  p.appendChild(r);
  o.appendChild(p);
  let bandlar = [];
  if (oqJoriy.epub) {
    try { const nav = await oqJoriy.epub.kitob.loaded.navigation; const yur = (x, ch) => (x || []).forEach((b) => { bandlar.push({ nom: (b.label || "").trim(), href: b.href, chuqur: ch }); if (ch < 2) yur(b.subitems, ch + 1); }); yur(nav.toc, 0); } catch (e) {}
  } else if (oqJoriy.pdf && o.dataset.rejim !== "asl" || oqJoriy.pdf && o.dataset.rejim === "asl") {
    bandlar = await oqJoriy.pdf.mundarija();
  }
  if (!bandlar.length) {
    const kont = tana.querySelector(".oquvchi-matn");
    if (kont) [...kont.querySelectorAll("h3, h4, .fb2-sarlavha")].forEach((h) => { const nom = h.textContent.replace(/\s+/g, " ").trim(); if (nom) bandlar.push({ nom: nom.slice(0, 120), el: h, chuqur: h.tagName === "H4" ? 1 : 0 }); });
  }
  if (!p.isConnected) return;
  if (!bandlar.length) { r.appendChild(yarat("li", "oq-bosh", t("Bu kitobda mundarija topilmadi."))); return; }
  bandlar.slice(0, 600).forEach((b) => {
    const li = yarat("li");
    const btn = yarat("button", "oq-mund-band", b.nom || "—"); btn.type = "button";
    btn.style.paddingLeft = (6 + (b.chuqur || 0) * 16) + "px";
    if (b.n) btn.appendChild(yarat("small", "", String(b.n)));
    btn.addEventListener("click", () => {
      p.remove();
      if (b.href && oqJoriy.epub) oqJoriy.epub.r.display(b.href);
      else if (b.el) oqKorsat(b.el, true);
      else if (b.n && oqJoriy.pdf) oqJoriy.pdf.sahifagaBor(b.n);
    });
    li.appendChild(btn); r.appendChild(li);
  });
}

// ---------- EPUB: belgilash, iqtibos, ovozli o'qish ----------
// fayllar.js → epubniChiz dan chaqiriladi
function oqEpubUlash(r, kitob) {
  if (!oqJoriy) return;
  oqJoriy.epub = { r, kitob };
  r.themes.default({ ".oq-oqilmoqda": { "background": "rgba(140,74,47,.14) !important", "border-radius": "4px" } });
  if (!oqJoriy.himoya) {
    r.on("selected", (cfi, contents) => {
      if (!oqJoriy || !oqJoriy.epub) return;
      let matn = "";
      try { matn = r.getRange(cfi).toString().replace(/\s+/g, " ").trim(); } catch (e) {}
      if (matn.length < 2) return;
      tanlovPaneli(matn, {
        sahifa: null,
        belgila: () => {
          const b = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), cfi, m: matn.slice(0, 300), v: Date.now() };
          belgilarYoz([...belgilarOl(), b]); belgiBazaga(b);
          epubBelgilarniQoll();
        },
        tozala: () => { try { contents.window.getSelection().removeAllRanges(); } catch (e) {} },
      });
    });
  }
  epubBelgilarniQoll();
}
const epubQoyilgan = new Set();
function epubBelgilarniQoll() {
  if (!oqJoriy || !oqJoriy.epub) return;
  const r = oqJoriy.epub.r;
  belgilarOl().filter((b) => b.cfi && !b.ochirildi && !epubQoyilgan.has(b.cfi)).forEach((b) => {
    try { r.annotations.highlight(b.cfi, {}, () => {}, "oq-belgi-epub", { fill: "rgba(240,196,70,.55)", "fill-opacity": "0.5", "mix-blend-mode": "multiply" }); epubQoyilgan.add(b.cfi); } catch (e) {}
  });
}
function epubXatboshilar() {
  const c = oqJoriy && oqJoriy.epub && oqJoriy.epub.r.getContents()[0];
  if (!c || !c.document) return [];
  return [...c.document.querySelectorAll("p, h1, h2, h3, h4, li, blockquote, div")].filter((e) => e.textContent.trim() && !e.querySelector("p, div, li, h1, h2, h3, h4, blockquote"));
}

// ---------- Iqtibosni lentaga joylash ----------
function iqtibosOynasi(matn, sahifa) {
  if (!oqJoriy) return;
  const { o, k } = oqJoriy;
  const fon = yarat("div", "oq-oyna"); const q = yarat("div", "oq-oyna-quti");
  fon.addEventListener("click", (e) => { if (e.target === fon) fon.remove(); });
  const ta = yarat("textarea", "matn-maydon"); ta.rows = 5; ta.maxLength = 600; ta.value = matn.slice(0, 600);
  const manba = yarat("p", "kichik-matn", `— ${k.muallif ? k.muallif + ", " : ""}«${k.kitob}»${sahifa ? `, ${sahifa}-bet` : ""}`);
  const xabar = yarat("p", "kichik-matn");
  const jo = yarat("button", "asosiy", t("Lentaga joylash")); jo.type = "button";
  const bekor = yarat("button", "matn-tugma", t("Bekor qilish")); bekor.type = "button";
  bekor.addEventListener("click", () => fon.remove());
  jo.addEventListener("click", async () => {
    const t0 = ta.value.trim();
    if (t0.length < 3) { ta.focus(); return; }
    if (!BAZA_YOQIQ || !mening) { xabar.textContent = t("Iqtibos joylash uchun avval profilingizga kiring."); return; }
    jo.disabled = true; xabar.textContent = "";
    try {
      const m = await mijozOl();
      const javonId = typeof matnId(k) === "number" && k.profil_id === mening.id ? matnId(k) : null;
      const { error } = await m.from("kitob_iqtiboslari").insert({
        manba_turi: "kitob", kitob_javoni_id: javonId, kitob: (k.kitob || "").slice(0, 120) || null, muallif: (k.muallif || "").slice(0, 60) || null,
        matn: t0, sahifa: sahifa && sahifa <= 20000 ? sahifa : null, rasm_yoli: null,
      });
      if (error) throw error;
      fon.remove(); oqXabar(t("✓ Lentaga joylandi — kitobdoshlaringiz ko'radi"));
    } catch (e) {
      jo.disabled = false;
      xabar.textContent = /row-level|policy/i.test((e && e.message) || "") ? t("Bugun juda ko'p iqtibos joyladingiz — ertaga davom eting.") : t("Joylab bo'lmadi — qayta urinib ko'ring.");
    }
  });
  const tugmalar = yarat("div", "oq-oyna-tugmalar"); tugmalar.append(bekor, jo);
  q.append(yarat("b", "oq-oyna-sar", t("❝ Iqtibos joylash")), ta, manba, xabar, tugmalar);
  fon.appendChild(q); o.appendChild(fon);
  ta.focus();
}

// ---------- Ovoz chiqarib o'qish ----------
const tts = { faol: false, index: 0, tezlik: Number(xotiradanOl("sitataTtsTezlik", 1)) || 1, taymer: null, tugash: 0, versiya: 0, panel: null, ovoz: null, til: "uz-UZ", bolim: null };

function ttsOvoziniTanla(namuna) {
  const ovozlar = speechSynthesis.getVoices();
  const kirill = (namuna.match(/[А-Яа-яЁёЎўҚқҒғҲҳ]/g) || []).length > (namuna.match(/[A-Za-z]/g) || []).length;
  const ocr = oqJoriy && kitobOcrTili(oqJoriy.k.id);
  const til = kirill ? (/[ЎўҚқҒғҲҳ]/.test(namuna) || ocr === "uzb_cyrl+rus" ? "uz" : "ru") : (ocr === "eng" || TIL === "en" && !/[ʻ‘’']/.test(namuna) ? "en" : ocr === "rus" ? "ru" : "uz");
  let ovoz = ovozlar.find((v) => v.lang && v.lang.toLowerCase().startsWith(til));
  if (!ovoz && til === "uz") ovoz = kirill ? ovozlar.find((v) => /^ru/i.test(v.lang)) : ovozlar.find((v) => /^tr/i.test(v.lang));
  tts.ovoz = ovoz || null;
  tts.til = ovoz ? ovoz.lang : { uz: "uz-UZ", ru: "ru-RU", en: "en-US" }[til];
  return { til, bor: !!ovozlar.find((v) => v.lang && v.lang.toLowerCase().startsWith(til)) };
}

function ttsBoshla() {
  if (!oqJoriy) return;
  if (tts.faol) { ttsToxtat(); return; }
  let xb, i;
  if (epubmi()) {
    xb = epubXatboshilar();
    if (!xb.length) { oqXabar(t("O'qish uchun matn hali tayyor emas.")); return; }
    const r = oqJoriy.epub.r;
    let boshi = null; try { boshi = r.currentLocation().start.cfi; } catch (e) {}
    const c = r.getContents()[0];
    i = 0;
    if (boshi && c && window.ePub) {
      const cmp = new window.ePub.CFI();
      i = Math.max(0, xb.findIndex((p) => { try { return cmp.compare(c.cfiFromNode(p), boshi) >= 0; } catch (e) { return false; } }));
    }
    try { tts.bolim = r.currentLocation().start.index; } catch (e) { tts.bolim = null; }
  } else {
    const kont = oqJoriy.tana.querySelector(".oquvchi-matn");
    if (!kont) { oqXabar(t("Ovozli o'qish «Matn» ko'rinishida ishlaydi.")); return; }
    xb = oqXatboshilar(kont);
    if (!xb.length) { oqXabar(t("O'qish uchun matn hali tayyor emas.")); return; }
    i = Math.max(0, xb.indexOf(birinchiKoringan(xb, oqJoriy.tana)));
  }
  tts.index = i;
  const { til, bor } = ttsOvoziniTanla(xb.slice(tts.index, tts.index + 5).map((p) => p.textContent).join(" "));
  if (!bor && til === "uz") oqXabar(t("Qurilmangizda o'zbekcha ovoz yo'q — yaqin tildagi ovoz bilan o'qiladi."));
  tts.faol = true;
  ttsPaneli();
  ttsOqi();
}

async function ttsKeyingiXatbosh() {
  if (!oqJoriy) return null;
  if (epubmi()) {
    let xb = epubXatboshilar();
    if (tts.index < xb.length) return xb[tts.index];
    // Bo'lim tugadi — keyingi bo'limga o'tamiz
    const r = oqJoriy.epub.r;
    const bolimi = () => { try { return r.currentLocation().start.index; } catch (e) { return null; } };
    let eski = bolimi();
    for (let n = 0; n < 400 && tts.faol; n++) {
      const oxirida = (() => { try { return !!r.currentLocation().atEnd; } catch (e) { return false; } })();
      if (oxirida) return null;
      await r.next();
      const yangi = bolimi();
      if (yangi != null && yangi !== eski) {
        eski = yangi; tts.index = 0; xb = epubXatboshilar();
        if (xb.length) return xb[0];
      }
    }
    return null;
  }
  const kont = oqJoriy.tana.querySelector(".oquvchi-matn");
  if (!kont) return null;
  let xb = oqXatboshilar(kont);
  if (tts.index < xb.length) return xb[tts.index];
  // PDF «Matn»: keyingi sahifa hali tayyor bo'lmasa — unga surib, tayyor bo'lishini kutamiz
  const keyingi = kont.querySelector(".oq-sahifa:not(.tayyor)");
  if (!keyingi) return null;
  oqKorsat(keyingi, true);
  for (let n = 0; n < 240 && tts.faol; n++) {
    await new Promise((ok) => setTimeout(ok, 500));
    xb = oqXatboshilar(kont);
    if (tts.index < xb.length) return xb[tts.index];
    if (keyingi.classList.contains("tayyor") && tts.index >= xb.length) return ttsKeyingiXatbosh();
  }
  return null;
}

function ttsKorsat(p) {
  if (epubmi()) {
    const r = oqJoriy.epub.r, c = r.getContents()[0];
    try {
      const cfi = c.cfiFromNode(p), oxiri = r.currentLocation().end.cfi;
      if (new window.ePub.CFI().compare(cfi, oxiri) > 0) r.display(cfi);
    } catch (e) {}
    return;
  }
  const tana = oqJoriy.tana;
  const r = p.getBoundingClientRect(), tr = tana.getBoundingClientRect();
  if (varaqmi()) { if (r.left < tr.left - 2 || r.left > tr.right - 20) oqKorsat(p); }
  else if (r.top < tr.top + 40 || r.bottom > tr.bottom - 120) p.scrollIntoView({ block: "center", behavior: "smooth" });
}

function ttsBelgisiniOl() {
  if (!oqJoriy) return;
  oqJoriy.tana.querySelectorAll(".oq-oqilmoqda").forEach((x) => x.classList.remove("oq-oqilmoqda"));
  if (epubmi()) epubXatboshilar().forEach((x) => x.classList.remove("oq-oqilmoqda"));
}

async function ttsOqi() {
  const v = ++tts.versiya;
  speechSynthesis.cancel();
  if (!tts.faol || !oqJoriy) return;
  if (tts.tugash && Date.now() >= tts.tugash) { ttsToxtat(); oqXabar(t("Uyqu taymeri: o'qish to'xtatildi")); return; }
  const p = await ttsKeyingiXatbosh();
  if (v !== tts.versiya || !tts.faol) return;
  if (!p) { ttsToxtat(); oqXabar(t("Kitob oxiriga yetdingiz")); return; }
  ttsBelgisiniOl();
  p.classList.add("oq-oqilmoqda");
  ttsKorsat(p);
  // Uzun xatboshini gaplarga bo'lamiz (ba'zi brauzerlar uzun matnni yarmida to'xtatadi)
  const gaplar = (p.textContent.replace(/\s+/g, " ").match(/[^.!?…]+[.!?…»"”]*\s*/g) || [p.textContent]).map((x) => x.trim()).filter(Boolean);
  gaplar.forEach((g, i) => {
    const u = new SpeechSynthesisUtterance(g);
    u.lang = tts.til; if (tts.ovoz) u.voice = tts.ovoz; u.rate = tts.tezlik;
    if (i === gaplar.length - 1) u.onend = () => { if (v === tts.versiya && tts.faol) { tts.index++; ttsOqi(); } };
    u.onerror = (e) => {
      if (v !== tts.versiya || e.error === "interrupted" || e.error === "canceled") return;
      ttsToxtat(); oqXabar(t("Bu qurilmada ovozli o'qish ishlamadi — telefon sozlamalarida «Matnni ovozga aylantirish» ovozini o'rnating."));
    };
    speechSynthesis.speak(u);
  });
}

function ttsToxtat() {
  tts.faol = false; tts.versiya++;
  try { speechSynthesis.cancel(); } catch (e) {}
  if (tts.panel) { tts.panel.remove(); tts.panel = null; }
  ttsBelgisiniOl();
}

function ttsPaneli() {
  if (tts.panel) tts.panel.remove();
  const p = yarat("div", "oq-tts"); p.setAttribute("role", "toolbar"); p.setAttribute("aria-label", t("Ovozli o'qish"));
  const b = (matn, nom, f) => { const x = yarat("button"); if (/^[a-z]/.test(matn)) x.innerHTML = ikonka(matn, 20); else x.textContent = matn; x.type = "button"; x.title = t(nom); x.setAttribute("aria-label", t(nom)); x.addEventListener("click", (e) => { e.stopPropagation(); f(x); }); p.appendChild(x); return x; };
  b("orqaga", "Oldingi xatbosh", () => { tts.index = Math.max(0, tts.index - 1); ttsOqi(); });
  const pauza = b("pauza", "Pauza", (x) => {
    if (!tts.pauza) { tts.pauza = true; tts.versiya++; speechSynthesis.cancel(); x.innerHTML = ikonka("ijro", 20); }
    else { tts.pauza = false; x.innerHTML = ikonka("pauza", 20); ttsOqi(); }
  });
  tts.pauza = false; pauza.innerHTML = ikonka("pauza", 20);
  b("oldinga", "Keyingi xatbosh", () => { tts.index++; ttsOqi(); });
  const tez = b(tts.tezlik + "×", "Tezlik", (x) => {
    const r = [0.8, 1, 1.2, 1.5, 1.8]; tts.tezlik = r[(r.indexOf(tts.tezlik) + 1) % r.length] || 1;
    xotiragaYoz("sitataTtsTezlik", tts.tezlik); x.textContent = tts.tezlik + "×"; if (!tts.pauza) ttsOqi();
  });
  tez.classList.add("oq-tts-tez");
  const uyqu = b("oy", "Uyqu taymeri", (x) => {
    const r = [0, 15, 30, 60];
    const joriy = tts.tugash ? Math.round((tts.tugash - Date.now()) / 60000) : 0;
    const keyingi = r.find((m) => m > joriy + 1) || 0;
    tts.tugash = keyingi ? Date.now() + keyingi * 60000 : 0;
    x.innerHTML = ikonka("oy", 20) + (keyingi ? `<small>${keyingi}</small>` : "");
    oqXabar(keyingi ? t("{n} daqiqadan keyin to'xtaydi", { n: keyingi }) : t("Uyqu taymeri o'chirildi"));
  });
  if (tts.tugash) uyqu.innerHTML = ikonka("oy", 20) + "<small>" + Math.max(1, Math.round((tts.tugash - Date.now()) / 60000)) + "</small>";
  b("yopish", "To'xtatish", ttsToxtat);
  tts.panel = p;
  oqJoriy.o.appendChild(p);
}
