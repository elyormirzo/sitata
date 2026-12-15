// ===== KOMPYUTERDA CHAP TOMONDAGI MENYU =====
// Keng ekranda (1100px dan) chapda belgili doimiy menyu; telefonda ko'rinmaydi (u yerda «Menyu» tugmasi).

const YON_BELGI = (d) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
// Menyu bo'limlari — kompyuterdagi chap menyu ham, telefondagi «Menyu» ham shu ro'yxatdan quriladi.
// Yaqin sahifalar bitta band ostida, ichida tablar bilan (js/sahifalar.js — BOLIM_TABLARI):
//   Reyting = haftalik liga · umumiy · duel reytingi;  Do'stlar = kitobdoshlar · birga o'qish.
//   Karta yaratish — har bir iqtibosdagi tugma va bosh sahifadan.
const MENYU_GURUHLAR = [
  ["Iqtiboslar", [
    ["lenta", "Lenta", '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'],
    ["mualliflar", "Mualliflar", '<path d="M20 4C11 4 6 10 5 20M20 4c0 6-4 10-10 11M9 13h5"/>'],
  ]],
  ["O'yinlar", [
    ["kim-aytgan", "Kim aytgan?", '<path d="M7 7h4v4c0 3-1.5 5-4 6M15 7h4v4c0 3-1.5 5-4 6"/>'],
    ["viktorina", "Viktorina", '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>'],
    ["duellar", "Duel", '<circle cx="12" cy="12" r="7.4" fill="currentColor" fill-opacity=".1" stroke-width="1.3" stroke-opacity=".75"/><g transform="translate(12 12) rotate(-45)"><path d="M.3 -12.6 C-3.6 -10 -4 -5 -2.2 -1.6 L-.9 -2.4 L-1.6 .2 L0 1 C1.2 -.6 1.9 -3 1.8 -5.6 L.9 -5.2 L1.6 -7.6 C1.6 -9.6 1.1 -11.4 .3 -12.6Z" fill="currentColor" fill-opacity=".16" stroke-width="1.1"/><path d="M.3 -11.8 Q0 -2 0 9.8" stroke-width="1.05"/><path d="M0 -7.4 L-2.7 -9.2 M0 -4.2 L-2.8 -5.8" stroke-width=".65"/><path d="M-.8 9.4 L.8 9.4 L0 12.4Z" fill="currentColor" stroke="none"/></g><g transform="matrix(-1 0 0 1 24 0)"><g transform="translate(12 12) rotate(-45)"><path d="M.3 -12.6 C-3.6 -10 -4 -5 -2.2 -1.6 L-.9 -2.4 L-1.6 .2 L0 1 C1.2 -.6 1.9 -3 1.8 -5.6 L.9 -5.2 L1.6 -7.6 C1.6 -9.6 1.1 -11.4 .3 -12.6Z" fill="currentColor" fill-opacity=".16" stroke-width="1.1"/><path d="M.3 -11.8 Q0 -2 0 9.8" stroke-width="1.05"/><path d="M0 -7.4 L-2.7 -9.2 M0 -4.2 L-2.8 -5.8" stroke-width=".65"/><path d="M-.8 9.4 L.8 9.4 L0 12.4Z" fill="currentColor" stroke="none"/></g></g>'],
    ["reyting", "Reyting", '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>'],
  ]],
  ["Kitobxonlik", [
    ["javon", "Kitob javonim", '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>'],
    ["kitobdoshlar", "Do'stlar", '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c1.8.7 3 2.5 3.5 5.2"/>'],
    ["guruhlar", "Guruhlar", '<path d="M12 7V2.5l4 1.6-4 1.6M2 21h20M4 21v-9l8-5 8 5v9"/><path d="M10 21v-4h4v4M7.5 13.5h1M15.5 13.5h1"/>'],
  ]],
  ["", [
    ["profilim", "Profil", '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.4 4.2-7 8-7s7 2.6 8 7"/>'],
  ]],
];
const MENYU_PASTKI = [["#qoidalar", "Qanday o'ynash"], ["#haqida", "Loyiha haqida"], ["maxfiylik.html", "Maxfiylik"]];


function menyuBandi(yol, nom, d, sinf) {
  const a = document.createElement("a");
  a.href = "#" + yol; a.dataset.yol = yol; a.className = sinf;
  a.innerHTML = YON_BELGI(d);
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
  logo.innerHTML = '<span aria-hidden="true">“</span>sitata<span class="logo-uz">.uz</span>';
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
  pastki.appendChild(tilTanlagich("yonda"));
  nav.appendChild(pastki);
  document.body.appendChild(nav);
  document.body.classList.add("yon-menyuli");
}
yonMenyuniQur();

// ===== TELEFONDA PASTKI TAB PANEL (1100px gacha) =====
// To'rtta eng ko'p ishlatiladigan bo'lim + «Yana» — qolganlari (#menyu) pastdan chiqadigan varaqda.
const PASTKI_TABLAR = [["lenta", "Lenta"], ["kim-aytgan", "Kim aytgan?"], ["duellar", "Duel"], ["javon", "Javon"]];
const YANA_BELGI = '<circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/>';
function pastkiTabniQur() {
  if (document.querySelector(".pastki-tab")) return;
  const belgi = {};
  MENYU_GURUHLAR.forEach(([, b]) => b.forEach(([yol, , d]) => { belgi[yol] = d; }));
  const nav = document.createElement("nav");
  nav.className = "pastki-tab"; nav.setAttribute("aria-label", t("Bo'limlar"));
  PASTKI_TABLAR.forEach(([yol, nom]) => nav.appendChild(menyuBandi(yol, nom, belgi[yol], "pastki-band")));
  const yana = document.createElement("button");
  yana.type = "button"; yana.className = "pastki-band pastki-yana"; yana.setAttribute("aria-controls", "menyu"); yana.setAttribute("aria-expanded", "false");
  yana.innerHTML = YON_BELGI(YANA_BELGI);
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
