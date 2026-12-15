
-- ===== «duel_navbatli_hammaga» migratsiyasi =====
-- Navbatli duelga istalgan kitobxonni chaqirish mumkin (avval — faqat kitobdoshlar).
-- Spamga qarshi: jami kutilayotgan chaqiruvlar < 10 (kutilayotgan_duellarim), bitta odamga < 2 (shu_raqibga_kutilayotgan).
create or replace function public.shu_raqibga_kutilayotgan(p_raqib uuid) returns int
language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.duellar where chaqiruvchi = auth.uid() and raqib = p_raqib and holat = 'kutmoqda';
$$;
revoke execute on function public.shu_raqibga_kutilayotgan(uuid) from public, anon;
grant execute on function public.shu_raqibga_kutilayotgan(uuid) to authenticated;
drop policy if exists "kitobdoshni chaqiradi" on public.duellar;
create policy "istalgan kitobxonni chaqiradi" on public.duellar for insert to authenticated
  with check (chaqiruvchi = (select auth.uid()) and raqib <> (select auth.uid())
    and exists (select 1 from public.profillar p where p.id = raqib)
    and public.kutilayotgan_duellarim() < 10 and public.shu_raqibga_kutilayotgan(raqib) < 2);
