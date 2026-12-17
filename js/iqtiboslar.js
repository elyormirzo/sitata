// ===== KITOBDOSHLAR IQTIBOSLARI =====
// Lentaning «👥 Kitobdoshlar» bo'limi: o'qiyotgan kitobingizdan iqtibos joylaysiz — uni faqat kitobdoshlaringiz ko'radi va yoqtiradi.
// Manzil: #lenta/kitobdoshlar. Baza: kitob_iqtiboslari, iqtibos_yoqtirishlar, iqtibos_statistikasi(p) — supabase/iqtiboslar.sql

async function kitobdoshIqtiboslariniChiz(s) {
  const m = await profilniTekshir(s);
  if (!m) return;
  const forma = iqtibosJoylashFormasi(m, s);
  s.prepend(forma);   // Threads kabi — yozish qatori varaqning eng tepasida
  if (typeof lentaFormaniOch !== "undefined" && lentaFormaniOch) {
    lentaFormaniOch = false; forma.open = true;
    setTimeout(() => { forma.scrollIntoView({ block: "start" }); const t = forma.querySelector("textarea"); if (t) t.focus({ preventScroll: true }); }, 50);
  }
  const royxat = yarat("div", "postlar");
  royxat.appendChild(yarat("p", "bosh-holat", "Yuklanmoqda…"));
  s.appendChild(royxat);

  const USTUNLAR = "id,profil_id,manba_turi,kitob,muallif,matn,sahifa,yoqtirishlar,ulashishlar,vaqt,rasm_yoli";
  const [{ data: oddiy, error }, { data: dostlar }, { data: ulashishlar }] = await Promise.all([
    m.from("kitob_iqtiboslari").select(USTUNLAR).order("vaqt", { ascending: false }).limit(60),
    m.from("kitobdoshlar").select("kimdan,kimga").eq("holat", "qabul").limit(1000),
    // Qayta ulashishlar: o'zim va kitobdoshlarim ulashganlari (RLS)
    m.from("iqtibos_ulashishlar").select("iqtibos_id,profil_id,vaqt").order("vaqt", { ascending: false }).limit(60),
  ]);
  royxat.innerHTML = "";
  if (error) { royxat.appendChild(yarat("p", "bosh-holat", "Iqtiboslarni yuklab bo'lmadi.")); return; }
  const ulash = ulashishlar || [];
  // Qayta ulashilgan, lekin birinchi 60 tada yo'q iqtiboslarni alohida olamiz
  const borIdlar = new Set(oddiy.map((i) => i.id));
  const yetmagan = [...new Set(ulash.map((u) => u.iqtibos_id))].filter((id) => !borIdlar.has(id));
  let iqtiboslar = oddiy;
  if (yetmagan.length) {
    const { data } = await m.from("kitob_iqtiboslari").select(USTUNLAR).in("id", yetmagan);
    iqtiboslar = oddiy.concat(data || []);
  }
  if (!iqtiboslar.length) {
    const q = yarat("div", "vik-quti markaz");
    q.appendChild(yarat("p", "", dostlar && dostlar.length
      ? "Hali iqtibos yo'q. O'qiyotgan kitobingizdan birinchi iqtibosni siz joylang!"
      : "Bu yerda kitobdoshlaringiz o'qiyotgan kitoblaridan joylagan iqtiboslar chiqadi."));
    if (!dostlar || !dostlar.length) q.appendChild(havola("#kitobdoshlar", "asosiy", "Kitobdosh qo'shish"));
    royxat.appendChild(q);
    return;
  }
  const boyicha = new Map(iqtiboslar.map((i) => [i.id, i]));
  // Har bir iqtibos lentada bir marta — eng so'nggi hodisa bo'yicha: joylangan payti yoki kimdir qayta ulashgan payti.
  // Muallifi kitobdoshim bo'lmasa, iqtibos faqat qayta ulashish orqali chiqadi.
  const dostIdlar = new Set((dostlar || []).map((d) => (d.kimdan === mening.id ? d.kimga : d.kimdan)));
  const korinadi = (iq) => iq.profil_id === mening.id || dostIdlar.has(iq.profil_id);
  const hodisalar = new Map();
  iqtiboslar.forEach((iq) => { if (korinadi(iq)) hodisalar.set(iq.id, { iq, vaqt: iq.vaqt, kim: null }); });
  ulash.forEach((u) => {
    const iq = boyicha.get(u.iqtibos_id); if (!iq) return;
    const eski = hodisalar.get(iq.id);
    if (!eski || new Date(u.vaqt) > new Date(eski.vaqt)) hodisalar.set(iq.id, { iq, vaqt: u.vaqt, kim: u.profil_id });
  });
  const tartib = [...hodisalar.values()].sort((a, b) => new Date(b.vaqt) - new Date(a.vaqt));
  const ulashganlarim = new Set(ulash.filter((u) => u.profil_id === mening.id).map((u) => u.iqtibos_id));

  const idlar = iqtiboslar.map((i) => i.id);
  const [profillar, { data: yoqtirganlarim }] = await Promise.all([
    profillarniOl(m, [...iqtiboslar.map((i) => i.profil_id), ...ulash.map((u) => u.profil_id)]),
    m.from("iqtibos_yoqtirishlar").select("iqtibos_id").eq("profil_id", mening.id).in("iqtibos_id", idlar),
  ]);
  const yoqqan = new Set((yoqtirganlarim || []).map((y) => y.iqtibos_id));
  // Rasmlar maxfiy — ko'rish uchun vaqtinchalik havolalar (RLS: egasi, kitobdoshlari va qayta ulashganlar orqali)
  const rasmYollari = iqtiboslar.filter((i) => i.rasm_yoli).map((i) => i.rasm_yoli);
  const havolalar = {};
  if (rasmYollari.length) {
    const { data } = await m.storage.from("iqtibos-rasmlar").createSignedUrls(rasmYollari, 3600);
    (data || []).forEach((d) => { if (d.signedUrl) havolalar[d.path] = d.signedUrl; });
  }
  tartib.forEach(({ iq, kim }) => royxat.appendChild(kitobdoshIqtibosKartasi(m, iq, profillar[iq.profil_id], yoqqan.has(iq.id), havolalar[iq.rasm_yoli],
    { ulashgan: kim ? profillar[kim] || { id: kim } : null, ulashdimmi: ulashganlarim.has(iq.id) })));
}

function iqtibosJoylashFormasi(m, s) {
  // Threads uslubidagi tezkor yozish: matn darhol, ostida — rasm tugmalari va bitta «manba» tanlovi.
  // O'qiyotgan kitobingiz oldindan tanlanadi: yozdingiz — «Joylash».
  const quti = yarat("details", "kitob-qoshish iqtibos-joylash");
  const sarlavha = yarat("summary", "iqtibos-yozish");
  if (typeof avatarEl === "function") sarlavha.appendChild(avatarEl(mening, 40, "kichik"));
  sarlavha.append(yarat("span", "yozish-taklif", "Qaysi jumla yoqdi?"), yarat("b", "yozish-ism", mening.taxallus || mening.ism || ""), yarat("b", "yozish-tugma", "Joylash"));
  quti.appendChild(sarlavha);
  const ichi = yarat("div", "yozish-ichi");

  // Manba: bitta ochiluvchi tanlov — javondagi kitoblar, «boshqa kitob», ko'cha, o'zim, manbasiz
  // Manba — alohida matn maydoni (javondagi kitoblar taklif qilinadi). Bo'sh qolsa — o'zingizning nomingiz bilan («© Ism»).
  let tur = "ozim", kitoblar = [];
  const manba = yarat("input", "yozish-manba-matn"); manba.type = "text"; manba.maxLength = 160; manba.autocomplete = "off";
  manba.placeholder = t("Iqtibos manbasi"); manba.title = t("Bo'sh qolsa — o'z nomingiz bilan joylanadi"); manba.setAttribute("aria-label", t("Manba"));
  const manbaRoyxat = yarat("datalist"); manbaRoyxat.id = "yozishManba" + Math.random().toString(36).slice(2, 7); manba.setAttribute("list", manbaRoyxat.id);
  const sahifa = yarat("input", "yozish-sahifa yashirin"); sahifa.type = "number"; sahifa.min = 0; sahifa.max = 20000; sahifa.inputMode = "numeric"; sahifa.placeholder = t("sah.");
  sahifa.setAttribute("aria-label", t("Sahifa (ixtiyoriy)"));
  const matn = yarat("textarea", "yozish-matn"); matn.rows = 2; matn.maxLength = 600;
  const avtoBoy = () => { matn.style.height = "auto"; matn.style.height = Math.min(matn.scrollHeight, 360) + "px"; };

  // Sahifa surati: suratga olish yoki galereyadan → qirqish, belgilash, bezash
  let rasmBlob = null, asliFayl = null, rasmUrl = null;
  const rasmQuti = yarat("div", "iqtibos-rasm-quti");
  const kamera = yarat("input"); kamera.type = "file"; kamera.accept = "image/*"; kamera.setAttribute("capture", "environment"); kamera.className = "yashirin";
  const galereya = yarat("input"); galereya.type = "file"; galereya.accept = "image/*"; galereya.className = "yashirin";
  const kitobYozuvi = (k) => "«" + k.kitob + "»" + (k.muallif ? " — " + k.muallif : "");
  const tanlanganKitob = () => { const v = manba.value.trim(); return kitoblar.find((x) => kitobYozuvi(x) === v || x.kitob === v); };
  // «Kitob — Muallif» yoki «"Kitob", Muallif» → kitob; bitta nom → muallif/manba sifatida
  const manbaniAjrat = () => {
    const v = manba.value.trim().replace(/\s+/g, " ");
    if (!v) return { tur: "ozim", nom: "", mu: "" };
    const k = tanlanganKitob();
    if (k) return { tur: "kitob", k, nom: k.kitob, mu: k.muallif || "" };
    const b = v.split(/\s+[—–-]\s+|,\s+/);
    const toza = (x) => (x || "").replace(/^[«"“'„]+|[»"”']+$/g, "").trim();
    if (b.length >= 2) return { tur: "kitob", nom: toza(b[0]).slice(0, 120), mu: toza(b.slice(1).join(", ")).slice(0, 60) };
    if (/^[«"“„]/.test(v)) return { tur: "kitob", nom: toza(v).slice(0, 120), mu: "" };
    return { tur: "boshqa", nom: "", mu: toza(v).slice(0, 60) };
  };
  const qiymatlar = () => {
    const a = manbaniAjrat();
    return { k: a.k || null, nom: a.nom, mu: a.mu, sah: a.tur === "kitob" ? sahifa.value : "" };
  };
  function matnYozuvi() {
    matn.placeholder = t(rasmBlob ? "Izoh (ixtiyoriy)" : "Qaysi jumla yoqdi?");
  }
  const sarlavhaOl = () => manbaMatni({ manba_turi: tur, kitob: qiymatlar().nom, muallif: qiymatlar().mu, sahifa: qiymatlar().sah || null }, mening.ism, true);
  const tahrirla = async (f) => {
    if (!f) return;
    const b = await rasmTahrirchisi(f, { sarlavha: sarlavhaOl() });
    if (!b) return;
    asliFayl = f; rasmBlob = b; rasmniKorsat(); tayyormi();
  };
  const rasmniKorsat = () => {
    rasmQuti.innerHTML = "";
    if (rasmUrl) { URL.revokeObjectURL(rasmUrl); rasmUrl = null; }
    if (rasmBlob) {
      rasmUrl = URL.createObjectURL(rasmBlob);
      const ramka = yarat("div", "yozish-rasm");
      const img = yarat("img", "iqtibos-rasm-oldin"); img.src = rasmUrl; img.alt = t("Iqtibos rasmi");
      const qayta = yarat("button", "yozish-rasm-tugma", "✎"); qayta.type = "button"; qayta.title = t("qayta tahrirlash");
      qayta.addEventListener("click", () => tahrirla(asliFayl));
      const ol = yarat("button", "yozish-rasm-tugma ol"); ol.type = "button"; ol.innerHTML = ikonka("yopish", 14); ol.title = t("rasmni olib tashlash");
      ol.addEventListener("click", () => { rasmBlob = asliFayl = null; rasmniKorsat(); tayyormi(); });
      ramka.append(img, qayta, ol);
      rasmQuti.appendChild(ramka);
    }
    matnYozuvi();
  };
  [kamera, galereya].forEach((i) => i.addEventListener("change", () => { const f = i.files[0]; i.value = ""; tahrirla(f); }));

  // Asboblar qatori: kamera · galereya · manba · sahifa
  const asboblar = yarat("div", "yozish-asboblar");
  const ikTugma = (nom, ik, fn) => { const b = yarat("button", "yozish-ik"); b.type = "button"; b.innerHTML = ikonka(ik, 20); b.title = t(nom); b.setAttribute("aria-label", t(nom)); b.addEventListener("click", fn); return b; };
  asboblar.append(ikTugma("Suratga olish", "kamera", () => kamera.click()), ikTugma("Galereyadan", "rasm", () => galereya.click()), kamera, galereya);
  // Manba qatori (matn ostida): kitob belgisi · manba tanlovi · sahifa
  const manbaQator = yarat("div", "yozish-manba-qator");
  const kitobIk = yarat("span", "yozish-manba-ik", "©"); kitobIk.setAttribute("aria-hidden", "true");
  manbaQator.append(kitobIk, manba, manbaRoyxat, sahifa);
  // Kim ko'radi (X'dagi «Hamma javob bera oladi» kabi)
  const korinish = yarat("div", "yozish-korinish");
  const odamIk = yarat("span", ""); odamIk.innerHTML = ikonka("odamlar", 15);
  korinish.append(odamIk, yarat("span", "", "Kitobdoshlar")); korinish.title = t("Kitobdoshlaringiz ko'radi");

  const hisob = yarat("small", "yozish-hisob");
  const tugma = yarat("button", "yozish-joylash", "Joylash"); tugma.type = "button";
  const xabar = yarat("p", "yozish-xabar");
  const tayyormi = () => { tugma.disabled = !rasmBlob && matn.value.trim().length < 3; };
  const pastki = yarat("div", "yozish-pastki");
  pastki.append(asboblar, yarat("span", "yozish-bosh-joy"), hisob, korinish, tugma);

  const manbaniQur = () => {
    manbaRoyxat.innerHTML = "";
    kitoblar.forEach((k) => { const o = yarat("option"); o.value = kitobYozuvi(k); manbaRoyxat.appendChild(o); });
    manbagaQarab();
  };
  const manbagaQarab = () => {
    const a = manbaniAjrat();
    tur = a.tur;
    const k = a.k;
    sahifa.classList.toggle("yashirin", tur !== "kitob");
    if (k && k.sahifa != null && !sahifa.dataset.qolda) sahifa.value = k.sahifa;
    if (!k && !sahifa.dataset.qolda) sahifa.value = "";
    manba.classList.toggle("tanlangan", tur !== "ozim");
    matnYozuvi();
  };
  manba.addEventListener("input", manbagaQarab); manba.addEventListener("change", manbagaQarab);
  sahifa.addEventListener("input", () => { sahifa.dataset.qolda = "1"; });
  matn.addEventListener("input", () => { avtoBoy(); tayyormi(); const n = matn.value.length; hisob.textContent = n > 500 ? `${n} / 600` : ""; });
  matn.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && !tugma.disabled) { e.preventDefault(); tugma.click(); } });

  // Ochilganda: javondagi kitoblar (o'qiyotgan — oldindan tanlanadi) va matnga fokus
  quti.addEventListener("toggle", async () => {
    if (!quti.open) return;
    if (manba.dataset.yuklandi) return;
    manba.dataset.yuklandi = "1";
    try {
      const { data } = await m.from("kitob_javoni").select("id,kitob,muallif,holat,sahifa").eq("profil_id", mening.id).order("yangilangan", { ascending: false });
      kitoblar = data || [];
    } catch (e) { kitoblar = []; }
    manbaniQur();
  });

  tugma.addEventListener("click", async () => {
    const t0 = matn.value.trim();
    if (!rasmBlob && t0.length < 3) { matn.focus(); return; }
    let { k, nom, mu, sah } = qiymatlar();
    let turYoz = tur;
    if (turYoz === "kitob" && !nom) turYoz = "boshqa";   // kitob nomi yozilmagan bo'lsa — manbasiz
    const sv = sah === "" ? null : Math.round(Number(sah));
    tugma.disabled = true; xabar.textContent = "";
    let rasmYoli = null;
    if (rasmBlob) {
      xabar.textContent = t("Rasm yuklanmoqda…");
      rasmYoli = `${mening.id}/${crypto.randomUUID()}.jpg`;
      const { error: e1 } = await m.storage.from("iqtibos-rasmlar").upload(rasmYoli, rasmBlob, { contentType: "image/jpeg", upsert: false });
      if (e1) { tugma.disabled = false; xabar.textContent = t("Rasm yuklanmadi — internetni tekshirib, qayta urinib ko'ring."); return; }
    }
    const { error } = await m.from("kitob_iqtiboslari").insert({
      manba_turi: turYoz, kitob_javoni_id: k ? k.id : null, kitob: nom || null, muallif: mu || null,
      matn: t0 || null, sahifa: turYoz === "kitob" && Number.isFinite(sv) && sv >= 0 && sv <= 20000 ? sv : null, rasm_yoli: rasmYoli,
    });
    tugma.disabled = false;
    if (error && rasmYoli) m.storage.from("iqtibos-rasmlar").remove([rasmYoli]).then(() => {});
    if (error) { xabar.textContent = t(/row-level|policy/i.test(error.message || "") ? "Bugun juda ko'p iqtibos joyladingiz — ertaga davom eting." : "Joylab bo'lmadi — qayta urinib ko'ring."); return; }
    // Yangi iqtibos lentaning tepasida darhol ko'rinadi
    if (location.hash !== "#lenta/kitobdoshlar" && location.hash !== "#lenta" && location.hash !== "") location.hash = "#lenta/kitobdoshlar";
    else lentaniChiz("kitobdoshlar");
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (typeof qisqaXabar === "function") qisqaXabar(t("Joylandi"));
  });

  manbaniQur(); matnYozuvi(); tayyormi();
  // Oyna doim ochiq (X kabi): yopilmaydi, sarlavha qatori yashirin, avatar matn yonida
  const ustun = yarat("div", "yozish-ustun");
  // Matn oldida sitata belgisi (logodagi qo'shtirnoq) — xira, «©» kabi
  const matnQator = yarat("div", "yozish-matn-qator");
  const logoIk = yarat("span", "yozish-logo-ik"); logoIk.setAttribute("aria-hidden", "true");
  matnQator.append(logoIk, matn);
  ustun.append(matnQator, rasmQuti, manbaQator, xabar);
  if (typeof avatarEl === "function") ichi.appendChild(avatarEl(mening, 40, "kichik yozish-avatar"));
  ichi.append(ustun, pastki);
  quti.appendChild(ichi);
  quti.classList.add("doim-ochiq");
  sarlavha.addEventListener("click", (e) => { e.preventDefault(); matn.focus(); });
  quti.addEventListener("toggle", () => { if (!quti.open) quti.open = true; });
  quti.open = true;
  // Joylangandan keyin matn va rasmni tozalash uchun «Bekor» o'rniga Esc
  matn.addEventListener("keydown", (e) => { if (e.key === "Escape") { matn.value = ""; avtoBoy(); tayyormi(); matn.blur(); } });
  return quti;
}

function kitobdoshIqtibosKartasi(m, iq, p, yoqtirdimmi, rasmUrl, q = {}) {
  const ism = p && p.ism;
  const ichki = profilIchkiHavola(p);
  const avatar = havola(ichki, "", ""); avatar.setAttribute("aria-label", ism || "Profil");
  if (typeof avatarEl === "function") avatar.appendChild(avatarEl(p, 44, "post-rasm"));
  const bosh = yarat("div", "post-bosh");
  bosh.appendChild(havola(ichki, "post-ism", ism || "Noma'lum"));
  bosh.appendChild(yarat("span", "post-meta", (p && p.taxallus ? "@" + p.taxallus + " · " : "") + vaqtOldin(iq.vaqt)));
  const { k, tana } = postQobigi(avatar, bosh);
  k.classList.add("kitobdosh-iqtibos");
  // «🔁 Dilnoza qayta ulashdi» — post tepasida
  if (q.ulashgan) {
    const u = yarat("div", "post-ulashdi");
    u.innerHTML = IKON.ulashQayta;
    const kim = q.ulashgan.id === mening.id ? "Siz" : (q.ulashgan.ism || "Kitobdoshingiz");
    u.appendChild(q.ulashgan.id === mening.id ? yarat("span", "", "Siz qayta ulashdingiz") : havola(profilIchkiHavola(q.ulashgan), "", kim + " qayta ulashdi"));
    k.prepend(u); k.classList.add("ulashilgan");
  }

  if (iq.matn) tana.appendChild(yarat("blockquote", "post-matn" + (iq.rasm_yoli ? " rasm-izohi" : ""), iq.matn));
  if (iq.rasm_yoli) {
    // Bir xil o'lchamdagi ramka (4:5): rasm to'liq ko'rinadi, bo'sh joyda — o'zining xira foni; bosilsa — to'liq hajmda
    const ramka = yarat("button", "iqtibos-rasm-ramka"); ramka.type = "button";
    const fon = yarat("img", "iqtibos-rasm-fon"); fon.alt = ""; fon.loading = "lazy"; fon.setAttribute("aria-hidden", "true");
    const img = yarat("img", "iqtibos-rasm"); img.alt = "Iqtibos rasmi: " + manbaMatni(iq, ism); img.loading = "lazy";
    // Ramka rasmning o'z nisbatini oladi (X kabi): juda tik — kvadrat, juda yotiq — 16:9 bilan cheklanadi
    img.addEventListener("load", () => {
      if (img.naturalWidth && img.naturalHeight) ramka.style.setProperty("--nisbat", String(Math.min(1.78, Math.max(1, img.naturalWidth / img.naturalHeight))));
    });
    if (rasmUrl) img.src = fon.src = rasmUrl;
    ramka.setAttribute("aria-label", "Rasmni kattalashtirish");
    ramka.addEventListener("click", () => rasmniKattaKor(img.src, img.alt));
    ramka.append(fon, img);
    tana.appendChild(ramka);
  }
  // Manba — xira qator, oldida © belgisi (joylash oynasidagi kabi)
  const manbaYozuv = manbaMatni(iq, ism).replace(/^(— |© )/, "");
  if (manbaYozuv) {
    const mq = yarat("p", "post-izoh post-manba");
    mq.append(yarat("span", "post-manba-ik", "©"), yarat("span", "", manbaYozuv));
    tana.appendChild(mq);
  }

  const amallar = yarat("div", "post-amallar");
  const ozimniki = iq.profil_id === mening.id;
  let son = iq.yoqtirishlar, bor = yoqtirdimmi;
  const yurak = postAmal(IKON.yurak, "", ozimniki ? "Yoqtirmalar" : "Yoqtirish", "yurak");
  const chiz = () => {
    yurak.innerHTML = bor ? IKON.yurakTola : IKON.yurak;
    if (son) yurak.appendChild(yarat("span", "", String(son)));
    yurak.classList.toggle("tanlangan", bor);
    yurak.setAttribute("aria-pressed", String(bor));
  };
  chiz();
  if (ozimniki) yurak.disabled = true;
  else yurak.addEventListener("click", async () => {
    yurak.disabled = true;
    const oldin = bor;
    bor = !bor; son += bor ? 1 : -1; chiz();
    const { error } = oldin
      ? await m.from("iqtibos_yoqtirishlar").delete().eq("iqtibos_id", iq.id).eq("profil_id", mening.id)
      : await m.from("iqtibos_yoqtirishlar").insert({ iqtibos_id: iq.id });
    if (error && error.code !== "23505") { bor = oldin; son += bor ? 1 : -1; chiz(); }
    yurak.disabled = false;
  });
  amallar.appendChild(yurak);
  // Qayta ulashish: o'zgalar iqtibosini kitobdoshlaringizga ko'rsatish
  let ulashSon = iq.ulashishlar || 0, ulashdim = !!q.ulashdimmi;
  const qayta = postAmal(IKON.ulashQayta, "", ozimniki ? "Qayta ulashishlar" : "Qayta ulashish", "qayta");
  const qaytaChiz = () => {
    qayta.innerHTML = IKON.ulashQayta;
    if (ulashSon) qayta.appendChild(yarat("span", "", String(ulashSon)));
    qayta.classList.toggle("tanlangan", ulashdim);
    qayta.setAttribute("aria-pressed", String(ulashdim));
    qayta.title = ozimniki ? "Qayta ulashishlar" : ulashdim ? "Qayta ulashishni bekor qilish" : "Qayta ulashish — kitobdoshlaringiz ko'radi";
  };
  qaytaChiz();
  if (ozimniki) qayta.disabled = true;
  else qayta.addEventListener("click", async () => {
    if (!ulashdim && !confirm("Bu iqtibosni kitobdoshlaringizga qayta ulashasizmi?")) return;
    qayta.disabled = true;
    const oldin = ulashdim;
    ulashdim = !ulashdim; ulashSon += ulashdim ? 1 : -1; qaytaChiz();
    const { error } = oldin
      ? await m.from("iqtibos_ulashishlar").delete().eq("iqtibos_id", iq.id).eq("profil_id", mening.id)
      : await m.from("iqtibos_ulashishlar").insert({ iqtibos_id: iq.id });
    if (error && error.code !== "23505") { ulashdim = oldin; ulashSon += ulashdim ? 1 : -1; qaytaChiz(); }
    qayta.disabled = false;
  });
  amallar.appendChild(qayta);
  if (iq.matn) amallar.appendChild(nusxaAmali(() => `“${iq.matn || ""}”\n${manbaMatni(iq, ism)}`));
  // Story kartasi: matn karta sahifasiga o'tadi (kitobdoshlar iqtibosi — adminga taklif qilinmaydi)
  if (iq.matn && typeof karta !== "undefined") {
    const k2 = postAmal(IKON.karta, "", "Story kartasi yasash");
    k2.addEventListener("click", () => {
      const tur = iq.manba_turi || "kitob";
      karta.manba = "ozim"; karta.taklif = false; karta.portret = tur === "kitob" && !!MUALLIFLAR[iq.muallif];
      karta.ozim = {
        matn: iq.matn,
        muallif: tur === "ozim" ? (ism || "") : tur === "kocha" ? "Ko'chadagi yozuv" : (iq.muallif || ism || ""),
        asar: tur === "kitob" ? (iq.kitob || "") : tur === "kocha" ? (iq.kitob || "") : (iq.kitob || ""),
      };
      location.hash = "#karta";
    });
    amallar.appendChild(k2);
  }
  if (ozimniki) {
    const ochir = postAmal(IKON.ochir, "", "O'chirish", "ochir");
    ochir.addEventListener("click", async () => {
      if (!confirm("Bu iqtibosni o'chirasizmi?")) return;
      await m.from("kitob_iqtiboslari").delete().eq("id", iq.id);
      if (iq.rasm_yoli) await m.storage.from("iqtibos-rasmlar").remove([iq.rasm_yoli]);
      k.remove();
    });
    amallar.appendChild(ochir);
  }
  tana.appendChild(amallar);
  return k;
}

const IQTIBOS_TURLARI = [["kitob", "Kitobdan"], ["kocha", "Ko'chada ko'rdim"], ["ozim", "O'zim yozdim"], ["boshqa", "Boshqa"]];

// Iqtibos manbasi matni (kartada, nusxada va rasm ramkasida)
function manbaMatni(iq, ism, rasmUchun) {
  const tur = iq.manba_turi || "kitob";
  if (tur === "kitob") {
    if (!iq.kitob) return "";
    return (rasmUchun ? "" : "— ") + "«" + iq.kitob + "»" + (iq.muallif ? (rasmUchun ? " — " : ", ") + iq.muallif : "")
      + (iq.sahifa != null && iq.sahifa !== "" ? (rasmUchun ? `, ${iq.sahifa}-bet` : ` · ${iq.sahifa}-sahifa`) : "");
  }
  if (tur === "kocha") return "Ko'chadagi yozuv" + (iq.kitob ? " · " + iq.kitob : "");
  if (tur === "ozim") return "© " + (ism || "Muallif");   // o'z fikri — mualliflik belgisi bilan: «© Mirzo»
  return (iq.kitob || iq.muallif) ? "— " + [iq.muallif, iq.kitob].filter(Boolean).join(", ") : "";
}

// Rasmni to'liq ekranda ko'rish
function rasmniKattaKor(src, alt) {
  if (!src) return;
  const o = yarat("div", "rasm-katta"); o.setAttribute("role", "dialog"); o.setAttribute("aria-label", alt);
  const img = yarat("img"); img.src = src; img.alt = alt;
  const yop = yarat("button", "oquvchi-yop", "✕"); yop.type = "button"; yop.setAttribute("aria-label", "Yopish");
  o.append(img, yop);
  const ket = () => { o.remove(); document.removeEventListener("keydown", tugma); };
  const tugma = (e) => { if (e.key === "Escape") ket(); };
  o.addEventListener("click", ket); document.addEventListener("keydown", tugma);
  document.body.appendChild(o);
}

// Profil sahifasi: nechta iqtibos yozgan va ularga nechta yoqtirma kelgan
