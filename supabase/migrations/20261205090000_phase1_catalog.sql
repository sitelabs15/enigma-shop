-- ============================================================================
-- Fase 1 — Catálogo CVA en Supabase
-- Idempotente: se puede pegar varias veces en el SQL Editor sin romper nada.
-- ============================================================================

create extension if not exists pg_trgm with schema extensions;
create extension if not exists unaccent with schema extensions;

-- ────────────────────────────────────────────────
-- Categorías
-- ────────────────────────────────────────────────
create table if not exists public.categories (
  slug       text primary key,
  label      text not null,
  image_url  text,
  sort_order integer not null default 0,
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);

insert into public.categories (slug, label, image_url, sort_order) values
  ('procesadores',      'Procesadores',      '/categorias/procesadores.webp',      1),
  ('tarjetas-de-video', 'Tarjetas de video', '/categorias/tarjetas-de-video.webp', 2),
  ('tarjetas-madre',    'Tarjetas madre',    '/categorias/tarjetas-madre.webp',    3),
  ('memoria-ram',       'Memoria RAM',       '/categorias/memoria-ram.webp',       4),
  ('almacenamiento',    'Almacenamiento',    '/categorias/almacenamiento.webp',    5),
  ('fuentes-de-poder',  'Fuentes de poder',  '/categorias/fuentes-de-poder.webp',  6),
  ('gabinetes',         'Gabinetes',         '/categorias/gabinetes.webp',         7),
  ('enfriamiento',      'Enfriamiento',      '/categorias/enfriamiento.webp',      8),
  ('kits',              'Kits',              '/categorias/kits.webp',              9)
on conflict (slug) do nothing;

-- ────────────────────────────────────────────────
-- Productos
-- ────────────────────────────────────────────────
create table if not exists public.products (
  id               uuid primary key default gen_random_uuid(),
  source           text not null default 'cva' check (source in ('cva', 'manual')),
  product_type     text not null default 'simple' check (product_type in ('simple', 'bundle', 'service')),
  cva_id           text unique,
  sku              text,
  name             text not null,
  brand            text,
  cva_group        text,
  category_slug    text not null references public.categories (slug),
  raw_price        numeric(12, 2),
  currency         text not null default 'MXN',
  fx_rate          numeric(10, 4) not null default 1,
  price_mxn        integer not null check (price_mxn >= 0),
  price_override   integer check (price_override is null or price_override >= 0),
  original_price   integer,
  stock_raw        integer not null default 0,
  stock_central    integer not null default 0,
  stock_sold       integer not null default 0,
  stock_override   integer,
  warranty         text,
  image_url        text,
  image_source_url text,
  is_promotion     boolean not null default false,
  discount_label   text,
  is_active        boolean not null default true,
  is_hidden        boolean not null default false,
  is_featured      boolean not null default false,
  requires_shipping boolean not null default true,
  sync_run_id      uuid,
  synced_at        timestamptz,
  search_text      text,
  search_vector    tsvector generated always as (
    to_tsvector(
      'spanish'::regconfig,
      coalesce(name, '') || ' ' || coalesce(brand, '') || ' ' || coalesce(sku, '') || ' ' || coalesce(cva_group, '')
    )
  ) stored,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- Texto normalizado (sin acentos) para búsqueda difusa
create or replace function public.products_set_search_text()
returns trigger
language plpgsql
set search_path = public, extensions
as $$
begin
  new.search_text := lower(
    unaccent(
      coalesce(new.name, '') || ' ' ||
      coalesce(new.brand, '') || ' ' ||
      coalesce(new.sku, '') || ' ' ||
      coalesce(new.category_slug, '')
    )
  );
  return new;
end;
$$;

drop trigger if exists products_set_search_text on public.products;
create trigger products_set_search_text
  before insert or update of name, brand, sku, category_slug on public.products
  for each row execute function public.products_set_search_text();

create index if not exists products_search_vector_idx
  on public.products using gin (search_vector);

create index if not exists products_search_text_trgm_idx
  on public.products using gin (search_text gin_trgm_ops);

create index if not exists products_category_price_idx
  on public.products (category_slug, (coalesce(price_override, price_mxn)));

create index if not exists products_active_idx
  on public.products (is_active, is_hidden) where is_active;

create index if not exists products_featured_idx
  on public.products (is_featured) where is_featured;

create index if not exists products_sync_run_idx
  on public.products (sync_run_id);

-- ────────────────────────────────────────────────
-- Configuración pública (envío) y métodos de pago
-- ────────────────────────────────────────────────
create table if not exists public.settings (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);

insert into public.settings (key, value) values
  ('shipping', '{"fee_mxn": 200, "provider_cost_mxn": 149, "free_threshold_mxn": 5000}'::jsonb),
  ('catalog',  '{"margin": 1.25, "usd_mxn": 20.5}'::jsonb)
on conflict (key) do nothing;

create table if not exists public.payment_methods (
  code             text primary key,
  provider         text not null check (provider in ('mercadopago', 'stripe', 'manual')),
  label            text not null,
  fee_percent      numeric(5, 2) not null default 0,
  fee_fixed        integer not null default 0,
  min_total        integer not null default 0,
  max_installments integer,
  is_active        boolean not null default false,
  sort_order       integer not null default 0
);

-- Tasas de arranque (AJUSTAR con las reales de tu cuenta MP antes de activar)
insert into public.payment_methods
  (code, provider, label, fee_percent, fee_fixed, min_total, max_installments, is_active, sort_order)
values
  ('card',   'mercadopago', 'Tarjeta de crédito o débito', 3.49, 4, 0, null, false, 10),
  ('msi_3',  'mercadopago', '3 meses sin intereses',        0,    0, 0, 3,    false, 20),
  ('msi_6',  'mercadopago', '6 meses sin intereses',        0,    0, 0, 6,    false, 21),
  ('msi_9',  'mercadopago', '9 meses sin intereses',        0,    0, 0, 9,    false, 22),
  ('msi_12', 'mercadopago', '12 meses sin intereses',       0,    0, 0, 12,   false, 23),
  ('spei',   'mercadopago', 'Transferencia SPEI',           0.8,  0, 0, null, false, 40),
  ('oxxo',   'mercadopago', 'Pago en OXXO',                 2.5,  0, 0, null, false, 50)
on conflict (code) do nothing;

-- ────────────────────────────────────────────────
-- Vista pública del catálogo (sin exponer costo del proveedor)
-- ────────────────────────────────────────────────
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
  p.updated_at
from public.products p
where p.is_active
  and not p.is_hidden;

-- Config pública para el checkout (envío)
create or replace view public.store_config as
select
  (select value from public.settings where key = 'shipping') as shipping;

-- ────────────────────────────────────────────────
-- RLS y permisos
-- ────────────────────────────────────────────────
alter table public.categories      enable row level security;
alter table public.products        enable row level security;
alter table public.settings        enable row level security;
alter table public.payment_methods enable row level security;

drop policy if exists categories_public_read on public.categories;
create policy categories_public_read
  on public.categories for select to anon, authenticated
  using (is_active);

drop policy if exists products_public_read on public.products;
create policy products_public_read
  on public.products for select to anon, authenticated
  using (is_active and not is_hidden);

drop policy if exists payment_methods_public_read on public.payment_methods;
create policy payment_methods_public_read
  on public.payment_methods for select to anon, authenticated
  using (is_active);

-- La tabla products solo expone columnas seguras; raw_price se queda privado.
revoke all on public.products from anon, authenticated;
grant select (
  id, source, product_type, sku, name, brand, category_slug,
  price_mxn, price_override, original_price,
  stock_raw, stock_central, stock_sold, stock_override,
  warranty, image_url, is_promotion, discount_label,
  is_active, is_hidden, is_featured, requires_shipping, updated_at
) on public.products to anon, authenticated;

grant select on public.categories      to anon, authenticated;
grant select on public.payment_methods to anon, authenticated;
grant select on public.products_public to anon, authenticated;
grant select on public.store_config    to anon, authenticated;
