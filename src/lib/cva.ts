import { XMLParser } from "fast-xml-parser";

import { resolveCategorySlug } from "./catalog-rules";

export interface CvaProduct {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: string;
  categorySlug: string;
  price: number;
  originalPrice?: number | undefined;
  currency: string;
  stock: number;
  stockCentral: number;
  inStock: boolean;
  warranty: string;
  image: string;
  isPromotion: boolean;
  discountPercentage?: string | undefined;
}

// Configuración de CVA
const CVA_CLIENT_ID = process.env["CVA_CLIENT_ID"] || "79222";
const MARGIN_MULTIPLIER = 1.25; // 25% de margen definido
const USD_MXN_RATE = Number(process.env["USD_MXN_RATE"]) || 20.5; // Tipo de cambio seguro del día
const CACHE_TTL_MS = 20 * 60 * 1000; // 20 minutos de caché en memoria

type CvaQuery = { grupo?: string; desc?: string };

export interface CvaCategoryConfig {
  grupo?: string;
  desc?: string;
  queries?: CvaQuery[];
  label: string;
}

// Mapeo de categorías locales a parámetros de CVA
export const CATEGORY_CVA_MAP: Record<string, CvaCategoryConfig> = {
  procesadores: { grupo: "PROCESADORES", label: "Procesadores" },
  "tarjetas-de-video": {
    label: "Tarjetas de video",
    queries: [
      { grupo: "VIDEO" },
      { grupo: "VIDEOPROYECTOR" },
      { grupo: "VIDEOGRABADORES" },
      { grupo: "VIDEOCONFERENCIA" },
      { grupo: "ACCESO VIDEOCONFERENCIA" },
    ],
  },
  "tarjetas-madre": { grupo: "TARJETA MADRE", label: "Tarjetas madre" },
  "memoria-ram": { grupo: "MEMORIAS", label: "Memoria RAM" },
  almacenamiento: { grupo: "DISCOS DUROS", label: "Almacenamiento" },
  "fuentes-de-poder": { grupo: "ENERGIA", desc: "FUENTE", label: "Fuentes de poder" },
  gabinetes: { grupo: "GABINETES", label: "Gabinetes" },
  enfriamiento: { grupo: "VENTILADORES", label: "Enfriamiento" },
  monitores: { grupo: "MONITORES", label: "Monitores" },
  perifericos: {
    label: "Periféricos",
    queries: [
      { grupo: "MOUSE" },
      { grupo: "TECLADOS" },
      { grupo: "TECLADO Y MOUSE" },
      { grupo: "CONECTORES" },
    ],
  },
  sonido: {
    label: "Sonido",
    queries: [
      { grupo: "BOCINAS" },
      { grupo: "AUDIFONOS Y MICRO" },
      { grupo: "AUDIFONOS" },
      { grupo: "MICROFONOS" },
    ],
  },
  accesorios: {
    label: "Accesorios",
    queries: [
      { grupo: "CABLES" },
      { grupo: "ACCESORIOS" },
      {
        grupo: "SOPORTES Y BASES P/TV/ PROYECTORES/DVD/CONSOLAS/BOCINAS/PANTALLAS/MONOTORES",
      },
    ],
  },
};

// Caché en memoria para alta velocidad y respetar políticas de CVA
interface CacheEntry {
  timestamp: number;
  data: CvaProduct[];
}
const cache = new Map<string, CacheEntry>();

const xmlParser = new XMLParser({
  ignoreAttributes: true,
  parseTagValue: true,
  trimValues: true,
});

function parseCvaItems(xmlText: string, categorySlug: string): CvaProduct[] {
  const parsed = xmlParser.parse(xmlText);
  const rawItems = parsed?.articulos?.item;
  if (!rawItems) return [];

  const itemsList = Array.isArray(rawItems) ? rawItems : [rawItems];
  const products: CvaProduct[] = [];

  for (const item of itemsList) {
    // Omitir productos sin precio o sin descripción
    if (!item.precio || !item.descripcion) continue;

    let rawPrice = typeof item.precio === "number" ? item.precio : parseFloat(String(item.precio));
    if (isNaN(rawPrice) || rawPrice <= 0) continue;

    const currencyStr = String(item.moneda || "").toLowerCase();
    const isUsd = currencyStr.includes("dolar") || currencyStr.includes("usd");

    // Si viene en dólares, aplicar tipo de cambio seguro
    if (isUsd) {
      rawPrice = rawPrice * USD_MXN_RATE;
    }

    // Si tiene promoción activa real
    let originalPrice: number | undefined = undefined;
    const discountTag = String(item.TotalDescuento || "").trim();
    const hasRealDiscount =
      discountTag.length > 0 &&
      discountTag !== "Sin Descuento" &&
      discountTag !== "0%" &&
      discountTag !== "0";

    const finalPrice = Math.round(rawPrice * MARGIN_MULTIPLIER);
    let isPromo = false;
    let discountPercentage: string | undefined = undefined;

    if (hasRealDiscount) {
      isPromo = true;
      discountPercentage = discountTag;
      originalPrice = Math.round(finalPrice * 1.12);
    }

    const stockDirect = parseInt(String(item.disponible || "0"), 10) || 0;
    const stockCD = parseInt(String(item.disponibleCD || "0"), 10) || 0;

    // Asegurar URL segura y servir por proxy para eludir Cloudflare 403 por Referer y proteger privacidad
    const rawImage = String(item.imagen || "").trim();
    let imageUrl = "";
    if (rawImage) {
      const httpsImage = rawImage.startsWith("http://")
        ? rawImage.replace("http://", "https://")
        : rawImage;
      imageUrl = `/api/cva-image?url=${encodeURIComponent(httpsImage)}`;
    }

    // Limpiar y formatear descripción para que luzca propia de Enigma Core
    const cleanName = String(item.descripcion).replace(/\s+/g, " ").trim();

    // Extraer el código de parte del fabricante limpio (primer token antes de coma si viene con código de barras)
    const rawSku = String(item.codigo_fabricante || item.clave || "").trim();
    const cleanSku = rawSku.includes(",") ? rawSku.split(",")[0]!.trim() : rawSku;

    const brand = String(item.marca || "Enigma").trim();
    const group = String(item.grupo || "Componentes").trim();

    // Aplica exclusiones (marcas, vigilancia, redes) y recategorizaciones
    // (proyectores→monitores, videoconferencia→accesorios, USB/SD→almacenamiento).
    const finalCategorySlug = resolveCategorySlug(categorySlug, group, cleanName, brand);
    if (!finalCategorySlug) {
      continue;
    }

    const finalCategory =
      finalCategorySlug === "monitores"
        ? "MONITORES"
        : finalCategorySlug === "accesorios"
          ? group.toUpperCase().includes("SOPORTE")
            ? group
            : "ACCESORIOS"
          : finalCategorySlug === "almacenamiento"
            ? "DISCOS DUROS"
            : group;

    products.push({
      id: String(item.clave || Math.random().toString(36).substring(7)),
      sku: cleanSku,
      name: cleanName,
      brand,
      category: finalCategory,
      categorySlug: finalCategorySlug,
      price: finalPrice,
      originalPrice,
      currency: "MXN",
      stock: stockDirect,
      stockCentral: stockCD,
      inStock: stockDirect > 0 || stockCD > 0,
      warranty: String(item.garantia || "1 Año").trim(),
      image: imageUrl,
      isPromotion: isPromo,
      discountPercentage,
    });
  }

  return products;
}

async function fetchSingleCvaQuery(
  queryParams: URLSearchParams,
  categorySlug: string,
): Promise<{ ok: boolean; products: CvaProduct[] }> {
  const url = `https://www.grupocva.com/catalogo_clientes_xml/lista_precios.xml?${queryParams.toString()}`;
  const res = await fetch(url, {
    headers: { Accept: "application/xml, text/xml" },
  });

  if (!res.ok) {
    console.error(`[CVA API] Error HTTP: ${res.status} al consultar ${url}`);
    return { ok: false, products: [] };
  }

  const xmlText = await res.text();
  return { ok: true, products: parseCvaItems(xmlText, categorySlug) };
}

function buildCategoryQueryParams(query: CvaQuery): URLSearchParams {
  const queryParams = new URLSearchParams({
    cliente: CVA_CLIENT_ID,
    promos: "1",
  });
  if (query.grupo) queryParams.set("grupo", query.grupo);
  if (query.desc) queryParams.set("desc", query.desc);
  queryParams.set("marca", "%");
  queryParams.set("clave", "%");
  queryParams.set("codigo", "%");
  return queryParams;
}

function filterBySearch(products: CvaProduct[], search?: string): CvaProduct[] {
  const term = search?.trim().toLowerCase();
  if (!term) return products;
  return products.filter(
    (p) =>
      p.name.toLowerCase().includes(term) ||
      p.brand.toLowerCase().includes(term) ||
      p.sku.toLowerCase().includes(term) ||
      p.category.toLowerCase().includes(term),
  );
}

export async function fetchCvaCatalog(params: {
  categoria?: string | undefined;
  search?: string | undefined;
}): Promise<CvaProduct[]> {
  const categoryConfig = params.categoria ? CATEGORY_CVA_MAP[params.categoria] : undefined;

  // Categorías locales sin equivalente en el proveedor (p. ej. "kits"):
  // devolvemos vacío en lugar de mezclar productos de otras categorías.
  if (params.categoria && !categoryConfig) {
    return [];
  }

  const cacheKey = categoryConfig
    ? `cat_${params.categoria}`.toLowerCase()
    : `all_${params.search || ""}`.toLowerCase();
  const cached = cache.get(cacheKey);

  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return categoryConfig ? filterBySearch(cached.data, params.search) : cached.data;
  }

  const categorySlug = params.categoria || "componentes";

  try {
    let products: CvaProduct[] = [];
    let anySucceeded = false;

    if (categoryConfig) {
      const queries = categoryConfig.queries ?? [
        {
          ...(categoryConfig.grupo ? { grupo: categoryConfig.grupo } : {}),
          ...(categoryConfig.desc ? { desc: categoryConfig.desc } : {}),
        },
      ];

      const results = await Promise.all(
        queries.map((q) =>
          fetchSingleCvaQuery(buildCategoryQueryParams(q), categorySlug).catch((err) => {
            console.error("[CVA API] Error en subconsulta:", err);
            return { ok: false, products: [] as CvaProduct[] };
          }),
        ),
      );

      const seen = new Set<string>();
      for (const r of results) {
        if (r.ok) anySucceeded = true;
        for (const prod of r.products) {
          if (!seen.has(prod.id)) {
            seen.add(prod.id);
            products.push(prod);
          }
        }
      }
    } else {
      const queryParams = new URLSearchParams({
        cliente: CVA_CLIENT_ID,
        promos: "1",
      });
      if (params.search) {
        queryParams.set("desc", params.search);
      } else {
        // Si no hay filtro, obtenemos productos destacados de marcas reconocidas
        queryParams.set("marca", "ASUS");
        queryParams.set("grupo", "%");
        queryParams.set("clave", "%");
        queryParams.set("codigo", "%");
      }

      const res = await fetchSingleCvaQuery(queryParams, categorySlug);
      anySucceeded = res.ok;
      products = res.products;
    }

    if (!anySucceeded) {
      const fallback = cached?.data || [];
      return categoryConfig ? filterBySearch(fallback, params.search) : fallback;
    }

    cache.set(cacheKey, { timestamp: Date.now(), data: products });

    return categoryConfig ? filterBySearch(products, params.search) : products;
  } catch (error) {
    console.error("[CVA API] Error al procesar catálogo:", error);
    const fallback = cached?.data || [];
    return categoryConfig ? filterBySearch(fallback, params.search) : fallback;
  }
}
