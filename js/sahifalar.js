// ===== SAHIFALAR: menyu, bosh sahifa, lenta, mualliflar, viktorina, karta yaratish, reyting, profilim =====
// Manzillar (#...): manzilsiz → #lenta (asosiy sahifa), #bosh (barcha bo'limlar), #kim-aytgan, #viktorina, #lenta, #mualliflar, #muallif/<nom>, #karta, #karta/<raqam>,
// #reyting, #profilim, #qoidalar, #haqida. Ulashilgan profil havolasi: ?p=KOD.

// ---------- Umumiy yordamchilar ----------
function yarat(teg, sinf, matn) {
  const e = document.createElement(teg);
  if (sinf) e.className = sinf;
  if (matn != null) e.textContent = matn;
  return e;
}
function havola(href, sinf, matn) { const a = yarat("a", sinf, matn); a.href = href; return a; }

// Bugungi o'yin iqtibosi o'yin tugaguncha boshqa bo'limlarda muallifi bilan ko'rinmasin (javobni oshkor qilmaslik uchun)
const yashirinmi = (iq) => iq === bugungi && !holat.tugadi;
// Boshqa tillarda — faqat tarjimasi bor iqtiboslar (o'quvchilar takliflari o'zbekcha)
const tildagiIqtiboslar = () => (TIL === "uz" ? IQTIBOSLAR : IQTIBOSLAR.filter((iq) => iq[TIL]));
const ochiqIqtiboslar = () => tildagiIqtiboslar().filter((iq) => !yashirinmi(iq));
// Foydalanuvchilar taklif qilib, admin tasdiqlagan iqtiboslar (bazadan yuklanadi, kunlik o'yinga kirmaydi)
let jamoaIqtiboslari = [];
let jamoaYuklanishi = null;
function jamoaniYukla() {
  if (!BAZA_YOQIQ) return Promise.resolve(false);
  if (!jamoaYuklanishi) jamoaYuklanishi = (async () => {
    try {
      const m = await mijozOl();
      const { data, error } = await m.from("takliflar").select("id,matn,muallif,asar,yuboruvchi_ism")
        .eq("holat", "tasdiqlandi").order("yaratilgan", { ascending: false }).limit(300);
      if (error) return false;
      jamoaIqtiboslari = (data || []).map((t) => ({ id: t.id, matn: t.matn, muallif: t.muallif, asar: t.asar || undefined, yuboruvchi: t.yuboruvchi_ism }));
      return jamoaIqtiboslari.length > 0;
    } catch (e) { return false; }
  })();
  return jamoaYuklanishi;
}
const barchaIqtiboslar = () => (TIL === "uz" ? [...IQTIBOSLAR, ...jamoaIqtiboslari] : tildagiIqtiboslar());
const ochiqHammasi = () => barchaIqtiboslar().filter((iq) => !yashirinmi(iq));
const iqKalit = (iq) => (iq.id ? "t" + iq.id : String(IQTIBOSLAR.indexOf(iq)));
const iqKalitdan = (k) => barchaIqtiboslar().find((iq) => iqKalit(iq) === String(k));
const sevimlilarOl = () => xotiradanOl("sitataSevimli", []).map(String);
const muallifIqtiboslari = (ism) => barchaIqtiboslar().filter((iq) => iq.muallif === ism);
const boshHarflar = (ism) => ism.split(" ").map((s) => s[0]).join("");
const ismniSlugdan = (slug) => Object.keys(MUALLIFLAR).find((ism) => muallifSlug(ism) === slug);

function portretEl(ism, sinf) {
  const m = MUALLIFLAR[ism];
  const quti = yarat("span", "mini-portret " + (sinf || ""));
  if (m && m.rasm) {
    const img = yarat("img"); img.src = m.rasm; img.alt = ism; img.loading = "lazy";
    quti.appendChild(img);
  } else {
    quti.classList.add("harfli"); quti.textContent = boshHarflar(ism);
  }
  return quti;
}

function xotiradanOl(kalit, standart) {
  try { const v = JSON.parse(localStorage.getItem(kalit)); return v == null ? standart : v; } catch (e) { return standart; }
}
function xotiragaYoz(kalit, qiymat) { try { localStorage.setItem(kalit, JSON.stringify(qiymat)); } catch (e) {} }

// Rasmni ulashish: telefonda ulashish oynasi, kompyuterda nusxa yoki yuklab olish
function faylniUlash(blob, nom, xabar) {
  const fayl = new File([blob], nom, { type: "image/png" });
  if (TELEFON && !ILOVA_ICHIDA && navigator.share && navigator.canShare && navigator.canShare({ files: [fayl] })) {
    navigator.share({ files: [fayl] }).catch((e) => {
      if (e.name !== "AbortError") xabar.textContent = "Ulashish oynasi ochilmadi — rasmni bosib turib saqlang.";
    });
    return;
  }
  if (ILOVA_ICHIDA) {
    xabar.textContent = "Ilova ichidagi brauzer ulashishga ruxsat bermaydi — rasmni bosib turib saqlang yoki saytni Chrome/Safari'da oching.";
    return;
  }
  if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
    navigator.clipboard.write([new ClipboardItem({ "image/png": blob })])
      .then(() => { xabar.textContent = "Rasm nusxalandi — Telegram yoki Facebook'ga Ctrl+V bilan joylashtiring."; })
      .catch(() => { rasmniYuklabOl(blob, nom); xabar.textContent = "Rasm yuklab olindi."; });
    return;
  }
  rasmniYuklabOl(blob, nom);
  xabar.textContent = "Rasm yuklab olindi.";
}

// ---------- Menyu ----------
const menyu = $("menyu"), menyuTugma = $("menyuTugma");
function menyuniYop() { menyu.classList.add("yashirin"); menyuTugma.setAttribute("aria-expanded", "false"); }
menyuTugma.addEventListener("click", (e) => {
  e.stopPropagation();
  const ochiq = menyu.classList.toggle("yashirin") === false;
  menyuTugma.setAttribute("aria-expanded", String(ochiq));
});
document.addEventListener("click", (e) => { if (!menyu.contains(e.target)) menyuniYop(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") menyuniYop(); });

// ---------- Yo'naltiruvchi (router) ----------
const SARLAVHALAR = {
  bosh: "sitata.uz — iqtiboslar, mualliflar va o'yinlar", "kim-aytgan": "Kim aytgan? — sitata.uz",
  viktorina: "Viktorina — sitata.uz", lenta: "Iqtiboslar lentasi — sitata.uz", mualliflar: "Mualliflar — sitata.uz",
  muallif: "Muallif — sitata.uz", karta: "Karta yaratish — sitata.uz", reyting: "Reyting — sitata.uz",
  kitobdoshlar: "Kitobdoshlar — sitata.uz", javon: "Kitob javonim — sitata.uz", liga: "Haftalik liga — sitata.uz", daraja: "Darajam — sitata.uz", birga: "Birga o'qiymiz — sitata.uz",
  xulosa: "Yillik xulosa — sitata.uz", duellar: "Duellar — sitata.uz", duel: "Duel — sitata.uz", jang: "Onlayn duel — sitata.uz",
  guruhlar: "Sinf va guruhlar — sitata.uz", guruh: "Guruh — sitata.uz", qoshil: "Guruhga qo'shilish — sitata.uz",
  profil: "Profil — sitata.uz", admin: "Admin — sitata.uz", qoidalar: "Qanday o'ynash — sitata.uz", haqida: "Loyiha haqida — sitata.uz",
};

// Chiroyli profil manzili: sitata.uz/mirzo (yo'l qismida) — sayt ichida #@mirzo bilan teng
const yoldagiTaxallus = () => (location.pathname.match(/^\/@?([A-Za-z0-9_]{3,20})\/?$/) || [])[1];

function joriyYol() {
  const hash = decodeURIComponent(location.hash.slice(1));
  if (hash.startsWith("@")) return { nom: "profil", param: hash };
  if (hash) { const [nom, ...qolgan] = hash.split("/"); return { nom, param: qolgan.join("/") }; }
  const tx = yoldagiTaxallus();
  if (tx && tx.toLowerCase() !== "index") return { nom: "profil", param: "@" + tx.toLowerCase() };
  if (parametrlar.has("p")) return { nom: "profil", param: parametrlar.get("p") };
  if (SINOV) return { nom: "kim-aytgan" };
  // Profili yo'q mehmon birinchi bo'lib bugungi o'yinni ko'radi (30 soniyada qiziqtiradi); o'ynab bo'lgach — lenta
  if (!mening && !holat.tugadi) return { nom: "kim-aytgan", param: "" };
  // Asosiy sahifa — lenta
  return { nom: "lenta", param: "" };
}

let viktorinaTaymeri = null;

// Bo'lim tablari: bir-biriga yaqin sahifalar bitta bo'lim ostida, tepasida tablar bilan.
// [menyudagi band, [[manzil, nom], ...]] — manzil joriy yo'lga mos kelsa, shu tablar chiqadi va menyuda shu band belgilanadi.
const BOLIM_TABLARI = [
  ["kitobdoshlar", [["kitobdoshlar", "Kitobdoshlar"], ["birga", "Birga o'qish"]]],   // ularning iqtiboslari — Lenta → «Kitobdoshlar» tabi
  // Reyting profil ichida: alohida menyu bandi yo'q
  ["profilim", [["profilim", "Profil"], ["liga", "Liga"], ["reyting", "Reyting"], ["profilim/daraja", "Daraja"]]],
];
// Joriy yo'l qaysi bo'lim tablariga tegishli: { band, tablar, faol } yoki null
function bolimTablari(nom, param) {
  const yol = nom + (param ? "/" + param : "");
  for (const [band, tablar] of BOLIM_TABLARI) {
    // Eng uzun mos keladigan tab (profilim/daraja > profilim); profilim ichidagi sozlamalar — Profil tabi
    const mos = tablar.filter(([k]) => yol === k || (yol.startsWith(k + "/") && !tablar.some(([x]) => x !== k && yol.startsWith(x))));
    if (mos.length) return { band, tablar, faol: mos[0][0] };
  }
  return null;
}
function bolimTablariniChiz(bt) {
  const el = $("profilTablar");
  el.innerHTML = "";
  bt.tablar.forEach(([k, nom]) => {
    const a = havola("#" + k, "manba-tab" + (k === bt.faol ? " faol" : ""), t(nom));
    if (k === bt.faol) a.setAttribute("aria-current", "page");
    el.appendChild(a);
  });
}

// Yuqori chapdagi profil rasmi — bosilsa profilga o'tadi
function yuqoriAvatarniYangila() {
  const a = $("yuqoriAvatar");
  if (!a) return;
  const kalit = mening ? (mening.rasm || "") + "|" + mening.ism : "-";
  if (a.dataset.kalit === kalit) return;
  a.dataset.kalit = kalit; a.innerHTML = "";
  if (mening && typeof avatarEl === "function") a.appendChild(avatarEl(mening, 36, "kichik"));
  else { const s = yarat("span", "avatar bosh-avatar"); s.innerHTML = ikonka("odam", 20, 1.9); a.appendChild(s); }
  a.title = mening ? mening.ism + " — profilim" : "Profil ochish";
}

// Manzil qatorini to'g'rilash: profil — sitata.uz/mirzo, qolgan bo'limlar — sitata.uz/#bo'lim
function manzilniTogrila(nom, param) {
  const profilYoli = nom === "profil" && /^@[a-z0-9_]{3,20}$/.test(param) ? "/" + param.slice(1) : null;
  const kerak = profilYoli ? profilYoli + location.search : "/" + location.search + location.hash;
  if (location.pathname + location.search + location.hash !== kerak) history.replaceState(history.state, "", kerak);
}
let oxirgiManzil = "";
function yolOzgardi() { if (location.href === oxirgiManzil) return; sahifaniKor(); }

function sahifaniKor() {
  yuqoriAvatarniYangila();
  let { nom, param } = joriyYol();
  manzilniTogrila(nom, param);
  oxirgiManzil = location.href;
  if (nom === "telegram" || nom === "sozlamalar") {   // qisqa manzillar → profil sozlamalari (#kirish — js/tgkirish.js)
    param = "sozlamalar"; nom = "profilim";
    history.replaceState(null, "", location.pathname + location.search + "#profilim/" + param);
  }
  if (nom === "daraja") {                               // eski manzil → profil tabi
    param = nom; nom = "profilim";
    history.replaceState(null, "", location.pathname + location.search + "#profilim/" + param);
  }
  if (nom === "profilim" && param === "reyting") {      // reyting endi alohida bo'lim
    nom = "reyting"; param = "";
    history.replaceState(null, "", location.pathname + location.search + "#reyting");
  }
  if (nom !== "profilim" && !SARLAVHALAR[nom]) nom = "lenta";
  const profilTab = nom === "profilim" ? (param === "daraja" ? param : "") : null;
  const bolim = nom === "profilim" ? (profilTab || "profil") : (nom === "guruh" || nom === "qoshil") ? "guruhlar" : (nom === "duel" || nom === "jang") ? "duellar" : nom;
  const bt = bolimTablari(nom, param);
  const korinadigan = bt ? ["profiltab", bolim] : [bolim];

  clearInterval(viktorinaTaymeri);
  if (typeof tashrifYoz === "function") tashrifYoz(bolim);   // statistika (js/statistika.js)
  document.querySelectorAll(".sahifa").forEach((s) => s.classList.toggle("yashirin", !korinadigan.includes(s.dataset.sahifa)));
  document.querySelectorAll("#menyu a, .yon-menyu a[data-yol], .pastki-tab a[data-yol]").forEach((a) => a.classList.toggle("faol", (bt ? a.dataset.yol === bt.band : a.dataset.yol === nom || a.dataset.yol === bolim)));
  menyuniYop();
  document.title = t(SARLAVHALAR[bolim]);
  if (bt) bolimTablariniChiz(bt);

  const chizuvchilar = {
    bosh: boshniChiz, viktorina: viktorinaBoshi, lenta: () => lentaniChiz(param), mualliflar: mualliflarniChiz,
    muallif: () => muallifniChiz(param), karta: () => kartaniChiz(param), reyting: reytingniChiz,
    profilim: () => (profilTab === "daraja" ? darajaChiz() : profilimniChiz()), profil: () => profilSahifasiniKor(param), admin: adminniChiz,
    kitobdoshlar: kitobdoshlarniChiz, birga: () => birgaChiz(param),
    xulosa: () => xulosaniChiz(param), duellar: () => duellarYoli(param), duel: () => duelniChiz(param), jang: () => jangniChiz(param),
    guruhlar: guruhlarniChiz, guruh: () => guruhniChiz(param), qoshil: () => qoshilishniChiz(param), daraja: darajaChiz, liga: ligaChiz, javon: javonChiz,
  };
  if (chizuvchilar[nom]) chizuvchilar[nom]();
  if (nom === "kim-aytgan" && typeof oyinJonliQatori === "function") oyinJonliQatori();
  window.scrollTo(0, 0);
  // O'quvchilar iqtiboslari birinchi marta yuklanganda sahifani yangilaymiz
  if (["bosh", "lenta", "muallif", "karta"].includes(nom) && !jamoaYuklanishi) {
    jamoaniYukla().then((bor) => {
      if (!bor || joriyYol().nom !== nom) return;
      if (nom === "lenta" && lentaKitobdoshlarmi(joriyYol().param)) return;   // kitobdoshlar bo'limi bazadan o'zi yuklanadi
      if (nom === "karta" && karta.manba === "ozim") return;   // yozilayotgan matnni buzmaymiz
      const y = window.scrollY; chizuvchilar[nom](); window.scrollTo(0, y);
    });
  }
}
window.addEventListener("hashchange", yolOzgardi);
window.addEventListener("popstate", yolOzgardi);   // sitata.uz/mirzo ↔ sitata.uz/dilnoza (hash o'zgarmaydi)

// ---------- Bosh sahifa ----------
function boshniChiz() {
  const s = $("boshSahifa");
  s.innerHTML = "";

  const qahramon = yarat("div", "qahramon");
  qahramon.append(yarat("h1", "", "Hikmatli so'zlar maskani"),
    yarat("p", "", "Buyuk mutafakkirlarning iqtiboslarini o'qing, mualliflarini kashf eting va o'yinda bilimingizni sinang."));
  s.appendChild(qahramon);
  s.appendChild(kitobchaKartasi());
  s.appendChild(ilovaBanneri());

  // Kunlik o'yin kartasi
  const oyin = havola("#kim-aytgan", "oyin-karta");
  const holatMatni = holat.tugadi
    ? (holat.yutdi ? `Bugun topdingiz ✓ — ${xatolarSoni()} ta xato bilan` : "Bugun topilmadi — ertaga yangi iqtibos")
    : (holat.urinishlar.length ? "Davom ettiring — o'yin tugamagan" : "Bugungi iqtibos sizni kutmoqda");
  const oyinMatn = yarat("div", "oyin-karta-matn");
  oyinMatn.append(yarat("small", "", "Kunlik o'yin"), yarat("h2", "", "Kim aytgan?"),
    yarat("blockquote", "", "“" + iqtibosMatni(bugungi).split("\n")[0] + (iqtibosMatni(bugungi).includes("\n") ? "…" : "") + "”"),
    yarat("p", "holat", holatMatni), yarat("span", "tugmacha", holat.tugadi ? "Natijani ko'rish" : "O'ynash →"));
  oyin.appendChild(oyinMatn);
  s.appendChild(oyin);

  // Bo'limlar
  const enYaxshi = xotiradanOl("sitataViktorina", 0);
  const bolimlar = [
    ["#viktorina", "Viktorina", enYaxshi ? `Eng yaxshi natijangiz: ${enYaxshi} ball` : "10 savol, vaqtga qarshi", ["chiroq", "sariq"]],
    ["#lenta/hammasi", "Iqtiboslar lentasi", `${barchaIqtiboslar().length} ta iqtibos`, ["tirnoq", "terrakota"]],
    ["#mualliflar", "Mualliflar", `${Object.keys(MUALLIFLAR).length} ta muallif`, ["pero", "jigar"]],
    ["#javon", "Kitob javonim", "O'qiyapman, o'qidim, yillik maqsad", ["kitob", "yashil"]],
    ["#karta", "Karta yaratish", "Story, post yoki kvadrat", ["rasm", "pushti"]],
    ["#birga", "Birga o'qiymiz", "Kitobdoshlar bilan bir kitob", ["odamlar", "zumrad"]],
    ["#liga", "Haftalik liga", "Varaqdan Xazinagacha", ["kubok", "olovrang"]],
    ["#profilim", "Profilim", mening ? "Daraja, reyting, javon" : "Profil oching", ["odam", "kok"]],
  ];
  const panjara = yarat("div", "bolimlar");
  bolimlar.forEach(([href, nom, izoh, belgi]) => {
    const a = havola(href, "bolim-karta");
    a.append(yarat("b", "", nom), yarat("span", "", izoh));
    panjara.appendChild(a);
  });
  s.appendChild(panjara);

  // Lentadan bir nechta iqtibos
  const tanlov = aralashtir(ochiqIqtiboslar(), urugliTasodif(bugungiKun + 7)).slice(0, 2);
  if (tanlov.length) {
    s.appendChild(yarat("h3", "bolim-sarlavha", "Lentadan"));
    tanlov.forEach((iq) => s.appendChild(iqtibosKartasi(iq)));
    s.appendChild(havola("#lenta/hammasi", "barchasi", "Barcha iqtiboslar →"));
  }
}

// ---------- Iqtibos kartasi (lenta, muallif sahifasi, bosh sahifa) ----------
// Lenta postlari uchun belgilar (X uslubidagi amallar qatori)
const IKON = {
  yurak: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>',
  yurakTola: '<svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>',
  nusxa: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
  karta: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/></svg>',
  ulash: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/></svg>',
  ochir: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  ulashQayta: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m17 2 3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12"/><path d="m7 22-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/></svg>',
  tasdiq: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
};
// Post amali: belgi + (ixtiyoriy) son yoki matn
function postAmal(ikon, yozuv, nom, sinf) {
  const b = yarat("button", "post-amal" + (sinf ? " " + sinf : "")); b.type = "button";
  b.innerHTML = ikon; if (yozuv != null && yozuv !== "") b.appendChild(yarat("span", "", String(yozuv)));
  b.setAttribute("aria-label", nom); b.title = nom; return b;
}
// Nusxa olingach belgini bir lahza ✓ ga almashtiradi
function nusxaAmali(matnOl) {
  const b = postAmal(IKON.nusxa, "", "Nusxa olish");
  b.addEventListener("click", async () => {
    const ok = await nusxaOl(matnOl());
    b.innerHTML = ok ? IKON.tasdiq : IKON.nusxa; b.classList.toggle("tanlangan", ok);
    setTimeout(() => { b.innerHTML = IKON.nusxa; b.classList.remove("tanlangan"); }, 1500);
  });
  return b;
}
// X uslubidagi post: chapda rasm, o'ngda — sarlavha, matn, amallar
function postQobigi(avatar, bosh) {
  const k = yarat("article", "post");
  const chap = yarat("div", "post-chap"); chap.appendChild(avatar);
  const tana = yarat("div", "post-tana"); tana.appendChild(bosh);
  k.append(chap, tana);
  return { k, tana };
}

function iqtibosKartasi(iq, post) {
  if (post) return iqtibosPosti(iq);
  const raqam = iqKalit(iq);
  const k = yarat("article", "iqtibos-karta");
  k.appendChild(yarat("blockquote", "", iqtibosMatni(iq)));
  const meta = yarat("div", "iqtibos-meta");
  if (yashirinmi(iq)) {
    meta.append(yarat("span", "mini-portret harfli", "?"));
    const m = yarat("div");
    m.append(yarat("b", "", t("Muallifi — bugungi o'yin siri")), havola("#kim-aytgan", "", t("Avval o'ynab ko'ring →")));
    meta.appendChild(m);
    k.appendChild(meta);
    return k;
  }
  meta.appendChild(portretEl(iq.muallif));
  const m = yarat("div");
  m.appendChild(MUALLIFLAR[iq.muallif]
    ? havola("#muallif/" + muallifSlug(iq.muallif), "muallif-havola", muallifNomi(iq.muallif))
    : yarat("b", "muallif-havola", iq.muallif));
  if (iq.asar) m.appendChild(yarat("span", "asar", asarNomi(iq)));
  if (iq.id) m.appendChild(yarat("span", "asar", "Taklif qildi: " + (iq.yuboruvchi || "o'quvchi")));
  meta.appendChild(m);
  k.appendChild(meta);

  const amallar = yarat("div", "amallar");
  const sevimlilar = sevimlilarOl();
  const yurak = yarat("button", "amal" + (sevimlilar.includes(raqam) ? " tanlangan" : ""), (sevimlilar.includes(raqam) ? "♥ " : "♡ ") + t("Sevimli"));
  yurak.type = "button";
  yurak.addEventListener("click", () => {
    const r = sevimlilarOl();
    const bor = r.includes(raqam);
    xotiragaYoz("sitataSevimli", bor ? r.filter((x) => x !== raqam) : [...r, raqam]);
    yurak.classList.toggle("tanlangan", !bor);
    yurak.textContent = (bor ? "♡ " : "♥ ") + t("Sevimli");
  });
  const nusxa = yarat("button", "amal", t("Nusxa"));
  nusxa.type = "button";
  nusxa.addEventListener("click", async () => {
    const ok = await nusxaOl(`“${iqtibosMatni(iq)}”\n— ${muallifNomi(iq.muallif)}${iq.asar ? ", " + asarNomi(iq) : ""}\n\n${SAYT_MANZILI}`);
    nusxa.textContent = ok ? t("Nusxalandi ✓") : t("Nusxa olinmadi");
    setTimeout(() => { nusxa.textContent = t("Nusxa"); }, 1500);
  });
  amallar.append(yurak, nusxa, havola("#karta/" + raqam, "amal", t("Karta yasash")));
  k.appendChild(amallar);
  return k;
}

// Lentadagi umumiy to'plam iqtibosi — post ko'rinishida
function iqtibosPosti(iq) {
  const raqam = iqKalit(iq);
  if (yashirinmi(iq)) {
    const bosh = yarat("div", "post-bosh"); bosh.append(yarat("b", "post-ism", t("Muallifi — bugungi o'yin siri")));
    const { k, tana } = postQobigi(yarat("span", "mini-portret harfli post-rasm", "?"), bosh);
    tana.append(yarat("blockquote", "post-matn", iqtibosMatni(iq)), havola("#kim-aytgan", "post-havola", t("Avval o'ynab ko'ring →")));
    return k;
  }
  const bor = MUALLIFLAR[iq.muallif];
  const portret = portretEl(iq.muallif, "post-rasm");
  const avatar = bor ? havola("#muallif/" + muallifSlug(iq.muallif), "", "") : yarat("span", "");
  avatar.appendChild(portret);
  const bosh = yarat("div", "post-bosh");
  bosh.appendChild(bor ? havola("#muallif/" + muallifSlug(iq.muallif), "post-ism", muallifNomi(iq.muallif)) : yarat("b", "post-ism", iq.muallif));
  const qosh = [bor && t(bor.kasb), asarNomi(iq)].filter(Boolean).join(" · ");
  if (qosh) bosh.appendChild(yarat("span", "post-meta", qosh));
  const { k, tana } = postQobigi(avatar, bosh);
  if (iq === bugungi) k.classList.add("bugungi");
  tana.appendChild(yarat("blockquote", "post-matn", iqtibosMatni(iq)));
  if (iq.id) tana.appendChild(yarat("p", "post-izoh", "Taklif qildi: " + (iq.yuboruvchi || "o'quvchi")));

  const amallar = yarat("div", "post-amallar");
  const sevimlimi = () => sevimlilarOl().includes(raqam);
  const yurak = postAmal(sevimlimi() ? IKON.yurakTola : IKON.yurak, "", t("Sevimlilarga qo'shish"), "yurak" + (sevimlimi() ? " tanlangan" : ""));
  yurak.addEventListener("click", () => {
    const r = sevimlilarOl(), bor2 = r.includes(raqam);
    xotiragaYoz("sitataSevimli", bor2 ? r.filter((x) => x !== raqam) : [...r, raqam]);
    yurak.classList.toggle("tanlangan", !bor2); yurak.innerHTML = bor2 ? IKON.yurak : IKON.yurakTola;
  });
  const karta = havola("#karta/" + raqam, "post-amal", ""); karta.innerHTML = IKON.karta; karta.title = t("Karta yasash"); karta.setAttribute("aria-label", t("Karta yasash"));
  amallar.append(yurak, nusxaAmali(() => `“${iqtibosMatni(iq)}”\n— ${muallifNomi(iq.muallif)}${iq.asar ? ", " + asarNomi(iq) : ""}\n\n${SAYT_MANZILI}`), karta);
  tana.appendChild(amallar);
  return k;
}

// Pastki o'ngdagi «+» tugmasi: iqtibos joylash formasini ochadi
let lentaFormaniOch = false;
function lentaPlyus() {
  const b = yarat("button", "lenta-plyus", "+"); b.type = "button";
  b.setAttribute("aria-label", "Iqtibos joylash"); b.title = "Iqtibos joylash";
  b.addEventListener("click", () => {
    const forma = document.querySelector("#lentaSahifa .iqtibos-joylash");
    if (forma) { forma.open = true; forma.scrollIntoView({ behavior: "smooth", block: "start" }); const t = forma.querySelector("textarea"); if (t) setTimeout(() => t.focus({ preventScroll: true }), 300); return; }
    lentaFormaniOch = true; location.hash = "#lenta/kitobdoshlar";
  });
  return b;
}

// Threads'dagi «Nima yangilik?» qatori: bosilsa — kitobdoshlar bo'limida joylash formasi ochiladi
function lentaYozishQatori() {
  const b = yarat("button", "iqtibos-yozish lenta-yozish"); b.type = "button";
  if (typeof avatarEl === "function") b.appendChild(avatarEl(mening, 40, "kichik"));
  b.append(yarat("span", "", "Qaysi jumla yoqdi?"), yarat("b", "", "Joylash"));
  b.addEventListener("click", () => { lentaFormaniOch = true; location.hash = "#lenta/kitobdoshlar"; });
  return b;
}

// ---------- Iqtiboslar lentasi (asosiy sahifa) ----------
const lentaKitobdoshlarmi = (param) => param === "kitobdoshlar" || (!param && !!mening && BAZA_YOQIQ);

// Lenta tepasidagi bugungi «Kim aytgan?» kartasi — postlardan ajralib turadi:
// kulrang fonli ichki karta, serif iqtibos parchasi, qora «O'ynash» tugmasi
function kunlikOyinQatori() {
  const a = havola("#kim-aytgan", "kunlik-qator kunlik-karta");
  const holatMatn = holat.tugadi
    ? (holat.yutdi ? `Bugun topdingiz ✓ · ${xatolarSoni()} xato` : "Bugun topilmadi — ertaga yangisi")
    : (holat.urinishlar.length ? "O'yin tugamagan — davom eting" : "Bugungi iqtibos muallifini toping");
  const tepa = yarat("div", "kunlik-tepa");
  tepa.append(yarat("b", "", "Kim aytgan?"), yarat("span", "kunlik-raqam", typeof oyinRaqami === "function" ? "#" + oyinRaqami() : ""));
  a.appendChild(tepa);
  let parcha = "";
  try { parcha = typeof iqtibosMatni === "function" ? iqtibosMatni(bugungi) : ""; } catch (e) { parcha = ""; }
  if (parcha) { const q = yarat("p", "kunlik-iqtibos"); q.textContent = "“" + parcha + "”"; q.translate = false; a.appendChild(q); }
  const past = yarat("div", "kunlik-past");
  past.append(yarat("span", "kunlik-holat", holatMatn), yarat("span", "kunlik-tugma", holat.tugadi ? "Natija" : "O'ynash"));
  a.appendChild(past);
  return a;
}

const lentaFiltri = { soz: "", kasb: "", sevimli: false };

function lentaniChiz(param) {
  const s = $("lentaSahifa");
  s.innerHTML = "";
  s.appendChild(yarat("h2", "sahifa-sarlavha korinmas", "Iqtiboslar lentasi"));
  // Bo'limlar: hamma uchun to'plam va faqat kitobdoshlar ko'radigan iqtiboslar
  // Standart bo'lim — «Kitobdoshlar» (profili bor foydalanuvchiga); profili yo'q mehmonga — umumiy to'plam
  const kitobdosh = lentaKitobdoshlarmi(param);
  const tablar = yarat("nav", "lenta-tablar"); tablar.setAttribute("aria-label", "Lenta bo'limlari");
  [["#lenta/kitobdoshlar", "Kitobdoshlar", kitobdosh], ["#lenta/hammasi", "Hammasi", !kitobdosh]].forEach(([h, nom, faol]) => {
    const a = havola(h, "lenta-tab" + (faol ? " faol" : ""), "");
    a.appendChild(yarat("span", "", nom));
    if (faol) a.setAttribute("aria-current", "page");
    tablar.appendChild(a);
  });
  s.appendChild(tablar);
  // Threads uslubi: hammasi bitta oq varaqda — yozish qatori, bugungi o'yin, filtrlar va postlar ingichka chiziqlar bilan
  const varaq = yarat("div", "lenta-varaq");
  s.appendChild(varaq);
  if (BAZA_YOQIQ) s.appendChild(lentaPlyus());
  // «Hammasi» bo'limida ham joylash oynasi ochiq turadi (profil bo'lsa); yo'q bo'lsa — kirishga olib boruvchi qator
  if (!kitobdosh && BAZA_YOQIQ) {
    const joy = lentaYozishQatori();
    varaq.appendChild(joy);
    if (mening && typeof iqtibosJoylashFormasi === "function") {
      (async () => {
        const m = await profilniTekshir(yarat("div"));
        if (m && joy.isConnected) joy.replaceWith(iqtibosJoylashFormasi(m, varaq));
      })();
    }
  }
  varaq.appendChild(kunlikOyinQatori());
  if (kitobdosh) { kitobdoshIqtiboslariniChiz(varaq); return; }

  // Qidiruv — yuqori paneldagi umumiy qidiruvda; bu yerda faqat ixcham filtrlar
  lentaFiltri.soz = "";
  const filtrlar = yarat("div", "filtrlar lenta-filtrlar");
  [["", "Hammasi"], ["Shoir", "Shoirlar"], ["Yozuvchi", "Yozuvchilar"], ["Faylasuf", "Faylasuflar"], ["Olim", "Olimlar"], ["♥", "Sevimlilar"]]
    .forEach(([qiymat, nom]) => {
      const b = yarat("button", "filtr", nom); b.type = "button";
      const faol = qiymat === "♥" ? lentaFiltri.sevimli : (!lentaFiltri.sevimli && lentaFiltri.kasb === qiymat);
      b.classList.toggle("faol", faol);
      b.addEventListener("click", () => {
        if (qiymat === "♥") { lentaFiltri.sevimli = !lentaFiltri.sevimli; lentaFiltri.kasb = ""; }
        else { lentaFiltri.sevimli = false; lentaFiltri.kasb = qiymat; }
        lentaniChiz();
      });
      filtrlar.appendChild(b);
    });
  varaq.appendChild(filtrlar);

  const royxat = yarat("div", "postlar");
  varaq.appendChild(royxat);
  const royxatniChiz = () => {
    royxat.innerHTML = "";
    const soz = lentaFiltri.soz.trim().toLowerCase();
    const sevimlilar = sevimlilarOl();
    const topilgan = barchaIqtiboslar().filter((iq) => {
      if (lentaFiltri.sevimli && !sevimlilar.includes(iqKalit(iq))) return false;
      if (lentaFiltri.kasb && (yashirinmi(iq) || (MUALLIFLAR[iq.muallif] || {}).kasb !== lentaFiltri.kasb)) return false;
      if (soz) {
        const qayerda = (iq.matn + " " + (yashirinmi(iq) ? "" : iq.muallif + " " + (iq.asar || ""))).toLowerCase();
        if (!qayerda.includes(soz)) return false;
      }
      return true;
    });
    if (!topilgan.length) {
      royxat.appendChild(yarat("p", "bosh-holat", lentaFiltri.sevimli ? "Hali sevimli iqtibos yo'q — ♡ belgisini bosing." : "Hech narsa topilmadi."));
      return;
    }
    // Bugungi iqtibos tepada, keyin o'quvchilar takliflari va asosiy to'plam (yangilari birinchi)
    [...topilgan.filter((iq) => iq.id), ...topilgan.filter((iq) => !iq.id).reverse()].sort((a, b) => (b === bugungi) - (a === bugungi)).sort((a, b) => (b === bugungi) - (a === bugungi)).forEach((iq) => royxat.appendChild(iqtibosKartasi(iq, true)));
  };
  royxatniChiz();
}

// ---------- Mualliflar ----------
// Mualliflar — ixcham ro'yxat (Apple «Kontaktlar» ruhida): qidiruv, soha filtri va davrlar bo'yicha bo'limlar
const MUALLIF_FILTRLARI = [
  ["hammasi", "Hammasi", () => true],
  ["adib", "Adiblar", (m) => m.kasb === "Yozuvchi" || m.kasb === "Shoir"],
  ["faylasuf", "Faylasuflar", (m) => m.kasb === "Faylasuf"],
  ["olim", "Olimlar", (m) => m.kasb === "Olim"],
  ["boshqa", "Boshqalar", (m) => !["Yozuvchi", "Shoir", "Faylasuf", "Olim"].includes(m.kasb)],
];
const MUALLIF_DAVRLARI = [
  ["Qadimgi dunyo", (d) => d <= 4], ["O'rta asrlar", (d) => d >= 5 && d <= 15],
  ["Yangi davr", (d) => d >= 16 && d <= 19], ["XX–XXI asrlar", (d) => d >= 20],
];
const muallifHolati = { filtr: "hammasi", qidiruv: "" };

function mualliflarniChiz() {
  const s = $("mualliflarSahifa");
  s.innerHTML = "";
  const hammasi = Object.keys(MUALLIFLAR);
  s.appendChild(yarat("h2", "sahifa-sarlavha", t("Mualliflar")));
  s.appendChild(yarat("p", "sahifa-izoh", t("{n} ta shoir, yozuvchi, faylasuf va olim — davrlar bo'yicha", { n: hammasi.length })));

  // Kitobdoshlar/Guruhlar sahifasidagi qidiruv qatori va lentadagi filtr «tabletkalari» bilan bir xil
  const qidiruvQator = yarat("div", "kitobdosh-qidiruv-qator muallif-qidiruv-qator");
  const qBelgi = yarat("span", "kitobdosh-qidiruv-belgi"); qBelgi.innerHTML = ikonka("qidiruv", 18);
  const qidiruv = yarat("input"); qidiruv.type = "search";
  qidiruv.placeholder = t("Muallifni qidirish"); qidiruv.value = muallifHolati.qidiruv; qidiruv.setAttribute("aria-label", t("Muallifni qidirish"));
  qidiruvQator.append(qBelgi, qidiruv);
  const filtrlar = yarat("div", "filtrlar lenta-filtrlar muallif-filtr");
  const royxat = yarat("div", "muallif-royxat");
  s.append(qidiruvQator, filtrlar, royxat);

  const chiz = () => {
    const q = muallifHolati.qidiruv.trim().toLowerCase();
    const filtr = MUALLIF_FILTRLARI.find((x) => x[0] === muallifHolati.filtr) || MUALLIF_FILTRLARI[0];
    filtrlar.innerHTML = "";
    MUALLIF_FILTRLARI.forEach(([k, nom, f]) => {
      const n = hammasi.filter((i) => f(MUALLIFLAR[i])).length;
      if (!n) return;
      const b = yarat("button", "filtr" + (k === filtr[0] ? " faol" : ""), t(nom)); b.type = "button";
      b.addEventListener("click", () => { muallifHolati.filtr = k; chiz(); });
      filtrlar.appendChild(b);
    });
    royxat.innerHTML = "";
    const mos = hammasi.filter((i) => filtr[2](MUALLIFLAR[i]) &&
      (!q || i.toLowerCase().includes(q) || muallifNomi(i).toLowerCase().includes(q)))
      .sort((a, b) => MUALLIFLAR[a].davr - MUALLIFLAR[b].davr || a.localeCompare(b));
    if (!mos.length) { royxat.appendChild(yarat("p", "bosh-holat", t("Hech narsa topilmadi."))); return; }
    MUALLIF_DAVRLARI.forEach(([davr, f]) => {
      const bu = mos.filter((i) => f(MUALLIFLAR[i].davr));
      if (!bu.length) return;
      const sar = yarat("h3", "muallif-davr"); sar.append(t(davr), yarat("span", "", String(bu.length)));
      const guruh = yarat("div", "muallif-guruh");
      bu.forEach((ism) => {
        const m = MUALLIFLAR[ism], n = muallifIqtiboslari(ism).length;
        const a = havola("#muallif/" + muallifSlug(ism), "muallif-qator");
        const matn = yarat("span", "muallif-qator-matn");
        matn.append(yarat("b", "", muallifNomi(ism)), yarat("small", "", `${t(m.kasb)} · ${davrMatni(m.davr)}`));
        a.append(portretEl(ism, "muallif-qator-rasm"), matn, yarat("span", "muallif-qator-son", n ? String(n) : ""));
        guruh.appendChild(a);
      });
      royxat.append(sar, guruh);
    });
  };
  qidiruv.addEventListener("input", () => { muallifHolati.qidiruv = qidiruv.value; chiz(); });
  chiz();
}

function muallifniChiz(slug) {
  const s = $("muallifSahifa");
  s.innerHTML = "";
  s.appendChild(havola("#mualliflar", "orqaga", "← " + t("Mualliflar")));
  const ism = ismniSlugdan(slug);
  if (!ism) { s.appendChild(yarat("p", "bosh-holat", t("Bunday muallif topilmadi."))); return; }
  const m = MUALLIFLAR[ism];
  document.title = muallifNomi(ism) + " — sitata.uz";

  const bosh = yarat("div", "muallif-bosh");
  bosh.appendChild(portretEl(ism, "eng-katta"));
  bosh.append(yarat("h2", "", muallifNomi(ism)), yarat("p", "meta", `${t(m.kasb)} · ${m.yillar || davrMatni(m.davr)} · ${t(m.yurt)}`));
  s.appendChild(bosh);
  const bio = (TIL !== "uz" && m["bio_" + TIL]) || m.bio;
  if (bio) s.appendChild(yarat("p", "bio", bio));

  s.appendChild(yarat("h3", "bolim-sarlavha", t("Iqtiboslari")));
  const iqlar = muallifIqtiboslari(ism);
  if (!iqlar.length) s.appendChild(yarat("p", "bosh-holat", t("Bu muallifning iqtiboslari tez orada qo'shiladi.")));
  iqlar.forEach((iq) => {
    if (yashirinmi(iq)) {
      const k = yarat("article", "iqtibos-karta yashirin-iqtibos");
      k.append(yarat("p", "", t("Bu muallifning bitta iqtibosi bugungi o'yinda — avval o'ynab ko'ring.")), havola("#kim-aytgan", "", t("Bugungi o'yin →")));
      s.appendChild(k);
    } else s.appendChild(iqtibosKartasi(iq));
  });
}

// ---------- Viktorina ----------
const VIKTORINA_SAVOLLARI = 10, VIKTORINA_SONIYA = 15;
let vik = null;

function oxshashMualliflar(ism, soni) {
  const t = MUALLIFLAR[ism];
  return Object.keys(MUALLIFLAR).filter((x) => x !== ism)
    .map((x) => {
      const m = MUALLIFLAR[x];
      const ball = (m.kasb === t.kasb) + (m.yurt === t.yurt) + (Math.abs(m.davr - t.davr) <= 2) + Math.random() * 1.5;
      return { x, ball };
    })
    .sort((a, b) => b.ball - a.ball).slice(0, soni).map((o) => o.x);
}

// #duellar — onlayn duel lobbisi; #duellar/yangi/<id> — do'stni navbatli duelga chaqirish; #duellar/<id> — eski havolalar
function duellarYoli(param) {
  const p = String(param || "");
  if (p.startsWith("yangi/")) return navbatliDuel(p.slice(6));
  if (/^\d+$/.test(p)) return duelniChiz(p);
  if (p === "eski") { location.replace("#jang/mening"); return; }
  return jangLobbi();
}

// Viktorina — bitta katakli sahifa: birinchi katak «Kim aytgan?» (iqtiboslar), keyin adabiyot yo'nalishlari (o'zbekcha)
function viktorinaBoshi() {
  const s = $("viktorinaSahifa");
  s.innerHTML = "";
  s.appendChild(yarat("h2", "sahifa-sarlavha", t("Viktorina")));
  s.appendChild(yarat("p", "sahifa-izoh", t("Yo'nalishni tanlang: 10 ta savol, har biriga 4 ta variant.")));
  // Guruhlangan ro'yxat: Iqtiboslar · Asarlar («…») · Mavzular — har qatorda nom, izoh, natija va strelka
  const guruh = (sarlavha) => { s.appendChild(yarat("h3", "bolim-sarlavha", t(sarlavha))); const g = yarat("div", "vik-guruh"); s.appendChild(g); return g; };
  const savollar = Math.min(VIKTORINA_SAVOLLARI, ochiqIqtiboslar().length);
  const enYaxshi = xotiradanOl("sitataViktorina", 0);
  const iq = yarat("button", "adabiyot-karta vik-asosiy"); iq.type = "button";
  iq.append(yarat("b", "", t("Kim aytgan?")),
    yarat("small", "", t("Iqtibos chiqadi — muallifini toping. Har savolga {s} soniya.", { s: VIKTORINA_SONIYA })),
    yarat("span", "adabiyot-son", enYaxshi ? t("Eng yaxshi natijangiz: {n} ball", { n: enYaxshi }) : t("{n} ta savol", { n: savollar })));
  iq.addEventListener("click", viktorinaniBoshla);
  guruh("Iqtiboslar").appendChild(iq);
  if (typeof adabiyotKataklari === "function" && TIL === "uz") {   // maktab dasturi — o'zbek adabiyoti
    const vaqtincha = yarat("div");
    adabiyotKataklari(vaqtincha);
    const hammasi = [...vaqtincha.children];
    const asarlar = hammasi.filter((b) => /^«/.test(b.querySelector("b").textContent));
    const mavzular = hammasi.filter((b) => !asarlar.includes(b));
    if (asarlar.length) guruh("Asarlar").append(...asarlar);
    if (mavzular.length) guruh("Mavzular").append(...mavzular);
  }
  if (BAZA_YOQIQ) s.appendChild(havola("#duellar", "duel-havola", t("Do'stingiz bilan duel — kim ko'p topadi?")));
}

function viktorinaniBoshla() {
  const tanlov = aralashtir(ochiqIqtiboslar(), Math.random).slice(0, VIKTORINA_SAVOLLARI);
  vik = {
    savollar: tanlov.map((iq) => ({ iq, variantlar: aralashtir([iq.muallif, ...oxshashMualliflar(iq.muallif, 3)], Math.random) })),
    i: 0, ball: 0, togri: 0,
  };
  savolniKorsat();
}

function savolniKorsat() {
  const s = $("viktorinaSahifa");
  const savol = vik.savollar[vik.i];
  s.innerHTML = "";
  const yuqori = yarat("div", "vik-yuqori");
  yuqori.append(yarat("span", "", t("Savol {i} / {n}", { i: vik.i + 1, n: vik.savollar.length })), yarat("span", "", t("{n} ball", { n: vik.ball })));
  s.appendChild(yuqori);
  const chiziq = yarat("div", "vik-vaqt"); const tolgan = yarat("span"); chiziq.appendChild(tolgan);
  s.appendChild(chiziq);
  const k = yarat("article", "iqtibos-karta vik-iqtibos");
  k.appendChild(yarat("blockquote", "", iqtibosMatni(savol.iq)));
  s.appendChild(k);
  s.appendChild(yarat("p", "kichik-matn markaz", t("Kim aytgan?")));

  const variantlar = yarat("div", "vik-variantlar");
  let javobBerildi = false, qolgan = VIKTORINA_SONIYA;
  const boshlangan = Date.now();

  const javob = (tanlangan) => {
    if (javobBerildi) return;
    javobBerildi = true;
    clearInterval(viktorinaTaymeri);
    const togri = tanlangan === savol.iq.muallif;
    if (togri) { vik.togri++; vik.ball += 10 + Math.max(0, Math.ceil(qolgan)); }
    [...variantlar.children].forEach((b) => {
      b.disabled = true;
      if (b.dataset.ism === savol.iq.muallif) b.classList.add("togri");
      else if (b.dataset.ism === tanlangan) b.classList.add("xato");
    });
    yuqori.lastChild.textContent = t("{n} ball", { n: vik.ball });
    setTimeout(() => { vik.i++; if (vik.i < vik.savollar.length) savolniKorsat(); else viktorinaYakuni(); }, 1300);
  };

  savol.variantlar.forEach((ism) => {
    const b = yarat("button", "vik-variant"); b.type = "button"; b.dataset.ism = ism;
    b.append(portretEl(ism), yarat("span", "", muallifNomi(ism)));
    b.addEventListener("click", () => javob(ism));
    variantlar.appendChild(b);
  });
  s.appendChild(variantlar);

  clearInterval(viktorinaTaymeri);
  viktorinaTaymeri = setInterval(() => {
    qolgan = VIKTORINA_SONIYA - (Date.now() - boshlangan) / 1000;
    tolgan.style.width = Math.max(0, (qolgan / VIKTORINA_SONIYA) * 100) + "%";
    tolgan.classList.toggle("oz", qolgan < 5);
    if (qolgan <= 0) javob(null);
  }, 100);
}

function viktorinaYakuni() {
  const s = $("viktorinaSahifa");
  s.innerHTML = "";
  s.appendChild(yarat("h2", "sahifa-sarlavha", t("Viktorina tugadi")));
  const avvalgi = xotiradanOl("sitataViktorina", 0);
  const rekord = vik.ball > avvalgi;
  if (rekord) xotiragaYoz("sitataViktorina", vik.ball);
  const quti = yarat("div", "vik-quti markaz");
  quti.append(yarat("p", "katta-son", String(vik.ball)), yarat("p", "", t("ball")),
    yarat("p", "", t("{n} tadan {x} ta to'g'ri javob", { n: vik.savollar.length, x: vik.togri })),
    yarat("p", "eng-yaxshi", rekord ? t("Yangi rekord! ★") : t("Eng yaxshi natijangiz: {n} ball", { n: avvalgi })));
  const ballXabari = yarat("p", "kichik-matn");
  quti.appendChild(ballXabari);
  viktorinaNatijasiniYoz(vik.ball, ballXabari);
  const qayta = yarat("button", "asosiy", t("Qayta o'ynash")); qayta.type = "button";
  qayta.addEventListener("click", viktorinaniBoshla);
  const nusxa = yarat("button", "ikkilamchi", t("Natijani nusxalash")); nusxa.type = "button";
  nusxa.addEventListener("click", async () => {
    const ok = await nusxaOl(t("sitata.uz viktorinasi: {b} ball, {n} tadan {x} ta to'g'ri.\nSiz ham sinab ko'ring: {u}", { b: vik.ball, n: vik.savollar.length, x: vik.togri, u: SAYT_MANZILI + "#viktorina" }));
    nusxa.textContent = ok ? t("Nusxalandi ✓") : t("Nusxa olinmadi");
  });
  quti.append(qayta, nusxa, havola("#lenta", "barchasi", t("Lentaga qaytish")));
  s.appendChild(quti);
}

// ---------- Karta yaratish ----------
const KARTA_OLCHAMLARI = { story: [1080, 1920, "Story 9:16"], post: [1080, 1350, "Post 4:5"], kvadrat: [1080, 1080, "Kvadrat 1:1"] };
const KARTA_FONLARI = {
  qogoz:    { nom: "Qog'oz",   bg: ["#FBF4E3", "#E8D9B8"], matn: "#3B2A1A", ikkinchi: "#7A6448", aksent: "#A4502A" },
  zaytun:   { nom: "Zaytun",   bg: ["#56633F", "#323A24"], matn: "#F8F1E1", ikkinchi: "#D9DDC5", aksent: "#E9C46A" },
  tun:      { nom: "Tun",      bg: ["#262B3A", "#12141C"], matn: "#F3EBDD", ikkinchi: "#B7BCC7", aksent: "#C9A26B" },
  terakota: { nom: "Terakota", bg: ["#B9673C", "#7E3F27"], matn: "#FFF7EC", ikkinchi: "#F6DCC6", aksent: "#FFE3A3" },
  shom:     { nom: "Shom",     bg: ["#FF9A8B", "#C8507A"], matn: "#FFFFFF", ikkinchi: "#FFE4EA", aksent: "#FFF3B0", bezak: "doira" },
  okean:    { nom: "Okean",    bg: ["#2E8BC0", "#0C2D48"], matn: "#F2FAFF", ikkinchi: "#B8DDF2", aksent: "#7FE0E8", bezak: "doira" },
  neon:     { nom: "Neon",     bg: ["#1A0E3A", "#3B0F5C"], matn: "#F5F0FF", ikkinchi: "#C3B3F0", aksent: "#5CFFB0", bezak: "yulduz" },
  kosmos:   { nom: "Koinot",   bg: ["#0B1026", "#2B3A67"], matn: "#F3F1FF", ikkinchi: "#AEB6D8", aksent: "#FFD166", bezak: "yulduz" },
  lavanda:  { nom: "Lavanda",  bg: ["#EEE7FA", "#BCA9E6"], matn: "#2D2246", ikkinchi: "#5B4B85", aksent: "#7A5CC2", bezak: "nuqta" },
  yalpiz:   { nom: "Yalpiz",   bg: ["#E3F7EC", "#9ED9BE"], matn: "#173B2E", ikkinchi: "#2F6B55", aksent: "#1F8A5B", bezak: "nuqta" },
  limon:    { nom: "Limon",    bg: ["#FFF7C7", "#FFD25A"], matn: "#3A2A00", ikkinchi: "#6B5300", aksent: "#E05A2B", bezak: "chiziq" },
  oltin:    { nom: "Qora oltin", bg: ["#222222", "#050505"], matn: "#F5E6C4", ikkinchi: "#BFAE8A", aksent: "#D4AF37", bezak: "chiziq" },
  oq:       { nom: "Oq",       bg: ["#FFFFFF", "#F0EEEA"], matn: "#151515", ikkinchi: "#666666", aksent: "#E63946" },
};
// Fon bezaklari: nuqtalar, yumshoq doiralar, yulduzlar, qiya chiziqlar
function kartaBezagi(ctx, W, H, f) {
  if (!f.bezak) return;
  ctx.save();
  if (f.bezak === "nuqta") {
    ctx.fillStyle = f.aksent; ctx.globalAlpha = 0.13;
    for (let y = 70; y < H; y += 54) for (let x = 70 + ((y / 54) % 2) * 27; x < W; x += 54) { ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill(); }
  } else if (f.bezak === "doira") {
    ctx.fillStyle = f.matn;
    [[W * 0.95, H * 0.08, W * 0.42, 0.10], [W * 0.02, H * 0.6, W * 0.32, 0.07], [W * 0.85, H * 0.97, W * 0.36, 0.09]].forEach(([x, y, r, a]) => {
      ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    });
  } else if (f.bezak === "yulduz") {
    let urug = 7;
    const tasodif = () => ((urug = (urug * 16807) % 2147483647) / 2147483647);
    ctx.fillStyle = "#FFFFFF";
    for (let i = 0; i < 140; i++) {
      const x = tasodif() * W, y = tasodif() * H, r = tasodif() * 2.6 + 0.6;
      ctx.globalAlpha = 0.25 + tasodif() * 0.55; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 0.18; ctx.fillStyle = f.aksent; ctx.beginPath(); ctx.arc(W * 0.88, H * 0.1, W * 0.09, 0, Math.PI * 2); ctx.fill();
  } else if (f.bezak === "chiziq") {
    ctx.strokeStyle = f.aksent; ctx.globalAlpha = 0.12; ctx.lineWidth = 3;
    for (let x = -H; x < W; x += 46) { ctx.beginPath(); ctx.moveTo(x, H); ctx.lineTo(x + H, 0); ctx.stroke(); }
  }
  ctx.restore();
}
const KARTA_SHRIFTLARI = { lora: ['"Lora", Georgia, serif', "Lora"], playfair: ['"Playfair Display", Georgia, serif', "Playfair"], inter: ['"Inter", system-ui, sans-serif', "Inter"] };
// manba: "baza" — lentadagi iqtibos (kalit bo'yicha), "ozim" — foydalanuvchi o'zi yozgan iqtibos
const karta = {
  manba: "baza", kalit: null, olcham: "story", fon: "qogoz", shrift: "lora", portret: true, blob: null,
  ozim: { matn: "", muallif: "", asar: "" }, taklif: true, yuborilgan: new Set(),
};
const kartaIqtibosi = () => (karta.manba === "ozim"
  ? { matn: karta.ozim.matn.trim() || "Iqtibos matnini yozing…", muallif: karta.ozim.muallif.trim() || "Muallif", asar: karta.ozim.asar.trim() || undefined }
  : iqKalitdan(karta.kalit));

async function kartaRasminiChiz() {
  const iq = kartaIqtibosi();
  const [W, H] = KARTA_OLCHAMLARI[karta.olcham];
  const f = KARTA_FONLARI[karta.fon];
  const shrift = KARTA_SHRIFTLARI[karta.shrift][0];
  try { await Promise.all([document.fonts.load(`600 60px ${shrift}`), document.fonts.load(`italic 500 30px ${shrift}`)]); } catch (e) {}

  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, W * 0.4, H);
  g.addColorStop(0, f.bg[0]); g.addColorStop(1, f.bg[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  kartaBezagi(ctx, W, H, f);
  ctx.strokeStyle = f.aksent; ctx.globalAlpha = 0.5; ctx.lineWidth = 3;           // ingichka hoshiya
  ctx.strokeRect(40, 40, W - 80, H - 80); ctx.globalAlpha = 1;

  const P = 110, kenglik = W - 2 * P;
  const portretOlchami = karta.portret ? (karta.olcham === "kvadrat" ? 150 : 200) : 0;
  const pastBlok = 70 + 40 + (portretOlchami ? portretOlchami + 40 : 0) + 120;   // ism, ma'lumot, portret, sayt
  const tepa = karta.olcham === "story" ? 300 : 170;
  const matnBalandligi = H - tepa - 80 - pastBlok - 60;   // qo'shtirnoq ostidan muallif chizig'igacha

  // Katta qo'shtirnoq
  ctx.fillStyle = f.aksent; ctx.textAlign = "left"; ctx.font = `600 200px ${shrift}`;
  ctx.fillText("“", P - 10, tepa + 40);

  // Iqtibos matni — sig'guncha kichrayadi va bo'sh joyning o'rtasiga joylashadi
  let o = { story: 96, post: 88, kvadrat: 76 }[karta.olcham], qatorlar;
  do { ctx.font = `500 ${o}px ${shrift}`; qatorlar = qatorlargaBol(ctx, iq.matn, kenglik); o -= 2; }
  while (qatorlar.length * o * 1.35 > matnBalandligi && o > 26);
  o += 2;
  const blokBalandligi = qatorlar.length * o * 1.35;
  ctx.fillStyle = f.matn; ctx.textAlign = "left";
  let y = tepa + 80 + Math.max(0, (matnBalandligi - blokBalandligi) / 2) + o;
  qatorlar.forEach((q) => { ctx.fillText(q, P, y); y += o * 1.35; });

  // Muallif bloki
  const m = MUALLIFLAR[iq.muallif];
  y = H - pastBlok;
  ctx.fillStyle = f.aksent; ctx.fillRect(P, y, 80, 4);
  y += 30;
  let ismX = P;
  if (portretOlchami) {
    const img = await rasmYukla(m ? m.rasm : null);
    const r = portretOlchami / 2, cx = P + r, cy = y + r;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.closePath(); ctx.clip();
    if (img) {
      const k = Math.max(portretOlchami / img.width, portretOlchami / img.height);
      const sw = portretOlchami / k, sh = portretOlchami / k;
      ctx.drawImage(img, (img.width - sw) / 2, 0, sw, sh, P, y, portretOlchami, portretOlchami);
    } else {
      ctx.fillStyle = f.aksent; ctx.fillRect(P, y, portretOlchami, portretOlchami);
      ctx.fillStyle = f.bg[1]; ctx.textAlign = "center"; ctx.font = `600 ${r * 0.8}px ${shrift}`;
      ctx.fillText(boshHarflar(iq.muallif).slice(0, 3), cx, cy + r * 0.28); ctx.textAlign = "left";
    }
    ctx.restore();
    ctx.strokeStyle = f.aksent; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ismX = P + portretOlchami + 36;
    y += r - 10;
  }
  ctx.fillStyle = f.matn; ctx.font = `600 52px ${shrift}`;
  ctx.fillText(iq.muallif, ismX, y + 20);
  const izoh = iq.asar || (m ? `${m.kasb} · ${m.yillar || davrMatni(m.davr)}` : "");
  if (izoh) { ctx.fillStyle = f.ikkinchi; ctx.font = `italic 500 30px ${shrift}`; ctx.fillText(izoh, ismX, y + 68); }

  ctx.fillStyle = f.ikkinchi; ctx.textAlign = "right"; ctx.font = `600 30px ${shrift}`;
  ctx.fillText(mening && mening.taxallus ? "sitata.uz/" + mening.taxallus : "sitata.uz", W - P, H - 80);

  return new Promise((ok) => c.toBlob(ok, "image/png"));
}

// O'zi yozgan iqtibos lentada yo'q bo'lsa — adminga taklif sifatida yuboriladi
const sozlarniTozala = (t) => t.toLowerCase().replace(/[‘’ʻʼ`']/g, "'").replace(/[^a-z0-9'а-яёўқғҳ]+/gi, " ").trim();
function lentadaBormi(matn) {
  const t = sozlarniTozala(matn);
  return barchaIqtiboslar().some((iq) => sozlarniTozala(iq.matn) === t);
}

async function taklifYubor(xabar) {
  const { matn, muallif, asar } = karta.ozim;
  const kalit = sozlarniTozala(matn) + "|" + sozlarniTozala(muallif);
  if (!karta.taklif || !BAZA_YOQIQ || karta.yuborilgan.has(kalit)) return;
  if (matn.trim().length < 3 || muallif.trim().length < 2) return;
  if (lentadaBormi(matn)) { xabar.textContent += (xabar.textContent ? " " : "") + "Bu iqtibos lentada allaqachon bor — taklif yuborilmadi."; return; }
  karta.yuborilgan.add(kalit);
  try {
    const m = await mijozOl();
    await kirish();
    const { error } = await m.from("takliflar").insert({
      matn: matn.trim(), muallif: muallif.trim(), asar: asar.trim() || null, yuboruvchi_ism: mening ? mening.ism : null,
    });
    if (error) throw error;
    xabar.textContent += (xabar.textContent ? " " : "") + "Iqtibosingiz adminga taklif sifatida yuborildi — tasdiqlangach lentada hammaga ko'rinadi.";
  } catch (e) {
    karta.yuborilgan.delete(kalit);
    xabar.textContent += (xabar.textContent ? " " : "") + "Taklif yuborilmadi — keyinroq qayta urinib ko'ring.";
  }
}

function kartaniChiz(param) {
  const s = $("kartaSahifa");
  s.innerHTML = "";
  s.appendChild(yarat("h2", "sahifa-sarlavha", "Karta yaratish"));
  const ochiq = ochiqHammasi();
  const soralgan = param ? iqKalitdan(param) : null;
  if (soralgan && !yashirinmi(soralgan)) { karta.kalit = iqKalit(soralgan); karta.manba = "baza"; }
  if (!iqKalitdan(karta.kalit) || yashirinmi(iqKalitdan(karta.kalit))) karta.kalit = iqKalit(ochiq[0]);

  // Manba: lentadan tanlash yoki o'zim yozaman
  const manbalar = yarat("div", "manba-tablar");
  [["baza", "Lentadan tanlash"], ["ozim", "O'zim yozaman"]].forEach(([k, nom]) => {
    const b = yarat("button", "manba-tab" + (karta.manba === k ? " faol" : ""), nom); b.type = "button";
    b.addEventListener("click", () => { if (karta.manba !== k) { karta.manba = k; kartaniChiz(); } });
    manbalar.appendChild(b);
  });
  s.appendChild(manbalar);

  const sozlama = yarat("div", "karta-sozlama");
  const qator = (nom, ...ichi) => { const q = yarat("div", "sozlama-qator"); q.append(yarat("span", "sozlama-nom", nom), ...ichi); return q; };
  let kechiktirish = null;
  const kechikibYangila = () => { clearTimeout(kechiktirish); kechiktirish = setTimeout(yangila, 350); };

  if (karta.manba === "baza") {
    const tanla = yarat("select", "tanlash");
    ochiq.forEach((iq) => {
      const o = yarat("option", "", `${iq.matn.replace(/\n/g, " ").slice(0, 48)}${iq.matn.length > 48 ? "…" : ""} — ${iq.muallif}`);
      o.value = iqKalit(iq); o.selected = o.value === String(karta.kalit);
      tanla.appendChild(o);
    });
    tanla.addEventListener("change", () => { karta.kalit = tanla.value; yangila(); });
    sozlama.appendChild(qator("Iqtibos", tanla));
  } else {
    const matn = yarat("textarea", "matn-maydon"); matn.rows = 4; matn.maxLength = 400;
    matn.placeholder = "Iqtibos matnini shu yerga yozing…"; matn.value = karta.ozim.matn;
    matn.addEventListener("input", () => { karta.ozim.matn = matn.value; kechikibYangila(); });
    sozlama.appendChild(qator("Iqtibos matni", matn));

    // Muallif: ro'yxatdan tanlash yoki o'zi yozish
    const muallifTanla = yarat("select", "tanlash");
    const ismlar = Object.keys(MUALLIFLAR).sort((a, b) => a.localeCompare(b));
    const boshqa = "__boshqa__";
    [["", "— Muallifni tanlang —"], ...ismlar.map((i) => [i, i]), [boshqa, "Boshqa muallif (o'zim yozaman)…"]].forEach(([v, t]) => {
      const o = yarat("option", "", t); o.value = v; muallifTanla.appendChild(o);
    });
    const muallifYoz = yarat("input", "matn-maydon bir-qator"); muallifYoz.placeholder = "Muallifning to'liq ismi"; muallifYoz.maxLength = 60;
    const royxatda = MUALLIFLAR[karta.ozim.muallif];
    muallifTanla.value = karta.ozim.muallif ? (royxatda ? karta.ozim.muallif : boshqa) : "";
    muallifYoz.value = royxatda ? "" : karta.ozim.muallif;
    muallifYoz.classList.toggle("yashirin", muallifTanla.value !== boshqa);
    muallifTanla.addEventListener("change", () => {
      const v = muallifTanla.value;
      muallifYoz.classList.toggle("yashirin", v !== boshqa);
      karta.ozim.muallif = v === boshqa ? muallifYoz.value : v;
      if (v === boshqa) muallifYoz.focus();
      yangila();
    });
    muallifYoz.addEventListener("input", () => { karta.ozim.muallif = muallifYoz.value; kechikibYangila(); });
    sozlama.appendChild(qator("Muallif", muallifTanla, muallifYoz));

    const asar = yarat("input", "matn-maydon bir-qator"); asar.placeholder = "Asar yoki manba (ixtiyoriy)"; asar.maxLength = 80; asar.value = karta.ozim.asar;
    asar.addEventListener("input", () => { karta.ozim.asar = asar.value; kechikibYangila(); });
    sozlama.appendChild(qator("Asar", asar));

    if (BAZA_YOQIQ) {
      const taklifQuti = yarat("label", "belgilash");
      const tcb = yarat("input"); tcb.type = "checkbox"; tcb.checked = karta.taklif;
      tcb.addEventListener("change", () => { karta.taklif = tcb.checked; });
      taklifQuti.append(tcb, document.createTextNode(" Lentaga taklif qilish — admin tasdiqlagach hammaga ko'rinadi"));
      sozlama.appendChild(taklifQuti);
    }
  }

  const tanlovGuruhi = (obyekt, kalit, matnOl) => {
    const g = yarat("div", "tanlov-guruhi");
    Object.keys(obyekt).forEach((k) => {
      const b = yarat("button", "filtr" + (karta[kalit] === k ? " faol" : ""), matnOl(k)); b.type = "button";
      if (kalit === "fon") { b.style.setProperty("--namuna", obyekt[k].bg[0]); b.classList.add("fon-namuna"); }
      b.addEventListener("click", () => { karta[kalit] = k; g.querySelectorAll("button").forEach((x) => x.classList.toggle("faol", x === b)); yangila(); });
      g.appendChild(b);
    });
    return g;
  };
  sozlama.appendChild(qator("O'lcham", tanlovGuruhi(KARTA_OLCHAMLARI, "olcham", (k) => KARTA_OLCHAMLARI[k][2])));
  sozlama.appendChild(qator("Fon", tanlovGuruhi(KARTA_FONLARI, "fon", (k) => KARTA_FONLARI[k].nom)));
  sozlama.appendChild(qator("Shrift", tanlovGuruhi(KARTA_SHRIFTLARI, "shrift", (k) => KARTA_SHRIFTLARI[k][1])));
  const portretTanlov = yarat("label", "belgilash");
  const cb = yarat("input"); cb.type = "checkbox"; cb.checked = karta.portret;
  portretTanlov.append(cb, document.createTextNode(" Muallif portretini qo'shish"));
  cb.addEventListener("change", () => { karta.portret = cb.checked; yangila(); });
  sozlama.appendChild(portretTanlov);
  s.appendChild(sozlama);

  const korinish = yarat("img", "karta-korinish"); korinish.alt = "Karta ko'rinishi";
  s.appendChild(korinish);
  const ulash = yarat("button", "asosiy", "Kartani ulashish"); ulash.type = "button";
  const yuklab = yarat("button", "ikkilamchi", "Yuklab olish"); yuklab.type = "button";
  const xabar = yarat("p", "ulash-xabar"); xabar.setAttribute("role", "status");
  s.append(ulash, yuklab, xabar);

  const tayyormi = () => karta.manba === "baza" || (karta.ozim.matn.trim().length >= 3 && karta.ozim.muallif.trim().length >= 2);
  let navbat = 0;
  async function yangila() {
    const meningNavbatim = ++navbat;
    ulash.disabled = yuklab.disabled = true; xabar.textContent = "";
    try {
      const blob = await kartaRasminiChiz();
      if (meningNavbatim !== navbat) return;
      karta.blob = blob;
      korinish.src = await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob); });
      korinish.className = "karta-korinish " + karta.olcham;
      ulash.disabled = yuklab.disabled = !tayyormi();
      if (!tayyormi()) xabar.textContent = "Iqtibos matni va muallifni kiriting.";
    } catch (e) { xabar.textContent = "Karta chizilmadi — sahifani sayt manzili orqali oching."; }
  }
  ulash.addEventListener("click", () => {
    if (!karta.blob) return;
    faylniUlash(karta.blob, "sitata-karta.png", xabar);     // avval ulashamiz (telefon bosishning o'zida ruxsat beradi)
    if (karta.manba === "ozim") taklifYubor(xabar);
  });
  yuklab.addEventListener("click", () => {
    if (!karta.blob) return;
    rasmniYuklabOl(karta.blob, "sitata-karta.png"); xabar.textContent = "Rasm yuklab olindi.";
    if (karta.manba === "ozim") taklifYubor(xabar);
  });
  yangila();
}

// ---------- Reyting ----------
const REYTING_TURLARI = {
  ball: { nom: "Ballar", jadval: "ball_reytingi", ustunlar: "kod,ism,taxallus,ball",
    sozla: (q) => q.gt("ball", 0).order("ball", { ascending: false }),
    asosiy: (r) => `${r.ball}`, izoh: (r) => DARAJALAR[darajaIndeksi(r.ball)].nom, nishon: true },
  topilgan: { nom: "Ko'p topganlar", sozla: (q) => q.gt("topilgan", 0).order("topilgan", { ascending: false }).order("ortacha_xato", { ascending: true, nullsFirst: false }),
    asosiy: (r) => `${r.topilgan} ta`, izoh: (r) => `${r.oyinlar} o'yin · o'rtacha ${r.ortacha_xato ?? 0} xato` },
  seriya: { nom: "Seriya", sozla: (q) => q.gt("joriy_seriya", 0).order("joriy_seriya", { ascending: false }).order("eng_uzun_seriya", { ascending: false }),
    asosiy: (r) => `${r.joriy_seriya}`, izoh: (r) => `eng uzun seriya: ${r.eng_uzun_seriya} kun` },
};
let reytingTuri = "ball";

async function reytingniChiz() {
  const s = $("reytingSahifa");
  s.innerHTML = "";
  s.appendChild(yarat("h2", "sahifa-sarlavha", "Reyting"));
  const tablar = yarat("div", "filtrlar lenta-filtrlar reyting-filtr");
  Object.keys(REYTING_TURLARI).forEach((k) => {
    const b = yarat("button", "filtr" + (k === reytingTuri ? " faol" : ""), REYTING_TURLARI[k].nom); b.type = "button";
    b.addEventListener("click", () => { reytingTuri = k; reytingniChiz(); });
    tablar.appendChild(b);
  });
  s.appendChild(tablar);
  const royxat = yarat("ol", "reyting-royxat reyting-guruh");
  const holatMatni = yarat("p", "bosh-holat", "Yuklanmoqda…");
  s.append(holatMatni, royxat);
  if (!mening) s.appendChild(havola("#kim-aytgan", "barchasi", "Reytingga kirish uchun o'ynang va profil oching →"));

  if (!BAZA_YOQIQ) { holatMatni.textContent = "Reyting hali sozlanmagan."; return; }
  const tur = REYTING_TURLARI[reytingTuri];
  let javob;
  try {
    const m = await mijozOl();
    javob = await tur.sozla(m.from(tur.jadval || "reyting").select(tur.ustunlar || "kod,ism,taxallus,oyinlar,topilgan,ortacha_xato,joriy_seriya,eng_uzun_seriya")).limit(50);
  } catch (e) { javob = { error: e }; }
  if (REYTING_TURLARI[reytingTuri] !== tur) return; // kutish paytida boshqa tab tanlangan
  if (javob.error) {
    holatMatni.textContent = /reyting|PGRST205|42P01/.test(JSON.stringify(javob.error))
      ? "Reyting jadvali hali yoqilmagan." : "Reytingni yuklab bo'lmadi — internetni tekshiring.";
    return;
  }
  const qatorlar = javob.data || [];
  const rasmlar = await rasmlarniOl(await mijozOl(), qatorlar.map((r) => r.kod));
  if (REYTING_TURLARI[reytingTuri] !== tur) return;
  holatMatni.textContent = qatorlar.length ? "" : "Hali hech kim yo'q — birinchi bo'ling!";
  qatorlar.forEach((r, i) => {
    const li = yarat("li", "reyting-qator" + (mening && r.kod === mening.kod ? " meniki" : ""));
    li.appendChild(orinEl(i, false));
    const nom = yarat("div", "reyting-nom");
    const izoh = yarat("small", "");
    const matn = tur.nishon
      ? [t(DARAJALAR[darajaIndeksi(r.ball)].nom), r.taxallus ? "@" + r.taxallus : ""].filter(Boolean).join(" · ")
      : (r.taxallus ? "@" + r.taxallus + " · " : "") + tur.izoh(r);
    if (matn) izoh.appendChild(document.createTextNode(matn));
    nom.append(havola(profilIchkiHavola(r), "", r.ism), izoh);
    li.appendChild(avatarEl({ ism: r.ism, rasm: rasmlar[r.kod] }, 40, "jadval"));
    li.append(nom, yarat("b", "reyting-ball", tur.asosiy(r)));
    royxat.appendChild(li);
  });
}

// ---------- Profilim ----------
function profilimniChiz() {
  if (mening) { profilSahifasiniKor(mening.kod); return; }   // kod o'zgarmaydi, taxallus o'zgarishi mumkin
  const s = $("profilSahifa");
  s.classList.remove("yashirin");
  s.innerHTML = "";
  s.append(yarat("h2", "", "Profilim"));
  if (!BAZA_YOQIQ) { s.appendChild(yarat("p", "kichik-matn", "Profillar hali sozlanmagan.")); return; }
  s.appendChild(yarat("p", "kichik-matn", "Profil oching — natijalaringiz saqlanadi, reytingga kirasiz, kitobdoshlar orttirasiz va guruhlarga qo'shilasiz."));
  if (typeof telegramKirishTugmasi === "function") s.appendChild(telegramKirishTugmasi());
  s.appendChild(googleKirishTugmasi("#profilim", "Google bilan kirish"));
  s.appendChild(yarat("p", "kichik-matn", "Profil Google'dagi ismingiz bilan ochiladi; ism va taxallusni keyin o'zgartirishingiz mumkin. Email boshqalarga ko'rinmaydi. Avval Google bilan kirgan bo'lsangiz — o'sha profilingiz ochiladi."));
}

// ---------- Admin: takliflarni ko'rib chiqish (#admin, menyuda yo'q) ----------
async function adminniChiz() {
  const s = $("adminSahifa");
  s.innerHTML = "";
  s.appendChild(yarat("h2", "sahifa-sarlavha", "Takliflar"));
  if (!BAZA_YOQIQ) { s.appendChild(yarat("p", "bosh-holat", "Baza sozlanmagan.")); return; }
  const m = await mijozOl();
  const { data: sessiya } = await m.auth.getSession();
  const foydalanuvchi = sessiya && sessiya.session ? sessiya.session.user : null;
  let admin = false;
  if (foydalanuvchi && !foydalanuvchi.is_anonymous) {
    const { data } = await m.rpc("adminmi");
    admin = data === true;
  }

  if (!admin) {
    s.appendChild(yarat("p", "kichik-matn markaz", foydalanuvchi && !foydalanuvchi.is_anonymous
      ? "Bu hisob admin emas." : "Admin sifatida kiring. Bu sahifani o'yin o'ynamaydigan brauzerda (yoki yashirin oynada) oching — kirganda shu brauzerdagi o'yinchi profili ishlamay qoladi."));
    const forma = yarat("div", "admin-forma");
    const email = yarat("input", "matn-maydon bir-qator"); email.type = "email"; email.placeholder = "Email"; email.autocomplete = "username";
    const parol = yarat("input", "matn-maydon bir-qator"); parol.type = "password"; parol.placeholder = "Parol"; parol.autocomplete = "current-password";
    const kir = yarat("button", "asosiy", "Kirish"); kir.type = "button";
    const xato = yarat("p", "kichik-matn markaz");
    kir.addEventListener("click", async () => {
      kir.disabled = true; xato.textContent = "";
      const { error } = await m.auth.signInWithPassword({ email: email.value.trim(), password: parol.value });
      if (error) { kir.disabled = false; xato.textContent = "Kirib bo'lmadi: email yoki parol noto'g'ri."; return; }
      adminniChiz();
    });
    const royxat = yarat("button", "ikkilamchi", "Hisobim yo'q — ro'yxatdan o'tish"); royxat.type = "button";
    royxat.addEventListener("click", async () => {
      if (parol.value.length < 8) { xato.textContent = "Parol kamida 8 belgidan iborat bo'lsin."; return; }
      royxat.disabled = true; xato.textContent = "";
      const { data, error } = await m.auth.signUp({
        email: email.value.trim(), password: parol.value,
        options: { emailRedirectTo: SAYT_MANZILI + "#admin" },
      });
      royxat.disabled = false;
      if (error) { xato.textContent = "Ro'yxatdan o'tib bo'lmadi: " + error.message; return; }
      if (data.session) { adminniChiz(); return; }
      xato.textContent = "Emailingizga tasdiqlash xati yuborildi. Xatdagi havolani bosing, so'ng shu sahifada «Kirish»ni bosing.";
    });
    forma.append(email, parol, kir, royxat, xato);
    s.appendChild(forma);
    return;
  }

  const yuqori = yarat("div", "admin-yuqori");
  yuqori.appendChild(yarat("span", "kichik-matn", foydalanuvchi.email));
  const chiq = yarat("button", "filtr", "Chiqish"); chiq.type = "button";
  chiq.addEventListener("click", async () => { await m.auth.signOut(); adminniChiz(); });
  yuqori.appendChild(chiq);
  s.appendChild(yuqori);
  if (typeof statistikaPaneli === "function") s.appendChild(statistikaPaneli(m));
  // Yon paneldagi 💬 fikrlar va 👍/👎 baholar (oxirgilari)
  if (typeof adminSavolShikoyatlari === "function") s.appendChild(adminSavolShikoyatlari(m));
  const fikrQuti = yarat("details", "admin-fikrlar"); s.appendChild(fikrQuti);
  (async () => {
    const [{ data: fikrlar }, { data: baholar }] = await Promise.all([
      m.from("fikrlar").select("yol,matn,vaqt").order("vaqt", { ascending: false }).limit(50),
      m.from("sahifa_baholari").select("yol,baho").limit(2000),
    ]);
    const jami = {};
    (baholar || []).forEach((b) => { const j = (jami[b.yol] = jami[b.yol] || [0, 0]); j[b.baho === 1 ? 0 : 1]++; });
    fikrQuti.appendChild(yarat("summary", "", `Fikrlar (${(fikrlar || []).length}) va baholar`));
    const bq = Object.entries(jami).sort((a, b) => b[1][0] + b[1][1] - a[1][0] - a[1][1]).slice(0, 15);
    if (bq.length) fikrQuti.appendChild(yarat("p", "kichik-matn", bq.map(([y, [h, y2]]) => `${y}: 👍${h} 👎${y2}`).join(" · ")));
    (fikrlar || []).forEach((f) => {
      const k = yarat("div", "admin-fikr");
      k.append(yarat("b", "", f.yol), document.createTextNode(" · " + new Date(f.vaqt).toLocaleString()), yarat("p", "", f.matn));
      fikrQuti.appendChild(k);
    });
  })().catch(() => {});

  const { data, error } = await m.from("takliflar").select("id,matn,muallif,asar,yuboruvchi_ism,yaratilgan")
    .eq("holat", "kutilmoqda").order("yaratilgan", { ascending: true }).limit(100);
  if (error) { s.appendChild(yarat("p", "bosh-holat", "Takliflarni yuklab bo'lmadi.")); return; }
  s.appendChild(yarat("p", "kichik-matn markaz", data.length ? `${data.length} ta taklif kutmoqda` : "Yangi taklif yo'q."));

  data.forEach((t) => {
    const k = yarat("article", "iqtibos-karta admin-taklif");
    const matn = yarat("textarea", "matn-maydon"); matn.rows = 3; matn.value = t.matn;
    const muallif = yarat("input", "matn-maydon bir-qator"); muallif.value = t.muallif;
    const asar = yarat("input", "matn-maydon bir-qator"); asar.value = t.asar || ""; asar.placeholder = "Asar (ixtiyoriy)";
    const meta = yarat("p", "kichik-matn", `Yubordi: ${t.yuboruvchi_ism || "nomsiz"} · ${new Date(t.yaratilgan).toLocaleDateString("uz")}` +
      (MUALLIFLAR[t.muallif] ? "" : " · muallif ro'yxatda yo'q") + (lentadaBormi(t.matn) ? " · lentada allaqachon bor!" : ""));
    const tugmalar = yarat("div", "amallar");
    const holatniYoz = async (holatNomi) => {
      tugmalar.querySelectorAll("button").forEach((b) => (b.disabled = true));
      const { error: e } = await m.from("takliflar").update({
        holat: holatNomi, matn: matn.value.trim(), muallif: muallif.value.trim(), asar: asar.value.trim() || null,
        korib_chiqilgan: new Date().toISOString(),
      }).eq("id", t.id);
      if (e) { meta.textContent = "Saqlanmadi: " + e.message; tugmalar.querySelectorAll("button").forEach((b) => (b.disabled = false)); return; }
      k.classList.add("korib-chiqildi");
      k.innerHTML = "";
      k.appendChild(yarat("p", "kichik-matn markaz", holatNomi === "tasdiqlandi" ? "✓ Tasdiqlandi — lentada ko'rinadi" : "✗ Rad etildi"));
      jamoaYuklanishi = null;   // lenta keyingi safar qayta yuklansin
    };
    const ha = yarat("button", "amal tanlangan", "✓ Tasdiqlash"); ha.type = "button"; ha.addEventListener("click", () => holatniYoz("tasdiqlandi"));
    const yoq = yarat("button", "amal", "✗ Rad etish"); yoq.type = "button"; yoq.addEventListener("click", () => holatniYoz("rad_etildi"));
    tugmalar.append(ha, yoq);
    k.append(matn, muallif, asar, meta, tugmalar);
    s.appendChild(k);
  });
}

