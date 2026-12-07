#!/usr/bin/env node
/**
 * Sincroniza el catálogo de CVA hacia Supabase (tabla public.products).
 *
 * Uso:
 *   npm run sync:dry   # solo descarga y parsea, no escribe en Supabase
 *   npm run sync       # descarga, parsea y hace upsert (usa .env.sync)
 *
 * Requiere las tablas de supabase/migrations/20261205090000_phase1_catalog.sql.
 */

import { randomUUID } from "node:crypto";
import { XMLParser } from "fast-xml-parser";

const DRY_RUN = process.argv.includes("--dry-run");

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SECRET_KEY = process.env.SUPABASE_SECRET_KEY;
const CVA_CLIENT_ID = process.env.CVA_CLIENT_ID || "79222";
const USD_MXN_RATE = Number(process.env.USD_MXN_RATE || 20.5);
const MARGIN_MULTIPLIER = Number(process.env.MARGIN_MULTIPLIER || 1.25);

const CVA_ENDPOINT = "https://www.grupocva.com/catalogo_clientes_xml/lista_precios.xml";
const BATCH_SIZE = 250;

/** Mismo mapeo que src/lib/cva.ts (mantener en sincronía). */
const CATEGORY_QUERIES = [
  { slug: "procesadores", queries: [{ grupo: "PROCESADORES" }] },
  {
    // Se consultan todos los grupos de video y luego se recategorizan:
    // VIDEO→GPU, VIDEOPROYECTOR→monitores, VIDEOCONFERENCIA→accesorios,
    // VIDEOGRABADORES (DVR/NVR)→se descarta.
    slug: "tarjetas-de-video",
    queries: [
      { grupo: "VIDEO" },
      { grupo: "VIDEOPROYECTOR" },
      { grupo: "VIDEOGRABADORES" },
      { grupo: "VIDEOCONFERENCIA" },
      { grupo: "ACCESO VIDEOCONFERENCIA" },
    ],
  },
  { slug: "tarjetas-madre", queries: [{ grupo: "TARJETA MADRE" }] },
  { slug: "memoria-ram", queries: [{ grupo: "MEMORIAS" }] },
  { slug: "almacenamiento", queries: [{ grupo: "DISCOS DUROS" }] },
  { slug: "fuentes-de-poder", queries: [{ grupo: "ENERGIA", desc: "FUENTE" }] },
  { slug: "gabinetes", queries: [{ grupo: "GABINETES" }] },
  { slug: "enfriamiento", queries: [{ grupo: "VENTILADORES" }] },
  { slug: "monitores", queries: [{ grupo: "MONITORES" }] },
  {
    slug: "perifericos",
    queries: [
      { grupo: "MOUSE" },
      { grupo: "TECLADOS" },
      { grupo: "TECLADO Y MOUSE" },
      { grupo: "CONECTORES" },
    ],
  },
  {
    slug: "sonido",
    queries: [
      { grupo: "BOCINAS" },
      { grupo: "AUDIFONOS Y MICRO" },
      { grupo: "AUDIFONOS" },
      { grupo: "MICROFONOS" },
    ],
  },
  {
    slug: "accesorios",
    queries: [
      { grupo: "CABLES" },
      { grupo: "ACCESORIOS" },
      {
        grupo: "SOPORTES Y BASES P/TV/ PROYECTORES/DVD/CONSOLAS/BOCINAS/PANTALLAS/MONOTORES",
      },
    ],
  },
];

// ────────────────────────────────────────────────
// Reglas de exclusión y recategorización
// (duplicadas de src/lib/catalog-rules.ts porque este script es .mjs)
// ────────────────────────────────────────────────
const EXCLUDED_BRANDS = [
  "HEWLETT PACKARD ENTERPRISE",
  "HPE",
  "SYNOLOGY",
  "INTELLINET",
  "INTELINET",
];

const RE = {
  excludedBrand: /HEWLETT PACKARD ENTERPRISE|HPE|SYNOLOGY|INTELLINET|INTELINET/i,
  watch: /\bDVR\b|\bNVR\b|CCTV|VIDEOVIGILANCIA|VIDEO\s*VIGILANCIA|CAMARA\s+DE\s+SEGURIDAD/i,
  videograbador: /VIDEOGRABADOR/i,
  network:
    /\bRJ45\b|\bCOPLE\b|CABLE\s+DE\s+RED|PATCH\s*CORD|CABLE\s+PATCH|\bUTP\b|S\/?FTP|\bCAT\s*[5-8]\b|ETHERNET|TRANSCEIVER|\bQSFP\b|\bSFP\b|\bDAC\b|\bSWITCH\b|\bROUTER\b|ACCESS?\s*POINT|ADAPTADOR\s+DE\s+RED|\bPOE\b|\bANTENA\b|\bKVM\b|STACKING/i,
  projector: /PROYECTOR|PROJECTOR|PANTALLA|SCREEN/i,
  videoconf: /WEBCAM|VIDEO\s*CONFERENCIA|VIDEOCONFERENCIA|CAMARA\s+(DE\s+)?VIDEO/i,
  usbStorage: /\bUSB\b|PENDRIVE|MEMORIA\s+USB|MICRO\s*SD|\bSD\b|TARJETA\s+SD|FLASH/i,
  mount: /SOPORTE|STAND|BRAZO|MONTAJE/i,
};

function isExcludedBrand(brand) {
  return RE.excludedBrand.test(String(brand ?? ""));
}

/**
 * Devuelve la categoría final o null si el producto debe descartarse.
 * @param {string} categorySlug
 * @param {string|null|undefined} group
 * @param {string} name
 * @param {string|null|undefined} brand
 */
function resolveCategorySlug(categorySlug, group, name, brand) {
  if (isExcludedBrand(brand)) return null;
  if (RE.watch.test(name) || RE.videograbador.test(String(group ?? ""))) return null;

  const g = String(group ?? "").toUpperCase();

  if (categorySlug === "tarjetas-de-video") {
    if (RE.projector.test(name) || g.includes("PROYECTOR")) return "monitores";
    if (RE.videoconf.test(name) || g.includes("VIDEOCONFERENCIA")) return "accesorios";
    if (g.includes("VIDEOGRABADOR")) return null;
    if (g === "VIDEO" || /TARJETA\s+DE\s+VIDEO/i.test(name)) return "tarjetas-de-video";
    return null;
  }

  if (categorySlug === "memoria-ram" && RE.usbStorage.test(name)) {
    return "almacenamiento";
  }

  if (categorySlug === "sonido") {
    if (g.includes("SOPORTE") || RE.mount.test(name)) return "accesorios";
  }

  if (categorySlug === "accesorios" && RE.network.test(name)) {
    return null;
  }

  return categorySlug;
}

const xmlParser = new XMLParser({
  ignoreAttributes: true,
  parseTagValue: true,
  trimValues: true,
});

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function cleanText(value) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim();
}

function buildUrl(query) {
  const params = new URLSearchParams({
    cliente: CVA_CLIENT_ID,
    promos: "1",
    marca: "%",
    clave: "%",
    codigo: "%",
  });
  if (query.grupo) params.set("grupo", query.grupo);
  if (query.desc) params.set("desc", query.desc);
  return `${CVA_ENDPOINT}?${params.toString()}`;
}

async function fetchXml(url, attempt = 1) {
  try {
    const res = await fetch(url, {
      headers: { Accept: "application/xml, text/xml" },
      signal: AbortSignal.timeout(120_000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } catch (error) {
    if (attempt >= 3) throw error;
    console.warn(`  reintento ${attempt}/${2} (${error.message})`);
    await sleep(1500 * attempt);
    return fetchXml(url, attempt + 1);
  }
}

function parseItems(xmlText, categorySlug) {
  const parsed = xmlParser.parse(xmlText);
  const rawItems = parsed?.articulos?.item;
  if (!rawItems) return [];

  const items = Array.isArray(rawItems) ? rawItems : [rawItems];
  const products = [];

  for (const item of items) {
    if (!item?.precio || !item?.descripcion) continue;

    const providerPrice =
      typeof item.precio === "number" ? item.precio : Number.parseFloat(String(item.precio));
    if (!Number.isFinite(providerPrice) || providerPrice <= 0) continue;

    const currencyRaw = cleanText(item.moneda);
    const isUsd = /dolar|usd/i.test(currencyRaw);
    const fxRate = isUsd ? USD_MXN_RATE : 1;
    const priceMxn = Math.round(providerPrice * fxRate * MARGIN_MULTIPLIER);

    const discountTag = cleanText(item.TotalDescuento);
    const hasDiscount =
      discountTag.length > 0 &&
      discountTag !== "Sin Descuento" &&
      discountTag !== "0%" &&
      discountTag !== "0";

    const rawImage = cleanText(item.imagen);
    const imageSource = rawImage
      ? rawImage.startsWith("http://")
        ? rawImage.replace("http://", "https://")
        : rawImage
      : "";

    const rawSku = cleanText(item.codigo_fabricante || item.clave);
    const sku = rawSku.includes(",") ? cleanText(rawSku.split(",")[0]) : rawSku;

    const clave = cleanText(item.clave);
    if (!clave) continue;

    const name = cleanText(item.descripcion);
    const brand = cleanText(item.marca) || "Enigma";
    const group = cleanText(item.grupo) || null;

    const resolvedSlug = resolveCategorySlug(categorySlug, group, name, brand);
    if (!resolvedSlug) continue;

    products.push({
      source: "cva",
      product_type: "simple",
      cva_id: clave,
      sku: sku || null,
      name,
      brand,
      cva_group: group,
      category_slug: resolvedSlug,
      raw_price: providerPrice,
      currency: currencyRaw || "MXN",
      fx_rate: fxRate,
      price_mxn: priceMxn,
      original_price: hasDiscount ? Math.round(priceMxn * 1.12) : null,
      stock_raw: Number.parseInt(String(item.disponible ?? "0"), 10) || 0,
      stock_central: Number.parseInt(String(item.disponibleCD ?? "0"), 10) || 0,
      warranty: cleanText(item.garantia) || "1 Año",
      image_source_url: imageSource || null,
      image_url: imageSource ? `/api/cva-image?url=${encodeURIComponent(imageSource)}` : null,
      is_promotion: hasDiscount,
      discount_label: hasDiscount ? discountTag : null,
      is_active: true,
      requires_shipping: true,
    });
  }

  return products;
}

async function upsert(table, rows, conflictColumn) {
  if (rows.length === 0) return;
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/${table}?on_conflict=${encodeURIComponent(conflictColumn)}`,
    {
      method: "POST",
      headers: {
        apikey: SUPABASE_SECRET_KEY,
        Authorization: `Bearer ${SUPABASE_SECRET_KEY}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      body: JSON.stringify(rows),
    },
  );
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Upsert ${table} falló (${res.status}): ${body.slice(0, 500)}`);
  }
}

async function deactivateMissing(runId) {
  const params = new URLSearchParams({
    source: "eq.cva",
    sync_run_id: `neq.${runId}`,
    is_active: "eq.true",
  });
  const res = await fetch(`${SUPABASE_URL}/rest/v1/products?${params.toString()}`, {
    method: "PATCH",
    headers: {
      apikey: SUPABASE_SECRET_KEY,
      Authorization: `Bearer ${SUPABASE_SECRET_KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify({ is_active: false }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`No se pudieron desactivar faltantes (${res.status}): ${body.slice(0, 500)}`);
  }
}

async function main() {
  if (!DRY_RUN && (!SUPABASE_URL || !SUPABASE_SECRET_KEY)) {
    throw new Error("Faltan SUPABASE_URL o SUPABASE_SECRET_KEY (corre con --env-file=.env.sync)");
  }

  const runId = randomUUID();
  const startedAt = Date.now();
  const byCvaId = new Map();
  let hadError = false;

  console.log(`\nSync CVA ${DRY_RUN ? "(dry run)" : `→ ${SUPABASE_URL}`}`);
  console.log(`Margen ${MARGIN_MULTIPLIER}x · tipo de cambio ${USD_MXN_RATE}\n`);

  for (const category of CATEGORY_QUERIES) {
    let categoryCount = 0;

    for (const query of category.queries) {
      const label = [query.grupo, query.desc].filter(Boolean).join(" + ");
      process.stdout.write(`· ${category.slug} (${label}) … `);

      try {
        const xml = await fetchXml(buildUrl(query));
        const products = parseItems(xml, category.slug);
        for (const product of products) {
          if (!byCvaId.has(product.cva_id)) byCvaId.set(product.cva_id, product);
        }
        categoryCount += products.length;
        console.log(`${products.length} productos`);
      } catch (error) {
        hadError = true;
        console.log(`ERROR: ${error.message}`);
      }

      await sleep(400);
    }

    console.log(`  → ${category.slug}: ${categoryCount}\n`);
  }

  const rows = [...byCvaId.values()];
  console.log(
    `Total únicos: ${rows.length} productos en ${((Date.now() - startedAt) / 1000).toFixed(1)}s\n`,
  );

  if (DRY_RUN) {
    console.log("Muestra:");
    console.table(
      rows.slice(0, 5).map((p) => ({
        cva_id: p.cva_id,
        categoria: p.category_slug,
        nombre: p.name.slice(0, 45),
        precio: p.price_mxn,
        stock: p.stock_raw + p.stock_central,
      })),
    );
    console.log("\nDry run: no se escribió nada en Supabase.");
    return;
  }

  console.log("Subiendo a Supabase…");
  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const batch = rows.slice(i, i + BATCH_SIZE).map((row) => ({
      ...row,
      sync_run_id: runId,
      synced_at: new Date().toISOString(),
    }));
    await upsert("products", batch, "cva_id");
    console.log(`  ${Math.min(i + BATCH_SIZE, rows.length)}/${rows.length}`);
  }

  if (!hadError) {
    await deactivateMissing(runId);
    console.log("Productos que ya no vienen de CVA: desactivados.");
  } else {
    console.warn("Hubo errores de descarga: se omite la desactivación para no ocultar productos.");
  }

  console.log(`\nListo en ${((Date.now() - startedAt) / 1000).toFixed(1)}s.`);
}

main().catch((error) => {
  console.error("\nSync falló:", error.message);
  process.exitCode = 1;
});
