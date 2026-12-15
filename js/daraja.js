// ===== DARAJALAR VA BALLAR =====
// Ballar bazada hisoblanadi (supabase/ballar.sql): ball_haftalar(p), ball_voqealari(p), profil_bali(p), ball_reytingi.
// Sahifa: #daraja

const DARAJALAR = [
  { nom: "Boshlovchi", min: 0,     max: 99,    ranglar: ["#E9E1D0", "#CFC3A8", "#A89A7C"], shakl: "olti" },
  { nom: "Bronza",     min: 100,   max: 399,   ranglar: ["#F1B58C", "#B5652F", "#7A3A16"], shakl: "olti" },
  { nom: "Kumush",     min: 400,   max: 799,   ranglar: ["#F2F2F2", "#A9ABAF", "#5E6166"], shakl: "olti" },
  { nom: "Oltin",      min: 800,   max: 1399,  ranglar: ["#FFE08A", "#D9A021", "#8A5A06"], shakl: "olti" },
  { nom: "Platina",    min: 1400,  max: 1999,  ranglar: ["#C8F1E4", "#4BA58C", "#1C5546"], shakl: "olti" },
  { nom: "Zumrad",     min: 2000,  max: 4999,  ranglar: ["#9FE8B0", "#1E9A4C", "#0B4A24"], shakl: "olti" },
  { nom: "Olmos",      min: 5000,  max: 9999,  ranglar: ["#E8F4FF", "#8EC3EC", "#3F7DB3"], shakl: "olti" },
  { nom: "Ustoz",      min: 10000, max: 14999, ranglar: ["#E7D3FF", "#8B5CD6", "#4A2486"], shakl: "toj" },
  { nom: "Alloma",     min: 15000, max: 19999, ranglar: ["#FFD1D1", "#C2413B", "#6E1714"], shakl: "toj" },
  { nom: "Afsona",     min: 20000, max: null,  ranglar: ["#FFF6D6", "#E8B923", "#3B2A1A"], shakl: "toj" },
];
const darajaIndeksi = (ball) => { let i = 0; DARAJALAR.forEach((d, j) => { if (ball >= d.min) i = j; }); return i; };

// Daraja belgisi — Apple uslubida tekis halqa, markazida daraja raqami (1–10). Gradient, soya va bezak yo'q.
// Halqa daraja rangida; qulflangan daraja — kulrang iz.
const DARAJA_RANGLARI = ["#8E8E93", "#B0652E", "#8A9099", "#C99A06", "#1C977F", "#1B9446", "#2C78DA", "#7342D0", "#CF3527", "#B8860B"];
function nishonSVG(i, olcham, qulf) {
  const d = DARAJALAR[i], rang = qulf ? "var(--chegara)" : "currentColor";   // bir rangli: rang CSS'dan (color)
  const qalin = olcham >= 90 ? 6 : olcham >= 50 ? 7 : 9;
  return `<svg viewBox="0 0 100 100" width="${olcham}" height="${olcham}" role="img" aria-label="${d.nom}"${qulf ? ' class="qulf"' : ""}>
    ${qulf ? "" : `<circle cx="50" cy="50" r="${46 - qalin / 2}" fill="${rang}" fill-opacity=".1"/>`}
    <circle cx="50" cy="50" r="${46 - qalin / 2}" fill="none" stroke="${rang}" stroke-width="${qalin}"/>
    <text x="50" y="50" dy=".35em" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, Inter, sans-serif" font-weight="700" font-size="${olcham >= 50 ? 40 : 46}" letter-spacing="-1"
      fill="${qulf ? "var(--kulrang)" : rang}">${i + 1}</text></svg>`;
}
// Ro'yxatlar uchun ixcham yorliq: rangli nuqta + daraja nomi
function darajaChip(i) {
  const s = yarat("span", "daraja-chip"); s.style.setProperty("--dr", DARAJA_RANGLARI[i] || DARAJA_RANGLARI[0]);
  s.textContent = t(DARAJALAR[i].nom); return s;
}

function nishonEl(i, olcham, qulf) { const s = yarat("span", "nishon-svg"); s.innerHTML = nishonSVG(i, olcham, qulf); return s; }

// Profil sahifasi uchun: «Kumush · 520 ball» yorlig'i
function darajaYorligi(profilId) {
  const quti = yarat("a", "daraja-yorliq");
  quti.href = mening && mening.id === profilId ? "#profilim/daraja" : "#profilim/reyting";
  if (!BAZA_YOQIQ) return quti;
  (async () => {
    try {
      const m = await mijozOl();
      const { data } = await m.rpc("profil_bali", { p: profilId });
      const ball = data || 0, i = darajaIndeksi(ball);
      quti.append(nishonEl(i, 34), yarat("b", "", DARAJALAR[i].nom), yarat("span", "", ` · ${ball} ball`));
    } catch (e) { /* yorliqsiz */ }
  })();
  return quti;
}

// ---------- «Darajam» sahifasi ----------
const darajaHolati = { tanlangan: null, oy: null };

async function darajaChiz() {
  const s = $("darajaSahifa");
  s.innerHTML = "";
  s.appendChild(yarat("h2", "sahifa-sarlavha", "Darajam"));
  const m = await profilniTekshir(s);
  if (!m) return;
  const yuklanmoqda = yarat("p", "bosh-holat", "Yuklanmoqda…"); s.appendChild(yuklanmoqda);
  const [{ data: haftalar, error }, { data: voqealar }, { data: seriyaQator }] = await Promise.all([
    m.rpc("ball_haftalar", { p: mening.id }), m.rpc("ball_voqealari", { p: mening.id }), m.rpc("kunlik_seriya", { p: mening.id }),
  ]);
  yuklanmoqda.remove();
  if (error) { s.appendChild(yarat("p", "bosh-holat", "Ballarni yuklab bo'lmadi.")); return; }
  const ball = haftalar.length ? haftalar[haftalar.length - 1].jami : 0;
  const joriyIndeks = darajaIndeksi(ball);
  if (darajaHolati.tanlangan == null) darajaHolati.tanlangan = joriyIndeks;

  const tanl = darajaHolati.tanlangan, d = DARAJALAR[tanl], joriymi = tanl === joriyIndeks;

  // Bosh karta: belgi + nom + ball, chiziq, 10 daraja shkalasi
  const bosh = yarat("div", "daraja-bosh");
  const yuqori = yarat("div", "daraja-bosh-yuqori");
  const matn = yarat("div", "daraja-bosh-matn");
  matn.append(yarat("small", "", joriymi ? "Mening darajam" : `${tanl + 1}-daraja`), yarat("h3", "", d.nom),
    yarat("p", "", joriymi ? `${ball} ball` : d.max == null ? `${d.min}+ ball` : `${d.min}–${d.max} ball`));
  yuqori.append(nishonEl(tanl, 60, tanl > joriyIndeks), matn);
  bosh.appendChild(yuqori);

  const chiziq = yarat("div", "ball-chiziq"); const tol = yarat("span");
  let foiz = 0;
  if (tanl < joriyIndeks) foiz = 100;
  else if (joriymi) foiz = d.max == null ? 100 : Math.max(3, Math.round(((ball - d.min) / (d.max - d.min + 1)) * 100));
  tol.style.width = foiz + "%"; chiziq.appendChild(tol);
  const chegaralar = yarat("div", "ball-chegaralar");
  chegaralar.append(yarat("span", "", String(d.min)), yarat("span", "", d.max == null ? "∞" : String(d.max)));
  bosh.append(chiziq, chegaralar);
  if (joriymi && DARAJALAR[joriyIndeks + 1]) {
    bosh.appendChild(yarat("p", "daraja-qoldi", `«${DARAJALAR[joriyIndeks + 1].nom}» darajasigacha ${DARAJALAR[joriyIndeks + 1].min - ball} ball qoldi`));
  } else if (tanl > joriyIndeks) {
    bosh.appendChild(yarat("p", "daraja-qoldi", `Yana ${d.min - ball} ball kerak`));
  }

  const zina = yarat("ol", "daraja-zina");
  DARAJALAR.forEach((x, i) => {
    const li = yarat("li");
    const b = yarat("button", "daraja-pog" + (i < joriyIndeks ? " otilgan" : i === joriyIndeks ? " joriy" : " qulf") + (i === tanl ? " tanlangan" : ""), String(i + 1));
    b.type = "button"; b.setAttribute("aria-label", x.nom); b.title = x.nom;
    if (i === tanl) b.setAttribute("aria-pressed", "true");
    b.addEventListener("click", () => { darajaHolati.tanlangan = i; darajaChiz(); });
    li.appendChild(b); zina.appendChild(li);
  });
  bosh.appendChild(zina);
  s.appendChild(bosh);

  // Ball qanday to'planadi — ochiladigan qator
  const qoidalar = yarat("details", "ball-qoidalari");
  const sum = yarat("summary", "");
  sum.innerHTML = `${ikonka("royxat", 20)}<span>${t("Ball qanday to'planadi")}</span>`;
  qoidalar.appendChild(sum);
  const ul = yarat("ul");
  [["«Kim aytgan?»: topsangiz", "+50"], ["Har bir xato uchun", "−5"], ["Topa olmasangiz ham", "+10"], ["Viktorina: kunlik birinchi natijaning o'ndan biri", ""],
    ["Birga o'qilgan kitobni tugatish", "+150"], ["Iqtibos taklifingiz tasdiqlansa", "+30"], ["Yangi kitobdosh", "+10"],
    ["Bir hafta umuman o'ynamasangiz", "−50"]].forEach(([nom, qiymat]) => {
    const li = yarat("li"); li.append(yarat("span", "", nom)); if (qiymat) li.append(yarat("b", "", qiymat)); ul.appendChild(li);
  });
  qoidalar.append(ul, yarat("p", "kichik-matn", "Ball 0 dan pastga tushmaydi; topganda kamida +25 beriladi."));
  s.appendChild(qoidalar);

  // Faollik
  const faollar = haftalar.map((h) => h.faol);
  let joriySeriya = 0;
  for (let k = faollar.length - 1; k >= 0; k--) {
    if (faollar[k]) joriySeriya++;
    else if (k === faollar.length - 1) continue;   // joriy hafta hali tugamagan
    else break;
  }
  let rekord = 0, hozir = 0;
  faollar.forEach((f) => { hozir = f ? hozir + 1 : 0; rekord = Math.max(rekord, hozir); });
  const sr = (seriyaQator && seriyaQator[0]) || { joriy: 0, eng_uzun: 0, muzlatish: 1, muzlatilgan: [] };

  s.appendChild(yarat("h3", "bolim-sarlavha", "Faollik"));
  const royxat = yarat("div", "daraja-royxat");
  const qator = (belgi, nom, izoh, qiymat) => {
    const q = yarat("div", "daraja-qator");
    const ik = yarat("span", "daraja-qator-ik"); ik.innerHTML = ikonka(belgi, 20);
    const m = yarat("div", "daraja-qator-matn"); m.appendChild(yarat("b", "", nom)); if (izoh) m.appendChild(yarat("small", "", izoh));
    q.append(ik, m, yarat("span", "daraja-qator-son", qiymat)); royxat.appendChild(q);
  };
  qator("olov", "Kunlik seriya", `Eng uzuni: ${sr.eng_uzun} kun`, `${sr.joriy} kun`);
  qator("kalendar", "Faol rejim", "Ketma-ket faol haftalar", `${joriySeriya} hafta`);
  qator("toj", "Rekordingiz", "", `${rekord} hafta`);
  qator("muz", "Muzlatish", "Har 7 kunlik seriya uchun +1", `${sr.muzlatish}/2`);
  s.appendChild(royxat);
  s.appendChild(yarat("p", "daraja-izoh", "Bir kun o'tkazib yuborsangiz, muzlatish seriyangizni o'zi saqlab qoladi. Har 7 kunlik seriya uchun yangi muzlatish beriladi (ko'pi bilan 2 ta)."));
  darajaHolati.muzlatilgan = new Set(sr.muzlatilgan || []);

  s.appendChild(yarat("h3", "bolim-sarlavha", "Kalendar"));
  s.appendChild(kalendarChiz(haftalar, voqealar || []));
}

const OYLAR = ["Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun", "Iyul", "Avgust", "Sentabr", "Oktabr", "Noyabr", "Dekabr"];
const sanaMatni = (d) => d.toISOString().slice(0, 10);

function kalendarChiz(haftalar, voqealar) {
  const quti = yarat("div", "kalendar");
  const bugun = new Date(Date.now() + 5 * 3600 * 1000); bugun.setUTCHours(0, 0, 0, 0);   // Toshkent sanasi (UTC ko'rinishida)
  const birinchi = haftalar.length ? new Date(haftalar[0].hafta + "T00:00:00Z") : bugun;
  if (!darajaHolati.oy) darajaHolati.oy = { yil: bugun.getUTCFullYear(), oy: bugun.getUTCMonth() };
  const { yil, oy } = darajaHolati.oy;

  const kunlik = {};
  voqealar.forEach((v) => { kunlik[v.sana] = (kunlik[v.sana] || 0) + v.ball; });
  const haftalik = {};
  haftalar.forEach((h) => { haftalik[h.hafta] = h; });

  const yuqori = yarat("div", "kalendar-yuqori");
  const oldingi = yarat("button", "kalendar-tugma", "‹"); oldingi.type = "button"; oldingi.setAttribute("aria-label", "Oldingi oy");
  const keyingi = yarat("button", "kalendar-tugma", "›"); keyingi.type = "button"; keyingi.setAttribute("aria-label", "Keyingi oy");
  oldingi.disabled = yil * 12 + oy <= birinchi.getUTCFullYear() * 12 + birinchi.getUTCMonth();
  keyingi.disabled = yil * 12 + oy >= bugun.getUTCFullYear() * 12 + bugun.getUTCMonth();
  const surish = (n) => { const t = yil * 12 + oy + n; darajaHolati.oy = { yil: Math.floor(t / 12), oy: t % 12 }; quti.replaceWith(kalendarChiz(haftalar, voqealar)); };
  oldingi.addEventListener("click", () => surish(-1)); keyingi.addEventListener("click", () => surish(1));
  yuqori.append(oldingi, yarat("b", "", `${OYLAR[oy]} ${yil}`), keyingi);
  quti.appendChild(yuqori);

  const jadval = yarat("div", "kalendar-jadval");
  ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya", ""].forEach((k) => jadval.appendChild(yarat("span", "kalendar-bosh", k)));
  const oyBoshi = new Date(Date.UTC(yil, oy, 1));
  const kunlar = new Date(Date.UTC(yil, oy + 1, 0)).getUTCDate();
  let hafta = new Date(oyBoshi); hafta.setUTCDate(1 - ((oyBoshi.getUTCDay() + 6) % 7));   // dushanbaga
  while (hafta <= new Date(Date.UTC(yil, oy, kunlar))) {
    for (let k = 0; k < 7; k++) {
      const kun = new Date(hafta); kun.setUTCDate(hafta.getUTCDate() + k);
      const s = sanaMatni(kun);
      const katak = yarat("span", "kalendar-kun", String(kun.getUTCDate()));
      if (kun.getUTCMonth() !== oy) katak.classList.add("boshqa-oy");
      if (kunlik[s]) { katak.classList.add("faol-kun"); katak.title = `+${kunlik[s]} ball`; }
      else if (darajaHolati.muzlatilgan && darajaHolati.muzlatilgan.has(s)) { katak.classList.add("muzlatilgan-kun"); katak.title = "Muzlatish ishlatildi — seriya saqlandi"; }
      if (s === sanaMatni(bugun)) katak.classList.add("bugun");
      jadval.appendChild(katak);
    }
    const h = haftalik[sanaMatni(hafta)];
    const delta = yarat("span", "hafta-delta");
    if (h) {
      delta.textContent = h.ball > 0 ? "+" + h.ball : String(h.ball);
      delta.classList.add(h.ball > 0 ? "musbat" : h.ball < 0 ? "manfiy" : "nol");
    }
    jadval.appendChild(delta);
    hafta.setUTCDate(hafta.getUTCDate() + 7);
  }
  quti.appendChild(jadval);
  quti.appendChild(yarat("p", "kichik-matn markaz", "To'ldirilgan — o'ynagan kunlar, punktir — muzlatish ishlatilgan kunlar. O'ngda — haftalik ball."));
  return quti;
}

// Viktorina natijasini bazaga yozish (kuniga birinchi natija hisobga olinadi)
async function viktorinaNatijasiniYoz(ball, xabar) {
  if (!BAZA_YOQIQ || !mening) return;
  try {
    const m = await mijozOl();
    const uid = await kirish();
    if (uid !== mening.id) return;
    const { error } = await m.from("viktorina_natijalari").insert({ profil_id: mening.id, kun: haqiqiyBugun, ball: Math.min(300, ball) });
    if (!error) xabar.textContent = `+${Math.round(ball / 10)} ball darajangizga qo'shildi.`;
    else if (error.code === "23505") xabar.textContent = "Bugungi viktorina bali allaqachon hisoblangan — ertaga yana o'ynang.";
  } catch (e) { /* jim */ }
}
