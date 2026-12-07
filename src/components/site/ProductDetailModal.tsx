import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  Cpu,
  Heart,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Truck,
  X,
  ZoomIn,
  ZoomOut,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/site/cart";
import { btn, formatMXN } from "@/components/site/primitives";
import { whatsappUrl } from "@/lib/contact";
import { cn } from "@/lib/utils";
import type { CvaProduct } from "@/lib/cva";

interface ProductDetailModalProps {
  product: CvaProduct | null;
  onClose: () => void;
}

export function ProductDetailModal({ product, onClose }: ProductDetailModalProps) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [addingState, setAddingState] = useState<"idle" | "loading" | "done">("idle");
  const [fav, setFav] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Zoom states
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [isHoverZoom, setIsHoverZoom] = useState(false);
  const [isZoomLocked, setIsZoomLocked] = useState(false);
  const imageContainerRef = useRef<HTMLDivElement>(null);

  // Reset states when product changes
  useEffect(() => {
    setQty(1);
    setAddingState("idle");
    setImgError(false);
    setIsZoomLocked(false);
    setIsHoverZoom(false);
  }, [product?.id]);

  // Handle ESC key and block body scroll
  useEffect(() => {
    if (!product) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const isZoomed = isHoverZoom || isZoomLocked;
  const hasImage = Boolean(product.image) && !imgError;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageContainerRef.current) return;
    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomPos({ x, y });
  };

  const handleAddToCart = () => {
    if (addingState !== "idle") return;
    setAddingState("loading");
    setTimeout(() => {
      for (let i = 0; i < qty; i++) {
        add({ id: product.id, name: product.name, price: product.price });
      }
      setAddingState("done");
      toast.success(
        qty > 1 ? `${qty} unidades agregadas al carrito` : "Agregado al carrito",
        { description: product.name },
      );
      setTimeout(() => setAddingState("idle"), 1400);
    }, 350);
  };

  // Extraer etiquetas clave de la descripción para especificaciones rápidas
  const specs = product.name
    .split(/[\/,]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 2 && s.length < 35 && !s.toUpperCase().includes(product.brand.toUpperCase()))
    .slice(0, 6);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 md:p-8">
        {/* Backdrop con desenfoque - se adapta al tema */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/85 backdrop-blur-md dark:bg-black/90"
        />

        {/* Ventana Modal estilo Marketplace - se adapta al tema claro/oscuro */}
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-product-title"
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: "spring", stiffness: 350, damping: 28 }}
          className="relative z-10 flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] md:flex-row"
        >
          {/* Botón "X" en la esquina superior derecha */}
          <button
            type="button"
            aria-label="Cerrar detalle de producto"
            onClick={onClose}
            className="absolute right-4 top-4 z-30 flex size-10 items-center justify-center rounded-full border border-border/80 bg-card/80 text-foreground backdrop-blur-md transition-all duration-200 hover:scale-105 hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="size-5" />
          </button>

          {/* ════════ COLUMNA IZQUIERDA: Visor de Imagen con Zoom ════════ */}
          <div className="relative flex flex-1 flex-col items-center justify-center bg-card/50 p-4 sm:p-6 md:p-8">
            <div className="absolute inset-0 bg-hero opacity-30 pointer-events-none" />
            <div className="absolute inset-0 bg-grid opacity-20 pointer-events-none" />

            {/* Contenedor interactivo de zoom */}
            <div
              ref={imageContainerRef}
              onMouseMove={handleMouseMove}
              onMouseEnter={() => setIsHoverZoom(true)}
              onMouseLeave={() => setIsHoverZoom(false)}
              onClick={() => setIsZoomLocked(!isZoomLocked)}
              className={cn(
                "relative flex aspect-square w-full max-w-[440px] items-center justify-center overflow-hidden rounded-2xl border border-border/40 bg-background/60 select-none",
                hasImage ? (isZoomed ? "cursor-zoom-out" : "cursor-zoom-in") : "cursor-default",
              )}
            >
              {hasImage ? (
                <img
                  src={product.image}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  decoding="async"
                  onError={() => setImgError(true)}
                  style={{
                    transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                    transform: isZoomed ? "scale(2.3)" : "scale(1)",
                  }}
                  className="max-h-[90%] max-w-[90%] object-contain transition-transform duration-150 ease-out will-change-transform"
                />
              ) : (
                <div className="flex flex-col items-center gap-3 text-muted-foreground/60">
                  <Cpu className="size-24 text-brand" strokeWidth={1.2} />
                  <span className="text-xs">Foto ilustrativa no disponible</span>
                </div>
              )}

              {/* Badges sobre la imagen */}
              <div className="absolute left-3 top-3 flex flex-col gap-1.5 pointer-events-none">
                {product.isPromotion && (
                  <span className="label-tech rounded-full bg-primary px-2.5 py-1 text-[10px] font-bold text-primary-foreground shadow-glow">
                    OFERTA {product.discountPercentage ? `· ${product.discountPercentage}` : ""}
                  </span>
                )}
                <span className="label-tech rounded-full border border-border bg-card/90 px-2.5 py-1 text-[10px] text-muted-foreground backdrop-blur-sm">
                  {product.brand}
                </span>
              </div>

              {/* Botón de favorito flotante */}
              <button
                type="button"
                aria-label="Guardar en favoritos"
                onClick={(e) => {
                  e.stopPropagation();
                  setFav(!fav);
                }}
                className="absolute left-3 bottom-3 rounded-full border border-border/60 bg-card/80 p-2 backdrop-blur-sm transition hover:bg-card"
              >
                <Heart
                  className={cn(
                    "size-4 transition-colors",
                    fav ? "fill-primary text-primary" : "text-muted-foreground",
                  )}
                />
              </button>
            </div>

            {/* Barra de Controles de Zoom */}
            {hasImage && (
              <div className="mt-3 flex items-center justify-between w-full max-w-[440px] text-[11px] text-muted-foreground px-1">
                <span className="flex items-center gap-1.5">
                  {isZoomed ? <ZoomOut className="size-3.5 text-primary" /> : <ZoomIn className="size-3.5 text-cyan" />}
                  {isZoomed ? "Zoom activo (2.3x)" : "Pasa el cursor o haz clic para zoom"}
                </span>

                {isZoomLocked && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsZoomLocked(false);
                      setIsHoverZoom(false);
                    }}
                    className="flex items-center gap-1 text-xs text-primary hover:underline"
                  >
                    <RotateCcw className="size-3" /> Restaurar
                  </button>
                )}
              </div>
            )}
          </div>

          {/* ════════ COLUMNA DERECHA: Ficha de Detalles y Compra ════════ */}
          <div className="flex w-full md:w-[440px] lg:w-[480px] flex-col justify-between overflow-y-auto border-t md:border-t-0 md:border-l border-border bg-card p-5 sm:p-7 md:p-8 pt-14 sm:pt-14 md:pt-14">
            <div className="space-y-4">
              {/* Categoría y disponibilidad (con margen a la derecha para no tocar la 'X') */}
              <div className="flex items-center justify-between text-xs pr-8">
                <span className="label-tech text-cyan">{product.category}</span>
                <span className="flex items-center gap-1.5 font-medium">
                  <span
                    className={cn(
                      "size-2 rounded-full",
                      product.inStock ? "bg-cyan" : "bg-amber-400",
                    )}
                  />
                  <span className={product.inStock ? "text-cyan" : "text-amber-400"}>
                    {product.inStock ? "En stock (Envío 24-48h)" : "Bajo pedido (3-5 días)"}
                  </span>
                </span>
              </div>

              {/* Título Principal */}
              <h2
                id="modal-product-title"
                className="font-sans text-base sm:text-lg font-semibold leading-snug text-foreground"
              >
                {product.name}
              </h2>

              {/* SKU y Garantía */}
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="rounded-md border border-border bg-background/50 px-2 py-0.5 font-mono text-[11px]">
                  SKU: {product.sku}
                </span>
                <span>·</span>
                <span className="flex items-center gap-1">
                  <ShieldCheck className="size-3.5 text-cyan" />
                  Garantía: {product.warranty}
                </span>
              </div>

              {/* Bloque de Precio */}
              <div className="rounded-2xl border border-border/80 bg-background/60 p-4">
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-mono">
                  Precio final con IVA
                </p>
                <div className="mt-1 flex items-baseline gap-2.5">
                  <span
                    className={cn(
                      "font-display text-2xl sm:text-3xl font-bold tracking-tight",
                      product.originalPrice ? "text-primary" : "text-foreground",
                    )}
                  >
                    {formatMXN(product.price)}
                  </span>
                  {product.originalPrice && (
                    <span className="text-sm text-muted-foreground line-through">
                      {formatMXN(product.originalPrice)}
                    </span>
                  )}
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <Sparkles className="size-3 text-cyan" />
                  Facturación disponible (CFDI) · Pago con Tarjeta, SPEI y OXXO
                </p>
              </div>

              {/* Especificaciones destacadas */}
              {specs.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground font-mono mb-2">
                    Características técnicas
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {specs.map((spec, i) => (
                      <span
                        key={i}
                        className="rounded-lg border border-border/60 bg-card/60 px-2.5 py-1 text-[11px] text-foreground/90"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Garantías de confianza */}
              <div className="space-y-2 border-t border-border/60 pt-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Truck className="size-4 text-primary shrink-0" />
                  <span>Envío asegurado a todo México con guía de rastreo.</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="size-4 text-cyan shrink-0" />
                  <span>Compatibilidad verificada por técnicos de Enigma Core.</span>
                </div>
              </div>
            </div>

            {/* ════════ Acciones de Compra y Carrito ════════ */}
            <div className="mt-6 space-y-3 border-t border-border pt-4">
              {/* Selector de cantidad */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Cantidad:</span>
                <div className="flex items-center gap-3 rounded-full border border-border bg-background/60 px-3 py-1">
                  <button
                    type="button"
                    aria-label="Disminuir cantidad"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    disabled={qty <= 1}
                    className="text-muted-foreground hover:text-foreground disabled:opacity-40 transition"
                  >
                    <Minus className="size-3.5" />
                  </button>
                  <span className="w-6 text-center text-xs font-semibold">{qty}</span>
                  <button
                    type="button"
                    aria-label="Aumentar cantidad"
                    onClick={() => setQty((q) => q + 1)}
                    className="text-muted-foreground hover:text-foreground transition"
                  >
                    <Plus className="size-3.5" />
                  </button>
                </div>
              </div>

              {/* Botón Agregar al carrito */}
              <button
                type="button"
                onClick={handleAddToCart}
                className={cn(
                  "flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold transition-all duration-200",
                  addingState === "done"
                    ? "bg-navy text-cyan"
                    : btn.primary,
                )}
              >
                {addingState === "loading" ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : addingState === "done" ? (
                  <>
                    <Check className="size-4" /> ¡Agregado al carrito!
                  </>
                ) : (
                  <>
                    <ShoppingCart className="size-4" />
                    {qty > 1
                      ? `Agregar ${qty} al carrito · ${formatMXN(product.price * qty)}`
                      : `Agregar al carrito · ${formatMXN(product.price)}`}
                  </>
                )}
              </button>

              {/* Botón WhatsApp */}
              <a
                href={whatsappUrl(
                  `Hola Enigma Core, me interesa el producto: ${product.name} (SKU: ${product.sku}) - Precio: ${formatMXN(product.price)}. ¿Tienen disponibilidad inmediata?`,
                )}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full border border-border bg-background/60 py-2.5 text-xs font-semibold text-muted-foreground transition hover:border-primary hover:text-foreground"
              >
                <MessageCircle className="size-4 text-primary" />
                Preguntar a un técnico por WhatsApp
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
