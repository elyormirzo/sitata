// ===== JAVONDAGI KITOB BO'YICHA DUEL =====
// Kitob matnidan savollar tuziladi: kitobdagi jumla olinadi, undagi bitta muhim so'z yashiriladi
// va 4 ta variant beriladi (qolgan 3 tasi — shu kitobdagi o'xshash so'zlar). Savollar duelga ichida yuboriladi,
// shuning uchun raqibga kitob fayli kerak emas. Manzil: #jang/kitob/<javon kitobi id>.
// Matn manbai: PDF — qayta ishlangan matn (kitob_matni) yoki PDF ichidagi matn; TXT/FB2/DOCX/EPUB — faylning o'zi.

const DUEL_TOXTASH_SOZLARI = new Set(("bilan uchun lekin ammo yoki hamda balki chunki agar bo'lsa bo'ldi bo'lib edi ekan emas yana shunday " +
  "qanday qachon qayerda nima nega kabi deyarli juda hatto faqat endi hali keyin oldin hamma barcha butun o'sha mana " +
  "который которая которые потому только когда также чтобы after before their there would could should about these those which").split(" "));
const duelSozi = (w) => w.replace(/^[^\p{L}]+|[^\p{L}ʻʼ'’‘]+$/gu, "");
const duelKichik = (w) => w.toLocaleLowerCase();
const duelBoshHarf = (w, namuna) => (/^\p{Lu}/u.test(namuna) ? w.charAt(0).toLocaleUpperCase() + w.slice(1) : w);

// Kitob matni: xatboshilar ro'yxati
async function kitobXatboshilari(m, k, xabar) {
  const tur = faylTuri(k.fayl_nomi || k.fayl_yoli);
  if (tur === "pdf") {
    const db = await bazadanMatn(m, k);
    let r = [];
    [...db.entries()].sort((a, b) => a[0] - b[0]).forEach(([, bl]) => (bl || []).forEach((x) => { if (x.t === "p" && x.m) r.push(x.m); }));
    if (r.length >= 30) return r;
    // Qayta ishlanmagan bo'lsa — PDF ichidagi matnni o'zimiz o'qiymiz (sifatlisini)
    xabar(t("Kitob matni o'qilmoqda…"));
    const blob = await kitobFayliniOl(m, k);
    const pdfjs = await pdfjsTayyorla();
    const h = await pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) }).promise;
    for (let n = 1; n <= Math.min(h.numPages, 150); n++) {
      const bl = pdfMatniniTartibla(await (await h.getPage(n)).getTextContent());
      if (bloklarYaroqli(bl)) bl.forEach((x) => { if (x.t === "p") r.push(x.m); });
    }
    return r;
  }
  if (!["txt", "fb2", "docx", "epub"].includes(tur)) throw new Error("format");
  xabar(t("Kitob matni o'qilmoqda…"));
  const blob = await kitobFayliniOl(m, k);
  const buf = await blob.arrayBuffer();
  if (tur === "txt") return matnniOch(buf).split(/\n\s*\n/).map((x) => x.replace(/\s+/g, " ").trim()).filter(Boolean);
  if (tur === "fb2") return [...fb2niChiz(matnniOch(buf)).querySelectorAll("p")].map((p) => p.textContent.replace(/\s+/g, " ").trim()).filter(Boolean);
  if (tur === "docx") return (await docxMatni(buf)).split(/\n+/).map((x) => x.trim()).filter(Boolean);
  // EPUB: barcha (X)HTML bo'limlaridagi xatboshilar
  const JSZip = await jszipOl();
  const zip = await JSZip.loadAsync(buf);
  const r = [];
  const fayllar = Object.keys(zip.files).filter((f) => /\.(x?html?)$/i.test(f)).sort();
  for (const f of fayllar) {
    const doc = new DOMParser().parseFromString(await zip.files[f].async("string"), "text/html");
    doc.querySelectorAll("p").forEach((p) => { const x = p.textContent.replace(/\s+/g, " ").trim(); if (x) r.push(x); });
  }
  return r;
}

// Savollar: kitob bo'ylab tekis tarqalgan jumlalardan
function kitobdanSavollar(xatboshilar, soni = 10) {
  const chastota = new Map();
  xatboshilar.forEach((x) => x.split(/\s+/).forEach((w0) => {
    const w = duelKichik(duelSozi(w0));
    if (w.length >= 4 && /^[\p{L}ʻʼ'’‘-]+$/u.test(w)) chastota.set(w, (chastota.get(w) || 0) + 1);
  }));
  const lugat = [...chastota.keys()];
  const gaplar = [];
  xatboshilar.forEach((x) => (x.match(/[^.!?…]+[.!?…]+/g) || []).forEach((g) => {
    g = g.replace(/\s+/g, " ").trim();
    const n = g.split(" ").length;
    if (g.length >= 50 && g.length <= 230 && n >= 8 && n <= 40 && !/\d{3,}/.test(g) && matnSifati(g) >= 0.85) gaplar.push(g);
  }));
  if (gaplar.length < 5) return [];
  const natija = [];
  const ishlatilgan = new Set();
  // Kitobni «soni» bo'lakka bo'lib, har bo'lakdan bitta jumla — savollar butun kitob bo'yicha
  for (let b = 0; b < soni * 3 && natija.length < soni; b++) {
    const bolak = b % soni, boshi = Math.floor((bolak * gaplar.length) / soni), oxiri = Math.floor(((bolak + 1) * gaplar.length) / soni);
    const g = gaplar[boshi + Math.floor(Math.random() * Math.max(1, oxiri - boshi))];
    if (!g || ishlatilgan.has(g)) continue;
    const sozlar = g.split(" ");
    const nomzodlar = sozlar.map((w, i) => ({ w, i, s: duelSozi(w) })).filter(({ s, i }) => {
      const kichik = duelKichik(s), ch = chastota.get(kichik) || 0;
      return i > 0 && s.length >= 5 && /^[\p{L}ʻʼ'’‘-]+$/u.test(s) && !DUEL_TOXTASH_SOZLARI.has(kichik) && ch >= 1 && ch <= 40;
    });
    if (!nomzodlar.length) continue;
    nomzodlar.sort((a, b2) => b2.s.length - a.s.length);
    const tanlov = nomzodlar[Math.floor(Math.random() * Math.min(3, nomzodlar.length))];
    const javob = tanlov.s, kichik = duelKichik(javob);
    const gapdagilar = new Set(sozlar.map((w) => duelKichik(duelSozi(w))));
    // Chalg'ituvchilar: shu kitobdagi, uzunligi va qo'shimchasi o'xshash so'zlar
    const oxir = kichik.slice(-2);
    const mos = (w) => w !== kichik && !gapdagilar.has(w) && Math.abs(w.length - kichik.length) <= 2;
    let xato = aralashtir(lugat.filter((w) => mos(w) && w.endsWith(oxir)), Math.random).slice(0, 3);
    if (xato.length < 3) xato = [...xato, ...aralashtir(lugat.filter((w) => mos(w) && !xato.includes(w)), Math.random).slice(0, 3 - xato.length)];
    if (xato.length < 3) continue;
    const yashirin = sozlar.map((w, i) => (i === tanlov.i ? w.replace(javob, "_____") : w)).join(" ");
    ishlatilgan.add(g);
    natija.push({ s: yashirin, togri: javob, v: aralashtir([javob, ...xato.map((w) => duelBoshHarf(w, javob))], Math.random), k: 1 });
  }
  return natija;
}

// #jang/kitob/<id> — savollarni tayyorlash va raqib chaqirish
async function kitobDueli(id) {
  jangniTozala();
  const s = $("duellarSahifa");
  s.innerHTML = "";
  s.appendChild(havola("#javon", "orqaga", "← " + t("Kitob javonim")));
  const m = await profilniTekshir(s);
  if (!m) return;
  const { data: k } = await m.from("kitob_javoni").select("id,profil_id,kitob,muallif,fayl_yoli,fayl_nomi,fayl_hajmi,fayl_turi,fayl_qismlar").eq("id", id).maybeSingle();
  if (!k || !k.fayl_yoli) { s.appendChild(yarat("p", "bosh-holat", t("Bu kitobning fayli yo'q — avval kitob faylini biriktiring."))); return; }
  const bosh = yarat("div", "jang-bosh");
  const belgi = yarat("div", "jang-belgi"); belgi.innerHTML = JANG_GERB;
  bosh.append(belgi, yarat("h2", "", t("Kitob bo'yicha duel")), yarat("p", "", `«${k.kitob}»`));
  const holat = yarat("p", "bosh-holat", t("Savollar tayyorlanmoqda…"));
  s.append(bosh, holat);
  let savollar = [];
  try {
    const xb = await kitobXatboshilari(m, k, (x) => { holat.textContent = x; });
    savollar = kitobdanSavollar(xb, JANG_SAVOL_SONI);
  } catch (e) {
    holat.textContent = e && e.message === "format" ? t("Bu format bo'yicha duel qilib bo'lmaydi (PDF, EPUB, FB2, TXT yoki DOCX kerak).") : t("Kitob matnini o'qib bo'lmadi.");
    return;
  }
  if (savollar.length < 5) {
    holat.textContent = t("Kitobdan yetarlicha savol tuzib bo'lmadi. Skanerlangan kitob bo'lsa — u to'liq qayta ishlangach (javonda «✨ Qulay o'qishga tayyor») qayta urinib ko'ring.");
    return;
  }
  holat.remove();
  const mavzu = "kitob:" + String(k.kitob).slice(0, 100);
  jangKitob = { mavzu, savollar };
  // Namuna savol
  const namuna = yarat("div", "jang-namuna");
  namuna.append(yarat("p", "jang-mavzu-sarlavha", t("Savollar shunday bo'ladi:")), yarat("blockquote", "jang-iqtibos jang-kitob-gap", savollar[0].s),
    yarat("p", "kichik-matn", t("Kitobdan olingan jumlada bitta so'z yashirilgan — {n} ta savol, har biriga 15 soniya. Raqibingiz kitobni o'qigan bo'lsa — qiziq bellashuv!", { n: savollar.length })));
  s.appendChild(namuna);
  const yangiSavollar = yarat("button", "jang-ikkinchi", t("🔄 Boshqa savollar")); yangiSavollar.type = "button";
  yangiSavollar.addEventListener("click", () => kitobDueli(id));
  s.appendChild(yangiSavollar);
  // Kimni chaqiramiz: kitobdoshlar va hozir onlayn o'yinchilar
  const [dostlar, { data: on }] = await Promise.all([kitobdoshlarRoyxati(m), m.rpc("onlayn_oyinchilar")]);
  const qator = (p) => { const b = yarat("button", "jang-chaqir", "✒️ " + t("Chaqirish")); b.type = "button"; b.addEventListener("click", () => chaqirish(m, p, b, mavzu)); return oyinchiQatori(p, b); };
  s.appendChild(yarat("h3", "jang-royxat-sarlavha", t("👥 Kitobdoshlar")));
  if (dostlar.length) { const r = yarat("div", "jang-royxat"); dostlar.forEach((p) => r.appendChild(qator(p))); s.appendChild(r); }
  else s.appendChild(yarat("p", "kichik-matn", t("Hali kitobdoshingiz yo'q.")));
  const onlayn = ((on && on.royxat) || []).filter((p) => !dostlar.some((d) => d.id === p.id)).slice(0, 15);
  s.appendChild(yarat("h3", "jang-royxat-sarlavha", t("📡 Hozir onlayn")));
  if (onlayn.length) { const r = yarat("div", "jang-royxat"); onlayn.forEach((p) => r.appendChild(qator(p))); s.appendChild(r); }
  else s.appendChild(yarat("p", "kichik-matn", t("Hozir saytda boshqa o'yinchi yo'q.")));
}
