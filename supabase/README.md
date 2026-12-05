# Supabase — catálogo

## Estado

- Tablas creadas: `categories`, `products`, `settings`, `payment_methods` y vista `products_public`.
- Catálogo sincronizado: **3,295 productos** de CVA en 10 categorías.
- La tienda (`/tienda`) lee de `products_public`; si Supabase falla, cae a CVA en vivo.
- `categories` incluye también `kits` (productos manuales, todavía sin artículos).

## 1. Configurar variables locales

```bash
cp .env.example .env.local   # URL + publishable key (público)
cp .env.example .env.sync    # URL + secret key (solo scripts)
```

Los dos archivos están en `.gitignore`.

## 2. Probar y sincronizar

```bash
npm run sync:dry   # descarga y muestra conteos, sin escribir en Supabase
npm run sync       # upsert del catálogo completo (≈3,300 productos, ~1 min)
```

El sync hace upsert por `cva_id`, calcula el precio con margen 1.25 y tipo de
cambio 20.5, y desactiva los productos que ya no vienen de CVA. No pisa
`price_override`, `stock_override`, `is_hidden` ni `is_featured`.

## 3. Automatizar

El workflow `.github/workflows/sync-cva.yml` corre **cada hora a los :05**
(UTC), es decir 5 minutos después de cada hora. Agrega en
GitHub → Settings → Secrets and variables → Actions:

- `SUPABASE_URL`
- `SUPABASE_SECRET_KEY`

GitHub puede retrasar el cron entre 1 y 15 minutos si está cargado. Si CVA
actualiza a horas exactas, este calendario las cubre con un margen de 5 min.

## 4. Aplicar migraciones

Con la contraseña de la base (Dashboard → Project Settings → Database):

```bash
npx supabase db push --remote "postgresql://postgres.<ref>:<PASSWORD>@aws-0-us-west-2.pooler.supabase.com:5432/postgres" --yes
```

Usa el **Session pooler** (IPv4); la conexión directa `db.<ref>.supabase.co`
es solo IPv6. Las migraciones son idempotentes.

## 5. Producción

El build de Vite incrusta las variables `VITE_*` en el worker. Para que el
deploy use Supabase, configura en Lovable (o donde se haga el build) :

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Son claves públicas (publishable), seguras de exponer. Si faltan, la tienda
sigue funcionando con el fallback a CVA.

## Notas

- `products_public` expone precio y stock efectivos, pero **no** el costo del
  proveedor (`raw_price`) ni los campos internos del sync.
- `stock` efectivo = `coalesce(stock_override, stock_raw + stock_central - stock_sold)`.
- `stock_sold` se incrementará cuando existan pedidos pagados, para no vender
  lo que ya se vendió desde que se compró a CVA. Por ahora está en 0.
- `payment_methods` está sembrado con comisiones estimadas e `is_active = false`
  hasta confirmar las tasas reales de Mercado Pago.
