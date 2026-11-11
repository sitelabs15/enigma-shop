import { createServerFn } from "@tanstack/react-start";
import { XMLParser } from "fast-xml-parser";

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

// Mapeo de categorías locales a parámetros de CVA
export const CATEGORY_CVA_MAP: Record<
  string,
  { grupo?: string; desc?: string; label: string }
> = {
  procesadores: { grupo: "%PROCESADORES%", label: "Procesadores" },
  "tarjetas-de-video": { grupo: "%VIDEO%", label: "Tarjetas de video" },
  "tarjetas-madre": { grupo: "%TARJETA MADRE%", label: "Tarjetas madre" },
  "memoria-ram": { grupo: "%MEMORIAS%", label: "Memoria RAM" },
  almacenamiento: { grupo: "%DISCOS DUROS%", label: "Almacenamiento" },
  "fuentes-de-poder": { grupo: "%ENERGIA%", desc: "FUENTE", label: "Fuentes de poder" },
  gabinetes: { grupo: "%GABINETES%", label: "Gabinetes" },
  enfriamiento: { grupo: "%VENTILADORES%", label: "Enfriamiento" },
};

// Caché en memoria para alta velocidad y respetar políticas de CVA
interface CacheEntry {
  timestamp: number;
  data: CvaProduct[];
}
const cache = new Map<string, CacheEntry>();

export async function fetchCvaCatalog(params: {
  categoria?: string | undefined;
  search?: string | undefined;
}): Promise<CvaProduct[]> {
  const cacheKey = `${params.categoria || "all"}_${params.search || ""}`.toLowerCase();
  const cached = cache.get(cacheKey);

  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  const queryParams = new URLSearchParams({
    cliente: CVA_CLIENT_ID,
    promos: "1",
  });

  const categoryConfig = params.categoria
    ? CATEGORY_CVA_MAP[params.categoria]
    : undefined;

  if (categoryConfig) {
    if (categoryConfig.grupo) {
      queryParams.set("grupo", categoryConfig.grupo);
    }
    if (categoryConfig.desc) {
      queryParams.set("desc", categoryConfig.desc);
    }
    queryParams.set("marca", "%");
    queryParams.set("clave", "%");
    queryParams.set("codigo", "%");
  } else if (params.search) {
    queryParams.set("desc", params.search);
  } else {
    // Si no hay filtro, obtenemos productos destacados de marcas reconocidas
    queryParams.set("marca", "ASUS");
    queryParams.set("grupo", "%");
    queryParams.set("clave", "%");
    queryParams.set("codigo", "%");
  }

  const url = `https://www.grupocva.com/catalogo_clientes_xml/lista_precios.xml?${queryParams.toString()}`;

  try {
    const res = await fetch(url, {
      headers: {
        Accept: "application/xml, text/xml",
      },
    });

    if (!res.ok) {
      console.error(`[CVA API] Error HTTP: ${res.status} al consultar ${url}`);
      return cached?.data || [];
    }

    const xmlText = await res.text();
    const parser = new XMLParser({
      ignoreAttributes: true,
      parseTagValue: true,
      trimValues: true,
    });

    const parsed = parser.parse(xmlText);
    const rawItems = parsed?.articulos?.item;

    if (!rawItems) {
      return [];
    }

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

      let finalPrice = Math.round(rawPrice * MARGIN_MULTIPLIER);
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
      const cleanName = String(item.descripcion)
        .replace(/\s+/g, " ")
        .trim();

      // Extraer el código de parte del fabricante limpio (primer token antes de coma si viene con código de barras)
      const rawSku = String(item.codigo_fabricante || item.clave || "").trim();
      const cleanSku = rawSku.includes(",") ? rawSku.split(",")[0]!.trim() : rawSku;

      const prod: CvaProduct = {
        id: String(item.clave || Math.random().toString(36).substring(7)),
        sku: cleanSku,
        name: cleanName,
        brand: String(item.marca || "Enigma").trim(),
        category: String(item.grupo || "Componentes").trim(),
        categorySlug: params.categoria || "componentes",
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
      };

      products.push(prod);
    }

    // Guardar en caché
    cache.set(cacheKey, { timestamp: Date.now(), data: products });

    return products;
  } catch (error) {
    console.error("[CVA API] Error al procesar catálogo:", error);
    return cached?.data || [];
  }
}

// Server Function de TanStack Start
export const getCvaProductsFn = createServerFn({ method: "GET" })
  .validator((data: { categoria?: string | undefined; search?: string | undefined } | undefined) => data || {})
  .handler(async ({ data }) => {
    return await fetchCvaCatalog(data);
  });
