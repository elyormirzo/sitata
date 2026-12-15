// ===== YON PANEL: har sahifada chetda qotib turadi =====
// Tinglash (mini-pleyer: pauza, oldinga/orqaga, tezlik) · tasodifiy iqtibos · foydali/yoqmadi · fikr ·
// Telegram · ulashish · saqlash (soni ko'rinadi) · «Ko'proq»: matn o'lchami, havola, chop etish, saqlanganlar · yuqoriga.
// Kompyuterda — kontent ustunining chap yonida; telefonda — ekranning chap chetida yig'ilgan til.
// Baza: sahifa_baholari, fikrlar — supabase/panel.sql. Saqlanganlar va matn o'lchami — shu brauzerda (localStorage).

const PIKON = {};
["quloqchin", "pauza", "ijro", "toxtat", "oldinga", "orqaga", "uchqun", "yoqdi", "yoqmadi", "gap", "tgSamolyot", "ulash", "xatcho", "xatchoT",
  "nuqtalar", "matnOlcham", "yuqoriga", "havola", "chop", "yopish", "karta", "pero"].forEach((k) => { PIKON[k] = ikonka(k, 20, 1.8); });

// Joriy sahifa kaliti: #lenta, #muallif/alisher-navoiy, ...
const panelYoli = () => (location.hash.split("?")[0] || "#lenta").slice(0, 120);
const panelSarlavha = () => (document.title || "sitata.uz").replace(/\s+/g, " ").trim();
const panelHavola = () => location.origin + location.pathname + (location.search || "") + location.hash;

// ---------- Saqlanganlar (shu brauzerda) ----------
const SAQLANGAN_KALIT = "sitataSaqlangan";
function saqlanganlar() {
  try { const r = JSON.parse(localStorage.getItem(SAQLANGAN_KALIT) || "[]"); return Array.isArray(r) ? r : []; } catch (e) { return []; }
}
function saqlanganlarniYoz(r) { try { localStorage.setItem(SAQLANGAN_KALIT, JSON.stringify(r.slice(0, 100))); } catch (e) {} }

// ---------- Kichik oyna (modal) ----------
function panelOynasi(sarlavha) {
  const fon = yarat("div", "panel-oyna"); fon.setAttribute("role", "dialog"); fon.setAttribute("aria-modal", "true"); fon.setAttribute("aria-label", sarlavha);
  const quti = yarat("div", "panel-oyna-quti");
  const bosh = yarat("div", "panel-oyna-bosh");
  bosh.appendChild(yarat("b", "", sarlavha));
  const yop = yarat("button", "panel-oyna-yop"); yop.innerHTML = ikonka("yopish", 18, 2); yop.type = "button"; yop.setAttribute("aria-label", "Yopish");
  bosh.appendChild(yop);
  const ichi = yarat("div", "panel-oyna-ichi");
  quti.append(bosh, ichi); fon.appendChild(quti);
  const ket = () => { fon.remove(); document.removeEventListener("keydown", tugma); window.removeEventListener("hashchange", ket); };
  const tugma = (e) => { if (e.key === "Escape") ket(); };
  yop.addEventListener("click", ket);
  fon.addEventListener("click", (e) => { if (e.target === fon) ket(); });
  document.addEventListener("keydown", tugma);
  window.addEventListener("hashchange", ket);
  document.body.appendChild(fon);
  setTimeout(() => yop.focus(), 0);
  return { ichi, ket };
}

// ---------- ✦ Tasodifiy iqtibos ----------
function tasodifiyIqtibos() {
  const r = typeof ochiqIqtiboslar === "function" ? ochiqIqtiboslar() : IQTIBOSLAR;
  if (!r.length) return;
  const { ichi, ket } = panelOynasi(t("Tasodifiy iqtibos"));
  let oldingi = null;
  const chiz = () => {
    let iq; do { iq = r[Math.floor(Math.random() * r.length)]; } while (r.length > 1 && iq === oldingi);
    oldingi = iq;
    ichi.innerHTML = "";
    ichi.appendChild(yarat("blockquote", "panel-iqtibos", "«" + iqtibosMatni(iq) + "»"));
    const kim = yarat("p", "panel-muallif");
    kim.appendChild(havola("#muallif/" + muallifSlug(iq.muallif), "", "— " + muallifNomi(iq.muallif)));
    const asar = asarNomi(iq); if (asar) kim.appendChild(yarat("span", "", ", " + (/^[«"“]/.test(asar) ? asar : "«" + asar + "»")));
    ichi.appendChild(kim);
    const matn = "«" + iqtibosMatni(iq) + "» — " + muallifNomi(iq.muallif);
    const amallar = yarat("div", "panel-iq-amallar");
    const amal = (ik, nom, fn) => { const b = yarat("button", "panel-iq-amal"); b.type = "button"; b.innerHTML = ikonka(ik, 18, 1.9) + `<span>${t(nom)}</span>`; b.addEventListener("click", () => fn(b)); return b; };
    amallar.append(
      amal("havola", "Nusxa", async (b) => { const ok = await nusxaOl(matn + "\nsitata.uz"); b.querySelector("span").textContent = t(ok ? "Nusxalandi ✓" : "Nusxa olinmadi"); }),
      amal("tgSamolyot", "Telegram", () => window.open("https://t.me/share/url?url=" + encodeURIComponent(SAYT_MANZILI || location.origin) + "&text=" + encodeURIComponent(matn), "_blank", "noopener")),
      amal("karta", "Karta", () => { ket(); location.hash = "#karta/" + iqKalit(iq); }),
      amal("pero", "Muallif", () => { ket(); location.hash = "#muallif/" + muallifSlug(iq.muallif); }));
    ichi.appendChild(amallar);
    const yana = yarat("button", "asosiy panel-yana"); yana.type = "button";
    yana.innerHTML = ikonka("uchqun", 18) + `<span>${t("Yana bittasi")}</span>`;
    yana.addEventListener("click", chiz);
    ichi.appendChild(yana);
    ichi.appendChild(yarat("p", "panel-maslahat", t("Maslahat: probel yoki → tugmasi — keyingi iqtibos")));
  };
  const klav = (e) => { if (!document.body.contains(ichi)) { document.removeEventListener("keydown", klav); return; }
    if ((e.key === " " || e.key === "ArrowRight") && !/input|textarea/i.test(e.target.tagName)) { e.preventDefault(); chiz(); } };
  document.addEventListener("keydown", klav);
  chiz();
}

// ---------- 🎧 Sahifani ovoz chiqarib o'qish ----------
let panelOvoz = null;
function sahifaMatni() {
  const ilova = document.querySelector(".ilova");
  if (!ilova) return "";
  const nusxa = ilova.cloneNode(true);
  // Yashirin bo'limlar, menyu, tugmalar va formalar o'qilmaydi
  nusxa.querySelectorAll(".yashirin, nav, .yuqori, .menyu, button, input, textarea, select, script, style, svg, .lenta-plyus, [aria-hidden=true]").forEach((e) => e.remove());
  return (nusxa.innerText || nusxa.textContent || "").replace(/\s+/g, " ").trim().slice(0, 6000);
}
// Gaplar navbat bilan o'qiladi — shunda pauza, oldinga/orqaga va tezlikni o'zgartirish mumkin
const OVOZ = { bolaklar: [], i: 0, tezlik: 1, pauza: false, tugma: null, pleyer: null };
function ovozTezligi() { try { return parseFloat(localStorage.getItem("sitataOvozTezligi")) || 1; } catch (e) { return 1; } }
function ovozIjro() {
  const ss = window.speechSynthesis;
  ss.cancel();
  if (OVOZ.i >= OVOZ.bolaklar.length) { ovozTugat(); return; }
  const lang = { uz: "uz-UZ", ru: "ru-RU", en: "en-US" }[TIL] || "uz-UZ";
  const ovozlar = ss.getVoices();
  const ovoz = ovozlar.find((v) => v.lang && v.lang.toLowerCase().startsWith(TIL)) || (TIL === "uz" ? ovozlar.find((v) => /^tr/i.test(v.lang)) : null);
  const u = new SpeechSynthesisUtterance(OVOZ.bolaklar[OVOZ.i]);
  u.lang = ovoz ? ovoz.lang : lang; if (ovoz) u.voice = ovoz; u.rate = OVOZ.tezlik;
  const shu = OVOZ.i;
  u.onend = () => { if (OVOZ.pauza || shu !== OVOZ.i || !OVOZ.bolaklar.length) return; OVOZ.i++; ovozIjro(); };
  ss.speak(u); OVOZ.pauza = false; pleyerniChiz();
}
function tinglash(tugma) {
  if (OVOZ.bolaklar.length) { ovozTugat(); return; }
  const matn = sahifaMatni();
  if (!matn) return;
  const ovozlar = window.speechSynthesis.getVoices();
  if (TIL === "uz" && !ovozlar.some((v) => /^uz/i.test(v.lang))) qisqaXabar(t("Qurilmangizda o'zbekcha ovoz yo'q — matn boshqa ovozda o'qiladi."));
  OVOZ.bolaklar = (matn.match(/[^.!?…]+[.!?…]*/g) || [matn]).map((b) => b.trim()).filter((b) => b.length > 1);
  OVOZ.i = 0; OVOZ.tezlik = ovozTezligi(); OVOZ.tugma = tugma;
  pleyerniQur(); ovozIjro();
}
function ovozTugat() {
  OVOZ.bolaklar = []; OVOZ.i = 0; OVOZ.pauza = false;
  if (window.speechSynthesis) window.speechSynthesis.cancel();
  if (OVOZ.pleyer) { OVOZ.pleyer.remove(); OVOZ.pleyer = null; } document.body.classList.remove("ovoz-faol");
  if (OVOZ.tugma) panelOvozHolati(OVOZ.tugma);
}
function pleyerniQur() {
  if (OVOZ.pleyer) return;
  const p = yarat("div", "ovoz-pleyer"); p.setAttribute("role", "region"); p.setAttribute("aria-label", t("Sahifani tinglash"));
  const tb = (ik, nom, fn, sinf) => { const b = yarat("button", "ovoz-tugma" + (sinf ? " " + sinf : "")); b.type = "button"; b.innerHTML = PIKON[ik]; b.setAttribute("aria-label", t(nom)); b.title = t(nom); b.addEventListener("click", fn); return b; };
  const holat = yarat("div", "ovoz-holat");
  holat.append(yarat("b", "", t("Tinglanmoqda")), yarat("small", "ovoz-son", ""));
  const chiziq = yarat("div", "ovoz-chiziq"); chiziq.appendChild(yarat("i"));
  holat.appendChild(chiziq);
  const orqa = tb("orqaga", "Oldingi gap", () => { OVOZ.i = Math.max(0, OVOZ.i - 1); ovozIjro(); });
  const ijro = tb("pauza", "Pauza", () => {
    const ss = window.speechSynthesis;
    if (OVOZ.pauza) ovozIjro();                       // davom (shu gapdan qayta — pause/resume ba'zi brauzerlarda ishonchsiz)
    else { OVOZ.pauza = true; ss.cancel(); pleyerniChiz(); }
  }, "ovoz-ijro");
  const old = tb("oldinga", "Keyingi gap", () => { OVOZ.i = Math.min(OVOZ.bolaklar.length, OVOZ.i + 1); ovozIjro(); });
  const tez = yarat("button", "ovoz-tezlik"); tez.type = "button"; tez.setAttribute("aria-label", t("Tezlik"));
  tez.addEventListener("click", () => {
    const qator = [1, 1.25, 1.5, 0.75]; OVOZ.tezlik = qator[(qator.indexOf(OVOZ.tezlik) + 1) % qator.length];
    try { localStorage.setItem("sitataOvozTezligi", OVOZ.tezlik); } catch (e) {}
    if (!OVOZ.pauza) ovozIjro(); else pleyerniChiz();
  });
  const yop = tb("yopish", "To'xtatish", ovozTugat, "ovoz-yop");
  p.append(holat, orqa, ijro, old, tez, yop);
  document.body.appendChild(p); OVOZ.pleyer = p; document.body.classList.add("ovoz-faol");
  requestAnimationFrame(() => p.classList.add("korin"));
}
function pleyerniChiz() {
  const p = OVOZ.pleyer; if (!p) return;
  const n = OVOZ.bolaklar.length, i = Math.min(OVOZ.i + 1, n);
  p.querySelector(".ovoz-son").textContent = `${i} / ${n}`;
  p.querySelector(".ovoz-chiziq i").style.width = (n ? (i / n) * 100 : 0) + "%";
  p.querySelector(".ovoz-holat b").textContent = t(OVOZ.pauza ? "To'xtatildi" : "Tinglanmoqda");
  const ijro = p.querySelector(".ovoz-ijro"); ijro.innerHTML = OVOZ.pauza ? PIKON.ijro : PIKON.pauza;
  ijro.setAttribute("aria-label", t(OVOZ.pauza ? "Davom etish" : "Pauza"));
  p.querySelector(".ovoz-tezlik").textContent = String(OVOZ.tezlik).replace(".", ",") + "×";
  if (OVOZ.tugma) panelOvozHolati(OVOZ.tugma);
}
function panelOvozHolati(tugma) {
  const faol = OVOZ.bolaklar.length > 0;
  tugma.innerHTML = faol ? PIKON.toxtat : PIKON.quloqchin;
  tugma.classList.toggle("faol", faol);
  const nom = t(faol ? "To'xtatish" : "Sahifani tinglash");
  tugma.setAttribute("aria-label", nom); tugma.dataset.nom = nom;
}

// ---------- 👍/👎 Sahifa bahosi ----------
let panelBaho = 0;
async function bahoniYukla(yoqdi, yoqmadi) {
  panelBaho = 0; bahoniChiz(yoqdi, yoqmadi);
  if (!BAZA_YOQIQ || !mening) return;
  const yol = panelYoli();
  try {
    const m = await mijozOl();
    const { data } = await m.from("sahifa_baholari").select("baho").eq("profil_id", mening.id).eq("yol", yol).maybeSingle();
    if (yol === panelYoli()) { panelBaho = data ? data.baho : 0; bahoniChiz(yoqdi, yoqmadi); }
  } catch (e) {}
}
function bahoniChiz(yoqdi, yoqmadi) {
  yoqdi.classList.toggle("tanlangan", panelBaho === 1); yoqdi.setAttribute("aria-pressed", String(panelBaho === 1));
  yoqmadi.classList.toggle("tanlangan", panelBaho === -1); yoqmadi.setAttribute("aria-pressed", String(panelBaho === -1));
}
async function bahoBer(qiymat, yoqdi, yoqmadi) {
  if (!BAZA_YOQIQ) return;
  if (!mening) { qisqaXabar(t("Baho berish uchun avval profil oching.")); return; }
  const yol = panelYoli();
  const eski = panelBaho;
  panelBaho = eski === qiymat ? 0 : qiymat;      // qayta bosilsa — bekor
  bahoniChiz(yoqdi, yoqmadi);
  try {
    const m = await mijozOl();
    const { error } = panelBaho === 0
      ? await m.from("sahifa_baholari").delete().eq("profil_id", mening.id).eq("yol", yol)
      : await m.from("sahifa_baholari").upsert({ profil_id: mening.id, yol, baho: panelBaho, vaqt: new Date().toISOString() }, { onConflict: "profil_id,yol" });
    if (error) throw error;
    if (panelBaho === 1) qisqaXabar(t("Rahmat! Sahifa sizga yoqqani saqlandi."));
    if (panelBaho === -1) qisqaXabar(t("Rahmat! Nima yoqmaganini «Fikr yozish» orqali yozib qoldiring."));
    if (panelBaho === -1) setTimeout(fikrOynasi, 600);
  } catch (e) {
    panelBaho = eski; bahoniChiz(yoqdi, yoqmadi);
    qisqaXabar(t("Saqlab bo'lmadi — qayta urinib ko'ring."));
  }
}

// ---------- 💬 Fikr yozish ----------
function fikrOynasi() {
  if (!BAZA_YOQIQ) return;
  if (!mening) { qisqaXabar(t("Fikr yozish uchun avval profil oching.")); return; }
  const yol = panelYoli();
  const { ichi, ket } = panelOynasi(t("Fikringiz"));
  ichi.appendChild(yarat("p", "kichik-matn", "Shu sahifa haqida fikr, taklif yoki xato haqida yozing — sayt jamoasi o'qiydi."));
  const ta = yarat("textarea", "panel-fikr"); ta.maxLength = 1000; ta.rows = 5; ta.placeholder = "Fikringizni yozing…";
  const x = yarat("p", "kichik-matn");
  const tug = yarat("div", "panel-oyna-tugmalar");
  const yubor = yarat("button", "asosiy", "Yuborish"); yubor.type = "button";
  yubor.addEventListener("click", async () => {
    const matn = ta.value.trim();
    if (matn.length < 2) { x.textContent = "Fikr juda qisqa."; ta.focus(); return; }
    yubor.disabled = true; x.textContent = "";
    try {
      const m = await mijozOl();
      const { error } = await m.from("fikrlar").insert({ profil_id: mening.id, yol, matn });
      if (error) throw error;
      ket(); qisqaXabar(t("Rahmat! Fikringiz yuborildi."));
    } catch (e) {
      yubor.disabled = false; x.textContent = "Yuborib bo'lmadi — keyinroq urinib ko'ring.";
    }
  });
  tug.appendChild(yubor);
  ichi.append(ta, x, tug);
  setTimeout(() => ta.focus(), 50);
}

// ---------- Ulashish ----------
async function sahifaniUlash() {
  const url = panelHavola(), title = panelSarlavha();
  if (navigator.share && typeof ILOVA_ICHIDA !== "undefined" && !ILOVA_ICHIDA) {
    try { await navigator.share({ title, url }); return; } catch (e) { if (e && e.name === "AbortError") return; }
  }
  const ok = await nusxaOl(url);
  qisqaXabar(ok ? t("Havola nusxalandi.") : url);
}
function telegramdaYubor() {
  const u = "https://t.me/share/url?url=" + encodeURIComponent(panelHavola()) + "&text=" + encodeURIComponent(panelSarlavha());
  window.open(u, "_blank", "noopener");
}

// ---------- 🔖 Saqlash ----------
function saqlanganmi() { const y = panelYoli(); return saqlanganlar().some((s) => s.yol === y); }
function saqlashniChiz(b) {
  const bor = saqlanganmi();
  b.innerHTML = (bor ? PIKON.xatchoT : PIKON.xatcho) + (saqlanganlar().length ? `<i class="panel-son">${saqlanganlar().length}</i>` : "");
  b.classList.toggle("tanlangan", bor); b.setAttribute("aria-pressed", String(bor));
  b.dataset.nom = t(bor ? "Saqlangan — olib tashlash" : "Saqlash");
}
function sahifaniSaqla(b) {
  const y = panelYoli();
  let r = saqlanganlar();
  if (r.some((s) => s.yol === y)) { r = r.filter((s) => s.yol !== y); saqlanganlarniYoz(r); saqlashniChiz(b); qisqaXabar(t("Saqlanganlardan olib tashlandi.")); return; }
  r.unshift({ yol: y, nom: panelSarlavha(), vaqt: Date.now() });
  saqlanganlarniYoz(r); saqlashniChiz(b);
  // Xabarda — ro'yxatni ochish havolasi
  const x = yarat("div", "qisqa-xabar"); x.setAttribute("role", "status");
  x.append(document.createTextNode(t("Saqlandi.") + " "));
  const och = yarat("button", "matn-tugma panel-xabar-tugma", "Ro'yxatni ko'rish"); och.type = "button";
  och.addEventListener("click", () => { x.remove(); saqlanganlarOynasi(); });
  x.appendChild(och);
  document.body.appendChild(x);
  requestAnimationFrame(() => x.classList.add("korin"));
  setTimeout(() => { x.classList.remove("korin"); setTimeout(() => x.remove(), 400); }, 4200);
}
function saqlanganlarOynasi() {
  const { ichi } = panelOynasi(t("Saqlanganlar"));
  const chiz = () => {
    ichi.innerHTML = "";
    const r = saqlanganlar();
    if (!r.length) { ichi.appendChild(yarat("p", "kichik-matn", "Hali hech narsa saqlanmagan. Istalgan sahifada panelning «Saqlash» tugmasini bosing.")); return; }
    const ul = yarat("ul", "panel-royxat");
    r.forEach((s) => {
      const li = yarat("li");
      li.appendChild(havola(s.yol, "", (s.nom || s.yol).replace(/\s*—\s*sitata\.uz$/, "")));
      const o = yarat("button", "matn-tugma"); o.innerHTML = ikonka("yopish", 16, 2); o.type = "button"; o.setAttribute("aria-label", "O'chirish");
      o.addEventListener("click", () => { saqlanganlarniYoz(saqlanganlar().filter((z) => z.yol !== s.yol)); chiz(); panelniYangila(); });
      li.appendChild(o); ul.appendChild(li);
    });
    ichi.appendChild(ul);
  };
  chiz();
}

// ---------- Panelning o'zi ----------
let panelYangila = () => {};
function panelniYangila() { panelYangila(); }

// ---------- Matn o'lchami (shu brauzerda) ----------
const MATN_OLCHAMLARI = [0.9, 1, 1.1, 1.2];
function matnOlchami() { try { const v = parseFloat(localStorage.getItem("sitataMatnOlcham")); return MATN_OLCHAMLARI.includes(v) ? v : 1; } catch (e) { return 1; } }
function matnOlchaminiQoy(v) {
  document.documentElement.style.setProperty("--matn-olcham", v);
  document.documentElement.classList.toggle("matn-olchamli", v !== 1);
  try { localStorage.setItem("sitataMatnOlcham", v); } catch (e) {}
}

// ---------- «Ko'proq» — panel yonida ochiladigan kichik menyu ----------
function koproqMenyusi(tugma) {
  const eski = document.querySelector(".panel-koproq");
  if (eski) { eski.remove(); tugma.setAttribute("aria-expanded", "false"); return; }
  const m = yarat("div", "panel-koproq"); m.setAttribute("role", "menu");
  const qator = (ik, nom, fn, qoshimcha) => {
    const b = yarat("button", "panel-koproq-qator"); b.type = "button"; b.setAttribute("role", "menuitem");
    b.innerHTML = ikonka(ik, 19, 1.8) + `<span>${t(nom)}</span>` + (qoshimcha || "");
    b.addEventListener("click", () => { yop(); fn(); }); return b;
  };
  // Matn o'lchami: A− · 100% · A+
  const olcham = yarat("div", "panel-olcham");
  const yozuv = yarat("span", "panel-olcham-qiymat");
  const chiz = () => { const v = matnOlchami(); yozuv.textContent = Math.round(v * 100) + "%"; kam.disabled = v <= MATN_OLCHAMLARI[0]; kop.disabled = v >= MATN_OLCHAMLARI[MATN_OLCHAMLARI.length - 1]; };
  const qadam = (d) => { const k = MATN_OLCHAMLARI.indexOf(matnOlchami()); matnOlchaminiQoy(MATN_OLCHAMLARI[Math.max(0, Math.min(MATN_OLCHAMLARI.length - 1, k + d))]); chiz(); };
  const kam = yarat("button", "panel-olcham-t kichik-a", "A"); kam.type = "button"; kam.setAttribute("aria-label", t("Matnni kichraytirish")); kam.addEventListener("click", () => qadam(-1));
  const kop = yarat("button", "panel-olcham-t katta-a", "A"); kop.type = "button"; kop.setAttribute("aria-label", t("Matnni kattalashtirish")); kop.addEventListener("click", () => qadam(1));
  const sar = yarat("div", "panel-olcham-sar"); sar.innerHTML = ikonka("matnOlcham", 19, 1.8) + `<span>${t("Matn o'lchami")}</span>`;
  olcham.append(sar, kam, yozuv, kop); chiz();
  const soni = saqlanganlar().length;
  m.append(olcham, yarat("hr"),
    qator("xatchoT", "Saqlanganlar", saqlanganlarOynasi, soni ? `<i class="panel-koproq-son">${soni}</i>` : ""),
    qator("havola", "Havolani nusxalash", async () => { const ok = await nusxaOl(panelHavola()); qisqaXabar(t(ok ? "Havola nusxalandi." : "Nusxa olinmadi")); }),
    qator("uchqun", "Tasodifiy iqtibos", tasodifiyIqtibos),
    qator("chop", "Chop etish", () => window.print()));
  document.body.appendChild(m);
  const r = tugma.getBoundingClientRect(), mr = m.getBoundingClientRect();
  m.style.left = Math.min(window.innerWidth - mr.width - 8, r.right + 10) + "px";
  m.style.top = Math.max(8, Math.min(window.innerHeight - mr.height - 8, r.top + r.height / 2 - mr.height / 2)) + "px";
  tugma.setAttribute("aria-expanded", "true");
  const tashqi = (e) => { if (!m.contains(e.target) && e.target !== tugma && !tugma.contains(e.target)) yop(); };
  const esc = (e) => { if (e.key === "Escape") yop(); };
  function yop() { m.remove(); tugma.setAttribute("aria-expanded", "false"); document.removeEventListener("click", tashqi, true); document.removeEventListener("keydown", esc); window.removeEventListener("hashchange", yop); }
  setTimeout(() => { document.addEventListener("click", tashqi, true); document.addEventListener("keydown", esc); window.addEventListener("hashchange", yop); }, 0);
  const birinchi = m.querySelector("button"); if (birinchi) birinchi.focus();
}

function yonPanel() {
  const p = yarat("aside", "yon-panel"); p.setAttribute("aria-label", t("Sahifa amallari"));
  const tugma = (ikon, nom, sinf) => {
    const b = yarat("button", "yon-panel-tugma" + (sinf ? " " + sinf : "")); b.type = "button"; b.dataset.amal = sinf || nom;
    b.innerHTML = ikon; b.setAttribute("aria-label", t(nom)); b.dataset.nom = t(nom); return b;
  };
  const tingla = "speechSynthesis" in window ? tugma(PIKON.quloqchin, "Sahifani tinglash", "tingla") : null;
  const uchqun = tugma(PIKON.uchqun, "Tasodifiy iqtibos", "uchqun");
  const yoqdi = tugma(PIKON.yoqdi, "Foydali sahifa", "yoqdi");
  const yoqmadi = tugma(PIKON.yoqmadi, "Yoqmadi", "yoqmadi");
  const fikr = tugma(PIKON.gap, "Fikr yozish", "fikr");
  const tg = tugma(PIKON.tgSamolyot, "Telegram'da yuborish", "telegram");
  const ul = tugma(PIKON.ulash, "Ulashish", "ulash");
  const saqla = tugma(PIKON.xatcho, "Saqlash", "saqla");
  const koproq = tugma(PIKON.nuqtalar, "Ko'proq", "koproq"); koproq.setAttribute("aria-haspopup", "menu"); koproq.setAttribute("aria-expanded", "false");
  const yuqoriga = tugma(PIKON.yuqoriga, "Yuqoriga", "yuqoriga");

  if (tingla) { tingla.addEventListener("click", () => tinglash(tingla)); p.appendChild(tingla); }
  uchqun.addEventListener("click", tasodifiyIqtibos);
  yoqdi.addEventListener("click", () => bahoBer(1, yoqdi, yoqmadi));
  yoqmadi.addEventListener("click", () => bahoBer(-1, yoqdi, yoqmadi));
  fikr.addEventListener("click", fikrOynasi);
  tg.addEventListener("click", telegramdaYubor);
  ul.addEventListener("click", sahifaniUlash);
  saqla.addEventListener("click", () => sahifaniSaqla(saqla));
  saqla.addEventListener("contextmenu", (e) => { e.preventDefault(); saqlanganlarOynasi(); });   // o'ng tugma — ro'yxat
  koproq.addEventListener("click", (e) => { e.stopPropagation(); koproqMenyusi(koproq); });
  yuqoriga.addEventListener("click", () => window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
  p.append(uchqun, yoqdi, yoqmadi, fikr, yarat("hr", "yon-panel-chiziq"), tg, ul, saqla, koproq, yuqoriga);

  // «Yuqoriga» — sahifa pastga aylantirilganda ko'rinadi
  let kutish = false;
  const aylantirish = () => { if (kutish) return; kutish = true; requestAnimationFrame(() => { kutish = false; p.classList.toggle("pastda", window.scrollY > 700); }); };
  window.addEventListener("scroll", aylantirish, { passive: true });

  // Telefonda panel yig'ilgan turadi: chetda kichik til, bosilganda ochiladi (kontentni to'smaydi)
  const och = yarat("button", "yon-panel-och"); och.type = "button";
  och.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
  och.setAttribute("aria-label", t("Sahifa amallari")); och.setAttribute("aria-expanded", "false");
  const ochiqmi = (v) => { document.body.classList.toggle("panel-ochiq", v); och.setAttribute("aria-expanded", String(v)); };
  och.addEventListener("click", (e) => { e.stopPropagation(); ochiqmi(!document.body.classList.contains("panel-ochiq")); });
  p.addEventListener("click", (e) => { const b = e.target.closest(".yon-panel-tugma"); if (b && !b.classList.contains("koproq")) setTimeout(() => ochiqmi(false), 150); });
  document.addEventListener("click", (e) => { if (!p.contains(e.target) && !e.target.closest(".panel-koproq")) ochiqmi(false); });
  p.prepend(och);

  panelYangila = () => {
    saqlashniChiz(saqla);
    bahoniYukla(yoqdi, yoqmadi);
    if (OVOZ.bolaklar.length) ovozTugat();       // boshqa sahifaga o'tildi — o'qish to'xtaydi
    if (tingla) panelOvozHolati(tingla);
  };
  return p;
}

// Panel kontent ustunining chap yonida turadi; joy bo'lmasa — ekran chetida, kontent o'ngga suriladi
function panelJoyiniTop() {
  const p = document.querySelector(".yon-panel"), ilova = document.querySelector(".ilova");
  if (!p || !ilova) return;
  const r = ilova.getBoundingClientRect();
  const kenglik = p.offsetWidth || 52;
  const menyu = document.querySelector(".yon-menyu");
  const mr = menyu && getComputedStyle(menyu).display !== "none" ? menyu.getBoundingClientRect().right : 0;   // kompyuterdagi chap menyu
  // Telefon (tor ekran): panel yig'iladi va ekran chetiga yopishadi
  const mobil = window.innerWidth < 720;
  document.body.classList.toggle("panel-mobil", mobil);
  if (mobil) { document.body.classList.remove("panel-tor"); p.style.left = "0px"; return; }
  document.body.classList.remove("panel-ochiq");
  const chap = r.left - kenglik - 18;
  const tor = chap < mr + 8;
  document.body.classList.toggle("panel-tor", tor);
  p.style.left = (tor ? mr + 6 : chap) + "px";
}

function yonPanelniBoshla() {
  if (document.querySelector(".yon-panel")) return;
  if (matnOlchami() !== 1) matnOlchaminiQoy(matnOlchami());
  document.body.appendChild(yonPanel());
  document.body.classList.add("panelli");
  panelJoyiniTop(); panelniYangila();
  window.addEventListener("resize", panelJoyiniTop);
  window.addEventListener("hashchange", () => { panelniYangila(); requestAnimationFrame(panelJoyiniTop); });
  setTimeout(panelJoyiniTop, 300);
  setTimeout(panelniYangila, 1500);   // profil (mening) yuklangach — bahoni ko'rsatish
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", yonPanelniBoshla);
else yonPanelniBoshla();
