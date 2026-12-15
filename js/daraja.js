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

// Daraja belgisi — saytning plitka uslubida (js/belgilar.js): daraja rangidagi yumaloq kvadrat, ichida oq belgi
// (oddiy darajalar — ochiq kitob, yuqori uchtasi — toj). Qulflangan daraja — kulrang.
const DARAJA_RANGLARI = ["#A3A3AB|#76767F", "#E0915A|#A4561F", "#C9CED6|#858B95", "#FFC83D|#DC9200", "#5ED6C0|#1C977F", "#4CD67A|#1B9446",
  "#6CB8FF|#2C78DA", "#B58AF0|#7342D0", "#FF7A6B|#CF3527", "#48484A|#1C1C1E"].map((x) => x.split("|"));
let nishonId = 0;
function nishonSVG(i, olcham, qulf) {
  const d = DARAJALAR[i], [a, b] = DARAJA_RANGLARI[i] || DARAJA_RANGLARI[0], id = "dn" + (++nishonId);
  const belgiYoli = B[d.shakl === "toj" ? "toj" : "ochiqKitob"];
  const rang = i === DARAJALAR.length - 1 ? "#FFD25E" : "#fff";
  return `<svg viewBox="0 0 100 100" width="${olcham}" height="${olcham}" role="img" aria-label="${d.nom}"${qulf ? ' class="qulf"' : ""}>
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
    <linearGradient id="${id}y" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <rect x="4" y="4" width="92" height="92" rx="26" fill="url(#${id})"/><rect x="4" y="4" width="92" height="92" rx="26" fill="url(#${id}y)"/>
    <g transform="translate(24 24) scale(2.17)" fill="none" stroke="${rang}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${belgiYoli}</g></svg>`;
}
// Ro'yxatlar uchun ixcham yorliq: rangli nuqta + daraja nomi
function darajaChip(i) {
  const s = yarat("span", "daraja-chip"); s.style.setProperty("--dr", (DARAJA_RANGLARI[i] || DARAJA_RANGLARI[0])[1]);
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

  // Nishonlar karuseli
  const karusel = yarat("div", "nishon-karusel");
  DARAJALAR.forEach((d, i) => {
    const b = yarat("button", "nishon-tugma" + (i === darajaHolati.tanlangan ? " tanlangan" : "")); b.type = "button";
    b.setAttribute("aria-label", d.nom);
    b.appendChild(nishonEl(i, i === darajaHolati.tanlangan ? 116 : 68, i > joriyIndeks));
    b.addEventListener("click", () => { darajaHolati.tanlangan = i; darajaChiz(); });
    karusel.appendChild(b);
  });
  s.appendChild(karusel);
  requestAnimationFrame(() => {
    const t = karusel.querySelector(".tanlangan");
    if (t) karusel.scrollLeft = t.offsetLeft - (karusel.clientWidth - t.offsetWidth) / 2;
  });

  const d = DARAJALAR[darajaHolati.tanlangan];
  const sarlavha = yarat("div", "daraja-sarlavha");
  if (darajaHolati.tanlangan === joriyIndeks) sarlavha.appendChild(yarat("p", "kichik-matn", "Mening darajam"));
  const nomQator = yarat("div", "daraja-nom");
  nomQator.appendChild(yarat("h3", "", d.nom));
  const info = yarat("button", "info-tugma", "i"); info.type = "button"; info.setAttribute("aria-label", "Ball qanday to'planadi");
  nomQator.appendChild(info);
  sarlavha.appendChild(nomQator);
  s.appendChild(sarlavha);

  const qoidalar = yarat("div", "ball-qoidalari yashirin");
  qoidalar.innerHTML = `<b>Ball qanday to'planadi</b>
    <ul><li>«Kim aytgan?»: topsangiz +50 (har xato −5, kamida +25), topa olmasangiz +10</li>
    <li>Viktorina: kunlik birinchi natijaning o'ndan biri</li>
    <li>Kitobdoshlar bilan birga o'qilgan kitobni tugatish: +150</li>
    <li>Iqtibos taklifingiz tasdiqlansa: +30</li>
    <li>Yangi kitobdosh: +10</li>
    <li>Bir hafta umuman o'ynamasangiz: −50 (ball 0 dan pastga tushmaydi)</li></ul>`;
  info.addEventListener("click", () => qoidalar.classList.toggle("yashirin"));
  s.appendChild(qoidalar);

  // Ball chizig'i
  const chegaralar = yarat("div", "ball-chegaralar");
  chegaralar.append(yarat("span", "", String(d.min)),
    yarat("b", "", darajaHolati.tanlangan === joriyIndeks ? String(ball) : ""),
    yarat("span", "", d.max == null ? "∞" : String(d.max)));
  const chiziq = yarat("div", "ball-chiziq"); const tol = yarat("span");
  let foiz = 0;
  if (darajaHolati.tanlangan < joriyIndeks) foiz = 100;
  else if (darajaHolati.tanlangan === joriyIndeks) foiz = d.max == null ? 100 : Math.max(3, Math.round(((ball - d.min) / (d.max - d.min + 1)) * 100));
  tol.style.width = foiz + "%"; chiziq.appendChild(tol);
  s.append(chegaralar, chiziq);
  if (darajaHolati.tanlangan === joriyIndeks && DARAJALAR[joriyIndeks + 1]) {
    s.appendChild(yarat("p", "kichik-matn markaz", `«${DARAJALAR[joriyIndeks + 1].nom}» darajasigacha ${DARAJALAR[joriyIndeks + 1].min - ball} ball qoldi`));
  }

  // Faol haftalar
  const faollar = haftalar.map((h) => h.faol);
  let joriySeriya = 0;
  for (let k = faollar.length - 1; k >= 0; k--) {
    if (faollar[k]) joriySeriya++;
    else if (k === faollar.length - 1) continue;   // joriy hafta hali tugamagan
    else break;
  }
  let rekord = 0, hozir = 0;
  faollar.forEach((f) => { hozir = f ? hozir + 1 : 0; rekord = Math.max(rekord, hozir); });
  const statlar = yarat("div", "hafta-statlar");
  const stat = (belgi, son, nom) => { const q = yarat("div", "hafta-stat"); const sb = yarat("b"); sb.innerHTML = `${ikonka(belgi, 18)} ${son} ${t("hafta")}`; q.append(sb, yarat("span", "", nom)); return q; };
  statlar.append(stat("olov", joriySeriya, "Faol rejim"), stat("toj", rekord, "Rekordingiz"));
  s.appendChild(statlar);

  // Kunlik seriya va muzlatishlar
  const sr = (seriyaQator && seriyaQator[0]) || { joriy: 0, eng_uzun: 0, muzlatish: 1, muzlatilgan: [] };
  const seriyaQuti = yarat("div", "seriya-quti");
  const chap = yarat("div", "seriya-chap");
  chap.append(yarat("b", "", `${sr.joriy} kunlik seriya`), yarat("span", "", `Eng uzuni: ${sr.eng_uzun} kun`));
  const ong = yarat("div", "muzlatish");
  for (let k = 0; k < 2; k++) { const m = yarat("span", "muz" + (k < sr.muzlatish ? " bor" : "")); m.innerHTML = ikonka("muz", 20); ong.appendChild(m); }
  ong.appendChild(yarat("small", "", `Muzlatish: ${sr.muzlatish}/2`));
  seriyaQuti.append(chap, ong);
  s.appendChild(seriyaQuti);
  s.appendChild(yarat("p", "kichik-matn markaz",
    "Bir kun o'tkazib yuborsangiz, muzlatish seriyangizni o'zi saqlab qoladi. Har 7 kunlik seriya uchun yangi muzlatish beriladi (ko'pi bilan 2 ta)."));
  darajaHolati.muzlatilgan = new Set(sr.muzlatilgan || []);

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
  quti.appendChild(yarat("p", "kichik-matn markaz", "Yashil — o'ynagan kunlar, havorang — muzlatish ishlatilgan kunlar. O'ngda — haftalik ball."));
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
