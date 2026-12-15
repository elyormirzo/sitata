// ===== O'NG USTUN: TAVSIYA ETILADIGAN KITOBDOSHLAR =====
// Keng ekranda (1400px dan) o'ngda doimiy ustun: kimlar bilan kitobdosh bo'lish mumkinligi va sayt havolalari.
// Ma'lumot — supabase/tavsiyalar.sql (kitobdosh_tavsiyalari): umumiy kitobdoshlar, javondagi bir xil kitoblar, faollik.
// Kirmagan foydalanuvchiga eng faol kitobxonlar ko'rsatiladi; «Qo'shish» bosilsa — kirish sahifasiga.

const ONG_USTUN_KENGLIK = 1400;
let tavsiyaHolati = { kim: undefined, vaqt: 0, yuklanmoqda: false };

function ongUstunniQur() {
  if (document.querySelector(".ong-ustun") || !BAZA_YOQIQ) return null;
  const a = document.createElement("aside");
  a.className = "ong-ustun"; a.setAttribute("aria-label", t("Tavsiya etiladigan kitobdoshlar"));
  const bosh = yarat("div", "ong-bosh");
  bosh.append(yarat("h2", "", "Tavsiya etiladigan kitobdoshlar"));
  const royxat = yarat("div", "tavsiya-royxat");
  const hammasi = havola("#kitobdoshlar", "tavsiya-hammasi", "Barchasini ko'rish");
  const pastki = yarat("footer", "ong-pastki");
  [["#qoidalar", "Qanday o'ynash"], ["#haqida", "Loyiha haqida"], ["maxfiylik.html", "Maxfiylik"], ["shartlar.html", "Shartlar"]]
    .forEach(([h, m]) => pastki.appendChild(havola(h, "", m)));
  pastki.appendChild(yarat("span", "", "© " + new Date().getFullYear() + " sitata.uz"));
  a.append(bosh, royxat, hammasi, pastki);
  document.body.appendChild(a);
  document.body.classList.add("ong-ustunli");
  return a;
}

function tavsiyaIzohi(p) {
  if (p.umumiy_dost > 0) return t("Umumiy kitobdoshlar") + ": " + p.umumiy_dost;
  if (p.umumiy_kitob > 0) return t("Umumiy kitoblar") + ": " + p.umumiy_kitob;
  if (p.oqigan > 0) return t("O'qigan kitoblari") + ": " + p.oqigan;
  return t("sitata.uz kitobxoni");
}

function tavsiyaQatori(p) {
  const q = yarat("div", "tavsiya-qator");
  const bosh = yarat("div", "tavsiya-bosh");
  const nom = havola(profilIchkiHavola(p), "tavsiya-nom", "");
  nom.appendChild(avatarEl(p, 40, "kichik"));
  const matn = yarat("span", "tavsiya-matn");
  matn.append(yarat("b", "", p.taxallus || p.ism), yarat("small", "", p.taxallus ? p.ism : p.kod));
  nom.appendChild(matn);
  const b = yarat("button", "tavsiya-tugma", "Qo'shish"); b.type = "button";
  b.addEventListener("click", async () => {
    if (!mening) { location.hash = "#profilim"; return; }
    b.disabled = true;
    try {
      const m = await mijozOl();
      const javob = await kitobdoshTaklifi(m, p.kod);
      const ok = /^Taklif yuborildi|allaqachon/.test(javob);   // kitobdoshTaklifi o'zbekcha matn qaytaradi
      b.textContent = t(ok ? "Yuborildi" : "Qo'shish");
      b.classList.toggle("yuborildi", ok);
      if (!ok) { b.disabled = false; b.title = javob; }
    } catch (e) { b.disabled = false; }
  });
  bosh.append(nom, b);
  q.appendChild(bosh);
  if (p.bio) q.appendChild(yarat("p", "tavsiya-bio", p.bio));
  q.appendChild(yarat("p", "tavsiya-izoh", tavsiyaIzohi(p)));
  return q;
}

async function tavsiyalarniYukla(majburiy) {
  const ustun = document.querySelector(".ong-ustun");
  if (!ustun || innerWidth < ONG_USTUN_KENGLIK || tavsiyaHolati.yuklanmoqda) return;
  const kim = mening ? mening.id : null;
  if (!majburiy && kim === tavsiyaHolati.kim && Date.now() - tavsiyaHolati.vaqt < 5 * 60e3) return;
  tavsiyaHolati = { kim, vaqt: Date.now(), yuklanmoqda: true };
  const royxat = ustun.querySelector(".tavsiya-royxat");
  try {
    const m = await mijozOl();
    const { data, error } = await m.rpc("kitobdosh_tavsiyalari", { p_soni: 5 });
    if (error) throw error;
    royxat.innerHTML = "";
    (data || []).forEach((p) => royxat.appendChild(tavsiyaQatori(p)));
    ustun.classList.toggle("bosh", !(data && data.length));
  } catch (e) {
    ustun.classList.add("bosh");
  } finally { tavsiyaHolati.yuklanmoqda = false; }
}

if (ongUstunniQur()) {
  const boshla = () => tavsiyalarniYukla();
  if ("requestIdleCallback" in window) requestIdleCallback(boshla, { timeout: 2500 }); else setTimeout(boshla, 1200);
  window.addEventListener("hashchange", () => tavsiyalarniYukla());
  let o = innerWidth;
  window.addEventListener("resize", () => { if (o < ONG_USTUN_KENGLIK && innerWidth >= ONG_USTUN_KENGLIK) tavsiyalarniYukla(); o = innerWidth; });
}
