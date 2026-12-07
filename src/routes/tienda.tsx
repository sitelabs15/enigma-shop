import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDownNarrowWide,
  ArrowUpDown,
  ArrowUpNarrowWide,
  Check,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Heart,
  Loader2,
  MessageCircle,
  Search,
  ShieldCheck,
  ShoppingCart,
  Truck,
  X,
  Filter,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import { CartProvider, useCart } from "@/components/site/cart";
import { MorphingIslandNavbar } from "@/components/ui/morphing-island-navbar";
import { FinalCta, Footer } from "@/components/site/sections";
import { btn, formatMXN } from "@/components/site/primitives";
import { ProductDetailModal } from "@/components/site/ProductDetailModal";
import { CATEGORIES } from "@/data/categories";
import { whatsappUrl } from "@/lib/contact";
import { cn } from "@/lib/utils";
import {
  getCatalogFn,
  type AccessoryGroup,
  type MonitorSegment,
  type PerifericosGroup,
  type SonidoGroup,
  type GpuBrand,
  type CpuSocket,
  type MoboSocket,
  type MoboBrand,
  type PsuCertification,
  type PsuWattRange,
  type PsuModularType,
  type StorageType,
  type RamType,
  type PerifericosEstilo,
  GPU_BRANDS,
  CPU_SOCKETS,
  MOBO_SOCKETS,
  MOBO_BRANDS,
  PSU_CERTIFICATIONS,
  PSU_WATT_RANGES,
  PSU_MODULAR_TYPES,
  STORAGE_TYPES,
  RAM_TYPES,
  PERIFERICOS_GROUPS,
  SONIDO_GROUPS,
  ACCESSORY_GROUPS,
  GABINETE_BRANDS,
  STORAGE_BRANDS,
  RAM_BRANDS,
  PERIFERICOS_BRANDS,
  PERIFERICOS_ESTILOS,
} from "@/lib/catalog";
import type { CvaProduct } from "@/lib/cva";

type PriceSort = "price-asc" | "price-desc";

const PAGE_SIZE = 48;

interface SubSegment {
  id: string;
  label: string;
}

const MONITOR_SEGMENTS: SubSegment[] = [
  { id: "todos", label: "Todos" },
  { id: "gaming", label: "Gaming (100Hz+)" },
  { id: "fhd", label: "Full HD" },
  { id: "qhd4k", label: "QHD / 4K" },
  { id: "curvos", label: "Curvos" },
];

const PERIFERICOS_SEGMENTS: SubSegment[] = [
  { id: "todos", label: "Todos" },
  { id: "MOUSE", label: "Mouse" },
  { id: "TECLADOS", label: "Teclados" },
  { id: "TECLADO Y MOUSE", label: "Teclado y Mouse" },
  { id: "CONECTORES", label: "Conectores" },
];

const SONIDO_SEGMENTS: SubSegment[] = [
  { id: "todos", label: "Todos" },
  { id: "AUDIFONOS", label: "Audífonos" },
  { id: "AUDIFONOS Y MICRO", label: "Audífonos c/ Micro" },
  { id: "BOCINAS", label: "Bocinas" },
  { id: "MICROFONOS", label: "Micrófonos" },
];

const ACCESORIOS_SEGMENTS: SubSegment[] = [
  { id: "todos", label: "Todos" },
  { id: "ACCESORIOS", label: "Accesorios" },
  { id: "SOPORTES", label: "Soportes" },
];

/** Categorías cuyos productos se filtran por grupo de CVA. */
const GROUPED_CATEGORIES = new Set(["perifericos", "sonido", "accesorios"]);

const SORT_OPTIONS = [
  { value: undefined, label: "Destacados", icon: ArrowUpDown },
  { value: "price-asc" as const, label: "Más barato", icon: ArrowDownNarrowWide },
  { value: "price-desc" as const, label: "Más caro", icon: ArrowUpNarrowWide },
];

export const Route = createFileRoute("/tienda")({
  validateSearch: (
    search: Record<string, unknown>,
  ): {
    categoria?: string;
    q?: string;
    orden?: PriceSort;
    seg?: string;
    gpuBrand?: string;
    cpuSocket?: string;
    moboSocket?: string;
    moboBrand?: string;
    psuCertification?: string;
    psuWattRange?: string;
    psuModular?: string;
    storageType?: string;
    ramType?: string;
    brand?: string;
    estilo?: string;
  } => {
    const categoria = search["categoria"];
    const q = search["q"];
    const orden = search["orden"];
    const seg = search["seg"];
    const gpuBrand = search["gpuBrand"];
    const cpuSocket = search["cpuSocket"];
    const moboSocket = search["moboSocket"];
    const moboBrand = search["moboBrand"];
    const psuCertification = search["psuCertification"];
    const psuWattRange = search["psuWattRange"];
    const psuModular = search["psuModular"];
    const storageType = search["storageType"];
    const ramType = search["ramType"];
    const brand = search["brand"];
    const estilo = search["estilo"];
    const qValue = typeof q === "string" ? q : typeof q === "number" ? String(q) : undefined;
    return {
      ...(typeof categoria === "string" ? { categoria } : {}),
      ...(qValue ? { q: qValue } : {}),
      ...(orden === "price-asc" || orden === "price-desc" ? { orden } : {}),
      ...(typeof seg === "string" && seg ? { seg } : {}),
      ...(typeof gpuBrand === "string" && gpuBrand ? { gpuBrand } : {}),
      ...(typeof cpuSocket === "string" && cpuSocket ? { cpuSocket } : {}),
      ...(typeof moboSocket === "string" && moboSocket ? { moboSocket } : {}),
      ...(typeof moboBrand === "string" && moboBrand ? { moboBrand } : {}),
      ...(typeof psuCertification === "string" && psuCertification ? { psuCertification } : {}),
      ...(typeof psuWattRange === "string" && psuWattRange ? { psuWattRange } : {}),
      ...(typeof psuModular === "string" && psuModular ? { psuModular } : {}),
      ...(typeof storageType === "string" && storageType ? { storageType } : {}),
      ...(typeof ramType === "string" && ramType ? { ramType } : {}),
      ...(typeof brand === "string" && brand ? { brand } : {}),
      ...(typeof estilo === "string" && estilo ? { estilo } : {}),
    };
  },
  loaderDeps: ({
    search: {
      categoria,
      q,
      orden,
      seg,
      gpuBrand,
      cpuSocket,
      moboSocket,
      moboBrand,
      psuCertification,
      psuWattRange,
      psuModular,
      storageType,
      ramType,
      brand,
      estilo,
    },
  }) => ({
    categoria,
    q,
    orden,
    seg,
    gpuBrand,
    cpuSocket,
    moboSocket,
    moboBrand,
    psuCertification,
    psuWattRange,
    psuModular,
    storageType,
    ramType,
    brand,
    estilo,
  }),
  loader: async ({
    deps: {
      categoria,
      q,
      orden,
      seg,
      gpuBrand,
      cpuSocket,
      moboSocket,
      moboBrand,
      psuCertification,
      psuWattRange,
      psuModular,
      storageType,
      ramType,
      brand,
      estilo,
    },
  }) => {
    const hasSegment = Boolean(seg) && seg !== "todos";
    const group =
      categoria && GROUPED_CATEGORIES.has(categoria) && hasSegment
        ? (seg as AccessoryGroup)
        : undefined;
    const perifericosGroup =
      categoria === "perifericos" && hasSegment ? (seg as PerifericosGroup) : undefined;
    const sonidoGroup = categoria === "sonido" && hasSegment ? (seg as SonidoGroup) : undefined;
    const segment = categoria === "monitores" && hasSegment ? (seg as MonitorSegment) : undefined;
    try {
      const { products, total } = await getCatalogFn({
        data: {
          ...(categoria ? { categoria } : {}),
          ...(q ? { search: q } : {}),
          ...(orden ? { sort: orden } : {}),
          ...(group ? { group } : {}),
          ...(perifericosGroup ? { perifericosGroup } : {}),
          ...(sonidoGroup ? { sonidoGroup } : {}),
          ...(segment ? { segment } : {}),
          ...(gpuBrand ? { gpuBrand: gpuBrand as GpuBrand } : {}),
          ...(cpuSocket ? { cpuSocket: cpuSocket as CpuSocket } : {}),
          ...(moboSocket ? { moboSocket: moboSocket as MoboSocket } : {}),
          ...(moboBrand ? { moboBrand: moboBrand as MoboBrand } : {}),
          ...(psuCertification ? { psuCertification: psuCertification as PsuCertification } : {}),
          ...(psuWattRange ? { psuWattRange: psuWattRange as PsuWattRange } : {}),
          ...(psuModular ? { psuModular: psuModular as PsuModularType } : {}),
          ...(storageType ? { storageType: storageType as StorageType } : {}),
          ...(ramType ? { ramType: ramType as RamType } : {}),
          ...(brand ? { brand } : {}),
          ...(estilo ? { estilo: estilo as PerifericosEstilo } : {}),
          limit: PAGE_SIZE,
        },
      });
      return { products, total };
    } catch (e) {
      console.error("Error loading products:", e);
      return { products: [], total: 0 };
    }
  },
  head: () => ({
    meta: [
      { title: "Tienda — Componentes de PC | Enigma Core" },
      {
        name: "description",
        content:
          "Explora nuestro catálogo de hardware y piezas de PC con compatibilidad verificada, stock disponible y precios con IVA.",
      },
      { property: "og:title", content: "Tienda — Componentes de PC | Enigma Core" },
      {
        property: "og:description",
        content: "Componentes de PC con stock real y garantía directa.",
      },
    ],
  }),
  component: TiendaPage,
});

function AddToCartBtn({ p }: { p: CvaProduct }) {
  const { add } = useCart();
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");

  const click = () => {
    if (state !== "idle") return;
    setState("loading");
    setTimeout(() => {
      add({ id: p.id, name: p.name, price: p.price });
      setState("done");
      toast.success("Agregado al carrito", { description: p.name });
      setTimeout(() => setState("idle"), 1400);
    }, 350);
  };

  return (
    <button
      onClick={click}
      className={cn(
        "flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold transition-all duration-200",
        state === "done"
          ? "bg-navy text-cyan"
          : "border border-border bg-background/70 text-foreground hover:border-primary hover:bg-primary hover:text-primary-foreground",
      )}
    >
      {state === "loading" ? (
        <Loader2 className="size-4 animate-spin" />
      ) : state === "done" ? (
        <>
          <Check className="size-4" /> Agregado
        </>
      ) : (
        <>
          <ShoppingCart className="size-4" /> Agregar al carrito
        </>
      )}
    </button>
  );
}

function ProductCard({
  product,
  onSelect,
}: {
  product: CvaProduct;
  onSelect: (p: CvaProduct) => void;
}) {
  const [imgError, setImgError] = useState(false);
  const [fav, setFav] = useState(false);

  const hasImage = Boolean(product.image) && !imgError;

  return (
    <article
      data-product-id={product.id}
      onClick={() => onSelect(product)}
      className="card-tech group flex h-full flex-col rounded-2xl p-4 transition-all duration-300 cursor-pointer hover:border-primary/50"
    >
      {/* Contenedor de Imagen */}
      <div className="bg-grid relative grid aspect-[4/3] w-full place-items-center overflow-hidden rounded-xl bg-background/80">
        <div className="absolute inset-0 bg-hero opacity-30" />

        {hasImage ? (
          <img
            src={product.image}
            alt=""
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            onError={() => setImgError(true)}
            className="relative max-h-[85%] max-w-[85%] object-contain transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <Cpu className="relative size-14 text-brand opacity-60" strokeWidth={1.2} />
        )}

        {/* Badges superiores */}
        <div className="absolute left-2 top-2 flex flex-col gap-1">
          {product.isPromotion && (
            <span className="label-tech rounded-full bg-primary px-2 py-0.5 text-[9px] font-bold text-primary-foreground shadow-glow">
              OFERTA {product.discountPercentage ? `· ${product.discountPercentage}` : ""}
            </span>
          )}
          {product.brand && (
            <span className="label-tech rounded-full border border-border bg-card/90 px-2 py-0.5 text-[9px] text-muted-foreground backdrop-blur-sm">
              {product.brand}
            </span>
          )}
        </div>

        {/* Botón Favorito */}
        <button
          type="button"
          aria-label="Guardar en favoritos"
          onClick={(e) => {
            e.stopPropagation();
            setFav(!fav);
          }}
          className="absolute right-2 top-2 rounded-full border border-border/50 bg-card/80 p-1.5 backdrop-blur-sm transition-colors hover:bg-card z-10"
        >
          <Heart
            className={cn(
              "size-3.5 transition-colors",
              fav ? "fill-primary text-primary" : "text-muted-foreground",
            )}
          />
        </button>
      </div>

      {/* Detalles del Producto */}
      <div className="mt-3 flex flex-1 flex-col">
        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          <span className="font-mono truncate max-w-[150px]">SKU: {product.sku}</span>
          <span className="flex items-center gap-1 text-cyan">
            <span
              className={cn("size-1.5 rounded-full", product.inStock ? "bg-cyan" : "bg-amber-400")}
            />
            {product.inStock ? "En stock" : "Bajo pedido"}
          </span>
        </div>

        <h3
          title={product.name}
          className="mt-2 flex-1 font-sans text-xs font-medium leading-relaxed text-foreground line-clamp-3 group-hover:text-primary transition-colors"
        >
          {product.name}
        </h3>

        {/* Garantía y atributos */}
        <div className="mt-2 flex items-center gap-2 text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1">
            <ShieldCheck className="size-3 text-cyan" />
            {product.warranty} garantía
          </span>
          <span>·</span>
          <span className="flex items-center gap-1">
            <Truck className="size-3 text-cyan" />
            Envío asegurado
          </span>
        </div>

        {/* Precios */}
        <div className="mt-4 flex items-baseline gap-2">
          <span
            className={cn(
              "font-display text-lg font-semibold tracking-tight",
              product.originalPrice ? "text-primary" : "text-foreground",
            )}
          >
            {formatMXN(product.price)}
          </span>
          {product.originalPrice && (
            <span className="text-xs text-muted-foreground line-through">
              {formatMXN(product.originalPrice)}
            </span>
          )}
        </div>

        {/* Botones de acción */}
        <div className="mt-3 flex flex-col gap-2" onClick={(e) => e.stopPropagation()}>
          <AddToCartBtn p={product} />
          <a
            href={whatsappUrl(
              `Hola Enigma Core, me interesa el producto: ${product.name} (SKU: ${product.sku}) - Precio: ${formatMXN(product.price)}`,
            )}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1.5 py-1 text-[11px] text-muted-foreground transition hover:text-foreground"
          >
            <MessageCircle className="size-3.5 text-primary" />
            Consultar por WhatsApp
          </a>
        </div>
      </div>
    </article>
  );
}

// Componente de filtro desplegable
function FilterDropdown<T extends string>({
  label,
  options,
  value,
  onChange,
  placeholder = "Todos",
  clearLabel = "Todos",
}: {
  label: string;
  options: readonly T[];
  value?: T | undefined;
  onChange: (val: T | undefined) => void;
  placeholder?: string;
  clearLabel?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const displayValue = value ? options.find((o) => o === value) : placeholder;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex items-center gap-2 rounded-full border border-border bg-card/80 px-4 py-2 text-xs font-medium transition-colors hover:border-primary hover:text-primary",
          value ? "text-foreground" : "text-muted-foreground",
        )}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <Filter className="size-3.5" />
        <span>{displayValue}</span>
        <ChevronDown className={cn("size-3.5 transition-transform", isOpen && "rotate-180")} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 z-50 min-w-[180px] max-h-60 overflow-auto rounded-xl border border-border bg-card shadow-lg ring-1 ring-black/5">
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className={cn(
              "w-full px-4 py-2 text-left text-xs transition-colors",
              !value
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            {clearLabel}
          </button>
          {options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                onChange(opt);
                setIsOpen(false);
              }}
              className={cn(
                "w-full px-4 py-2 text-left text-xs transition-colors",
                value === opt
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function TiendaPage() {
  const {
    categoria,
    q,
    orden,
    seg,
    gpuBrand,
    cpuSocket,
    moboSocket,
    moboBrand,
    psuCertification,
    psuWattRange,
    psuModular,
    storageType,
    ramType,
    brand,
    estilo,
  } = Route.useSearch();
  const { products, total } = Route.useLoaderData();
  const navigate = useNavigate({ from: "/tienda" });

  const [searchTerm, setSearchTerm] = useState(q || "");
  const [selectedProduct, setSelectedProduct] = useState<CvaProduct | null>(null);
  const [extra, setExtra] = useState<{
    key: string;
    products: CvaProduct[];
    total: number;
  } | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const subSegment = seg ?? "todos";

  const selectedCategory = CATEGORIES.find((c) => c.slug === categoria);
  const subSegments =
    categoria === "monitores"
      ? MONITOR_SEGMENTS
      : categoria === "perifericos"
        ? PERIFERICOS_SEGMENTS
        : categoria === "sonido"
          ? SONIDO_SEGMENTS
          : categoria === "accesorios"
            ? ACCESORIOS_SEGMENTS
            : null;

  /**
   * Identifica la consulta actual. Las páginas extra solo se muestran si
   * pertenecen a esta misma consulta, evitando duplicados mientras el loader
   * cambia de categoría, búsqueda, orden o subsegmento.
   */
  const queryKey = [
    categoria ?? "",
    q ?? "",
    orden ?? "",
    seg ?? "",
    gpuBrand ?? "",
    cpuSocket ?? "",
    moboSocket ?? "",
    moboBrand ?? "",
    psuCertification ?? "",
    psuWattRange ?? "",
    psuModular ?? "",
    storageType ?? "",
    ramType ?? "",
    brand ?? "",
    estilo ?? "",
  ].join("\u0001");

  /* Slider de categorías: flechas laterales para llegar a las que quedan ocultas */
  const pillsRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updatePillScroll = useCallback(() => {
    const el = pillsRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = pillsRef.current;
    updatePillScroll();
    el?.addEventListener("scroll", updatePillScroll, { passive: true });
    window.addEventListener("resize", updatePillScroll);
    return () => {
      el?.removeEventListener("scroll", updatePillScroll);
      window.removeEventListener("resize", updatePillScroll);
    };
  }, [updatePillScroll]);

  const scrollPills = (direction: 1 | -1) => {
    const el = pillsRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction * Math.max(220, el.clientWidth * 0.6),
      behavior: "smooth",
    });
  };

  /* Productos cargados (página inicial + "ver más"); el servidor ya filtró y ordenó */
  const activeExtra = extra?.key === queryKey ? extra : null;
  const allProducts = activeExtra ? [...products, ...activeExtra.products] : products;
  const resultCount = activeExtra?.total ?? total;

  const loadMore = async () => {
    if (loadingMore) return;
    setLoadingMore(true);
    try {
      const group =
        categoria && GROUPED_CATEGORIES.has(categoria) && seg ? (seg as AccessoryGroup) : undefined;
      const perifericosGroup =
        categoria === "perifericos" && seg ? (seg as PerifericosGroup) : undefined;
      const sonidoGroup = categoria === "sonido" && seg ? (seg as SonidoGroup) : undefined;
      const segment = categoria === "monitores" && seg ? (seg as MonitorSegment) : undefined;
      const { products: next, total: nextTotal } = await getCatalogFn({
        data: {
          ...(categoria ? { categoria } : {}),
          ...(q ? { search: q } : {}),
          ...(orden ? { sort: orden } : {}),
          ...(group ? { group } : {}),
          ...(perifericosGroup ? { perifericosGroup } : {}),
          ...(sonidoGroup ? { sonidoGroup } : {}),
          ...(segment ? { segment } : {}),
          ...(gpuBrand ? { gpuBrand: gpuBrand as GpuBrand } : {}),
          ...(cpuSocket ? { cpuSocket: cpuSocket as CpuSocket } : {}),
          ...(moboSocket ? { moboSocket: moboSocket as MoboSocket } : {}),
          ...(moboBrand ? { moboBrand: moboBrand as MoboBrand } : {}),
          ...(psuCertification ? { psuCertification: psuCertification as PsuCertification } : {}),
          ...(psuWattRange ? { psuWattRange: psuWattRange as PsuWattRange } : {}),
          ...(psuModular ? { psuModular: psuModular as PsuModularType } : {}),
          ...(storageType ? { storageType: storageType as StorageType } : {}),
          ...(ramType ? { ramType: ramType as RamType } : {}),
          ...(brand ? { brand } : {}),
          ...(estilo ? { estilo: estilo as PerifericosEstilo } : {}),
          offset: allProducts.length,
          limit: PAGE_SIZE,
        },
      });
      setExtra({
        key: queryKey,
        products: [...(activeExtra?.products ?? []), ...next],
        total: nextTotal,
      });
    } catch (e) {
      console.error("Error loading more products:", e);
      toast.error("No se pudieron cargar más productos");
    } finally {
      setLoadingMore(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({
      search: {
        ...(categoria ? { categoria } : {}),
        ...(searchTerm.trim() ? { q: searchTerm.trim() } : {}),
        ...(orden ? { orden } : {}),
      },
    });
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    navigate({
      search: {
        ...(categoria ? { categoria } : {}),
        ...(orden ? { orden } : {}),
      },
    });
  };

  // Limpiar la búsqueda (texto y parámetro `q`) al cambiar de categoría.
  const prevCategoria = useRef(categoria);
  useEffect(() => {
    if (prevCategoria.current === categoria) return;
    prevCategoria.current = categoria;
    setSearchTerm("");
    if (q) {
      navigate({
        search: {
          ...(categoria ? { categoria } : {}),
          ...(orden ? { orden } : {}),
        },
        replace: true,
      });
    }
  }, [categoria, q, orden, navigate]);

  const handleFilterChange = (filterKey: string, value: string | undefined) => {
    const newSearch: Record<string, string | undefined> = {
      ...(categoria ? { categoria } : {}),
      ...(value ? { [filterKey]: value } : {}),
      ...(orden ? { orden } : {}),
      ...(seg ? { seg } : {}),
      ...(gpuBrand && filterKey !== "gpuBrand" ? { gpuBrand } : {}),
      ...(cpuSocket && filterKey !== "cpuSocket" ? { cpuSocket } : {}),
      ...(moboSocket && filterKey !== "moboSocket" ? { moboSocket } : {}),
      ...(moboBrand && filterKey !== "moboBrand" ? { moboBrand } : {}),
      ...(psuCertification && filterKey !== "psuCertification" ? { psuCertification } : {}),
      ...(psuWattRange && filterKey !== "psuWattRange" ? { psuWattRange } : {}),
      ...(psuModular && filterKey !== "psuModular" ? { psuModular } : {}),
      ...(storageType && filterKey !== "storageType" ? { storageType } : {}),
      ...(ramType && filterKey !== "ramType" ? { ramType } : {}),
      ...(brand && filterKey !== "brand" ? { brand } : {}),
      ...(estilo && filterKey !== "estilo" ? { estilo } : {}),
    };
    navigate({ search: newSearch });
  };

  return (
    <CartProvider>
      <MorphingIslandNavbar />
      <main className="mx-auto max-w-6xl px-4 pb-20 pt-28 md:pt-36">
        {/* Migas de pan */}
        <nav
          aria-label="Migas de pan"
          className="mb-6 flex items-center gap-2 text-xs text-muted-foreground"
        >
          <Link to="/" className="transition-colors hover:text-foreground">
            Inicio
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/tienda" search={{}} className="text-foreground">
            Tienda
          </Link>
          {selectedCategory && (
            <>
              <span aria-hidden="true">/</span>
              <span className="text-primary">{selectedCategory.label}</span>
            </>
          )}
        </nav>

        {/* Encabezado y buscador */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="label-tech text-glow">Catálogo de Hardware</p>
            <h1 className="mt-2 text-3xl font-semibold md:text-4xl">
              {selectedCategory ? selectedCategory.label : "Componentes y Piezas"}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {selectedCategory
                ? `Explora piezas verificadas de ${selectedCategory.label.toLowerCase()} con stock y garantía oficial.`
                : "Componentes originales con compatibilidad certificada por técnicos reales."}
            </p>
          </div>

          {/* Barra de Búsqueda */}
          <form
            onSubmit={handleSearchSubmit}
            className="relative flex w-full max-w-sm items-center"
          >
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar modelo, monitor, teclado, procesador..."
              className="w-full rounded-full border border-border bg-card/80 py-2.5 pl-10 pr-9 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <Search className="absolute left-3.5 size-4 text-muted-foreground" />
            {searchTerm && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute right-3 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </form>
        </div>

        {/* Selector de categorías en pastillas horizontales, con flechas laterales */}
        <div className="mt-6 flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Ver categorías anteriores"
            onClick={() => scrollPills(-1)}
            disabled={!canScrollLeft}
            className={cn(
              "grid size-8 flex-none place-items-center rounded-full border border-border bg-card/80 text-foreground transition hover:border-primary hover:text-primary",
              canScrollLeft ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          >
            <ChevronLeft className="size-4" />
          </button>

          <div className="relative min-w-0 flex-1">
            <div
              ref={pillsRef}
              className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none"
            >
              <Link
                to="/tienda"
                search={{ ...(q ? { q } : {}), ...(orden ? { orden } : {}) }}
                className={cn(
                  "flex-none rounded-full px-4 py-2 text-xs font-medium transition-colors",
                  !categoria
                    ? "bg-primary text-primary-foreground shadow-glow"
                    : "border border-border bg-card/60 text-muted-foreground hover:bg-card hover:text-foreground",
                )}
              >
                Todos
              </Link>
              {CATEGORIES.map((cat) => {
                const active = cat.slug === categoria;
                return (
                  <Link
                    key={cat.slug}
                    to="/tienda"
                    search={{
                      categoria: cat.slug,
                      ...(orden ? { orden } : {}),
                    }}
                    className={cn(
                      "flex flex-none items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-colors",
                      active
                        ? "bg-primary text-primary-foreground shadow-glow"
                        : "border border-border bg-card/60 text-muted-foreground hover:bg-card hover:text-foreground",
                    )}
                  >
                    <cat.icon className="size-3.5" />
                    <span>{cat.label}</span>
                  </Link>
                );
              })}
            </div>

            {/* Difuminado lateral para indicar que hay más categorías */}
            <div
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-background to-transparent transition-opacity duration-200",
                canScrollLeft ? "opacity-100" : "opacity-0",
              )}
            />
            <div
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-background to-transparent transition-opacity duration-200",
                canScrollRight ? "opacity-100" : "opacity-0",
              )}
            />
          </div>

          <button
            type="button"
            aria-label="Ver más categorías"
            onClick={() => scrollPills(1)}
            disabled={!canScrollRight}
            className={cn(
              "grid size-8 flex-none place-items-center rounded-full border border-border bg-card/80 text-foreground transition hover:border-primary hover:text-primary",
              canScrollRight ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          >
            <ChevronRight className="size-4" />
          </button>
        </div>

        {/* Filtros específicos por categoría */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {/* Subsegmentos (Monitores, Periféricos, Sonido, Accesorios) */}
          {subSegments && (
            <div className="flex flex-wrap items-center gap-1.5">
              {subSegments.map((sub) => {
                const active = subSegment === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() =>
                      navigate({
                        search: {
                          ...(categoria ? { categoria } : {}),
                          ...(orden ? { orden } : {}),
                          ...(sub.id !== "todos" ? { seg: sub.id } : {}),
                        },
                      })
                    }
                    className={cn(
                      "rounded-full px-3.5 py-1.5 text-[11px] font-medium transition-colors",
                      active
                        ? "border border-cyan/50 bg-navy text-cyan"
                        : "border border-border bg-card/40 text-muted-foreground hover:bg-card hover:text-foreground",
                    )}
                  >
                    {sub.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Filtros adicionales por categoría */}
          {categoria === "tarjetas-de-video" && (
            <FilterDropdown
              label="Marca GPU"
              options={GPU_BRANDS}
              value={gpuBrand}
              onChange={(v) => handleFilterChange("gpuBrand", v)}
              placeholder="Marca GPU"
            />
          )}

          {categoria === "procesadores" && (
            <FilterDropdown
              label="Socket"
              options={CPU_SOCKETS}
              value={cpuSocket}
              onChange={(v) => handleFilterChange("cpuSocket", v)}
              placeholder="Socket"
            />
          )}

          {categoria === "tarjetas-madre" && (
            <>
              <FilterDropdown
                label="Marca"
                options={MOBO_BRANDS}
                value={moboBrand}
                onChange={(v) => handleFilterChange("moboBrand", v)}
                placeholder="Marca"
                clearLabel="Todas"
              />
              <FilterDropdown
                label="Socket"
                options={MOBO_SOCKETS}
                value={moboSocket}
                onChange={(v) => handleFilterChange("moboSocket", v)}
                placeholder="Socket"
              />
            </>
          )}

          {categoria === "fuentes-de-poder" && (
            <>
              <FilterDropdown
                label="Certificación"
                options={PSU_CERTIFICATIONS}
                value={psuCertification}
                onChange={(v) => handleFilterChange("psuCertification", v)}
                placeholder="80 Plus"
              />
              <FilterDropdown
                label="Watts"
                options={PSU_WATT_RANGES}
                value={psuWattRange}
                onChange={(v) => handleFilterChange("psuWattRange", v)}
                placeholder="Watts"
              />
              <FilterDropdown
                label="Modularidad"
                options={PSU_MODULAR_TYPES}
                value={psuModular}
                onChange={(v) => handleFilterChange("psuModular", v)}
                placeholder="Modular"
              />
            </>
          )}

          {categoria === "gabinetes" && (
            <FilterDropdown
              label="Marca"
              options={GABINETE_BRANDS}
              value={brand}
              onChange={(v) => handleFilterChange("brand", v)}
              placeholder="Marca"
              clearLabel="Todas"
            />
          )}

          {categoria === "almacenamiento" && (
            <div className="flex flex-wrap items-center gap-1.5">
              <FilterDropdown
                label="Marca"
                options={STORAGE_BRANDS}
                value={brand}
                onChange={(v) => handleFilterChange("brand", v)}
                placeholder="Marca"
                clearLabel="Todas"
              />
              <FilterDropdown
                label="Tipo"
                options={STORAGE_TYPES}
                value={storageType}
                onChange={(v) => handleFilterChange("storageType", v)}
                placeholder="Tipo"
              />
            </div>
          )}

          {categoria === "memoria-ram" && (
            <div className="flex flex-wrap items-center gap-1.5">
              <FilterDropdown
                label="Marca"
                options={RAM_BRANDS}
                value={brand}
                onChange={(v) => handleFilterChange("brand", v)}
                placeholder="Marca"
                clearLabel="Todas"
              />
              <FilterDropdown
                label="Tipo RAM"
                options={RAM_TYPES}
                value={ramType}
                onChange={(v) => handleFilterChange("ramType", v)}
                placeholder="DDR"
              />
            </div>
          )}

          {categoria === "perifericos" && (
            <div className="flex flex-wrap items-center gap-1.5">
              <FilterDropdown
                label="Marca"
                options={PERIFERICOS_BRANDS}
                value={brand}
                onChange={(v) => handleFilterChange("brand", v)}
                placeholder="Marca"
                clearLabel="Todas"
              />
              <FilterDropdown
                label="Estilo"
                options={PERIFERICOS_ESTILOS}
                value={estilo}
                onChange={(v) => handleFilterChange("estilo", v)}
                placeholder="Estilo"
              />
            </div>
          )}
        </div>

        {/* Resultados + orden por precio */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            {resultCount} {resultCount === 1 ? "producto" : "productos"}
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <ArrowUpDown className="size-3.5" />
              Ordenar
            </span>
            {SORT_OPTIONS.map((opt) => {
              const active = (orden ?? undefined) === opt.value;
              return (
                <Link
                  key={opt.label}
                  to="/tienda"
                  search={{
                    ...(categoria ? { categoria } : {}),
                    ...(q ? { q } : {}),
                    ...(opt.value ? { orden: opt.value } : {}),
                    ...(seg ? { seg } : {}),
                    ...(gpuBrand ? { gpuBrand } : {}),
                    ...(cpuSocket ? { cpuSocket } : {}),
                    ...(moboSocket ? { moboSocket } : {}),
                    ...(moboBrand ? { moboBrand } : {}),
                    ...(psuCertification ? { psuCertification } : {}),
                    ...(psuWattRange ? { psuWattRange } : {}),
                    ...(psuModular ? { psuModular } : {}),
                    ...(storageType ? { storageType } : {}),
                    ...(ramType ? { ramType } : {}),
                    ...(brand ? { brand } : {}),
                    ...(estilo ? { estilo } : {}),
                  }}
                  className={cn(
                    "flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors",
                    active
                      ? "bg-primary text-primary-foreground shadow-glow"
                      : "border border-border bg-card/60 text-muted-foreground hover:bg-card hover:text-foreground",
                  )}
                >
                  <opt.icon className="size-3.5" />
                  {opt.label}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Cuadrícula de Productos */}
        <div className="mt-6">
          {allProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-card/40 px-6 py-16 text-center">
              <Cpu className="size-12 text-muted-foreground/40" />
              <h2 className="mt-4 font-display text-lg font-semibold">
                No encontramos productos en esta búsqueda
              </h2>
              <p className="mt-2 max-w-md text-sm text-muted-foreground">
                Estamos actualizando el catálogo o el modelo solicitado está agotado. Escríbenos y
                nuestro equipo te cotiza la pieza exacta con entrega rápida.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={whatsappUrl("Hola, busco una pieza que no vi en la tienda:")}
                  target="_blank"
                  rel="noreferrer"
                  className={btn.primary}
                >
                  <MessageCircle className="size-4" /> Consultar por WhatsApp
                </a>
                <Link to="/tienda" search={{}} className={btn.ghost}>
                  Ver todos los productos
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {allProducts.map((p) => (
                  <ProductCard key={p.id} product={p} onSelect={setSelectedProduct} />
                ))}
              </div>
              {allProducts.length < resultCount && (
                <div className="mt-10 flex flex-col items-center gap-2">
                  <p className="text-xs text-muted-foreground">
                    Mostrando {allProducts.length} de {resultCount} productos
                  </p>
                  <button
                    type="button"
                    onClick={loadMore}
                    disabled={loadingMore}
                    className={btn.ghost}
                  >
                    {loadingMore ? "Cargando…" : "Ver más productos"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
      <ProductDetailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      <FinalCta />
      <Footer />
    </CartProvider>
  );
}
