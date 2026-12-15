// ===== O'QISH SERIYASI VA NISHONLAR =====
// Javonda: 🔥 kunlik o'qish seriyasi va kunlik maqsad (sahifa). Profilda: nishonlar.
// Baza: oqish_jurnali (javonda sahifa belgilanganda yoziladi), oqish_holati(p) — supabase/guruhlar.sql

const NISHONLAR = [
  { k: "kitob1", ik: "kitob", rang: "yashil", belgi: "📗", nom: "Birinchi kitob", olchov: "kitoblar", chegara: 1, tavsif: "1 ta kitobni tugating" },
  { k: "kitob5", ik: "kitoblar", rang: "zumrad", belgi: "📚", nom: "Kitobxon", olchov: "kitoblar", chegara: 5, tavsif: "5 ta kitob o'qing" },
  { k: "kitob20", ik: "ochiqKitob", rang: "kok", belgi: "🐛", nom: "Kitob qurti", olchov: "kitoblar", chegara: 20, tavsif: "20 ta kitob o'qing" },
  { k: "sahifa100", ik: "sahifa", rang: "indigo", belgi: "📄", nom: "Yuz sahifa", olchov: "jami_sahifa", chegara: 100, tavsif: "Jami 100 sahifa o'qing" },
  { k: "sahifa1000", ik: "royxat", rang: "binafsha", belgi: "📜", nom: "Ming sahifa", olchov: "jami_sahifa", chegara: 1000, tavsif: "Jami 1000 sahifa o'qing" },
  { k: "sahifa5000", ik: "gumbaz", rang: "jigar", belgi: "🏛", nom: "Kutubxona", olchov: "jami_sahifa", chegara: 5000, tavsif: "Jami 5000 sahifa o'qing" },
  { k: "seriya3", ik: "olov", rang: "olovrang", belgi: "🔥", nom: "Uch kun", olchov: "eng_uzun_seriya", chegara: 3, tavsif: "3 kun ketma-ket o'qing" },
  { k: "seriya7", ik: "chaqmoqBelgi", rang: "sariq", belgi: "⚡", nom: "Bir hafta", olchov: "eng_uzun_seriya", chegara: 7, tavsif: "7 kun ketma-ket o'qing" },
  { k: "seriya30", ik: "vulqon", rang: "qizil", belgi: "🌋", nom: "Bir oy", olchov: "eng_uzun_seriya", chegara: 30, tavsif: "30 kun ketma-ket o'qing" },
  { k: "iqtibos1", ik: "tirnoq", rang: "terrakota", belgi: "❝", nom: "Birinchi iqtibos", olchov: "iqtiboslar", chegara: 1, tavsif: "Lentaga iqtibos joylang" },
  { k: "iqtibos25", ik: "peroUch", rang: "terrakota", belgi: "✒️", nom: "Iqtibosshunos", olchov: "iqtiboslar", chegara: 25, tavsif: "25 ta iqtibos joylang" },
  { k: "yoqtirma50", ik: "yurak", rang: "pushti", belgi: "💛", nom: "Sevimli", olchov: "yoqtirmalar", chegara: 50, tavsif: "Iqtiboslaringiz 50 ta yoqtirma olsin" },
  { k: "dost5", ik: "odamlar", rang: "kok", belgi: "👥", nom: "Do'stona", olchov: "kitobdoshlar", chegara: 5, tavsif: "5 ta kitobdosh orttiring" },
  { k: "guruh1", ik: "maktab", rang: "indigo", belgi: "🏫", nom: "Jamoaviy", olchov: "guruhlar", chegara: 1, tavsif: "Sinf yoki guruhga qo'shiling" },
  { k: "birga1", ik: "odamlar", rang: "zumrad", belgi: "🤝", nom: "Birga o'qidik", olchov: "birga_oqishlar", chegara: 1, tavsif: "Kitobdosh bilan birga kitob tugating" },
  { k: "topgan10", ik: "nishon", rang: "qizil", belgi: "🎯", nom: "Topqir", olchov: "topilgan", chegara: 10, tavsif: "«Kim aytgan?»da 10 marta toping" },
  { k: "topgan50", ik: "miya", rang: "binafsha", belgi: "🧠", nom: "Bilimdon", olchov: "topilgan", chegara: 50, tavsif: "«Kim aytgan?»da 50 marta toping" },
  { k: "jadid3", ik: "qalam", rang: "jigar", belgi: "🖋", nom: "Jadidlar izidan", olchov: "jadid_kitoblar", chegara: 3, tavsif: "Jadid adiblarining 3 ta asarini o'qing" },
];

// Taraqqiyot halqasi: markazda chegara soni (1K = 1000)
function nishonHalqa(f, chegara) {
  const C = 2 * Math.PI * 23, d = Math.max(0, Math.min(1, f)) * C;
  const yorliq = chegara >= 1000 ? chegara / 1000 + "K" : String(chegara);
  const s = document.createElement("span"); s.className = "nishon-halqa";
  s.innerHTML = `<svg viewBox="0 0 56 56" width="56" height="56" aria-hidden="true"><circle cx="28" cy="28" r="23" class="iz"/>`
    + (d > 0 ? `<circle cx="28" cy="28" r="23" class="yoy" stroke-dasharray="${d.toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 28 28)"/>` : "")
    + `</svg><em>${yorliq}</em>`;
  return s;
}

async function oqishHolatiniOl(m, profilId) {
  const { data, error } = await m.rpc("oqish_holati", { p: profilId });
  if (error || !data || !data[0]) return null;
  return data[0];
}

// Kichik xabar (pastda bir necha soniya)
function qisqaXabar(matn) {
  const x = yarat("div", "qisqa-xabar", matn);
  x.setAttribute("role", "status");
  document.body.appendChild(x);
  requestAnimationFrame(() => x.classList.add("korin"));
  setTimeout(() => { x.classList.remove("korin"); setTimeout(() => x.remove(), 400); }, 3800);
}

// Yangi olingan nishonlarni bir marta e'lon qilamiz (shu qurilmada)
function yangiNishonlarniAyt(h) {
  if (!h || !mening) return;
  const kalit = "sitataNishon_" + mening.id;
  const olingan = NISHONLAR.filter((n) => (h[n.olchov] || 0) >= n.chegara).map((n) => n.k);
  let eski = null;
  try { eski = JSON.parse(localStorage.getItem(kalit)); } catch (e) {}
  try { localStorage.setItem(kalit, JSON.stringify(olingan)); } catch (e) {}
  if (!Array.isArray(eski)) return;   // birinchi marta — eskilarini e'lon qilmaymiz
  const yangi = NISHONLAR.filter((n) => olingan.includes(n.k) && !eski.includes(n.k));
  yangi.forEach((n, i) => setTimeout(() => qisqaXabar(`${t("Yangi nishon")}: ${n.nom}`), i * 1200));
}

// ---------- Javon tepasidagi seriya kartasi ----------
function seriyaKartasi(m) {
  const q = yarat("div", "seriya-karta");
  q.appendChild(yarat("p", "kichik-matn", "Yuklanmoqda…"));
  (async () => {
    const h = await oqishHolatiniOl(m, mening.id);
    q.innerHTML = "";
    if (!h) { q.remove(); return; }
    yangiNishonlarniAyt(h);
    const olov = yarat("div", "seriya-olov" + (h.bugun > 0 ? " yondi" : ""));
    const olovB = yarat("span", "seriya-olov-belgi"); olovB.innerHTML = ikonka("olov", 30, 1.8);
    olov.append(olovB, yarat("b", "", String(h.joriy_seriya)), yarat("small", "", "kun"));
    const ong = yarat("div", "seriya-ong");
    const maqsad = h.maqsad;
    if (maqsad) {
      const foiz = Math.min(100, Math.round((h.bugun / maqsad) * 100));
      ong.appendChild(yarat("b", "", h.bugun >= maqsad ? `Bugungi maqsad bajarildi ✓` : `Bugun: ${h.bugun} / ${maqsad} sahifa`));
      const bar = yarat("div", "seriya-bar"); const ich = yarat("i", ""); ich.style.width = foiz + "%"; bar.appendChild(ich);
      ong.appendChild(bar);
    } else ong.appendChild(yarat("b", "", h.bugun ? `Bugun: ${h.bugun} sahifa` : "Bugun hali o'qilmadi"));
    ong.appendChild(yarat("span", "kichik-matn",
      h.joriy_seriya ? (h.bugun > 0 ? "Seriya davom etmoqda — ertaga ham o'qing!" : "Bugun ham o'qing — aks holda seriya uziladi.") : "Bugun o'qing — seriya boshlanadi."));
    const maqsadTugma = yarat("button", "matn-tugma", maqsad ? "kunlik maqsad: " + maqsad + " sahifa ✎" : "kunlik maqsad qo'yish"); maqsadTugma.type = "button";
    maqsadTugma.addEventListener("click", () => {
      maqsadTugma.remove();
      const tanlov = yarat("div", "filtrlar seriya-maqsad");
      [5, 10, 20, 30, 50, 100].forEach((n) => {
        const b = yarat("button", "filtr" + (n === maqsad ? " faol" : ""), n + " sahifa"); b.type = "button";
        b.addEventListener("click", async () => {
          await m.from("profillar").update({ kunlik_maqsad: n }).eq("id", mening.id);
          q.replaceWith(seriyaKartasi(m));
        });
        tanlov.appendChild(b);
      });
      ong.appendChild(tanlov);
    });
    ong.appendChild(maqsadTugma);
    q.append(olov, ong);
  })();
  return q;
}

// ---------- Profildagi nishonlar ----------
function nishonlarQismi(m, profil, ozimniki) {
  const q = yarat("div", "nishonlar-qism");
  q.appendChild(yarat("p", "kichik-matn", "Yuklanmoqda…"));
  (async () => {
    const h = await oqishHolatiniOl(m, profil.id);
    q.innerHTML = "";
    if (!h) { q.appendChild(yarat("p", "kichik-matn", "Nishonlarni yuklab bo'lmadi.")); return; }
    if (ozimniki) yangiNishonlarniAyt(h);
    const olingan = NISHONLAR.filter((n) => (h[n.olchov] || 0) >= n.chegara);
    // Apple uslubi: yuqorida uchta katta raqam, pastda halqali taraqqiyot (bezak belgisiz)
    const xulosa = yarat("div", "nishon-xulosa");
    const xq = (son, matn) => { const x = yarat("div", "nishon-xq"); x.append(yarat("b", "", String(son)), yarat("span", "", t(matn))); return x; };
    xulosa.append(xq(`${olingan.length}/${NISHONLAR.length}`, "nishon"), xq(h.joriy_seriya || 0, "kun seriya"), xq(h.jami_sahifa || 0, "sahifa"));
    q.appendChild(xulosa);
    const panjara = yarat("div", "nishon-panjara");
    NISHONLAR.forEach((n) => {
      const qiymat = h[n.olchov] || 0, bor = qiymat >= n.chegara;
      const k = yarat("div", "nishon-k" + (bor ? " olingan" : ""));
      k.title = n.tavsif;
      k.append(nishonHalqa(bor ? 1 : qiymat / n.chegara, n.chegara), yarat("b", "", n.nom),
        yarat("small", "", bor ? n.tavsif : `${Math.min(qiymat, n.chegara)} / ${n.chegara}`));
      panjara.appendChild(k);
    });
    q.appendChild(panjara);
  })();
  return q;
}
