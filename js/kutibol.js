// ===== YANGI KELGAN FOYDALANUVCHINI KUTIB OLISH =====
// 1) Birinchi kirganda «Kim aytgan?» tepasida qisqa tanishtiruv (yopsa — boshqa chiqmaydi).
// 2) Birinchi o'yinda sovg'a: ismning birinchi harfi ochiq beriladi (xato hisoblanmaydi) — birinchi g'alaba osonroq.
// 3) O'yin tugagach: «Ertangi iqtibosni o'tkazib yubormang» — Telegram orqali kirish / botni ulash (kechki eslatma).

const TANISH_KALIT = "sitataTanish";
const tanishmi = () => { try { return !!localStorage.getItem(TANISH_KALIT); } catch (e) { return true; } };
const tanishYoz = () => { try { localStorage.setItem(TANISH_KALIT, "1"); } catch (e) {} };

// Ilgari shu brauzerda o'ynaganmi (istalgan tilda)?
const ilgariOynagan = (() => {
  try { return ["kimAytganJoy", "kimAytganJoy_ru", "kimAytganJoy_en"].some((k) => { const x = JSON.parse(localStorage.getItem(k) || "null"); return x && x.kun !== bugungiKun; }); }
  catch (e) { return true; }
})();
const YANGI_KELGAN = !SINOV && !tanishmi() && !ilgariOynagan && !mening;

// ---------- 1. Tanishtiruv banneri ----------
function tanishtiruvniChiz() {
  const sahifa = $("oyinSahifa");
  if (!sahifa || sahifa.querySelector(".tanishuv") || holat.tugadi) return;
  const b = yarat("section", "tanishuv");
  b.setAttribute("aria-label", t("sitata.uz haqida"));
  const yop = yarat("button", "tanishuv-yop", "×"); yop.type = "button"; yop.setAttribute("aria-label", t("Yopish"));
  yop.addEventListener("click", () => { tanishYoz(); b.remove(); sahifa.classList.remove("tanishuvli"); });
  const mSoni = Object.keys(MUALLIFLAR).length, iSoni = IQTIBOSLAR.length;
  const qadamlar = yarat("ol", "tanishuv-qadamlar");
  [["belgi", "Harfni bosing"], ["rasm", "Portret ochiladi"], ["yurak", "5 ta xatogacha imkon"]].forEach(([belgi, matn]) => {
    const li = yarat("li"); const ib = yarat("span", "tanishuv-ik"); ib.innerHTML = ikonka(belgi, 16); li.append(ib, yarat("b", "", t(matn))); qadamlar.appendChild(li);
  });
  b.append(yop,
    yarat("p", "tanishuv-kichik", "sitata.uz"),
    yarat("h2", "", t("Buyuk insonlarning hikmatli so'zlari")),
    yarat("p", "tanishuv-matn", t("Har kuni bitta iqtibos. Muallifini toping — har bir to'g'ri harf uning portretidan bir bo'lak ochadi.")),
    qadamlar,
    yarat("p", "tanishuv-son", t("{m} muallif · {i} iqtibos · o'zbek, rus va ingliz tillarida", { m: mSoni, i: iSoni })));
  sahifa.prepend(b);
  sahifa.classList.add("tanishuvli");
}

// ---------- 2. Birinchi o'yinda sovg'a harf ----------
function sovgaHarfniBer() {
  if (!YANGI_KELGAN || holat.tugadi || holat.joylangan.length || holat.urinishlar.length || BOLAKLAR_SONI < 3) return;
  holat.joylangan.push(0);
  holat.sovga = true;
  saqlash();
}

function sovgaYozuviniChiz() {
  let x = $("sovgaYozuv");
  if (!holat.sovga || holat.tugadi) { if (x) x.remove(); return; }
  if (!x) { x = yarat("p", "sovga-yozuv"); x.id = "sovgaYozuv"; $("ism").after(x); }
  x.textContent = t("Birinchi o'yiningiz uchun sovg'a: bitta harf ochib qo'yildi");
}

// ---------- 3. O'yindan keyin: eslatma va kirish ----------
async function eslatmaKartasi() {
  if (!BAZA_YOQIQ || SINOV || !holat.tugadi || $("eslatmaKarta")) return;
  const k = yarat("div", "eslatma-karta"); k.id = "eslatmaKarta";
  const joy = $("natijaJonli");
  if (!joy) return;
  joy.before(k);
  let user = null;
  try { user = await sessiyaOl(); } catch (e) {}
  const boglangan = !!mening && typeof hisobBoglanganmi === "function" && hisobBoglanganmi(user);
  if (boglangan) {
    // Hisob bor — Telegram ulanganmi?
    try {
      const m = await mijozOl();
      const { data } = await m.from("telegram_ulanishlar").select("profil_id").eq("profil_id", mening.id).maybeSingle();
      if (data) { k.remove(); return; }
    } catch (e) { k.remove(); return; }
    k.append(yarat("b", "eslatma-karta-sar", t("Ertangi iqtibosni o'tkazib yubormang")),
      yarat("p", "", t("Telegram'ni ulang — o'ynamagan kuningiz bot kechqurun eslatib qo'yadi.")));
    if (typeof telegramQutisi === "function") k.appendChild(telegramQutisi());
    return;
  }
  k.append(yarat("b", "eslatma-karta-sar", holat.yutdi ? t("Zo'r boshlanish! Natijangiz saqlansinmi?") : t("Ertaga yangi iqtibos — yana urinib ko'ring!")),
    yarat("p", "", t("Telegram orqali kiring: natijalaringiz va ketma-ket kunlaringiz saqlanadi, bot esa yangi iqtibos haqida eslatib turadi.")));
  if (typeof telegramKirishTugmasi === "function") k.appendChild(telegramKirishTugmasi(t("Telegram orqali kirish")));
  if (typeof googleKirishTugmasi === "function") {
    const g = googleKirishTugmasi("#kim-aytgan", t("yoki Google bilan kirish"));
    g.classList.add("eslatma-google");
    k.appendChild(g);
  }
}

// ---------- O'yin chizilishiga ulanish ----------
const asliyChiz = chiz;
chiz = function () {
  asliyChiz();
  sovgaYozuviniChiz();
  if (holat.tugadi) {
    tanishYoz();
    const b = document.querySelector(".tanishuv");
    if (b) { b.remove(); $("oyinSahifa").classList.remove("tanishuvli"); }
    eslatmaKartasi();
  }
};

// Birinchi chizish boshlash.js da (chiz() — yuqoridagi o'ram orqali)
if (YANGI_KELGAN) { sovgaHarfniBer(); tanishtiruvniChiz(); }
