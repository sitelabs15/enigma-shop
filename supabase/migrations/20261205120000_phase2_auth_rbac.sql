-- ============================================================================
-- Fase 2 — Cuentas, roles y permisos (RBAC del panel /admin)
-- Idempotente: se puede correr varias veces sin romper datos.
-- ============================================================================

-- ────────────────────────────────────────────────
-- Roles
-- ────────────────────────────────────────────────
create table if not exists public.roles (
  id          text primary key,
  label       text not null,
  description text,
  level       integer not null unique check (level between 0 and 100),
  permissions text[] not null default '{}',
  created_at  timestamptz not null default now()
);

insert into public.roles (id, label, description, level, permissions) values
  ('owner',   'Dueño',                'Control total de la tienda.',                                  100, array['*']),
  ('admin',   'Administrador',        'Catálogo, pedidos, clientes y usuarios (sin ajustes críticos).', 80, array[
    'admin.access','catalog.read','catalog.write','orders.read','orders.write',
    'customers.read','customers.write','payments.read','users.read','reports.read','settings.read'
  ]),
  ('editor',  'Editor de catálogo',   'Productos, precios, stock y destacados.',                       60, array[
    'admin.access','catalog.read','catalog.write','reports.read'
  ]),
  ('soporte', 'Soporte',              'Pedidos y atención a clientes.',                                40, array[
    'admin.access','orders.read','orders.write','customers.read','customers.write','payments.read'
  ]),
  ('cliente', 'Cliente',              'Cuenta de tienda, sin acceso al panel.',                        10, array[]::text[])
on conflict (id) do update
  set label       = excluded.label,
      description = excluded.description,
      permissions = excluded.permissions;

-- ────────────────────────────────────────────────
-- Perfiles (1:1 con auth.users)
-- ────────────────────────────────────────────────
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  email        text,
  full_name    text,
  phone        text,
  role_id      text not null default 'cliente' references public.roles (id) on delete restrict,
  is_active    boolean not null default true,
  last_seen_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- Por si la tabla ya existía de una corrida anterior.
alter table public.profiles add column if not exists email text;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create index if not exists profiles_role_idx on public.profiles (role_id);
create index if not exists profiles_active_idx on public.profiles (is_active) where is_active;

-- ────────────────────────────────────────────────
-- Helpers de permisos
-- ────────────────────────────────────────────────
create or replace function public.current_role_level()
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (
      select r.level
      from public.profiles p
      join public.roles r on r.id = p.role_id
      where p.id = auth.uid() and p.is_active
    ),
    0
  );
$$;

create or replace function public.has_permission(permission text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    join public.roles r on r.id = p.role_id
    where p.id = auth.uid()
      and p.is_active
      and ('*' = any (r.permissions) or permission = any (r.permissions))
  );
$$;

grant execute on function public.current_role_level() to authenticated;
grant execute on function public.has_permission(text) to authenticated;

-- ────────────────────────────────────────────────
-- Perfil automático al registrar una cuenta
-- ────────────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (
    new.id,
    new.email,
    nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(btrim(new.raw_user_meta_data ->> 'phone'), '')
  )
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Mantiene el correo sincronizado si se cambia desde Supabase Auth.
create or replace function public.sync_user_email()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles set email = new.email where id = new.id;
  return new;
end;
$$;

drop trigger if exists on_auth_user_email_updated on auth.users;
create trigger on_auth_user_email_updated
  after update of email on auth.users
  for each row execute function public.sync_user_email();

-- Perfiles para cuentas que ya existían antes de esta migración.
insert into public.profiles (id, email)
select id, email from auth.users
on conflict (id) do update set email = excluded.email;

-- ────────────────────────────────────────────────
-- Protección contra autoelevación de privilegios
-- (RLS no puede comparar OLD/NEW; el trigger sí).
-- ────────────────────────────────────────────────
create or replace function public.guard_profile_changes()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  actor_level integer;
  old_level   integer;
  new_level   integer;
begin
  -- SQL Editor / service role (sin usuario autenticado): se permite.
  if auth.uid() is null then
    return new;
  end if;

  if new.id <> old.id then
    raise exception 'No se puede cambiar el identificador del perfil';
  end if;

  if new.role_id is distinct from old.role_id
     or new.is_active is distinct from old.is_active then
    if not public.has_permission('users.write') then
      raise exception 'Sin permiso para cambiar el rol o el estado de una cuenta';
    end if;

    if old.id = auth.uid() then
      raise exception 'No puedes cambiar tu propio rol ni desactivar tu cuenta';
    end if;

    actor_level := public.current_role_level();

    select r.level into old_level from public.roles r where r.id = old.role_id;
    select r.level into new_level from public.roles r where r.id = new.role_id;

    if old_level >= actor_level then
      raise exception 'No puedes modificar una cuenta de nivel igual o superior al tuyo';
    end if;

    if new_level >= actor_level then
      raise exception 'No puedes asignar un rol de nivel igual o superior al tuyo';
    end if;

    if new.role_id = 'owner' then
      raise exception 'El rol de dueño no se asigna desde el panel';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists profiles_guard_changes on public.profiles;
create trigger profiles_guard_changes
  before update on public.profiles
  for each row execute function public.guard_profile_changes();

-- ────────────────────────────────────────────────
-- RLS
-- ────────────────────────────────────────────────
alter table public.roles    enable row level security;
alter table public.profiles enable row level security;

drop policy if exists roles_read_authenticated on public.roles;
create policy roles_read_authenticated
  on public.roles for select to authenticated
  using (true);

drop policy if exists profiles_read_self on public.profiles;
create policy profiles_read_self
  on public.profiles for select to authenticated
  using (id = auth.uid() or public.has_permission('users.read'));

drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self
  on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

drop policy if exists profiles_update_staff on public.profiles;
create policy profiles_update_staff
  on public.profiles for update to authenticated
  using (public.has_permission('users.write'))
  with check (public.has_permission('users.write'));

revoke all on public.profiles from anon;
revoke all on public.roles from anon;
grant select, update on public.profiles to authenticated;
grant select on public.roles to authenticated;

-- El personal con catalog.read ve también productos ocultos/inactivos.
drop policy if exists products_staff_read on public.products;
create policy products_staff_read
  on public.products for select to authenticated
  using (public.has_permission('catalog.read'));

-- ────────────────────────────────────────────────
-- Métricas del panel (sin exponer datos sensibles)
-- ────────────────────────────────────────────────
create or replace view public.admin_catalog_stats
with (security_invoker = true) as
select
  count(*) filter (where is_active and not is_hidden)                     as active_products,
  count(*) filter (
    where is_active
      and not is_hidden
      and greatest(coalesce(stock_override, stock_raw + stock_central - stock_sold), 0) > 0
  )                                                                        as in_stock_products,
  count(*) filter (where is_active and is_hidden)                         as hidden_products,
  count(*) filter (where is_active and is_featured)                       as featured_products,
  max(updated_at)                                                         as last_synced_at
from public.products;

revoke all on public.admin_catalog_stats from anon;
grant select on public.admin_catalog_stats to authenticated;
