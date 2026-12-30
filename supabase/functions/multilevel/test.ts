// Ishga tushirish: deno test -A supabase/functions/multilevel/test.ts
// Haqiqiy Postgres (PGlite) + soxta Telegram va AI: tashqariga hech narsa yuborilmaydi.
import { PGlite } from "npm:@electric-sql/pglite@0.3.14";
import { strict as assert } from "node:assert";
import "npm:@anthropic-ai/sdk@1.25.0/helpers/beta/zod";   // oldindan yuklanadi: pastda import dinamik
import "npm:zod@4.1.12";

for (const [k, v] of Object.entries({
  SUPABASE_URL: "http://baza.test", SUPABASE_SERVICE_ROLE_KEY: "x", MULTILEVEL_BOT_TOKEN: "T", ANTHROPIC_API_KEY: "x",
  MULTILEVEL_MODEL: "sinov-modeli", MULTILEVEL_ADMIN: "99", MULTILEVEL_ALOQA: "@yordam", MULTILEVEL_TOLOV: "1", MULTILEVEL_BEPUL_LIMIT: "50",
})) Deno.env.set(k, v);

const pg = new PGlite();
await pg.exec("create role anon; create role authenticated; create role service_role bypassrls;");
const sql = await Deno.readTextFile(new URL("../../multilevel.sql", import.meta.url));
await pg.exec(sql);
await pg.exec(sql);   // qayta ishga tushirsa ham xato bermasin
await pg.exec("set role service_role");

// deno-lint-ignore no-explicit-any
type A = any;
let chiqqan: { metod: string; tana: A }[] = [];
let aiSorov: A = null;
let aiJavob: () => Response = () => ai(natija());
const mez = (ball: number) => ({ ball, izoh: "izoh <b> & belgi" });
const natija = (o: A = {}) => ({
  baholanadi: true, daraja: "B2", mezonlar: { topshiriq: mez(7), mantiq: mez(6), lugat: mez(6), grammatika: mez(5) }, xulosa: "Yaxshi.",
  xatolar: [{ asl: "He go", togri: "He goes", izoh: "-s kerak" }], maslahat: "Mashq qiling.", yaxshilangan: "word ".repeat(1500), ...o,
});
const ai = (n: A, stop = "end_turn") => Response.json({
  id: "msg_1", type: "message", role: "assistant", model: "sinov-modeli", stop_reason: stop, stop_sequence: null,
  content: n ? [{ type: "text", text: JSON.stringify(n) }] : [], usage: { input_tokens: 100, output_tokens: 50 },
});
globalThis.fetch = async (i: A, init?: A) => {
  const req = new Request(i, init);
  const url = new URL(req.url);
  const tana = await req.json().catch(() => ({}));
  if (url.host === "baza.test") {
    const k = Object.keys(tana);
    try {
      const r = await pg.query(`select public.${url.pathname.split("/").pop()}(${k.map((x, j) => `${x} => $${j + 1}`).join(",")}) as r`,
        k.map((x) => x === "p_natija" && tana[x] ? JSON.stringify(tana[x]) : tana[x]));
      return Response.json((r.rows[0] as A).r);
    } catch (e) { return Response.json({ message: String(e) }, { status: 400 }); }
  }
  if (url.host === "api.telegram.org") {
    chiqqan.push({ metod: url.pathname.split("/").pop()!, tana });
    return Response.json({ ok: true, result: { username: "sinov_bot" } });
  }
  if (url.host === "api.anthropic.com") { aiSorov = tana; return aiJavob(); }
  throw new Error("kutilmagan manzil: " + url);
};
let fon: Promise<unknown>[] = [];
(globalThis as A).EdgeRuntime = { waitUntil: (p: Promise<unknown>) => fon.push(p) };
const { ishla } = await import("./index.ts");

await ishla(new Request("http://f/", { method: "GET" }));
const kalit = chiqqan.find((x) => x.metod === "setWebhook")!.tana.secret_token;
let uid = 0;
async function yubor(u: A, k = kalit) {
  chiqqan = [];
  const r = await ishla(new Request("http://f/", { method: "POST", headers: { "x-telegram-bot-api-secret-token": k }, body: JSON.stringify({ update_id: ++uid, ...u }) }));
  await Promise.all(fon); fon = [];
  return r.status;
}
const xabar = (id: number, text: string, q: A = {}) => yubor({ message: { chat: { id, type: "private" }, from: { id, first_name: "Ali" }, text, ...q } });
const bos = (id: number, data: string) => yubor({ callback_query: { id: "c", data, from: { id, first_name: "Ali" }, message: { chat: { id, type: "private" } } } });
const matnlar = () => chiqqan.map((x) => x.tana.text || "").join("\n---\n");
const odam = async (id: number) => (await pg.query("select * from public.ml_foydalanuvchilar where tg_id=$1", [id])).rows[0] as A;
const INSHO = "I think that people should <read> more books & learn. ".repeat(8);
async function tekshirt(id: number) { await bos(id, "tur:insho"); await bos(id, "mavzusiz"); return await xabar(id, INSHO); }

Deno.test({ name: "multilevel", sanitizeOps: false, sanitizeResources: false }, async (t) => {
  await t.step("begona so'rov rad etiladi", async () => assert.equal(await yubor({ message: {} }, "yolg'on"), 401));

  await t.step("to'liq yo'l: topshiriq, matn, natija", async () => {
    await xabar(1, "/start");
    await bos(1, "tur:insho");
    await xabar(1, "Should people read more?");
    await xabar(1, INSHO);
    assert.match(matnlar(), /Taxminiy daraja: B2/);
    assert.match(matnlar(), /24\/40/);
    assert.match(matnlar(), /izoh &lt;b&gt; &amp; belgi/);
    assert.ok(chiqqan.every((x) => (x.tana.text || "").length <= 4096));
    assert.match(aiSorov.messages[0].content, /Should people read more\?/);
    assert.equal(aiSorov.output_config.format.type, "json_schema");
    assert.equal((await odam(1)).bepul, 1);
  });

  await t.step("qisqa matn qoldiqni yemaydi", async () => {
    await bos(1, "tur:insho"); await bos(1, "mavzusiz"); await xabar(1, "Too short");
    assert.match(matnlar(), /juda qisqa/);
    assert.equal((await odam(1)).bepul, 1);
  });

  await t.step("AI xatosi, rad javobi va yaroqsiz matnda qoldiq qaytadi", async () => {
    for (const j of [() => ai(null, "refusal"), () => Response.json({ type: "error", error: { type: "invalid_request_error", message: "x" } }, { status: 400 }), () => ai(natija({ baholanadi: false }))]) {
      aiJavob = j;
      await tekshirt(1);
      assert.match(matnlar(), /hisobingizga qaytdi/);
      assert.equal((await odam(1)).bepul, 1);
    }
    aiJavob = () => ai(natija({ mezonlar: { topshiriq: mez(99), mantiq: mez(6), lugat: mez(6), grammatika: mez(5) } }));
  });

  await t.step("ball chegaralanadi, o'sish ko'rinadi, keyin qoldiq tugaydi", async () => {
    await tekshirt(1);
    assert.match(matnlar(), /27\/40/);
    assert.match(matnlar(), /nisbatan: \+3/);
    await tekshirt(1);
    assert.match(matnlar(), /tugadi/);
  });

  await t.step("to'lov bir marta hisoblanadi, sarflanadi va qaytariladi", async () => {
    await bos(1, "olish:paket");
    assert.equal(chiqqan.find((x) => x.metod === "sendInvoice")!.tana.currency, "XTR");
    await yubor({ pre_checkout_query: { id: "p", currency: "XTR", total_amount: 1, invoice_payload: "paket" } });
    assert.equal(chiqqan[0].tana.ok, false);
    await yubor({ pre_checkout_query: { id: "p", currency: "XTR", total_amount: 200, invoice_payload: "paket" } });
    assert.equal(chiqqan[0].tana.ok, true);
    const tolov = (p: string, y: number, c: string) => xabar(1, "", { text: undefined, successful_payment: { currency: "XTR", total_amount: y, invoice_payload: p, telegram_payment_charge_id: c } });
    await tolov("paket", 200, "ch1"); await tolov("paket", 200, "ch1");
    assert.equal((await odam(1)).paket, 10);
    await tolov("obuna", 350, "ch2");
    await tekshirt(1);
    assert.equal((await odam(1)).obuna_qoldi, 39);   // avval muddatli obuna sarflanadi
    await xabar(1, "/qaytar ch1");
    assert.equal((await odam(1)).paket, 10);          // admin emas
    await xabar(99, "/qaytar ch1");
    assert.equal(chiqqan[0].tana.user_id, 1);
    assert.equal((await odam(1)).paket, 0);
    await xabar(99, "/stat");
    assert.match(matnlar(), /Xaridorlar: 1\nStars: 350/);
  });

  await t.step("bir vaqtda ikkinchi matn va takror update", async () => {
    await xabar(2, "/start"); await bos(2, "tur:xat"); await bos(2, "mavzusiz");
    const boshla = async (u: number) => (await pg.query("select public.ml_boshla(2,$1,'x',50,50) r", [u])).rows[0] as A;
    assert.equal((await boshla(9001)).r.ok, true);
    assert.equal((await boshla(9001)).r.sabab, "takror");
    assert.equal((await boshla(9002)).r.sabab, "band");
    assert.equal((await odam(2)).bepul, 1);
    await pg.query("update public.ml_tekshiruvlar set yaratildi = now() - interval '11 minutes' where update_id = 9001");
    assert.equal((await boshla(9003)).r.ok, true);    // uzilib qolgani qaytarildi, yangisi olindi
    assert.equal((await odam(2)).bepul, 1);
  });

  await t.step("tarix va matnlarni o'chirish", async () => {
    await xabar(1, "/natijalar"); assert.match(matnlar(), /Insho · B2 · 24\/40/);
    await xabar(1, "/ochir");
    const r = (await pg.query("select count(*)::int n from public.ml_tekshiruvlar where tg_id=1 and (matn is not null or natija is not null)")).rows[0] as A;
    assert.equal(r.n, 0);
  });

  await t.step("anon funksiyalarni chaqira olmaydi", async () => {
    await pg.exec("reset role; set role anon");
    await assert.rejects(pg.query("select public.ml_stat()"), /permission denied/);
    await assert.rejects(pg.query("select * from public.ml_tolovlar"), /permission denied/);
    await pg.exec("reset role");
  });
});
