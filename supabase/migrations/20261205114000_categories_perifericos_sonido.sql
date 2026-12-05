-- La tienda separa Accesorios en Periféricos, Sonido y Accesorios.
-- Orden visual: ... monitores, periféricos, sonido, accesorios, kits.
insert into public.categories (slug, label, image_url, sort_order) values
  ('perifericos', 'Periféricos', '/categorias/perifericos.webp', 10),
  ('sonido',      'Sonido',      '/categorias/sonido.webp',      11)
on conflict (slug) do update
  set label = excluded.label,
      image_url = excluded.image_url,
      sort_order = excluded.sort_order;

update public.categories set sort_order = 12 where slug = 'accesorios';
update public.categories set sort_order = 13 where slug = 'kits';
-- Sin arte propio para "Accesorios": la tienda muestra la etiqueta como fallback.
update public.categories set image_url = null where slug = 'accesorios';
