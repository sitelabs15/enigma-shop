import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  Check,
  Cpu,
  Heart,
  Loader2,
  MessageCircle,
  Search,
  ShieldCheck,
  ShoppingCart,
  Truck,
  X,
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
import { getCvaProductsFn, type CvaProduct } from "@/lib/cva";

export const Route = createFileRoute("/tienda")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { categoria?: string; q?: string } => {
    const categoria = search["categoria"];
    const q = search["q"];
    return {
      ...(typeof categoria === "string" ? { categoria } : {}),
      ...(typeof q === "string" ? { q } : {}),
    };
  },
  loaderDeps: ({ search: { categoria, q } }) => ({ categoria, q }),
  loader: async ({ deps: { categoria, q } }) => {
    try {
      const products = await getCvaProductsFn({
        data: {
          ...(categoria ? { categoria } : {}),
          ...(q ? { search: q } : {}),
        },
      });
      return { products };
    } catch (e) {
      console.error("Error loading products:", e);
      return { products: [] };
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
          <span className="font-mono truncate max-w-[150px]">
            SKU: {product.sku}
          </span>
          <span className="flex items-center gap-1 text-cyan">
            <span
              className={cn(
                "size-1.5 rounded-full",
                product.inStock ? "bg-cyan" : "bg-amber-400",
              )}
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
        <div
          className="mt-3 flex flex-col gap-2"
          onClick={(e) => e.stopPropagation()}
        >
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

function TiendaPage() {
  const { categoria, q } = Route.useSearch();
  const { products } = Route.useLoaderData();
  const navigate = useNavigate({ from: "/tienda" });

  const [searchTerm, setSearchTerm] = useState(q || "");
  const [selectedProduct, setSelectedProduct] = useState<CvaProduct | null>(null);

  const selectedCategory = CATEGORIES.find((c) => c.slug === categoria);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({
      search: {
        ...(categoria ? { categoria } : {}),
        ...(searchTerm.trim() ? { q: searchTerm.trim() } : {}),
      },
    });
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    navigate({
      search: {
        ...(categoria ? { categoria } : {}),
      },
    });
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
              placeholder="Buscar modelo, tarjeta, procesador..."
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

        {/* Selector de categorías en pastillas horizontales */}
        <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <Link
            to="/tienda"
            search={{ ...(q ? { q } : {}) }}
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
                search={{ categoria: cat.slug, ...(q ? { q } : {}) }}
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

        {/* Cuadrícula de Productos */}
        <div className="mt-8">
          {products.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-card/40 px-6 py-16 text-center">
              <Cpu className="size-12 text-muted-foreground/40" />
              <h2 className="mt-4 font-display text-lg font-semibold">
                No encontramos productos en esta búsqueda
              </h2>
              <p className="mt-2 max-w-md text-sm text-muted-foreground">
                Estamos actualizando el catálogo o el modelo solicitado está agotado.
                Escríbenos y nuestro equipo te cotiza la pieza exacta con entrega rápida.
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
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} onSelect={setSelectedProduct} />
              ))}
            </div>
          )}
        </div>
      </main>
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
      <FinalCta />
      <Footer />
    </CartProvider>
  );
}
