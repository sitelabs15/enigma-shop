import { createServerFn } from "@tanstack/react-start";

import { fetchCvaCatalog, type CvaProduct } from "./cva";
import {
  EXCLUDED_BRANDS_PATTERN,
  NETWORK_PATTERN,
  USB_STORAGE_PATTERN,
  WATCH_PATTERN,
} from "./catalog-rules";

export type CatalogSort = "price-asc" | "price-desc";

/** Subsegmentos de monitores (se resuelven en el servidor). */
export type MonitorSegment = "gaming" | "fhd" | "qhd4k" | "curvos";

/** Grupos de CVA para Periféricos */
export const PERIFERICOS_GROUPS = [
  "MOUSE",
  "TECLADOS",
  "TECLADO Y MOUSE",
  "CONECTORES",
  "ACCESORIOS",
] as const;

export type PerifericosGroup = (typeof PERIFERICOS_GROUPS)[number];

/** Grupos de CVA para Sonido */
export const SONIDO_GROUPS = ["BOCINAS", "AUDIFONOS Y MICRO", "MICROFONOS", "AUDIFONOS"] as const;

export type SonidoGroup = (typeof SONIDO_GROUPS)[number];

/** Grupos legacy de Accesorios (para compatibilidad) */
export const ACCESSORY_GROUPS = ["ACCESORIOS", "SOPORTES"] as const;

export type AccessoryGroup = (typeof ACCESSORY_GROUPS)[number];

export const MONITOR_SEGMENTS: MonitorSegment[] = ["gaming", "fhd", "qhd4k", "curvos"];
export const PERIFERICOS_SEGMENTS: PerifericosGroup[] = [
  "MOUSE",
  "TECLADOS",
  "TECLADO Y MOUSE",
  "CONECTORES",
  "ACCESORIOS",
];
export const SONIDO_SEGMENTS: (SonidoGroup | "todos")[] = [
  "todos",
  "BOCINAS",
  "AUDIFONOS",
  "AUDIFONOS Y MICRO",
  "MICROFONOS",
];

// Marcas de tarjetas de video
export const GPU_BRANDS = [
  "ASUS",
  "MSI",
  "GIGABYTE",
  "EVGA",
  "ZOTAC",
  "PALIT",
  "GAINWARD",
  "INNO3D",
  "COLORFUL",
  "KFA2",
  "PNY",
  "XFX",
  "SAPPHIRE",
  "POWERCOLOR",
  "HIS",
  "NVIDIA",
  "AMD",
  "INTEL",
] as const;

export type GpuBrand = (typeof GPU_BRANDS)[number];

// Marcas de tarjetas madre (motherboards)
export const MOBO_BRANDS = [
  "ASUS",
  "MSI",
  "GIGABYTE",
  "ASROCK",
  "BIOSTAR",
  "EVGA",
  "SUPERMICRO",
  "INTEL",
] as const;

export type MoboBrand = (typeof MOBO_BRANDS)[number];

// Filtros de socket para procesadores
export const CPU_SOCKETS = [
  // AMD
  "AM4",
  "AM5",
  "sTR5",
  "sTR4",
  "sWRX8",
  "SP5",
  // Intel
  "LGA1700",
  "LGA1200",
  "LGA1151",
  "LGA1150",
  "LGA1155",
  "LGA1156",
  "LGA2066",
  "LGA2011",
  "LGA2011-3",
  "LGA3647",
  "LGA4189",
  "LGA4677",
] as const;

export type CpuSocket = (typeof CPU_SOCKETS)[number];

// Filtros de socket para tarjetas madre
export const MOBO_SOCKETS = [
  // AMD
  "AM4",
  "AM5",
  "sTR5",
  "sTR4",
  "sWRX8",
  "SP5",
  // Intel
  "LGA1700",
  "LGA1200",
  "LGA1151",
  "LGA1150",
  "LGA1155",
  "LGA1156",
  "LGA2066",
  "LGA2011",
  "LGA2011-3",
  "LGA3647",
  "LGA4189",
  "LGA4677",
] as const;

export type MoboSocket = (typeof MOBO_SOCKETS)[number];

// Filtros de certificación 80 Plus para fuentes
export const PSU_CERTIFICATIONS = [
  "SIN CERTIFICACION",
  "WHITE",
  "BRONZE",
  "SILVER",
  "GOLD",
  "PLATINUM",
  "TITANIUM",
] as const;

export type PsuCertification = (typeof PSU_CERTIFICATIONS)[number];

// Rangos de watts para fuentes
export const PSU_WATT_RANGES = [
  "0-300W",
  "300-400W",
  "400-500W",
  "500-600W",
  "600-700W",
  "700-800W",
  "800-1000W",
  "1000-1200W",
  "1200W+",
] as const;

export type PsuWattRange = (typeof PSU_WATT_RANGES)[number];

/**
 * Patrones (Postgres ARE, vía `imatch` de PostgREST) para detectar la potencia
 * nominal en el nombre del producto, p. ej. "FUENTE 650W" o "FUENTE / 500 W /".
 * Se exige que el número no forme parte de una cifra mayor y que vaya seguido
 * de "W" para no confundirlo con pines, canales, modelos, etc.
 */
const WATT_RANGE_PATTERNS: Record<PsuWattRange, string> = {
  "0-300W": "(^|[^0-9])([1-9][0-9]|[12][0-9]{2}|300)[[:space:]]*W",
  "300-400W": "(^|[^0-9])(3[0-9]{2}|400)[[:space:]]*W",
  "400-500W": "(^|[^0-9])(4[0-9]{2}|500)[[:space:]]*W",
  "500-600W": "(^|[^0-9])(5[0-9]{2}|600)[[:space:]]*W",
  "600-700W": "(^|[^0-9])(6[0-9]{2}|700)[[:space:]]*W",
  "700-800W": "(^|[^0-9])(7[0-9]{2}|800)[[:space:]]*W",
  "800-1000W": "(^|[^0-9])(8[0-9]{2}|9[0-9]{2}|1000)[[:space:]]*W",
  "1000-1200W": "(^|[^0-9])(1[01][0-9]{2}|1200)[[:space:]]*W",
  "1200W+": "(^|[^0-9])(1[2-9][0-9]{2}|[2-9][0-9]{3}|[1-9][0-9]{4,})[[:space:]]*W",
};

/** Versión en JavaScript del filtro de watts para el fallback de CVA. */
function nameHasWattInRange(name: string, range: PsuWattRange): boolean {
  const watts = [...name.matchAll(/(\d{2,4})\s*W/i)].map((m) => Number(m[1]));
  if (watts.length === 0) return false;
  if (range === "1200W+") return watts.some((w) => w >= 1200);
  const bounds = range.match(/(\d+)-(\d+)W/);
  if (!bounds) return false;
  const min = Number(bounds[1]);
  const max = Number(bounds[2]);
  return watts.some((w) => w >= min && w <= max);
}

// Tipos de modularidad para fuentes
export const PSU_MODULAR_TYPES = ["NO MODULAR", "SEMI MODULAR", "FULL MODULAR"] as const;

export type PsuModularType = (typeof PSU_MODULAR_TYPES)[number];

// Tipos de almacenamiento
export const STORAGE_TYPES = [
  "HDD",
  "SSD",
  "NVME",
  "M.2",
  "USB",
  "SD",
  "MICROSD",
  "EXTERNO",
] as const;

export type StorageType = (typeof STORAGE_TYPES)[number];

// Tipos de RAM
export const RAM_TYPES = ["DDR2", "DDR3", "DDR4", "DDR5"] as const;

export type RamType = (typeof RAM_TYPES)[number];

/** Estilo de periféricos (filtro por nombre). */
export const PERIFERICOS_ESTILOS = ["GAMER", "RGB"] as const;

export type PerifericosEstilo = (typeof PERIFERICOS_ESTILOS)[number];

/** Patrones por tipo de almacenamiento (PostgREST `imatch`). */
const STORAGE_TYPE_PATTERNS: Record<StorageType, string> = {
  HDD: "DISCO[[:space:]]+DURO|HDD",
  SSD: "SSD|SOLIDO",
  NVME: "NVME|M\\.2|PCIE",
  "M.2": "M\\.2|NVME",
  USB: "USB|PENDRIVE",
  SD: "TARJETA[[:space:]]+SD|SD[[:space:]]|^SD",
  MICROSD: "MICRO[[:space:]]*SD",
  EXTERNO: "EXTERNO|PORTATIL",
};

/** Equivalente en JavaScript para el fallback de CVA. */
const STORAGE_TYPE_REGEX: Record<StorageType, RegExp> = {
  HDD: /DISCO\s+DURO|HDD/i,
  SSD: /SSD|SOLIDO/i,
  NVME: /NVME|M\.2|PCIE/i,
  "M.2": /M\.2|NVME/i,
  USB: /USB|PENDRIVE/i,
  SD: /TARJETA\s+SD|\bSD\b/i,
  MICROSD: /MICRO\s*SD/i,
  EXTERNO: /EXTERNO|PORTATIL/i,
};

/** Marcas frecuentes por categoría (selección curada del catálogo real). */
export const GABINETE_BRANDS = [
  "BALAM RUSH",
  "ACTECK",
  "OCELOT GAMING",
  "QUARONI",
  "ADATA",
  "COOLER MASTER",
  "NZXT",
  "MANHATTAN",
  "MSI OEM",
  "CDP",
] as const;

export const STORAGE_BRANDS = [
  "ADATA",
  "WD - WESTERN DIGITAL",
  "X-FUSION",
  "KINGSTON",
  "TOSHIBA",
  "LENOVO",
  "SANDISK",
  "BIWIN ACER",
  "SEAGATE",
  "PATRIOT",
  "QUARONI",
  "DELL",
  "BIWIN HP",
  "PNY",
] as const;

export const RAM_BRANDS = [
  "KINGSTON",
  "ADATA",
  "SANDISK",
  "BIWIN ACER",
  "QNAP",
  "LENOVO",
  "ACTECK",
  "X-FUSION",
  "QUARONI",
  "PATRIOT",
  "KLEVV",
  "GHIA",
] as const;

export const PERIFERICOS_BRANDS = [
  "LOGITECH",
  "ACTECK",
  "PERFECT CHOICE",
  "BALAM RUSH",
  "MANHATTAN",
  "TECH ZONE ACCESORIOS",
  "DELL",
  "QUARONI",
  "MSI OEM",
  "LENOVO",
  "GHIA",
  "TARGUS",
  "HP",
  "VORAGO",
  "APPLE",
] as const;

export interface CatalogParams {
  categoria?: string;
  search?: string;
  sort?: CatalogSort;
  group?: AccessoryGroup | "todos";
  perifericosGroup?: PerifericosGroup | "todos";
  sonidoGroup?: SonidoGroup | "todos";
  segment?: MonitorSegment;
  gpuBrand?: GpuBrand;
  cpuSocket?: CpuSocket;
  moboSocket?: MoboSocket;
  moboBrand?: MoboBrand;
  psuCertification?: PsuCertification;
  psuWattRange?: PsuWattRange;
  psuModular?: PsuModularType;
  storageType?: StorageType;
  ramType?: RamType;
  brand?: string;
  estilo?: PerifericosEstilo;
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
 * Reclasificación en tiempo de lectura. Aunque la tabla `products` conserve
 * una categoría antigua, estas condiciones hacen que cada producto aparezca
 * en la sección correcta (y nunca en "Tarjetas de video" si no es una GPU).
 */
const CATEGORY_OR_FILTERS: Record<string, string> = {
  monitores:
    "category_slug.eq.monitores,and(category_slug.eq.tarjetas-de-video,cva_group.eq.VIDEOPROYECTOR)",
  accesorios:
    "category_slug.eq.accesorios,and(category_slug.eq.sonido,cva_group.like.SOPORTES*),and(category_slug.eq.tarjetas-de-video,cva_group.like.*VIDEOCONFERENCIA*)",
  almacenamiento: `category_slug.eq.almacenamiento,and(category_slug.eq.memoria-ram,name.imatch.${USB_STORAGE_PATTERN})`,
};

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

  // Exclusiones globales: marcas no deseadas y productos de vigilancia.
  query = query.not("brand", "imatch", EXCLUDED_BRANDS_PATTERN);
  query = query.not("name", "imatch", WATCH_PATTERN);

  if (typeof params.categoria === "string" && params.categoria) {
    if (params.categoria === "tarjetas-de-video") {
      // Solo GPUs reales: el grupo "VIDEO" de CVA. Proyectores (VIDEOPROYECTOR),
      // grabadores (VIDEOGRABADORES) y videoconferencia quedan fuera.
      query = query.eq("category_slug", "tarjetas-de-video").eq("cva_group", "VIDEO");
    } else if (params.categoria === "memoria-ram") {
      // Los pendrives y tarjetas SD no son memoria RAM.
      query = query.eq("category_slug", "memoria-ram").not("name", "imatch", USB_STORAGE_PATTERN);
    } else if (params.categoria === "sonido") {
      // Los soportes/bases son accesorios, no audio.
      query = query.eq("category_slug", "sonido").not("cva_group", "like", "SOPORTES*");
    } else if (params.categoria === "accesorios") {
      // Incluye soportes y videoconferencia aunque sigan en su categoría vieja;
      // excluye cables y adaptadores de red.
      query = query.or(CATEGORY_OR_FILTERS["accesorios"]!).not("name", "imatch", NETWORK_PATTERN);
    } else if (CATEGORY_OR_FILTERS[params.categoria]) {
      // monitores y almacenamiento: reúne también los productos reclasificados.
      query = query.or(CATEGORY_OR_FILTERS[params.categoria]!);
    } else {
      query = query.eq("category_slug", params.categoria);
    }
  }

  // Filtro por grupo de CVA legacy (accesorios)
  if (params.group && params.group !== "todos") {
    if (params.group === "SOPORTES") {
      query = query.like("cva_group", "SOPORTES%");
    } else {
      query = query.eq("cva_group", params.group);
    }
  }

  // Filtro por grupo de periféricos
  if (params.perifericosGroup && params.perifericosGroup !== "todos") {
    query = query.eq("cva_group", params.perifericosGroup);
  }

  // Filtro por grupo de sonido. "AUDIFONOS" incluye también "AUDIFONOS Y MICRO".
  if (params.sonidoGroup && params.sonidoGroup !== "todos") {
    if (params.sonidoGroup === "AUDIFONOS") {
      query = query.in("cva_group", ["AUDIFONOS", "AUDIFONOS Y MICRO"]);
    } else {
      query = query.eq("cva_group", params.sonidoGroup);
    }
  }

  if (params.segment) {
    query = query.filter("name", "imatch", MONITOR_FILTERS[params.segment].pattern);
  }

  // Filtro marca GPU. CVA usa sufijos como "MSI OEM" / "ASUS OEM", por eso se
  // compara por prefijo en lugar de exigir coincidencia exacta.
  if (params.gpuBrand) {
    query = query.ilike("brand", `${params.gpuBrand}%`);
  }

  // Filtro marca Motherboard (mismo criterio de prefijo).
  if (params.moboBrand) {
    query = query.ilike("brand", `${params.moboBrand}%`);
  }

  // Filtro socket CPU
  if (params.cpuSocket) {
    query = query.filter("name", "imatch", params.cpuSocket);
  }

  // Filtro socket Motherboard
  if (params.moboSocket) {
    query = query.filter("name", "imatch", params.moboSocket);
  }

  // Filtro certificación PSU
  if (params.psuCertification) {
    if (params.psuCertification === "SIN CERTIFICACION") {
      query = query.not("name", "imatch", "80\\s*PLUS|BRONZE|SILVER|GOLD|PLATINUM|TITANIUM");
    } else {
      query = query.filter("name", "imatch", params.psuCertification);
    }
  }

  // Filtro rango watts PSU (se detecta la potencia en el nombre del producto).
  if (params.psuWattRange) {
    query = query.filter("name", "imatch", WATT_RANGE_PATTERNS[params.psuWattRange]);
  }

  // Filtro modularidad PSU
  if (params.psuModular) {
    query = query.filter("name", "imatch", params.psuModular);
  }

  // Filtro tipo almacenamiento
  if (params.storageType) {
    query = query.filter("name", "imatch", STORAGE_TYPE_PATTERNS[params.storageType]);
  }

  // Filtro tipo RAM
  if (params.ramType) {
    query = query.filter("name", "imatch", params.ramType);
  }

  // Filtro genérico por marca (gabinetes, almacenamiento, RAM, periféricos).
  // Por prefijo para no perder variantes tipo "MSI OEM".
  if (params.brand) {
    query = query.ilike("brand", `${params.brand}%`);
  }

  // Filtro de estilo para periféricos (gamer/rgb)
  if (params.estilo) {
    query = query.filter("name", "imatch", params.estilo === "GAMER" ? "GAMER|GAMING" : "RGB");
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
      const wanted = params.group.toUpperCase();
      filtered = filtered.filter((p) => p.category.toUpperCase().startsWith(wanted));
    }
    if (params.perifericosGroup) {
      filtered = filtered.filter((p) => p.category === params.perifericosGroup);
    }
    if (params.sonidoGroup && params.sonidoGroup !== "todos") {
      if (params.sonidoGroup === "AUDIFONOS") {
        filtered = filtered.filter(
          (p) => p.category === "AUDIFONOS" || p.category === "AUDIFONOS Y MICRO",
        );
      } else {
        filtered = filtered.filter((p) => p.category === params.sonidoGroup);
      }
    }
    if (params.segment) {
      const { test } = MONITOR_FILTERS[params.segment];
      filtered = filtered.filter((p) => test.test(p.name));
    }
    if (params.gpuBrand) {
      const wanted = params.gpuBrand;
      filtered = filtered.filter((p) => p.brand.toUpperCase().startsWith(wanted));
    }
    if (params.moboBrand) {
      const wanted = params.moboBrand;
      filtered = filtered.filter((p) => p.brand.toUpperCase().startsWith(wanted));
    }
    if (params.cpuSocket) {
      const re = new RegExp(params.cpuSocket, "i");
      filtered = filtered.filter((p) => re.test(p.name));
    }
    if (params.moboSocket) {
      const re = new RegExp(params.moboSocket, "i");
      filtered = filtered.filter((p) => re.test(p.name));
    }
    if (params.psuCertification) {
      const certification = params.psuCertification;
      if (certification === "SIN CERTIFICACION") {
        filtered = filtered.filter(
          (p) => !/80\s*PLUS|BRONZE|SILVER|GOLD|PLATINUM|TITANIUM/i.test(p.name),
        );
      } else {
        const re = new RegExp(certification, "i");
        filtered = filtered.filter((p) => re.test(p.name));
      }
    }
    if (params.psuModular) {
      const re = new RegExp(params.psuModular, "i");
      filtered = filtered.filter((p) => re.test(p.name));
    }
    if (params.storageType) {
      const re = STORAGE_TYPE_REGEX[params.storageType];
      filtered = filtered.filter((p) => re.test(p.name));
    }
    if (params.ramType) {
      const re = new RegExp(params.ramType, "i");
      filtered = filtered.filter((p) => re.test(p.name));
    }
    if (params.brand) {
      // Por prefijo para incluir variantes como "MSI OEM".
      const wantedBrand = params.brand.toUpperCase();
      filtered = filtered.filter((p) => p.brand.toUpperCase().startsWith(wantedBrand));
    }
    if (params.estilo) {
      const re = params.estilo === "GAMER" ? /GAMER|GAMING/i : /RGB/i;
      filtered = filtered.filter((p) => re.test(p.name));
    }
    if (params.psuWattRange) {
      const range = params.psuWattRange;
      filtered = filtered.filter((p) => nameHasWattInRange(p.name, range));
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
    const perifericosGroupRaw = input["perifericosGroup"];
    const perifericosGroup =
      typeof perifericosGroupRaw === "string" &&
      (PERIFERICOS_GROUPS as readonly string[]).includes(perifericosGroupRaw)
        ? (perifericosGroupRaw as PerifericosGroup)
        : undefined;
    const sonidoGroupRaw = input["sonidoGroup"];
    const sonidoGroup =
      typeof sonidoGroupRaw === "string" &&
      (SONIDO_GROUPS as readonly string[]).includes(sonidoGroupRaw)
        ? (sonidoGroupRaw as SonidoGroup)
        : undefined;
    const segmentRaw = input["segment"];
    const segment =
      typeof segmentRaw === "string" && (MONITOR_SEGMENTS as readonly string[]).includes(segmentRaw)
        ? (segmentRaw as MonitorSegment)
        : undefined;
    const gpuBrandRaw = input["gpuBrand"];
    const gpuBrand =
      typeof gpuBrandRaw === "string" && (GPU_BRANDS as readonly string[]).includes(gpuBrandRaw)
        ? (gpuBrandRaw as GpuBrand)
        : undefined;
    const moboBrandRaw = input["moboBrand"];
    const moboBrand =
      typeof moboBrandRaw === "string" && (MOBO_BRANDS as readonly string[]).includes(moboBrandRaw)
        ? (moboBrandRaw as MoboBrand)
        : undefined;
    const cpuSocketRaw = input["cpuSocket"];
    const cpuSocket =
      typeof cpuSocketRaw === "string" && (CPU_SOCKETS as readonly string[]).includes(cpuSocketRaw)
        ? (cpuSocketRaw as CpuSocket)
        : undefined;
    const moboSocketRaw = input["moboSocket"];
    const moboSocket =
      typeof moboSocketRaw === "string" &&
      (MOBO_SOCKETS as readonly string[]).includes(moboSocketRaw)
        ? (moboSocketRaw as MoboSocket)
        : undefined;
    const psuCertificationRaw = input["psuCertification"];
    const psuCertification =
      typeof psuCertificationRaw === "string" &&
      (PSU_CERTIFICATIONS as readonly string[]).includes(psuCertificationRaw)
        ? (psuCertificationRaw as PsuCertification)
        : undefined;
    const psuWattRangeRaw = input["psuWattRange"];
    const psuWattRange =
      typeof psuWattRangeRaw === "string" &&
      (PSU_WATT_RANGES as readonly string[]).includes(psuWattRangeRaw)
        ? (psuWattRangeRaw as PsuWattRange)
        : undefined;
    const psuModularRaw = input["psuModular"];
    const psuModular =
      typeof psuModularRaw === "string" &&
      (PSU_MODULAR_TYPES as readonly string[]).includes(psuModularRaw)
        ? (psuModularRaw as PsuModularType)
        : undefined;
    const storageTypeRaw = input["storageType"];
    const storageType =
      typeof storageTypeRaw === "string" &&
      (STORAGE_TYPES as readonly string[]).includes(storageTypeRaw)
        ? (storageTypeRaw as StorageType)
        : undefined;
    const ramTypeRaw = input["ramType"];
    const ramType =
      typeof ramTypeRaw === "string" && (RAM_TYPES as readonly string[]).includes(ramTypeRaw)
        ? (ramTypeRaw as RamType)
        : undefined;
    const brandRaw = input["brand"];
    const brand =
      typeof brandRaw === "string" && brandRaw.trim() ? brandRaw.trim().slice(0, 80) : undefined;
    const estiloRaw = input["estilo"];
    const estilo =
      typeof estiloRaw === "string" &&
      (PERIFERICOS_ESTILOS as readonly string[]).includes(estiloRaw)
        ? (estiloRaw as PerifericosEstilo)
        : undefined;
    const limitRaw = Number(input["limit"]);
    const offsetRaw = Number(input["offset"]);

    return {
      ...(categoria ? { categoria } : {}),
      ...(search ? { search } : {}),
      ...(sort ? { sort } : {}),
      ...(group ? { group } : {}),
      ...(perifericosGroup ? { perifericosGroup } : {}),
      ...(sonidoGroup ? { sonidoGroup } : {}),
      ...(segment ? { segment } : {}),
      ...(gpuBrand ? { gpuBrand } : {}),
      ...(moboBrand ? { moboBrand } : {}),
      ...(cpuSocket ? { cpuSocket } : {}),
      ...(moboSocket ? { moboSocket } : {}),
      ...(psuCertification ? { psuCertification } : {}),
      ...(psuWattRange ? { psuWattRange } : {}),
      ...(psuModular ? { psuModular } : {}),
      ...(storageType ? { storageType } : {}),
      ...(ramType ? { ramType } : {}),
      ...(brand ? { brand } : {}),
      ...(estilo ? { estilo } : {}),
      limit: Number.isFinite(limitRaw) ? Math.min(Math.max(limitRaw, 1), MAX_LIMIT) : DEFAULT_LIMIT,
      offset: Number.isFinite(offsetRaw) ? Math.max(offsetRaw, 0) : 0,
    };
  })
  .handler(async ({ data }) => fetchCatalog(data));
