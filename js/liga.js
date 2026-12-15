// ===== HAFTALIK LIGALAR =====
// Baza: supabase/liga.sql — liga_jadvali(p), liga_tarixi, liga_haftani_yakunla() (dushanba 00:05 cron).
// Sahifa: #liga

const LIGALAR = [
  { nom: "Varaq",     rang: "#CFC3A8", toq: "#8C7E60" },
  { nom: "Daftar",    rang: "#9DC3E6", toq: "#3F6E99" },
  { nom: "Risola",    rang: "#A8D5A2", toq: "#3F7A3A" },
  { nom: "Kitob",     rang: "#E8B87A", toq: "#9A5B1E" },
  { nom: "Kutubxona", rang: "#C3A6E6", toq: "#5E3A8C" },
  { nom: "Xazina",    rang: "#F2D06B", toq: "#8A6A08" },
];

// Liga nishoni: bir rangli qalqon, ichida liga raqami qadar varaqlar (rang — currentColor)
function ligaSVG(i, olcham, qulf) {
  const l = LIGALAR[i];
  const varaqlar = Array.from({ length: i + 1 }, (_, k) => `<rect x="${39 - i * 2 + k * 4}" y="${38 - k * 1.5}" width="22" height="28" rx="2.5" fill="var(--qogoz, #fff)" stroke="currentColor" stroke-width="3"/>`).join("");
  return `<svg viewBox="0 0 100 100" width="${olcham}" height="${olcham}" role="img" aria-label="${l.nom} ligasi"${qulf ? ' opacity=".35"' : ""}>
    <path d="M50 8 L84 19 L84 48 Q84 77 50 93 Q16 77 16 48 L16 19 Z" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>
    ${varaqlar}</svg>`;
}

function haftaOxirigacha() {
  const hozir = Date.now() + 5 * 3600 * 1000;                     // Toshkent vaqti (UTC ko'rinishida)
  const d = new Date(hozir); const kunNomeri = (d.getUTCDay() + 6) % 7;   // dushanba = 0
  const keyingiDushanba = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 7 - kunNomeri);
  const qolgan = keyingiDushanba - hozir;
  const kun = Math.floor(qolgan / 86400000), soat = Math.floor((qolgan % 86400000) / 3600000);
  return kun > 0 ? `${kun} kun ${soat} soat` : `${soat} soat ${Math.floor((qolgan % 3600000) / 60000)} daqiqa`;
}

async function ligaChiz() {
  const s = $("ligaSahifa");
  s.innerHTML = "";
  s.appendChild(yarat("h2", "sahifa-sarlavha", "Haftalik liga"));
  const m = await profilniTekshir(s);
  if (!m) return;
  const yuklanmoqda = yarat("p", "bosh-holat", "Yuklanmoqda…"); s.appendChild(yuklanmoqda);
  const [{ data: qatorlar, error }, { data: tarix }] = await Promise.all([
    m.rpc("liga_jadvali", { p: mening.id }),
    m.from("liga_tarixi").select("hafta,liga,xp,orin,natija").eq("profil_id", mening.id).order("hafta", { ascending: false }).limit(1),
  ]);
  yuklanmoqda.remove();
  if (error) { s.appendChild(yarat("p", "bosh-holat", "Ligani yuklab bo'lmadi.")); return; }
  const liga = qatorlar.length ? qatorlar[0].liga : 0;
  const L = LIGALAR[liga];

  // Bosh qism: belgi + nom + vaqt, ostida ligalar shkalasi
  const bosh = yarat("div", "liga-bosh");
  const belgi = yarat("span", "liga-belgi"); belgi.innerHTML = ligaSVG(liga, 52);
  const matn = yarat("div", "liga-bosh-matn");
  matn.append(yarat("h3", "", L.nom + " ligasi"), yarat("p", "kichik-matn", `Hafta tugashiga: ${haftaOxirigacha()}`));
  const yuqoriQism = yarat("div", "liga-bosh-yuqori"); yuqoriQism.append(belgi, matn);
  const zina = yarat("ol", "liga-zina");
  LIGALAR.forEach((x, i) => {
    const q = yarat("li", "liga-pog" + (i < liga ? " otilgan" : i === liga ? " joriy" : ""));
    q.append(yarat("span", "liga-chiziq"), yarat("span", "liga-pog-nom", x.nom));
    if (i === liga) q.setAttribute("aria-current", "step");
    zina.appendChild(q);
  });
  bosh.append(yuqoriQism, zina);
  s.appendChild(bosh);

  // O'tgan hafta natijasi
  if (tarix && tarix[0]) {
    const t = tarix[0];
    const matn = t.natija === "kotarildi" ? `O'tgan hafta ${t.orin}-o'rin bilan «${LIGALAR[t.liga + 1].nom}» ligasiga ko'tarildingiz!`
      : t.natija === "tushdi" ? `O'tgan hafta «${LIGALAR[t.liga - 1].nom}» ligasiga tushdingiz. Bu hafta qaytib chiqing!`
      : `O'tgan hafta ${t.orin}-o'rinni egalladingiz (${t.xp} ball).`;
    s.appendChild(yarat("p", "liga-tarix " + t.natija, matn));
  }

  const n = qatorlar.length;
  const yuqori = liga < 5 ? Math.max(1, Math.floor(n * 0.2)) : 0;
  const quyi = liga > 0 && n >= 5 ? Math.floor(n * 0.2) : 0;
  const qoida = [];
  if (yuqori) qoida.push(`eng yaxshi ${yuqori} kishi «${LIGALAR[liga + 1].nom}» ligasiga ko'tariladi`);
  if (liga > 0) qoida.push(quyi ? `oxirgi ${quyi} kishi va hafta davomida ball to'plamaganlar tushadi` : "hafta davomida ball to'plamaganlar tushadi");
  if (qoida.length) s.appendChild(yarat("p", "kichik-matn liga-qoida", "Hafta oxirida " + qoida.join(", ") + "."));

  const rasmlar = await rasmlarniOl(m, qatorlar.map((r) => r.kod));
  const royxat = yarat("ol", "reyting-royxat liga-royxat");
  qatorlar.forEach((r, i) => {
    if (i === yuqori && yuqori > 0 && i < n) royxat.appendChild(yarat("li", "liga-chegara kotarilish", "Ko'tarilish chegarasi"));
    if (quyi && i === n - quyi) royxat.appendChild(yarat("li", "liga-chegara tushish", "Tushish chegarasi"));
    const li = yarat("li", "reyting-qator" + (r.meniki ? " meniki" : "") + (i < yuqori ? " zona-yuqori" : "") + ((quyi && i >= n - quyi) || (liga > 0 && r.xp === 0) ? " zona-quyi" : ""));
    li.appendChild(orinEl(i, false, "orin", r.orin));
    li.appendChild(avatarEl({ ism: r.ism, rasm: rasmlar[r.kod] }, 38, "jadval"));
    const nom = yarat("div", "reyting-nom");
    nom.append(havola(profilIchkiHavola(r), "", r.ism + (r.meniki ? " (siz)" : "")), yarat("small", "", r.taxallus ? "@" + r.taxallus : ""));
    const ball = yarat("b", "reyting-ball", String(r.xp)); ball.append(" ", yarat("small", "", "ball"));
    li.append(nom, ball);
    royxat.appendChild(li);
  });
  s.appendChild(royxat);
  if (n === 1) s.appendChild(yarat("p", "kichik-matn liga-qoida", "Hozircha ligada yolg'izsiz — do'stlaringizni taklif qiling, bellashuv qiziqroq bo'ladi!"));
  s.appendChild(havola("#qoidalar", "barchasi", "Ball qanday to'planadi?"));
}
