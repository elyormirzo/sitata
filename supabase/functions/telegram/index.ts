// telegram — sitata.uz Telegram boti.
//  GET                                   → { bot } (botning username'i; saytdagi «Telegram'ni ulash» havolasi uchun)
//  POST + X-Telegram-Bot-Api-Secret-Token → Telegram'dan kelgan xabarlar (/start <kod>, /stop, /davom, /bugun, /yordam)
//  POST {turi:"sozla"|"bildirishnoma"|"kechki"|"guruh_kunlik"} + x-sitata-kalit → faqat ichki chaqiruvlar (SQL, trigger, cron)
//  Guruhlarda: «Kunning savoli» — har kuni 10:00 (pastdagi «TELEGRAM GURUHLARI» bo'limi)
// Bot tokeni: Edge Function secret TELEGRAM_BOT_TOKEN (sayt egasi o'zi qo'yadi).
// Til: ulangan foydalanuvchiga — profillar.til; ulanmaganga — Telegram ilovasining tili.
import { createClient } from "npm:@supabase/supabase-js@2.118.0";
import { bildirishnomaMatni, m, type Til, tilmi } from "./til.ts";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const TOKEN = Deno.env.get("TELEGRAM_BOT_TOKEN") || "";
const SAYT = "https://sitata.uz/";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const javob = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...CORS, "Content-Type": "application/json" } });

async function tg(metod: string, tana: Record<string, unknown>) {
  const r = await fetch(`https://api.telegram.org/bot${TOKEN}/${metod}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(tana),
  });
  return await r.json().catch(() => ({ ok: false }));
}

// Webhook maxfiy kaliti tokendan hosil qilinadi (alohida sozlash shart emas)
async function webhookKaliti() {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("sitata-tg:" + TOKEN));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 48);
}

let botNomi: string | null = null;
async function botUsername() {
  if (botNomi || !TOKEN) return botNomi;
  const r = await tg("getMe", {});
  botNomi = r?.result?.username || null;
  return botNomi;
}

// Saytga havola — foydalanuvchi tilida ochilsin
const sayt = (til: Til, yol = "") =>
  til === "uz" ? SAYT + yol : yol.startsWith("?") ? SAYT + yol + "&til=" + til : SAYT + "?til=" + til + yol;
const tugma = (matn: string, havola: string) => ({ inline_keyboard: [[{ text: matn, url: havola }]] });
const bugunSana = () => new Date(Date.now() + 5 * 3600 * 1000).toISOString().slice(0, 10);
const bugunKun = () => Math.floor((Date.now() + 5 * 3600 * 1000) / 86400000);

async function yubor(chatId: number, matn: string, klaviatura?: unknown) {
  const r = await tg("sendMessage", { chat_id: chatId, text: matn, disable_web_page_preview: true, ...(klaviatura ? { reply_markup: klaviatura } : {}) });
  // Foydalanuvchi botni bloklagan bo'lsa — xabarlarni o'chirib qo'yamiz
  if (!r.ok && r.error_code === 403) await db.from("telegram_ulanishlar").update({ xabarlar: false }).eq("chat_id", chatId);
  return r.ok === true;
}

const yordam = (til: Til) => m(til, "📚 sitata.uz boti") + "\n\n" +
  m(til, "Men sizga saytdagi yangiliklarni yuboraman: kitobdoshlar, iqtibos yoqtirishlari, duel chaqiruvlari, guruh topshiriqlari va kechqurun — o'qish seriyangiz haqida eslatma.") + "\n\n" +
  m(til, "/bugun — bugungi «Kim aytgan?» o'yini\n/stop — xabarlarni to'xtatish\n/davom — xabarlarni qayta yoqish");

async function profilTili(profilId: string): Promise<Til> {
  const { data } = await db.from("profillar").select("til").eq("id", profilId).maybeSingle();
  return tilmi(data?.til);
}

// Chat tili: ulangan bo'lsa — profil tili, aks holda Telegram ilovasi tili
async function chatTili(chatId: number, tgTil?: string): Promise<Til> {
  const { data } = await db.from("telegram_ulanishlar").select("profil_id").eq("chat_id", chatId).maybeSingle();
  if (data) return await profilTili(data.profil_id);
  const t = (tgTil || "").slice(0, 2);
  return t === "ru" || t === "uk" || t === "be" || t === "kk" ? "ru" : t === "uz" || !t ? "uz" : "en";
}

async function telegramXabari(u: any) {
  if (await guruhYangilanishi(u)) return;   // guruhlar: «Kunning savoli»
  const msg = u.message;
  if (u.my_chat_member && u.my_chat_member.new_chat_member?.status === "kicked") {
    await db.from("telegram_ulanishlar").update({ xabarlar: false }).eq("chat_id", u.my_chat_member.chat.id);
    return;
  }
  if (!msg || !msg.text || msg.chat?.type !== "private") return;
  const chatId = msg.chat.id as number;
  const [buyruq, ...qolgan] = msg.text.trim().split(/\s+/);
  const arg = qolgan.join(" ");

  // Saytga Telegram orqali kirish: /start k_<kod>
  if (buyruq === "/start" && /^k_[0-9a-f]{32}$/.test(arg)) {
    const kod = arg.slice(2);
    const til = await chatTili(chatId, msg.from?.language_code);
    const { data: k } = await db.from("tg_kirish").select("holat,muddat").eq("kod", kod).maybeSingle();
    if (!k || k.holat !== "kutish" || new Date(k.muddat) < new Date()) {
      await yubor(chatId, m(til, "⏳ Bu kirish havolasi eskirgan. Saytda «Telegram orqali kirish» tugmasini qayta bosing."), tugma("sitata.uz", sayt(til, "#kirish")));
      return;
    }
    const f = msg.from || {};
    await db.from("tg_kirish").update({
      holat: "tasdiq", tg_id: f.id, tg_username: f.username || null,
      tg_ism: [f.first_name, f.last_name].filter(Boolean).join(" ").slice(0, 60) || null, tg_til: (f.language_code || "").slice(0, 5) || null,
    }).eq("kod", kod).eq("holat", "kutish");
    await yubor(chatId, m(til, "✅ Tasdiqlandi! Endi saytga qayting — kirish o'zi davom etadi."), tugma(m(til, "Saytga qaytish"), sayt(til, "#kirish")));
    return;
  }
  if (buyruq === "/start" && /^[0-9a-f]{32}$/.test(arg)) {
    const { data: k } = await db.from("telegram_kodlar").select("profil_id,muddat").eq("kod", arg).maybeSingle();
    if (!k || new Date(k.muddat) < new Date()) {
      const til = await chatTili(chatId, msg.from?.language_code);
      await yubor(chatId, m(til, "⏳ Bu havola eskirgan. Saytda «Telegram'ni ulash» tugmasini qayta bosing."), tugma("sitata.uz", sayt(til, "#profilim")));
      return;
    }
    await db.from("telegram_ulanishlar").delete().eq("chat_id", chatId).neq("profil_id", k.profil_id);
    await db.from("telegram_ulanishlar").upsert({ profil_id: k.profil_id, chat_id: chatId, tg_username: msg.from?.username || null, xabarlar: true }, { onConflict: "profil_id" });
    await db.from("telegram_kodlar").delete().eq("kod", arg);
    const { data: p } = await db.from("profillar").select("ism,til").eq("id", k.profil_id).maybeSingle();
    const til = tilmi(p?.til);
    await yubor(chatId, m(til, "✅ {0}, profilingiz ulandi!\n\nEndi saytdagi yangiliklar shu yerga keladi. Kechqurun o'qish seriyangiz haqida eslatib turaman 🔥\n\n/stop — xabarlarni to'xtatish", p?.ism || m(til, "Kitobxon")),
      tugma("📖 sitata.uz", sayt(til)));
    return;
  }
  const til = await chatTili(chatId, msg.from?.language_code);
  if (buyruq === "/start") {
    await yubor(chatId, m(til, "Assalomu alaykum! 📚\n\nBotni profilingizga ulash uchun saytda: Profilim → ⚙ Sozlamalar → «Telegram'ni ulash».\n\n") + yordam(til),
      tugma(m(til, "Profilni ulash"), sayt(til, "#profilim")));
    return;
  }
  if (buyruq === "/stop") {
    await db.from("telegram_ulanishlar").update({ xabarlar: false }).eq("chat_id", chatId);
    await yubor(chatId, m(til, "🔕 Xabarlar to'xtatildi. Qayta yoqish uchun: /davom"));
    return;
  }
  if (buyruq === "/davom") {
    const { data } = await db.from("telegram_ulanishlar").update({ xabarlar: true }).eq("chat_id", chatId).select("profil_id");
    const bor = !!(data && data.length);
    await yubor(chatId, bor ? m(til, "🔔 Xabarlar qayta yoqildi.") : m(til, "Avval profilingizni ulang: saytda Profilim → ⚙ Sozlamalar → «Telegram'ni ulash»."),
      bor ? undefined : tugma(m(til, "Profilni ulash"), sayt(til, "#profilim")));
    return;
  }
  if (buyruq === "/bugun") {
    await yubor(chatId, m(til, "📖 Bugungi iqtibos tayyor — muallifini topa olasizmi?"), tugma(m(til, "«Kim aytgan?» o'ynash"), sayt(til, "#kim-aytgan")));
    return;
  }
  await yubor(chatId, yordam(til), tugma("📖 sitata.uz", sayt(til)));
}

async function kechkiEslatmalar() {
  const bugun = bugunSana(), kun = bugunKun();
  const { data: royxat } = await db.from("telegram_ulanishlar").select("profil_id,chat_id,eslatma_kuni").eq("xabarlar", true);
  let yuborildi = 0;
  for (const u of royxat || []) {
    if (u.eslatma_kuni === bugun) continue;
    const [{ data: h }, { data: oyin }, til] = await Promise.all([
      db.rpc("oqish_holati", { p: u.profil_id }),
      db.from("oyinlar").select("kun").eq("profil_id", u.profil_id).order("kun", { ascending: false }).limit(1),
      profilTili(u.profil_id),
    ]);
    const holat = h && h[0];
    const oxirgiOyin = oyin && oyin[0] ? oyin[0].kun : null;
    let matn: string | null = null, klav: unknown;
    if (holat && holat.bugun === 0 && holat.joriy_seriya > 0) {
      matn = m(til, "🔥 {0} kunlik o'qish seriyangiz bor!\nBugun hali o'qimadingiz — 10 sahifa ham yetadi, seriya uzilmasin.", holat.joriy_seriya);
      klav = tugma(m(til, "📚 Javonimni ochish"), sayt(til, "#javon"));
    } else if (oxirgiOyin !== kun) {
      const farq = oxirgiOyin == null ? 1 : kun - oxirgiOyin;
      matn = farq <= 1 ? m(til, "📖 Bugungi iqtibos sizni kutmoqda — muallifini topa olasizmi?")
        : farq <= 6 ? m(til, "😢 Kitobcha {0} kundan beri sizni kutyapti… Bugungi iqtibosni topib, uni xursand qiling.", farq)
        : m(til, "🕸 {0} kun! Kitobchani chang bosdi — bitta o'yin bilan uni jonlantiring.", farq);
      klav = tugma(m(til, "«Kim aytgan?» o'ynash"), sayt(til, "#kim-aytgan"));
    }
    if (matn && await yubor(u.chat_id, matn, klav)) yuborildi++;
    await db.from("telegram_ulanishlar").update({ eslatma_kuni: bugun }).eq("profil_id", u.profil_id);
    await new Promise((r) => setTimeout(r, 40));   // Telegram cheklovi: sekundiga ~30 xabar
  }
  return { yuborildi };
}

// ===== Saytga Telegram orqali kirish =====
// 1) sayt: kirish_kodi → kod; foydalanuvchi botda /start k_<kod> bosadi → bot kodni Telegram hisobi bilan tasdiqlaydi
// 2) sayt: kirish_holati (har 2 soniyada) → tasdiqlangach:
//    · bu Telegram'ga ulangan profil bor — o'sha profilga kirish uchun bir martalik token (magic link token_hash)
//    · ulangan profil yo'q, lekin saytda profil ochiq — joriy profilga Telegram ulanadi
//    · hech biri yo'q — yangi hisob ochiladi (ism Telegram'dan), sayt profil yaratib, kirish_yakun bilan ulaydi
// Telegram hisoblari uchun Auth'da ko'rinmas texnik email: tg-<id>@telegram.sitata.uz (xat yuborilmaydi).
const tgEmail = (id: number) => `tg-${id}@telegram.sitata.uz`;
const hex = (n: number) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, "0")).join("");

async function chaqiruvchi(req: Request) {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token || token.split(".").length !== 3) return null;
  const { data } = await db.auth.getUser(token);
  return data?.user || null;
}

async function kirishKodi() {
  await db.from("tg_kirish").delete().lt("muddat", new Date(Date.now() - 3600 * 1000).toISOString());
  const { count } = await db.from("tg_kirish").select("kod", { count: "exact", head: true }).eq("holat", "kutish").gt("muddat", new Date().toISOString());
  if ((count ?? 0) > 2000) return { xato: "band" };
  const kod = hex(16);
  const { error } = await db.from("tg_kirish").insert({ kod });
  if (error) return { xato: "yaratilmadi" };
  return { kod, bot: await botUsername() };
}

// Mavjud foydalanuvchini Telegram bilan belgilash (email bo'lmasa — texnik email) va kirish tokeni
async function kirishTokeni(uid: string, tgId: number) {
  const { data: u } = await db.auth.admin.getUserById(uid);
  if (!u?.user) return null;
  let email = u.user.email;
  const meta = { ...(u.user.app_metadata || {}), telegram: tgId };
  if (!email) {
    email = tgEmail(tgId);
    const { error } = await db.auth.admin.updateUserById(uid, { email, email_confirm: true, app_metadata: meta });
    if (error) return null;
  } else if (u.user.app_metadata?.telegram !== tgId) await db.auth.admin.updateUserById(uid, { app_metadata: meta });
  const { data: l, error } = await db.auth.admin.generateLink({ type: "magiclink", email });
  if (error || !l?.properties?.hashed_token) return null;
  return l.properties.hashed_token;
}

async function kirishHolati(kod: string, req: Request) {
  if (!/^[0-9a-f]{32}$/.test(kod)) return { holat: "eskirgan" };
  const { data: k } = await db.from("tg_kirish").select("*").eq("kod", kod).maybeSingle();
  if (!k || new Date(k.muddat) < new Date() || k.holat === "ishlatildi") return { holat: "eskirgan" };
  if (k.holat === "kutish") return { holat: "kutish" };
  // Bir martalik: tokenni faqat bir marta beramiz
  const { data: ol } = await db.from("tg_kirish").update({ holat: "ishlatildi" }).eq("kod", kod).eq("holat", "tasdiq").select("kod");
  if (!ol?.length) return { holat: "eskirgan" };
  const tgId = Number(k.tg_id);
  const men = await chaqiruvchi(req);
  const { data: ulangan } = await db.from("telegram_ulanishlar").select("profil_id").eq("chat_id", tgId).maybeSingle();

  if (ulangan) {
    if (men && men.id === ulangan.profil_id) { await kirishTokeni(men.id, tgId); return { holat: "ulandi" }; }
    const token = await kirishTokeni(ulangan.profil_id, tgId);
    return token ? { holat: "kirish", token_hash: token } : { holat: "xato" };
  }
  // Telegram hali hech qaysi profilga ulanmagan — saytdagi joriy profilga ulaymiz
  if (men) {
    const { data: p } = await db.from("profillar").select("id").eq("id", men.id).maybeSingle();
    if (p) {
      await db.from("telegram_ulanishlar").upsert({ profil_id: men.id, chat_id: tgId, tg_username: k.tg_username, xabarlar: true }, { onConflict: "profil_id" });
      await kirishTokeni(men.id, tgId);
      return { holat: "ulandi" };
    }
  }
  // Yangi hisob (yoki avval ochilib, profili yaratilmay qolgan hisob)
  const email = tgEmail(tgId);
  const { error: e1 } = await db.auth.admin.createUser({
    email, email_confirm: true, app_metadata: { telegram: tgId },
    user_metadata: { full_name: k.tg_ism || "Kitobxon", name: k.tg_ism || "Kitobxon" },
  });
  if (e1 && !/already|exists|registered/i.test(e1.message || "")) return { holat: "xato" };
  const { data: l, error: e2 } = await db.auth.admin.generateLink({ type: "magiclink", email });
  if (e2 || !l?.properties?.hashed_token) return { holat: "xato" };
  await db.from("tg_kirish").update({ yangi_uid: l.user?.id || null }).eq("kod", kod);
  return { holat: "kirish", token_hash: l.properties.hashed_token, yangi: true };
}

// Yangi hisob profil ochgach — Telegram chatini profilga ulaymiz (bildirishnomalar shu yerga keladi)
async function kirishYakun(kod: string, req: Request) {
  const men = await chaqiruvchi(req);
  if (!men || !/^[0-9a-f]{32}$/.test(kod)) return { ok: false };
  const { data: k } = await db.from("tg_kirish").select("tg_id,tg_username,yangi_uid").eq("kod", kod).maybeSingle();
  if (!k || k.yangi_uid !== men.id) return { ok: false };
  const { data: p } = await db.from("profillar").select("id").eq("id", men.id).maybeSingle();
  if (!p) return { ok: false };
  await db.from("telegram_ulanishlar").upsert({ profil_id: men.id, chat_id: Number(k.tg_id), tg_username: k.tg_username, xabarlar: true }, { onConflict: "profil_id" });
  await db.from("tg_kirish").delete().eq("kod", kod);
  return { ok: true };
}

// =====================================================================
// ===== TELEGRAM GURUHLARI: «Kunning savoli» (har kuni 10:00) =========
// =====================================================================
// Bot guruhga qo'shilsa (yoki /sitata) — guruh ro'yxatga olinadi va bugungi savol yuboriladi.
// Har kuni 10:00 (cron «sitata-telegram-guruh») — kechagi natija, dushanba kuni haftalik chempionlar va yangi savol.
// A'zolar tugmani bosadi: har kim bir marta; kim tezroq to'g'ri topsa — yuqorida. Xabar ostida jonli hisob.
// Buyruqlar: /sitata, /reyting (haftalik), /til uz|ru|en, /stop (faqat guruh adminlari).
// Jadvallar: tg_guruhlar, tg_guruh_savollari, tg_guruh_javoblari — supabase/telegram.sql

// Iqtiboslar saytdagi malumot/iqtiboslar.json dan olinadi (js/malumotlar.js dan hosil qilinadi) — 1 soat keshlanadi
// MUALLIFLAR: kalit → [uz, ru, en, davr (asr), kasb, yurt]; IQTIBOSLAR: [uz, ru, en, muallif kaliti, asar]
// JUFTLI: kim (asar→muallif), joy (shaxs→tug'ilgan joy), qahramon (qahramon→asar); ASARLAR: [mavzu, savol, to'g'ri, xato×3]
// MUALLIFLAR[k][6] — tug'ilgan yil (mil. av. — manfiy), [7] — «Kim ortiqcha?» sohasi (bir necha sohada tanilganlarda bo'sh)
let MUALLIFLAR: Record<string, [string, string, string, number, string, string, number | null, string]> = {};
let SOHALAR: Record<string, string> = {};
// IQTIBOSLAR: [uz, ru, en, muallif, asar, asar_ru, asar_en]; LUGAT: o'zbekcha matn → [ruscha, inglizcha] (mamlakat, kasb, juftli mavzular)
let IQTIBOSLAR: [string, string, string, string, string, string, string][] = [];
let LUGAT: Record<string, [string, string]> = {};
let JUFTLI: Record<string, { nom: string; belgi: string; shablon?: string; juftlar: [string, string][] }> = {};
let ASARLAR: string[][] = [];
let SAVOL_TARTIBI: number[] = [];
let malumotVaqti = 0;
async function malumotYukla() {
  if (IQTIBOSLAR.length && Date.now() - malumotVaqti < 3600_000) return;
  const r = await fetch(SAYT + "malumot/iqtiboslar.json", { headers: { "Cache-Control": "no-cache" } });
  if (!r.ok) { if (IQTIBOSLAR.length) return; throw new Error("iqtiboslar yuklanmadi"); }
  const d = await r.json();
  MUALLIFLAR = d.mualliflar; IQTIBOSLAR = d.iqtiboslar; JUFTLI = d.juftli || {}; ASARLAR = d.asarlar || []; SOHALAR = d.sohalar || {}; LUGAT = d.lugat || {}; malumotVaqti = Date.now();
  SAVOL_TARTIBI = aralash([...IQTIBOSLAR.keys()], urug(20260));   // 105 kun davomida takrorlanmaydi; saytdagi o'yindan boshqa tartib
}

const ISM_I: Record<Til, number> = { uz: 0, ru: 1, en: 2 };
const muallifIsmi = (k: string, til: Til) => (MUALLIFLAR[k] || [k, k, k])[ISM_I[til]] as string;
const HARF = ["A", "B", "C", "D"];
const oyinRaqami = (kun: number) => kun - 20454 + 1;
const haftasi = (kun: number) => Math.floor((kun + 3) / 7);   // dushanbadan boshlanadigan hafta

// Urug'li tasodif — bir kunda barcha guruhlarga bir xil savol (guruhlar o'zaro solishtira oladi)
function urug(n: number) {
  let x = (Math.imul(n ^ 0x9e3779b9, 2654435761) >>> 0) || 1;
  return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
}
function aralash<T>(r: T[], t: () => number): T[] {
  r = [...r];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(t() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}
// ---------- Hafta kunlariga qarab savol turi (o'zbekcha guruhlar) ----------
// Har kunning o'z yo'nalishlari bor, haftama-hafta navbat bilan almashadi:
// Du — Kim yozgan? / Taxallus · Se — Kim aytgan? · Chor — Qayerda tug'ilgan? / Tug'ilgan yil · Pay — asr / yurt / Kim avvalroq?
// Ju — qahramon / Asar boshlanishi · Sha — iqtibos manbasi / kasb / Kim ortiqcha? · Ya — asarlar / maqollar
const YAQIN = [["O'rta Osiyo", "O'zbekiston"], ["Qadimgi Rim", "Italiya"], ["Gonkong", "Xitoy"], ["Faylasuf", "Olim"], ["Shoir", "Yozuvchi"], ["Davlat arbobi", "Jamoat arbobi"]];
const yaqinmi = (a: string, b: string) => a === b || YAQIN.some((g) => g.includes(a) && g.includes(b));
const RIM = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI"];
function asrMatni(a: number, til: Til = "uz") {
  if (til === "ru") return a < 0 ? RIM[-a] + " в. до н. э." : RIM[a] + " век";
  if (til === "en") { const n = Math.abs(a), q = n % 100 >= 11 && n % 100 <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] || "th"; return `${n}${q} century${a < 0 ? " BC" : ""}`; }
  return a < 0 ? "Mil. av. " + RIM[-a] + " asr" : RIM[a] + " asr";
}
// O'zbekcha matnning tarjimasi (lug'atda bo'lmasa — undefined: bunday savol shu tilda berilmaydi)
const L = (x: string, til: Til): string | undefined => (til === "uz" ? x : LUGAT[x]?.[til === "ru" ? 0 : 1]);
const ASRLAR = [-6, -5, -4, -3, 1, 2, 11, 14, 15, 16, 17, 18, 19, 20, 21];
const ASAR_NOMI = /«[^»]+»|"[^"]+"|“[^”]+”/;

function kunTuri(kun: number, til: Til): string {
  // Yakshanba: o'zbekcha guruhlarda maktab dasturidagi asarlar; ruscha/inglizchada (asarlar savoli faqat o'zbekcha) — asar boshlanishi
  // (o'sha hafta jumada qahramon savoli bo'ladi — bir haftada bir tur ikki marta chiqmaydi)
  const kunlar = [["kim", "taxallus"], ["iqtibos"], ["joy", "yil"], ["asr", "yurt", "xronologiya"], ["qahramon", "boshlanish"], ["manba", "kasb", "ortiqcha"], [til === "uz" ? "asar" : "boshlanish", "maqol"]];
  const r = kunlar[(kun + 3) % 7];
  return r[haftasi(kun) % r.length];
}

type Savol = { iqtibos: number; variantlar: string[]; togri: number; savol: null | { tur: string; sarlavha: string; matn: string; sorov: string } };
function boshqaSavol(tur: string, kun: number, til: Til = "uz"): Savol | null {
  const t = urug(kun * 53 + 11);
  const tanla = <T,>(r: T[]) => r[Math.floor(t() * r.length)];
  const variantli = (togri: string, xatolar: string[], sarlavha: string, matn: string, sorov: string): Savol | null => {
    const xato = aralash([...new Set(xatolar)].filter((x) => x !== togri), t).slice(0, 3);
    if (xato.length < 3) return null;
    const variantlar = aralash([togri, ...xato], t);
    return { iqtibos: -1, variantlar, togri: variantlar.indexOf(togri), savol: { tur, sarlavha, matn, sorov } };
  };
  const ism = (k: string) => muallifIsmi(k, til);
  if (["kim", "joy", "qahramon", "taxallus", "boshlanish", "maqol"].includes(tur)) {
    const mv = JUFTLI[tur];
    // Ikkala tomoni ham shu tilga tarjima qilingan juftlar
    const juftlar = (mv?.juftlar || []).map(([a, b]) => [L(a, til), L(b, til)]).filter(([a, b]) => a && b) as [string, string][];
    if (juftlar.length < 4) return null;
    const [a, b] = tanla(juftlar), sarlavha = `${mv.belgi} ${m(til, mv.nom)}`;
    if (tur === "taxallus" || tur === "boshlanish" || tur === "maqol") return variantli(b, juftlar.map((j) => j[1]), sarlavha, m(til, mv.shablon || "{0}", a), "");
    const sorov = tur === "kim" ? "Kimning asari?" : tur === "joy" ? "Qayerda tug'ilgan?" : "Qaysi asar qahramoni?";
    return variantli(b, juftlar.map((j) => j[1]), sarlavha, a, m(til, sorov));
  }
  const kalitlar = Object.keys(MUALLIFLAR);
  if (tur === "yil") {
    const k = tanla(kalitlar.filter((x) => (MUALLIFLAR[x][6] || 0) > 900)), y = MUALLIFLAR[k][6] as number;
    const xato = aralash([-40, -27, -18, -11, -6, -3, 4, 7, 12, 19, 25, 33, 45], t).map((d) => y + d).filter((x) => x <= 2010).map(String);
    return variantli(String(y), xato, m(til, "🎂 Qaysi yili tug'ilgan?"), ism(k), m(til, "Qaysi yili tug'ilgan?"));
  }
  if (tur === "xronologiya") {
    const tanlangan: string[] = [];
    for (const k of aralash(kalitlar.filter((x) => MUALLIFLAR[x][6] != null), t)) {
      if (tanlangan.every((y) => Math.abs((MUALLIFLAR[y][6] as number) - (MUALLIFLAR[k][6] as number)) >= 25)) tanlangan.push(k);
      if (tanlangan.length === 4) break;
    }
    if (tanlangan.length < 4) return null;
    const eng = tanlangan.reduce((a, b) => ((MUALLIFLAR[b][6] as number) < (MUALLIFLAR[a][6] as number) ? b : a));
    return variantli(ism(eng), tanlangan.map(ism), m(til, "🕰 Kim avvalroq?"), m(til, "Ulardan qaysi biri eng avval tug'ilgan?"), "");
  }
  if (tur === "ortiqcha") {
    const soha = tanla(["adib", "olim", "sportchi", "arbob"].filter((x) => SOHALAR[x]));
    if (!soha) return null;
    const uch = aralash(kalitlar.filter((k) => MUALLIFLAR[k][7] === soha), t).slice(0, 3);
    const tashqi = tanla(kalitlar.filter((k) => MUALLIFLAR[k][7] && MUALLIFLAR[k][7] !== soha));
    if (uch.length < 3 || !tashqi) return null;
    return variantli(ism(tashqi), uch.map(ism), m(til, "🧩 Kim ortiqcha?"), m(til, "Uchtasi — {0}.", L(SOHALAR[soha], til) || SOHALAR[soha]), m(til, "Qaysi biri ortiqcha?"));
  }
  if (tur === "asr") {
    const k = tanla(kalitlar.filter((x) => MUALLIFLAR[x][3])), d = MUALLIFLAR[k][3];
    const xato = ASRLAR.filter((x) => Math.abs(x - d) >= 2).map((x) => ({ x, b: Math.abs(x - d) + t() * 4 })).sort((p, q) => p.b - q.b).slice(0, 3).map((o) => asrMatni(o.x, til));
    return variantli(asrMatni(d, til), xato, m(til, "⏳ Qaysi asrda yashagan?"), ism(k), m(til, "Qaysi asrda yashagan?"));
  }
  if (tur === "yurt" || tur === "kasb") {
    const i = tur === "yurt" ? 5 : 4;
    const k = tanla(kalitlar.filter((x) => MUALLIFLAR[x][i] && L(MUALLIFLAR[x][i] as string, til))), togri = MUALLIFLAR[k][i] as string;
    const qiymatlar = [...new Set(kalitlar.map((x) => MUALLIFLAR[x][i] as string).filter((x) => x && L(x, til)))].filter((x) => !yaqinmi(x, togri));
    return variantli(L(togri, til) as string, qiymatlar.map((x) => L(x, til) as string), m(til, tur === "yurt" ? "🌍 Qaysi yurtdan?" : "🧑‍🎓 Kim bo'lgan?"), ism(k), m(til, tur === "yurt" ? "Qaysi yurtdan?" : "Kim bo'lgan?"));
  }
  if (tur === "manba") {
    // Faqat asar nomi qo'shtirnoq ichida bo'lgan iqtiboslar (nutq, maktub emas); nom — guruh tilida
    const ai = til === "uz" ? 4 : til === "ru" ? 5 : 6;
    const r = IQTIBOSLAR.filter((q) => /«[^»]+»/.test(q[4] || "") && ASAR_NOMI.test(q[ai] || ""));
    if (!r.length) return null;
    const q = tanla(r), nom = (x: string) => (x.match(ASAR_NOMI) as RegExpMatchArray)[0].replace(/^"(.*)"$/, "“$1”");
    return variantli(nom(q[ai]), r.map((x) => nom(x[ai])), m(til, "📜 Iqtibos qaysi asardan?"), (til === "en" ? "“" : "«") + q[ISM_I[til]] + (til === "en" ? "”" : "»"), m(til, "Bu iqtibos qaysi asardan?"));
  }
  if (tur === "asar" && til === "uz" && ASARLAR.length) {
    const [mavzu, savol, togri, ...xato] = tanla(ASARLAR);
    return variantli(togri, xato, mavzu, savol, "");
  }
  return null;
}

function kunSavoli(kun: number, til: Til = "uz"): Savol {
  const tur = kunTuri(kun, til);
  if (tur !== "iqtibos") { const s = boshqaSavol(tur, kun, til); if (s) return s; }
  return iqtibosSavoli(kun);
}

function iqtibosSavoli(kun: number): Savol {
  const iqtibos = SAVOL_TARTIBI[((kun % SAVOL_TARTIBI.length) + SAVOL_TARTIBI.length) % SAVOL_TARTIBI.length];
  const togriK = IQTIBOSLAR[iqtibos][3];
  const [, , , davr, kasb] = MUALLIFLAR[togriK];
  const t = urug(kun * 31 + 7);
  // Chalg'ituvchilar: kasbi o'xshash va davri yaqin mualliflar — topish oson bo'lmasin
  const boshqalar = Object.keys(MUALLIFLAR).filter((k) => k !== togriK)
    .map((k) => ({ k, b: (MUALLIFLAR[k][4] === kasb ? 0 : 1.5) + Math.abs(MUALLIFLAR[k][3] - davr) / 8 + t() * 1.2 }))
    .sort((a, b) => a.b - b.b).slice(0, 3).map((x) => x.k);
  const variantlar = aralash([togriK, ...boshqalar], t);
  return { iqtibos, variantlar, togri: variantlar.indexOf(togriK), savol: null };
}

const tgIsm = (f: any) => [f?.first_name, f?.last_name ? f.last_name.slice(0, 1) + "." : ""].filter(Boolean).join(" ").slice(0, 60) || "Kitobxon";
const medal = (i: number) => ["🥇", "🥈", "🥉"][i] || `${i + 1}.`;

const variantMatni = (q: any, i: number, til: Til) => (q.savol ? String((q.variantlar as string[])[i]) : muallifIsmi((q.variantlar as string[])[i], til));
function savolKlaviaturasi(q: any, til: Til) {
  const t = (q.variantlar as string[]).map((_, i) => ({ text: `${HARF[i]}. ${variantMatni(q, i, til)}`, callback_data: `gq:${q.id}:${i}` }));
  // Uzun javoblar (asar nomlari) — har biri alohida qatorda
  const qatorlar = t.some((x) => x.text.length > 24) ? t.map((x) => [x]) : [[t[0], t[1]], [t[2], t[3]]];
  return { inline_keyboard: [...qatorlar, [{ text: m(til, "📚 sitata.uz — ko'proq o'yinlar"), url: sayt(til) }]] };
}

async function javobStatistikasi(savolId: number) {
  const { data } = await db.from("tg_guruh_javoblari").select("ism,togri,sekund").eq("savol_id", savolId).order("sekund").limit(1000);
  const r = data || [];
  const togrilar = r.filter((x) => x.togri);
  return { jami: r.length, togri: togrilar.length, eng: togrilar.slice(0, 3) };
}

function savolMatni(q: any, til: Til, st?: { jami: number; togri: number; eng: any[] }, sarlavha = "") {
  let s = sarlavha + "📖 " + m(til, "Kunning savoli №{0}", oyinRaqami(q.kun));
  if (q.savol) s += " · " + q.savol.sarlavha + "\n\n" + q.savol.matn + (q.savol.sorov ? "\n\n❓ " + q.savol.sorov : "");
  else s += "\n\n«" + IQTIBOSLAR[q.iqtibos][ISM_I[til]] + "»\n\n❓ " + m(til, "Kim aytgan?");
  if (st && st.jami) {
    s += "\n\n✅ " + st.togri + "  ·  ❌ " + (st.jami - st.togri);
    if (st.eng.length) s += "\n" + st.eng.map((x, i) => `${medal(i)} ${x.ism} — ${x.sekund} ${m(til, "s")}`).join("\n");
  } else s += "\n\n" + m(til, "Birinchi bo'lib toping! 👇");
  return s;
}

async function guruhTili(chatId: number): Promise<Til> {
  const { data } = await db.from("tg_guruhlar").select("til").eq("chat_id", chatId).maybeSingle();
  return tilmi(data?.til);
}

// Bugungi savolni guruhga yuborish (bir kunda bir marta)
async function guruhgaSavol(chatId: number, til: Til, kun: number, sarlavha = ""): Promise<boolean> {
  const { data: bor } = await db.from("tg_guruh_savollari").select("id,message_id").eq("chat_id", chatId).eq("kun", kun).maybeSingle();
  if (bor && bor.message_id) return true;
  const q = kunSavoli(kun, til);
  let id = bor?.id;
  if (!id) {
    const { data: yangi, error } = await db.from("tg_guruh_savollari").insert({ chat_id: chatId, kun, iqtibos: q.iqtibos, variantlar: q.variantlar, togri: q.togri, savol: q.savol }).select("id").single();
    if (error || !yangi) return false;
    id = yangi.id;
  }
  const r = await tg("sendMessage", { chat_id: chatId, text: savolMatni({ ...q, kun }, til, undefined, sarlavha), disable_web_page_preview: true, reply_markup: savolKlaviaturasi({ ...q, id }, til) });
  if (r.ok) { await db.from("tg_guruh_savollari").update({ message_id: r.result.message_id, yuborildi: new Date().toISOString() }).eq("id", id); return true; }
  // Guruh supergruppaga aylangan — yangi raqam bilan qayta urinamiz
  const yangiId = r.parameters?.migrate_to_chat_id;
  await db.from("tg_guruh_savollari").delete().eq("id", id);
  if (yangiId) {
    const { data: g } = await db.from("tg_guruhlar").select("nom,username,til").eq("chat_id", chatId).maybeSingle();
    await db.from("tg_guruhlar").upsert({ chat_id: yangiId, nom: g?.nom || null, username: g?.username || null, til: g?.til || til, faol: true });
    await db.from("tg_guruhlar").update({ faol: false }).eq("chat_id", chatId);
    return await guruhgaSavol(yangiId, til, kun, sarlavha);
  }
  if (r.error_code === 403 || (r.error_code === 400 && /chat not found|kicked|not a member/i.test(r.description || ""))) {
    await db.from("tg_guruhlar").update({ faol: false }).eq("chat_id", chatId);
  }
  return false;
}

// Kechagi savol natijasi: «☀️ Kecha: Suqrot — 12 kishidan 9 tasi topdi. 🥇 …»
async function kechagiNatija(chatId: number, kun: number, til: Til) {
  const { data: q } = await db.from("tg_guruh_savollari").select("id,iqtibos,togri,variantlar,savol").eq("chat_id", chatId).eq("kun", kun).maybeSingle();
  if (!q) return "";
  const st = await javobStatistikasi(q.id);
  if (!st.jami) return "";
  const muallif = variantMatni(q, q.togri, til);
  let s = "☀️ " + m(til, "Kechagi javob: {0}. {1} kishidan {2} tasi topdi.", muallif, st.jami, st.togri);
  if (st.eng.length) s += "\n" + st.eng.map((x, i) => `${medal(i)} ${x.ism} (${x.sekund} ${m(til, "s")})`).join("  ");
  return s + "\n\n";
}

// Hafta reytingi: to'g'ri javoblar soni, teng bo'lsa — umumiy tezlik
async function haftaReytingi(chatId: number, hafta: number) {
  const boshi = hafta * 7 - 3;
  const { data: savollar } = await db.from("tg_guruh_savollari").select("id").eq("chat_id", chatId).gte("kun", boshi).lte("kun", boshi + 6);
  const idlar = (savollar || []).map((x) => x.id);
  if (!idlar.length) return [];
  const { data } = await db.from("tg_guruh_javoblari").select("tg_id,ism,togri,sekund").in("savol_id", idlar).limit(10000);
  const h = new Map<number, { ism: string; togri: number; sekund: number; javob: number }>();
  for (const x of data || []) {
    const o = h.get(x.tg_id) || { ism: x.ism, togri: 0, sekund: 0, javob: 0 };
    o.javob++; if (x.togri) { o.togri++; o.sekund += x.sekund; }
    o.ism = x.ism || o.ism; h.set(x.tg_id, o);
  }
  return [...h.values()].sort((a, b) => b.togri - a.togri || a.sekund - b.sekund);
}
function reytingMatni(r: any[], til: Til, sarlavha: string) {
  if (!r.length) return sarlavha + "\n" + m(til, "Hali hech kim javob bermadi.");
  return sarlavha + "\n" + r.slice(0, 10).map((x, i) => `${medal(i)} ${x.ism} — ${m(til, "{0} ta to'g'ri", x.togri)}`).join("\n");
}

// Guruhlar turniri: hafta davomida to'g'ri javoblar soni bo'yicha barcha guruhlar orasida o'rin
async function guruhlarTurniri(hafta: number) {
  const { data } = await db.rpc("tg_guruh_turniri", { p_hafta: hafta });
  return (data || []) as { chat_id: number; nom: string | null; username: string | null; togri: number; ishtirokchi: number }[];
}
function turnirMatni(r: Awaited<ReturnType<typeof guruhlarTurniri>>, chatId: number, til: Til, sarlavha: string) {
  if (!r.length) return sarlavha + "\n" + m(til, "Hali hech kim javob bermadi.");
  const nom = (g: any) => (g.chat_id === chatId ? m(til, "Sizning guruhingiz") : g.username ? "@" + g.username : m(til, "Yopiq guruh"));
  let s = sarlavha + "\n" + r.slice(0, 5).map((g, i) => `${medal(i)} ${nom(g)} — ${m(til, "{0} ta to'g'ri", g.togri)}`).join("\n");
  const o = r.findIndex((g) => g.chat_id === chatId);
  if (o >= 5) s += "\n…\n" + `${o + 1}. ${m(til, "Sizning guruhingiz")} — ${m(til, "{0} ta to'g'ri", r[o].togri)}`;
  return s + "\n" + m(til, "Jami {0} ta guruh qatnashdi.", r.length);
}

// Har kuni 10:00 — barcha faol guruhlarga
async function guruhlargaKunlik() {
  await malumotYukla();
  const kun = bugunKun();
  const dushanba = (kun + 3) % 7 === 0;
  const { data: guruhlar } = await db.from("tg_guruhlar").select("chat_id,til").eq("faol", true).limit(5000);
  const turnir = dushanba ? await guruhlarTurniri(haftasi(kun) - 1) : [];
  let yuborildi = 0;
  for (const g of guruhlar || []) {
    try {
      const til = tilmi(g.til);
      let sarlavha = await kechagiNatija(g.chat_id, kun - 1, til);
      if (dushanba) {
        const r = await haftaReytingi(g.chat_id, haftasi(kun) - 1);
        if (r.length) sarlavha += reytingMatni(r.slice(0, 3), til, "🏆 " + m(til, "O'tgan hafta chempionlari:")) + "\n\n";
        if (turnir.length > 1 && turnir.some((x) => x.chat_id === g.chat_id)) sarlavha += turnirMatni(turnir, g.chat_id, til, "🏟 " + m(til, "Guruhlar turniri — o'tgan hafta:")) + "\n\n";
      }
      if (await guruhgaSavol(g.chat_id, til, kun, sarlavha)) yuborildi++;
    } catch (_) { /* bitta guruh xatosi boshqalarga ta'sir qilmasin */ }
    await new Promise((r) => setTimeout(r, 60));
  }
  return { guruhlar: guruhlar?.length || 0, yuborildi };
}

// Tugma bosildi: javobni yozamiz, shaxsan javob beramiz va xabardagi hisobni yangilaymiz
async function guruhJavobi(cq: any) {
  const [, sid, ki] = String(cq.data || "").split(":");
  const javobBer = (text: string, alert = false) => tg("answerCallbackQuery", { callback_query_id: cq.id, text, show_alert: alert });
  const { data: q } = await db.from("tg_guruh_savollari").select("id,chat_id,kun,iqtibos,variantlar,togri,yuborildi,tahrir,message_id,savol").eq("id", Number(sid)).maybeSingle();
  const til = q ? await guruhTili(q.chat_id) : "uz";
  if (!q) { await javobBer(m(til, "Savol topilmadi.")); return; }
  if (q.kun !== bugunKun()) { await javobBer(m(til, "Bu savolning vaqti tugadi — yangi savol har kuni soat 10:00 da!"), true); return; }
  const togriIsm = variantMatni(q, q.togri, til);
  const sekund = Math.max(1, Math.round((Date.now() - Date.parse(q.yuborildi)) / 1000));
  const togri = Number(ki) === q.togri;
  const { error } = await db.from("tg_guruh_javoblari").insert({ savol_id: q.id, tg_id: cq.from.id, ism: tgIsm(cq.from), togri, sekund });
  if (error) {
    const { data: oldin } = await db.from("tg_guruh_javoblari").select("togri").eq("savol_id", q.id).eq("tg_id", cq.from.id).maybeSingle();
    await javobBer(oldin?.togri ? m(til, "Siz allaqachon to'g'ri javob bergansiz ✅ Ertaga yangi savol!") : m(til, "Siz allaqachon javob bergansiz. Ertaga yana urinib ko'ring!"), true);
    return;
  }
  if (togri) {
    const { count } = await db.from("tg_guruh_javoblari").select("tg_id", { count: "exact", head: true }).eq("savol_id", q.id).eq("togri", true).lte("sekund", sekund);
    await javobBer(m(til, "✅ To'g'ri! Siz {0}-bo'lib topdingiz ({1} soniya). Bu — {2}.", count || 1, sekund, togriIsm), true);
  } else {
    await javobBer(m(til, "❌ Afsus, noto'g'ri. To'g'ri javob: {0}. Ertaga yana urinib ko'ring!", togriIsm), true);
  }
  // Xabardagi hisob (tez-tez tahrirlamaslik uchun — 3 soniyada bir marta)
  if (q.message_id && (!q.tahrir || Date.now() - Date.parse(q.tahrir) > 3000)) {
    await db.from("tg_guruh_savollari").update({ tahrir: new Date().toISOString() }).eq("id", q.id);
    const st = await javobStatistikasi(q.id);
    await tg("editMessageText", { chat_id: q.chat_id, message_id: q.message_id, text: savolMatni(q, til, st), disable_web_page_preview: true, reply_markup: savolKlaviaturasi(q, til) });
  }
}

const guruhmi = (chat: any) => chat && (chat.type === "group" || chat.type === "supergroup");
const tilTgdan = (lc?: string): Til => { const t = (lc || "").slice(0, 2); return t === "ru" || t === "uk" || t === "be" || t === "kk" ? "ru" : t === "en" ? "en" : "uz"; };

async function guruhniYoz(chat: any, faol: boolean, til?: Til) {
  const qator: Record<string, unknown> = { chat_id: chat.id, nom: (chat.title || "").slice(0, 200) || null, username: chat.username || null, faol };
  const { data: bor } = await db.from("tg_guruhlar").select("til").eq("chat_id", chat.id).maybeSingle();
  if (!bor && til) qator.til = til;
  await db.from("tg_guruhlar").upsert(qator, { onConflict: "chat_id" });
}

async function salomlash(chatId: number, til: Til) {
  await tg("sendMessage", { chat_id: chatId, disable_web_page_preview: true, text:
    m(til, "Assalomu alaykum! 📚 Men sitata.uz botiman.") + "\n\n" +
    m(til, "Har kuni soat 10:00 da shu guruhga «Kunning savoli»ni tashlayman: mashhur iqtibos va 4 ta muallif. Kim birinchi bo'lib to'g'ri topadi?") + "\n\n" +
    m(til, "Har kuni kechagi g'oliblarni, har dushanba — haftaning chempionlarini e'lon qilaman 🏆") + "\n\n" +
    m(til, "/reyting — haftalik reyting\n/til uz | ru | en — savollar tili\n/stop — to'xtatish (guruh adminlari)") + "\n" + m(til, "/turnir — guruhlar turniri: qaysi guruh eng bilimdon?") });
}

// Guruhdan kelgan yangilanish. true — qayta ishlandi (shaxsiy chat kodiga o'tmaydi)
async function guruhYangilanishi(u: any): Promise<boolean> {
  const guruhdan = (u.callback_query && String(u.callback_query.data || "").startsWith("gq:")) || (u.my_chat_member && guruhmi(u.my_chat_member.chat)) || (u.message && guruhmi(u.message.chat));
  if (!guruhdan) return false;
  await malumotYukla();
  if (u.callback_query) {
    if (String(u.callback_query.data || "").startsWith("gq:")) { await guruhJavobi(u.callback_query); return true; }
    return false;
  }
  const mc = u.my_chat_member;
  if (mc && guruhmi(mc.chat)) {
    const holat = mc.new_chat_member?.status;
    if (holat === "member" || holat === "administrator") {
      const { data: oldin } = await db.from("tg_guruhlar").select("faol").eq("chat_id", mc.chat.id).maybeSingle();
      await guruhniYoz(mc.chat, true, tilTgdan(mc.from?.language_code));
      if (!oldin || !oldin.faol) {
        const til = await guruhTili(mc.chat.id);
        await salomlash(mc.chat.id, til);
        await guruhgaSavol(mc.chat.id, til, bugunKun());
      }
    } else if (holat === "left" || holat === "kicked") {
      await db.from("tg_guruhlar").update({ faol: false }).eq("chat_id", mc.chat.id);
    }
    return true;
  }
  const msg = u.message;
  if (!msg || !guruhmi(msg.chat)) return false;
  if (msg.migrate_to_chat_id) {
    await db.from("tg_guruhlar").update({ faol: false }).eq("chat_id", msg.chat.id);
    return true;
  }
  if (!msg.text || !msg.text.startsWith("/")) return true;
  const [bosh, ...qolgan] = msg.text.trim().split(/\s+/);
  const [buyruq, kimga] = bosh.split("@");
  if (kimga && kimga.toLowerCase() !== String(await botUsername() || "").toLowerCase()) return true;   // boshqa botga
  const chatId = msg.chat.id as number;
  if (buyruq === "/sitata" || buyruq === "/start" || buyruq === "/savol") {
    const { data: oldin } = await db.from("tg_guruhlar").select("faol").eq("chat_id", chatId).maybeSingle();
    await guruhniYoz(msg.chat, true, tilTgdan(msg.from?.language_code));
    const til = await guruhTili(chatId);
    if (!oldin || !oldin.faol) await salomlash(chatId, til);
    const { data: bugungi } = await db.from("tg_guruh_savollari").select("message_id").eq("chat_id", chatId).eq("kun", bugunKun()).maybeSingle();
    if (bugungi?.message_id) await tg("sendMessage", { chat_id: chatId, text: m(til, "Bugungi savol yuqorida 👆 Javob bering!"), reply_to_message_id: bugungi.message_id, allow_sending_without_reply: true });
    else await guruhgaSavol(chatId, til, bugunKun());
    return true;
  }
  const til = await guruhTili(chatId);
  if (buyruq === "/turnir") {
    const r = await guruhlarTurniri(haftasi(bugunKun()));
    await tg("sendMessage", { chat_id: chatId, text: turnirMatni(r, chatId, til, "🏟 " + m(til, "Guruhlar turniri — shu hafta:")), reply_markup: tugma(m(til, "📚 sitata.uz"), sayt(til, "#guruhlar")) });
    return true;
  }
  if (buyruq === "/reyting") {
    const r = await haftaReytingi(chatId, haftasi(bugunKun()));
    await tg("sendMessage", { chat_id: chatId, text: reytingMatni(r, til, "🏆 " + m(til, "Shu haftaning reytingi:")), reply_markup: tugma(m(til, "📚 sitata.uz"), sayt(til)) });
    return true;
  }
  if (buyruq === "/til") {
    const yangi = (qolgan[0] || "").toLowerCase();
    if (!["uz", "ru", "en"].includes(yangi)) { await tg("sendMessage", { chat_id: chatId, text: "/til uz | /til ru | /til en" }); return true; }
    await db.from("tg_guruhlar").update({ til: yangi }).eq("chat_id", chatId);
    await tg("sendMessage", { chat_id: chatId, text: m(yangi as Til, "✅ Savollar endi shu tilda bo'ladi.") });
    return true;
  }
  if (buyruq === "/stop") {
    const a = await tg("getChatMember", { chat_id: chatId, user_id: msg.from?.id });
    if (!["creator", "administrator"].includes(a?.result?.status)) { await tg("sendMessage", { chat_id: chatId, text: m(til, "Buni faqat guruh adminlari qila oladi.") }); return true; }
    await db.from("tg_guruhlar").update({ faol: false }).eq("chat_id", chatId);
    await tg("sendMessage", { chat_id: chatId, text: m(til, "🔕 Kunlik savollar to'xtatildi. Qayta yoqish: /sitata") });
    return true;
  }
  return true;
}

// Bot buyruqlari va tavsifi — har bir til uchun (Telegram ilovasi tiliga qarab ko'rinadi)
async function sozla() {
  const url = Deno.env.get("SUPABASE_URL") + "/functions/v1/telegram";
  const w = await tg("setWebhook", { url, secret_token: await webhookKaliti(), allowed_updates: ["message", "my_chat_member", "callback_query"], drop_pending_updates: true });
  let c = { ok: true };
  for (const [til, kod] of [["uz", undefined], ["uz", "uz"], ["ru", "ru"], ["en", "en"]] as [Til, string | undefined][]) {
    const lc = kod ? { language_code: kod } : {};
    const r = await tg("setMyCommands", { ...lc, commands: [
      { command: "bugun", description: m(til, "Bugungi «Kim aytgan?» o'yini") },
      { command: "stop", description: m(til, "Xabarlarni to'xtatish") },
      { command: "davom", description: m(til, "Xabarlarni qayta yoqish") },
      { command: "yordam", description: m(til, "Bot haqida") },
    ] });
    if (!r.ok) c = r;
    await tg("setMyCommands", { ...lc, scope: { type: "all_group_chats" }, commands: [
      { command: "sitata", description: m(til, "Kunning savoli — bugungi savol") },
      { command: "reyting", description: m(til, "Haftalik reyting") },
      { command: "turnir", description: m(til, "Guruhlar turniri") },
      { command: "til", description: m(til, "Savollar tili: uz, ru, en") },
      { command: "stop", description: m(til, "To'xtatish (guruh adminlari)") },
    ] });
    await tg("setMyDescription", { ...lc, description: m(til, "sitata.uz — kitob o'qish va iqtiboslar jamiyati. Bot saytdagi yangiliklar va o'qish eslatmalarini yuboradi. Guruhga qo'shsangiz — har kuni 10:00 da «Kunning savoli»!") });
  }
  return { webhook: w.ok, buyruqlar: c.ok, bot: await botUsername() };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  try {
    if (req.method === "GET") return javob({ bot: await botUsername() });
    if (!TOKEN) return javob({ xato: "TELEGRAM_BOT_TOKEN sozlanmagan" }, 503);

    // Telegram'dan kelgan xabar
    const tgKalit = req.headers.get("x-telegram-bot-api-secret-token");
    if (tgKalit !== null) {
      if (tgKalit !== await webhookKaliti()) return javob({ xato: "ruxsat yo'q" }, 401);
      await telegramXabari(await req.json().catch(() => ({})));
      return javob({ ok: true });
    }

    // Saytga Telegram orqali kirish (ochiq: kod — maxfiy kalit)
    const ochiq = await req.clone().json().catch(() => ({}));
    if (ochiq.turi === "kirish_kodi") return javob(await kirishKodi());
    if (ochiq.turi === "kirish_holati") return javob(await kirishHolati(String(ochiq.kod || ""), req));
    if (ochiq.turi === "kirish_yakun") return javob(await kirishYakun(String(ochiq.kod || ""), req));

    // Ichki chaqiruvlar (SQL, trigger, cron)
    const { data: ruxsat } = await db.rpc("push_kalit_togrimi", { k: req.headers.get("x-sitata-kalit") || "" });
    if (ruxsat !== true) return javob({ xato: "ruxsat yo'q" }, 401);
    const tana = await req.json().catch(() => ({}));

    if (tana.turi === "sozla") return javob(await sozla());
    if (tana.turi === "bildirishnoma") {
      const { data: b } = await db.from("bildirishnomalar").select("kimga,matn,havola").eq("id", tana.id).maybeSingle();
      if (!b) return javob({ yuborildi: 0 });
      const { data: u } = await db.from("telegram_ulanishlar").select("chat_id").eq("profil_id", b.kimga).eq("xabarlar", true).maybeSingle();
      if (!u) return javob({ yuborildi: 0 });
      const til = await profilTili(b.kimga);
      const ok = await yubor(u.chat_id, bildirishnomaMatni(b.matn, til), tugma(m(til, "Ochish →"), sayt(til, b.havola || "")));
      return javob({ yuborildi: ok ? 1 : 0 });
    }
    if (tana.turi === "kechki") return javob(await kechkiEslatmalar());
    if (tana.turi === "guruh_kunlik") return javob(await guruhlargaKunlik());
    return javob({ xato: "noma'lum turi" }, 400);
  } catch (e) {
    return javob({ xato: String(e) }, 500);
  }
});
