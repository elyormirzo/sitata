-- «sitata.uz» — qayta ishlangan kitob matni («kitob_matni» migratsiyasi sifatida qo'llangan).
-- PDF (matnli yoki skanerlangan, shu jumladan suratlardan yig'ilgan) yuklangach, brauzer uni sahifama-sahifa
-- «qulay o'qish» formatiga o'giradi: matnli PDF — PDF ichidagi matndan, skaner — Tesseract.js (OCR) bilan.
-- Natija shu jadvalga yoziladi: kitob keyingi safar istalgan qurilmada darrov matn ko'rinishida ochiladi.
-- bloklar: [{ "t": "p" | "h", "m": "matn" }, ...] — xatboshilar va sarlavhalar.
-- fayl_yoli — qaysi faylga tegishli (fayl almashtirilsa, eski matn ko'rinmaydi).
-- Ko'rish: kitob egasi yoki shu fayl biriktirilgan «birga o'qish» a'zosi (kitob_fayliga_ruxsat). Yozish — faqat egasi.

create table if not exists public.kitob_matni (
  kitob_id bigint not null references public.kitob_javoni(id) on delete cascade,
  fayl_yoli text not null,
  sahifa integer not null check (sahifa between 1 and 20000),
  bloklar jsonb not null check (jsonb_typeof(bloklar) = 'array' and pg_column_size(bloklar) < 150000),
  usul text not null check (usul in ('pdf', 'ocr', 'matn')),
  yaratilgan timestamptz not null default now(),
  primary key (kitob_id, sahifa)
);
alter table public.kitob_matni enable row level security;

create policy "kitob matni: egasi yoki birga o'quvchi ko'radi" on public.kitob_matni for select to authenticated
  using (exists (select 1 from public.kitob_javoni j where j.id = kitob_matni.kitob_id and j.fayl_yoli = kitob_matni.fayl_yoli
    and (j.profil_id = (select auth.uid()) or public.kitob_fayliga_ruxsat(j.fayl_yoli))));
create policy "kitob matni: egasi yozadi" on public.kitob_matni for insert to authenticated
  with check (exists (select 1 from public.kitob_javoni j where j.id = kitob_matni.kitob_id and j.fayl_yoli = kitob_matni.fayl_yoli and j.profil_id = (select auth.uid())));
create policy "kitob matni: egasi yangilaydi" on public.kitob_matni for update to authenticated
  using (exists (select 1 from public.kitob_javoni j where j.id = kitob_matni.kitob_id and j.profil_id = (select auth.uid())))
  with check (exists (select 1 from public.kitob_javoni j where j.id = kitob_matni.kitob_id and j.fayl_yoli = kitob_matni.fayl_yoli and j.profil_id = (select auth.uid())));
create policy "kitob matni: egasi o'chiradi" on public.kitob_matni for delete to authenticated
  using (exists (select 1 from public.kitob_javoni j where j.id = kitob_matni.kitob_id and j.profil_id = (select auth.uid())));

grant select, insert, update, delete on public.kitob_matni to authenticated;
