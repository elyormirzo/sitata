const CHALGITUVCHI_SONI = 3; // harflar orasida ismda yo'q nechta begona harf bo'ladi
const MAX_XATO = 5;           // shuncha xato qo'yishdan keyin o'yin tugaydi
// O'yin alifbosi tanlangan tilga qarab: o'zbek lotin (C va W yo'q), rus kirill, ingliz lotin
const ALIFBO = (TIL === "ru" ? "АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЫЬЭЮЯ" : TIL === "en" ? "ABCDEFGHIJKLMNOPQRSTUVWXYZ" : "ABDEFGHIJKLMNOPQRSTUVXYZ").split("");
const HARFMI = (h) => /[A-ZА-ЯЁ]/.test(h);
// Surat ustidagi bo'laklar ranglari
// (eski kitob muqovalari: teri, jigarrang, to'q yashil, bordo)
const BOLAK_RANGLARI = ["#8C4A2F", "#6B3E26", "#7A5230", "#4F5B3A", "#7B2E2E", "#9A6235"];

const $ = (id) => document.getElementById(id);

// ===== 3. BUGUNGI IQTIBOS =====
// 1970-yildan beri o'tgan kunlar soni bo'yicha: hamma odamda bir kunda bir xil iqtibos chiqadi.
// Sinov rejimi: manzil oxiriga ?sinov qo'shilsa, o'yin har safar boshidan boshlanadi (natija saqlanmaydi).
// ?sinov&kun=1 — ertangi iqtibos, ?sinov&kun=2 — indinginisi va hokazo.
const parametrlar = new URLSearchParams(location.search);
const SINOV = parametrlar.has("sinov");
const KUN_SURISH = SINOV ? (parseInt(parametrlar.get("kun"), 10) || 0) : 0;
const bugungiKun = Math.floor((Date.now() + 5 * 3600 * 1000) / 86400000) + KUN_SURISH; // Toshkent vaqti (UTC+5)
// Iqtiboslar to'plami kengaytirilganda o'yin kun o'rtasida o'zgarib qolmasligi uchun: yangi to'plam ertasidan kuchga kiradi.
// (Yangi iqtiboslar doim ro'yxat oxiriga qo'shiladi; to'plamni yana kengaytirsangiz — shu ikki sonni yangilang.)
const TOPLAM_ALMASHDI = 20782, ESKI_TOPLAM = 11;
// 2-kengaytirish (2026-11-29 dan): kunlik o'yinga faqat portreti bor mualliflar iqtiboslari kiradi,
// yangi qo'shilganlari (53-dan keyingilari) birinchi navbatda chiqadi
// TOPLAM2_SONI — shu kundan boshlab o'yinga kiradigan iqtiboslar soni (keyin qo'shilganlari kun o'rtasida o'yinni o'zgartirmasin).
// Yangi to'plamni o'yinga qo'shish uchun: TOPLAM2_ALMASHDI ni ertangi kunga va TOPLAM2_SONI ni yangi songa o'zgartiring.
const TOPLAM2_ALMASHDI = 20786, ESKI_TOPLAM2 = 53, TOPLAM2_SONI = 105;
// Bir muallif ketma-ket kunlarda chiqmasligi uchun — mualliflar bo'yicha navbatma-navbat (aylanma) tartib
const KUNLIK_TOPLAM = (() => {
  const r = [...IQTIBOSLAR.slice(ESKI_TOPLAM2, TOPLAM2_SONI), ...IQTIBOSLAR.slice(0, ESKI_TOPLAM2)]
    .filter((iq) => MUALLIFLAR[iq.muallif] && MUALLIFLAR[iq.muallif].rasm);
  const guruh = new Map();
  r.forEach((iq) => { if (!guruh.has(iq.muallif)) guruh.set(iq.muallif, []); guruh.get(iq.muallif).push(iq); });
  const natija = [];
  for (let qoldi = true; qoldi;) {
    qoldi = false;
    guruh.forEach((q) => { if (q.length) { natija.push(q.shift()); qoldi = true; } });
  }
  return natija;
})();
// 3-kengaytirish: TOPLAM3 dagi iqtiboslar (IQTIBOSLAR indekslari) TOPLAM3_ALMASHDI kunidan boshlab navbatga qo'shiladi.
// Ular shu kungi o'ringa qo'yiladi, keyingi kunlar avvalgi tartibni uzmasdan davom ettiradi.
// asboblar/muallif-sahifalari.js shu ikki qiymatni o'qiydi — o'zgartirgach, uni qayta ishga tushiring.
const TOPLAM3_ALMASHDI = 20818, TOPLAM3 = [105];
const kunlikIqtibos = (kun) => {
  const L = KUNLIK_TOPLAM.length;
  if (kun < TOPLAM3_ALMASHDI) return KUNLIK_TOPLAM[(kun - TOPLAM2_ALMASHDI) % L];
  const p = (TOPLAM3_ALMASHDI - TOPLAM2_ALMASHDI) % L;
  const r = [...KUNLIK_TOPLAM.slice(0, p), ...TOPLAM3.map((i) => IQTIBOSLAR[i]), ...KUNLIK_TOPLAM.slice(p)];
  return r[(kun - TOPLAM3_ALMASHDI + p) % r.length];
};
const bugungi = bugungiKun < TOPLAM_ALMASHDI
  ? IQTIBOSLAR[bugungiKun % ESKI_TOPLAM]
  : bugungiKun < TOPLAM2_ALMASHDI
    ? IQTIBOSLAR[(bugungiKun - TOPLAM_ALMASHDI) % ESKI_TOPLAM2]
    : kunlikIqtibos(bugungiKun);
const muallif = MUALLIFLAR[bugungi.muallif];
const MUALLIF_ISMI = muallifNomi(bugungi.muallif);   // tanlangan tildagi ism
const ISM = MUALLIF_ISMI.toUpperCase();

// Ismdagi harflar o'rni (bo'sh joy va tutuq belgisi hisobga olinmaydi)
const harfOrinlari = [];
for (let i = 0; i < ISM.length; i++) if (HARFMI(ISM[i])) harfOrinlari.push(i);
const BOLAKLAR_SONI = harfOrinlari.length; // ismda nechta harf bo'lsa, surat shuncha bo'lakka bo'linadi

// Kun raqamiga bog'liq tasodif: bo'laklar har kuni boshqacha joylashadi, lekin hammada bir xil.
function urugliTasodif(urug) {
  return () => {
    urug = (urug + 0x6D2B79F5) | 0;
    let t = Math.imul(urug ^ (urug >>> 15), 1 | urug);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function aralashtir(royxat, tasodif) {
  const a = royxat.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(tasodif() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
// harfBolagi[k] — ismning k-harfi suratning qaysi bo'lagini ochadi
const kunTasodifi = urugliTasodif(bugungiKun);
const harfBolagi = aralashtir([...Array(BOLAKLAR_SONI).keys()], kunTasodifi);

// Bugungi harflar: ismdagi har bir harf (takrorlanganlari ham) + 3 ta chalg'ituvchi, alifbo tartibida.
// Chalg'ituvchilar kunga bog'liq — hammada bir xil.
const ismHarflari = [...new Set(harfOrinlari.map((i) => ISM[i]))];
const chalgituvchilar = aralashtir(ALIFBO.filter((h) => !ismHarflari.includes(h)), kunTasodifi)
  .slice(0, CHALGITUVCHI_SONI);
const HARFLAR = [...harfOrinlari.map((i) => ISM[i]), ...chalgituvchilar].sort((a, b) => a.localeCompare(b, TIL === "uz" ? "en" : TIL));

const OYIN_KALITI = TIL === "uz" ? "kimAytganJoy" : "kimAytganJoy_" + TIL;

// ===== 4. O'YIN HOLATI (brauzer xotirasida saqlanadi) =====
// joylangan — to'g'ri to'ldirilgan kataklar raqami; urinishlar — har bir qo'yish to'g'ri (true) yoki xato (false)
let holat = { kun: bugungiKun, joylangan: [], urinishlar: [], tugadi: false, yutdi: false };
try {
  const saqlangan = SINOV ? null : JSON.parse(localStorage.getItem(OYIN_KALITI));
  if (saqlangan && saqlangan.kun === bugungiKun) holat = saqlangan;
} catch (e) { /* xotira ishlamasa, oddiy davom etamiz */ }

function saqlash() {
  if (SINOV) return;
  try { localStorage.setItem(OYIN_KALITI, JSON.stringify(holat)); } catch (e) {}
}

const xatolarSoni = () => holat.urinishlar.filter((t) => !t).length;
const katakHarfi = (k) => ISM[harfOrinlari[k]];

// Qaysi harf-qoliplar ishlatib bo'lingan (to'g'ri joyga qo'yilgan)
function ishlatilganlar() {
  const kerak = {};
  holat.joylangan.forEach((k) => { const h = katakHarfi(k); kerak[h] = (kerak[h] || 0) + 1; });
  return HARFLAR.map((h) => (kerak[h] > 0 ? (kerak[h]--, true) : false));
}

// ===== 5. SURATNI BO'LAKLARGA BO'LISH =====
// N ta bo'lakni qatorlarga teng taqsimlaymiz (masalan 13 → 4+3+3+3), har qator ichida teng kenglikda.
function bolakJoylari(n) {
  const qatorlar = Math.max(1, Math.round(Math.sqrt(n * 5 / 4)));
  const joylar = [];
  let qolgan = n;
  for (let q = 0; q < qatorlar; q++) {
    const bu = Math.ceil(qolgan / (qatorlar - q));
    for (let u = 0; u < bu; u++) {
      joylar.push({ chap: (u / bu) * 100, yuqori: (q / qatorlar) * 100, en: 100 / bu, boy: 100 / qatorlar });
    }
    qolgan -= bu;
  }
  return joylar;
}

function portretniQur() {
  const p = $("portret");
  p.innerHTML = "";
  const boshHarf = document.createElement("div");
  boshHarf.className = "bosh-harf";
  boshHarf.textContent = MUALLIF_ISMI.split(/[\s-]+/).filter((s) => /^\p{Lu}/u.test(s)).map((s) => s[0]).join("").slice(0, 3);
  p.appendChild(boshHarf);
  if (muallif.rasm) {
    const img = document.createElement("img");
    img.src = muallif.rasm;
    img.alt = ""; // ism yashirin qolsin
    img.onload = () => boshHarf.remove();
    img.onerror = () => img.remove();
    p.appendChild(img);
  }
  bolakJoylari(BOLAKLAR_SONI).forEach((j, i) => {
    const b = document.createElement("div");
    b.className = "bolak";
    b.id = "bolak" + i;
    Object.assign(b.style, {
      left: j.chap + "%", top: j.yuqori + "%", width: j.en + "%", height: j.boy + "%",
      background: BOLAK_RANGLARI[i % BOLAK_RANGLARI.length],
    });
    b.textContent = "?";
    p.appendChild(b);
  });
}

// ===== 6. EKRANGA CHIQARISH =====
function davrMatni(asr) {
  const rim = ["","I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII","XIV","XV","XVI","XVII","XVIII","XIX","XX","XXI"];
  if (TIL === "ru") return asr < 0 ? rim[-asr] + " в. до н. э." : rim[asr] + " век";
  if (TIL === "en") { const n = Math.abs(asr), q = n % 100 >= 11 && n % 100 <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" })[n % 10] || "th"; return `${n}${q} century${asr < 0 ? " BC" : ""}`; }
  return asr < 0 ? "Mil. av. " + rim[-asr] + " asr" : rim[asr] + " asr";
}

function chiz() {
  $("iqtibosMatni").textContent = iqtibosMatni(bugungi);

  // Surat bo'laklari: to'g'ri to'ldirilgan katakning bo'lagi ochiladi, o'yin tugasa hammasi
  for (let k = 0; k < BOLAKLAR_SONI; k++) {
    const ochiq = holat.tugadi || holat.joylangan.includes(k);
    $("bolak" + harfBolagi[k]).classList.toggle("ochiq", ochiq);
  }

  // Xatolar chizig'i
  const xato = xatolarSoni();
  $("xatolar").innerHTML = "";
  for (let i = 0; i < MAX_XATO; i++) {
    const s = document.createElement("span");
    if (i < xato) s.className = "ishlatildi";
    $("xatolar").appendChild(s);
  }
  $("xatoMatn").textContent = t("Xatolar: {x} / {n}", { x: xato, n: MAX_XATO });

  // Ism kataklari (har bir so'z alohida guruh). Bo'sh kataklarga harf qo'yiladi.
  $("ism").innerHTML = "";
  let k = 0;
  ISM.split(" ").forEach((soz) => {
    const guruh = document.createElement("div");
    guruh.className = "soz";
    [...soz].forEach((h) => {
      const katak = document.createElement("div");
      katak.className = "harf-katak";
      if (!HARFMI(h)) { katak.classList.add("belgi"); katak.textContent = h; }
      else {
        const raqam = k++;
        katak.dataset.k = raqam;
        if (holat.joylangan.includes(raqam)) { katak.classList.add("topildi"); katak.textContent = h; }
        else if (holat.tugadi) { katak.classList.add("korsatildi"); katak.textContent = h; }
        else {
          katak.classList.add("bosh");
          katak.addEventListener("click", () => {
            if (tanlanganId !== null) joyla(raqam, HARFLAR[tanlanganId]);
          });
        }
      }
      guruh.appendChild(katak);
    });
    $("ism").appendChild(guruh);
  });
  $("ism").classList.toggle("tanlov-bor", tanlanganId !== null);

  // Ishoralar: har bir xatodan keyin bittadan
  const ishoralar = [
    t("Faoliyat: {v}", { v: t(muallif.kasb) }),
    t("Davr: {v}", { v: davrMatni(muallif.davr) }),
    t("Hudud: {v}", { v: t(muallif.yurt) }),
  ];
  $("ishoralar").innerHTML = "";
  ishoralar.slice(0, holat.tugadi ? 0 : xato).forEach((matn) => {
    const s = document.createElement("span");
    s.className = "ishora";
    s.textContent = matn;
    $("ishoralar").appendChild(s);
  });

  // Harf-qoliplar
  const ishlatilgan = ishlatilganlar();
  $("klaviatura").innerHTML = "";
  HARFLAR.forEach((h, id) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "tugma";
    b.textContent = h;
    b.dataset.id = id;
    if (ishlatilgan[id]) b.classList.add("ishlatildi");
    if (id === tanlanganId) b.classList.add("tanlangan");
    b.disabled = holat.tugadi || ishlatilgan[id];
    b.addEventListener("pointerdown", (e) => sudrashBoshla(e, id));
    $("klaviatura").appendChild(b);
  });

  // O'yin tugaganmi? Tugagach yuqoridagi o'yin kartasi (iqtibos, portret, xatolar, ism) yashiriladi —
  // ularning hammasi natija kartasida bor, ikki marta ko'rinmasin
  $("oyinSahifa").classList.toggle("tugagan", !!holat.tugadi);
  if (holat.tugadi) {
    $("oyin").classList.add("yashirin");
    $("natija").classList.remove("yashirin");
    $("natijaSarlavha").textContent = holat.yutdi ? t("Barakalla!") : t("Bu safar topilmadi");
    $("natijaMatn").textContent = t("Muallif: {v}", { v: MUALLIF_ISMI });
    natijaRasminiTayyorla();
    profilQutiniChiz();
    if (typeof natijaJonliQismi === "function") natijaJonliQismi();
  }
}

// ===== 7. HARFNI JOYIGA QO'YISH =====
let tanlanganId = null; // bosib tanlangan harf-qolip

function joyla(k, h) {
  if (holat.tugadi || holat.joylangan.includes(k)) return;
  const togri = katakHarfi(k) === h;
  holat.urinishlar.push(togri);
  if (togri) holat.joylangan.push(k);
  tanlanganId = null;
  if (holat.joylangan.length === BOLAKLAR_SONI) { holat.yutdi = true; holat.tugadi = true; }
  else if (xatolarSoni() >= MAX_XATO) { holat.tugadi = true; }
  saqlash();
  chiz();
  if (holat.tugadi) natijaniYoz();
  if (holat.tugadi && typeof kitobchaBelgisiniYangila === "function") kitobchaBelgisiniYangila();

  // Natijani katakning o'zida ko'rsatamiz
  const katak = $("ism").querySelector(`[data-k="${k}"]`);
  if (!katak) return;
  if (togri) katak.classList.add("pop");
  else if (!holat.tugadi) {
    katak.textContent = h;
    katak.classList.add("notogri", "silkin");
    setTimeout(() => {
      if (!katak.isConnected) return;
      katak.textContent = "";
      katak.classList.remove("notogri", "silkin");
    }, 900);
  }
}

// Harfni bosish: ismda (bo'sh katakda) bo'lsa — birinchi mos katakka o'zi tushadi;
// bo'lmasa — xato hisoblanadi (birinchi bo'sh katakda qizarib, qaytadi).
function harfniBos(id) {
  if (holat.tugadi) return;
  const h = HARFLAR[id];
  const boshlar = [...Array(BOLAKLAR_SONI).keys()].filter((k) => !holat.joylangan.includes(k));
  if (!boshlar.length) return;
  const mos = boshlar.find((k) => katakHarfi(k) === h);
  joyla(mos !== undefined ? mos : boshlar[0], h);
}

// Sudrash: barmoq yoki sichqoncha bilan harfni katakka olib borish (xohlagan katakka).
// Joyidan deyarli qimirlamasa — oddiy bosish: harf o'z joyiga o'zi tushadi.
function sudrashBoshla(e, id) {
  if (holat.tugadi) return;
  e.preventDefault();
  const tugma = e.currentTarget;
  const x0 = e.clientX, y0 = e.clientY;
  let soya = null, ustidagi = null;

  const katakTop = (x, y) => {
    const el = document.elementFromPoint(x, y);
    return el && el.closest ? el.closest(".harf-katak.bosh") : null;
  };
  const harakat = (ev) => {
    if (!soya && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 6) {
      soya = document.createElement("div");
      soya.className = "soya-harf";
      soya.textContent = HARFLAR[id];
      document.body.appendChild(soya);
      tugma.classList.add("sudralmoqda");
    }
    if (!soya) return;
    soya.style.left = ev.clientX + "px";
    soya.style.top = ev.clientY + "px";
    const yangi = katakTop(ev.clientX, ev.clientY);
    if (yangi !== ustidagi) {
      if (ustidagi) ustidagi.classList.remove("ustida");
      if (yangi) yangi.classList.add("ustida");
      ustidagi = yangi;
    }
  };
  const tugash = (ev) => {
    document.removeEventListener("pointermove", harakat);
    document.removeEventListener("pointerup", tugash);
    document.removeEventListener("pointercancel", tugash);
    if (soya) {
      soya.remove();
      tugma.classList.remove("sudralmoqda");
      if (ustidagi) { ustidagi.classList.remove("ustida"); joyla(Number(ustidagi.dataset.k), HARFLAR[id]); }
    } else if (ev.type === "pointerup") {
      tanlanganId = null;
      harfniBos(id);
    }
  };
  document.addEventListener("pointermove", harakat);
  document.addEventListener("pointerup", tugash);
  document.addEventListener("pointercancel", tugash);
}

// Kompyuterda: harf tugmasini yozsangiz — o'sha harf bosilgandek o'z joyiga tushadi
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || holat.tugadi) return;
  const el = document.activeElement;
  if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;   // qidiruv va boshqa maydonlarda yozilganda emas
  if (!$("oyin") || $("oyin").offsetParent === null) return;                                     // faqat o'yin ko'rinib turganda
  if (e.key === "Escape") { tanlanganId = null; chiz(); return; }
  const h = e.key.toUpperCase();
  const ishlatilgan = ishlatilganlar();
  const id = HARFLAR.findIndex((x, i) => x === h && !ishlatilgan[i]);
  if (id >= 0) harfniBos(id);
});

// ===== 8. NATIJANI ULASHISH =====
// Natija rasm sifatida chiziladi (iqtibos + portret + natija), Instagram, Telegram, Facebook uchun.
// O'lcham 1080×1350 (4:5) — Instagram lentasiga to'liq sig'adi, Telegram va Facebook'da ham chiroyli.
const SAYT_MANZILI = location.protocol.startsWith("http")
  ? location.origin + location.pathname.replace(/index\.html$/, "")
  : "https://sitata.uz/";
// Ulashiladigan havola: profil bo'lsa — profil sahifasi, bo'lmasa — sayt
const ulashHavolasi = () => (mening && mening.kod ? profilManzili(mening) : SAYT_MANZILI);

// O'yin raqami: 2026-yil 1-yanvardan boshlab (Wordle'dagi «#214» kabi)
const oyinRaqami = () => bugungiKun - 20454 + 1;
let oyinSeriyasi = null;   // kunlik seriya (profil bo'lsa, bazadan oldindan olinadi)
async function oyinSeriyasiniOl() {
  if (!BAZA_YOQIQ || !mening || oyinSeriyasi !== null) return;
  try {
    const m = await mijozOl();
    const { data } = await m.rpc("kunlik_seriya", { p: mening.id });
    oyinSeriyasi = data && data[0] ? data[0].joriy : 0;
  } catch (e) { /* jim */ }
}

// Wordle uslubidagi natija: javobni oshkor qilmaydi, lekin ko'rgan odamni o'ynashga undaydi
function ulashMatni() {
  const kv = holat.urinishlar.map((t) => (t ? "🟩" : "🟥"));
  const qatorlar = [];
  for (let i = 0; i < kv.length; i += 10) qatorlar.push(kv.slice(i, i + 10).join(""));
  const hisob = holat.yutdi
    ? (xatolarSoni() === 0 ? t("xatosiz topdim! 🎯") : t("topdim — {x} ta xato bilan", { x: xatolarSoni() }))
    : t("bugun topa olmadim 😔");
  const seriya = oyinSeriyasi > 1 ? "\n" + t("{n} kun ketma-ket", { n: oyinSeriyasi }) : "";
  return `${t("Kim aytgan?")} #${oyinRaqami()} 📚\n${qatorlar.join("\n")}\n${hisob}${seriya}\n\n${t("Siz topa olasizmi? 👉 sitata.uz")}`;
}

function rasmYukla(src) {
  return new Promise((ok) => {
    if (!src) return ok(null);
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => ok(null);
    img.src = src;
  });
}

// Matnni berilgan kenglikka sig'diradigan qatorlarga bo'lish
function qatorlargaBol(ctx, matn, kenglik) {
  const natija = [];
  matn.split("\n").forEach((paragraf) => {
    let qator = "";
    paragraf.split(" ").forEach((soz) => {
      const sinov = qator ? qator + " " + soz : soz;
      if (ctx.measureText(sinov).width > kenglik && qator) { natija.push(qator); qator = soz; }
      else qator = sinov;
    });
    natija.push(qator);
  });
  return natija;
}

let natijaFayli = null; // tayyor PNG (Blob)

async function natijaRasminiChiz() {
  try {
    await Promise.all([
      document.fonts.load('500 48px "Literata"'), document.fonts.load('600 40px "Inter"'), document.fonts.load('500 28px "Inter"'),
    ]);
  } catch (e) { /* shriftsiz ham chizamiz */ }

  const W = 1080, H = 1350, c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d");
  const serif = '"Literata", "Lora", Georgia, serif';
  const sans = '"Inter", -apple-system, "Segoe UI", Roboto, sans-serif';
  const QORA = "#0A0A0A", KULRANG = "#737373", CHEGARA = "#E5E5E5", QIZIL = "#E5484D";
  const tortburchak = (x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };

  // Fon: oq
  ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, W, H);
  const M = 88;                                                    // chetdan masofa

  // Yuqori qator: «Kim aytgan? #N» va sayt nomi
  ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
  let y = M + 30;
  ctx.fillStyle = QORA; ctx.font = `700 34px ${sans}`;
  ctx.fillText(t("Kim aytgan?"), M, y);
  const sarlavhaEni = ctx.measureText(t("Kim aytgan?")).width;
  ctx.fillStyle = KULRANG; ctx.font = `500 34px ${sans}`;
  ctx.fillText(`  #${oyinRaqami()}`, M + sarlavhaEni, y);
  ctx.textAlign = "right"; ctx.fillText("sitata.uz", W - M, y);
  ctx.textAlign = "left";

  // Iqtibos: sig'guncha shrift kichrayadi
  let olcham = 52, qatorlar;
  do {
    ctx.font = `500 ${olcham}px ${serif}`;
    qatorlar = qatorlargaBol(ctx, "“" + iqtibosMatni(bugungi) + "”", W - 2 * M);
    olcham -= 2;
  } while (qatorlar.length * olcham * 1.38 > 300 && olcham > 28);
  olcham += 2;
  const qatorBalandligi = olcham * 1.38;
  y += 64 + olcham;
  ctx.fillStyle = QORA;
  qatorlar.forEach((q) => { ctx.fillText(q, M, y); y += qatorBalandligi; });

  // Portret: yumaloq burchakli, ramkasiz
  const pastkiQism = 300;                                   // ism, ma'lumot, natija, havola
  const ph = Math.max(300, Math.min(540, H - M - pastkiQism - (y + 10)));
  const pw = Math.round(ph * 0.8), px = M, py = y + 10;
  ctx.save(); tortburchak(px, py, pw, ph, 28); ctx.clip();
  const img = await rasmYukla(muallif.rasm);
  if (img) {
    const k = Math.max(pw / img.width, ph / img.height);             // "cover", yuqori qismi
    const sw = pw / k, sh = ph / k;
    ctx.drawImage(img, (img.width - sw) / 2, 0, sw, sh, px, py, pw, ph);
  } else {
    ctx.fillStyle = "#F2F2F2"; ctx.fillRect(px, py, pw, ph);
    ctx.fillStyle = KULRANG; ctx.font = `600 150px ${sans}`; ctx.textAlign = "center";
    ctx.fillText(MUALLIF_ISMI.split(/[\s-]+/).filter((s) => /^\p{Lu}/u.test(s)).map((s) => s[0]).join("").slice(0, 3), px + pw / 2, py + ph / 2 + 55);
    ctx.textAlign = "left";
  }
  ctx.restore();
  ctx.strokeStyle = CHEGARA; ctx.lineWidth = 2; tortburchak(px, py, pw, ph, 28); ctx.stroke();

  // Portret yonida: natija kvadratlari
  const n = holat.urinishlar.length, kv = 34, oraliq = 10;
  const ox = px + pw + 48, kenglik = W - M - ox;
  const qatordaSoni = Math.max(1, Math.floor((kenglik + oraliq) / (kv + oraliq)));
  let ky = py + ph - kv - Math.floor((n - 1) / qatordaSoni) * (kv + oraliq);
  holat.urinishlar.forEach((to, i) => {
    const qx = ox + (i % qatordaSoni) * (kv + oraliq), qy = ky + Math.floor(i / qatordaSoni) * (kv + oraliq);
    ctx.fillStyle = to ? QORA : QIZIL; tortburchak(qx, qy, kv, kv, 8); ctx.fill();
  });
  y = py + ph + 88;

  // Muallif va ma'lumot
  ctx.fillStyle = QORA; ctx.font = `700 56px ${sans}`;
  ctx.fillText(MUALLIF_ISMI, M, y);
  y += 50;
  ctx.fillStyle = KULRANG; ctx.font = `500 30px ${sans}`;
  ctx.fillText(`${t(muallif.kasb)} · ${davrMatni(muallif.davr)} · ${t(muallif.yurt)}`, M, y);

  // Natija matni
  y += 66;
  ctx.fillStyle = holat.yutdi ? QORA : QIZIL; ctx.font = `600 36px ${sans}`;
  ctx.fillText(holat.yutdi ? t("Topdim — {x} ta xato bilan", { x: xatolarSoni() }) : t("Bu safar topa olmadim"), M, y);

  // Pastki chiziq va havola
  ctx.fillStyle = CHEGARA; ctx.fillRect(M, H - M - 52, W - 2 * M, 2);
  ctx.fillStyle = KULRANG; ctx.font = `500 26px ${sans}`;
  ctx.fillText((mening ? t("Profilim: ") : "") + ulashHavolasi().replace(/^https?:\/\//, "").replace(/\/$/, ""), M, H - M);

  return new Promise((ok) => c.toBlob(ok, "image/png"));
}

let natijaFaylObj = null; // ulashish uchun tayyor File (bosilganda kutmasdan darhol ulashamiz)

async function natijaRasminiTayyorla() {
  if (natijaFayli) return natijaFayli;
  try {
    natijaFayli = await natijaRasminiChiz();
    if (natijaFayli) {
      natijaFaylObj = new File([natijaFayli], "kim-aytgan.png", { type: "image/png" });
      // data: manzil — ilova ichidagi brauzerlarda ham rasmni bosib turib saqlash mumkin bo'lsin
      $("natijaRasm").src = await new Promise((ok) => {
        const o = new FileReader(); o.onload = () => ok(o.result); o.readAsDataURL(natijaFayli);
      });
      $("natijaRasm").classList.remove("yashirin");
    }
  } catch (e) { natijaFayli = null; }   // masalan, fayl kompyuterdan ochilganda brauzer rasmga ruxsat bermaydi
  return natijaFayli;
}

async function nusxaOl(matn) {
  try {
    if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(matn); return true; }
  } catch (e) { /* pastdagi usulni sinaymiz */ }
  try {
    const t = document.createElement("textarea");
    t.value = matn; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select();
    const ok = document.execCommand("copy");
    t.remove();
    return ok;
  } catch (e) { return false; }
}

function rasmniYuklabOl(blob, nom = "kim-aytgan.png") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = nom;
  document.body.appendChild(a); a.click(); a.remove();
}

function matnniKorsat(matn) {
  const quti = $("ulashMatn");
  quti.value = matn;
  quti.classList.remove("yashirin");
  quti.focus(); quti.select();
  $("ulashXabar").textContent = t("Matnni belgilab, o'zingiz nusxa oling:");
}

// Telegram, Instagram, Facebook ichidagi brauzerlar ulashish va yuklab olishga ko'pincha ruxsat bermaydi
const ILOVA_ICHIDA = /Telegram|Instagram|FBAN|FBAV|FB_IAB|Line\/|WhatsApp/i.test(navigator.userAgent);
const TELEFON = window.matchMedia("(pointer: coarse)").matches;

// Hech narsa ishlamasa: rasmni bosib turib saqlash yo'lini ko'rsatamiz (har qanday telefonda ishlaydi)
function qolbolaYol(sabab) {
  const xabar = $("ulashXabar");
  const rasm = $("natijaRasm");
  if (natijaFayli && !rasm.classList.contains("yashirin")) {
    xabar.textContent = (sabab ? sabab + " " : "") +
      (TELEFON ? t("Rasmni barmoq bilan bosib turing va «Rasmni saqlash»ni tanlang, keyin Instagram, Telegram yoki Facebook'ga joylang.")
               : t("Rasm ustida sichqonchaning o'ng tugmasini bosib, «Rasmni saqlash» yoki «Rasmdan nusxa olish»ni tanlang."));
    rasm.scrollIntoView({ behavior: "smooth", block: "center" });
  } else {
    const matn = ulashMatni();
    nusxaOl(matn).then((ok) => { if (ok) xabar.textContent = t("Natija matni nusxalandi."); else matnniKorsat(matn); });
  }
}

// Matn bilan ulashish (Telegram guruhlari uchun eng qulay): telefonda ulashish oynasi, kompyuterda nusxa
$("ulashMatnTugma").addEventListener("click", () => {
  const matn = ulashMatni(), xabar = $("ulashXabar");
  xabar.textContent = "";
  if (TELEFON && navigator.share && !ILOVA_ICHIDA) {
    navigator.share({ text: matn }).catch((e) => { if (e.name !== "AbortError") nusxaOl(matn).then((ok) => { xabar.textContent = ok ? t("Natija nusxalandi — Telegram'ga joylang.") : ""; if (!ok) matnniKorsat(matn); }); });
    return;
  }
  nusxaOl(matn).then((ok) => { if (ok) xabar.textContent = t("Natija nusxalandi — Telegram yoki istalgan chatga joylang (Ctrl+V)."); else matnniKorsat(matn); });
});

// Asosiy tugma: telefonda rasm bilan ulashish oynasi (Instagram, Telegram, Facebook...),
// kompyuterda rasm nusxalanadi — Telegram yoki Facebook'ga Ctrl+V bilan joylashtirasiz.
// Muhim: ulashish oynasi faqat bosishning o'zida ochiladi, shuning uchun bu yerda oldin hech narsani kutmaymiz.
$("ulashish").addEventListener("click", () => {
  const xabar = $("ulashXabar");
  xabar.textContent = "";

  if (!natijaFayli) {                       // rasm hali tayyor emas
    xabar.textContent = t("Rasm tayyorlanmoqda…");
    natijaRasminiTayyorla().then((b) => {
      xabar.textContent = b ? t("Rasm tayyor — «Natijani ulashish»ni yana bir bor bosing.") : "";
      if (!b) qolbolaYol();
    });
    return;
  }

  if (ILOVA_ICHIDA) {
    qolbolaYol(t("Ilova ichidagi brauzer ulashishga ruxsat bermaydi — saytni Chrome yoki Safari'da oching, yoki:"));
    return;
  }

  const fayl = natijaFaylObj;
  if (TELEFON && navigator.share && navigator.canShare && navigator.canShare({ files: [fayl] })) {
    // Profil havolasini ham nusxalab qo'yamiz — postga yoki izohga joylash uchun
    if (mening && navigator.clipboard) {
      navigator.clipboard.writeText(ulashMatni())
        .then(() => { xabar.textContent = t("Profil havolasi ham nusxalandi — postga yoki izohga joylang."); })
        .catch(() => {});
    }
    navigator.share({ files: [fayl] })     // faqat rasm: matn qo'shilsa, Instagram ba'zan ulashmaydi
      .catch((e) => { if (e.name !== "AbortError") qolbolaYol(t("Ulashish oynasi ochilmadi.")); });
    return;
  }

  if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
    navigator.clipboard.write([new ClipboardItem({ "image/png": natijaFayli })])
      .then(() => { xabar.textContent = t("Rasm nusxalandi — Telegram yoki Facebook'ga Ctrl+V bilan joylashtiring."); })
      .catch(() => {
        try { rasmniYuklabOl(natijaFayli); xabar.textContent = t("Rasm yuklab olindi — uni Instagram, Telegram yoki Facebook'ga joylang."); }
        catch (e) { qolbolaYol(); }
      });
    return;
  }
  try { rasmniYuklabOl(natijaFayli); xabar.textContent = t("Rasm yuklab olindi — uni Instagram, Telegram yoki Facebook'ga joylang."); }
  catch (e) { qolbolaYol(); }
});

