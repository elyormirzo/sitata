// ===== BELGILAR: saytning yagona ikonka to'plami =====
// Hammasi 24×24, chiziqli (stroke 1.8, yumaloq uchlar) — rangi currentColor dan olinadi.
// ikonka(nom)           → <svg> matni
// plitka(nom, rang)     → rangli yumaloq kvadrat ichida oq belgi (bo'lim va viktorina kartalari uchun)
// medal(orin)           → 1-2-3 o'rin medali (oltin, kumush, bronza)
// nishonBelgisi(n, bor) → profil nishoni (medalyon)

const B = {
  // — Navigatsiya —
  uy: '<path d="M4 10.2 12 4l8 6.2V19a1.5 1.5 0 0 1-1.5 1.5H15v-5.5H9v5.5H5.5A1.5 1.5 0 0 1 4 19z"/>',
  pero: '<path d="M12 21v-6.5"/><circle cx="12" cy="12.8" r="1.7"/><path d="M12 3 6.5 10.5 9 18h6l2.5-7.5z"/>',
  tirnoq: '<path d="M12 4C7 4 3.5 7.1 3.5 11c0 2.1 1 4 2.7 5.3L5.5 20l4-1.9c.8.2 1.6.3 2.5.3 5 0 8.5-3.1 8.5-7S17 4 12 4z"/><path d="M9 12.5v-1.3c0-1 .5-1.7 1.4-2M13.2 12.5v-1.3c0-1 .5-1.7 1.4-2"/>',
  chiroq: '<path d="M9.5 17.5h5M10.3 20.5h3.4"/><path d="M12 3.5a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.1v.1h5v-.1c0-.8.4-1.5 1.1-2.1A6 6 0 0 0 12 3.5z"/>',
  qilich: '<path d="M14.5 14.5 4 4v3l8.5 8.5M9.5 14.5 20 4v3l-8.5 8.5"/><path d="M7 16l3 3M17 16l-3 3M5.5 20.5 7.5 18.5M18.5 20.5l-2-2"/>',
  kubok: '<path d="M8 20.5h8M12 16.5v4M7 3.5h10V9a5 5 0 0 1-10 0z"/><path d="M17 5h2.5v1.8A3.2 3.2 0 0 1 16.6 10M7 5H4.5v1.8A3.2 3.2 0 0 0 7.4 10"/>',
  kitob: '<path d="M5 18.5V5.5A2 2 0 0 1 7 3.5h12v14H7a2 2 0 0 0-2 2 2 2 0 0 0 2 2h12v-4"/><path d="M9 7.5h6"/>',
  odamlar: '<circle cx="9" cy="8.2" r="3.3"/><path d="M3 19.5c.7-3.3 3-5.2 6-5.2s5.3 1.9 6 5.2"/><path d="M15.5 5.1a3.2 3.2 0 0 1 0 6.2M17.6 14.6c1.7.7 2.8 2.3 3.3 4.9"/>',
  maktab: '<path d="M3.5 9 12 4l8.5 5z"/><path d="M5.5 9.5v8M9.8 9.5v8M14.2 9.5v8M18.5 9.5v8M3.5 20.5h17M4.5 17.5h15"/>',
  plyus: '<path d="M12 5v14M5 12h14"/>',
  kamera: '<path d="M3.5 8.5h3.5l1.6-2.5h6.8l1.6 2.5h3.5v11h-17z"/><circle cx="12" cy="13.5" r="3.4"/>',
  odam: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1-4.2 4-6.6 7.5-6.6s6.5 2.4 7.5 6.6"/>',
  nuqtalar: '<circle cx="5.5" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
  // — Panel —
  quloqchin: '<path d="M4 15.5V12a8 8 0 0 1 16 0v3.5"/><rect x="3.5" y="14" width="4" height="6.5" rx="1.6"/><rect x="16.5" y="14" width="4" height="6.5" rx="1.6"/>',
  pauza: '<rect x="7" y="5.5" width="3.2" height="13" rx="1" fill="currentColor" stroke="none"/><rect x="13.8" y="5.5" width="3.2" height="13" rx="1" fill="currentColor" stroke="none"/>',
  ijro: '<path d="M8 5.6v12.8a1 1 0 0 0 1.5.9l10-6.4a1 1 0 0 0 0-1.8l-10-6.4A1 1 0 0 0 8 5.6z" fill="currentColor" stroke="none"/>',
  toxtat: '<rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor" stroke="none"/>',
  oldinga: '<path d="m5.5 6.5 7 5.5-7 5.5zM12.5 6.5l7 5.5-7 5.5z" fill="currentColor" stroke="none"/>',
  orqaga: '<path d="m18.5 6.5-7 5.5 7 5.5zM11.5 6.5l-7 5.5 7 5.5z" fill="currentColor" stroke="none"/>',
  uchqun: '<path d="M10 3.5l1.6 4.6 4.6 1.6-4.6 1.6L10 15.9l-1.6-4.6-4.6-1.6 4.6-1.6z" fill="currentColor" stroke="none"/><path d="M17.5 13l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9z" fill="currentColor" stroke="none"/>',
  yoqdi: '<path d="M7.5 10.5v9.5h-3v-9.5zM7.5 10.5l3.8-6.6c1.4 0 2.3 1.2 2 2.6l-.6 3.4h5.9a2 2 0 0 1 2 2.3l-1.1 6.1a2 2 0 0 1-2 1.7H7.5"/>',
  yoqmadi: '<path d="M16.5 13.5V4h3v9.5zM16.5 13.5l-3.8 6.6c-1.4 0-2.3-1.2-2-2.6l.6-3.4H5.4a2 2 0 0 1-2-2.3l1.1-6.1a2 2 0 0 1 2-1.7h10"/>',
  ulash: '<path d="M12 15V3.5M7.5 8 12 3.5 16.5 8"/><path d="M8 11H6.5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H16"/>',
  xatcho: '<path d="M6.5 3.5h11v17l-5.5-4-5.5 4z"/>',
  xatchoT: '<path d="M6.5 3.5h11v17l-5.5-4-5.5 4z" fill="currentColor"/>',
  matnOlcham: '<path d="M3.5 19 8 6.5 12.5 19M5.1 14.8h5.8"/><path d="M14 19l3.2-8.5 3.3 8.5M15.1 16.2h4.2"/>',
  yuqoriga: '<path d="M12 19.5v-15M6 10.5l6-6 6 6"/>',
  havola: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
  chop: '<path d="M7 8.5V3.5h10v5"/><rect x="3.5" y="8.5" width="17" height="8" rx="2"/><path d="M7 14h10v6.5H7z"/>',
  tgSamolyot: '<path d="M21.4 3.6 2.9 10.8c-1.2.5-1.2 1.2 0 1.6l4.7 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.5l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.7c.3-1.3-.5-1.9-1.6-1.5z" fill="currentColor" stroke="none"/>',
  yopish: '<path d="M6 6l12 12M18 6 6 18"/>',
  karta: '<rect x="4" y="3.5" width="16" height="17" rx="2.5"/><path d="M8 9.5h8M8 13h8M8 16.5h5"/>',
  // — Ob-havo —
  quyosh: '<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M5.5 18.5l1.4-1.4M17.1 6.9l1.4-1.4"/>',
  oy: '<path d="M19.5 14.6A7.8 7.8 0 0 1 9.4 4.5a7.8 7.8 0 1 0 10.1 10.1z"/>',
  bulut: '<path d="M7 18.5h10.2a4 4 0 0 0 .4-8 5.6 5.6 0 0 0-10.8 1.3A3.4 3.4 0 0 0 7 18.5z"/>',
  "quyosh-bulut": '<path d="M8.5 4.2v1.3M3.6 9.1h1.3M5 5.6l.9.9M12 5.6l-.9.9"/><path d="M5.6 11.3a3.3 3.3 0 0 1 5.8-3.1"/><path d="M8.5 19.5h9a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.6 1.2 2.9 2.9 0 0 0 .3 5.8z"/>',
  "oy-bulut": '<path d="M11.6 7.6A4.6 4.6 0 0 1 6.2 3.8a4.6 4.6 0 0 0-1.9 7.6"/><path d="M8.5 19.5h9a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.6 1.2 2.9 2.9 0 0 0 .3 5.8z"/>',
  tuman: '<path d="M4 9h16M3 13h13M6 17h14M8 21h8"/><path d="M7 5.5h9"/>',
  yomgir: '<path d="M7 14.5h10.2a3.8 3.8 0 0 0 .4-7.6 5.4 5.4 0 0 0-10.4 1.3A3.2 3.2 0 0 0 7 14.5z"/><path d="m8.5 17.5-1 2.5M12.5 17.5l-1 2.5M16.5 17.5l-1 2.5"/>',
  qor: '<path d="M7 14.5h10.2a3.8 3.8 0 0 0 .4-7.6 5.4 5.4 0 0 0-10.4 1.3A3.2 3.2 0 0 0 7 14.5z"/><path d="M8 18.5h.01M12 20h.01M16 18.5h.01M10 21.5h.01M14 21.5h.01" stroke-width="2.4"/>',
  chaqmoq: '<path d="M7 14.5h10.2a3.8 3.8 0 0 0 .4-7.6 5.4 5.4 0 0 0-10.4 1.3A3.2 3.2 0 0 0 7 14.5z"/><path d="m12.8 15-2.3 3.5h3l-2.3 3.5"/>',
  termometr: '<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a3.8 3.8 0 1 0 4 0z"/><path d="M12 9v7.5"/>',
  // — Mavzular, plitkalar —
  oyyarim: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>',
  kamon: '<path d="M4.5 17.5C4.5 10 10 4.5 17.5 4.5"/><path d="M4.5 17.5 17.5 4.5"/><path d="m7.5 7.5 12.5 12.5M20 20h-4M20 20v-4"/>',
  gumbaz: '<path d="M4 20.5h16M6 20.5v-6M18 20.5v-6M5 14.5h14"/><path d="M6.2 14.5C6.5 10.6 9 8.2 12 7.4c3 .8 5.5 3.2 5.8 7.1"/><path d="M12 7.4V4M10.6 4.8h2.8M10 20.5v-3a2 2 0 0 1 4 0v3"/>',
  qalam: '<path d="M15.5 4.5 19.5 8.5 8.5 19.5h-4v-4z"/><path d="m13 7 4 4"/>',
  peroUch: '<path d="M12 21.5v-6.5"/><path d="M12 15a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/><path d="M12 3 6.5 9.5 9 18h6l2.5-8.5z"/>',
  mehrob: '<path d="M5 20.5V11a7 7 0 0 1 14 0v9.5z"/><path d="M9 20.5v-7.3a3 3 0 0 1 6 0v7.3"/><path d="M3.5 20.5h17"/>',
  tomchi: '<path d="M12 3.5c3.5 4.4 6 7.8 6 11a6 6 0 0 1-12 0c0-3.2 2.5-6.6 6-11z"/><path d="M9.3 15a2.8 2.8 0 0 0 2.4 2.6"/>',
  sehr: '<path d="m4 20 10.5-10.5M12.7 8.3l3 3"/><path d="M17.5 3.5v3M16 5h3M19.5 10v2M18.5 11h2M9.5 3.5v2M8.5 4.5h2"/>',
  kulgu: '<circle cx="12" cy="12" r="8.5"/><path d="M8.2 14.2a4.4 4.4 0 0 0 7.6 0"/><path d="M8.8 9.6h.01M15.2 9.6h.01" stroke-width="2.6"/>',
  xarita: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
  niqob: '<path d="M4 5.5c5.5 1.8 10.5 1.8 16 0v6c0 5-3.6 8.5-8 8.5s-8-3.5-8-8.5z"/><path d="M8 10.5c.8-.6 2-.6 2.8 0M13.2 10.5c.8-.6 2-.6 2.8 0M9.2 15a4 4 0 0 0 5.6 0"/>',
  globus: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.3 3.5 8.5s-1.1 6.1-3.5 8.5c-2.4-2.4-3.5-5.3-3.5-8.5s1.1-6.1 3.5-8.5z"/>',
  diplom: '<path d="m2.5 9 9.5-4.5L21.5 9 12 13.5z"/><path d="M6.5 11v4.5c1.4 1.4 3.4 2 5.5 2s4.1-.6 5.5-2V11M21.5 9v5"/>',
  kalendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" stroke-width="2.4"/>',
  soat: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  shakllar: '<circle cx="7.5" cy="7.5" r="3.5"/><circle cx="16.5" cy="7.5" r="3.5"/><circle cx="7.5" cy="16.5" r="3.5"/><rect x="13" y="13" width="7" height="7" rx="1.2"/>',
  ochiqKitob: '<path d="M12 7c-1.8-1.6-4.6-2.4-8.5-2.4v13.5c3.9 0 6.7.8 8.5 2.4 1.8-1.6 4.6-2.4 8.5-2.4V4.6c-3.9 0-6.7.8-8.5 2.4z"/><path d="M12 7v13.5"/>',
  gap: '<path d="M20.5 11.5a7.8 7.8 0 0 1-11.4 6.9L4 19.8l1.4-4.6A7.8 7.8 0 1 1 20.5 11.5z"/>',
  olov: '<path d="M12 21.5c3.9 0 6.5-2.6 6.5-6.3 0-3.6-2.3-5.6-3.6-8.6-.4 2.1-1.3 3.4-2.6 4-.1-3.3-1.8-6.2-4.6-8.1.3 3.6-1.3 5.7-2.6 7.6-.9 1.3-1.6 2.9-1.6 5.1 0 3.7 2.6 6.3 6.5 6.3z"/><path d="M12 21.5c-1.6 0-2.8-1.1-2.8-2.8 0-1.8 1.4-2.7 2-4.4.9.9 1.5 1.8 1.6 2.9.5-.3.9-.8 1.1-1.5.6.9.9 1.9.9 3 0 1.7-1.2 2.8-2.8 2.8z"/>',
  toj: '<path d="M4 17.5 3 7.5l5 4 4-6.5 4 6.5 5-4-1 10z"/><path d="M4.5 20.5h15"/>',
  muz: '<path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6"/><path d="m9.5 4 2.5 2.5L14.5 4M9.5 20l2.5-2.5 2.5 2.5"/>',
  qongiroq: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2H4.5z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>',
  signal: '<circle cx="12" cy="12" r="2"/><path d="M8.2 8.2a5.4 5.4 0 0 0 0 7.6M15.8 8.2a5.4 5.4 0 0 1 0 7.6M5.4 5.4a9.3 9.3 0 0 0 0 13.2M18.6 5.4a9.3 9.3 0 0 1 0 13.2"/>',
  royxat: '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><path d="M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01" stroke-width="2.6"/>',
  zar: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01" stroke-width="2.6"/>',
  yulduz: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
  medal: '<circle cx="12" cy="14.5" r="5.5"/><path d="M8.5 10.3 5.5 3.5h4l2.5 5M15.5 10.3l3-6.8h-4L12 8.5"/><path d="m12 12.2.8 1.6 1.7.2-1.2 1.2.3 1.7-1.6-.8-1.6.8.3-1.7-1.2-1.2 1.7-.2z"/>',
  qulf: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  samolyot: '<path d="M21 3.5 3.5 10.6l6.7 2.7 2.7 6.7z"/><path d="m21 3.5-10.8 9.8"/>',
  belgi: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  rasm: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m20.5 15.5-4.5-4.5-9 8.5"/>',
  sahifa: '<path d="M14 3.5H7A2 2 0 0 0 5 5.5v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5z"/><path d="M14 3.5v5h5M9 13h6M9 16.5h6"/>',
  kitoblar: '<path d="M4.5 4h3.5v16.5H4.5zM8 6h3.5v14.5H8z"/><path d="m13 6.3 3.4-.9 3.8 14.2-3.4.9z"/>',
  tarozi: '<path d="M12 4v16.5M8 20.5h8M5 7h14M12 4l-7 3M12 4l7 3"/><path d="M2.5 14 5 7l2.5 7a2.5 2.5 0 0 1-5 0zM16.5 14 19 7l2.5 7a2.5 2.5 0 0 1-5 0z"/>',
  vulqon: '<path d="M2.5 20.5 8.5 11h7l6 9.5z"/><path d="M10 11c-.2-2.4.8-3.8 2-4.5M14 11c.4-1.8 1.5-2.8 3-3M12 6.5V3"/>',
  chaqmoqBelgi: '<path d="M13 2.5 5 13.5h6.5L10.5 21.5 19 10.5h-6.5z"/>',
  yurak: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
  miya: '<path d="M12 5.5a3 3 0 0 0-5.6-1.2 3 3 0 0 0-2.4 4.3 3.4 3.4 0 0 0 .6 5.6 3.2 3.2 0 0 0 3.4 4.3A3 3 0 0 0 12 19.5z"/><path d="M12 5.5a3 3 0 0 1 5.6-1.2 3 3 0 0 1 2.4 4.3 3.4 3.4 0 0 1-.6 5.6 3.2 3.2 0 0 1-3.4 4.3A3 3 0 0 1 12 19.5z"/><path d="M12 5.5v14"/>',
  nishon: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.8"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
  karnay: '<path d="M4 9.5v5h3l8 4.5v-14L7 9.5z"/><path d="M18 9a4 4 0 0 1 0 6"/>',
  qidiruv: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  robot: '<rect x="4.5" y="8" width="15" height="11.5" rx="3"/><path d="M12 8V4.5M12 4.5h.01M9 13h.01M15 13h.01M9.5 16.5h5M2.5 12.5v3M21.5 12.5v3" stroke-width="1.8"/>',
  kaptar: '<path d="M21 6.5c-2 0-3.3.9-4 2.2L14 14.5c-1.7 3-4.3 4.5-8 4.5 1.4-1.1 2.3-2.6 2.5-4.4L3 9.5c3.4 0 6.2.9 8.3 2.8L13 8.4a4.4 4.4 0 0 1 8-1.9z"/>',
};

const BELGI_SVG = (ichi, o = 24, qalin = 1.65) =>
  `<svg viewBox="0 0 24 24" width="${o}" height="${o}" fill="none" stroke="currentColor" stroke-width="${qalin}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ichi}</svg>`;
function ikonka(nom, o, qalin) { return BELGI_SVG(B[nom] || B.yulduz, o, qalin); }
function belgiEl(nom, sinf, o, qalin) {
  const s = document.createElement("span"); s.className = "belgi" + (sinf ? " " + sinf : "");
  s.innerHTML = ikonka(nom, o, qalin); return s;
}

// Rangli plitka (iOS sozlamalaridagi kabi): yumshoq gradient + oq belgi
const PLITKA_RANGLAR = {
  qizil: ["#FF6B5E", "#E5392D"], olovrang: ["#FFAE45", "#F08316"], sariq: ["#FFD24D", "#F2AE0B"], yashil: ["#4CD67A", "#24A852"],
  zumrad: ["#3CC8B4", "#1A9C8C"], kok: ["#4BA3FF", "#1A73E8"], indigo: ["#7A78F0", "#4F4AD6"], binafsha: ["#C77DEB", "#9B45D1"],
  pushti: ["#FF6F91", "#E53866"], terrakota: ["#D9774A", "#A9512C"], jigar: ["#BE9A72", "#8F6B45"], kulrang: ["#A3A3AB", "#7C7C85"],
};
function plitka(nom, rang, sinf) {
  const [a, b] = PLITKA_RANGLAR[rang] || PLITKA_RANGLAR.terrakota;
  const s = document.createElement("span"); s.className = "plitka" + (sinf ? " " + sinf : "");
  s.style.setProperty("--p1", a); s.style.setProperty("--p2", b);
  s.innerHTML = ikonka(nom, 22, 2); return s;
}

// 1-2-3 o'rin: tekis doira, oltin/kumush/bronza tusida, ichida raqam (lentasiz, emojisiz)
function medal(orin) {
  const s = document.createElement("span"); s.className = "medal medal-" + orin; s.setAttribute("aria-label", orin + "-o'rin");
  s.textContent = String(orin); return s;
}
const orinBelgisi = (i, bor = true) => (bor && i < 3 ? medal(i + 1) : (() => { const s = document.createElement("span"); s.textContent = String(i + 1); return s; })());

// Profil nishoni — medalyon: tashqi halqa, gradient, oq belgi
function nishonBelgisi(nom, rang, bor) {
  const [a, b] = PLITKA_RANGLAR[rang] || PLITKA_RANGLAR.terrakota;
  const s = document.createElement("span"); s.className = "medalyon" + (bor ? " bor" : "");
  s.style.setProperty("--p1", a); s.style.setProperty("--p2", b);
  s.innerHTML = ikonka(nom, 26, 1.9) + (bor ? "" : `<i class="medalyon-qulf">${ikonka("qulf", 12, 2.2)}</i>`);
  return s;
}

// Til bayroqlari (24×16, soddalashtirilgan; emoji bayroqlar Windows'da harf bo'lib chiqadi)
const BAYROQLAR = {
  uz: '<rect width="24" height="5.2" fill="#1EB4E0"/><rect y="5.2" width="24" height=".6" fill="#CE1126"/><rect y="5.8" width="24" height="4.4" fill="#fff"/><rect y="10.2" width="24" height=".6" fill="#CE1126"/><rect y="10.8" width="24" height="5.2" fill="#1EB53A"/>'
    + '<circle cx="4.3" cy="2.6" r="1.75" fill="#fff"/><circle cx="4.95" cy="2.6" r="1.5" fill="#1EB4E0"/><g fill="#fff"><circle cx="7.6" cy="1.6" r=".38"/><circle cx="9" cy="1.6" r=".38"/><circle cx="10.4" cy="1.6" r=".38"/><circle cx="7.6" cy="3" r=".38"/><circle cx="9" cy="3" r=".38"/><circle cx="10.4" cy="3" r=".38"/></g>',
  ru: '<rect width="24" height="5.34" fill="#fff"/><rect y="5.33" width="24" height="5.34" fill="#1C57A7"/><rect y="10.66" width="24" height="5.34" fill="#D52B1E"/>',
  en: '<rect width="24" height="16" fill="#1F3D8C"/><path d="M0 0 24 16M24 0 0 16" stroke="#fff" stroke-width="3.2"/><path d="M0 0 24 16M24 0 0 16" stroke="#C8102E" stroke-width="1.1"/><path d="M12 0v16M0 8h24" stroke="#fff" stroke-width="4.6"/><path d="M12 0v16M0 8h24" stroke="#C8102E" stroke-width="2.6"/>',
};
function bayroq(til, o = 22) {
  const id = "bq" + til + Math.random().toString(36).slice(2, 7);
  return `<svg class="bayroq" viewBox="0 0 24 16" width="${o}" height="${Math.round(o * 2 / 3)}" aria-hidden="true"><defs><clipPath id="${id}"><rect width="24" height="16" rx="3"/></clipPath></defs><g clip-path="url(#${id})">${BAYROQLAR[til] || ""}</g><rect x=".3" y=".3" width="23.4" height="15.4" rx="2.8" fill="none" stroke="rgba(0,0,0,.14)" stroke-width=".6"/></svg>`;
}

// Reyting qatoridagi o'rin: 1-3 — medal, qolgani — raqam
function orinEl(i, bor = true, sinf = "orin", raqam = i + 1) {
  const s = document.createElement("span"); s.className = sinf;
  if (bor && i < 3) { s.classList.add("orin-medal"); s.appendChild(medal(i + 1)); } else s.textContent = String(raqam);
  return s;
}

// Mavzu belgilari (emoji) → rangli plitka [ikonka, rang]. Emoji ma'lumotlarda qoladi (matnli joylar uchun).
const EMOJI_PLITKA = {
  "📕": ["kitob", "qizil"], "🌗": ["oyyarim", "indigo"], "🐎": ["qilich", "jigar"], "🕌": ["gumbaz", "zumrad"], "🖋": ["peroUch", "binafsha"],
  "🦂": ["mehrob", "terrakota"], "🩸": ["tomchi", "qizil"], "🧢": ["sehr", "sariq"], "😜": ["kulgu", "olovrang"], "🏹": ["kamon", "kok"],
  "✍️": ["qalam", "indigo"], "📍": ["xarita", "pushti"], "🎭": ["niqob", "binafsha"], "🌍": ["globus", "kok"], "📜": ["tirnoq", "terrakota"],
  "🧑‍🎓": ["diplom", "indigo"], "🎂": ["kalendar", "pushti"], "🕰": ["soat", "olovrang"], "🧩": ["shakllar", "yashil"], "📖": ["ochiqKitob", "zumrad"],
  "🗣": ["gap", "kok"], "❝": ["tirnoq", "terrakota"], "📡": ["signal", "yashil"], "🏆": ["kubok", "olovrang"], "👥": ["odamlar", "kok"], "📋": ["royxat", "indigo"],
  "🎉": ["yulduz", "sariq"], "👍": ["yoqdi", "yashil"], "⏳": ["soat", "olovrang"], "⚔️": ["qilich", "qizil"], "📄": ["sahifa", "kok"],
  "🏫": ["maktab", "indigo"], "🕊": ["kaptar", "kulrang"], "📣": ["karnay", "kok"], "😞": ["yoqmadi", "kulrang"], "🤝": ["odamlar", "zumrad"],
};
const emojiPlitka = (e, sinf) => { const [ik, rang] = EMOJI_PLITKA[e] || (B[e] ? [e, "terrakota"] : ["yulduz", "kulrang"]); return plitka(ik, rang, sinf); };

// Natija va holat ekranlari uchun katta belgi (emoji o'rniga): <div class="katta-belgi"><span class="plitka katta-xl">…</span></div>
// Apple uslubi: natija ekranlarida bezak belgi yo'q — sarlavha va raqamning o'zi gapiradi.
function kattaBelgi() { return document.createDocumentFragment(); }
