/**
 * Reglas de negocio del catálogo: qué productos se excluyen y cómo se
 * recategorizan. Se comparten entre el catálogo de Supabase, el fallback de
 * CVA y (en versión duplicada) el script de sincronización.
 *
 * Nota: las expresiones que se pasan a PostgREST (`imatch`) se ejecutan con
 * el motor POSIX de PostgreSQL, por eso evitamos `\b` y usamos alternancias
 * simples.
 */

/** Marcas que no queremos mostrar en la tienda. */
export const EXCLUDED_BRANDS = [
  "HEWLETT PACKARD ENTERPRISE",
  "HPE",
  "SYNOLOGY",
  "INTELLINET",
  "INTELINET",
] as const;

/**
 * Patrón PostgREST/JS para excluir esas marcas.
 */
export const EXCLUDED_BRANDS_PATTERN =
  "HEWLETT PACKARD ENTERPRISE|HPE|SYNOLOGY|INTELLINET|INTELINET";

/** Vigilancia: DVR, NVR, CCTV, cámaras de seguridad. Se excluye siempre. */
export const WATCH_PATTERN =
  "DVR|NVR|CCTV|VIDEOVIGILANCIA|VIDEO[[:space:]]*VIGILANCIA|CAMARA[[:space:]]+DE[[:space:]]+SEGURIDAD";

/**
 * Redes/cableado estructurado. Se excluye dentro de accesorios.
 * Usamos límites `(^|[^A-Z0-9])…([^A-Z0-9]|$)` para no confundir códigos
 * como `HDACFM5IN` (contiene "DAC") o `SFP680` (contiene "SFP").
 */
const WORD_START = "(^|[^A-Z0-9])";
const WORD_END = "([^A-Z0-9]|$)";
const NETWORK_TERMS = [
  "RJ45",
  "COPLE",
  "CABLE[[:space:]]+DE[[:space:]]+RED",
  "PATCH[[:space:]]*CORD",
  "CABLE[[:space:]]+PATCH",
  "UTP",
  "S/?FTP",
  "CAT[[:space:]]*[5-8]",
  "ETHERNET",
  "TRANSCEIVER",
  "QSFP",
  "SFP",
  "DAC",
  "SWITCH",
  "ROUTER",
  "ACCESS?[[:space:]]*POINT",
  "ADAPTADOR[[:space:]]+DE[[:space:]]+RED",
  "POE",
  "ANTENA",
  "KVM",
  "STACKING",
];
export const NETWORK_PATTERN = NETWORK_TERMS.map((term) => `${WORD_START}${term}${WORD_END}`).join(
  "|",
);

/** Memorias USB / tarjetas SD (van de RAM a Almacenamiento). */
export const USB_STORAGE_PATTERN =
  "USB|PENDRIVE|MEMORIA[[:space:]]+USB|MICRO[[:space:]]*SD|TARJETA[[:space:]]+SD|FLASH|^SD[[:space:]]|SD[[:space:]]";

/** Proyectores y pantallas (van de Tarjetas de video a Monitores). */
export const PROJECTOR_PATTERN = "PROYECTOR|PROJECTOR|PANTALLA|SCREEN";

/** Cámaras web y videoconferencia (van de Tarjetas de video a Accesorios). */
export const VIDEOCONF_PATTERN =
  "WEBCAM|VIDEO[[:space:]]*CONFERENCIA|VIDEOCONFERENCIA|CAMARA[[:space:]]+(DE[[:space:]]+)?VIDEO";

/** Soportes, bases, brazos y montajes (van de Sonido a Accesorios). */
export const MOUNT_PATTERN = "SOPORTE|STAND|BRAZO|MONTAJE";

const RE = {
  excludedBrand: /HEWLETT PACKARD ENTERPRISE|HPE|SYNOLOGY|INTELLINET|INTELINET/i,
  watch: /\bDVR\b|\bNVR\b|CCTV|VIDEOVIGILANCIA|VIDEO\s*VIGILANCIA|CAMARA\s+DE\s+SEGURIDAD/i,
  network:
    /\bRJ45\b|\bCOPLE\b|CABLE\s+DE\s+RED|PATCH\s*CORD|CABLE\s+PATCH|\bUTP\b|S\/?FTP|\bCAT\s*[5-8]\b|ETHERNET|TRANSCEIVER|\bQSFP\b|\bSFP\b|\bDAC\b|\bSWITCH\b|\bROUTER\b|ACCESS?\s*POINT|ADAPTADOR\s+DE\s+RED|\bPOE\b|\bANTENA\b|\bKVM\b|STACKING/i,
  dvrNvr: /\bDVR\b|\bNVR\b/i,
  videograbador: /VIDEOGRABADOR/i,
  projector: /PROYECTOR|PROJECTOR|PANTALLA|SCREEN/i,
  videoconf: /WEBCAM|VIDEO\s*CONFERENCIA|VIDEOCONFERENCIA|CAMARA\s+(DE\s+)?VIDEO/i,
  usbStorage: /\bUSB\b|PENDRIVE|MEMORIA\s+USB|MICRO\s*SD|\bSD\b|TARJETA\s+SD|FLASH/i,
  mount: /SOPORTE|STAND|BRAZO|MONTAJE/i,
};

export function isExcludedBrand(brand: string | null | undefined): boolean {
  return RE.excludedBrand.test(String(brand ?? ""));
}

export function isWatchProduct(name: string, group?: string | null): boolean {
  return RE.watch.test(name) || RE.videograbador.test(String(group ?? ""));
}

export function isNetworkProduct(name: string): boolean {
  return RE.network.test(name);
}

/**
 * Devuelve la categoría final de un producto o `null` si debe excluirse.
 *
 * @param categorySlug Categoría asignada originalmente por la consulta CVA.
 * @param group        Grupo de CVA (`cva_group`).
 * @param name         Nombre/descripción del producto.
 * @param brand        Marca del producto.
 */
export function resolveCategorySlug(
  categorySlug: string,
  group: string | null | undefined,
  name: string,
  brand: string | null | undefined,
): string | null {
  if (isExcludedBrand(brand)) return null;
  if (isWatchProduct(name, group)) return null;

  const g = String(group ?? "").toUpperCase();

  if (categorySlug === "tarjetas-de-video") {
    if (RE.projector.test(name) || g.includes("PROYECTOR")) return "monitores";
    if (RE.videoconf.test(name) || g.includes("VIDEOCONFERENCIA")) return "accesorios";
    if (g.includes("VIDEOGRABADOR")) return null;
    // Solo las GPUs reales pertenecen a esta categoría.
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
