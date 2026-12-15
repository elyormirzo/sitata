// ===== STATISTIKA =====
// 1) Tashriflar: har sahifa ochilganda bazaga «bu brauzer bugun shu bo'limni ko'rdi» yoziladi (supabase/statistika.sql — tashrif_yoz).
//    Mehmon — brauzerdagi tasodifiy id (ism, email, IP yozilmaydi). Kuniga birinchi ochilishda — qayerdan kelgani (manba).
// 2) Admin paneli: #admin → «📊 Statistika» (statistikaPaneli) — kunlik mehmonlar, bo'limlar, manbalar, o'yinlar.

const MEHMON_ID = (() => {
  try {
    let id = localStorage.getItem("sitataMehmon");
    if (!/^[a-z0-9]{12,32}$/.test(id || "")) {
      id = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => (b % 36).toString(36)).join("") + Date.now().toString(36);
      id = id.slice(0, 24);
      localStorage.setItem("sitataMehmon", id);
    }
    return id;
  } catch (e) { return null; }   // xotira yo'q (yashirin rejim) — yozmaymiz
})();

// Qayerdan keldi: ?manba=… / ?utm_source=… → ilova (o'rnatilgan PWA) → oldingi sayt (referrer) → to'g'ridan-to'g'ri (null)
function tashrifManbasi() {
  const p = new URLSearchParams(location.search);
  const belgi = (p.get("manba") || p.get("utm_source") || "").toLowerCase().replace(/[^a-z0-9.-]/g, "").slice(0, 40);
  if (belgi) return belgi;
  if (window.matchMedia && matchMedia("(display-mode: standalone)").matches) return "ilova";
  let host = "";
  try { host = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : ""; } catch (e) {}
  if (!host || host === location.hostname) return null;
  if (/(^|\.)(t\.me|telegram\.org|telegram\.me)$/.test(host)) return "telegram";
  if (/(^|\.)google\./.test(host)) return "google";
  if (/(^|\.)yandex\./.test(host) || host === "ya.ru") return "yandex";
  if (/instagram\.com$/.test(host)) return "instagram";
  if (/(facebook\.com|fb\.com)$/.test(host)) return "facebook";
  if (/(youtube\.com|youtu\.be)$/.test(host)) return "youtube";
  return host.replace(/[^a-z0-9.-]/g, "").slice(0, 40);
}

const tashrifOxirgi = {};   // bir bo'limni 30 soniya ichida qayta yozmaslik
async function tashrifYoz(bolim) {
  if (!BAZA_YOQIQ || !MEHMON_ID || SINOV || navigator.webdriver) return;
  bolim = String(bolim || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 24);
  if (!bolim || Date.now() - (tashrifOxirgi[bolim] || 0) < 30000) return;
  tashrifOxirgi[bolim] = Date.now();
  const yubor = async (b, manba) => {
    let token = SUPABASE_KALIT;
    try { if (mijoz) { const { data } = await mijoz.auth.getSession(); if (data && data.session) token = data.session.access_token; } } catch (e) {}
    return fetch(SUPABASE_URL + "/rest/v1/rpc/tashrif_yoz", {
      method: "POST", keepalive: true,
      headers: { apikey: SUPABASE_KALIT, Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({ p_mehmon: MEHMON_ID, p_bolim: b, p_til: TIL, p_manba: manba || null }),
    }).catch(() => {});
  };
  // Kuniga birinchi marta — «_kirish» (manba va til shu yozuvda)
  const bugun = new Date(Date.now() + 5 * 3600 * 1000).toISOString().slice(0, 10);
  let oxirgiKun = null;
  try { oxirgiKun = sessionStorage.getItem("sitataKirishKuni"); } catch (e) {}
  if (oxirgiKun !== bugun) {
    try { sessionStorage.setItem("sitataKirishKuni", bugun); } catch (e) {}
    await yubor("_kirish", tashrifManbasi());
  }
  yubor(bolim);
}

// ---------- Admin: statistika paneli ----------
const BOLIM_NOMLARI = {
  lenta: "Lenta", "kim-aytgan": "Kim aytgan?", viktorina: "Viktorina", duellar: "Duel", reyting: "Reyting", liga: "Haftalik liga",
  mualliflar: "Mualliflar", muallif: "Muallif sahifasi (saytda)", "muallif-sahifa": "Muallif sahifasi (Google uchun)", karta: "Karta yaratish",
  javon: "Kitob javonim", kitobdoshlar: "Kitobdoshlar", birga: "Birga o'qish", guruhlar: "Guruhlar", profil: "Profil", daraja: "Daraja",
  bosh: "Barcha bo'limlar", xulosa: "Yillik xulosa", qoidalar: "Qanday o'ynash", haqida: "Loyiha haqida", admin: "Admin",
};
const MANBA_NOMLARI = { togri: "To'g'ridan-to'g'ri", telegram: "Telegram", google: "Google", yandex: "Yandex", ilova: "O'rnatilgan ilova", instagram: "Instagram", facebook: "Facebook", youtube: "YouTube" };

function statistikaPaneli(m) {
  const q = yarat("section", "stat-panel");
  q.appendChild(yarat("h3", "bolim-sarlavha", "📊 Statistika"));
  const davrlar = yarat("div", "filtrlar markaz-flex");
  const ichi = yarat("div", "");
  q.append(davrlar, ichi);
  let tanlangan = 30;
  [[7, "7 kun"], [30, "30 kun"], [90, "90 kun"]].forEach(([k, nom]) => {
    const b = yarat("button", "filtr" + (k === tanlangan ? " faol" : ""), nom); b.type = "button";
    b.addEventListener("click", () => { tanlangan = k; davrlar.querySelectorAll(".filtr").forEach((x) => x.classList.toggle("faol", x === b)); yukla(); });
    davrlar.appendChild(b);
  });
  const yukla = async () => {
    ichi.innerHTML = ""; ichi.appendChild(yarat("p", "bosh-holat", "Yuklanmoqda…"));
    const { data: d, error } = await m.rpc("statistika", { p_kun: tanlangan });
    ichi.innerHTML = "";
    if (error || !d) { ichi.appendChild(yarat("p", "bosh-holat", "Statistikani yuklab bo'lmadi.")); return; }
    statistikaniChiz(ichi, d);
  };
  yukla();
  return q;
}

const sonMatni = (n) => Number(n || 0).toLocaleString("uz-UZ").replace(/,/g, " ");
const kunQisqa = (s) => { const [, oy, kun] = s.split("-"); return `${Number(kun)}.${oy}`; };

function statistikaniChiz(ichi, d) {
  const k = d.kunlik || [];
  const yig = (f, n) => k.slice(-n).reduce((s, x) => s + (x[f] || 0), 0);
  const q = d.qaytish || {};

  // Asosiy ko'rsatkichlar
  const plitalar = yarat("div", "stat-plitalar");
  const plita = (son, nom, izoh) => { const p = yarat("div", "stat-plita"); p.append(yarat("b", "", son), yarat("span", "", nom)); if (izoh) p.appendChild(yarat("small", "", izoh)); return p; };
  plitalar.append(
    plita(sonMatni(d.davr.bugun), "bugun mehmon"),
    plita(sonMatni(d.davr.hafta), "7 kunda mehmon", `${sonMatni(d.davr.hafta_profil)} tasi profil bilan`),
    plita(sonMatni(d.davr.oy), "30 kunda mehmon"),
    plita(q.jami ? Math.round((100 * q.qaytdi) / q.jami) + "%" : "—", "qaytib keladi", q.jami ? `yangi kelgan ${q.jami} kishidan ${q.qaytdi} tasi bir hafta ichida qaytdi` : "hali ma'lumot yetarli emas"),
  );
  ichi.appendChild(plitalar);

  // Kunlik mehmonlar — ustunli grafik
  ichi.appendChild(yarat("h4", "stat-sarlavha", "Kunlik mehmonlar"));
  ichi.appendChild(ustunliGrafik(k, "mehmonlar", "yangi"));

  // O'yinlar va faollik (tanlangan davr bo'yicha jami)
  const n = k.length;
  const jadval = [
    ["Yangi mehmonlar", yig("yangi", n)], ["Yangi profillar", yig("yangi_profillar", n)],
    ["«Kim aytgan?» o'yinlari", yig("kim_aytgan", n)], ["Viktorinalar", yig("viktorina", n)],
    ["Onlayn duellar (odam bilan)", yig("duel", n)], ["Bot bilan duellar", yig("bot_duel", n)],
    ["Navbatli duel chaqiruvlari", yig("navbatli_duel", n)], ["Telegram guruhlarida javoblar", yig("tg_javoblar", n)],
  ];
  ichi.appendChild(yarat("h4", "stat-sarlavha", `Faollik — ${n} kunda`));
  ichi.appendChild(stat_ro_yxat(jadval));

  // Bo'limlar va manbalar — gorizontal ustunlar
  const ikki = yarat("div", "stat-ikki");
  const b1 = yarat("div", ""), b2 = yarat("div", "");
  b1.append(yarat("h4", "stat-sarlavha", "Bo'limlar — 7 kunda necha kishi ochdi"),
    gorizontalUstunlar((d.bolimlar || []).slice(0, 15).map((x) => [BOLIM_NOMLARI[x.bolim] || x.bolim, x.mehmonlar, `${sonMatni(x.korishlar)} marta ochilgan`])));
  b2.append(yarat("h4", "stat-sarlavha", "Qayerdan kelishdi — 30 kun"),
    gorizontalUstunlar((d.manbalar || []).map((x) => [MANBA_NOMLARI[x.manba] || x.manba, x.mehmonlar])));
  const tillar = Object.entries(d.tillar || {}).sort((a, b) => b[1] - a[1]);
  if (tillar.length) b2.append(yarat("h4", "stat-sarlavha", "Sayt tili — 7 kun"),
    gorizontalUstunlar(tillar.map(([til, s]) => [{ uz: "O'zbekcha", ru: "Ruscha", en: "Inglizcha" }[til] || til, s])));
  ikki.append(b1, b2);
  ichi.appendChild(ikki);

  // Umumiy
  const j = d.jami || {};
  ichi.appendChild(yarat("h4", "stat-sarlavha", "Jami"));
  ichi.appendChild(stat_ro_yxat([
    ["Profillar", j.profillar], ["Push-eslatmaga obunalar", j.push], ["Telegram ulaganlar", j.telegram],
    ["Botli Telegram guruhlar", j.tg_guruhlar], ["Javondagi kitoblar", j.javon], ["Kitobdoshlik juftlari", j.kitobdoshlik], ["Sinf va guruhlar", j.guruhlar],
  ]));

  // Jadval ko'rinishi (grafik o'rniga raqamlar)
  const det = yarat("details", "stat-jadval");
  det.appendChild(yarat("summary", "", "Kunlik jadval"));
  const t = yarat("table", "");
  t.innerHTML = "<thead><tr><th>Kun</th><th>Mehmon</th><th>Yangi</th><th>Profil</th><th>Kim aytgan?</th><th>Viktorina</th><th>Duel</th><th>Bot</th></tr></thead>";
  const tb = yarat("tbody", "");
  k.slice().reverse().forEach((x) => {
    const tr = yarat("tr", "");
    [kunQisqa(x.kun), x.mehmonlar, x.yangi, x.profillar, x.kim_aytgan, x.viktorina, x.duel, x.bot_duel].forEach((v) => tr.appendChild(yarat("td", "", String(v))));
    tb.appendChild(tr);
  });
  t.appendChild(tb); det.appendChild(t);
  ichi.appendChild(det);
  ichi.appendChild(yarat("p", "kichik-matn", "Mehmon — bitta brauzer (ism, email yoki IP yozilmaydi). Statistika yig'ish shu versiyadan boshlandi, oldingi kunlarda mehmonlar 0 ko'rinadi."));
}

function stat_ro_yxat(qatorlar) {
  const r = yarat("div", "stat-royxat");
  qatorlar.forEach(([nom, son]) => { const q = yarat("div", ""); q.append(yarat("span", "", nom), yarat("b", "", sonMatni(son))); r.appendChild(q); });
  return r;
}

// Bitta seriya: kunlik mehmonlar (ustun), ichida yangi mehmonlar ulushi to'qroq. Ustunga olib borilsa — aniq son.
function ustunliGrafik(k, asosiy, ichki) {
  const quti = yarat("div", "stat-grafik");
  const max = Math.max(1, ...k.map((x) => x[asosiy]));
  const W = 720, H = 180, P = 24, kenglik = (W - P) / k.length, ustun = Math.max(2, Math.min(18, kenglik - 2));
  const y = (v) => H - 20 - (v / max) * (H - 36);
  let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Kunlik mehmonlar">`;
  [0, 0.5, 1].forEach((f) => { const v = Math.round(max * f), yy = y(v); svg += `<line x1="${P}" x2="${W}" y1="${yy}" y2="${yy}" class="stat-chiziq"/><text x="${P - 4}" y="${yy + 4}" text-anchor="end" class="stat-oq">${v}</text>`; });
  k.forEach((x, i) => {
    const cx = P + i * kenglik + kenglik / 2, a = x[asosiy], b = Math.min(x[ichki], a);
    const h = H - 20 - y(a), hb = H - 20 - y(b);
    svg += `<g class="stat-ustun" data-i="${i}"><rect x="${cx - kenglik / 2}" y="0" width="${kenglik}" height="${H}" fill="transparent"/>`;
    if (a) svg += `<rect x="${cx - ustun / 2}" y="${y(a)}" width="${ustun}" height="${h}" rx="${Math.min(4, ustun / 2)}" class="stat-ustun-asosiy"/>`;
    if (b) svg += `<rect x="${cx - ustun / 2}" y="${y(b)}" width="${ustun}" height="${hb}" class="stat-ustun-ichki"/>`;
    const qadam = Math.ceil(k.length / 8);
    if (i % qadam === 0 || (i === k.length - 1 && i % qadam > qadam / 2)) svg += `<text x="${cx}" y="${H - 4}" text-anchor="middle" class="stat-oq">${kunQisqa(x.kun)}</text>`;
    svg += "</g>";
  });
  svg += "</svg>";
  quti.innerHTML = svg;
  const izoh = yarat("div", "stat-izoh yashirin"); quti.appendChild(izoh);
  const legend = yarat("p", "stat-legend");
  legend.innerHTML = '<span class="stat-belgi stat-belgi-hammasi"></span>Barcha mehmonlar <span class="stat-belgi"></span>Shundan yangilari';
  quti.appendChild(legend);
  quti.querySelectorAll(".stat-ustun").forEach((g) => {
    const x = k[Number(g.dataset.i)];
    const kor = () => {
      izoh.textContent = `${kunQisqa(x.kun)}: ${x.mehmonlar} mehmon · ${x.yangi} yangi · ${x.profillar} profil bilan`;
      izoh.classList.remove("yashirin");
      g.classList.add("faol");
    };
    g.addEventListener("mouseenter", kor); g.addEventListener("click", kor);
    g.addEventListener("mouseleave", () => { izoh.classList.add("yashirin"); g.classList.remove("faol"); });
  });
  return quti;
}

function gorizontalUstunlar(qatorlar) {
  const r = yarat("div", "stat-gorizontal");
  if (!qatorlar.length) { r.appendChild(yarat("p", "kichik-matn", "Hali ma'lumot yo'q.")); return r; }
  const max = Math.max(1, ...qatorlar.map((x) => x[1]));
  qatorlar.forEach(([nom, son, izoh]) => {
    const q = yarat("div", "stat-gq");
    if (izoh) q.title = izoh;
    const chiziq = yarat("span", "stat-gq-chiziq"); chiziq.style.width = Math.max(2, (100 * son) / max) + "%";
    const yol = yarat("span", "stat-gq-yol"); yol.appendChild(chiziq);
    q.append(yarat("span", "stat-gq-nom", nom), yol, yarat("b", "", sonMatni(son)));
    r.appendChild(q);
  });
  return r;
}
