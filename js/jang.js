// ===== ONLAYN DUEL =====
// #duellar — lobbi (daraja, ball, onlayn o'yinchilar, reyting, chaqiruv, mening duellarim, «Raqib qidirish»)
// #jang/qidir — raqib qidirish (radar): faqat saytda onlayn turgan haqiqiy o'yinchilar bilan; kutilganda — onlayn o'yinchilarni chaqirish
// #jang/<id> — chaqiruv / 3-2-1 / o'yin (10 savol × 15 soniya) / natija (qasos olish)
// #jang/onlayn, #jang/reyting, #jang/mening, #jang/chaqir
// Baza: janglar, jang_reyting, faollik va jang_* funksiyalari — supabase/jang.sql. Holat har soniyada so'raladi.

const JANG_SAVOL_SONI = 10, JANG_SOniya = 15;
const JANG_DARAJALAR = [[0, "Bronza", "🥉"], [50, "Kumush", "🥈"], [150, "Oltin", "🥇"], [300, "Platina", "💠"], [500, "Brilliant", "💎"]];
const jangDarajasi = (ball) => { let d = JANG_DARAJALAR[0]; JANG_DARAJALAR.forEach((x) => { if ((ball || 0) >= x[0]) d = x; }); return { nom: d[1], belgi: d[2], min: d[0] }; };
const QILICH = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="7.4" fill="currentColor" fill-opacity=".1" stroke-width="1.3" stroke-opacity=".75"/><g transform="translate(12 12) rotate(-45)"><path d="M.3 -12.6 C-3.6 -10 -4 -5 -2.2 -1.6 L-.9 -2.4 L-1.6 .2 L0 1 C1.2 -.6 1.9 -3 1.8 -5.6 L.9 -5.2 L1.6 -7.6 C1.6 -9.6 1.1 -11.4 .3 -12.6Z" fill="currentColor" fill-opacity=".16" stroke-width="1.1"/><path d="M.3 -11.8 Q0 -2 0 9.8" stroke-width="1.05"/><path d="M0 -7.4 L-2.7 -9.2 M0 -4.2 L-2.8 -5.8" stroke-width=".65"/><path d="M-.8 9.4 L.8 9.4 L0 12.4Z" fill="currentColor" stroke="none"/></g><g transform="matrix(-1 0 0 1 24 0)"><g transform="translate(12 12) rotate(-45)"><path d="M.3 -12.6 C-3.6 -10 -4 -5 -2.2 -1.6 L-.9 -2.4 L-1.6 .2 L0 1 C1.2 -.6 1.9 -3 1.8 -5.6 L.9 -5.2 L1.6 -7.6 C1.6 -9.6 1.1 -11.4 .3 -12.6Z" fill="currentColor" fill-opacity=".16" stroke-width="1.1"/><path d="M.3 -11.8 Q0 -2 0 9.8" stroke-width="1.05"/><path d="M0 -7.4 L-2.7 -9.2 M0 -4.2 L-2.8 -5.8" stroke-width=".65"/><path d="M-.8 9.4 L.8 9.4 L0 12.4Z" fill="currentColor" stroke="none"/></g></g></svg>';   // ikki kesishgan qalam — duel belgisi
// Lobbidagi katta gerb: charm qalqon (tilla hoshiya, perchinlar, sakkiz qirrali naqsh) va ikki kesishgan qadimiy pat qalam
const JANG_GERB = "<svg viewBox=\"0 0 120 120\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\" aria-label=\"Duel\"><defs><radialGradient id=\"jg-charm\" cx=\"42%\" cy=\"38%\" r=\"70%\"><stop offset=\"0\" stop-color=\"#B8693F\"/><stop offset=\".55\" stop-color=\"#8C4A2F\"/><stop offset=\"1\" stop-color=\"#4E2616\"/></radialGradient><linearGradient id=\"jg-tilla\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FBE7A1\"/><stop offset=\".45\" stop-color=\"#E2B24B\"/><stop offset=\"1\" stop-color=\"#9C6B1C\"/></linearGradient><linearGradient id=\"jg-hoshiya\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#F6DC8C\"/><stop offset=\".5\" stop-color=\"#C9952F\"/><stop offset=\"1\" stop-color=\"#7A5214\"/></linearGradient><radialGradient id=\"jg-perchin\" cx=\"35%\" cy=\"35%\" r=\"70%\"><stop offset=\"0\" stop-color=\"#FFF4CC\"/><stop offset=\"1\" stop-color=\"#8A5E18\"/></radialGradient><linearGradient id=\"jg-pat\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFFBF0\"/><stop offset=\".55\" stop-color=\"#F1E4C6\"/><stop offset=\"1\" stop-color=\"#CDB487\"/></linearGradient><linearGradient id=\"jg-sterjen\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop offset=\"0\" stop-color=\"#D9C08C\"/><stop offset=\".5\" stop-color=\"#F6E9C8\"/><stop offset=\"1\" stop-color=\"#BFA06A\"/></linearGradient><filter id=\"jg-soya\" x=\"-30%\" y=\"-30%\" width=\"160%\" height=\"160%\"><feDropShadow dx=\"0\" dy=\"1.6\" stdDeviation=\"1.6\" flood-color=\"#000\" flood-opacity=\".45\"/></filter></defs><circle cx=\"60\" cy=\"61.5\" r=\"52\" fill=\"#000\" opacity=\".18\"/><circle cx=\"60\" cy=\"60\" r=\"51\" fill=\"url(#jg-hoshiya)\"/><circle cx=\"60\" cy=\"60\" r=\"44.5\" fill=\"url(#jg-charm)\" stroke=\"#5E3A10\" stroke-width=\"1.2\"/><circle cx=\"107.00\" cy=\"60.00\" r=\"1.9\" fill=\"url(#jg-perchin)\"/><circle cx=\"100.70\" cy=\"83.50\" r=\"1.9\" fill=\"url(#jg-perchin)\"/><circle cx=\"83.50\" cy=\"100.70\" r=\"1.9\" fill=\"url(#jg-perchin)\"/><circle cx=\"60.00\" cy=\"107.00\" r=\"1.9\" fill=\"url(#jg-perchin)\"/><circle cx=\"36.50\" cy=\"100.70\" r=\"1.9\" fill=\"url(#jg-perchin)\"/><circle cx=\"19.30\" cy=\"83.50\" r=\"1.9\" fill=\"url(#jg-perchin)\"/><circle cx=\"13.00\" cy=\"60.00\" r=\"1.9\" fill=\"url(#jg-perchin)\"/><circle cx=\"19.30\" cy=\"36.50\" r=\"1.9\" fill=\"url(#jg-perchin)\"/><circle cx=\"36.50\" cy=\"19.30\" r=\"1.9\" fill=\"url(#jg-perchin)\"/><circle cx=\"60.00\" cy=\"13.00\" r=\"1.9\" fill=\"url(#jg-perchin)\"/><circle cx=\"83.50\" cy=\"19.30\" r=\"1.9\" fill=\"url(#jg-perchin)\"/><circle cx=\"100.70\" cy=\"36.50\" r=\"1.9\" fill=\"url(#jg-perchin)\"/><circle cx=\"60\" cy=\"60\" r=\"38\" fill=\"none\" stroke=\"#E2B24B\" stroke-width=\".8\" stroke-dasharray=\"2.2 2.6\" opacity=\".7\"/><polygon points=\"60.00,30.00 68.42,39.67 81.21,38.79 80.33,51.58 90.00,60.00 80.33,68.42 81.21,81.21 68.42,80.33 60.00,90.00 51.58,80.33 38.79,81.21 39.67,68.42 30.00,60.00 39.67,51.58 38.79,38.79 51.58,39.67\" fill=\"none\" stroke=\"#E2B24B\" stroke-width=\"1.1\" opacity=\".55\"/><polygon points=\"60.00,42.00 64.97,47.99 72.73,47.27 72.01,55.03 78.00,60.00 72.01,64.97 72.73,72.73 64.97,72.01 60.00,78.00 55.03,72.01 47.27,72.73 47.99,64.97 42.00,60.00 47.99,55.03 47.27,47.27 55.03,47.99\" fill=\"#E2B24B\" opacity=\".18\"/><ellipse cx=\"46\" cy=\"38\" rx=\"22\" ry=\"12\" fill=\"#fff\" opacity=\".08\" transform=\"rotate(-30 46 38)\"/><g transform=\"translate(60 60) rotate(-45)\" filter=\"url(#jg-soya)\"><path d=\"M0 -58 Q-13 -34 -9.5 -6 Q-6.5 12 0 20 Q5 11 7.4 -8 Q10 -34 0 -58 Z\" fill=\"url(#jg-pat)\" stroke=\"#8A6A3A\" stroke-width=\".6\"/><path d=\"M-9.6 -20 L-6.2 -17.5 M-8.8 -36 L-5.6 -33.2 M7.6 -26 L4.8 -23.8\" stroke=\"#8C4A2F\" stroke-width=\"1.1\"/><g stroke=\"#9C7A4A\" stroke-width=\".45\" fill=\"none\" opacity=\".55\"><path d=\"M0 -47.0 Q-1.4 -49.0 -2.6 -52.5\"/><path d=\"M0 -40.8 Q-2.6 -42.8 -4.7 -46.3\"/><path d=\"M0 -34.6 Q-3.5 -36.6 -6.4 -40.1\"/><path d=\"M0 -28.4 Q-4.3 -30.4 -7.9 -33.9\"/><path d=\"M0 -22.2 Q-4.9 -24.2 -8.9 -27.7\"/><path d=\"M0 -16.0 Q-5.2 -18.0 -9.4 -21.5\"/><path d=\"M0 -9.8 Q-5.2 -11.8 -9.4 -15.3\"/><path d=\"M0 -3.6 Q-4.9 -5.6 -9.0 -9.1\"/><path d=\"M0 2.6 Q-4.4 0.6 -8.0 -2.9\"/><path d=\"M0 8.8 Q-3.6 6.8 -6.6 3.3\"/><path d=\"M0 15.0 Q-2.7 13.0 -4.8 9.5\"/><path d=\"M0 -47.0 Q1.1 -49.0 2.0 -52.5\"/><path d=\"M0 -40.8 Q1.9 -42.8 3.5 -46.3\"/><path d=\"M0 -34.6 Q2.7 -36.6 4.9 -40.1\"/><path d=\"M0 -28.4 Q3.3 -30.4 6.0 -33.9\"/><path d=\"M0 -22.2 Q3.7 -24.2 6.7 -27.7\"/><path d=\"M0 -16.0 Q3.9 -18.0 7.1 -21.5\"/><path d=\"M0 -9.8 Q3.9 -11.8 7.2 -15.3\"/><path d=\"M0 -3.6 Q3.7 -5.6 6.8 -9.1\"/><path d=\"M0 2.6 Q3.3 0.6 6.1 -2.9\"/><path d=\"M0 8.8 Q2.8 6.8 5.0 3.3\"/><path d=\"M0 15.0 Q2.0 13.0 3.7 9.5\"/></g><path d=\"M0 -56 Q.4 -10 0 34\" stroke=\"#A88452\" stroke-width=\"1.4\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-1.7 18 L1.7 18 L1.3 38 L-1.3 38 Z\" fill=\"url(#jg-sterjen)\"/><path d=\"M-1.3 38 L1.3 38 L.35 50.5 L-.35 50.5 Z\" fill=\"#E7D3A6\"/><path d=\"M-1 43 L1 43 L.35 50.5 L-.35 50.5 Z\" fill=\"#2A1A10\"/><path d=\"M0 40 V49.5\" stroke=\"#5A3A20\" stroke-width=\".4\"/></g><g transform=\"translate(60 60) rotate(45)\" filter=\"url(#jg-soya)\"><path d=\"M0 -58 Q-13 -34 -9.5 -6 Q-6.5 12 0 20 Q5 11 7.4 -8 Q10 -34 0 -58 Z\" fill=\"url(#jg-pat)\" stroke=\"#8A6A3A\" stroke-width=\".6\"/><path d=\"M-9.6 -20 L-6.2 -17.5 M-8.8 -36 L-5.6 -33.2 M7.6 -26 L4.8 -23.8\" stroke=\"#8C4A2F\" stroke-width=\"1.1\"/><g stroke=\"#9C7A4A\" stroke-width=\".45\" fill=\"none\" opacity=\".55\"><path d=\"M0 -47.0 Q-1.4 -49.0 -2.6 -52.5\"/><path d=\"M0 -40.8 Q-2.6 -42.8 -4.7 -46.3\"/><path d=\"M0 -34.6 Q-3.5 -36.6 -6.4 -40.1\"/><path d=\"M0 -28.4 Q-4.3 -30.4 -7.9 -33.9\"/><path d=\"M0 -22.2 Q-4.9 -24.2 -8.9 -27.7\"/><path d=\"M0 -16.0 Q-5.2 -18.0 -9.4 -21.5\"/><path d=\"M0 -9.8 Q-5.2 -11.8 -9.4 -15.3\"/><path d=\"M0 -3.6 Q-4.9 -5.6 -9.0 -9.1\"/><path d=\"M0 2.6 Q-4.4 0.6 -8.0 -2.9\"/><path d=\"M0 8.8 Q-3.6 6.8 -6.6 3.3\"/><path d=\"M0 15.0 Q-2.7 13.0 -4.8 9.5\"/><path d=\"M0 -47.0 Q1.1 -49.0 2.0 -52.5\"/><path d=\"M0 -40.8 Q1.9 -42.8 3.5 -46.3\"/><path d=\"M0 -34.6 Q2.7 -36.6 4.9 -40.1\"/><path d=\"M0 -28.4 Q3.3 -30.4 6.0 -33.9\"/><path d=\"M0 -22.2 Q3.7 -24.2 6.7 -27.7\"/><path d=\"M0 -16.0 Q3.9 -18.0 7.1 -21.5\"/><path d=\"M0 -9.8 Q3.9 -11.8 7.2 -15.3\"/><path d=\"M0 -3.6 Q3.7 -5.6 6.8 -9.1\"/><path d=\"M0 2.6 Q3.3 0.6 6.1 -2.9\"/><path d=\"M0 8.8 Q2.8 6.8 5.0 3.3\"/><path d=\"M0 15.0 Q2.0 13.0 3.7 9.5\"/></g><path d=\"M0 -56 Q.4 -10 0 34\" stroke=\"#A88452\" stroke-width=\"1.4\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-1.7 18 L1.7 18 L1.3 38 L-1.3 38 Z\" fill=\"url(#jg-sterjen)\"/><path d=\"M-1.3 38 L1.3 38 L.35 50.5 L-.35 50.5 Z\" fill=\"#E7D3A6\"/><path d=\"M-1 43 L1 43 L.35 50.5 L-.35 50.5 Z\" fill=\"#2A1A10\"/><path d=\"M0 40 V49.5\" stroke=\"#5A3A20\" stroke-width=\".4\"/></g><circle cx=\"60\" cy=\"60\" r=\"4.2\" fill=\"url(#jg-tilla)\" stroke=\"#7A5214\" stroke-width=\".6\"/></svg>";

let jangTaymer = null, jangQidiruv = null;
function jangniTozala() {
  clearInterval(jangTaymer); jangTaymer = null;
  if (jangQidiruv) { clearInterval(jangQidiruv); jangQidiruv = null; mijozOl().then((m) => m && m.rpc("jang_qidiruvni_bekor")).catch(() => {}); }
  document.body.classList.remove("jang-rejim");
}
window.addEventListener("hashchange", () => { if (!/^#jang\/\d+/.test(location.hash) && location.hash !== "#jang/qidir") jangniTozala(); });

// Mavzu: «iqtibos» (Kim aytgan?), adabiyot mavzusi (ADABIYOT_MAVZULARI kaliti) yoki «kitob:<nom>» (javondagi kitob)
// Raqib qidirish va chaqiruv — doim «aralash» (mavzu tanlanmaydi: o'yinchilar kam paytida hamma bir navbatda turadi)
let jangMavzu = "aralash";
let jangKitob = null;   // { mavzu, savollar } — javondagi kitob matnidan tuzilgan savollar (js/kitobduel.js)
function jangMavzuNomi(mv) {
  if (mv === "aralash") return "🎲 " + t("Aralash savollar");
  if (!mv || mv === "iqtibos") return "❝ " + t("«Kim aytgan?»");
  if (mv.startsWith("kitob:")) return "📖 «" + mv.slice(6) + "»";
  const a = typeof ADABIYOT_MAVZULARI === "object" && ADABIYOT_MAVZULARI[mv];
  return a ? `${a.belgi} ${t(a.nom)}` : mv;
}

// Savollar. Iqtibos: { i: iqtibos raqami, togri, v: mualliflar } (har o'yinchi o'z tilida ko'radi).
// Boshqa mavzular: { s: savol matni, togri, v: variantlar, k?: 1 — kitobdan jumla (bo'sh joyni toping) }
function jangSavollari(mv = jangMavzu) {
  if (mv && mv.startsWith("kitob:")) return jangKitob && jangKitob.mavzu === mv ? jangKitob.savollar : null;
  if (mv && mv !== "iqtibos" && typeof ADABIYOT_MAVZULARI === "object" && ADABIYOT_MAVZULARI[mv]) {
    return adabiyotSavollari(mv).slice(0, JANG_SAVOL_SONI).map((q) => ({ s: q.savol, togri: q.togri, v: q.variantlar }));
  }
  // Aralash: o'zbekcha saytda yarmi «Kim aytgan?», yarmi turli adabiyot yo'nalishlaridan (har biridan bittadan)
  let adab = [];
  if (mv === "aralash" && TIL === "uz" && typeof ADABIYOT_MAVZULARI === "object") {
    for (const k of aralashtir(Object.keys(ADABIYOT_MAVZULARI), Math.random)) {
      if (adab.length >= JANG_SAVOL_SONI / 2) break;
      try { const q = adabiyotSavollari(k)[0]; if (q && q.variantlar && q.variantlar.length >= 2) adab.push({ s: q.savol, togri: q.togri, v: q.variantlar }); } catch (e) {}
    }
  }
  const r = aralashtir(ochiqIqtiboslar().filter((iq) => MUALLIFLAR[iq.muallif]), Math.random).slice(0, JANG_SAVOL_SONI - adab.length);
  if (adab.length) return aralashtir([...adab, ...r.map((iq) => ({ i: IQTIBOSLAR.indexOf(iq), togri: iq.muallif, v: aralashtir([iq.muallif, ...oxshashMualliflar(iq.muallif, 3)], Math.random) }))], Math.random);
  return r.map((iq) => ({ i: IQTIBOSLAR.indexOf(iq), togri: iq.muallif, v: aralashtir([iq.muallif, ...oxshashMualliflar(iq.muallif, 3)], Math.random) }));
}
const jangVariantMatni = (sv, x) => (sv.s ? x : muallifNomi(x));
const jangSavolMatni = (sv) => { const iq = IQTIBOSLAR[sv.i]; return iq ? iqtibosMatni(iq) : ""; };

// Sayt ochiq turganda — «onlayn» belgisi (har daqiqada)
async function faollikniYoz() {
  if (!BAZA_YOQIQ || !mening || document.hidden) return;
  try { const m = await mijozOl(); await m.rpc("faollik_yoz"); } catch (e) {}
}
setTimeout(faollikniYoz, 4000); setInterval(faollikniYoz, 60000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) faollikniYoz(); });

function jangAvatar(p, olcham, sinf) { return avatarEl(p || { ism: "?" }, olcham, sinf); }
const JANG_BOT_SONIYA = 25;
const BOT_PROFIL = { ism: "Kitobcha bot", rasm: "q:robot" };

// ---------- Lobbi ----------
async function jangLobbi() {
  jangniTozala();
  const s = $("duellarSahifa");
  s.innerHTML = "";
  const q = yarat("div", "jang-lobbi");
  const bosh = yarat("div", "jang-bosh");
  const belgi = yarat("div", "jang-belgi"); belgi.innerHTML = JANG_GERB;
  bosh.append(belgi, yarat("h2", "", "DUEL"), yarat("p", "", "Onlayn bellashuv"));
  q.appendChild(bosh);
  s.appendChild(q);
  const m = await profilniTekshir(s);
  if (!m) return;
  const stat = yarat("div", "jang-stat");
  const ustun = (a, b, sinf) => { const u = yarat("div", "jang-stat-ustun " + (sinf || "")); u.append(yarat("b", "", a), yarat("span", "", b)); return u; };
  q.appendChild(stat);
  const tile = (href, sarlavha, izoh, sinf, belgiMatn) => {
    const a = havola(href, "jang-tile " + (sinf || ""), "");
    a.append(yarat("b", "", sarlavha)); if (izoh) a.appendChild(yarat("small", "", izoh));
    a.appendChild(yarat("span", "jang-tile-belgi", belgiMatn));
    return a;
  };
  const panjara = yarat("div", "jang-tilelar");
  const onlayn = tile("#jang/onlayn", "Onlayn o'yinchilar", "", "", "📡");
  const nishon = yarat("span", "jang-onlayn-son", "…"); onlayn.appendChild(nishon);
  panjara.append(onlayn, tile("#jang/reyting", "Eng zo'rlari", "Reytingni ko'ring", "oltin", "🏆"),
    tile("#jang/chaqir", "Do'stni duelga chaqirish", "", "", "👥"), tile("#jang/mening", "Mening duellarim", "", "", "📋"));
  const meningTile = panjara.lastChild;
  const qidiruvchi = havola("#jang/qidir", "jang-qidiruvchi yashirin", "");
  q.append(qidiruvchi, panjara);
  q.appendChild(yarat("p", "jang-mavzu-izoh", t("Savollar aralash: iqtiboslar va adabiyot. Raqib topilmasa — Kitobcha bot bilan o'ynaysiz. Javondagi kitob bo'yicha duel — Kitob javonim → kitob → «⚔ Duel».")));
  const boshla = havola("#jang/qidir", "jang-katta-tugma", "");
  boshla.innerHTML = QILICH;
  const boshlaYozuv = yarat("span", "", t("Raqib qidirish"));
  boshla.appendChild(boshlaYozuv);
  q.appendChild(yarat("div", "jang-pastki")).appendChild(boshla);

  const [{ data: r }, { data: on }, { count: chaqiruvlar }] = await Promise.all([
    m.from("jang_reyting").select("ball,janglar,yutuq").eq("profil_id", mening.id).maybeSingle(),
    m.rpc("onlayn_oyinchilar"),
    m.from("duellar").select("id", { count: "exact", head: true }).eq("raqib", mening.id).eq("holat", "kutmoqda"),
  ]);
  // Do'stlar navbatli duelga chaqirgan bo'lsa — «Mening duellarim» ustida belgi
  if (chaqiruvlar) meningTile.appendChild(yarat("span", "jang-onlayn-son", "🔔 " + chaqiruvlar));
  const ball = r ? r.ball : 0, d = jangDarajasi(ball);
  stat.append(ustun(d.belgi, d.nom, "daraja"), ustun(String(ball), "ball", "ball"), ustun(String(r ? r.janglar : 0), "duellar"));
  nishon.textContent = "● " + ((on && on.soni) || 1);
  if (on && on.qidiryapti > 0) {
    qidiruvchi.textContent = t("🔍 {n} kishi hozir raqib qidiryapti — bosing va darhol bellashing!", { n: on.qidiryapti });
    qidiruvchi.classList.remove("yashirin");
  }
}

// ---------- Raqib qidirish ----------
async function jangQidir() {
  jangniTozala();
  const s = $("duellarSahifa");
  s.innerHTML = "";
  const m = await profilniTekshir(s);
  if (!m) return;
  document.body.classList.add("jang-rejim");
  const q = yarat("div", "jang-qidiruv");
  q.append(yarat("h2", "", "Raqib qidirilmoqda…"), yarat("p", "kichik-matn", "Iltimos, kuting…"));
  const radar = yarat("div", "jang-radar");
  radar.append(yarat("span", "jang-radar-nur"), jangAvatar(mening, 64, "jang-radar-men"));
  const vaqt = yarat("p", "jang-vaqt", "0:00");
  const onlayn = yarat("div", "jang-qidiruv-onlayn yashirin");
  const bekor = yarat("button", "jang-katta-tugma", "✕ Bekor qilish"); bekor.type = "button";
  const xabar = yarat("p", "kichik-matn");
  // Raqib topilmasa — Kitobcha bot bilan (o'yinchilar kam paytida ham kutib qolmaslik uchun)
  const botIzoh = yarat("p", "kichik-matn jang-bot-izoh");
  const botTugma = yarat("button", "jang-ikkinchi", "🤖 " + t("Hozir bot bilan o'ynash")); botTugma.type = "button";
  let botBoshlandi = false;
  const botBilan = async () => {
    if (botBoshlandi) return; botBoshlandi = true; botTugma.disabled = true;
    if (jangQidiruv) { clearInterval(jangQidiruv); jangQidiruv = null; }
    const { data, error } = await m.rpc("jang_bot", { p_savollar: savollar, p_mavzu: mavzu });
    if (error || !data) { botBoshlandi = false; botTugma.disabled = false; xabar.textContent = t("Aloqa uzildi — qayta urinilmoqda…"); jangQidiruv = setInterval(sora, 1500); return; }
    location.hash = "#jang/" + data;
  };
  botTugma.addEventListener("click", botBilan);
  q.append(radar, vaqt, xabar, botIzoh, botTugma, onlayn, yarat("div", "jang-pastki")); q.lastChild.appendChild(bekor);
  s.appendChild(q);
  const mavzu = "aralash";
  const savollar = jangSavollari(mavzu);
  q.insertBefore(yarat("p", "jang-mavzu-yozuv", jangMavzuNomi(mavzu)), q.children[1]);
  const t0 = Date.now();
  bekor.addEventListener("click", () => { location.hash = "#duellar"; });
  // Raqib tez topilmasa — saytda onlayn turganlarni ko'rsatamiz (to'g'ridan-to'g'ri chaqirish uchun)
  let oxirgiRoyxat = 0;
  const onlaynniChiz = async () => {
    oxirgiRoyxat = Date.now();
    const { data } = await m.rpc("onlayn_oyinchilar");
    const r = ((data && data.royxat) || []).slice(0, 8);
    onlayn.innerHTML = ""; onlayn.classList.remove("yashirin");
    if (!r.length) {
      onlayn.append(yarat("p", "kichik-matn", "Hozir saytda boshqa o'yinchi yo'q. Kimdir kirib «Raqib qidirish»ni bossa, duel o'zi boshlanadi. Do'stingizni taklif qiling:"));
      const ul = yarat("button", "jang-ikkinchi", "✈ Telegram'da do'stni taklif qilish"); ul.type = "button";
      ul.addEventListener("click", () => window.open("https://t.me/share/url?url=" + encodeURIComponent(SAYT_MANZILI + "#jang/qidir") + "&text=" + encodeURIComponent(t("Men bilan sitata.uz'da onlayn duel o'yna! ✒️")), "_blank", "noopener"));
      onlayn.appendChild(ul);
      return;
    }
    onlayn.appendChild(yarat("p", "jang-onlayn-sarlavha", t("Saytda hozir onlayn — chaqiring:")));
    const q2 = yarat("div", "jang-royxat");
    r.forEach((p) => { const b = yarat("button", "jang-chaqir", "✒️ Chaqirish"); b.type = "button"; b.addEventListener("click", () => chaqirish(m, p, b)); q2.appendChild(oyinchiQatori(p, b)); });
    onlayn.appendChild(q2);
  };
  let band = false;
  const sora = async () => {
    const sek = Math.floor((Date.now() - t0) / 1000);
    vaqt.textContent = Math.floor(sek / 60) + ":" + String(sek % 60).padStart(2, "0");
    if (sek >= 8 && Date.now() - oxirgiRoyxat > 6000) onlaynniChiz();
    if (!botBoshlandi) botIzoh.textContent = t("{n} soniyada raqib topilmasa — Kitobcha bot bilan o'ynaysiz.", { n: Math.max(0, JANG_BOT_SONIYA - sek) });
    if (sek >= JANG_BOT_SONIYA && !band) { botBilan(); return; }
    if (band) return; band = true;
    try {
      const { data, error } = await m.rpc("jang_qidir2", { p_savollar: savollar, p_mavzu: mavzu });
      if (error) { xabar.textContent = t("Aloqa uzildi — qayta urinilmoqda…"); return; }
      xabar.textContent = "";
      if (data && jangQidiruv) { clearInterval(jangQidiruv); jangQidiruv = null; location.hash = "#jang/" + data; }
    } finally { band = false; }
  };
  jangQidiruv = setInterval(sora, 1000);
  sora();
}

// ---------- Bellashuv sahifasi ----------
async function jangniChiz(param) {
  if (param === "qidir") return jangQidir();
  if (param === "onlayn") return jangOnlayn();
  if (param === "reyting") return jangReytingi();
  if (param === "mening") return jangMening();
  if (param === "chaqir") return jangChaqir();
  if (/^kitob\/\d+$/.test(param || "") && typeof kitobDueli === "function") return kitobDueli(Number(param.split("/")[1]));
  if (!/^\d+$/.test(param || "")) { location.hash = "#duellar"; return; }
  jangniTozala();
  const s = $("duellarSahifa");
  s.innerHTML = "";
  const m = await profilniTekshir(s);
  if (!m) return;
  const id = Number(param);
  const st = { id, m, j: null, men: null, raqib: null, profillar: {}, farq: 0, i: null, savolBoshi: 0, javobBand: false, ekran: "", natijaChizildi: false };
  const yangila = async () => {
    const { data: j, error } = await m.rpc("jang_holati", { p_id: id });
    if (error) return;
    if (!j) { s.innerHTML = ""; s.appendChild(yarat("p", "bosh-holat", "Duel topilmadi.")); s.appendChild(havola("#duellar", "asosiy", "Duellarga qaytish")); clearInterval(jangTaymer); return; }
    st.menA = j.a === mening.id;
    // Mahalliy javoblar serverdagidan ko'p bo'lsa (so'rov hali yetib bormagan) — mahalliysini saqlaymiz
    const k = st.menA ? "a_javob" : "b_javob";
    if (st.mahalliy && st.mahalliy.length > (j[k] || []).length && j.holat === "davom") j[k] = st.mahalliy;
    st.mahalliy = j[k];
    st.j = j; st.farq = new Date(j.hozir).getTime() - Date.now();
    if (!st.profillarOlindi) {
      st.profillar = await profillarniOl(m, [j.a, j.b].filter(Boolean));
      st.profillarOlindi = true;
    }
    st.men = st.profillar[mening.id] || mening;
    st.raqib = j.bot ? BOT_PROFIL : st.profillar[st.menA ? j.b : j.a] || { ism: "Raqib" };
    jangEkrani(s, st);
  };
  await yangila();
  if (location.hash === "#jang/" + id) jangTaymer = setInterval(yangila, 1000);
}

const serverVaqti = (st) => Date.now() + st.farq;
const javoblar = (st, menmi) => { const j = st.j; const a = st.menA === menmi; return (a ? j.a_javob : j.b_javob) || []; };
// Bot javoblari: vaqti kelganlarigina ko'rinadi
function raqibKorinadi(st) {
  const r = javoblar(st, false);
  if (!st.j.bot || st.j.holat === "tugadi") return r;
  const otdi = serverVaqti(st) - new Date(st.j.boshlandi).getTime();
  let yig = 0;
  return r.filter((x) => { yig += x.ms + 700; return yig <= otdi; });
}
const togriSoni = (r) => r.filter((x) => x.t).length;

function jangEkrani(s, st) {
  const j = st.j;
  if (j.holat === "taklif") return chaqiruvEkrani(s, st);
  if (j.holat === "bekor" || j.holat === "kutish") {
    if (st.ekran === "bekor") return; st.ekran = "bekor"; s.innerHTML = "";
    const q = yarat("div", "jang-qidiruv"); q.append(yarat("p", "katta-belgi", "🕊"), yarat("h3", "", "Chaqiruv bekor qilindi yoki muddati o'tdi."), havola("#duellar", "jang-katta-tugma", "Duellarga qaytish"));
    s.appendChild(q); clearInterval(jangTaymer); return;
  }
  if (j.holat === "tugadi") return natijaEkrani(s, st);
  // davom
  document.body.classList.add("jang-rejim");
  const qolgan = new Date(j.boshlandi).getTime() - serverVaqti(st);
  if (qolgan > 0) return sanoqEkrani(s, st, qolgan);
  const meniki = javoblar(st, true);
  if (meniki.length >= j.savollar.length) return kutishEkrani(s, st);
  oyinEkrani(s, st, meniki.length);
}

function jangTepasi(st) {
  const j = st.j;
  const top = yarat("div", "jang-tepa");
  const tomon = (p, ball, sinf, reyting) => {
    const el = yarat("div", "jang-tomon " + sinf);
    const d = jangDarajasi(reyting);
    const matn = yarat("div", "jang-tomon-matn"); matn.append(yarat("b", "", p.ism || "?"), yarat("small", "", p === BOT_PROFIL ? "🤖 bot" : d.belgi + " " + t(d.nom)));
    el.append(jangAvatar(p, 44, "jang-av"), matn);
    return el;
  };
  const menR = st.menA ? j.a_reyting : j.b_reyting, uR = st.menA ? j.b_reyting : j.a_reyting;
  const hisob = yarat("div", "jang-hisob");
  hisob.append(yarat("b", "men", String(togriSoni(javoblar(st, true)))), yarat("span", "jang-hisob-belgi"), yarat("b", "u", String(togriSoni(raqibKorinadi(st)))));
  hisob.children[1].innerHTML = QILICH;
  top.append(tomon(st.men, 0, "men", menR), hisob, tomon(st.raqib, 0, "u", uR));
  const yol = yarat("div", "jang-yol");
  const r = javoblar(st, true);
  for (let k = 0; k < j.savollar.length; k++) yol.appendChild(yarat("span", k < r.length ? (r[k].t ? "togri" : "xato") : k === r.length ? "joriy" : ""));
  const w = yarat("div", "jang-tepa-quti"); w.append(top, yol);
  return w;
}

function sanoqEkrani(s, st, qolgan) {
  const n = Math.ceil(qolgan / 1000);
  if (st.ekran === "sanoq" + n) return; st.ekran = "sanoq" + n;
  s.innerHTML = "";
  const q = yarat("div", "jang-sanoq");
  const vs = yarat("div", "jang-vs");
  const tomon = (p) => { const t = yarat("div", ""); t.append(jangAvatar(p, 84, "jang-av-katta"), yarat("b", "", p.ism)); return t; };
  vs.append(tomon(st.men), yarat("span", "jang-vs-belgi", "VS"), tomon(st.raqib));
  q.append(vs, yarat("p", "jang-sanoq-son", String(Math.max(1, n))), yarat("p", "kichik-matn", "10 ta savol · har biriga 15 soniya"));
  s.appendChild(q);
}

function oyinEkrani(s, st, i) {
  if (st.i === i && st.ekran === "oyin") { // faqat tepani yangilaymiz
    const eski = s.querySelector(".jang-tepa-quti"); if (eski) eski.replaceWith(jangTepasi(st));
    return;
  }
  st.ekran = "oyin"; st.i = i; st.javobBand = false;
  const sv = st.j.savollar[i];
  s.innerHTML = "";
  s.appendChild(jangTepasi(st));
  const q = yarat("div", "jang-savol");
  q.appendChild(yarat("p", "jang-savol-raqam", `${i + 1} / ${st.j.savollar.length}`));
  if (!sv.s) q.append(yarat("blockquote", "jang-iqtibos", "«" + jangSavolMatni(sv) + "»"), yarat("p", "jang-savol-matn", "Kim aytgan?"));
  else if (sv.k) q.append(yarat("blockquote", "jang-iqtibos jang-kitob-gap", sv.s), yarat("p", "jang-savol-matn", t("Bo'sh joyga qaysi so'z tushadi?")));
  else q.appendChild(yarat("p", "jang-savol-matn jang-savol-katta", sv.s));
  const variantlar = yarat("div", "jang-variantlar");
  const tugmalar = sv.v.map((ism, k) => {
    const b = yarat("button", "jang-variant"); b.type = "button";
    b.append(yarat("span", "jang-variant-harf", "ABCD"[k]), yarat("span", "", jangVariantMatni(sv, ism)));
    b.addEventListener("click", () => javobBer(ism));
    variantlar.appendChild(b); return b;
  });
  q.appendChild(variantlar);
  const taymer = yarat("div", "jang-taymer"); const chiziq = yarat("span", ""); taymer.appendChild(chiziq);
  s.append(q, taymer);
  st.savolBoshi = Date.now();
  requestAnimationFrame(() => { chiziq.style.transition = `transform ${JANG_SOniya}s linear`; chiziq.style.transform = "scaleX(0)"; });
  const vaqtTugadi = setTimeout(() => javobBer(null), JANG_SOniya * 1000);
  // Klaviatura: 1-4 yoki A-D
  const tugma = (e) => {
    const k = "1234".indexOf(e.key) >= 0 ? "1234".indexOf(e.key) : "abcd".indexOf(e.key.toLowerCase());
    if (k >= 0 && k < tugmalar.length && !/^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName)) javobBer(sv.v[k]);
  };
  document.addEventListener("keydown", tugma);
  async function javobBer(ism) {
    if (st.javobBand || st.i !== i) return; st.javobBand = true;
    clearTimeout(vaqtTugadi); document.removeEventListener("keydown", tugma);
    const togri = ism === sv.togri, ms = Math.min(JANG_SOniya * 1000, Date.now() - st.savolBoshi);
    tugmalar.forEach((b, k) => {
      b.disabled = true;
      if (sv.v[k] === sv.togri) b.classList.add("togri");
      else if (sv.v[k] === ism) b.classList.add("xato");
    });
    if (ism === null) q.appendChild(yarat("p", "jang-vaqt-tugadi", "⏱ Vaqt tugadi"));
    chiziq.style.transition = "none";
    const javobSorov = st.m.rpc("jang_javob", { p_id: st.id, p_i: i, p_togri: togri, p_ms: ms });
    // Mahalliy holatni darhol yangilaymiz (keyingi so'rovgacha kutmaslik uchun)
    const r = st.menA ? st.j.a_javob : st.j.b_javob;
    if (r.length === i) r.push({ t: togri, ms });
    await Promise.all([javobSorov, new Promise((ok) => setTimeout(ok, 900))]);
    st.ekran = ""; jangEkrani(s, st);
  }
}

function kutishEkrani(s, st) {
  const eski = s.querySelector(".jang-tepa-quti");
  if (st.ekran === "kutish" && eski) { eski.replaceWith(jangTepasi(st)); return; }
  st.ekran = "kutish";
  s.innerHTML = "";
  s.appendChild(jangTepasi(st));
  const q = yarat("div", "jang-qidiruv");
  q.append(yarat("p", "katta-belgi", "⏳"), yarat("h3", "", "Raqib hali o'ylayapti…"), yarat("p", "kichik-matn", "U tugatishi bilan natija chiqadi."));
  s.appendChild(q);
}

function chaqiruvEkrani(s, st) {
  const j = st.j;
  const qoldi = Math.max(0, 90 - Math.floor((serverVaqti(st) - new Date(j.yaratildi).getTime()) / 1000));
  const meniChaqirdi = j.b === mening.id;
  const kalit = "taklif" + (meniChaqirdi ? "b" : "a");
  if (st.ekran === kalit) { const v = s.querySelector(".jang-vaqt"); if (v) v.textContent = qoldi + " s"; return; }
  st.ekran = kalit;
  s.innerHTML = "";
  const q = yarat("div", "jang-qidiruv");
  const u = st.raqib;
  q.append(jangAvatar(u, 84, "jang-av-katta"));
  if (meniChaqirdi) {
    q.append(yarat("h3", "", `${u.ism} ${t(j.tur === "qasos" ? "qasos olmoqchi!" : "sizni onlayn duelga chaqirdi!")}`), yarat("p", "jang-mavzu-yozuv", jangMavzuNomi(j.mavzu)),
      yarat("p", "kichik-matn", t("{n} ta savol · har biriga 15 soniya", { n: (j.savollar || []).length || 10 })), yarat("p", "jang-vaqt", qoldi + " s"));
    const ha = yarat("button", "jang-katta-tugma", "✒️ Qabul qilish"); ha.type = "button";
    const yoq = yarat("button", "jang-ikkinchi", "Rad etish"); yoq.type = "button";
    ha.addEventListener("click", async () => { ha.disabled = true; const { data } = await st.m.rpc("jang_qabul", { p_id: st.id }); if (!data) { st.ekran = ""; } });
    yoq.addEventListener("click", async () => { await st.m.rpc("jang_rad", { p_id: st.id }); location.hash = "#duellar"; });
    q.append(ha, yoq);
  } else {
    q.append(yarat("h3", "", `${u.ism} ${t("javobini kutyapmiz…")}`), yarat("p", "jang-mavzu-yozuv", jangMavzuNomi(j.mavzu)), yarat("p", "kichik-matn", "Unga bildirishnoma (va Telegram'da xabar) yuborildi."), yarat("p", "jang-vaqt", qoldi + " s"));
    const bekor = yarat("button", "jang-ikkinchi", "✕ Bekor qilish"); bekor.type = "button";
    bekor.addEventListener("click", async () => { await st.m.rpc("jang_rad", { p_id: st.id }); location.hash = "#duellar"; });
    q.appendChild(bekor);
  }
  s.appendChild(q);
}

function natijaEkrani(s, st) {
  const j = st.j;
  const menNat = j.natija === "durang" ? "durang" : (j.natija === "a") === st.menA ? "yutdi" : "yutqazdi";
  const ozgarish = st.menA ? j.a_ozgarish : j.b_ozgarish;
  // Qasos holatini kuzatamiz (natija sahifasi qayta chizilmaydi — faqat tugma)
  if (st.natijaChizildi) { qasosniYangila(st); return; }
  st.natijaChizildi = true; st.ekran = "natija";
  document.body.classList.remove("jang-rejim");
  s.innerHTML = "";
  const tepa = yarat("div", "jang-natija " + menNat);
  const belgilar = { yutdi: ["🏆", "G'alaba!"], yutqazdi: ["😞", "Mag'lubiyat"], durang: ["🤝", "Durang"] };
  tepa.append(yarat("div", "jang-natija-belgi", belgilar[menNat][0]), yarat("h2", "", belgilar[menNat][1]));
  const hisob = yarat("div", "jang-natija-hisob");
  const tomon = (p) => { const t = yarat("div", "jang-natija-tomon"); t.append(jangAvatar(p, 64, "jang-av-katta"), yarat("b", "", p.ism)); return t; };
  const [mb, ub] = st.menA ? [j.a_ball, j.b_ball] : [j.b_ball, j.a_ball];
  const son = yarat("div", "jang-natija-son"); son.append(yarat("b", "men", String(mb)), yarat("span", "", ":"), yarat("b", "u", String(ub)));
  hisob.append(tomon(st.men), son, tomon(st.raqib));
  tepa.appendChild(hisob);
  if (ozgarish != null) tepa.appendChild(yarat("span", "jang-ball " + (ozgarish > 0 ? "plus" : ozgarish < 0 ? "minus" : ""), (ozgarish > 0 ? "+" : "") + ozgarish + " " + t("ball")));
  s.appendChild(tepa);
  // Savollar bo'yicha natija
  s.appendChild(yarat("h3", "jang-natijalar-sarlavha", "Natijalar"));
  s.appendChild(yarat("p", "kichik-matn markaz", "To'g'ri javobni ko'rish uchun raqam ustiga bosing"));
  const ikki = yarat("div", "jang-natija-panjaralar");
  const panjara = (r) => {
    const p = yarat("div", "jang-natija-panjara");
    j.savollar.forEach((sv, k) => {
      const b = yarat("button", "jang-raqam " + (r[k] ? (r[k].t ? "togri" : "xato") : "yoq"), String(k + 1)); b.type = "button";
      b.addEventListener("click", () => {
        const o = panelOynasi(`${k + 1}-savol`);
        o.ichi.append(yarat("blockquote", "panel-iqtibos", sv.s ? sv.s : "«" + jangSavolMatni(sv) + "»"), yarat("p", "panel-muallif", "✓ " + jangVariantMatni(sv, sv.togri)));
        if (sv.tur === "u" && sv.id && typeof shikoyatTugmasi === "function") o.ichi.appendChild(shikoyatTugmasi(sv));
      });
      p.appendChild(b);
    });
    return p;
  };
  ikki.append(panjara(javoblar(st, true)), yarat("span", "jang-ajratgich"), panjara(javoblar(st, false)));
  s.appendChild(ikki);
  // Tugmalar
  const past = yarat("div", "jang-pastki jang-natija-tugmalar");
  st.qasosTugma = yarat("button", "jang-katta-tugma qasos"); st.qasosTugma.type = "button";
  const uy = havola("#duellar", "jang-uy", ""); uy.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>'; uy.setAttribute("aria-label", t("Duellar"));
  const yangi = havola("#jang/qidir", "jang-ikkinchi", ""); yangi.innerHTML = QILICH; yangi.appendChild(yarat("span", "", "Yangi duel"));
  past.append(st.qasosTugma, yarat("div", "jang-natija-qator"));
  past.lastChild.append(uy, yangi);
  s.appendChild(past);
  st.qasosTugma.addEventListener("click", () => qasosBos(st));
  st.qasosBoshi = Date.now();
  qasosniYangila(st);
  if (j.bot) { clearInterval(jangTaymer); }
  if (typeof kitobchaBelgisiniYangila === "function") kitobchaBelgisiniYangila();
}

// Qasos: 30 soniya ichida; raqib taklif qilgan bo'lsa — «Qabul qilish»
function qasosniYangila(st) {
  const b = st.qasosTugma, j = st.j;
  if (!b) return;
  if (j.bot) { b.innerHTML = QILICH; b.appendChild(yarat("span", "", "Yangi duel")); b.style.removeProperty("--qoldi"); return; }
  if (j.qasos_holat === "davom" && j.qasos_id) { clearInterval(jangTaymer); location.hash = "#jang/" + j.qasos_id; return; }
  const qoldi = Math.max(0, 1 - (Date.now() - st.qasosBoshi) / 30000);
  b.style.setProperty("--qoldi", qoldi);
  b.innerHTML = QILICH;
  if (j.qasos_holat === "taklif" && j.qasos_kim !== mening.id) { b.appendChild(yarat("span", "", t("Raqib qasos so'radi — qabul qilish"))); b.classList.add("taklif"); }
  else if (j.qasos_holat === "taklif") { b.appendChild(yarat("span", "", t("Raqib javobini kutyapmiz…"))); b.disabled = true; }
  else if (j.qasos_holat === "bekor" || qoldi === 0) { b.appendChild(yarat("span", "", t("Qasos vaqti o'tdi"))); b.disabled = true; clearInterval(jangTaymer); }
  else b.appendChild(yarat("span", "", t("Qasos olish")));
}

async function qasosBos(st) {
  const j = st.j, m = st.m;
  st.qasosTugma.disabled = true;
  if (j.bot) { location.hash = "#jang/qidir"; return; }
  const raqibId = st.menA ? j.b : j.a;
  const mv = j.mavzu || "iqtibos";
  // Kitob duelida — o'sha savollar, variantlar aralashtirib (kitob matni raqibda bo'lmasligi mumkin)
  const savollar = mv.startsWith("kitob:") ? j.savollar.map((x) => ({ ...x, v: aralashtir([...x.v], Math.random) })) : jangSavollari(mv);
  const { data, error } = await m.rpc("jang_taklif2", { p_raqib: raqibId, p_savollar: savollar, p_oldingi: j.id, p_mavzu: mv });
  if (error || !data) { st.qasosTugma.disabled = false; qisqaXabar(t("Qasos taklifini yuborib bo'lmadi.")); return; }
  // Raqib allaqachon taklif qilgan bo'lsa — darhol boshlanadi; aks holda javob kutamiz
  const { data: h } = await m.rpc("jang_holati", { p_id: data });
  if (h && h.holat === "davom") { location.hash = "#jang/" + data; return; }
  st.j.qasos_id = data; st.j.qasos_holat = "taklif"; st.j.qasos_kim = mening.id;
  qasosniYangila(st);
}

// ---------- Ro'yxat sahifalari ----------
function jangRoyxatBoshi(s, sarlavha) {
  jangniTozala();
  s.innerHTML = "";
  s.appendChild(havola("#duellar", "orqaga", "← Duel"));
  s.appendChild(yarat("h2", "sahifa-sarlavha", sarlavha));
}
function oyinchiQatori(p, ong) {
  const q = yarat("div", "jang-qator");
  const d = jangDarajasi(p.ball);
  const matn = yarat("div", ""); matn.append(yarat("b", "", p.ism), yarat("small", "kichik-matn", `${d.belgi} ${t(d.nom)} · ${p.ball || 0} ${t("ball")}`));
  q.append(jangAvatar(p, 44), matn);
  if (ong) q.appendChild(ong);
  return q;
}
async function chaqirish(m, p, tugma, mv = jangMavzu) {
  tugma.disabled = true;
  const savollar = jangSavollari(mv);
  if (!savollar) { tugma.disabled = false; qisqaXabar(t("Savollar tayyor emas.")); return; }
  const { data, error } = await m.rpc("jang_taklif2", { p_raqib: p.id, p_savollar: savollar, p_mavzu: mv });
  if (error || !data) { tugma.disabled = false; qisqaXabar(/ko'p/.test((error && error.message) || "") ? t("Juda ko'p chaqiruv — biroz kuting.") : t("Chaqirib bo'lmadi.")); return; }
  location.hash = "#jang/" + data;
}

async function jangOnlayn() {
  const s = $("duellarSahifa");
  jangRoyxatBoshi(s, "📡 Onlayn o'yinchilar");
  const m = await profilniTekshir(s);
  if (!m) return;
  const { data } = await m.rpc("onlayn_oyinchilar");
  const r = (data && data.royxat) || [];
  s.appendChild(yarat("p", "kichik-matn markaz", t("Hozir saytda: {n}", { n: (data && data.soni) || 1 })));
  if (!r.length) { s.appendChild(yarat("p", "bosh-holat", "Hozircha boshqa hech kim yo'q. «Raqib qidirish»ni bosing — kimdir kirib qidirishni boshlashi bilan duel o'zi boshlanadi.")); s.appendChild(havola("#jang/qidir", "jang-katta-tugma", "Raqib qidirish")); return; }
  const q = yarat("div", "jang-royxat");
  r.forEach((p) => {
    let b;
    if (p.qidiryapti) { b = havola("#jang/qidir", "jang-chaqir qidiryapti", "🔍 Bellashish"); }
    else { b = yarat("button", "jang-chaqir", "✒️ Chaqirish"); b.type = "button"; b.addEventListener("click", () => chaqirish(m, p, b)); }
    q.appendChild(oyinchiQatori(p, b));
  });
  s.appendChild(q);
}

async function jangReytingi() {
  const s = $("duellarSahifa");
  jangRoyxatBoshi(s, "🏆 Eng zo'rlari");
  s.querySelector(".orqaga")?.remove();   // Reyting bo'limining «⚔️ Duel» tabi — tepada tablar bor
  const m = await profilniTekshir(s);
  if (!m) return;
  const { data } = await m.rpc("jang_reytingi");
  const r = data || [];
  if (!r.length) { s.appendChild(yarat("p", "bosh-holat", "Hali hech kim duel o'ynamagan — birinchi bo'ling!")); return; }
  const q = yarat("div", "jang-royxat");
  r.forEach((p, k) => {
    const qator = oyinchiQatori(p, yarat("span", "jang-orin", k < 3 ? ["🥇", "🥈", "🥉"][k] : String(k + 1)));
    if (p.id === mening.id) qator.classList.add("men");
    q.appendChild(qator);
  });
  s.appendChild(q);
}

async function jangMening() {
  const s = $("duellarSahifa");
  jangRoyxatBoshi(s, "📋 Mening duellarim");
  const m = await profilniTekshir(s);
  if (!m) return;
  const navbatli = yarat("div", "duel-royxatlar");
  s.appendChild(navbatli);
  const [{ data }] = await Promise.all([
    m.from("janglar").select("id,a,b,bot,a_ball,b_ball,natija,a_ozgarish,b_ozgarish,tugadi").eq("holat", "tugadi").order("tugadi", { ascending: false }).limit(30),
    typeof navbatliDuellarRoyxati === "function" ? navbatliDuellarRoyxati(m, navbatli) : null,
  ]);
  const r = data || [];
  if (!r.length) {
    if (!navbatli.children.length) s.appendChild(yarat("p", "bosh-holat", "Hali duel o'ynamadingiz."));
    s.appendChild(havola("#jang/qidir", "jang-katta-tugma", "Raqib qidirish")); return;
  }
  if (navbatli.children.length) s.appendChild(yarat("h3", "bolim-sarlavha", "⚡ " + t("Onlayn duellar")));
  const profillar = await profillarniOl(m, r.flatMap((d) => [d.a, d.b]).filter(Boolean));
  const q = yarat("div", "jang-royxat");
  r.forEach((d) => {
    const menA = d.a === mening.id;
    const u = d.bot ? BOT_PROFIL : profillar[menA ? d.b : d.a] || { ism: "Raqib" };
    const nat = d.natija === "durang" ? "durang" : (d.natija === "a") === menA ? "yutdi" : "yutqazdi";
    const oz = menA ? d.a_ozgarish : d.b_ozgarish;
    const a = havola("#jang/" + d.id, "jang-qator", "");
    const matn = yarat("div", ""); matn.append(yarat("b", "", u.ism), yarat("small", "kichik-matn", vaqtOldin(d.tugadi)));
    a.append(jangAvatar(u, 44), matn,
      yarat("span", "duel-hisob " + nat, `${menA ? d.a_ball : d.b_ball} : ${menA ? d.b_ball : d.a_ball}`),
      yarat("span", "jang-oz " + (oz > 0 ? "plus" : oz < 0 ? "minus" : ""), oz == null ? "" : (oz > 0 ? "+" : "") + oz));
    q.appendChild(a);
  });
  s.appendChild(q);
}

async function jangChaqir() {
  const s = $("duellarSahifa");
  jangRoyxatBoshi(s, "👥 Do'stni duelga chaqirish");
  const m = await profilniTekshir(s);
  if (!m) return;
  const dostlar = await kitobdoshlarRoyxati(m);
  const dostId = new Set(dostlar.map((p) => p.id));
  s.appendChild(yarat("p", "kichik-matn markaz", t("⚡ Hozir — do'stingizga xabar boradi, 90 soniya ichida qabul qilsa, birga o'ynaysiz. ⏳ Keyinroq — siz hozir o'ynaysiz, u saytga kirganda xuddi shu savollarga javob beradi.")));
  const ballar = async (idlar) => {
    const { data } = await m.from("jang_reyting").select("profil_id,ball").in("profil_id", idlar);
    const r = {}; (data || []).forEach((x) => { r[x.profil_id] = x.ball; }); return r;
  };
  const qatorChiz = (p, ball) => {
    const tugmalar = yarat("div", "jang-chaqir-tugmalar");
    const b = yarat("button", "jang-chaqir", "⚡ " + t("Hozir")); b.type = "button"; b.addEventListener("click", () => chaqirish(m, p, b));
    tugmalar.appendChild(b);
    // Navbatli duel — faqat kitobdoshlar bilan (bazadagi qoida)
    if (dostId.has(p.id)) tugmalar.appendChild(havola("#duellar/yangi/" + p.id, "jang-chaqir ikkinchi", "⏳ " + t("Keyinroq")));
    return oyinchiQatori({ ...p, ball: ball || 0 }, tugmalar);
  };

  // Ism yoki taxallus bo'yicha qidirish (2–3 harf — mos kitobxonlar ro'yxati)
  const qidiruv = yarat("div", "iqtibos-karta");
  const kirit = yarat("input", "qidiruv-maydon"); kirit.type = "search"; kirit.placeholder = t("Ism yoki @taxallus…"); kirit.autocapitalize = "off";
  const tanlangan = yarat("div", "jang-royxat");
  const takliflar = typeof kitobxonTanlagich === "function" ? kitobxonTanlagich(kirit, async (p) => {
    kirit.value = "";
    const b = await ballar([p.id]);
    tanlangan.innerHTML = "";
    tanlangan.appendChild(qatorChiz(p, b[p.id]));
    if (!dostId.has(p.id)) tanlangan.appendChild(yarat("p", "kichik-matn", t("«⏳ Keyinroq» — faqat kitobdoshlar bilan. Hozir onlayn bo'lsa, «⚡ Hozir» bilan chaqiring.")));
  }) : yarat("div");
  qidiruv.append(yarat("p", "kichik-matn", t("Kimni chaqiramiz? Ism yoki taxallusning 2–3 harfini yozing:")), kirit, takliflar, tanlangan);
  s.appendChild(qidiruv);

  if (!dostlar.length) { s.appendChild(yarat("p", "bosh-holat", "Hali kitobdoshingiz yo'q.")); s.append(havola("#kitobdoshlar", "asosiy", "Kitobdosh qo'shish"), havola("#jang/onlayn", "barchasi", "Onlayn o'yinchilarni chaqirish →")); return; }
  s.appendChild(yarat("h3", "bolim-sarlavha", t("Kitobdoshlarim")));
  const ball = await ballar(dostlar.map((p) => p.id));
  const q = yarat("div", "jang-royxat");
  dostlar.forEach((p) => q.appendChild(qatorChiz(p, ball[p.id])));
  s.appendChild(q);
}
