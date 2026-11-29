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
  const chastota = new Map(), boshHarfli = new Map();
  xatboshilar.forEach((x) => x.split(/\s+/).forEach((w0) => {
    const asl = duelSozi(w0), w = duelKichik(asl);
    if (w.length >= 4 && /^[\p{L}ʻʼ'’‘-]+$/u.test(w)) {
      chastota.set(w, (chastota.get(w) || 0) + 1);
      if (/^\p{Lu}/u.test(asl)) boshHarfli.set(w, (boshHarfli.get(w) || 0) + 1);
    }
  }));
  // Ismlar (asosan bosh harf bilan yoziladi) chalg'ituvchi variant bo'lmaydi
  const lugat = [...chastota.keys()].filter((w) => (boshHarfli.get(w) || 0) * 2 < chastota.get(w));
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

// Kitob nomidan kalit: bir xil kitobni yuklagan barcha kitobxonlar savollarni baham ko'radi
const kitobKaliti = (nom) => String(nom || "").toLocaleLowerCase().replace(/[ʻʼ’‘`]/g, "'").replace(/[«»"“”„()\[\].,:;!?—–-]/g, " ").replace(/\s+/g, " ").trim().slice(0, 160);

// «Bu kitobni kim yozgan?» — muallif kitob ma'lumotidan, variantlar — boshqa mualliflar
function muallifSavoli(k) {
  const mu = String(k.muallif || "").trim();
  if (mu.length < 3 || /^(o'?zim|o'zim|noma'?lum|-+|\?+)$/i.test(mu.replace(/[ʻ’]/g, "'"))) return null;
  const mualliflar = [...new Set(((ADABIYOT_MAVZULARI.kim || {}).juftlar || []).map((j) => j[1]))]
    .filter((x) => !x.toLowerCase().includes(mu.toLowerCase()) && !mu.toLowerCase().includes(x.toLowerCase()));
  if (mualliflar.length < 3) return null;
  return { tur: "m", s: t("«{k}» kitobini kim yozgan?", { k: k.kitob }), togri: mu, v: aralashtir([mu, ...aralashtir(mualliflar, Math.random).slice(0, 3)], Math.random) };
}

// Kitobdagi qahramon ismlari: gap o'rtasida bosh harf bilan yoziladigan va kichik harf bilan deyarli uchramaydigan so'zlar
const BEGONA_ISMLAR = ["Aziz", "Dilnoza", "Sardor", "Malika", "Jasur", "Nodira", "Bekzod", "Gulnora", "Rustam", "Shahlo", "Farrux", "Zarina", "Otabek", "Kumush",
  "Raskolnikov", "Hoshimjon", "Barchin", "Natasha", "Sancho", "Voland", "Chichikov", "Daniyar", "Zebi", "Gulnor"];
function qahramonSavollari(xatboshilar, k, soni = 2) {
  const kattasi = new Map(), kichigi = new Map(), ortada = new Set();
  xatboshilar.forEach((x) => {
    const sozlar = x.split(/\s+/);
    sozlar.forEach((w0, i) => {
      const w = duelSozi(w0);
      if (!w) return;
      if (/^\p{Ll}/u.test(w)) { kichigi.set(w, (kichigi.get(w) || 0) + 1); return; }
      if (!/^\p{Lu}\p{Ll}{2,}$/u.test(w) || DUEL_TOXTASH_SOZLARI.has(w.toLowerCase())) return;
      kattasi.set(w, (kattasi.get(w) || 0) + 1);
      if (i > 0 && !/[.!?…:»"”—–-]$/.test(sozlar[i - 1])) ortada.add(w);   // gap o'rtasida ham bosh harf bilan — demak ism
    });
  });
  const ismlar = [...kattasi.entries()].filter(([w, n]) => n >= 3 && ortada.has(w) && !joyniTop(w.replace(/[ʻ’‘`]/g, "'")) && (kichigi.get(w.toLowerCase()) || 0) < n * 0.2).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([w]) => w);
  if (!ismlar.length) return [];
  const begona = BEGONA_ISMLAR.filter((x) => !kattasi.has(x) && !xatboshilar.some((p) => p.includes(x)));
  return aralashtir(ismlar.slice(0, 5), Math.random).slice(0, soni).map((ism) => ({
    tur: "q", s: t("Qaysi ism «{k}» kitobida uchraydi?", { k: k.kitob }), togri: ism, v: aralashtir([ism, ...aralashtir(begona, Math.random).slice(0, 3)], Math.random),
  })).filter((q) => q.v.length === 4);
}

// ---------- Joy nomlari: shaharlar, viloyatlar, davlatlar, daryolar ----------
// [nom, tur] — tur: s (shahar), v (viloyat/o'lka), d (davlat), y (daryo/ko'l/tog'). Lotin, kirill va inglizcha shakllar.
const JOY_INGLIZ_SHAHAR = ["Tashkent", "Samarkand", "Bukhara", "Khiva", "Moscow", "Paris", "London", "Berlin", "Rome", "Vienna", "Madrid", "Istanbul", "Tehran",
  "Baghdad", "Delhi", "Kabul", "Beijing", "Tokyo", "Boston", "Chicago", "Washington", "Dublin", "Edinburgh", "Oxford", "Cambridge"];
const JOY_INGLIZ_DAVLAT = ["England", "France", "Germany", "America", "Russia", "India", "China", "Italy", "Spain", "Egypt"];
const JOY_INGLIZ = new Set([...JOY_INGLIZ_SHAHAR, ...JOY_INGLIZ_DAVLAT, "Thames"]);
const JOYLAR = [
  ...["Toshkent", "Samarqand", "Buxoro", "Xiva", "Qo'qon", "Marg'ilon", "Andijon", "Namangan", "Farg'ona", "Termiz", "Qarshi", "Nukus", "Jizzax",
    "Guliston", "Navoiy", "Urganch", "Shahrisabz", "Kattaqo'rg'on", "Chirchiq", "Angren", "Olmaliq", "Denov", "Kogon", "G'ijduvon", "Rishton",
    "Chust", "Kosonsoy", "Asaka", "Quvasoy", "Bekobod", "Zomin", "Nurota", "Xo'jand", "O'sh", "Hirot", "Kobul", "Balx", "Marv", "Nishopur",
    "Mashhad", "Tehron", "Isfahon", "Sheroz", "Bag'dod", "Damashq", "Makka", "Madina", "Qohira", "Istanbul", "Anqara", "Dehli", "Agra",
    "Moskva", "Peterburg", "Qozon", "Dushanbe", "Bishkek", "Olmaota", "Ashxobod", "Parij", "London", "Berlin", "Rim", "Vena", "Praga",
    "Madrid", "Pekin", "Tokio", "Nyu-York", "Vashington"].map((x) => [x, "s"]),
  ...["Ташкент", "Самарканд", "Бухара", "Хива", "Коканд", "Маргилан", "Андижан", "Наманган", "Фергана", "Термез", "Москва", "Петербург",
    "Казань", "Киев", "Париж", "Лондон", "Берлин", "Рим", "Вена", "Стамбул", "Тегеран", "Багдад", "Дели", "Кабул", "Герат"].map((x) => [x, "s"]),
  ...JOY_INGLIZ_SHAHAR.map((x) => [x, "s"]),
  ...["Xorazm", "Qoraqalpog'iston", "Turkiston", "Movarounnahr", "Xuroson", "Qashqadaryo", "Surxondaryo", "Sibir", "Kavkaz", "Qrim",
    "Туркестан", "Хорезм", "Сибирь", "Кавказ", "Крым"].map((x) => [x, "v"]),
  ...["O'zbekiston", "Rossiya", "Hindiston", "Xitoy", "Eron", "Afg'oniston", "Turkiya", "Misr", "Arabiston", "Fransiya", "Angliya", "Germaniya",
    "Amerika", "Yaponiya", "Italiya", "Ispaniya", "Qozog'iston", "Tojikiston", "Qirg'iziston", "Turkmaniston",
    "Узбекистан", "Россия", "Индия", "Китай", "Иран", "Турция", "Египет", "Франция", "Англия", "Германия", "Америка", "Япония",
    ...JOY_INGLIZ_DAVLAT].map((x) => [x, "d"]),
  ...["Amudaryo", "Sirdaryo", "Zarafshon", "Orol", "Volga", "Nil", "Dnepr", "Амударья", "Сырдарья", "Волга", "Нева", "Thames"].map((x) => [x, "y"]),
];
const JOY_XARITA = new Map(JOYLAR.map(([n, tur]) => [n.toLocaleLowerCase(), { n, tur }]));
// So'z oxiridagi qo'shimchalar: Toshkentga, Samarqanddan, Buxoroning, Moskvada, Москве …
const JOY_QOSHIMCHA = /^(ga|ka|qa|da|ta|dan|tan|ning|ni|dagi|dagilar|lik|liklar|gacha|day|dek|в|е|у|а|ы|ом|ой|ую|ский|ская|ские|'s)?$/i;
const yozuvi = (x) => (/[А-Яа-яЁё]/.test(x) ? "k" : JOY_INGLIZ.has(x) ? "e" : "l");   // kirill / inglizcha / o'zbek lotin
// Kirill nomlarning asosi: Москва → москв (Москве, Москву, Москвой), Сибирь → сибир (Сибири)
const JOY_ASOS = new Map(JOYLAR.filter(([n]) => /[а-яё]/i.test(n) && /[аяь]$/i.test(n)).map(([n, tur]) => [n.toLocaleLowerCase().slice(0, -1), { n, tur }]));
function joyniTop(soz) {
  const w = soz.toLocaleLowerCase();
  if (JOY_XARITA.has(w)) return JOY_XARITA.get(w);
  if (/[а-яё]/.test(w)) {
    for (let i = w.length - 1; i >= 3; i--) if (JOY_ASOS.has(w.slice(0, i)) && /^(а|я|е|у|ю|ы|и|ой|ей|ою|ью|ь)$/.test(w.slice(i))) return JOY_ASOS.get(w.slice(0, i));
  }
  for (let i = Math.min(w.length - 1, 16); i >= 3; i--) {
    const bosh = w.slice(0, i);
    if (JOY_XARITA.has(bosh) && JOY_QOSHIMCHA.test(w.slice(i))) return JOY_XARITA.get(bosh);
  }
  return null;
}
function joySavollari(xatboshilar, k, soni = 1) {
  const sanoq = new Map();
  xatboshilar.forEach((x) => x.split(/\s+/).forEach((w0) => {
    const w = duelSozi(w0).replace(/[ʻ’‘`]/g, "'");
    if (!/^\p{Lu}/u.test(w)) return;
    const j = joyniTop(w);
    if (j) sanoq.set(j.n, (sanoq.get(j.n) || 0) + 1);
  }));
  const topilgan = [...sanoq.entries()].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).map(([n]) => n);
  if (!topilgan.length) return [];
  return aralashtir(topilgan.slice(0, 5), Math.random).slice(0, soni).map((joy) => {
    const { tur } = JOY_XARITA.get(joy.toLocaleLowerCase());
    const yoz = yozuvi(joy);
    // Chalg'ituvchilar: shu turdagi (shahar → shahar), shu yozuvdagi va kitobda uchramaydigan joylar
    let xato = aralashtir(JOYLAR.filter(([n, tr]) => tr === tur && yozuvi(n) === yoz && !sanoq.has(n)).map(([n]) => n), Math.random).slice(0, 3);
    if (xato.length < 3) xato = [...xato, ...aralashtir(JOYLAR.filter(([n]) => yozuvi(n) === yoz && !sanoq.has(n) && !xato.includes(n)).map(([n]) => n), Math.random).slice(0, 3 - xato.length)];
    return { tur: "j", s: t("Qaysi joy nomi «{k}» kitobida tilga olinadi?", { k: k.kitob }), togri: joy, v: aralashtir([joy, ...xato], Math.random) };
  }).filter((q) => q.v.length === 4);
}

// ---------- Yillar: «Kitobda qaysi yil tilga olinadi?» ----------
function yilSavollari(xatboshilar, k, soni = 1) {
  const sanoq = new Map();
  xatboshilar.forEach((x) => (x.match(/(?<![\d.,])(1[0-9]{3}|20[0-2][0-9])(?=(-?yil|-?йил|\s*(yil|йил|год|г\.)|[\s,.;:)]|$))/g) || []).forEach((y) => {
    const n = Number(y);
    if (n >= 1000 && n <= 2030) sanoq.set(n, (sanoq.get(n) || 0) + 1);
  }));
  const yillar = [...sanoq.keys()];
  if (!yillar.length) return [];
  return aralashtir(yillar, Math.random).slice(0, soni).map((y) => {
    const xato = new Set();
    for (let u = 0; xato.size < 3 && u < 50; u++) {
      const d = (Math.random() < 0.5 ? -1 : 1) * (3 + Math.floor(Math.random() * 45));
      const z = y + d;
      if (z >= 1000 && z <= 2030 && !sanoq.has(z)) xato.add(z);
    }
    return { tur: "y", s: t("«{k}» kitobida qaysi yil tilga olinadi?", { k: k.kitob }), togri: String(y), v: aralashtir([String(y), ...[...xato].map(String)], Math.random) };
  }).filter((q) => q.v.length === 4);
}

// ---------- Gapni davom ettiring: jumlaning boshi beriladi, to'g'ri davomini topish ----------
function davomSavollari(xatboshilar, soni = 2) {
  const gaplar = [];
  xatboshilar.forEach((x) => (x.match(/[^.!?…]+[.!?…]+/g) || []).forEach((g) => {
    g = g.replace(/\s+/g, " ").trim();
    const n = g.split(" ").length;
    if (n >= 10 && n <= 28 && g.length <= 180 && matnSifati(g) >= 0.85) gaplar.push(g);
  }));
  if (gaplar.length < 8) return [];
  const bolakla = (g) => { const w = g.split(" "), o = Math.ceil(w.length / 2); return [w.slice(0, o).join(" "), w.slice(o).join(" ")]; };
  const juftlar = gaplar.map(bolakla).filter(([, b]) => b.length <= 90 && b.length >= 12);
  return aralashtir(juftlar, Math.random).slice(0, soni).map(([bosh, davom]) => {
    const yaqin = juftlar.filter(([b2, d2]) => b2 !== bosh && d2 !== davom && Math.abs(d2.length - davom.length) <= davom.length * 0.4).map(([, d2]) => d2);
    const xato = aralashtir(yaqin.length >= 3 ? yaqin : juftlar.filter(([b2]) => b2 !== bosh).map(([, d2]) => d2), Math.random).slice(0, 3);
    return { tur: "d", s: t("Gapni davom ettiring: «{g} …»", { g: bosh }), togri: davom, v: aralashtir([davom, ...xato], Math.random) };
  }).filter((q) => q.v.length === 4);
}

// Kitobxonlar yozgan savollar (shu nomdagi kitob bo'yicha)
async function kitobxonSavollari(m, k) {
  try {
    const { data } = await m.from("kitob_savollari").select("id,savol,togri,xatolar,profil_id,holat").eq("kitob_kalit", kitobKaliti(k.kitob)).eq("holat", "faol").order("id", { ascending: false }).limit(200);
    return data || [];
  } catch (e) { return []; }
}

function savolQoshishFormasi(m, k, tayyor) {
  const d = yarat("details", "kitob-savol-forma");
  d.appendChild(yarat("summary", "", t("✍️ O'zingiz savol yozing")));
  const savol = yarat("textarea", "matn-maydon"); savol.rows = 2; savol.maxLength = 300; savol.placeholder = t("Savol, masalan: Otabek Marg'ilonga nima uchun bordi?");
  const togri = yarat("input", "matn-maydon bir-qator"); togri.maxLength = 120; togri.placeholder = t("To'g'ri javob");
  const xatolar = [1, 2, 3].map((n) => { const x = yarat("input", "matn-maydon bir-qator"); x.maxLength = 120; x.placeholder = t("Noto'g'ri javob {n}", { n }); return x; });
  const xabar = yarat("p", "kichik-matn");
  const tugma = yarat("button", "asosiy", t("Savolni qo'shish")); tugma.type = "button";
  tugma.addEventListener("click", async () => {
    const qiymat = [savol, togri, ...xatolar].map((x) => x.value.trim());
    if (qiymat[0].length < 5 || qiymat.slice(1).some((x) => !x)) { xabar.textContent = t("Savol va to'rtala javobni to'ldiring."); return; }
    if (new Set(qiymat.slice(1).map((x) => x.toLowerCase())).size < 4) { xabar.textContent = t("Javoblar bir-biridan farq qilsin."); return; }
    tugma.disabled = true;
    const { error } = await m.from("kitob_savollari").insert({ kitob_kalit: kitobKaliti(k.kitob), kitob: String(k.kitob).slice(0, 160), savol: qiymat[0], togri: qiymat[1], xatolar: qiymat.slice(2) });
    tugma.disabled = false;
    if (error) { xabar.textContent = /row-level|policy/i.test(error.message || "") ? t("Bugun juda ko'p savol qo'shdingiz — ertaga davom eting.") : t("Qo'shib bo'lmadi — qayta urinib ko'ring."); return; }
    [savol, togri, ...xatolar].forEach((x) => { x.value = ""; });
    xabar.textContent = t("✓ Savol qo'shildi — endi duellarda chiqadi.");
    if (tayyor) tayyor();
  });
  d.append(savol, togri, ...xatolar, tugma, xabar,
    yarat("p", "kichik-matn", t("Savolingizni shu kitobni o'qigan barcha kitobxonlar duellarda ko'radi. Xato yoki haqoratli savol yozmang.")));
  return d;
}

// Kitobxon savoliga shikoyat: sabab tanlanadi; 3 ta shikoyatdan keyin savol admin tekshirguncha yashiriladi
const SHIKOYAT_SABABLARI = [["xato", "Javobi noto'g'ri"], ["manosiz", "Savol tushunarsiz yoki ma'nosiz"], ["haqorat", "Haqoratli yoki nomaqbul"], ["boshqa", "Boshqa sabab"]];
function shikoyatTugmasi(sv) {
  const b = yarat("button", "matn-tugma shikoyat-tugma", t("⚑ Shikoyat qilish")); b.type = "button";
  b.addEventListener("click", () => {
    const quti = yarat("div", "shikoyat-quti");
    const tanlov = yarat("div", "shikoyat-sabablar");
    let sabab = null;
    SHIKOYAT_SABABLARI.forEach(([k, nom]) => {
      const x = yarat("button", "filtr", t(nom)); x.type = "button";
      x.addEventListener("click", () => { sabab = k; tanlov.querySelectorAll(".filtr").forEach((y) => y.classList.toggle("faol", y === x)); });
      tanlov.appendChild(x);
    });
    const izoh = yarat("input", "matn-maydon bir-qator"); izoh.maxLength = 300; izoh.placeholder = t("Izoh (ixtiyoriy), masalan: to'g'ri javob — …");
    const yubor = yarat("button", "asosiy", t("Yuborish")); yubor.type = "button";
    const xabar = yarat("p", "kichik-matn");
    yubor.addEventListener("click", async () => {
      if (!sabab) { xabar.textContent = t("Sababni tanlang."); return; }
      yubor.disabled = true;
      try {
        const m = await mijozOl();
        const { error } = await m.from("savol_shikoyatlari").insert({ savol_id: sv.id, sabab, izoh: izoh.value.trim() || null });
        if (error && error.code !== "23505") throw error;
        quti.replaceWith(yarat("p", "kichik-matn", t("✓ Rahmat! Shikoyatingiz admin tomonidan ko'rib chiqiladi.")));
      } catch (e) {
        yubor.disabled = false;
        xabar.textContent = /row-level|policy/i.test((e && e.message) || "") ? t("Bugun juda ko'p shikoyat yubordingiz.") : t("Yuborib bo'lmadi — qayta urinib ko'ring.");
      }
    });
    quti.append(yarat("p", "kichik-matn", t("Bu savolni kitobxon yozgan. Nima noto'g'ri?")), tanlov, izoh, yubor, xabar);
    b.replaceWith(quti);
  });
  return b;
}

// Admin: shikoyat qilingan va yashirilgan kitobxon savollari (#admin)
function adminSavolShikoyatlari(m) {
  const d = yarat("details", "admin-shikoyatlar");
  const sar = yarat("summary", "", "⚑ Shikoyat qilingan savollar…");
  d.appendChild(sar);
  const ichi = yarat("div", "admin-shikoyat-royxat");
  d.appendChild(ichi);
  const SABAB_NOMI = Object.fromEntries(SHIKOYAT_SABABLARI);
  const chiz = async () => {
    ichi.innerHTML = "";
    const { data: savollar } = await m.from("kitob_savollari").select("id,kitob,savol,togri,xatolar,holat,shikoyatlar,vaqt")
      .or("shikoyatlar.gt.0,holat.eq.yashirin").order("shikoyatlar", { ascending: false }).limit(100);
    const r = savollar || [];
    sar.textContent = `⚑ Shikoyat qilingan savollar: ${r.length}`;
    if (r.length) d.open = true;
    if (!r.length) { ichi.appendChild(yarat("p", "kichik-matn", "Shikoyat yo'q.")); return; }
    const { data: shikoyatlar } = await m.from("savol_shikoyatlari").select("savol_id,sabab,izoh").in("savol_id", r.map((x) => x.id));
    r.forEach((x) => {
      const q = yarat("div", "admin-shikoyat");
      const sabablar = (shikoyatlar || []).filter((y) => y.savol_id === x.id);
      q.append(
        yarat("p", "admin-shikoyat-bosh", `📖 «${x.kitob}» · ⚑ ${x.shikoyatlar}` + (x.holat === "yashirin" ? " · 🙈 yashirilgan" : "")),
        yarat("b", "", x.savol),
        yarat("p", "kichik-matn", `✓ ${x.togri}   ✗ ${(x.xatolar || []).join(" · ")}`),
      );
      if (sabablar.length) {
        const ul = yarat("ul", "admin-sabablar");
        sabablar.forEach((y) => ul.appendChild(yarat("li", "", (SABAB_NOMI[y.sabab] || y.sabab) + (y.izoh ? ` — «${y.izoh}»` : ""))));
        q.appendChild(ul);
      }
      const tugmalar = yarat("div", "admin-tugmalar");
      const amal = (matn, f) => { const b = yarat("button", "filtr", matn); b.type = "button"; b.addEventListener("click", async () => { b.disabled = true; await f(); chiz(); }); tugmalar.appendChild(b); };
      amal("✓ Qoldirish", async () => {
        await m.from("savol_shikoyatlari").delete().eq("savol_id", x.id);
        await m.from("kitob_savollari").update({ holat: "faol", shikoyatlar: 0 }).eq("id", x.id);
      });
      if (x.holat !== "yashirin") amal("🙈 Yashirish", () => m.from("kitob_savollari").update({ holat: "yashirin" }).eq("id", x.id));
      amal("🗑 O'chirish", async () => { if (confirm("Savol butunlay o'chirilsinmi?")) await m.from("kitob_savollari").delete().eq("id", x.id); });
      q.appendChild(tugmalar);
      ichi.appendChild(q);
    });
  };
  chiz();
  return d;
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
  const ozimiz = await kitobxonSavollari(m, k);
  try {
    const xb = await kitobXatboshilari(m, k, (x) => { holat.textContent = x; });
    // Tarkib: kitobxonlar savollari (5 tagacha) + muallif + qahramonlar + kitobdagi jumlalar (qolgani)
    const qolda = aralashtir(ozimiz, Math.random).slice(0, 3).map((x) => ({ tur: "u", id: x.id, s: x.savol, togri: x.togri, v: aralashtir([x.togri, ...x.xatolar], Math.random) }));
    const muallif = muallifSavoli(k);
    const qahramonlar = qahramonSavollari(xb, k, 1);
    // Har turdan ozroq — duel xilma-xil bo'lsin: joy, yil, gapni davom ettirish
    const boshqa = [...qolda, ...(muallif ? [muallif] : []), ...qahramonlar, ...joySavollari(xb, k, 1), ...yilSavollari(xb, k, 1), ...davomSavollari(xb, 1)];
    const jumlalar = kitobdanSavollar(xb, Math.max(0, JANG_SAVOL_SONI - boshqa.length));
    // Avval kitobxonlar savollari va har turdan bittadan, qolgani — kitobdagi jumlalar; keyin aralashtiramiz
    savollar = aralashtir([...boshqa, ...jumlalar].slice(0, JANG_SAVOL_SONI), Math.random);
    if (jumlalar.length < 3 && boshqa.length < 5) savollar = [];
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
  const sanoq = [[(x) => x.k, "📝 kitobdagi jumladan so'z topish"], [(x) => x.tur === "m", "✍️ muallif"], [(x) => x.tur === "q", "🎭 qahramonlar"], [(x) => x.tur === "j", "📍 joylar"], [(x) => x.tur === "y", "📅 yillar"], [(x) => x.tur === "d", "✂️ gapni davom ettirish"], [(x) => x.tur === "u", "👥 kitobxonlar savollari"]]
    .map(([f, nom]) => [savollar.filter(f).length, nom]).filter(([n]) => n > 0).map(([n, nom]) => `${t(nom)}: ${n}`);
  namuna.append(yarat("p", "jang-mavzu-sarlavha", t("Savollar shunday bo'ladi:")),
    yarat("blockquote", "jang-iqtibos jang-kitob-gap", (savollar.find((x) => x.k) || savollar[0]).s),
    yarat("p", "kichik-matn", t("{n} ta savol, har biriga 15 soniya.", { n: savollar.length }) + " " + sanoq.join(" · ")));
  s.appendChild(namuna);
  // Kitobxonlar savollari: qo'shish va o'zingiznikini o'chirish
  const menikilar = ozimiz.filter((x) => mening && x.profil_id === mening.id);
  const ozBolim = yarat("div", "kitob-savollar");
  ozBolim.appendChild(yarat("p", "jang-mavzu-sarlavha", t("Kitobxonlar savollari: {n} ta", { n: ozimiz.length })));
  menikilar.slice(0, 20).forEach((x) => {
    const q = yarat("div", "kitob-savol-qator");
    const ol = yarat("button", "matn-tugma", "✕"); ol.type = "button"; ol.title = t("O'chirish");
    ol.addEventListener("click", async () => { await m.from("kitob_savollari").delete().eq("id", x.id); q.remove(); });
    q.append(yarat("span", "", `${x.savol} — ✓ ${x.togri}`), ol);
    ozBolim.appendChild(q);
  });
  ozBolim.appendChild(savolQoshishFormasi(m, k, () => setTimeout(() => kitobDueli(id), 900)));
  s.appendChild(ozBolim);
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
