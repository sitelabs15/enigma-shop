-- Categorías que ya existían en la tienda pero faltaban en la base:
-- monitores y accesorios (ambas vienen de CVA). Kits se recorre al final
-- para respetar el orden visual de la tienda.
insert into public.categories (slug, label, image_url, sort_order) values
  ('monitores',  'Monitores',  null, 9),
  ('accesorios', 'Accesorios', null, 10)
on conflict (slug) do update
  set label = excluded.label,
      sort_order = excluded.sort_order;

update public.categories set sort_order = 11 where slug = 'kits';
