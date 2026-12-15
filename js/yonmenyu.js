// ===== KOMPYUTERDA CHAP TOMONDAGI MENYU =====
// Keng ekranda (1100px dan) chapda belgili doimiy menyu; telefonda ko'rinmaydi (u yerda «Menyu» tugmasi).

// Menyu bo'limlari — kompyuterdagi chap menyu ham, telefondagi «Menyu» ham shu ro'yxatdan quriladi.
// Yaqin sahifalar bitta band ostida, ichida tablar bilan (js/sahifalar.js — BOLIM_TABLARI):
//   Profil = profil · haftalik liga · umumiy reyting · daraja (asosiy menyuni soddalashtirish uchun);
//   Do'stlar = kitobdoshlar · birga o'qish. Duel reytingi — Duel sahifasida («Eng zo'rlari»).
//   Karta yaratish — har bir iqtibosdagi tugma va bosh sahifadan.
const MENYU_GURUHLAR = [   // [yo'l, nom, belgi (js/belgilar.js)]
  ["Iqtiboslar", [["lenta", "Lenta", "uy"], ["mualliflar", "Mualliflar", "pero"]]],
  ["O'yinlar", [["kim-aytgan", "Kim aytgan?", "tirnoq"], ["viktorina", "Viktorina", "chiroq"], ["duellar", "Duel", "qilich"]]],
  ["Kitobxonlik", [["javon", "Kitob javonim", "kitob"], ["kitobdoshlar", "Do'stlar", "odamlar"], ["guruhlar", "Guruhlar", "maktab"]]],
  ["", [["profilim", "Profil", "odam"]]],
];
const MENYU_PASTKI = [["#qoidalar", "Qanday o'ynash"], ["#haqida", "Loyiha haqida"], ["maxfiylik.html", "Maxfiylik"]];


function menyuBandi(yol, nom, d, sinf) {
  const a = document.createElement("a");
  a.href = "#" + yol; a.dataset.yol = yol; a.className = sinf;
  a.innerHTML = ikonka(d);
  const s = document.createElement("span"); s.textContent = t(nom); a.appendChild(s);
  return a;
}

// Telefondagi «Menyu» ochiladigan oynasi: bo'limlar guruhlab, ikki ustunli belgili katakchalar
function telMenyusiniQur() {
  const menyu = document.getElementById("menyu");
  if (!menyu || menyu.dataset.quruldi) return;
  menyu.dataset.quruldi = "1";
  [...menyu.children].forEach((el) => { if (el.id !== "menyuTil") el.remove(); });
  MENYU_GURUHLAR.forEach(([sarlavha, bandlar]) => {
    if (sarlavha) { const h = document.createElement("p"); h.className = "menyu-sarlavha"; h.textContent = t(sarlavha); menyu.appendChild(h); }
    const set = document.createElement("div"); set.className = "menyu-tor" + (sarlavha ? "" : " menyu-tor-bir");
    bandlar.forEach(([yol, nom, d]) => set.appendChild(menyuBandi(yol, nom, d, "menyu-band")));
    menyu.appendChild(set);
  });
  const pastki = document.createElement("div"); pastki.className = "menyu-pastki";
  [["#bosh", "Barcha bo'limlar"], ...MENYU_PASTKI].forEach(([h, matn]) => {
    const a = document.createElement("a"); a.href = h; a.textContent = t(matn);
    if (h.startsWith("#")) a.dataset.yol = h.slice(1);
    pastki.appendChild(a);
  });
  menyu.appendChild(pastki);
}
telMenyusiniQur();

function yonMenyuniQur() {
  if (document.querySelector(".yon-menyu")) return;
  const nav = document.createElement("nav");
  nav.className = "yon-menyu"; nav.setAttribute("aria-label", t("Bo'limlar"));
  const logo = document.createElement("a"); logo.className = "yon-logo"; logo.href = "#lenta";
  logo.innerHTML = '<span class="logo-belgi" aria-hidden="true"></span>sitata<span class="logo-uz">.uz</span>';
  nav.appendChild(logo);
  MENYU_GURUHLAR.forEach(([sarlavha, bandlar]) => {
    const g = document.createElement("div"); g.className = "yon-guruh" + (sarlavha ? "" : " yon-guruh-yakka");
    if (sarlavha) { const h = document.createElement("p"); h.className = "yon-sarlavha"; h.textContent = t(sarlavha); g.appendChild(h); }
    bandlar.forEach(([yol, nom, d]) => g.appendChild(menyuBandi(yol, nom, d, "yon-band")));
    nav.appendChild(g);
  });
  const pastki = document.createElement("div"); pastki.className = "yon-pastki";
  MENYU_PASTKI.forEach(([h, matn]) => {
    const a = document.createElement("a"); a.href = h; a.textContent = t(matn); pastki.appendChild(a);
  });
  nav.appendChild(pastki);
  document.body.appendChild(nav);
  document.body.classList.add("yon-menyuli");
}
yonMenyuniQur();

// ===== TELEFONDA PASTKI TAB PANEL (1100px gacha) =====
// To'rtta eng ko'p ishlatiladigan bo'lim + «Yana» — qolganlari (#menyu) pastdan chiqadigan varaqda.
const PASTKI_TABLAR = [["lenta", "Lenta"], ["kim-aytgan", "Kim aytgan?"], ["duellar", "Duel"], ["javon", "Javon"]];
function pastkiTabniQur() {
  if (document.querySelector(".pastki-tab")) return;
  const belgi = {};
  MENYU_GURUHLAR.forEach(([, b]) => b.forEach(([yol, , d]) => { belgi[yol] = d; }));
  const nav = document.createElement("nav");
  nav.className = "pastki-tab"; nav.setAttribute("aria-label", t("Bo'limlar"));
  PASTKI_TABLAR.forEach(([yol, nom]) => nav.appendChild(menyuBandi(yol, nom, belgi[yol], "pastki-band")));
  const yana = document.createElement("button");
  yana.type = "button"; yana.className = "pastki-band pastki-yana"; yana.setAttribute("aria-controls", "menyu"); yana.setAttribute("aria-expanded", "false");
  yana.innerHTML = ikonka("nuqtalar");
  const s = document.createElement("span"); s.textContent = t("Yana"); yana.appendChild(s);
  const menyu = document.getElementById("menyu"), tugma = document.getElementById("menyuTugma");
  yana.addEventListener("click", (e) => { e.stopPropagation(); if (tugma) tugma.click(); });
  if (menyu) {
    document.body.appendChild(menyu);   // shisha panel ichida «fixed» buziladi — varaq body'ga ko'chiriladi
    const fon = document.createElement("div"); fon.className = "varaq-fon"; fon.setAttribute("aria-hidden", "true");
    document.body.appendChild(fon);   // bosilsa — hujjatdagi umumiy ishlovchi menyuni yopadi, ostidagi havola bosilmaydi
    new MutationObserver(() => {
      const ochiq = !menyu.classList.contains("yashirin");
      yana.setAttribute("aria-expanded", String(ochiq)); yana.classList.toggle("ochiq", ochiq);
      document.body.classList.toggle("varaq-ochiq", ochiq);
    }).observe(menyu, { attributes: true, attributeFilter: ["class"] });
  }
  nav.appendChild(yana);
  document.body.appendChild(nav);
  document.body.classList.add("pastki-tabli");
}
pastkiTabniQur();
