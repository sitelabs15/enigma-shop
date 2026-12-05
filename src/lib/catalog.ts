import { createServerFn } from "@tanstack/react-start";

import { fetchCvaCatalog, type CvaProduct } from "./cva";

export type CatalogSort = "price-asc" | "price-desc";

/** Subsegmentos de monitores (se resuelven en el servidor). */
export type MonitorSegment = "gaming" | "fhd" | "qhd4k" | "curvos";

/** Grupos de CVA que se muestran como subsegmentos de Periféricos, Sonido y Accesorios. */
export const ACCESSORY_GROUPS = [
  "MOUSE",
  "TECLADOS",
  "TECLADO Y MOUSE",
  "BOCINAS",
  "AUDIFONOS Y MICRO",
  "CABLES",
  "ACCESORIOS",
] as const;

export type AccessoryGroup = (typeof ACCESSORY_GROUPS)[number];

export const MONITOR_SEGMENTS: MonitorSegment[] = ["gaming", "fhd", "qhd4k", "curvos"];

export interface CatalogParams {
  categoria?: string;
  search?: string;
  sort?: CatalogSort;
  group?: AccessoryGroup;
  segment?: MonitorSegment;
  offset?: number;
  limit?: number;
}

export interface CatalogResult {
  products: CvaProduct[];
  total: number;
  source: "db" | "cva";
}

const DEFAULT_LIMIT = 48;
const MAX_LIMIT = 96;

/**
 * Equivalencia entre los subsegmentos de monitores de la UI y los filtros de
 * PostgREST. `test` se usa en el fallback de CVA y `postgrest` en Supabase.
 */
const MONITOR_FILTERS: Record<MonitorSegment, { test: RegExp; pattern: string }> = {
  gaming: {
    test: /\b(100|120|144|165|170|180|200|240|280|360)\s*HZ\b|GAMER|GAMING/i,
    pattern: "(100|120|144|165|170|180|200|240|280|360)\\s*HZ|GAMER|GAMING",
  },
  fhd: {
    test: /FULL\s*HD|\bFHD\b|1920\s*[X×]\s*1080/i,
    pattern: "FULL\\s*HD|FHD|1920\\s*[Xx×]\\s*1080",
  },
  qhd4k: {
    test: /\bQHD\b|\bWQHD\b|\b4K\b|\bUHD\b|2560\s*[X×]\s*1440|3840\s*[X×]\s*2160/i,
    pattern: "QHD|WQHD|4K|UHD|2560\\s*[Xx×]\\s*1440|3840\\s*[Xx×]\\s*2160",
  },
  curvos: {
    test: /CURV/i,
    pattern: "CURV",
  },
};

interface ProductRow {
  id: string;
  sku: string | null;
  name: string;
  brand: string | null;
  category_slug: string;
  cva_group: string | null;
  price: number;
  original_price: number | null;
  stock: number;
  stock_central: number | null;
  in_stock: boolean;
  warranty: string | null;
  image_url: string | null;
  is_promotion: boolean;
  discount_label: string | null;
}

const COLUMNS = [
  "id",
  "sku",
  "name",
  "brand",
  "category_slug",
  "cva_group",
  "price",
  "original_price",
  "stock",
  "stock_central",
  "in_stock",
  "warranty",
  "image_url",
  "is_promotion",
  "discount_label",
].join(",");

function mapRow(row: ProductRow): CvaProduct {
  return {
    id: row.id,
    sku: row.sku ?? "",
    name: row.name,
    brand: row.brand ?? "Enigma",
    category: row.cva_group ?? "",
    categorySlug: row.category_slug,
    price: Number(row.price),
    originalPrice: row.original_price ?? undefined,
    currency: "MXN",
    stock: Number(row.stock ?? 0),
    stockCentral: Number(row.stock_central ?? 0),
    inStock: Boolean(row.in_stock),
    warranty: row.warranty ?? "1 año",
    image: row.image_url ?? "",
    isPromotion: Boolean(row.is_promotion),
    discountPercentage: row.discount_label ?? undefined,
  };
}

/** Quita caracteres que rompen la sintaxis de filtros de PostgREST. */
function sanitizeTerm(term: unknown): string {
  return String(term ?? "")
    .replace(/[%(),*"']/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchFromDb(params: CatalogParams): Promise<CatalogResult> {
  const url = import.meta.env["VITE_SUPABASE_URL"];
  const anonKey = import.meta.env["VITE_SUPABASE_ANON_KEY"];
  if (!url || !anonKey) throw new Error("Supabase no configurado");

  // Import dinámico: el cliente de Supabase solo vive en el servidor.
  const { createClient } = await import("@supabase/supabase-js");
  const db = createClient(url, anonKey, { auth: { persistSession: false } });

  const offset = Math.max(params.offset ?? 0, 0);
  const limit = Math.min(Math.max(params.limit ?? DEFAULT_LIMIT, 1), MAX_LIMIT);

  let query = db.from("products_public").select(COLUMNS, { count: "exact" });

  if (typeof params.categoria === "string" && params.categoria) {
    query = query.eq("category_slug", params.categoria);
  }

  // Filtro por grupo de CVA (periféricos, sonido o accesorios)
  if (params.group) {
    query = query.eq("cva_group", params.group);
  }

  if (params.segment) {
    query = query.filter("name", "imatch", MONITOR_FILTERS[params.segment].pattern);
  }

  const term = sanitizeTerm(params.search ?? "");
  if (term) {
    const like = `%${term}%`;
    query = query.or(`name.ilike.${like},brand.ilike.${like},sku.ilike.${like}`);
  }

  if (params.sort === "price-asc") {
    query = query.order("price", { ascending: true }).order("id", { ascending: true });
  } else if (params.sort === "price-desc") {
    query = query.order("price", { ascending: false }).order("id", { ascending: true });
  } else {
    query = query
      .order("is_featured", { ascending: false })
      .order("in_stock", { ascending: false })
      .order("price", { ascending: true })
      .order("id", { ascending: true });
  }

  query = query.range(offset, offset + limit - 1);

  const { data, count, error } = await query;
  if (error) throw new Error(error.message);

  return {
    products: ((data ?? []) as unknown as ProductRow[]).map(mapRow),
    total: count ?? 0,
    source: "db",
  };
}

function sortInMemory(products: CvaProduct[], sort?: CatalogSort): CvaProduct[] {
  if (!sort) return products;
  return [...products].sort((a, b) =>
    sort === "price-asc" ? a.price - b.price : b.price - a.price,
  );
}

/**
 * Catálogo desde Supabase (rápido). Si la base falla o no está configurada,
 * cae al XML de CVA en vivo para que la tienda nunca se quede vacía.
 */
export async function fetchCatalog(params: CatalogParams): Promise<CatalogResult> {
  try {
    return await fetchFromDb(params);
  } catch (error) {
    console.error("[catalog] Supabase no disponible, usando CVA en vivo:", error);
    const all = await fetchCvaCatalog({
      categoria: params.categoria,
      search: params.search,
    });
    let filtered = all;

    if (params.group) {
      filtered = filtered.filter((p) => p.category === params.group);
    }
    if (params.segment) {
      const { test } = MONITOR_FILTERS[params.segment];
      filtered = filtered.filter((p) => test.test(p.name));
    }
    const sorted = sortInMemory(filtered, params.sort);
    const offset = Math.max(params.offset ?? 0, 0);
    const limit = Math.min(Math.max(params.limit ?? DEFAULT_LIMIT, 1), MAX_LIMIT);
    return {
      products: sorted.slice(offset, offset + limit),
      total: sorted.length,
      source: "cva",
    };
  }
}

export const getCatalogFn = createServerFn({ method: "GET" })
  .validator((data: CatalogParams | undefined): CatalogParams => {
    const input = (data ?? {}) as Record<string, unknown>;
    const categoria = typeof input["categoria"] === "string" ? input["categoria"] : undefined;
    const search = typeof input["search"] === "string" ? input["search"] : undefined;
    const sortRaw = input["sort"];
    const sort =
      sortRaw === "price-asc" || sortRaw === "price-desc" ? (sortRaw as CatalogSort) : undefined;
    const groupRaw = input["group"];
    const group =
      typeof groupRaw === "string" && (ACCESSORY_GROUPS as readonly string[]).includes(groupRaw)
        ? (groupRaw as AccessoryGroup)
        : undefined;
    const segmentRaw = input["segment"];
    const segment =
      typeof segmentRaw === "string" && (MONITOR_SEGMENTS as readonly string[]).includes(segmentRaw)
        ? (segmentRaw as MonitorSegment)
        : undefined;
    const limitRaw = Number(input["limit"]);
    const offsetRaw = Number(input["offset"]);

    return {
      ...(categoria ? { categoria } : {}),
      ...(search ? { search } : {}),
      ...(sort ? { sort } : {}),
      ...(group ? { group } : {}),
      ...(segment ? { segment } : {}),
      limit: Number.isFinite(limitRaw) ? Math.min(Math.max(limitRaw, 1), MAX_LIMIT) : DEFAULT_LIMIT,
      offset: Number.isFinite(offsetRaw) ? Math.max(offsetRaw, 0) : 0,
    };
  })
  .handler(async ({ data }) => fetchCatalog(data));
