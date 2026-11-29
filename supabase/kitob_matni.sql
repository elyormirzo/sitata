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

-- ===== O'quvchi belgilari («oqish_belgilari» migratsiyasi) =====
-- Kitobda belgilangan joylar — telefon va kompyuterda bir xil. Faqat egasi ko'radi va o'zgartiradi.
-- kitob_kalit: "sitataBelgilar:<kitob id>:<fayl yo'li>"; malumot: { s: [xatbosh bo'laklari] | cfi: EPUB joyi, m: matn, n: bet, v: vaqt }.
create table if not exists public.oqish_belgilari (
  profil_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kitob_kalit text not null check (length(kitob_kalit) between 1 and 300),
  belgi_id text not null check (length(belgi_id) between 1 and 40),
  malumot jsonb not null check (jsonb_typeof(malumot) = 'object' and pg_column_size(malumot) < 20000),
  vaqt timestamptz not null default now(),
  primary key (profil_id, kitob_kalit, belgi_id)
);
alter table public.oqish_belgilari enable row level security;
create policy "belgilar: o'zi ko'radi" on public.oqish_belgilari for select to authenticated using (profil_id = (select auth.uid()));
create policy "belgilar: o'zi qo'shadi" on public.oqish_belgilari for insert to authenticated
  with check (profil_id = (select auth.uid()) and (select count(*) from public.oqish_belgilari b where b.profil_id = (select auth.uid())) < 5000);
create policy "belgilar: o'zi yangilaydi" on public.oqish_belgilari for update to authenticated using (profil_id = (select auth.uid())) with check (profil_id = (select auth.uid()));
create policy "belgilar: o'zi o'chiradi" on public.oqish_belgilari for delete to authenticated using (profil_id = (select auth.uid()));
grant select, insert, update, delete on public.oqish_belgilari to authenticated;
