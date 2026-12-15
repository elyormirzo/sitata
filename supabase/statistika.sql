-- «sitata.uz» — STATISTIKA: tashriflar va admin paneli (#admin → 📊 Statistika). «statistika» migratsiyasi.
-- tashriflar — kuniga har mehmon (brauzerdagi tasodifiy id, shaxsiy ma'lumot emas) va bo'lim bo'yicha bitta qator.
-- Sayt: js/statistika.js (tashrif_yoz), muallif sahifalari: muallif/kun.js. Panel: statistika(p_kun) — faqat adminlar.
create table if not exists public.tashriflar (
  kun        date not null default (now() at time zone 'Asia/Tashkent')::date,
  mehmon     text not null,
  bolim      text not null,
  til        text,
  manba      text,
  profil_id  uuid references public.profillar on delete set null,
  soni       int not null default 1,
  birinchi   timestamptz not null default now(),
  primary key (kun, mehmon, bolim)
);
create index if not exists tashriflar_mehmon on public.tashriflar (mehmon, kun);
alter table public.tashriflar enable row level security;   -- to'g'ridan-to'g'ri o'qish/yozish yo'q, faqat funksiyalar orqali
revoke all on public.tashriflar from anon, authenticated;

create or replace function public.tashrif_yoz(p_mehmon text, p_bolim text, p_til text default null, p_manba text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare v_profil uuid;
begin
  if p_mehmon !~ '^[a-z0-9]{12,32}$' or p_bolim !~ '^[a-z0-9_-]{1,24}$' then return; end if;
  select id into v_profil from public.profillar where id = auth.uid();
  insert into public.tashriflar (mehmon, bolim, til, manba, profil_id)
    values (p_mehmon, p_bolim, case when p_til in ('uz', 'ru', 'en') then p_til end,
            case when p_manba ~ '^[a-z0-9.-]{1,40}$' then p_manba end, v_profil)
  on conflict (kun, mehmon, bolim) do update
    set soni = least(public.tashriflar.soni + 1, 1000),
        profil_id = coalesce(public.tashriflar.profil_id, excluded.profil_id);
  -- 400 kundan eski yozuvlar vaqti-vaqti bilan tozalanadi
  if random() < 0.002 then delete from public.tashriflar where kun < (now() at time zone 'Asia/Tashkent')::date - 400; end if;
end $$;
revoke execute on function public.tashrif_yoz(text, text, text, text) from public;
grant execute on function public.tashrif_yoz(text, text, text, text) to anon, authenticated;

-- Admin paneli uchun yig'ma: p_kun kunlik qatorlar; bo'limlar, tillar — oxirgi 7 kun; manbalar — 30 kun
create or replace function public.statistika(p_kun int default 30) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare bugun date := (now() at time zone 'Asia/Tashkent')::date; d0 date; r jsonb;
begin
  if not exists (select 1 from public.adminlar where user_id = auth.uid()) then raise exception 'ruxsat yo''q'; end if;
  d0 := bugun - least(greatest(p_kun, 7), 180) + 1;
  with
  ilk as (select mehmon, min(kun) k from public.tashriflar group by mehmon),
  kunlar as (select generate_series(d0, bugun, interval '1 day')::date kun),
  t as (select kun, count(distinct mehmon) mehmonlar, count(distinct profil_id) profillar, sum(soni) korishlar from public.tashriflar where kun >= d0 group by kun),
  y as (select k kun, count(*) yangi from ilk where k >= d0 group by k),
  p as (select (yaratilgan at time zone 'Asia/Tashkent')::date kun, count(*) n from public.profillar where yaratilgan >= d0 group by 1),
  o as (select (vaqt at time zone 'Asia/Tashkent')::date kun, count(*) n from public.oyinlar where vaqt >= d0 group by 1),
  v as (select (vaqt at time zone 'Asia/Tashkent')::date kun, count(*) n from public.viktorina_natijalari where vaqt >= d0 group by 1),
  j as (select (yaratildi at time zone 'Asia/Tashkent')::date kun, count(*) filter (where not bot) odam, count(*) filter (where bot) bot
        from public.janglar where yaratildi >= d0 and holat = 'tugadi' group by 1),
  n as (select (yaratilgan at time zone 'Asia/Tashkent')::date kun, count(*) n from public.duellar where yaratilgan >= d0 group by 1),
  g as (select (vaqt at time zone 'Asia/Tashkent')::date kun, count(*) n from public.tg_guruh_javoblari where vaqt >= d0 group by 1),
  -- Qaytish: 8–37 kun oldin birinchi marta kelganlardan keyingi 7 kun ichida qaytganlar ulushi
  koh as (select i.mehmon, i.k from ilk i where i.k between bugun - 37 and bugun - 8),
  qayt as (select count(*) jami, count(*) filter (where exists (select 1 from public.tashriflar x where x.mehmon = koh.mehmon and x.kun between koh.k + 1 and koh.k + 7)) qaytdi from koh)
  select jsonb_build_object(
    'kunlik', (select jsonb_agg(jsonb_build_object('kun', k.kun, 'mehmonlar', coalesce(t.mehmonlar, 0), 'profillar', coalesce(t.profillar, 0),
                 'korishlar', coalesce(t.korishlar, 0), 'yangi', coalesce(y.yangi, 0), 'yangi_profillar', coalesce(p.n, 0),
                 'kim_aytgan', coalesce(o.n, 0), 'viktorina', coalesce(v.n, 0), 'duel', coalesce(j.odam, 0), 'bot_duel', coalesce(j.bot, 0),
                 'navbatli_duel', coalesce(n.n, 0), 'tg_javoblar', coalesce(g.n, 0)) order by k.kun)
               from kunlar k left join t using (kun) left join y using (kun) left join p using (kun) left join o using (kun)
               left join v using (kun) left join j using (kun) left join n using (kun) left join g using (kun)),
    'davr', jsonb_build_object(
      'bugun', (select count(distinct mehmon) from public.tashriflar where kun = bugun),
      'hafta', (select count(distinct mehmon) from public.tashriflar where kun > bugun - 7),
      'oy', (select count(distinct mehmon) from public.tashriflar where kun > bugun - 30),
      'hafta_profil', (select count(distinct profil_id) from public.tashriflar where kun > bugun - 7)),
    'qaytish', (select jsonb_build_object('jami', jami, 'qaytdi', qaytdi) from qayt),
    'bolimlar', (select coalesce(jsonb_agg(jsonb_build_object('bolim', bolim, 'mehmonlar', m, 'korishlar', k) order by m desc), '[]') from
                  (select bolim, count(distinct mehmon) m, sum(soni) k from public.tashriflar where kun > bugun - 7 and bolim <> '_kirish' group by bolim) s),
    'manbalar', (select coalesce(jsonb_agg(jsonb_build_object('manba', manba, 'mehmonlar', m) order by m desc), '[]') from
                  (select coalesce(manba, 'togri') manba, count(distinct mehmon) m from public.tashriflar where kun > bugun - 30 and bolim = '_kirish' group by 1) s),
    'tillar', (select coalesce(jsonb_object_agg(coalesce(til, '?'), m), '{}') from
                  (select til, count(distinct mehmon) m from public.tashriflar where kun > bugun - 7 and bolim = '_kirish' group by til) s),
    'jami', jsonb_build_object(
      'profillar', (select count(*) from public.profillar),
      'push', (select count(*) from public.push_obunalar),
      'telegram', (select count(*) from public.telegram_ulanishlar),
      'tg_guruhlar', (select count(*) from public.tg_guruhlar where faol),
      'javon', (select count(*) from public.kitob_javoni),
      'kitobdoshlik', (select count(*) from public.kitobdoshlar where holat = 'qabul'),
      'guruhlar', (select count(*) from public.guruhlar))
  ) into r;
  return r;
end $$;
revoke execute on function public.statistika(int) from public, anon;
grant execute on function public.statistika(int) to authenticated;
