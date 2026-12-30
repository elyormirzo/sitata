-- ===== MULTILEVEL WRITING BOTI («multilevel» server funksiyasi) =====
-- Saytdan alohida bot: insho yuboriladi, AI taxminiy daraja va o'zbekcha tahlil qaytaradi.
-- Jadvallarga faqat server funksiyasi (service_role) kiradi, u ham faqat quyidagi ml_* funksiyalar orqali.
-- ml_foydalanuvchilar — qoldiqlar (bepul / paket / obuna) va suhbat holati
-- ml_tekshiruvlar     — har bir insho; holat: jarayonda → tayyor | xato (xatoda qoldiq qaytadi)
-- ml_tolovlar         — Telegram Stars to'lovlari (charge_id bir marta hisoblanadi)

create table if not exists public.ml_foydalanuvchilar (
  tg_id         bigint primary key,
  ism           text,
  username      text,
  bepul         int not null default 2 check (bepul >= 0),
  paket         int not null default 0 check (paket >= 0),
  obuna_qoldi   int not null default 0 check (obuna_qoldi >= 0),
  obuna_tugaydi timestamptz,
  kutilmoqda    text check (kutilmoqda in ('mavzu', 'matn')),
  turi          text check (turi in ('xat', 'insho')),
  mavzu         text,
  yaratildi     timestamptz not null default now()
);

create table if not exists public.ml_tekshiruvlar (
  id           bigint generated always as identity primary key,
  tg_id        bigint not null references public.ml_foydalanuvchilar(tg_id) on delete cascade,
  update_id    bigint not null unique,
  turi         text not null,
  mavzu        text,
  matn         text,
  soz_soni     int not null,
  manba        text not null check (manba in ('bepul', 'paket', 'obuna')),
  holat        text not null default 'jarayonda' check (holat in ('jarayonda', 'tayyor', 'xato')),
  daraja       text,
  ball         int,
  natija       jsonb,
  model        text,
  kirish_token int,
  chiqish_token int,
  yaratildi    timestamptz not null default now()
);
create index if not exists ml_tekshiruvlar_tg on public.ml_tekshiruvlar (tg_id, yaratildi desc);
create index if not exists ml_tekshiruvlar_vaqt on public.ml_tekshiruvlar (yaratildi);

create table if not exists public.ml_tolovlar (
  charge_id  text primary key,
  tg_id      bigint not null references public.ml_foydalanuvchilar(tg_id) on delete cascade,
  paket      text not null check (paket in ('paket', 'obuna')),
  yulduz     int not null,
  soni       int not null,
  qaytarildi boolean not null default false,
  yaratildi  timestamptz not null default now()
);

alter table public.ml_foydalanuvchilar enable row level security;
alter table public.ml_tekshiruvlar enable row level security;
alter table public.ml_tolovlar enable row level security;
revoke all on public.ml_foydalanuvchilar, public.ml_tekshiruvlar, public.ml_tolovlar from anon, authenticated;
grant select, insert, update, delete on public.ml_foydalanuvchilar, public.ml_tekshiruvlar, public.ml_tolovlar to service_role;

-- Foydalanuvchini yaratadi/yangilaydi va holatini qaytaradi
create or replace function public.ml_foydalanuvchi(p_tg bigint, p_ism text, p_username text)
returns jsonb language sql set search_path to '' as $$
  insert into public.ml_foydalanuvchilar as f (tg_id, ism, username) values (p_tg, p_ism, p_username)
  on conflict (tg_id) do update set ism = excluded.ism, username = excluded.username
  returning to_jsonb(f) || jsonb_build_object('obuna_faol', coalesce(f.obuna_tugaydi > now(), false));
$$;

create or replace function public.ml_holat(p_tg bigint, p_kutilmoqda text, p_turi text, p_mavzu text)
returns void language sql set search_path to '' as $$
  update public.ml_foydalanuvchilar set kutilmoqda = p_kutilmoqda, turi = p_turi, mavzu = p_mavzu where tg_id = p_tg;
$$;

-- Tekshiruv natijasini yozadi. p_natija null bo'lsa — xato: sarflangan qoldiq qaytariladi. Takror chaqiruv ta'sir qilmaydi.
create or replace function public.ml_yakunla(
  p_id bigint, p_natija jsonb, p_daraja text, p_ball int, p_model text, p_kirish int, p_chiqish int)
returns boolean language plpgsql set search_path to '' as $$
declare t public.ml_tekshiruvlar;
begin
  update public.ml_tekshiruvlar set
    holat = case when p_natija is null then 'xato' else 'tayyor' end,
    natija = p_natija, daraja = p_daraja, ball = p_ball, model = p_model,
    kirish_token = p_kirish, chiqish_token = p_chiqish
  where id = p_id and holat = 'jarayonda' returning * into t;
  if not found then return false; end if;
  if p_natija is null then
    update public.ml_foydalanuvchilar set
      bepul       = bepul       + (t.manba = 'bepul')::int,
      paket       = paket       + (t.manba = 'paket')::int,
      obuna_qoldi = obuna_qoldi + (t.manba = 'obuna')::int
    where tg_id = t.tg_id;
  end if;
  return true;
end $$;

-- Tekshiruvni boshlaydi: qoldiqdan bittasini band qiladi. Tartib: obuna → bepul → paket.
-- sabab: takror | band | kunlik | bepul_limit | qoldiq
create or replace function public.ml_boshla(p_tg bigint, p_update bigint, p_matn text, p_soz int, p_bepul_limit int)
returns jsonb language plpgsql set search_path to '' as $$
declare f public.ml_foydalanuvchilar; m text; yangi bigint; r record;
begin
  -- qulf: bir foydalanuvchining ikki xabari qoldiqni ikki marta ishlatmasin
  select * into f from public.ml_foydalanuvchilar where tg_id = p_tg for update;
  if not found or f.turi is null then return jsonb_build_object('ok', false, 'sabab', 'holat'); end if;
  if exists (select 1 from public.ml_tekshiruvlar where update_id = p_update) then
    return jsonb_build_object('ok', false, 'sabab', 'takror');
  end if;
  -- server uzilib, yarim yo'lda qolgan tekshiruvlar: qoldiq qaytadi
  for r in select id from public.ml_tekshiruvlar
           where tg_id = p_tg and holat = 'jarayonda' and yaratildi < now() - interval '10 minutes' loop
    perform public.ml_yakunla(r.id, null, null, null, null, null, null);
  end loop;
  if exists (select 1 from public.ml_tekshiruvlar where tg_id = p_tg and holat = 'jarayonda') then
    return jsonb_build_object('ok', false, 'sabab', 'band');
  end if;
  -- xato bilan tugaganlari ham sanaladi: ma'nosiz matn yuborib AI xarajatini oshirib bo'lmasin
  if (select count(*) from public.ml_tekshiruvlar where tg_id = p_tg and yaratildi > now() - interval '1 day') >= 15 then
    return jsonb_build_object('ok', false, 'sabab', 'kunlik');
  end if;

  select * into f from public.ml_foydalanuvchilar where tg_id = p_tg;
  m := case when f.obuna_tugaydi > now() and f.obuna_qoldi > 0 then 'obuna'
            when f.bepul > 0 then 'bepul'
            when f.paket > 0 then 'paket' end;
  if m is null then return jsonb_build_object('ok', false, 'sabab', 'qoldiq'); end if;
  if m = 'bepul' and (select count(*) from public.ml_tekshiruvlar
                      where manba = 'bepul' and yaratildi > now() - interval '1 day') >= p_bepul_limit then
    return jsonb_build_object('ok', false, 'sabab', 'bepul_limit');
  end if;

  insert into public.ml_tekshiruvlar (tg_id, update_id, turi, mavzu, matn, soz_soni, manba)
  values (p_tg, p_update, f.turi, f.mavzu, p_matn, p_soz, m) returning id into yangi;
  update public.ml_foydalanuvchilar set
    bepul       = bepul       - (m = 'bepul')::int,
    paket       = paket       - (m = 'paket')::int,
    obuna_qoldi = obuna_qoldi - (m = 'obuna')::int,
    kutilmoqda  = null
  where tg_id = p_tg;
  return jsonb_build_object('ok', true, 'id', yangi, 'turi', f.turi, 'mavzu', f.mavzu);
end $$;

-- To'lovni hisoblaydi; Telegram xabarni qayta yuborsa — false va qoldiq o'zgarmaydi
create or replace function public.ml_tolov(p_charge text, p_tg bigint, p_paket text, p_yulduz int, p_soni int)
returns boolean language plpgsql set search_path to '' as $$
begin
  insert into public.ml_tolovlar (charge_id, tg_id, paket, yulduz, soni)
  values (p_charge, p_tg, p_paket, p_yulduz, p_soni) on conflict (charge_id) do nothing;
  if not found then return false; end if;
  if p_paket = 'paket' then
    update public.ml_foydalanuvchilar set paket = paket + p_soni where tg_id = p_tg;
  else
    update public.ml_foydalanuvchilar set
      obuna_qoldi   = case when obuna_tugaydi > now() then obuna_qoldi else 0 end + p_soni,
      obuna_tugaydi = greatest(coalesce(obuna_tugaydi, now()), now()) + interval '30 days'
    where tg_id = p_tg;
  end if;
  return true;
end $$;

-- Stars qaytarilgach qoldiqni ayiradi (ishlatib bo'lingani minusga tushmaydi)
create or replace function public.ml_qaytar(p_charge text)
returns boolean language plpgsql set search_path to '' as $$
declare t public.ml_tolovlar;
begin
  update public.ml_tolovlar set qaytarildi = true where charge_id = p_charge and not qaytarildi returning * into t;
  if not found then return false; end if;
  update public.ml_foydalanuvchilar set
    paket         = case when t.paket = 'paket' then greatest(paket - t.soni, 0) else paket end,
    obuna_qoldi   = case when t.paket = 'obuna' then greatest(obuna_qoldi - t.soni, 0) else obuna_qoldi end,
    obuna_tugaydi = case when t.paket = 'obuna' then obuna_tugaydi - interval '30 days' else obuna_tugaydi end
  where tg_id = t.tg_id;
  return true;
end $$;

create or replace function public.ml_tolov_egasi(p_charge text)
returns bigint language sql stable set search_path to '' as $$
  select tg_id from public.ml_tolovlar where charge_id = p_charge and not qaytarildi;
$$;

-- Oxirgi 10 natija, eskisidan yangisiga
create or replace function public.ml_tarix(p_tg bigint)
returns jsonb language sql stable set search_path to '' as $$
  select coalesce(jsonb_agg(to_jsonb(x) order by x.id), '[]'::jsonb) from (
    select id, turi, daraja, ball, soz_soni, yaratildi from public.ml_tekshiruvlar
    where tg_id = p_tg and holat = 'tayyor' order by id desc limit 10) x;
$$;

-- Foydalanuvchi matnlarini o'chiradi (ball va to'lov hisobi qoladi)
create or replace function public.ml_ochir(p_tg bigint)
returns void language sql set search_path to '' as $$
  update public.ml_tekshiruvlar set matn = null, mavzu = null, natija = null where tg_id = p_tg and holat <> 'jarayonda';
  update public.ml_foydalanuvchilar set mavzu = null, turi = null, kutilmoqda = null where tg_id = p_tg;
$$;

create or replace function public.ml_stat()
returns jsonb language sql stable set search_path to '' as $$
  select jsonb_build_object(
    'odam',    (select count(*) from public.ml_foydalanuvchilar),
    'faol',    (select count(distinct tg_id) from public.ml_tekshiruvlar where holat = 'tayyor'),
    'tayyor',  (select count(*) from public.ml_tekshiruvlar where holat = 'tayyor'),
    'xato',    (select count(*) from public.ml_tekshiruvlar where holat = 'xato'),
    'kirish',  (select coalesce(sum(kirish_token), 0) from public.ml_tekshiruvlar),
    'chiqish', (select coalesce(sum(chiqish_token), 0) from public.ml_tekshiruvlar),
    'xaridor', (select count(distinct tg_id) from public.ml_tolovlar where not qaytarildi),
    'yulduz',  (select coalesce(sum(yulduz), 0) from public.ml_tolovlar where not qaytarildi));
$$;

do $$ declare f regprocedure; begin
  for f in select p.oid::regprocedure from pg_catalog.pg_proc p
           where p.pronamespace = 'public'::regnamespace and p.proname like 'ml\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to service_role', f);
  end loop;
end $$;
