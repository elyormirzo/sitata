// multilevel — Multilevel (CEFR) writing tekshiruvchi Telegram bot. Sitata botidan alohida.
//  GET  → { bot }: webhook va buyruqlar menyusini sozlaydi (joylagandan keyin brauzerda bir marta ochiladi)
//  POST + X-Telegram-Bot-Api-Secret-Token → Telegram xabarlari
// JWT tekshiruvisiz joylanadi (verify_jwt = false). Baza: supabase/multilevel.sql
// Secretlar: MULTILEVEL_BOT_TOKEN, ANTHROPIC_API_KEY, MULTILEVEL_MODEL
//  ixtiyoriy: MULTILEVEL_ADMIN (Telegram ID: /stat, /qaytar), MULTILEVEL_ALOQA (@username, to'lov yordami),
//             MULTILEVEL_TOLOV=1 (sotuvni yoqadi), MULTILEVEL_BEPUL_LIMIT (kuniga jami bepul tekshiruv, 200)
import { createClient } from "npm:@supabase/supabase-js@2.118.0";
import { bahola, jamiBall, MEZONLAR, type Natija, type Turi } from "./baholash.ts";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const TOKEN = Deno.env.get("MULTILEVEL_BOT_TOKEN") || "";
const ADMIN = Number(Deno.env.get("MULTILEVEL_ADMIN") || 0);
const ALOQA = Deno.env.get("MULTILEVEL_ALOQA") || "";
const TOLOV = Deno.env.get("MULTILEVEL_TOLOV") === "1" && !!ALOQA;   // aloqasiz sotuv yo'q: Telegram to'lov yordamini talab qiladi
const BEPUL_LIMIT = Number(Deno.env.get("MULTILEVEL_BEPUL_LIMIT") || 200);

const ENG_KAM_SOZ = 40;
const ENG_KOP_BELGI = 4000;
const PAKETLAR = {
  paket: { nom: "10 ta tekshiruv", tavsif: "Writing tekshiruvi, 10 ta. Muddati cheklanmagan.", yulduz: 200, soni: 10 },
  obuna: { nom: "30 kunlik, 40 ta tekshiruv", tavsif: "30 kun ichida 40 tagacha writing tekshiruvi. Avtomatik uzaymaydi.", yulduz: 350, soni: 40 },
} as const;
type Paket = keyof typeof PAKETLAR;
const paketTop = (x: unknown) => typeof x === "string" && Object.hasOwn(PAKETLAR, x) ? PAKETLAR[x as Paket] : null;

const javob = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const qisqa = (s: string, n: number) => s.length > n ? s.slice(0, n - 1) + "…" : s;
const sozlar = (s: string) => (s.match(/[\p{L}\p{N}]+(?:['’‘-][\p{L}\p{N}]+)*/gu) || []).length;

async function tg(metod: string, tana: Record<string, unknown>) {
  const r = await fetch(`https://api.telegram.org/bot${TOKEN}/${metod}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(tana),
  });
  const j = await r.json().catch(() => ({ ok: false }));
  if (!j.ok) console.error("telegram", metod, j.error_code, j.description);
  return j;
}
async function rpc<T = unknown>(nom: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await db.rpc(nom, args);
  if (error) throw new Error(`${nom}: ${error.message}`);
  return data as T;
}
async function webhookKaliti() {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("multilevel-tg:" + TOKEN));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 48);
}

const yubor = (chat: number, matn: string, tugmalar?: unknown[][]) =>
  tg("sendMessage", { chat_id: chat, text: matn, parse_mode: "HTML", link_preview_options: { is_disabled: true }, ...(tugmalar ? { reply_markup: { inline_keyboard: tugmalar } } : {}) });

// Bo'laklarni Telegram chegarasiga (4096 belgi) sig'adigan xabarlarga yig'adi
async function yuborBolaklab(chat: number, bolaklar: string[], tugmalar?: unknown[][]) {
  const xabarlar: string[] = [];
  for (const b of bolaklar) {
    const oxirgi = xabarlar.at(-1);
    if (oxirgi !== undefined && oxirgi.length + b.length + 2 <= 4000) xabarlar[xabarlar.length - 1] = oxirgi + "\n\n" + b;
    else xabarlar.push(b);
  }
  for (const [i, x] of xabarlar.entries()) await yubor(chat, x, i === xabarlar.length - 1 ? tugmalar : undefined);
}
// Uzun oddiy matnni so'z chegarasida bo'ladi
function kes(s: string, n = 3000) {
  const q: string[] = [];
  while (s.length > n) {
    const i = Math.max(s.lastIndexOf("\n", n), s.lastIndexOf(" ", n));
    const j = i > n / 2 ? i : n;
    q.push(s.slice(0, j)); s = s.slice(j).trimStart();
  }
  return s ? [...q, s] : q;
}

const TUR_TUGMALARI = [[{ text: "✉️ Xat", callback_data: "tur:xat" }, { text: "📝 Insho", callback_data: "tur:insho" }]];
const YANA = [[{ text: "Yana bitta tekshirish", callback_data: "yangi" }]];
const TANISHUV = `Salom! Men ingliz tilidagi xat va inshongizni tekshiraman: taxminiy daraja (B1, B2, C1), asosiy xatolar <b>o'zbekcha tushuntirish bilan</b> va yaxshilangan variant.

Birinchi 2 ta tekshiruv bepul.

Bahoni AI qo'yadi. U taxminiy va <b>rasmiy imtihon natijasi emas</b>. Matningiz baholash uchun AI xizmatiga yuboriladi va botda saqlanadi, /ochir buyrug'i bilan o'chirasiz. Matnga shaxsiy ma'lumot yozmang.

Nimani tekshiramiz?`;

type Odam = { tg_id: number; bepul: number; paket: number; obuna_qoldi: number; obuna_tugaydi: string | null; obuna_faol: boolean; kutilmoqda: "mavzu" | "matn" | null; turi: Turi | null };
type Tarix = { id: number; turi: Turi; daraja: string; ball: number; yaratildi: string }[];

const paketTugmalari = () => Object.entries(PAKETLAR).map(([k, p]) => [{ text: `${p.nom}: ${p.yulduz} ⭐`, callback_data: "olish:" + k }]);
const sotuv = (chat: number, bosh: string) => TOLOV
  ? yubor(chat, bosh + "\n\nTo'plamni tanlang:", paketTugmalari())
  : yubor(chat, bosh + "\n\nPullik to'plamlar hali ochilmagan. Bot hozir sinov bosqichida.");

function qoldiqMatni(f: Odam) {
  const q = [`Bepul: ${f.bepul}`, `To'plam: ${f.paket}`];
  if (f.obuna_faol) q.push(`Obuna: ${f.obuna_qoldi} (${sana(f.obuna_tugaydi!)} gacha)`);
  return "<b>Qolgan tekshiruvlar</b>\n" + q.join("\n");
}
const sana = (s: string) => new Date(Date.parse(s) + 5 * 3600e3).toISOString().slice(0, 10).split("-").reverse().join(".");

function natijaBolaklari(n: Natija, sozSoni: number, oldingi?: { ball: number }) {
  const jami = jamiBall(n);
  const farq = oldingi ? jami - oldingi.ball : 0;
  const osish = oldingi ? `\nOldingi natijaga nisbatan: ${farq > 0 ? "+" + farq : farq === 0 ? "o'zgarmadi" : "−" + -farq}` : "";
  return [
    `<b>Taxminiy daraja: ${esc(n.daraja)}</b>\nBall: ${jami}/40 · ${sozSoni} so'z${osish}`,
    esc(qisqa(n.xulosa, 700)),
    ...(Object.keys(MEZONLAR) as (keyof typeof MEZONLAR)[]).map((k) =>
      `<b>${MEZONLAR[k]}: ${n.mezonlar[k].ball}/10</b>\n${esc(qisqa(n.mezonlar[k].izoh, 500))}`),
    ...n.xatolar.map((x, i) =>
      `${i === 0 ? "<b>Asosiy xatolar</b>\n\n" : ""}${i + 1}. ❌ ${esc(qisqa(x.asl, 300))}\n✅ ${esc(qisqa(x.togri, 300))}\n${esc(qisqa(x.izoh, 400))}`),
    `<b>Keyingi qadam</b>\n${esc(qisqa(n.maslahat, 700))}`,
    ...kes(n.yaxshilangan).map((b, i) => (i === 0 ? "<b>Yaxshilangan variant</b>\n\n" : "") + esc(b)),
    "<i>Bu AI bahosi: taxminiy va norasmiy.</i>",
  ];
}

async function tekshir(chat: number, id: number, turi: Turi, mavzu: string | null, matn: string, sozSoni: number) {
  const xato = (sarf?: { model: string; kirish: number; chiqish: number }) =>
    rpc("ml_yakunla", { p_id: id, p_natija: null, p_daraja: null, p_ball: null, p_model: sarf?.model ?? null, p_kirish: sarf?.kirish ?? null, p_chiqish: sarf?.chiqish ?? null });
  let n: Natija;
  let oldingi: Tarix[number] | undefined;
  try {
    const { natija, sarf } = await bahola(turi, mavzu, matn, sozSoni);
    if (!natija.baholanadi) {
      await xato(sarf);
      await yubor(chat, "Bu matnni baholab bo'lmadi. Ingliz tilida yozilgan to'liq xat yoki insho yuboring. Tekshiruv hisobingizga qaytdi.", YANA);
      return;
    }
    oldingi = (await rpc<Tarix>("ml_tarix", { p_tg: chat })).filter((t) => t.turi === turi).at(-1);
    await rpc("ml_yakunla", { p_id: id, p_natija: natija, p_daraja: natija.daraja, p_ball: jamiBall(natija), p_model: sarf.model, p_kirish: sarf.kirish, p_chiqish: sarf.chiqish });
    n = natija;
  } catch (e) {
    console.error("tekshiruv", id, String(e));
    await xato().catch((x) => console.error("qaytarish", id, String(x)));
    await yubor(chat, "Tekshirishda xatolik bo'ldi. Tekshiruv hisobingizga qaytdi, birozdan keyin qayta yuboring.", YANA);
    return;
  }
  await yuborBolaklab(chat, natijaBolaklari(n, sozSoni, oldingi), YANA);
}

const fonda = (p: Promise<unknown>) => {
  // deno-lint-ignore no-explicit-any
  const er = (globalThis as any).EdgeRuntime;
  const q = p.catch((e) => console.error("fon", String(e)));
  if (er?.waitUntil) er.waitUntil(q);
};

// deno-lint-ignore no-explicit-any
async function yangilanish(u: any) {
  if (u.pre_checkout_query) {
    const q = u.pre_checkout_query;
    const ok = TOLOV && q.currency === "XTR" && q.total_amount === paketTop(q.invoice_payload)?.yulduz;
    await tg("answerPreCheckoutQuery", { pre_checkout_query_id: q.id, ok, ...(ok ? {} : { error_message: "Bu taklif eskirgan. /narx buyrug'ini qayta yuboring." }) });
    return;
  }

  const cb = u.callback_query;
  const msg = cb ? cb.message : u.message;
  if (!msg || msg.chat?.type !== "private") return;
  const chat = msg.chat.id as number;
  const kim = cb ? cb.from : msg.from;
  const f = await rpc<Odam>("ml_foydalanuvchi", {
    p_tg: chat, p_ism: [kim?.first_name, kim?.last_name].filter(Boolean).join(" ").slice(0, 80) || null, p_username: kim?.username || null,
  });

  if (cb) {
    await tg("answerCallbackQuery", { callback_query_id: cb.id });
    const [amal, arg] = String(cb.data || "").split(":");
    if (amal === "yangi") await yubor(chat, "Nimani tekshiramiz?", TUR_TUGMALARI);
    else if (amal === "tur" && (arg === "xat" || arg === "insho")) {
      await rpc("ml_holat", { p_tg: chat, p_kutilmoqda: "mavzu", p_turi: arg, p_mavzu: null });
      await yubor(chat, "Topshiriq matnini (savolni) yuboring. U bo'lsa, baho aniqroq chiqadi.", [[{ text: "Topshiriqsiz davom etish", callback_data: "mavzusiz" }]]);
    } else if (amal === "mavzusiz" && f.turi) {
      await rpc("ml_holat", { p_tg: chat, p_kutilmoqda: "matn", p_turi: f.turi, p_mavzu: null });
      await yubor(chat, `Endi ${f.turi === "xat" ? "xatingizni" : "inshongizni"} bitta xabarda yuboring.`);
    } else if (amal === "olish" && TOLOV) {
      const p = paketTop(arg);
      if (!p) return;
      await tg("sendInvoice", { chat_id: chat, title: p.nom, description: p.tavsif, payload: arg, provider_token: "", currency: "XTR", prices: [{ label: p.nom, amount: p.yulduz }] });
    }
    return;
  }

  if (msg.successful_payment) {
    const t = msg.successful_payment;
    const p = paketTop(t.invoice_payload);
    if (!p) throw new Error("noma'lum paket: " + t.invoice_payload);
    const yangi = await rpc<boolean>("ml_tolov", { p_charge: t.telegram_payment_charge_id, p_tg: chat, p_paket: t.invoice_payload, p_yulduz: t.total_amount, p_soni: p.soni });
    if (yangi) await yubor(chat, `To'lov qabul qilindi: ${p.nom}. Rahmat!\n\nTo'lov raqami:\n<code>${esc(t.telegram_payment_charge_id)}</code>`, YANA);
    return;
  }

  if (typeof msg.text !== "string") {
    await yubor(chat, "Hozircha faqat matn qabul qilinadi. Inshongizni yozib yoki nusxalab yuboring.");
    return;
  }
  const matn = msg.text.trim();

  if (matn.startsWith("/")) {
    const [b, arg] = matn.split(/\s+/);
    const buyruq = b.split("@")[0];
    if (buyruq === "/start") return void await yubor(chat, TANISHUV, TUR_TUGMALARI);
    if (buyruq === "/tekshir") return void await yubor(chat, "Nimani tekshiramiz?", TUR_TUGMALARI);
    if (buyruq === "/narx") return void await sotuv(chat, qoldiqMatni(f));
    if (buyruq === "/natijalar") {
      const t = await rpc<Tarix>("ml_tarix", { p_tg: chat });
      return void await yubor(chat, t.length
        ? "<b>Oxirgi natijalar</b>\n" + t.map((x) => `${sana(x.yaratildi)} · ${x.turi === "xat" ? "Xat" : "Insho"} · ${esc(x.daraja)} · ${x.ball}/40`).join("\n")
        : "Hali natija yo'q.", YANA);
    }
    if (buyruq === "/ochir") {
      await rpc("ml_ochir", { p_tg: chat });
      return void await yubor(chat, "Yuborgan matnlaringiz va tahlillar o'chirildi. Ballar tarixi va qoldiq saqlanadi.");
    }
    if (buyruq === "/paysupport") return void await yubor(chat, ALOQA ? `To'lov bo'yicha yordam: ${esc(ALOQA)}. To'lov raqamini ham yuboring.` : "Bot hozir sinov bosqichida, to'lovlar yoqilmagan.");
    if (ADMIN && chat === ADMIN && buyruq === "/stat") {
      const s = await rpc<Record<string, number>>("ml_stat", {});
      return void await yubor(chat, `Odamlar: ${s.odam}\nTekshirtirgan: ${s.faol}\nTayyor: ${s.tayyor}, xato: ${s.xato}\nTokenlar: ${s.kirish} kirish, ${s.chiqish} chiqish\nXaridorlar: ${s.xaridor}\nStars: ${s.yulduz}`);
    }
    if (ADMIN && chat === ADMIN && buyruq === "/qaytar") {
      const egasi = arg ? await rpc<number | null>("ml_tolov_egasi", { p_charge: arg }) : null;
      if (!egasi) return void await yubor(chat, "Bunday to'lov yo'q yoki qaytarilgan. Yozilishi: /qaytar to'lov_raqami");
      const r = await tg("refundStarPayment", { user_id: egasi, telegram_payment_charge_id: arg });
      if (!r.ok) return void await yubor(chat, "Telegram qaytarmadi: " + esc(String(r.description || "noma'lum xato")));
      await rpc("ml_qaytar", { p_charge: arg });
      return void await yubor(chat, "Stars qaytarildi, qoldiq ayirildi.");
    }
    return void await yubor(chat, "Buyruqlar:\n/tekshir: yangi tekshiruv\n/natijalar: ballar tarixi\n/narx: qoldiq va narxlar\n/ochir: matnlarimni o'chirish\n/paysupport: to'lov yordami");
  }

  if (f.kutilmoqda === "mavzu") {
    await rpc("ml_holat", { p_tg: chat, p_kutilmoqda: "matn", p_turi: f.turi, p_mavzu: matn.slice(0, 1500) });
    await yubor(chat, `Topshiriq qabul qilindi. Endi ${f.turi === "xat" ? "xatingizni" : "inshongizni"} bitta xabarda yuboring.`);
    return;
  }
  if (f.kutilmoqda !== "matn") {
    await yubor(chat, "Avval nimani tekshirishni tanlang, keyin matnni yuboring.", TUR_TUGMALARI);
    return;
  }
  const soni = sozlar(matn);
  if (soni < ENG_KAM_SOZ) return void await yubor(chat, `Matn juda qisqa: ${soni} so'z. Kamida ${ENG_KAM_SOZ} so'z kerak.`);
  if (matn.length > ENG_KOP_BELGI) return void await yubor(chat, `Matn juda uzun. Ko'pi bilan ${ENG_KOP_BELGI} belgi yuboring.`);

  const b = await rpc<{ ok: boolean; sabab?: string; id: number; turi: Turi; mavzu: string | null }>("ml_boshla", {
    p_tg: chat, p_update: u.update_id, p_matn: matn, p_soz: soni, p_bepul_limit: BEPUL_LIMIT,
  });
  if (!b.ok) {
    if (b.sabab === "qoldiq") await sotuv(chat, "Tekshiruvlaringiz tugadi.");
    else if (b.sabab === "band") await yubor(chat, "Oldingi matningiz hali tekshirilmoqda. Natijani kuting.");
    else if (b.sabab === "kunlik") await yubor(chat, "Bir kunlik chegaraga yetdingiz. Ertaga davom eting.");
    else if (b.sabab === "bepul_limit") await yubor(chat, "Bugungi bepul tekshiruvlar tugadi. Ertaga qayta yuboring, bepul tekshiruvingiz saqlanib qoladi.");
    return;
  }
  await yubor(chat, "Tekshiryapman. Odatda bir-ikki daqiqa ichida javob beraman.");
  fonda(tekshir(chat, b.id, b.turi, b.mavzu, matn, soni));
}

let sozlangan: string | null = null;
async function sozla() {
  if (sozlangan) return sozlangan;
  const w = await tg("setWebhook", {
    url: Deno.env.get("SUPABASE_URL") + "/functions/v1/multilevel", secret_token: await webhookKaliti(),
    allowed_updates: ["message", "callback_query", "pre_checkout_query"],
  });
  const c = await tg("setMyCommands", { commands: [
    { command: "tekshir", description: "Yangi tekshiruv" },
    { command: "natijalar", description: "Ballar tarixi" },
    { command: "narx", description: "Qoldiq va narxlar" },
    { command: "ochir", description: "Matnlarimni o'chirish" },
    { command: "paysupport", description: "To'lov yordami" },
  ] });
  const me = await tg("getMe", {});
  if (!w.ok || !c.ok || !me.ok) throw new Error("webhook sozlanmadi");
  return sozlangan = me.result.username as string;
}

export async function ishla(req: Request) {
  try {
    if (!TOKEN) return javob({ xato: "MULTILEVEL_BOT_TOKEN sozlanmagan" }, 503);
    if (req.method === "GET") return javob({ bot: await sozla() });
    if (req.method !== "POST" || req.headers.get("x-telegram-bot-api-secret-token") !== await webhookKaliti()) return javob({ xato: "ruxsat yo'q" }, 401);
    await yangilanish(await req.json());
    return javob({ ok: true });
  } catch (e) {
    // 500 → Telegram xabarni qayta yuboradi (to'lov yo'qolmaydi; ml_* funksiyalari takrorga chidamli)
    console.error("multilevel", String(e));
    return javob({ xato: "ichki xato" }, 500);
  }
}
if (import.meta.main) Deno.serve(ishla);
