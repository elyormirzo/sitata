// ===== KITOBDOSHLAR, «BIRGA O'QIYMIZ» VA BILDIRISHNOMALAR =====
// Manzillar: #kitobdoshlar, #birga, #birga/yangi, #birga/yangi/<kitobdosh-id>, #birga/<o'qish-id>
// Baza: supabase/birga.sql (kitobdoshlar, oqishlar, oqish_azolari, bildirishnomalar)

// ---------- Umumiy ----------
// Profil va kirish kerak bo'lgan sahifalar uchun: profil bo'lmasa — tushuntirish chiqadi
async function profilniTekshir(s) {
  if (!BAZA_YOQIQ) { s.appendChild(yarat("p", "bosh-holat", "Bu bo'lim hali sozlanmagan.")); return null; }
  if (!mening) {
    const q = yarat("div", "vik-quti markaz");
    q.append(yarat("p", "", "Bu bo'limdan foydalanish uchun Google bilan kiring — bir bosishda profilingiz ochiladi."),
      googleKirishTugmasi(location.hash || "#profilim", "Google bilan kirish"));
    s.appendChild(q);
    return null;
  }
  try {
    const m = await mijozOl();
    const uid = await kirish();
    if (uid !== mening.id) {
      s.appendChild(yarat("p", "bosh-holat", "Bu qurilmada profilingizga kirish yo'qolgan (brauzer tozalangan bo'lishi mumkin). Yangi profil oching."));
      return null;
    }
    return m;
  } catch (e) {
    s.appendChild(yarat("p", "bosh-holat", "Ulanib bo'lmadi — internetni tekshiring."));
    return null;
  }
}

async function profillarniOl(m, idlar) {
  const royxat = [...new Set(idlar)].filter(Boolean);
  if (!royxat.length) return {};
  const { data } = await m.from("profillar").select("id,kod,ism,taxallus,rasm").in("id", royxat);
  const natija = {};
  (data || []).forEach((p) => { natija[p.id] = p; });
  return natija;
}

// Ro'yxat qatori uchun: avatar + ism, ostida @taxallus (Apple «Kontaktlar» uslubi).
// ixcham — bir qatorli kichik variant (masalan, «nima o'qiyapti» kartasida).
function profilHavola(p, ixcham) {
  const a = havola(profilIchkiHavola(p), "profil-nom" + (ixcham ? " ixcham" : ""), "");
  if (typeof avatarEl === "function") a.appendChild(avatarEl(p, ixcham ? 22 : 44, "kichik"));
  const m = yarat("span", "profil-nom-matn");
  m.appendChild(yarat("b", "", p ? p.ism : "Noma'lum"));
  if (p && p.taxallus && !ixcham) m.appendChild(yarat("small", "profil-taxallus", "@" + p.taxallus));
  a.appendChild(m);
  return a;
}
function kichikTugma(matn, sinf) { const b = yarat("button", "amal " + (sinf || ""), matn); b.type = "button"; return b; }
function bolim(s, sarlavha) { s.appendChild(yarat("h3", "bolim-sarlavha", sarlavha)); const q = yarat("div", "royxat"); s.appendChild(q); return q; }

// Ism yoki taxallusning 2–3 harfi yozilganda mos kitobxonlar ro'yxati chiqadi; bittasini tanlasa — tanla(profil)
function kitobxonTanlagich(kirit, tanla) {
  const royxat = yarat("div", "kitobxon-takliflar yashirin"); royxat.setAttribute("role", "listbox");
  kirit.setAttribute("autocomplete", "off"); kirit.setAttribute("aria-autocomplete", "list");
  let taymer = null, oxirgi = "", tanlangan = -1;
  const yop = () => { royxat.classList.add("yashirin"); royxat.innerHTML = ""; tanlangan = -1; };
  const belgila = (i) => { const b = [...royxat.children]; tanlangan = i; b.forEach((x, k) => x.classList.toggle("faol", k === i)); };
  const izla = async () => {
    const soz = kirit.value.trim().replace(/^@/, "").replace(/[^\p{L}\p{N}_ ']/gu, "").slice(0, 30);
    // Havola yoki 6 belgili kod yozilgan bo'lsa — ro'yxat kerak emas
    if (soz.length < 2 || /[\/.]/.test(kirit.value)) { oxirgi = ""; yop(); return; }
    if (soz === oxirgi) return;
    oxirgi = soz;
    const q = soz.replace(/'/g, "_");   // tutuq belgisi (o', g') — ilike'da istalgan bitta belgi
    let data = [];
    try {
      const m = await mijozOl();
      ({ data } = await m.from("profillar").select("id,kod,ism,taxallus,rasm").neq("id", mening.id)
        .or(`taxallus.ilike."${q}%",ism.ilike."${q}%",ism.ilike."% ${q}%"`).limit(6));
    } catch (e) {}
    if (soz !== oxirgi) return;   // kutish paytida yana yozildi
    royxat.innerHTML = ""; tanlangan = -1;
    if (!data || !data.length) { royxat.appendChild(yarat("p", "kichik-matn", t("Bunday kitobxon topilmadi."))); royxat.classList.remove("yashirin"); return; }
    data.forEach((p) => {
      const b = yarat("button", "kitobxon-taklif"); b.type = "button"; b.setAttribute("role", "option");
      const matn = yarat("span", ""); matn.append(yarat("b", "", p.ism || "@" + p.taxallus), yarat("small", "", p.taxallus ? "@" + p.taxallus : p.kod));
      b.append(avatarEl(p, 34, "kichik"), matn);
      b.addEventListener("mousedown", (e) => e.preventDefault());   // kirit fokusni yo'qotmasin
      b.addEventListener("click", () => { yop(); oxirgi = soz; tanla(p); });
      royxat.appendChild(b);
    });
    royxat.classList.remove("yashirin");
  };
  kirit.addEventListener("input", () => { clearTimeout(taymer); taymer = setTimeout(izla, 250); });
  kirit.addEventListener("keydown", (e) => {
    const b = [...royxat.querySelectorAll(".kitobxon-taklif")];
    if (!b.length || royxat.classList.contains("yashirin")) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); belgila((tanlangan + (e.key === "ArrowDown" ? 1 : b.length - 1)) % b.length); }
    else if (e.key === "Enter" && tanlangan >= 0) { e.preventDefault(); b[tanlangan].click(); }
    else if (e.key === "Escape") yop();
  });
  kirit.addEventListener("blur", () => setTimeout(yop, 150));
  return royxat;
}

// ---------- Kitobdoshlar ----------
async function kitobdoshlarniChiz() {
  const s = $("kitobdoshlarSahifa");
  s.innerHTML = "";
  s.appendChild(yarat("h2", "sahifa-sarlavha", "Kitobdoshlar"));
  const m = await profilniTekshir(s);
  if (!m) return;

  // Kod bo'yicha qo'shish
  // Threads uslubidagi qidiruv: ism, @taxallus, kod yoki havola — ostida mos kitobxonlar chiqadi
  const qosh = yarat("div", "kitobdosh-qidiruv");
  const qator = yarat("div", "kitobdosh-qidiruv-qator");
  const belgi = yarat("span", "kitobdosh-qidiruv-belgi"); belgi.innerHTML = ikonka("qidiruv", 18);
  const kirit = yarat("input"); kirit.type = "search"; kirit.placeholder = t("Ism, @taxallus yoki havola"); kirit.autocapitalize = "off";
  kirit.setAttribute("aria-label", t("Do'stingizning @taxallusini, profil kodini yoki havolasini kiriting:"));
  kirit.addEventListener("keydown", (e) => { if (e.key === "Enter" && !kitobdoshTanlagichOchiqmi(qosh)) { e.preventDefault(); yubor.click(); } });
  const yubor = yarat("button", "kitobdosh-yubor", "Yuborish"); yubor.type = "button";
  qator.appendChild(belgi);
  qator.append(kirit, yubor);
  const takliflar = kitobxonTanlagich(kirit, (p) => { kirit.value = p.taxallus ? "@" + p.taxallus : p.kod; yubor.focus(); });
  const xabar = yarat("p", "kichik-matn kitobdosh-xabar");
  const meniki = yarat("p", "kichik-matn kitobdosh-meniki");
  meniki.append(document.createTextNode(mening.taxallus ? "Siz: " : "Sizning kodingiz: "), yarat("b", "", mening.taxallus ? "@" + mening.taxallus : mening.kod), document.createTextNode(" — "));
  const nusxa = yarat("button", "matn-tugma", "havolani nusxalash"); nusxa.type = "button";
  nusxa.addEventListener("click", async () => { nusxa.textContent = (await nusxaOl(profilManzili(mening))) ? "nusxalandi ✓" : "nusxa olinmadi"; });
  meniki.appendChild(nusxa);
  qosh.append(qator, takliflar, xabar, meniki);
  s.appendChild(qosh);

  yubor.addEventListener("click", async () => {
    const t = kirit.value.trim().toLowerCase();
    const izlash = izlashniAniqla(t);
    if (!izlash) { xabar.textContent = "Taxallus (masalan: @mirzo) yoki 6 belgili kod kiriting."; return; }
    if (izlash === mening.kod || izlash === "@" + mening.taxallus || izlash === mening.taxallus) { xabar.textContent = "Bu sizning o'zingiz."; return; }
    yubor.disabled = true;
    const natija = await kitobdoshTaklifi(m, izlash);
    yubor.disabled = false;
    xabar.textContent = natija;
    if (natija.startsWith("Taklif yuborildi")) { kirit.value = ""; setTimeout(kitobdoshlarniChiz, 800); }
  });

  const { data: qatorlar, error } = await m.from("kitobdoshlar").select("id,kimdan,kimga,holat,vaqt").order("vaqt", { ascending: false });
  if (error) { s.appendChild(yarat("p", "bosh-holat", "Ro'yxatni yuklab bo'lmadi.")); return; }
  const boshqa = (r) => (r.kimdan === mening.id ? r.kimga : r.kimdan);
  const profillar = await profillarniOl(m, qatorlar.map(boshqa));

  const kelgan = qatorlar.filter((r) => r.holat === "kutilmoqda" && r.kimga === mening.id);
  const dostlar = qatorlar.filter((r) => r.holat === "qabul");
  const yuborilgan = qatorlar.filter((r) => r.holat === "kutilmoqda" && r.kimdan === mening.id);

  if (kelgan.length) {
    const q = bolim(s, `Kelgan takliflar (${kelgan.length})`);
    kelgan.forEach((r) => {
      const k = yarat("div", "odam-qator");
      k.appendChild(profilHavola(profillar[r.kimdan]));
      const ha = kichikTugma("Qabul qilish", "tanlangan"), yoq = yopishTugmasi("Rad etish");
      ha.addEventListener("click", async () => { ha.disabled = yoq.disabled = true; await m.from("kitobdoshlar").update({ holat: "qabul" }).eq("id", r.id); kitobdoshlarniChiz(); });
      yoq.addEventListener("click", async () => { ha.disabled = yoq.disabled = true; await m.from("kitobdoshlar").delete().eq("id", r.id); kitobdoshlarniChiz(); });
      const t = yarat("div", "tugmalar"); t.append(ha, yoq); k.appendChild(t);
      q.appendChild(k);
    });
  }

  if (dostlar.length) await kitobdoshlarOqiyapti(m, s, dostlar.map(boshqa), profillar);

  const q = bolim(s, `Kitobdoshlarim (${dostlar.length})`);
  if (!dostlar.length) q.appendChild(yarat("p", "bosh-holat", "Hali kitobdoshlaringiz yo'q. Kodingizni do'stlaringizga yuboring yoki ularning kodini kiriting."));
  dostlar.forEach((r) => {
    const p = profillar[boshqa(r)];
    const k = yarat("div", "odam-qator");
    k.appendChild(profilHavola(p));
    const t = yarat("div", "tugmalar");
    t.appendChild(havola("#birga/yangi/" + boshqa(r), "amal", "Birga o'qish"));
    const ochir = yopishTugmasi("Olib tashlash");
    ochir.addEventListener("click", async () => {
      if (!confirm(`${p ? p.ism : "Bu odam"}ni kitobdoshlardan olib tashlaysizmi?`)) return;
      await m.from("kitobdoshlar").delete().eq("id", r.id); kitobdoshlarniChiz();
    });
    t.appendChild(ochir); k.appendChild(t);
    q.appendChild(k);
  });

  if (yuborilgan.length) {
    const q2 = bolim(s, "Yuborilgan takliflar");
    yuborilgan.forEach((r) => {
      const k = yarat("div", "odam-qator");
      k.appendChild(profilHavola(profillar[r.kimga]));
      const bekor = kichikTugma("Bekor qilish");
      bekor.addEventListener("click", async () => { await m.from("kitobdoshlar").delete().eq("id", r.id); kitobdoshlarniChiz(); });
      k.appendChild(bekor);
      q2.appendChild(k);
    });
  }

  // Tavsiyalar (kompyuterda o'ng ustunda ham bor — u yerda bu bo'lim yashiriladi)
  try {
    const { data: tavsiya } = await m.rpc("kitobdosh_tavsiyalari", { p_soni: 5 });
    if (tavsiya && tavsiya.length) {
      const q3 = bolim(s, "Tavsiya etiladi");
      q3.parentElement && q3.previousElementSibling && q3.previousElementSibling.classList.add("tavsiya-sarlavha");
      q3.classList.add("tavsiya-bolim");
      tavsiya.forEach((p) => {
        const k = yarat("div", "odam-qator");
        k.appendChild(profilHavola(p));
        const b = kichikTugma("Qo'shish");
        b.addEventListener("click", async () => {
          b.disabled = true;
          const natija = await kitobdoshTaklifi(m, p.kod);
          const ok = /^Taklif yuborildi|allaqachon/.test(natija);
          b.textContent = t(ok ? "Yuborildi" : "Qo'shish"); b.disabled = ok; b.title = ok ? "" : natija;
        });
        k.appendChild(b);
        q3.appendChild(k);
      });
    }
  } catch (e) { /* tavsiyasiz */ }
}

// Ro'yxat qatoridagi «×» tugmasi (olib tashlash, rad etish)
function yopishTugmasi(nom) {
  const b = yarat("button", "amal yopish-amal"); b.type = "button";
  b.innerHTML = ikonka("yopish", 16); b.title = t(nom); b.setAttribute("aria-label", t(nom));
  return b;
}
const kitobdoshTanlagichOchiqmi = (quti) => { const r = quti.querySelector(".kitobxon-takliflar"); return r && !r.classList.contains("yashirin") && r.querySelector(".kitobxon-taklif.faol"); };

// Kitobdoshlar nima o'qiyapti: hozir o'qiyotganlari va oxirgi 30 kunda tugatganlari (eng yangisi tepada)
function jarayonMatni(k) {
  return k.sahifalar && k.sahifa != null ? `${Math.min(k.sahifa, k.sahifalar)} / ${k.sahifalar} sahifa · ${k.foiz}%` : `${k.foiz}%`;
}
async function kitobdoshlarOqiyapti(m, s, idlar, profillar) {
  const oyOldin = new Date(Date.now() - 30 * 86400000).toISOString();
  const { data, error } = await m.from("kitob_javoni")
    .select("id,profil_id,kitob,muallif,holat,foiz,sahifa,sahifalar,baho,muqova,yangilangan")
    .in("profil_id", idlar).in("holat", ["oqiyapman", "oqidim"]).gt("yangilangan", oyOldin)
    .order("yangilangan", { ascending: false }).limit(30);
  if (error) return;
  const q = bolim(s, "Kitobdoshlar nima o'qiyapti");
  if (!data.length) { q.appendChild(yarat("p", "bosh-holat", "Kitobdoshlaringiz hozircha hech narsa o'qimayapti. Birga o'qishni taklif qiling!")); return; }
  data.forEach((k) => {
    const p = profillar[k.profil_id];
    const qator = yarat("div", "jarayon-qator");
    qator.appendChild(muqovaEl(k.kitob, true, k.muqova));
    const ong = yarat("div", "jarayon-ong");
    const kim = yarat("div", "jarayon-kim");
    kim.append(profilHavola(p, true), yarat("small", "", vaqtOldin(k.yangilangan)));
    ong.append(kim, yarat("b", "", "«" + k.kitob + "»" + (k.muallif ? " — " + k.muallif : "")));
    if (k.holat === "oqidim") {
      const t = yarat("span", "kichik-matn jarayon-tugadi", "O'qib tugatdi" + (k.sahifalar ? ` · ${k.sahifalar} sahifa` : ""));
      ong.appendChild(t);
      if (k.baho) ong.appendChild(yulduzlarEl(k.baho));
    } else {
      ong.append(foizChizigi(k.foiz), yarat("span", "kichik-matn", jarayonMatni(k)));
    }
    qator.appendChild(ong);
    q.appendChild(qator);
  });
}

// Kiritilgan matndan qidiruvni ajratish: "@mirzo", "mirzo", "sitata.uz/mirzo", "sitata.uz/@mirzo", "#@mirzo", "?p=t2h2pm", "t2h2pm"
function izlashniAniqla(t) {
  const kod = (t.match(/[?&]p=([a-z0-9]{6})/) || [])[1];
  if (kod) return kod;
  const tx = (t.match(/(?:^|[\/#])@([a-z0-9_]{3,20})\/?$/) || [])[1]
    || (t.match(/sitata\.uz\/([a-z0-9_]{3,20})\/?$/) || [])[1];   // yangi manzil: sitata.uz/mirzo
  if (tx) return "@" + tx;
  return /^[a-z0-9_]{3,20}$/.test(t) ? t : null;
}

// Taxallus yoki kod bo'yicha kitobdoshlik taklifi; natija matnini qaytaradi.
// "@..." — faqat taxallus; 6 belgili qiymat — avval kod, keyin taxallus; boshqasi — taxallus.
async function kitobdoshTaklifi(m, izlash) {
  const ol = async (ustun, qiymat) => (await m.from("profillar").select("id,ism").eq(ustun, qiymat).maybeSingle()).data;
  let p = null;
  if (izlash.startsWith("@")) p = await ol("taxallus", taxallusniTozala(izlash));
  else {
    if (/^[a-z0-9]{6}$/.test(izlash)) p = await ol("kod", izlash);
    if (!p && TAXALLUS_SHAKLI.test(izlash)) p = await ol("taxallus", izlash);
  }
  if (!p) return "Bunday foydalanuvchi topilmadi.";
  if (p.id === mening.id) return "Bu sizning o'z profilingiz.";
  const { error } = await m.from("kitobdoshlar").insert({ kimdan: mening.id, kimga: p.id });
  if (!error) return `Taklif yuborildi — ${p.ism} qabul qilsa, kitobdosh bo'lasiz.`;
  if (error.code === "23505") return `${p.ism} bilan allaqachon kitobdoshsiz yoki taklif yuborilgan.`;
  return "Taklif yuborilmadi — qayta urinib ko'ring.";
}

// Boshqa odamning profil sahifasidagi tugma
function kitobdoshTugmasi(profil) {
  const quti = yarat("div", "kitobdosh-quti");
  if (!BAZA_YOQIQ) return quti;
  if (!mening) { quti.appendChild(havola("#profilim", "ikkilamchi havola-tugma", "Kitobdosh bo'lish uchun profil oching")); return quti; }
  (async () => {
    try {
      const m = await mijozOl();
      const uid = await kirish();
      if (uid !== mening.id) return;
      const { data } = await m.from("kitobdoshlar").select("id,kimdan,holat")
        .or(`and(kimdan.eq.${mening.id},kimga.eq.${profil.id}),and(kimdan.eq.${profil.id},kimga.eq.${mening.id})`).maybeSingle();
      quti.innerHTML = "";
      if (data && data.holat === "qabul") {
        quti.append(yarat("p", "kichik-matn", "✓ Kitobdoshingiz"), havola("#birga/yangi/" + profil.id, "ikkilamchi havola-tugma", "Birga o'qishga taklif qilish"),
          havola("#duellar/yangi/" + profil.id, "ikkilamchi havola-tugma", "Duelga chaqirish"));
      } else if (data && data.kimdan === mening.id) {
        quti.appendChild(yarat("p", "kichik-matn", "Kitobdoshlik taklifi yuborilgan — javob kutilmoqda."));
      } else if (data) {
        quti.appendChild(havola("#kitobdoshlar", "ikkilamchi havola-tugma", "Sizga taklif yuborgan — javob berish"));
      } else {
        const b = yarat("button", "ikkilamchi", "Kitobdosh bo'lish"); b.type = "button";
        b.addEventListener("click", async () => {
          b.disabled = true;
          const natija = await kitobdoshTaklifi(m, profil.kod);   // kod — eng aniq
          quti.innerHTML = ""; quti.appendChild(yarat("p", "kichik-matn", natija));
        });
        quti.appendChild(b);
      }
    } catch (e) { /* tugmasiz qoladi */ }
  })();
  return quti;
}

// ---------- Birga o'qiymiz ----------
function birgaChiz(param) {
  const [birinchi, ikkinchi] = (param || "").split("/");
  if (birinchi === "yangi") return yangiOqishChiz(ikkinchi);
  if (/^\d+$/.test(birinchi || "")) return oqishChiz(Number(birinchi));
  return oqishlarRoyxati();
}

function foizChizigi(foiz) {
  const c = yarat("div", "foiz-chiziq"); const t = yarat("span"); t.style.width = foiz + "%"; c.appendChild(t); return c;
}

async function oqishlarRoyxati() {
  const s = $("birgaSahifa");
  s.innerHTML = "";
  s.appendChild(yarat("h2", "sahifa-sarlavha", "Birga o'qiymiz"));
  s.appendChild(yarat("p", "sahifa-izoh", "Kitob tanlang, kitobdoshlaringizni taklif qiling va bir-biringizning qayergacha o'qiganingizni kuzating."));
  const m = await profilniTekshir(s);
  if (!m) return;
  const yangi = havola("#birga/yangi", "asosiy birga-yangi", "");
  yangi.innerHTML = ikonka("plyus", 18); yangi.appendChild(yarat("span", "", t("Yangi birga o'qish")));
  s.appendChild(yangi);

  const { data: azoliklar, error } = await m.from("oqish_azolari").select("oqish_id,holat,foiz").eq("profil_id", mening.id);
  if (error) { s.appendChild(yarat("p", "bosh-holat", "Yuklab bo'lmadi.")); return; }
  const idlar = azoliklar.filter((a) => a.holat !== "rad").map((a) => a.oqish_id);
  if (!idlar.length) { s.appendChild(yarat("p", "bosh-holat", "Hali birga o'qish yo'q — birinchisini boshlang!")); return; }
  const [{ data: oqishlar }, { data: azolar }] = await Promise.all([
    m.from("oqishlar").select("id,kitob,muallif,yaratuvchi,tugash,yaratilgan").in("id", idlar).order("yaratilgan", { ascending: false }),
    m.from("oqish_azolari").select("oqish_id,profil_id,holat,foiz").in("oqish_id", idlar),
  ]);
  const profillar = await profillarniOl(m, (oqishlar || []).map((o) => o.yaratuvchi));
  const menikiQayerda = (id) => azoliklar.find((a) => a.oqish_id === id);

  const takliflar = (oqishlar || []).filter((o) => menikiQayerda(o.id).holat === "taklif");
  const faollar = (oqishlar || []).filter((o) => menikiQayerda(o.id).holat === "qabul");

  if (takliflar.length) {
    const q = bolim(s, `Sizga takliflar (${takliflar.length})`);
    takliflar.forEach((o) => {
      const k = havola("#birga/" + o.id, "iqtibos-karta oqish-karta");
      k.append(yarat("b", "oqish-kitob", "«" + o.kitob + "»"), yarat("span", "kichik-matn", (o.muallif ? o.muallif + " · " : "") + "taklif qildi: " + (profillar[o.yaratuvchi] || {}).ism),
        yarat("span", "tugmacha", "Ko'rish va javob berish"));
      q.appendChild(k);
    });
  }
  const q = bolim(s, "O'qiyotganlarim");
  if (!faollar.length) q.appendChild(yarat("p", "bosh-holat", "Hozircha yo'q."));
  faollar.forEach((o) => {
    const ishtirokchilar = (azolar || []).filter((a) => a.oqish_id === o.id && a.holat === "qabul");
    const k = havola("#birga/" + o.id, "iqtibos-karta oqish-karta");
    k.append(yarat("b", "oqish-kitob", "«" + o.kitob + "»"),
      yarat("span", "kichik-matn", `${o.muallif ? o.muallif + " · " : ""}${ishtirokchilar.length} kishi o'qiyapti`),
      yarat("span", "kichik-matn", `Siz: ${menikiQayerda(o.id).foiz}%`), foizChizigi(menikiQayerda(o.id).foiz));
    q.appendChild(k);
  });
}

// #birga/yangi/<kitobdosh_id> — kitobdosh oldindan belgilangan; #birga/yangi/kitob-<javon_id> — javondagi kitob tanlangan
async function yangiOqishChiz(param) {
  const javonKitobId = /^kitob-\d+$/.test(param || "") ? Number(param.slice(6)) : null;
  const tanlanganId = javonKitobId ? null : param;
  const s = $("birgaSahifa");
  s.innerHTML = "";
  s.appendChild(havola("#birga", "orqaga", "← Birga o'qiymiz"));
  s.appendChild(yarat("h2", "sahifa-sarlavha", "Yangi birga o'qish"));
  const m = await profilniTekshir(s);
  if (!m) return;

  const { data: qatorlar } = await m.from("kitobdoshlar").select("kimdan,kimga").eq("holat", "qabul");
  const dostIdlar = (qatorlar || []).map((r) => (r.kimdan === mening.id ? r.kimga : r.kimdan));
  const profillar = await profillarniOl(m, dostIdlar);
  if (!dostIdlar.length) {
    const q = yarat("div", "vik-quti markaz");
    q.append(yarat("p", "", "Birga o'qish uchun avval kitobdosh qo'shing."), havola("#kitobdoshlar", "asosiy", "Kitobdoshlar"));
    s.appendChild(q);
    return;
  }

  const forma = yarat("div", "karta-sozlama");
  const qator = (nom, ...ichi) => { const q = yarat("div", "sozlama-qator"); q.append(yarat("span", "sozlama-nom", nom), ...ichi); return q; };
  const kitobTanla = yarat("select", "tanlash");
  const boshqa = "__boshqa__";
  [["", "— Kitobni tanlang —"], ...KITOBLAR.map((k, i) => [String(i), `${k.nom} — ${k.muallif}`]), [boshqa, "Boshqa kitob (o'zim yozaman)…"]]
    .forEach(([v, t]) => { const o = yarat("option", "", t); o.value = v; kitobTanla.appendChild(o); });
  const kitobYoz = yarat("input", "matn-maydon bir-qator yashirin"); kitobYoz.placeholder = "Kitob nomi"; kitobYoz.maxLength = 120;
  const muallifYoz = yarat("input", "matn-maydon bir-qator yashirin"); muallifYoz.placeholder = "Muallifi (ixtiyoriy)"; muallifYoz.maxLength = 60;
  kitobTanla.addEventListener("change", () => {
    const b = kitobTanla.value === boshqa;
    kitobYoz.classList.toggle("yashirin", !b); muallifYoz.classList.toggle("yashirin", !b);
    if (b) kitobYoz.focus();
  });
  forma.appendChild(qator("Kitob", kitobTanla, kitobYoz, muallifYoz));

  const dostlar = yarat("div", "dost-tanlov");
  dostIdlar.forEach((id) => {
    const l = yarat("label", "belgilash");
    const cb = yarat("input"); cb.type = "checkbox"; cb.value = id; cb.checked = id === tanlanganId;
    l.append(cb, document.createTextNode(" " + ((profillar[id] || {}).ism || "Noma'lum")));
    dostlar.appendChild(l);
  });
  forma.appendChild(qator("Kimlarni taklif qilasiz?", dostlar));

  const xabar = yarat("textarea", "matn-maydon"); xabar.rows = 2; xabar.maxLength = 300; xabar.placeholder = "Xabar (ixtiyoriy): masalan, «Har kuni 20 betdan o'qiymiz»";
  forma.appendChild(qator("Xabar", xabar));
  // Javondagi o'z kitob faylini ulashish (faqat saytda o'qiladigan formatlar)
  const { data: fayllilar } = await m.from("kitob_javoni").select("id,kitob,muallif,fayl_nomi,fayl_yoli")
    .eq("profil_id", mening.id).not("fayl_yoli", "is", null).order("qoshilgan", { ascending: false });
  const oqiladigan = (fayllilar || []).filter((f) => faylTuri(f.fayl_nomi || f.fayl_yoli) !== "yuklab");
  const faylTanla = yarat("select", "tanlash");
  [["", oqiladigan.length ? "— Fayl ulashmayman —" : "— Javoningizda saytda o'qiladigan fayl yo'q —"],
   ...oqiladigan.map((f) => [String(f.id), `${f.kitob} (${(kengaytma(f.fayl_nomi) || "").toUpperCase()})`])]
    .forEach(([v, t]) => { const o = yarat("option", "", t); o.value = v; faylTanla.appendChild(o); });
  faylTanla.disabled = !oqiladigan.length;
  // Javondan kelgan bo'lsa — kitob va (bo'lsa) faylni oldindan to'ldiramiz
  if (javonKitobId) {
    const { data: jk } = await m.from("kitob_javoni").select("id,kitob,muallif").eq("id", javonKitobId).maybeSingle();
    if (jk) {
      const royxatda = KITOBLAR.findIndex((x) => x.nom.toLowerCase() === jk.kitob.toLowerCase());
      if (royxatda >= 0) kitobTanla.value = String(royxatda);
      else { kitobTanla.value = boshqa; kitobTanla.dispatchEvent(new Event("change")); kitobYoz.value = jk.kitob; muallifYoz.value = jk.muallif || ""; }
      if (oqiladigan.some((f) => f.id === jk.id)) faylTanla.value = String(jk.id);
    }
  }
  faylTanla.addEventListener("change", () => {
    const f = oqiladigan.find((x) => String(x.id) === faylTanla.value);
    if (f && kitobTanla.value === "") { kitobTanla.value = boshqa; kitobTanla.dispatchEvent(new Event("change")); kitobYoz.value = f.kitob; muallifYoz.value = f.muallif || ""; }
  });
  forma.appendChild(qator("Kitob faylini ulashish (ixtiyoriy)", faylTanla,
    yarat("p", "kichik-matn", "Taklifni qabul qilgan kitobdoshlaringiz faylni faqat saytda o'qiy oladi — yuklab olish va nusxalash yopiq. Formatlar: PDF, EPUB, FB2, TXT, audio.")));

  const sana = yarat("input", "matn-maydon bir-qator"); sana.type = "date";
  sana.min = new Date().toISOString().slice(0, 10);
  forma.appendChild(qator("Qachongacha o'qib tugatamiz? (ixtiyoriy)", sana));
  s.appendChild(forma);

  const tugma = yarat("button", "asosiy", "Taklif yuborish"); tugma.type = "button";
  const holatMatni = yarat("p", "ulash-xabar");
  s.append(tugma, holatMatni);

  tugma.addEventListener("click", async () => {
    let kitob, muallif;
    if (kitobTanla.value === boshqa) { kitob = kitobYoz.value.trim(); muallif = muallifYoz.value.trim() || null; }
    else if (kitobTanla.value !== "") { const k = KITOBLAR[Number(kitobTanla.value)]; kitob = k.nom; muallif = k.muallif; }
    const tanlanganlar = [...dostlar.querySelectorAll("input:checked")].map((c) => c.value);
    if (!kitob) { holatMatni.textContent = "Kitobni tanlang yoki nomini yozing."; return; }
    if (!tanlanganlar.length) { holatMatni.textContent = "Kamida bitta kitobdoshni tanlang."; return; }
    tugma.disabled = true; holatMatni.textContent = "Yuborilmoqda…";
    try {
      const { data: oqish, error } = await m.from("oqishlar")
        .insert({ kitob, muallif, xabar: xabar.value.trim() || null, tugash: sana.value || null, yaratuvchi: mening.id,
          fayl_kitob_id: faylTanla.value ? Number(faylTanla.value) : null })
        .select("id").single();
      if (error) throw error;
      const { error: e2 } = await m.from("oqish_azolari").insert([
        { oqish_id: oqish.id, profil_id: mening.id, holat: "qabul" },
        ...tanlanganlar.map((id) => ({ oqish_id: oqish.id, profil_id: id, holat: "taklif" })),
      ]);
      if (e2) throw e2;
      location.hash = "#birga/" + oqish.id;
    } catch (e) {
      tugma.disabled = false;
      holatMatni.textContent = "Yuborilmadi — qayta urinib ko'ring.";
    }
  });
}

async function oqishChiz(id) {
  const s = $("birgaSahifa");
  s.innerHTML = "";
  s.appendChild(havola("#birga", "orqaga", "← Birga o'qiymiz"));
  const m = await profilniTekshir(s);
  if (!m) return;
  const [{ data: o }, { data: azolar }] = await Promise.all([
    m.from("oqishlar").select("id,kitob,muallif,xabar,tugash,yaratuvchi,yaratilgan,fayl_kitob_id").eq("id", id).maybeSingle(),
    m.from("oqish_azolari").select("profil_id,holat,foiz,sahifa,izoh,yangilangan").eq("oqish_id", id),
  ]);
  if (!o) { s.appendChild(yarat("p", "bosh-holat", "Bu birga o'qish topilmadi yoki siz unda qatnashmaysiz.")); return; }
  const profillar = await profillarniOl(m, (azolar || []).map((a) => a.profil_id).concat(o.yaratuvchi));
  const men = (azolar || []).find((a) => a.profil_id === mening.id);

  const bosh = yarat("div", "oqish-bosh");
  bosh.append(yarat("p", "kichik-matn", "Birga o'qiymiz"), yarat("h2", "", "«" + o.kitob + "»"));
  if (o.muallif) bosh.appendChild(yarat("p", "kichik-matn", o.muallif));
  const yaratuvchi = yarat("p", "kichik-matn"); yaratuvchi.append(document.createTextNode("Boshlagan: "), profilHavola(profillar[o.yaratuvchi]));
  bosh.appendChild(yaratuvchi);
  if (o.tugash) {
    const qolgan = Math.ceil((new Date(o.tugash) - new Date(new Date().toISOString().slice(0, 10))) / 86400000);
    bosh.appendChild(yarat("p", "kichik-matn", `Maqsad: ${new Date(o.tugash).toLocaleDateString("uz")} gacha` +
      (qolgan > 0 ? ` · ${qolgan} kun qoldi` : qolgan === 0 ? " · bugun oxirgi kun" : " · muddat o'tdi")));
  }
  if (o.xabar) bosh.appendChild(yarat("blockquote", "oqish-xabar", o.xabar));

  // Ulashilgan kitob fayli: egasi — odatdagidek; qabul qilgan kitobdosh — faqat o'qish rejimida
  let jamiSahifa = null;
  if (o.fayl_kitob_id) {
    const { data: fk } = await m.from("kitob_javoni").select("id,kitob,muallif,fayl_yoli,fayl_nomi,fayl_hajmi,fayl_turi,fayl_qismlar,profil_id,muqova,sahifalar,sahifa,foiz,holat").eq("id", o.fayl_kitob_id).maybeSingle();
    if (fk) jamiSahifa = fk.sahifalar || null;
    if (fk && fk.fayl_yoli) {
      const fq = yarat("div", "ulashilgan-fayl");
      fq.append(muqovaEl(fk.kitob, false, fk.muqova), yarat("div", ""));
      const ich = fq.lastChild;
      ich.append(yarat("b", "", "Kitob fayli ulashilgan"), yarat("span", "kichik-matn", `${(kengaytma(fk.fayl_nomi) || "").toUpperCase()} · faqat saytda o'qiladi`));
      const ozi = fk.profil_id === mening.id;
      if (ozi || (men && men.holat === "qabul")) {
        const b = yarat("button", "kichik", ozi ? "O'qish" : "O'qish"); b.type = "button";
        // O'qiyotganda: ishtirokchi sifatidagi joyim avtomatik yoziladi (egasida — javondagi kitobi ham)
        const javonYoz = ozi ? oqishJoyiniYozgich(m, fk) : null;
        let kech = null;
        const joy = (sahifa, foiz) => {
          if (javonYoz) javonYoz(sahifa, foiz);
          if (!men || men.holat !== "qabul" || foiz == null || (foiz === men.foiz && sahifa === men.sahifa)) return;
          men.foiz = foiz; men.sahifa = sahifa;
          clearTimeout(kech);
          kech = setTimeout(() => {
            m.from("oqish_azolari").update({ foiz, sahifa, yangilangan: new Date().toISOString() }).eq("oqish_id", id).eq("profil_id", mening.id).then(() => {});
          }, 1200);
        };
        b.addEventListener("click", () => oquvchiniOch(m, { ...fk, id: "birga-" + o.id, matn_id: fk.id }, {
          himoya: !ozi, joy, yopilganda: () => { if (location.hash === "#birga/" + id) oqishChiz(id); },
        }));
        ich.appendChild(b);
      } else ich.appendChild(yarat("span", "kichik-matn", "Taklifni qabul qilsangiz, kitobni shu yerda o'qiy olasiz."));
      bosh.appendChild(fq);
    } else if (o.yaratuvchi !== mening.id) {
      bosh.appendChild(yarat("p", "kichik-matn", "Ulashilgan kitob fayli o'chirilgan."));
    }
  }
  s.appendChild(bosh);

  // Taklifga javob
  if (men && men.holat === "taklif") {
    const q = yarat("div", "vik-quti markaz");
    q.appendChild(yarat("p", "", "Sizni shu kitobni birga o'qishga taklif qilishdi."));
    const ha = yarat("button", "asosiy", "Qo'shilaman"); ha.type = "button";
    const yoq = yarat("button", "ikkilamchi", "Rad etaman"); yoq.type = "button";
    const javob = async (holatNomi) => {
      ha.disabled = yoq.disabled = true;
      await m.from("oqish_azolari").update({ holat: holatNomi, yangilangan: new Date().toISOString() }).eq("oqish_id", id).eq("profil_id", mening.id);
      holatNomi === "rad" ? (location.hash = "#birga") : oqishChiz(id);
    };
    ha.addEventListener("click", () => javob("qabul")); yoq.addEventListener("click", () => javob("rad"));
    q.append(ha, yoq);
    s.appendChild(q);
  }

  // O'z holatimni yangilash
  if (men && men.holat === "qabul") {
    const q = yarat("div", "iqtibos-karta mening-holatim");
    q.appendChild(yarat("b", "", "Qayergacha o'qidingiz?"));
    if (o.fayl_kitob_id) q.appendChild(yarat("small", "kichik-matn", "Kitobni shu yerda o'qisangiz, joyingiz o'zi yozib boriladi."));
    const foizMatn = yarat("span", "foiz-matn", men.foiz + "%");
    const surgich = yarat("input", "surgich"); surgich.type = "range"; surgich.min = 0; surgich.max = 100; surgich.step = 5; surgich.value = men.foiz;
    surgich.addEventListener("input", () => { foizMatn.textContent = surgich.value + "%"; });
    const izoh = yarat("input", "matn-maydon bir-qator"); izoh.maxLength = 200; izoh.placeholder = "Qisqa izoh (ixtiyoriy): masalan, «3-bob juda ta'sirli»"; izoh.value = men.izoh || "";
    const saqla = yarat("button", "kichik", "Saqlash"); saqla.type = "button";
    const natija = yarat("span", "kichik-matn");
    saqla.addEventListener("click", async () => {
      saqla.disabled = true;
      const f = Number(surgich.value);
      const { error } = await m.from("oqish_azolari").update({ foiz: f, sahifa: jamiSahifa ? Math.round((f / 100) * jamiSahifa) : null, izoh: izoh.value.trim() || null, yangilangan: new Date().toISOString() })
        .eq("oqish_id", id).eq("profil_id", mening.id);
      saqla.disabled = false;
      if (error) { natija.textContent = "Saqlanmadi."; return; }
      oqishChiz(id);
    });
    const qator1 = yarat("div", "surgich-qator"); qator1.append(surgich, foizMatn);
    const qator2 = yarat("div", "profil-forma"); qator2.append(izoh, saqla);
    q.append(qator1, qator2, natija);
    s.appendChild(q);
  }

  // Ishtirokchilar
  const royxat = bolim(s, "Ishtirokchilar");
  const tartib = { qabul: 0, taklif: 1, rad: 2 };
  (azolar || []).sort((a, b) => tartib[a.holat] - tartib[b.holat] || b.foiz - a.foiz).forEach((a) => {
    const k = yarat("div", "ishtirokchi" + (a.profil_id === mening.id ? " meniki" : ""));
    const yuqori = yarat("div", "ishtirokchi-yuqori");
    yuqori.appendChild(profilHavola(profillar[a.profil_id]));
    yuqori.appendChild(yarat("span", "kichik-matn", a.holat === "qabul" ? (a.foiz === 100 ? "tugatdi ✓"
      : jamiSahifa && a.sahifa != null ? `${Math.min(a.sahifa, jamiSahifa)} / ${jamiSahifa} sahifa · ${a.foiz}%` : a.foiz + "%")
      : a.holat === "taklif" ? "taklif kutilmoqda" : "rad etdi"));
    k.appendChild(yuqori);
    if (a.holat === "qabul") {
      k.appendChild(foizChizigi(a.foiz));
      if (a.yangilangan && (a.foiz > 0 || a.izoh)) k.appendChild(yarat("small", "kichik-matn", "yangilandi: " + vaqtOldin(a.yangilangan)));
    }
    if (a.izoh) k.appendChild(yarat("p", "ishtirokchi-izoh", "«" + a.izoh + "»"));
    royxat.appendChild(k);
  });

  // Yaratuvchi o'chira oladi
  if (o.yaratuvchi === mening.id) {
    const ochir = yarat("button", "matn-tugma xavfli", "Bu birga o'qishni o'chirish"); ochir.type = "button";
    ochir.addEventListener("click", async () => {
      if (!confirm("Birga o'qishni hamma uchun o'chirasizmi?")) return;
      await m.from("oqishlar").delete().eq("id", id);
      location.hash = "#birga";
    });
    s.appendChild(ochir);
  }
}

// ---------- Bildirishnomalar (🔔) ----------
const qongiroq = $("qongiroq"), bildirishPanel = $("bildirishPanel");
let bildirishnomalar = [];

async function bildirishMijozi() {
  if (!BAZA_YOQIQ || !mening) return null;
  const m = await mijozOl();
  const { data } = await m.auth.getSession();           // yangi anonim sessiya ochmaymiz — faqat borini tekshiramiz
  if (!data || !data.session || data.session.user.id !== mening.id) return null;
  return m;
}

async function bildirishnomalarniYukla() {
  try {
    const m = await bildirishMijozi();
    if (!m) { qongiroq.classList.add("yashirin"); return; }
    qongiroq.classList.remove("yashirin");
    const { data } = await m.from("bildirishnomalar").select("id,matn,havola,oqildi,vaqt").order("vaqt", { ascending: false }).limit(20);
    bildirishnomalar = data || [];
    const oqilmagan = bildirishnomalar.filter((b) => !b.oqildi).length;
    const son = $("qongiroqSon");
    son.textContent = oqilmagan > 9 ? "9+" : String(oqilmagan);
    son.classList.toggle("yashirin", oqilmagan === 0);
    qongiroq.setAttribute("aria-label", oqilmagan ? `Bildirishnomalar: ${oqilmagan} ta yangi` : "Bildirishnomalar");
    if (!bildirishPanel.classList.contains("yashirin")) panelniChiz();
  } catch (e) { /* keyingi safar */ }
}

function vaqtOldin(vaqt) {
  const daqiqa = Math.round((Date.now() - new Date(vaqt)) / 60000);
  if (daqiqa < 1) return "hozirgina";
  if (daqiqa < 60) return daqiqa + " daqiqa oldin";
  if (daqiqa < 1440) return Math.round(daqiqa / 60) + " soat oldin";
  return Math.round(daqiqa / 1440) + " kun oldin";
}

function panelniChiz() {
  bildirishPanel.innerHTML = "";
  const yuqori = yarat("div", "panel-yuqori");
  yuqori.appendChild(yarat("b", "", "Bildirishnomalar"));
  if (bildirishnomalar.some((b) => !b.oqildi)) {
    const hammasi = yarat("button", "matn-tugma", "Hammasini o'qildi"); hammasi.type = "button";
    hammasi.addEventListener("click", async (e) => {
      e.stopPropagation();
      const m = await bildirishMijozi(); if (!m) return;
      await m.from("bildirishnomalar").update({ oqildi: true }).eq("kimga", mening.id).eq("oqildi", false);
      bildirishnomalarniYukla();
    });
    yuqori.appendChild(hammasi);
  }
  bildirishPanel.appendChild(yuqori);
  if (!bildirishnomalar.length) { bildirishPanel.appendChild(yarat("p", "bosh-holat", "Hozircha bildirishnoma yo'q.")); return; }
  bildirishnomalar.forEach((b) => {
    const a = yarat("button", "bildirish" + (b.oqildi ? "" : " yangi")); a.type = "button";
    a.append(yarat("span", "", b.matn), yarat("small", "", vaqtOldin(b.vaqt)));
    a.addEventListener("click", async () => {
      bildirishPanel.classList.add("yashirin"); qongiroq.setAttribute("aria-expanded", "false");
      if (!b.oqildi) {
        const m = await bildirishMijozi();
        if (m) await m.from("bildirishnomalar").update({ oqildi: true }).eq("id", b.id);
      }
      if (b.havola && b.havola.startsWith("?")) location.href = SAYT_MANZILI + b.havola;
      else if (b.havola) { if (location.hash === b.havola) sahifaniKor(); else location.hash = b.havola; }
      bildirishnomalarniYukla();
    });
    bildirishPanel.appendChild(a);
  });
}

qongiroq.addEventListener("click", (e) => {
  e.stopPropagation();
  menyuniYop();
  const ochiq = bildirishPanel.classList.toggle("yashirin") === false;
  qongiroq.setAttribute("aria-expanded", String(ochiq));
  if (ochiq) { panelniChiz(); bildirishnomalarniYukla(); }
});
document.addEventListener("click", (e) => {
  if (!bildirishPanel.contains(e.target) && e.target !== qongiroq) { bildirishPanel.classList.add("yashirin"); qongiroq.setAttribute("aria-expanded", "false"); }
});

function bildirishnomalarniBoshla() {
  bildirishnomalarniYukla();
  setInterval(() => { if (document.visibilityState === "visible") bildirishnomalarniYukla(); }, 60000);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") bildirishnomalarniYukla(); });
}
menyuTugma.addEventListener("click", () => { bildirishPanel.classList.add("yashirin"); qongiroq.setAttribute("aria-expanded", "false"); });
window.addEventListener("hashchange", () => { if (mening && qongiroq.classList.contains("yashirin")) bildirishnomalarniYukla(); });
