// ===== PROFIL RASMI =====
// profillar.rasm: 'q:<kalit>' — saytdagi tayyor qahramon (muallif portreti yoki chizilgan qahramon),
//                 '<uid>/<uuid>.jpg' — foydalanuvchining o'z surati (ochiq «avatarlar» bucket'i).
// Chizilgan qahramonlar — sayt uchun chizilgan oddiy SVG obrazlar (aktyorlar yoki rasmiy suratlar emas).
// Futbolchilar — fotosurat emas: terma jamoa formasi rangidagi oddiy chizilgan obraz (klub va federatsiya gerblari chizilmaydi).
// Superqahramonlar — sitata uchun o'ylab topilgan original obrazlar (Marvel/DC va boshqa studiyalar qahramonlari mualliflik huquqi bilan himoyalangan, ular chizilmaydi).

const TERI = ["#F1C9A0", "#E0AC7E", "#C98E62", "#9A6440", "#6E4429"];

// Qahramon tavsifi: fon, teri, soch, bosh kiyim, soqol/mo'ylov, kiyim, buyum, qo'shimchalar
const QAHRAMONLAR = {
  asar: [
    ["otabek", "Otabek", "«O'tgan kunlar»", { fon: "#3F6E99", teri: 0, soch: "qisqa", sochRang: "#2A1D14", bosh: "doppi", yuz: "moylov", kiyim: "#2F6B4F", chiziq: "#D9B26A" }],
    ["kumush", "Kumush", "«O'tgan kunlar»", { fon: "#B5577A", teri: 0, soch: "ormaq", sochRang: "#2A1D14", bosh: "doppi", kiyim: "#C0436B", chiziq: "#F2D06B", ayol: 1 }],
    ["anvar", "Anvar", "«Mehrobdan chayon»", { fon: "#6B5A2E", teri: 1, soch: "qisqa", sochRang: "#1F1712", bosh: "doppi", kiyim: "#4A5E8C", chiziq: "#E8D3A8", buyum: "kitob" }],
    ["nasriddin", "Nasriddin Afandi", "xalq latifalari", { fon: "#D98C3F", teri: 1, bosh: "salla", yuz: "oqsoqol", kiyim: "#7B2E2E", chiziq: "#F2D06B", kulgi: 1 }],
    ["alpomish", "Alpomish", "doston", { fon: "#5A4A7A", teri: 1, bosh: "dubulga", yuz: "soqol", sochRang: "#2A1D14", kiyim: "#8A8F99", buyum: "qilich" }],
    ["gorogli", "Go'ro'g'li", "doston", { fon: "#4F5B3A", teri: 1, bosh: "telpak", yuz: "moylov", sochRang: "#2A1D14", kiyim: "#8C4A2F", buyum: "kamon" }],
    ["majnun", "Majnun", "«Layli va Majnun»", { fon: "#9A7B4F", teri: 2, soch: "tartibsiz", sochRang: "#3A2A1C", yuz: "soqol", kiyim: "#A38B6A" }],
    ["farhod", "Farhod", "«Farhod va Shirin»", { fon: "#7A3F3F", teri: 1, soch: "jingalak", sochRang: "#2A1D14", yuz: "moylov", kiyim: "#4E5B6B", buyum: "tesha" }],
    ["hamlet", "Hamlet", "Shekspir", { fon: "#2E3A4A", teri: 0, soch: "ortga", sochRang: "#1A1410", kiyim: "#1F1F24", yoqa: "#EDE6D6", buyum: "kalla" }],
    ["donkixot", "Don Kixot", "Servantes", { fon: "#B88A3E", teri: 0, bosh: "ritsar", yuz: "echki", sochRang: "#9C9C9C", kiyim: "#8A8F99", ozgin: 1, buyum: "nayza" }],
    ["sherlok", "Sherlok Xolms", "Konan Doyl", { fon: "#5E6B4F", teri: 0, soch: "qisqa", sochRang: "#3A2A1C", bosh: "sherlok", kiyim: "#7A6448", buyum: "trubka" }],
    ["robinzon", "Robinzon Kruzo", "Defo", { fon: "#3E8C7A", teri: 2, bosh: "telpak", yuz: "soqol", sochRang: "#5A3A22", kiyim: "#8C6A3F", buyum: "toti" }],
    ["anna", "Anna Karenina", "Tolstoy", { fon: "#5E3A6B", teri: 0, soch: "turmak", sochRang: "#2A1D14", kiyim: "#3A2440", yoqa: "#EDE6D6", ayol: 1 }],
  ],
  // Tarixiy qahramonlar (haqiqiy suratlari yo'q — sayt uchun chizilgan obrazlar)
  tarix: [
    ["temur", "Amir Temur", "1336–1405", { fon: "#1F4E79", teri: 1, bosh: "temur", yuz: "soqol", sochRang: "#3A2A1C", kiyim: "#7B2E2E", chiziq: "#D9B26A", yoqa: "#D9B26A", buyum: "qilich" }],
    ["manguberdi", "Jaloliddin Manguberdi", "1199–1231", { fon: "#5A3A22", teri: 1, bosh: "manguberdi", yuz: "moylov", sochRang: "#1A1410", kiyim: "#6B7A88", sovutKiyim: 1, buyum: "qilich" }],
    ["tomaris", "To'maris", "massaget malikasi", { fon: "#8E5A1E", teri: 1, bosh: "saka", soch: "ormaq", sochRang: "#2A1D14", kiyim: "#7B2E2E", chiziq: "#F2D06B", ayol: 1, buyum: "kamon" }],
    ["shiroq", "Shiroq", "jasur cho'pon", { fon: "#9A7B4F", teri: 2, bosh: "telpak", yuz: "soqol", sochRang: "#3A2A1C", kiyim: "#6E5A3A", buyum: "tayoq" }],
    ["spitamen", "Spitamen", "Sug'd sarkardasi", { fon: "#3E5B4F", teri: 1, bosh: "dubulga", yuz: "soqol", sochRang: "#2A1D14", kiyim: "#8C4A2F", pat: 1, buyum: "nayza" }],
    ["muqanna", "Muqanna", "oq kiyimlilar sardori", { fon: "#2F6B4F", teri: 1, parda: 1, kiyim: "#F4EFE4", bosh: "salla" }],
  ],
  // sitata.uz uchun o'ylab topilgan original superqahramonlar
  super: [
    ["kitobmen", "Kitobmen", "o'qigan sari kuchayadi", { fon: "#1F6F78", teri: 1, soch: "qisqa", sochRang: "#2A1D14", kiyim: "#1F6F78", plash: "#E8742C", emblem: "kitob", niqobRang: "#E8742C" }],
    ["qalamqiz", "Qalam qiz", "yozgani ro'yobga chiqadi", { fon: "#6B3FA0", teri: 0, soch: "turmak", sochRang: "#3A2A1C", kiyim: "#6B3FA0", plash: "#F2C230", emblem: "qalam", niqobRang: "#F2C230", ayol: 1 }],
    ["chaqmoq", "Chaqmoq", "yashindek tez", { fon: "#22325E", teri: 1, kiyim: "#F2C230", plash: "#22325E", emblem: "chaqmoq", kozoynak: 1, soch: "tartibsiz", sochRang: "#E8742C" }],
    ["polatbotir", "Po'lat Botir", "temir sovut, oltin yurak", { fon: "#3E5B4F", kiyim: "#7F8C8D", emblem: "yulduz", vizor: "#2EC4B6", sovut: "#95A5A6" }],
    ["bahodir", "Bahodir", "mahalla himoyachisi", { fon: "#2E7D5B", teri: 2, soch: "qisqa", sochRang: "#1A1410", yuz: "moylov", kiyim: "#1F4E79", plash: "#C0392B", plashNaqsh: 1, emblem: "yulduz", bosh: "doppi" }],
    ["tunsoqchi", "Boyo'g'li", "qorong'ida ham ko'radi", { fon: "#6E4B2A", teri: 1, kiyim: "#A0703C", plash: "#4A3018", emblem: "boyqush", boyqush: 1, kozoynak: 1, kozRang: "#F2C230" }],
    ["qormalika", "Qorbo'ron", "sovuqqonlik — kuch", { fon: "#1B4F72", teri: 2, soch: "turmak", sochRang: "#2A1D14", kiyim: "#2E86C1", yoqa: "#FDFEFE", emblem: "qor", ayol: 1, qulogchin: 1 }],
    ["sehrgar", "Sehrgar Dono", "so'zlari sehrli", { fon: "#4A235A", teri: 1, bosh: "sehrgar", yuz: "oqsoqol", kiyim: "#5B2C6F", emblem: "yulduz", buyum: "tayoqcha" }],
  ],
  // Mashhur futbolchilar — terma jamoa formasi va raqami bilan chizilgan obrazlar
  futbol: [
    ["messi", "Lionel Messi", "Argentina · 10", { fon: "#2E6DA4", teri: 0, soch: "yon", sochRang: "#5A3A22", yuz: "soqol", futbolka: 1, kiyim: "#75AADB", yolli: "#FFFFFF", raqam: 10, raqamRang: "#1F1F24" }],
    ["ronaldo", "Cristiano Ronaldo", "Portugaliya · 7", { fon: "#0B5D3B", teri: 1, soch: "tik", sochRang: "#1A1410", tabassum: 1, ingichkaQosh: 1, futbolka: 1, kiyim: "#C8102E", yoqa: "#0B5D3B", raqam: 7, raqamRang: "#F2D06B" }],
    ["mbappe", "Kylian Mbappé", "Fransiya · 10", { fon: "#1B2A55", teri: 3, soch: "kal", sochRang: "#1A1410", tabassum: 1, futbolka: 1, kiyim: "#1F3A93", yoqa: "#FFFFFF", raqam: 10, raqamRang: "#FFFFFF" }],
    ["haaland", "Erling Haaland", "Norvegiya · 9", { fon: "#0B2C5E", teri: 0, soch: "bogich", sochRang: "#E3C27A", keng: 1, futbolka: 1, kiyim: "#BA0C2F", yoqa: "#FFFFFF", raqam: 9, raqamRang: "#FFFFFF" }],
    ["neymar", "Neymar", "Braziliya · 10", { fon: "#0E6B3A", teri: 1, soch: "fade", sochRang: "#D9B36A", sochRang2: "#3A2A1C", yuz: "qisqasoqol", tabassum: 1, futbolka: 1, kiyim: "#FEDD00", yoqa: "#009C3B", raqam: 10, raqamRang: "#0B3D91" }],
    ["salah", "Mohamed Salah", "Misr · 10", { fon: "#7A1F1F", teri: 2, soch: "afro", sochRang: "#1A1410", yuz: "soqol", futbolka: 1, kiyim: "#C8102E", yoqa: "#FFFFFF", raqam: 10, raqamRang: "#FFFFFF" }],
    ["modric", "Luka Modrić", "Xorvatiya · 10", { fon: "#1F3A93", teri: 0, ozgin: 1, soch: "kokil", sochRang: "#B8956A", futbolka: 1, kiyim: "#FFFFFF", shaxmat: "#D52B1E", raqam: 10, raqamRang: "#1F3A93" }],
    ["debruyne", "Kevin De Bruyne", "Belgiya · 7", { fon: "#7A0019", teri: 0, sepkil: 1, soch: "tik", sochRang: "#D9893B", ochQosh: 1, futbolka: 1, kiyim: "#C8102E", yoqa: "#1F1F24", raqam: 7, raqamRang: "#F2D06B" }],
    ["lewandowski", "Robert Lewandowski", "Polsha · 9", { fon: "#8A1C2B", teri: 0, soch: "yon", sochRang: "#4A3020", yuz: "tuk", keng: 1, futbolka: 1, kiyim: "#FFFFFF", yoqa: "#DC143C", raqam: 9, raqamRang: "#DC143C" }],
    ["shomurodov", "Eldor Shomurodov", "O'zbekiston · 14", { fon: "#1E5AA8", teri: 1, soch: "qisqa", sochRang: "#1A1410", futbolka: 1, kiyim: "#FFFFFF", yoqa: "#1EB53A", raqam: 14, raqamRang: "#1E5AA8" }],
    ["fayzullayev", "Abbosbek Fayzullayev", "O'zbekiston · 22", { fon: "#0099B5", teri: 0, soch: "jingalak", sochRang: "#1A1410", tabassum: 1, futbolka: 1, kiyim: "#FFFFFF", yoqa: "#1EB53A", raqam: 22, raqamRang: "#1E5AA8" }],
    ["xusanov", "Abduqodir Xusanov", "O'zbekiston · 2", { fon: "#1EB53A", teri: 2, soch: "qisqa", sochRang: "#1A1410", keng: 1, futbolka: 1, kiyim: "#FFFFFF", yoqa: "#0099B5", raqam: 2, raqamRang: "#1E5AA8" }],
  ],

  kino: [
    ["shumbola", "Shum bola", "«Shum bola»", { fon: "#E0A040", teri: 1, bosh: "doppi", kiyim: "#3F6E99", chiziq: "#F8F1E1", sepkil: 1, kulgi: 1 }],
    ["sharlo", "Sharlo", "ovsiz kino", { fon: "#8A8F99", teri: 0, soch: "jingalak", sochRang: "#1A1410", bosh: "kotelok", yuz: "chaplinmoylov", kiyim: "#1F1F24", yoqa: "#EDE6D6", buyum: "tayoq" }],
    ["zorro", "Zorro", "sarguzasht kino", { fon: "#9E2B2B", teri: 1, bosh: "zorro", yuz: "moylov", sochRang: "#1A1410", niqob: 1, kiyim: "#1A1A1E", buyum: "qilich" }],
    ["robingud", "Robin Gud", "sarguzasht kino", { fon: "#3F7A3A", teri: 0, soch: "qisqa", sochRang: "#8C5A2B", bosh: "robin", yuz: "echki", sochRang2: "#8C5A2B", kiyim: "#2F5E2A", buyum: "kamon" }],
    ["drakula", "Drakula", "qo'rqinchli kino", { fon: "#3A1F2E", teri: 0, soch: "ortga", sochRang: "#141014", kiyim: "#141014", yoqa: "#9E1B2E", tishlar: 1, rangpar: 1 }],
    ["mumiyo", "Mumiyo", "qo'rqinchli kino", { fon: "#6B5A2E", teri: 0, mumiyo: 1, kiyim: "#E8DCC0" }],
    ["robot", "Robot", "fantastik kino", { fon: "#2A4357", robot: 1, kiyim: "#9AA4AE" }],
    ["kosmonavt", "Kosmonavt", "fantastik kino", { fon: "#141E3A", teri: 1, soch: "qisqa", sochRang: "#2A1D14", skafandr: 1, kiyim: "#E6E6E6" }],
  ],
};

function qahramonSVG(t) {
  const teri = t.rangpar ? "#E8E3EA" : TERI[t.teri || 0];
  const s = [];
  s.push(`<circle cx="50" cy="50" r="50" fill="${t.fon}"/>`);
  // Plash (orqada)
  if (t.plash) {
    s.push(`<path d="M8 100 L22 66 Q50 60 78 66 L92 100 Z" fill="${t.plash}"/>`);
    if (t.plashNaqsh) s.push(`<path d="M16 96 l4 -6 l4 6 z M32 98 l4 -6 l4 6 z M60 98 l4 -6 l4 6 z M76 96 l4 -6 l4 6 z" fill="#F2D06B"/>`);
  }
  // Kiyim (yelka)
  if (t.skafandr) s.push(`<path d="M14 100 Q16 72 50 70 Q84 72 86 100 Z" fill="${t.kiyim}"/><rect x="42" y="78" width="16" height="10" rx="2" fill="#3F6E99"/><circle cx="46" cy="83" r="2" fill="#E04040"/><circle cx="54" cy="83" r="2" fill="#F2D06B"/>`);
  else if (t.robot) s.push(`<path d="M18 100 L22 74 L78 74 L82 100 Z" fill="${t.kiyim}"/><rect x="40" y="80" width="20" height="10" rx="2" fill="#2A4357"/><circle cx="45" cy="85" r="2" fill="#6BE06B"/><circle cx="55" cy="85" r="2" fill="#E04040"/>`);
  else {
    s.push(`<path d="M${t.ozgin ? 20 : 14} 100 Q${t.ozgin ? 22 : 16} 70 50 68 Q${t.ozgin ? 78 : 84} 70 ${t.ozgin ? 80 : 86} 100 Z" fill="${t.kiyim}"/>`);
    if (t.futbolka) {
      const shakl = "M14 100 Q16 70 50 68 Q84 70 86 100 Z";
      const naqsh = [];
      if (t.yolli) for (let x = 22; x < 80; x += 12) naqsh.push(`<rect x="${x}" y="66" width="6" height="36" fill="${t.yolli}"/>`);
      if (t.shaxmat) for (let y = 66, r = 0; y < 100; y += 6, r++) for (let x = 14 + (r % 2) * 6; x < 86; x += 12) naqsh.push(`<rect x="${x}" y="${y}" width="6" height="6" fill="${t.shaxmat}"/>`);
      if (naqsh.length) s.push(`<clipPath id="futbolka-${t.raqam}-${(t.kiyim || "").slice(1)}"><path d="${shakl}"/></clipPath><g clip-path="url(#futbolka-${t.raqam}-${(t.kiyim || "").slice(1)})">${naqsh.join("")}</g>`);
      if (t.yoqa) s.push(`<path d="M39 69.5 L50 78 L61 69.5" stroke="${t.yoqa}" stroke-width="3" fill="none" stroke-linejoin="round"/>`);
      if (t.raqam) s.push(`<text x="50" y="96" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="800" font-size="14" fill="${t.raqamRang || "#FFF"}" stroke="${t.yolli || t.shaxmat ? "#FFFFFF" : "none"}" stroke-width="${t.yolli || t.shaxmat ? 2.5 : 0}" paint-order="stroke">${t.raqam}</text>`);
    }
    if (t.yoqa && !t.futbolka) s.push(`<path d="M38 70 L50 82 L62 70 Z" fill="${t.yoqa}"/>`);
    if (t.chiziq) for (let x = 24; x <= 76; x += 9) s.push(`<path d="M${x} 100 Q${x + 1} 84 ${x + (x < 50 ? 4 : -4)} 72" stroke="${t.chiziq}" stroke-width="2" fill="none" opacity=".75"/>`);
    if (t.mumiyo) s.push(`<path d="M18 86 L82 80 M16 94 L84 90" stroke="#C9BC9C" stroke-width="3"/>`);
    if (t.sovutKiyim) for (let yy = 76; yy < 100; yy += 6) s.push(`<path d="M${22 + (yy - 76) * 0.2} ${yy} Q50 ${yy + 4} ${78 - (yy - 76) * 0.2} ${yy}" stroke="#4A5A68" stroke-width="1.5" fill="none"/>`);
  }
  // Ko'krakdagi belgi
  if (t.emblem) {
    s.push(`<circle cx="50" cy="87" r="9" fill="#FBF5E6" stroke="${t.plash || "#F2D06B"}" stroke-width="2"/>`);
    const e = {
      kitob: `<path d="M43 83 Q47 81 50 84 Q53 81 57 83 L57 91 Q53 89 50 92 Q47 89 43 91 Z" fill="#1F6F78"/><path d="M50 84 L50 92" stroke="#FBF5E6" stroke-width="1"/>`,
      qalam: `<path d="M45 92 L47 86 L55 80 L57 82 L49 88 Z" fill="#6B3FA0"/><path d="M45 92 L47 86 L49 88 Z" fill="#F2C230"/>`,
      chaqmoq: `<path d="M52 80 L45 88 L50 88 L47 95 L55 86 L50 86 Z" fill="#E8742C"/>`,
      yulduz: `<path d="M50 80 L52 85 L57 85 L53 88.5 L54.5 93.5 L50 90.5 L45.5 93.5 L47 88.5 L43 85 L48 85 Z" fill="#C0392B"/>`,
      boyqush: `<path d="M44 84 Q50 80 56 84 Q57 92 50 94 Q43 92 44 84 Z" fill="#2C3E50"/><circle cx="47.5" cy="86" r="1.8" fill="#F2C230"/><circle cx="52.5" cy="86" r="1.8" fill="#F2C230"/>`,
      qor: `<path d="M50 80 L50 94 M44 83.5 L56 90.5 M44 90.5 L56 83.5" stroke="#2E86C1" stroke-width="2" stroke-linecap="round"/>`,
    }[t.emblem];
    if (e) s.push(e);
  }
  // Bo'yin
  if (!t.robot && !t.skafandr) s.push(`<rect x="43" y="58" width="14" height="13" rx="4" fill="${teri}"/>`);
  // Orqa soch (uzun)
  const sr = t.sochRang || "#2A1D14";
  if (t.soch === "ormaq") s.push(`<path d="M29 44 Q28 78 34 86 L39 86 Q36 70 37 48 Z M71 44 Q72 78 66 86 L61 86 Q64 70 63 48 Z" fill="${sr}"/>`);
  if (t.soch === "bogich") s.push(`<path d="M31 42 Q29 58 34 62 L37 56 Q35 50 35 44 Z M69 42 Q71 58 66 62 L63 56 Q65 50 65 44 Z" fill="${sr}" opacity=".9"/><circle cx="50" cy="15" r="6.5" fill="${sr}"/><path d="M46 19 Q50 21 54 19" stroke="#B8954F" stroke-width="1.4" fill="none"/>`);
  if (t.soch === "kokil") s.push(`<path d="M30.5 38 Q28 54 31 60 L36.5 57 Q35 50 35.5 44 Z M69.5 38 Q72 54 69 60 L63.5 57 Q65 50 64.5 44 Z" fill="${sr}"/>`);
  if (t.soch === "uzun") s.push(`<path d="M30 40 Q27 62 33 67 L38 62 Q36 52 37 44 Z M70 40 Q73 62 67 67 L62 62 Q64 52 63 44 Z" fill="${sr}"/>`);
  if (t.soch === "afro") s.push(`<path d="M27 46 Q20 32 28 22 Q32 10 45 12 Q54 6 63 12 Q76 12 76 25 Q82 34 73 46 Q70 30 50 29 Q32 30 27 46 Z" fill="${sr}"/>`);
  if (t.soch === "tartibsiz") s.push(`<path d="M24 50 Q18 30 34 22 Q42 12 54 18 Q70 12 76 28 Q86 40 76 58 Q74 46 70 40 L30 40 Q26 46 26 58 Z" fill="${sr}"/>`);
  // Bosh
  if (t.robot) {
    s.push(`<rect x="28" y="22" width="44" height="40" rx="8" fill="#B8C2CC" stroke="#6B7A88" stroke-width="2"/><line x1="50" y1="22" x2="50" y2="12" stroke="#6B7A88" stroke-width="2"/><circle cx="50" cy="10" r="3" fill="#E04040"/>`);
    s.push(`<circle cx="40" cy="40" r="6" fill="#2A4357"/><circle cx="60" cy="40" r="6" fill="#2A4357"/><circle cx="40" cy="40" r="2.5" fill="#8FD3FF"/><circle cx="60" cy="40" r="2.5" fill="#8FD3FF"/><rect x="40" y="51" width="20" height="4" rx="2" fill="#2A4357"/>`);
    return svgOrami(s);
  }
  if (t.skafandr) s.push(`<circle cx="50" cy="42" r="28" fill="#E6E6E6" stroke="#B8B8B8" stroke-width="2"/>`);
  s.push(`<ellipse cx="50" cy="42" rx="${t.ozgin ? 16 : t.keng ? 19.5 : 18}" ry="${t.ozgin ? 22 : 20}" fill="${teri}"/>`);
  if (t.keng) s.push(`<path d="M33 47 Q36 61 50 63.5 Q64 61 67 47 Z" fill="${teri}"/>`);
  s.push(`<ellipse cx="${t.ozgin ? 34 : 32}" cy="44" rx="3" ry="4.5" fill="${teri}"/><ellipse cx="${t.ozgin ? 66 : 68}" cy="44" rx="3" ry="4.5" fill="${teri}"/>`);
  // Old soch
  if (t.soch === "qisqa") s.push(`<path d="M32 40 Q31 22 50 21 Q69 22 68 40 Q64 30 50 29 Q36 30 32 40 Z" fill="${sr}"/>`);
  if (t.soch === "ortga") s.push(`<path d="M32 42 Q30 20 50 20 Q70 20 68 42 Q66 30 58 28 L50 36 L42 28 Q34 30 32 42 Z" fill="${sr}"/>`);
  if (t.soch === "jingalak") s.push(`<path d="M31 40 Q27 30 33 26 Q34 18 42 20 Q46 14 52 18 Q60 14 64 21 Q72 22 69 32 Q71 38 68 41 Q64 30 50 29 Q36 30 31 40 Z" fill="${sr}"/>`);
  if (t.soch === "tartibsiz") s.push(`<path d="M32 38 Q30 22 46 22 Q56 16 64 24 Q70 28 68 38 Q60 28 50 30 Q40 28 32 38 Z" fill="${sr}"/>`);
  if (t.soch === "tik") s.push(`<path d="M32 40 Q31 25 40 22 Q46 17 54 18 Q63 16.5 66.5 23 Q69 30 68 40 Q65 31 50 29.5 Q36 31 32 40 Z" fill="${sr}"/><path d="M45 20.5 Q52 15 60 18.5" stroke="${sr}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`);
  if (t.soch === "yon") s.push(`<path d="M32 41 Q30 21 50 20 Q70 21 68 41 Q66 31 60 28 Q48 30 38 34 Q34 36 32 41 Z" fill="${sr}"/><path d="M40 26 Q50 22 62 25" stroke="${t.sochRang2 || "#00000033"}" stroke-width="1" fill="none" opacity=".5"/>`);
  if (t.soch === "fade") s.push(`<path d="M32 42 Q31 30 34 27 L66 27 Q69 30 68 42 Q66 34 62 32 L38 32 Q34 34 32 42 Z" fill="${t.sochRang2 || sr}" opacity=".85"/><path d="M36 30 Q35 18 50 16 Q65 18 64 30 Q58 26 50 26 Q42 26 36 30 Z" fill="${sr}"/>`);
  if (t.soch === "bogich") s.push(`<path d="M32 40 Q30 20 50 19 Q70 20 68 40 Q66 28 56 25 Q50 24 44 25 Q34 28 32 40 Z" fill="${sr}"/><path d="M40 23 Q50 20 60 23 M38 27 Q50 23 62 27" stroke="#C9A45A" stroke-width="1" fill="none"/>`);
  if (t.soch === "kokil") s.push(`<path d="M31 46 Q29 20 50 19 Q71 20 69 46 Q67 34 63 31 L60 35 L56 30 L52 35 L48 30 L44 35 L40 31 Q34 34 31 46 Z" fill="${sr}"/>`);
  if (t.soch === "kal") s.push(`<path d="M33 37 Q33 23 50 22.5 Q67 23 67 37 Q62 28.5 50 28 Q38 28.5 33 37 Z" fill="${sr}" opacity=".55"/>`);
  if (t.soch === "afro") s.push(`<path d="M31 40 Q29 30 35 28 Q42 24 50 26 Q58 24 65 28 Q71 30 69 40 Q64 31 50 30 Q36 31 31 40 Z" fill="${sr}"/><g fill="${sr}"><circle cx="34" cy="20" r="5"/><circle cx="44" cy="14" r="5.5"/><circle cx="56" cy="14" r="5.5"/><circle cx="66" cy="20" r="5"/></g>`);
  if (t.soch === "uzun") s.push(`<path d="M31 44 Q29 21 50 20 Q71 21 69 44 Q64 30 56 28 Q50 34 44 28 Q36 30 31 44 Z" fill="${sr}"/>`);
  if (t.lenta) s.push(`<path d="M31.5 32 Q50 25 68.5 32" stroke="${t.lenta}" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  if (t.soch === "ormaq" || t.soch === "turmak") s.push(`<path d="M32 42 Q30 22 50 21 Q70 22 68 42 Q62 28 50 28 Q38 28 32 42 Z" fill="${sr}"/>`);
  if (t.soch === "turmak") s.push(`<circle cx="50" cy="18" r="9" fill="${sr}"/>`);
  if (t.mumiyo) s.push(`<path d="M32 30 L68 26 M31 38 L69 35 M32 50 L68 47 M34 58 L66 56" stroke="#C9BC9C" stroke-width="4"/>`);
  // Ko'zlar va qosh
  if (t.niqob) s.push(`<path d="M30 38 Q50 32 70 38 L70 46 Q50 42 30 46 Z" fill="#111"/>`);
  if (t.niqobRang) s.push(`<path d="M31 37 Q40 33 50 37 Q60 33 69 37 L68 46 Q60 43 50 45 Q40 43 32 46 Z" fill="${t.niqobRang}"/><ellipse cx="43" cy="41.5" rx="4" ry="3" fill="#FFF"/><ellipse cx="57" cy="41.5" rx="4" ry="3" fill="#FFF"/>`);
  if (t.kozoynak) s.push(`<rect x="34" y="36" width="32" height="11" rx="5" fill="#2C3E50"/><circle cx="43" cy="41.5" r="4" fill="${t.kozRang || "#85C1E9"}"/><circle cx="57" cy="41.5" r="4" fill="${t.kozRang || "#85C1E9"}"/>`);
  if (t.qulogchin) s.push(`<path d="M30 40 Q28 20 50 18 Q72 20 70 40 Q66 26 50 26 Q34 26 30 40 Z" fill="#FDFEFE"/><circle cx="31" cy="46" r="6" fill="#FDFEFE"/><circle cx="69" cy="46" r="6" fill="#FDFEFE"/><path d="M50 10 L50 22 M44 13 L56 19 M44 19 L56 13" stroke="#85C1E9" stroke-width="2" stroke-linecap="round"/>`);
  if (t.skafandr) {} // ko'zlar quyida
  const kz = t.mumiyo ? "#3A2A1C" : "#2A1D14";
  s.push(`<circle cx="43" cy="42" r="${t.niqob ? 1.8 : 2.4}" fill="${t.niqob ? "#F8F1E1" : kz}"/><circle cx="57" cy="42" r="${t.niqob ? 1.8 : 2.4}" fill="${t.niqob ? "#F8F1E1" : kz}"/>`);
  if (!t.niqob && !t.mumiyo) s.push(`<path d="M39 36 Q43 ${t.ingichkaQosh ? 33.5 : 34} 46 36 M54 36 Q57 ${t.ingichkaQosh ? 33.5 : 34} 61 36" stroke="${t.rangpar ? "#141014" : t.ochQosh ? "#C98A4A" : sr}" stroke-width="${t.ingichkaQosh ? 1.4 : 1.8}" fill="none" stroke-linecap="round"/>`);
  if (t.sepkil) s.push(`<g fill="#B5734A" opacity=".7"><circle cx="40" cy="48" r=".9"/><circle cx="43" cy="49.5" r=".9"/><circle cx="38" cy="50" r=".9"/><circle cx="60" cy="48" r=".9"/><circle cx="57" cy="49.5" r=".9"/><circle cx="62" cy="50" r=".9"/></g>`);
  if (t.ayol) s.push(`<circle cx="40" cy="49" r="2.6" fill="#E88A9A" opacity=".45"/><circle cx="60" cy="49" r="2.6" fill="#E88A9A" opacity=".45"/>`);
  // Og'iz
  if (t.tishlar) s.push(`<path d="M44 53 Q50 56 56 53" stroke="#5A1F1F" stroke-width="1.6" fill="none"/><path d="M46 53.6 L47 56.5 L48 54 M52 54 L53 56.5 L54 53.6" fill="#FFF"/>`);
  else if (t.kulgi) s.push(`<path d="M43 52 Q50 59 57 52 Z" fill="#7B2E2E"/>`);
  else if (t.tabassum) s.push(`<path d="M43.5 52 Q50 58.5 56.5 52 Z" fill="#FFFFFF" stroke="#7B3E2E" stroke-width="1.2" stroke-linejoin="round"/>`);
  else if (!t.mumiyo) s.push(`<path d="M45 53 Q50 56 55 53" stroke="#7B3E2E" stroke-width="1.6" fill="none" stroke-linecap="round"/>`);
  // Soqol / mo'ylov
  if (t.yuz === "moylov") s.push(`<path d="M42 51 Q46 47 50 49.5 Q54 47 58 51 Q54 50 50 51.5 Q46 50 42 51 Z" fill="${sr}"/>`);
  if (t.yuz === "chaplinmoylov") s.push(`<rect x="46.5" y="48" width="7" height="3" rx="1" fill="${sr}"/>`);
  if (t.yuz === "soqol" || t.yuz === "oqsoqol") {
    const r = t.yuz === "oqsoqol" ? "#F2EEE6" : sr;
    s.push(`<path d="M32 44 Q34 66 50 72 Q66 66 68 44 Q64 56 58 54 Q50 58 42 54 Q36 56 32 44 Z" fill="${r}"/><path d="M42 51 Q46 47 50 49.5 Q54 47 58 51 Q54 50 50 51.5 Q46 50 42 51 Z" fill="${r}"/>`);
    if (t.kulgi) s.push(`<path d="M44 54 Q50 59 56 54 Z" fill="#7B2E2E"/>`);
  }
  if (t.yuz === "qisqasoqol") {
    const r = t.sochRang2 || sr;
    s.push(`<path d="M33 45 Q35 62 50 66.5 Q65 62 67 45 Q63 54 57 53.5 Q50 57 43 53.5 Q37 54 33 45 Z" fill="${r}" opacity=".9"/><path d="M43 51 Q50 48.5 57 51" stroke="${r}" stroke-width="2" fill="none" stroke-linecap="round"/>`);
  }
  if (t.yuz === "tuk") s.push(`<path d="M33 46 Q35 62 50 66 Q65 62 67 46 Q63 55 57 54 Q50 57 43 54 Q37 55 33 46 Z" fill="${sr}" opacity=".28"/>`);
  if (t.yuz === "echki") s.push(`<path d="M47 56 Q50 66 53 56 Z" fill="${t.sochRang2 || sr}"/><path d="M43 51 Q50 48 57 51" stroke="${t.sochRang2 || sr}" stroke-width="1.8" fill="none"/>`);
  // Superqahramon dubulg'alari
  if (t.boyqush) s.push(`<path d="M31 40 Q30 22 50 20 Q70 22 69 40 Q60 32 50 33 Q40 32 31 40 Z" fill="#A0703C"/><path d="M34 27 Q30 18 36 14 Q38 22 42 23 Z M66 27 Q70 18 64 14 Q62 22 58 23 Z" fill="#7A5230"/><path d="M40 26 q2 2 4 0 M48 24 q2 2 4 0 M56 26 q2 2 4 0" stroke="#F2D9A8" stroke-width="1.2" fill="none"/>`);
  if (t.vizor) s.push(`<ellipse cx="50" cy="42" rx="21" ry="23" fill="${t.sovut}" stroke="#5D6D7E" stroke-width="2"/><path d="M34 38 Q50 32 66 38 L64 46 Q50 42 36 46 Z" fill="${t.vizor}"/><path d="M44 54 L56 54" stroke="#5D6D7E" stroke-width="2"/><path d="M50 19 L50 30" stroke="#5D6D7E" stroke-width="3"/>`);
  // Bosh kiyimlar
  const b = t.bosh;
  if (b === "doppi") s.push(`<path d="M32 32 L35 18 Q50 13 65 18 L68 32 Q50 27 32 32 Z" fill="#1F1F24"/><path d="M38 20 l3 4 l-3 4 l-3 -4 z M50 17 l3 4 l-3 4 l-3 -4 z M62 20 l3 4 l-3 4 l-3 -4 z" fill="#F8F1E1"/>`);
  if (b === "temur") s.push(`<path d="M28 32 Q28 16 50 14 Q72 16 72 32 Z" fill="#D9B26A" stroke="#8A6A1E" stroke-width="1.5"/><path d="M27 32 Q50 24 73 32 L72 36 Q50 29 28 36 Z" fill="#F4EFE4"/><path d="M50 14 L50 4" stroke="#8A6A1E" stroke-width="3"/><circle cx="50" cy="3" r="2.5" fill="#C62828"/><circle cx="50" cy="22" r="3" fill="#1F6F78"/>`);
  if (b === "manguberdi") s.push(`<path d="M30 46 L30 34 Q30 18 50 6 Q70 18 70 34 L70 46 L66 46 L66 36 Q50 30 34 36 L34 46 Z" fill="#9AA4AE" stroke="#5D6D7E" stroke-width="1.5"/><path d="M30 46 Q30 58 36 62 L36 48 Z M70 46 Q70 58 64 62 L64 48 Z" fill="#7F8C8D"/><path d="M33 50 h3 M33 54 h3 M64 50 h3 M64 54 h3" stroke="#5D6D7E"/><rect x="48.5" y="32" width="3" height="16" fill="#5D6D7E"/>`);
  if (b === "saka") s.push(`<path d="M30 36 Q30 20 50 2 Q70 20 70 36 Q50 30 30 36 Z" fill="#B03A2E"/><path d="M31 34 Q50 28 69 34 L69 38 Q50 32 31 38 Z" fill="#F2D06B"/><circle cx="40" cy="22" r="1.6" fill="#F2D06B"/><circle cx="50" cy="16" r="1.6" fill="#F2D06B"/><circle cx="60" cy="22" r="1.6" fill="#F2D06B"/>`);
  if (t.pat) s.push(`<path d="M50 4 Q60 -2 66 8 Q58 6 52 12 Z" fill="#C62828"/>`);
  if (t.parda) s.push(`<path d="M30 40 Q30 64 50 70 Q70 64 70 40 Q50 36 30 40 Z" fill="#2F8F5B"/><path d="M34 40 Q50 37 66 40 L66 45 Q50 42 34 45 Z" fill="#1E5E3C"/><ellipse cx="43" cy="42.5" rx="3" ry="2" fill="#F8F1E1"/><ellipse cx="57" cy="42.5" rx="3" ry="2" fill="#F8F1E1"/><circle cx="43" cy="42.5" r="1.2" fill="#111"/><circle cx="57" cy="42.5" r="1.2" fill="#111"/>`);
  if (b === "sehrgar") s.push(`<path d="M28 32 L50 0 L72 32 Q50 26 28 32 Z" fill="#5B2C6F"/><circle cx="46" cy="18" r="1.6" fill="#F2D06B"/><circle cx="55" cy="24" r="1.3" fill="#F2D06B"/><circle cx="51" cy="10" r="1.2" fill="#F2D06B"/>`);
  if (b === "salla") s.push(`<ellipse cx="50" cy="24" rx="26" ry="14" fill="#F4EFE4" stroke="#D8CFBD" stroke-width="1.5"/><path d="M28 26 Q50 16 72 24 M30 20 Q50 12 70 18" stroke="#D8CFBD" stroke-width="1.5" fill="none"/><circle cx="50" cy="12" r="4" fill="#2F6B4F"/>`);
  if (b === "dubulga") s.push(`<path d="M30 36 Q30 14 50 12 Q70 14 70 36 Z" fill="#9AA4AE" stroke="#6B7A88" stroke-width="1.5"/><path d="M50 12 L50 2" stroke="#6B7A88" stroke-width="3"/><rect x="48" y="30" width="4" height="14" fill="#6B7A88"/>`);
  if (b === "telpak") s.push(`<path d="M28 34 Q26 12 50 10 Q74 12 72 34 Q50 28 28 34 Z" fill="#3A2A1C"/><path d="M30 30 q3 -4 6 0 q3 -4 6 0 q3 -4 6 0 q3 -4 6 0 q3 -4 6 0 q3 -4 6 0 q3 -4 4 0" stroke="#5A4330" stroke-width="2" fill="none"/>`);
  if (b === "ritsar") s.push(`<path d="M30 30 Q30 14 50 14 Q70 14 70 30 L74 32 L26 32 Z" fill="#C9A44A" stroke="#8A6A1E" stroke-width="1.5"/>`);
  if (b === "sherlok") s.push(`<path d="M30 32 Q30 14 50 14 Q70 14 70 32 Z" fill="#9A7B4F"/><path d="M30 32 L26 36 L36 33 M70 32 L74 36 L64 33" fill="#7A6448" stroke="#7A6448" stroke-width="3"/><path d="M34 24 L66 24 M33 28 L67 28" stroke="#7A6448" stroke-width="1"/>`);
  if (b === "kotelok") s.push(`<ellipse cx="50" cy="30" rx="24" ry="4" fill="#141414"/><path d="M34 30 Q34 12 50 12 Q66 12 66 30 Z" fill="#1F1F24"/>`);
  if (b === "zorro") s.push(`<ellipse cx="50" cy="28" rx="34" ry="6" fill="#141414"/><path d="M36 28 L38 12 L62 12 L64 28 Z" fill="#1A1A1E"/>`);
  if (b === "robin") s.push(`<path d="M28 32 Q40 8 74 22 L66 32 Z" fill="#3F7A3A"/><path d="M60 22 Q74 6 82 10 Q72 14 64 24 Z" fill="#C62828"/>`);
  if (t.skafandr) s.push(`<circle cx="50" cy="42" r="28" fill="#8FD3FF" opacity=".18"/><path d="M30 28 Q38 18 50 16" stroke="#FFF" stroke-width="3" fill="none" opacity=".7"/>`);
  // Buyumlar
  const u = t.buyum;
  if (u === "kitob") s.push(`<rect x="62" y="74" width="20" height="16" rx="1" fill="#8C4A2F" transform="rotate(-12 72 82)"/><rect x="64" y="76" width="16" height="12" fill="#F8F1E1" transform="rotate(-12 72 82)"/>`);
  if (u === "qilich") s.push(`<path d="M80 96 L86 40" stroke="#D0D6DC" stroke-width="4" stroke-linecap="round"/><path d="M76 88 L88 90" stroke="#8A6A1E" stroke-width="4"/>`);
  if (u === "kamon") s.push(`<path d="M80 98 Q96 66 80 34" stroke="#8C5A2B" stroke-width="3.5" fill="none"/><path d="M80 98 L80 34" stroke="#E8DCC0" stroke-width="1"/>`);
  if (u === "tesha") s.push(`<path d="M78 98 L84 50" stroke="#8C5A2B" stroke-width="4"/><path d="M72 52 Q84 42 96 50 L84 54 Z" fill="#9AA4AE"/>`);
  if (u === "nayza") s.push(`<path d="M84 100 L88 18" stroke="#8C5A2B" stroke-width="3"/><path d="M85 22 L88 8 L91 22 Z" fill="#C0C6CC"/>`);
  if (u === "kalla") s.push(`<g transform="translate(70 78)"><ellipse cx="0" cy="0" rx="9" ry="10" fill="#EDE6D6"/><rect x="-5" y="6" width="10" height="7" rx="2" fill="#EDE6D6"/><circle cx="-3.5" cy="0" r="2.6" fill="#2A1D14"/><circle cx="3.5" cy="0" r="2.6" fill="#2A1D14"/></g>`);
  if (u === "trubka") s.push(`<path d="M55 55 Q62 60 66 58" stroke="#5A3A22" stroke-width="2.5" fill="none"/><rect x="64" y="52" width="6" height="8" rx="2" fill="#5A3A22"/>`);
  if (u === "toti") s.push(`<g transform="translate(76 66)"><ellipse cx="0" cy="0" rx="7" ry="10" fill="#3FA34D"/><circle cx="0" cy="-9" r="5.5" fill="#E04040"/><path d="M4 -9 L9 -7 L4 -5 Z" fill="#F2D06B"/><circle cx="1.5" cy="-10" r="1" fill="#111"/></g>`);
  if (u === "tayoqcha") s.push(`<path d="M80 98 L86 62" stroke="#3A2A1C" stroke-width="3" stroke-linecap="round"/><path d="M86 52 L88 58 L94 58 L89 62 L91 68 L86 64 L81 68 L83 62 L78 58 L84 58 Z" fill="#F2D06B"/>`);
  if (u === "tayoq") s.push(`<path d="M80 100 L84 66 Q86 58 92 60" stroke="#3A2A1C" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  return svgOrami(s);
}
const svgOrami = (s) => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${s.join("")}</svg>`;   // doira — CSS (border-radius)

// Jadidlar — haqiqiy suratlari va pochta markalaridagi portretlari (jamoat mulki, manbalar: rasmlar/manbalar.txt)
const JADIDLAR = [
  ["behbudiy", "Mahmudxo'ja Behbudiy", "1875–1919"], ["munavvarqori", "Munavvar qori", "1878–1931"],
  ["fitrat", "Abdurauf Fitrat", "1886–1938"], ["avloniy", "Abdulla Avloniy", "1878–1934"],
  ["qodiriy", "Abdulla Qodiriy", "1894–1938"], ["cholpon", "Cho'lpon", "1897–1938"],
  ["hamza", "Hamza Hakimzoda Niyoziy", "1889–1929"], ["ibrat", "Is'hoqxon Ibrat", "1862–1937"],
  ["fayzulla", "Fayzulla Xo'jayev", "1896–1938"], ["gaspirali", "Ismoil Gaspirali", "1851–1914"],
  ["ayniy", "Sadriddin Ayniy", "1878–1954"],
];
const jadidRasmi = (k) => `rasmlar/jadidlar/${k}.jpg`;
// Surati hali qo'shilmaganlar ro'yxatda ko'rinmaydi
const JADID_SURATLARI = new Set(["qodiriy", "gaspirali", "hamza"]);

// Muallif portretlari (rasmlar/ papkasidagi suratlar)
function muallifQahramonlari() {
  return Object.entries(MUALLIFLAR).filter(([, m]) => m.rasm).map(([ism, m]) => ["m-" + m.rasm.replace(/^.*\//, "").replace(/\.\w+$/, ""), ism, m.yillar || "", m.rasm]);
}

// Kalit bo'yicha rasm manbasi: { img } yoki { svg }
function profilRasmiManbasi(rasm) {
  if (!rasm) return null;
  if (rasm.startsWith("q:j-")) { const q = JADIDLAR.find((x) => x[0] === rasm.slice(4)); return q ? { img: jadidRasmi(q[0]), nom: q[1] } : null; }
  if (rasm.startsWith("q:m-")) { const q = muallifQahramonlari().find((x) => x[0] === rasm.slice(2)); return q ? { img: q[3], nom: q[1] } : null; }
  if (rasm.startsWith("q:")) {
    for (const guruh of Object.values(QAHRAMONLAR)) {
      const q = guruh.find((x) => x[0] === rasm.slice(2));
      if (q) return { svg: qahramonSVG(q[3]), nom: q[1] };
    }
    return null;
  }
  return { img: `${SUPABASE_URL}/storage/v1/object/public/avatarlar/${rasm}`, nom: "" };
}

// Profil rasmi elementi (rasm bo'lmasa — ism bosh harfi)
function avatarEl(p, olcham, sinf) {
  const q = yarat("span", "avatar" + (sinf ? " " + sinf : ""));
  q.style.width = q.style.height = olcham + "px";
  const m = p && profilRasmiManbasi(p.rasm);
  if (m && m.img) { const i = yarat("img"); i.src = m.img; i.alt = ""; i.loading = "lazy"; i.decoding = "async"; q.appendChild(i); }
  else {
    // Apple «Kontaktlar» uslubi: kulrang doira, ism va familiyaning bosh harflari.
    // Chizilgan multfilm qahramonlari endi ko'rsatilmaydi — ular ham bosh harflar bilan chiqadi.
    q.classList.add("harfli"); q.style.fontSize = Math.round(olcham * 0.4) + "px";
    const sozlar = ((p && (p.ism || p.taxallus)) || "?").trim().split(/\s+/).filter(Boolean);
    q.textContent = (sozlar[0].charAt(0) + (sozlar[1] ? sozlar[1].charAt(0) : "")).toUpperCase();
  }
  q.setAttribute("aria-hidden", "true");
  return q;
}

// O'z suratini kvadratga qirqish: surish va kattalashtirish → 320×320 JPEG
function avatarQirqish(fayl) {
  return new Promise(async (natija) => {
    let manba;
    try { manba = await rasmniOch(fayl); } catch (e) { alert("Bu rasmni ochib bo'lmadi — JPG yoki PNG tanlang."); natija(null); return; }
    const oyna = yarat("div", "tahrir"); oyna.setAttribute("role", "dialog"); oyna.setAttribute("aria-label", "Profil rasmini joylash");
    const bosh = yarat("div", "tahrir-bosh");
    const bekor = yarat("button", "matn-tugma", "Bekor"); bekor.type = "button";
    const tayyor = yarat("button", "kichik", "Tayyor ✓"); tayyor.type = "button";
    bosh.append(bekor, yarat("b", "", "Profil rasmi"), tayyor);
    const maydon = yarat("div", "tahrir-maydon");
    const D = Math.min(300, window.innerWidth - 48);
    const kanvas = yarat("canvas", "avatar-kanvas"); kanvas.width = kanvas.height = 600;
    kanvas.style.width = kanvas.style.height = D + "px";
    maydon.appendChild(kanvas);
    const asboblar = yarat("div", "tahrir-asboblar");
    const zum = yarat("input", "surgich"); zum.type = "range"; zum.min = 1; zum.max = 4; zum.step = 0.01; zum.value = 1; zum.setAttribute("aria-label", "Kattalashtirish");
    const q = yarat("div", "tahrir-qator"); q.append(yarat("small", "", "Kattalik:"), zum);
    asboblar.append(q, yarat("p", "tahrir-izoh", "Rasmni barmoq bilan surib, yuzingizni doira ichiga joylang."));
    oyna.append(bosh, maydon, asboblar);
    document.body.appendChild(oyna); document.body.classList.add("oquvchi-ochiq");

    const asos = Math.max(600 / manba.width, 600 / manba.height);
    let k = 1, x = 0, y = 0;     // x,y — markazdan siljish (kanvas piksellarida)
    const chegarala = () => {
      const w = manba.width * asos * k, h = manba.height * asos * k;
      x = Math.max(-(w - 600) / 2, Math.min((w - 600) / 2, x)); y = Math.max(-(h - 600) / 2, Math.min((h - 600) / 2, y));
    };
    const chiz = (doirasiz) => {
      const c = kanvas.getContext("2d"), w = manba.width * asos * k, h = manba.height * asos * k;
      c.fillStyle = "#FFF"; c.fillRect(0, 0, 600, 600);
      c.drawImage(manba, 300 - w / 2 + x, 300 - h / 2 + y, w, h);
      if (!doirasiz) {
        c.save(); c.fillStyle = "rgba(0,0,0,.5)"; c.beginPath(); c.rect(0, 0, 600, 600); c.arc(300, 300, 296, 0, Math.PI * 2, true); c.fill("evenodd");
        c.strokeStyle = "#F2D06B"; c.lineWidth = 4; c.beginPath(); c.arc(300, 300, 296, 0, Math.PI * 2); c.stroke(); c.restore();
      }
    };
    zum.addEventListener("input", () => { k = Number(zum.value); chegarala(); chiz(); });
    let sur = null;
    kanvas.addEventListener("pointerdown", (e) => { e.preventDefault(); kanvas.setPointerCapture(e.pointerId); sur = [e.clientX, e.clientY, x, y]; });
    kanvas.addEventListener("pointermove", (e) => {
      if (!sur) return;
      const m = 600 / kanvas.getBoundingClientRect().width;
      x = sur[2] + (e.clientX - sur[0]) * m; y = sur[3] + (e.clientY - sur[1]) * m; chegarala(); chiz();
    });
    const tugat = () => { sur = null; };
    kanvas.addEventListener("pointerup", tugat); kanvas.addEventListener("pointercancel", tugat);
    kanvas.addEventListener("wheel", (e) => { e.preventDefault(); k = Math.min(4, Math.max(1, k * (e.deltaY < 0 ? 1.08 : 0.93))); zum.value = k; chegarala(); chiz(); }, { passive: false });

    const yop = (b) => { oyna.remove(); document.body.classList.remove("oquvchi-ochiq"); natija(b); };
    bekor.addEventListener("click", () => yop(null));
    tayyor.addEventListener("click", () => {
      chiz(true);
      const c = document.createElement("canvas"); c.width = c.height = 320;
      c.getContext("2d").drawImage(kanvas, 0, 0, 320, 320);
      c.toBlob((b) => yop(b), "image/jpeg", 0.88);
    });
    chiz();
  });
}

// Profil rasmini tanlash oynasi: telefondan yoki tayyor qahramonlardan
function avatarTanlash(profil, saqlandi) {
  const oyna = yarat("div", "avatar-oyna"); oyna.setAttribute("role", "dialog"); oyna.setAttribute("aria-label", "Profil rasmini tanlash");
  const quti = yarat("div", "avatar-quti");
  const bosh = yarat("div", "avatar-bosh");
  const yop = yarat("button", "oquvchi-yop", "✕"); yop.type = "button"; yop.setAttribute("aria-label", "Yopish");
  bosh.append(yarat("b", "", "Profil rasmi"), yop);
  const tablar = yarat("div", "filtrlar");
  const tana = yarat("div", "avatar-tana");
  const xabar = yarat("p", "kichik-matn");
  quti.append(bosh, tablar, tana, xabar);
  oyna.appendChild(quti);
  document.body.appendChild(oyna);
  const ket = () => oyna.remove();
  yop.addEventListener("click", ket);
  oyna.addEventListener("click", (e) => { if (e.target === oyna) ket(); });

  const saqla = async (rasm, eski) => {
    xabar.textContent = "Saqlanmoqda…";
    const m = await mijozOl();
    const { error } = await m.from("profillar").update({ rasm }).eq("id", profil.id);
    if (error) { xabar.textContent = "Saqlanmadi — qayta urinib ko'ring."; return false; }
    if (eski && !eski.startsWith("q:") && eski !== rasm) m.storage.from("avatarlar").remove([eski]).then(() => {});
    profil.rasm = rasm;
    if (mening && mening.id === profil.id) profilniEsla({ ...mening, rasm });
    ket(); saqlandi(rasm);
    return true;
  };

  const TABLAR = [["telefon", "Telefondan"], ["mualliflar", "Mualliflar"], ["jadidlar", "Jadidlar"]];
  let joriy = "mualliflar";
  const katak = (kalit, nom, izoh, el) => {
    const b = yarat("button", "avatar-katak" + (profil.rasm === "q:" + kalit ? " tanlangan" : "")); b.type = "button";
    b.append(el, yarat("b", "", nom), yarat("small", "", izoh));
    b.addEventListener("click", () => saqla("q:" + kalit, profil.rasm));
    return b;
  };
  const chiz = () => {
    tablar.innerHTML = ""; tana.innerHTML = ""; xabar.textContent = "";
    TABLAR.forEach(([k, nom]) => {
      const b = yarat("button", "filtr" + (k === joriy ? " faol" : ""), nom); b.type = "button";
      b.addEventListener("click", () => { joriy = k; chiz(); }); tablar.appendChild(b);
    });
    if (joriy === "telefon") {
      const t = yarat("div", "avatar-telefon");
      const kamera = yarat("input"); kamera.type = "file"; kamera.accept = "image/*"; kamera.setAttribute("capture", "user"); kamera.className = "yashirin";
      const gal = yarat("input"); gal.type = "file"; gal.accept = "image/*"; gal.className = "yashirin";
      const b1 = yarat("button", "asosiy", "Galereyadan tanlash"); b1.type = "button"; b1.addEventListener("click", () => gal.click());
      const b2 = yarat("button", "ikkilamchi", "Suratga olish"); b2.type = "button"; b2.addEventListener("click", () => kamera.click());
      [kamera, gal].forEach((i) => i.addEventListener("change", async () => {
        const f = i.files[0]; i.value = ""; if (!f) return;
        oyna.classList.add("yashirin");
        const blob = await avatarQirqish(f);
        oyna.classList.remove("yashirin");
        if (!blob) return;
        xabar.textContent = "Yuklanmoqda…";
        const m = await mijozOl();
        const yol = `${profil.id}/${crypto.randomUUID()}.jpg`;
        const { error } = await m.storage.from("avatarlar").upload(yol, blob, { contentType: "image/jpeg", upsert: false, cacheControl: "31536000" });
        if (error) { xabar.textContent = "Rasm yuklanmadi — internetni tekshirib, qayta urinib ko'ring."; return; }
        if (!(await saqla(yol, profil.rasm))) m.storage.from("avatarlar").remove([yol]).then(() => {});
      }));
      t.append(avatarEl(profil, 96), b1, b2, kamera, gal, yarat("p", "kichik-matn", "Profil rasmingizni hamma ko'radi."));
      if (profil.rasm) {
        const ol = yarat("button", "matn-tugma", "rasmni olib tashlash"); ol.type = "button";
        ol.addEventListener("click", () => saqla(null, profil.rasm));
        t.appendChild(ol);
      }
      tana.appendChild(t);
      return;
    }
    const panjara = yarat("div", "avatar-panjara");
    if (joriy === "jadidlar") JADIDLAR.filter(([k]) => JADID_SURATLARI.has(k)).forEach(([k, nom, yillar]) => {
      const s = yarat("span", "avatar"); const i = yarat("img"); i.src = jadidRasmi(k); i.alt = ""; i.loading = "lazy"; s.appendChild(i);
      panjara.appendChild(katak("j-" + k, nom, yillar, s));
    });
    else if (joriy === "mualliflar") muallifQahramonlari().forEach(([k, nom, izoh, src]) => {
      const s = yarat("span", "avatar"); const i = yarat("img"); i.src = src; i.alt = ""; i.loading = "lazy"; s.appendChild(i);
      panjara.appendChild(katak(k, nom, izoh, s));
    });
    else QAHRAMONLAR[joriy].forEach(([k, nom, izoh, t]) => {
      const s = yarat("span", "avatar"); s.innerHTML = qahramonSVG(t);
      panjara.appendChild(katak(k, nom, izoh, s));
    });
    tana.appendChild(panjara);
  };
  chiz();
}

// Jadvallar (reyting, liga) uchun: kodlar bo'yicha profil rasmlari → { kod: rasm }
async function rasmlarniOl(m, kodlar) {
  const royxat = [...new Set(kodlar)].filter(Boolean);
  if (!royxat.length) return {};
  try {
    const { data } = await m.from("profillar").select("kod,rasm").in("kod", royxat);
    const natija = {};
    (data || []).forEach((p) => { natija[p.kod] = p.rasm; });
    return natija;
  } catch (e) { return {}; }
}
