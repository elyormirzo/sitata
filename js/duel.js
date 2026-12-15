// ===== NAVBATLI DUEL (do'st keyinroq o'ynaydi) =====
// Onlayn duelning bir turi (js/jang.js): do'st hozir saytda bo'lmasa — avval siz 10 ta savolga javob berasiz,
// u kirganda xuddi shu savollarga javob beradi. Do'stni chaqirish oynasida «⏳ Keyinroq» tugmasi.
// Manzillar: #duellar/yangi/<profil-id> — darhol boshlanadi, #duel/<id> — natija yoki o'ynash.
// Ro'yxat — «Mening duellarim» (#jang/mening) ichida. Baza: duellar, duelni_yakunla, duelni_rad_et — supabase/duel.sql

const DUEL_IQTIBOS = { nom: "«Kim aytgan?»", belgi: "❝", izoh: "Iqtibos muallifini toping" };
const DUEL_ARALASH = { nom: "Aralash savollar", belgi: "🎲" };
const duelMavzusi = (k) => (k === "iqtibos" ? DUEL_IQTIBOS : k === "aralash" ? DUEL_ARALASH : ADABIYOT_MAVZULARI[k]) || { nom: k, belgi: "❓" };

// Savollar: aralash (onlayn dueldagi kabi) — iqtiboslar va adabiyot yo'nalishlari
function duelSavollari(mavzu = "aralash") {
  if (mavzu !== "iqtibos" && mavzu !== "aralash") return adabiyotSavollari(mavzu);
  const iqtibosSavoli = (iq) => {
    const matn = iqtibosMatni(iq);
    return { savol: `«${matn.length > 220 ? matn.slice(0, 217) + "…" : matn}» — ${t("kim aytgan?")}`, togri: muallifNomi(iq.muallif),
      variantlar: aralashtir([iq.muallif, ...oxshashMualliflar(iq.muallif, 3)], Math.random).map(muallifNomi) };
  };
  // jangSavollari("aralash") bilan bir xil tarkib, faqat savol matni tayyor holda (adabiyotSavoli ko'rsatadi)
  return jangSavollari("aralash").map((sv) => (sv.s ? { savol: sv.s, togri: sv.togri, variantlar: sv.v } : iqtibosSavoli(IQTIBOSLAR[sv.i])));
}

function duelNatijasi(d, menId) {
  const men = d.chaqiruvchi === menId;
  const [a, b] = men ? [d.chaqiruvchi_togri, d.raqib_togri] : [d.raqib_togri, d.chaqiruvchi_togri];
  const [ab, bb] = men ? [d.chaqiruvchi_ball, d.raqib_ball] : [d.raqib_ball, d.chaqiruvchi_ball];
  if (d.holat !== "tugadi") return null;
  if (a > b || (a === b && ab > bb)) return "yutdi";
  if (a === b && ab === bb) return "durang";
  return "yutqazdi";
}

async function kitobdoshlarRoyxati(m) {
  const { data } = await m.from("kitobdoshlar").select("kimdan,kimga").eq("holat", "qabul");
  const idlar = (data || []).map((r) => (r.kimdan === mening.id ? r.kimga : r.kimdan));
  const profillar = await profillarniOl(m, idlar);
  return idlar.map((id) => profillar[id]).filter(Boolean).sort((a, b) => a.ism.localeCompare(b.ism));
}

// ---------- #duellar/yangi/<profil-id> — navbatli duelni darhol boshlash ----------
async function navbatliDuel(raqibId) {
  const s = $("duellarSahifa");
  s.innerHTML = "";
  s.appendChild(havola("#jang/chaqir", "orqaga", "← " + t("Do'stni duelga chaqirish")));
  const m = await profilniTekshir(s);
  if (!m) return;
  const r = (await profillarniOl(m, [raqibId]))[raqibId];
  if (!r) { s.appendChild(yarat("p", "bosh-holat", t("Kitobxon topilmadi."))); return; }
  const savollar = duelSavollari("aralash");
  const q = yarat("div", "vik-quti markaz");
  q.append(yarat("p", "katta-belgi", "⏳"), yarat("h3", "", t("{n} bilan navbatli duel", { n: r.ism })),
    yarat("p", "", t("Avval siz {s} ta savolga javob berasiz. {n} saytga kirganda xuddi shu savollarga javob beradi — natijani bildirishnomada bilasiz.", { s: savollar.length, n: r.ism })));
  const b = yarat("button", "asosiy", t("Boshlash")); b.type = "button";
  q.appendChild(b);
  s.appendChild(q);
  b.addEventListener("click", () => {
    adab = {
      k: "aralash", belgi: DUEL_ARALASH.belgi, savollar, i: 0, ball: 0, togri: 0, sahifaId: "duellarSahifa",
      yakun: async () => {
        const sh = $("duellarSahifa");
        sh.innerHTML = "";
        const q2 = yarat("div", "vik-quti markaz");
        q2.append(yarat("p", "katta-belgi", "⚔️"), yarat("p", "katta-son", `${adab.togri} / ${savollar.length}`), yarat("p", "", t("Chaqiruv yuborilmoqda…")));
        sh.appendChild(q2);
        const { data, error } = await m.from("duellar").insert({
          raqib: r.id, mavzu: "aralash", savollar, chaqiruvchi_ball: Math.min(400, adab.ball), chaqiruvchi_togri: adab.togri,
        }).select("id").single();
        q2.lastChild.textContent = error
          ? (/row-level/.test(error.message || "") ? t("Yuborilmadi: kutilayotgan chaqiruvlaringiz ko'p (10 ta) — avval ular o'ynasin.") : t("Yuborilmadi — internetni tekshiring."))
          : t("{n}ga chaqiruv yuborildi! U o'ynagach, natijani bildirishnoma orqali bilasiz.", { n: r.ism });
        q2.appendChild(havola("#jang/mening", "asosiy", t("Mening duellarim")));
        if (data) q2.appendChild(havola("#duel/" + data.id, "barchasi", t("Duel sahifasi →")));
      },
    };
    adabiyotSavoli();
  });
}

// «Mening duellarim» ichidagi navbatli duellar: sizni chaqirishgan, javob kutilayotgan, natijalar
async function navbatliDuellarRoyxati(m, konteyner) {
  const { data } = await m.from("duellar").select("id,chaqiruvchi,raqib,mavzu,chaqiruvchi_ball,chaqiruvchi_togri,raqib_ball,raqib_togri,holat,yaratilgan").order("yaratilgan", { ascending: false }).limit(40);
  const hammasi = data || [];
  if (!hammasi.length) return 0;
  const profillar = await profillarniOl(m, hammasi.flatMap((d) => [d.chaqiruvchi, d.raqib]));
  const kutyapti = hammasi.filter((d) => d.holat === "kutmoqda" && d.raqib === mening.id);
  const yuborilgan = hammasi.filter((d) => d.holat === "kutmoqda" && d.chaqiruvchi === mening.id);
  const tugagan = hammasi.filter((d) => d.holat === "tugadi");
  const qator = (d) => {
    const menChaqirdim = d.chaqiruvchi === mening.id;
    const u = profillar[menChaqirdim ? d.raqib : d.chaqiruvchi] || { ism: "Kitobxon" };
    const mv = duelMavzusi(d.mavzu);
    const a = havola("#duel/" + d.id, "duel-qator", "");
    a.appendChild(avatarEl(u, 40, "kichik"));
    const tt = yarat("div", "");
    tt.append(yarat("b", "", u.ism), yarat("span", "kichik-matn", `⏳ ${mv.belgi} ${t(mv.nom)} · ${vaqtOldin(d.yaratilgan)}`));
    a.appendChild(tt);
    const n = duelNatijasi(d, mening.id);
    if (n) {
      const [men, u2] = menChaqirdim ? [d.chaqiruvchi_togri, d.raqib_togri] : [d.raqib_togri, d.chaqiruvchi_togri];
      a.appendChild(yarat("span", "duel-hisob " + n, `${men} : ${u2}`));
    } else a.appendChild(yarat("span", "duel-hisob", menChaqirdim ? t("kutilmoqda") : t("o'ynash →")));
    return a;
  };
  const bolimQosh = (sarlavha, royxat) => {
    if (!royxat.length) return;
    konteyner.appendChild(yarat("h3", "bolim-sarlavha", sarlavha));
    const q = yarat("div", "royxat"); royxat.forEach((d) => q.appendChild(qator(d))); konteyner.appendChild(q);
  };
  bolimQosh("🔔 " + t("Sizni chaqirishdi"), kutyapti);
  bolimQosh("⏳ " + t("Javob kutilmoqda"), yuborilgan);
  bolimQosh("📜 " + t("Navbatli duellar natijalari"), tugagan.slice(0, 10));
  return kutyapti.length;
}

// ---------- #duel/<id> ----------
async function duelniChiz(id) {
  const s = $("duellarSahifa");
  s.innerHTML = "";
  s.appendChild(havola("#jang/mening", "orqaga", "← " + t("Mening duellarim")));
  const m = await profilniTekshir(s);
  if (!m) return;
  const { data: d } = await m.from("duellar").select("*").eq("id", Number(id)).maybeSingle();
  if (!d) { s.appendChild(yarat("p", "bosh-holat", "Duel topilmadi.")); return; }
  const profillar = await profillarniOl(m, [d.chaqiruvchi, d.raqib]);
  const ch = profillar[d.chaqiruvchi] || { ism: "Kitobxon" }, rq = profillar[d.raqib] || { ism: "Kitobxon" };
  const mv = duelMavzusi(d.mavzu);
  const n = d.savollar.length;

  // Raqib hali o'ynamagan — o'ynash taklifi
  if (d.holat === "kutmoqda" && d.raqib === mening.id) {
    const q = yarat("div", "vik-quti markaz");
    q.append(yarat("p", "katta-belgi", "⚔️"), yarat("h3", "", `${ch.ism} sizni duelga chaqirdi`),
      yarat("p", "", `${mv.belgi} ${t(mv.nom)} · ${n} ta savol`),
      yarat("p", "eng-yaxshi", `${ch.ism}: ${d.chaqiruvchi_togri} / ${n} to'g'ri`),
      yarat("p", "kichik-matn", "Undan ko'p toping — teng bo'lsa, tezroq javob bergan (ko'p ball olgan) yutadi."));
    const b = yarat("button", "asosiy", "Boshlash"); b.type = "button";
    const rad = yarat("button", "matn-tugma", "Rad etish"); rad.type = "button";
    rad.addEventListener("click", async () => { if (!confirm("Duelni rad etasizmi?")) return; await m.rpc("duelni_rad_et", { p_id: d.id }); location.hash = "#jang/mening"; });
    b.addEventListener("click", () => {
      adab = {
        k: d.mavzu, belgi: mv.belgi, savollar: d.savollar, i: 0, ball: 0, togri: 0, sahifaId: "duellarSahifa",
        yakun: async () => {
          await m.rpc("duelni_yakunla", { p_id: d.id, p_ball: Math.min(400, adab.ball), p_togri: adab.togri });
          duelniChiz(d.id);
        },
      };
      adabiyotSavoli();
    });
    q.append(b, rad);
    s.appendChild(q);
    return;
  }

  // Natija kartasi
  const karta = yarat("div", "duel-karta");
  const tomon = (p, togri, ball, golib) => {
    const t = yarat("div", "duel-tomon" + (golib ? " golib" : ""));
    t.append(avatarEl(p, 64, "katta"), yarat("b", "", p.ism), yarat("span", "duel-son", togri == null ? "…" : `${togri}/${n}`),
      yarat("small", "", ball == null ? "o'ynamagan" : `${ball} ball`));
    if (golib) t.prepend(yarat("span", "duel-toj", "👑"));
    return t;
  };
  const natija = duelNatijasi(d, d.chaqiruvchi);
  karta.append(tomon(ch, d.chaqiruvchi_togri, d.chaqiruvchi_ball, natija === "yutdi"), yarat("span", "duel-vs", "VS"),
    tomon(rq, d.raqib_togri, d.raqib_ball, natija === "yutqazdi"));
  s.appendChild(yarat("p", "kichik-matn markaz", `${mv.belgi} ${t(mv.nom)}`));
  s.appendChild(karta);
  const holat = d.holat === "rad" ? `${rq.ism} duelni rad etdi.` : d.holat !== "tugadi" ? `${rq.ism} hali o'ynamadi.`
    : natija === "durang" ? "Durang! 🤝" : `${(natija === "yutdi" ? ch : rq).ism} yutdi! 🏆`;
  s.appendChild(yarat("p", "duel-holat", holat));
  if (d.holat === "tugadi") {
    const boshqa = d.chaqiruvchi === mening.id ? d.raqib : d.chaqiruvchi;
    s.appendChild(havola("#duellar/yangi/" + boshqa, "asosiy", "⚔️ Qayta bellashish"));
    // Savollar va to'g'ri javoblar
    const det = yarat("details", "duel-savollar");
    det.appendChild(yarat("summary", "", "Savollar va to'g'ri javoblar"));
    d.savollar.forEach((sv, i) => { const p = yarat("p", ""); p.append(yarat("span", "", `${i + 1}. ${sv.savol} `), yarat("b", "", sv.togri)); det.appendChild(p); });
    s.appendChild(det);
  }
}
