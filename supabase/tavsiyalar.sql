-- O'ng ustundagi «Tavsiya etiladigan kitobdoshlar» (js/tavsiyalar.js).
-- Saralash: umumiy kitobdoshlar, javondagi bir xil kitoblar, so'nggi 14 kundagi faollik, javon hajmi, rasm borligi.
-- Kirmagan foydalanuvchiga — eng faol kitobxonlar. Faqat sanoqlar qaytadi (kim bilan do'st ekani oshkor qilinmaydi).
create or replace function public.kitobdosh_tavsiyalari(p_soni int default 5)
returns table (id uuid, kod text, ism text, taxallus text, rasm text, bio text, umumiy_dost int, umumiy_kitob int, oqigan int)
language sql stable security definer set search_path = public as $$
  with men as (select auth.uid() as uid),
  dostlarim as (
    select case when k.kimdan = men.uid then k.kimga else k.kimdan end as pid
    from kitobdoshlar k, men where k.holat = 'qabul' and men.uid in (k.kimdan, k.kimga)
  ),
  bogliq as (   -- har qanday holatdagi (taklif ham) bog'lanishlar — tavsiya qilinmaydi
    select case when k.kimdan = men.uid then k.kimga else k.kimdan end as pid
    from kitobdoshlar k, men where men.uid in (k.kimdan, k.kimga)
  ),
  mening_kitoblarim as (
    select distinct lower(trim(kitob)) as k from kitob_javoni, men where profil_id = men.uid
  ),
  nomzodlar as (
    select p.id, p.kod, p.ism, p.taxallus, p.rasm, p.bio,
      (select count(*) from kitobdoshlar k join dostlarim d on d.pid = case when k.kimdan = p.id then k.kimga else k.kimdan end
         where k.holat = 'qabul' and p.id in (k.kimdan, k.kimga))::int as umumiy_dost,
      (select count(distinct lower(trim(j.kitob))) from kitob_javoni j join mening_kitoblarim mk on mk.k = lower(trim(j.kitob))
         where j.profil_id = p.id)::int as umumiy_kitob,
      (select count(*) from kitob_javoni j where j.profil_id = p.id and j.holat = 'oqidim')::int as oqigan,
      (select count(*) from kitob_javoni j where j.profil_id = p.id)::int as javon,
      (select count(*) from faollik f where f.profil_id = p.id and f.vaqt > now() - interval '14 days')::int as faol
    from profillar p, men
    where p.id is distinct from men.uid
      and p.id not in (select pid from bogliq)
      and coalesce(p.ism, '') <> ''
  )
  select n.id, n.kod, n.ism, n.taxallus, n.rasm, left(n.bio, 140), n.umumiy_dost, n.umumiy_kitob, n.oqigan
  from nomzodlar n
  order by n.umumiy_dost * 10 + n.umumiy_kitob * 4 + least(n.faol, 10) + least(n.javon, 10) + (n.rasm is not null)::int * 2 desc,
           n.id
  limit greatest(1, least(coalesce(p_soni, 5), 10));
$$;
revoke all on function public.kitobdosh_tavsiyalari(int) from public;
grant execute on function public.kitobdosh_tavsiyalari(int) to anon, authenticated;
