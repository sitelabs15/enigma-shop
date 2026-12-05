-- Añade campos que la tienda necesita para mapear productos desde Supabase.
grant select (cva_group) on public.products to anon, authenticated;

create or replace view public.products_public
with (security_invoker = true) as
select
  p.id,
  p.source,
  p.product_type,
  p.sku,
  p.name,
  p.brand,
  p.category_slug,
  coalesce(p.price_override, p.price_mxn)                       as price,
  p.original_price,
  greatest(coalesce(p.stock_override, p.stock_raw + p.stock_central - p.stock_sold), 0) as stock,
  coalesce(p.stock_override, p.stock_raw + p.stock_central - p.stock_sold) > 0         as in_stock,
  p.warranty,
  p.image_url,
  p.is_promotion,
  p.discount_label,
  p.is_featured,
  p.requires_shipping,
  p.updated_at,
  p.cva_group,
  p.stock_central
from public.products p
where p.is_active
  and not p.is_hidden;

grant select on public.products_public to anon, authenticated;
