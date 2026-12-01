import { useCallback, useEffect, useState } from "react";
import { motion, useReducedMotion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CircuitTraces } from "@/components/site/CircuitTraces";

/* ------------------------------------------------------------------ */
/*  Slides — `image` apunta a /public/banners/*.                       */
/*  Si no hay imagen, se renderiza la BrandSlide animada de Enigma.    */
/*  Tamaño recomendado: 1600×640 px (2.5 : 1) WebP/AVIF.              */
/* ------------------------------------------------------------------ */
export type OfferSlide = {
  id: string;
  href: string;
  alt: string;
  image?: string;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  cta?: string;
};

export const OFFER_SLIDES: OfferSlide[] = [
  {
    id: "hardware-15",
    href: "#categorias",
    alt: "Hasta 15% de descuento en hardware seleccionado",
    eyebrow: "Oferta de temporada",
    title: "Hasta 15% OFF en hardware seleccionado",
    subtitle: "Procesadores, tarjetas de video, RAM y más. Vigencia limitada.",
    cta: "Ver ofertas",
  },
  {
    id: "arma-tu-pc",
    href: "#configurador",
    alt: "Arma tu PC con compatibilidad verificada",
    eyebrow: "Arma tu PC",
    title: "Configura tu equipo con compatibilidad verificada",
    subtitle: "Elige el uso y tu presupuesto. Nosotros validamos cada pieza.",
    cta: "Empezar",
  },
  {
    id: "mantenimiento",
    href: "#servicios",
    alt: "Mantenimiento preventivo desde $599",
    eyebrow: "Servicio técnico",
    title: "Mantenimiento preventivo desde $599",
    subtitle: "Limpieza profunda, cambio de pasta térmica y revisión completa.",
    cta: "Agendar",
  },
  {
    id: "envio-gratis",
    href: "#categorias",
    alt: "Envío gratis en compras desde $2,500",
    eyebrow: "Envíos a todo México",
    title: "Envío gratis en compras desde $2,500",
    subtitle: "Pago seguro, meses sin intereses y garantía en todas las piezas.",
    cta: "Comprar ahora",
  },
];

/* ------------------------------------------------------------------ */
const AUTOPLAY_MS = 5000;
const GAP_PCT = 3; // separación entre slides (% del ancho de la slide)
const EASE = [0.22, 1, 0.36, 1] as const;

/** Distancia circular de la slide `i` respecto a la activa (-n/2 … n/2). */
function offsetOf(i: number, active: number, n: number) {
  let d = (i - active) % n;
  if (d > n / 2) d -= n;
  if (d < -n / 2) d += n;
  return d;
}

type Props = {
  slides?: OfferSlide[];
  intervalMs?: number;
  className?: string;
};

export default function OffersBanner({
  slides = OFFER_SLIDES,
  intervalMs = AUTOPLAY_MS,
  className = "",
}: Props) {
  const n = slides.length;
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(false);

  // Track which images failed to load so we fall back to BrandSlide
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const paused = hovered || focused || hidden;

  const go = useCallback((i: number) => setActive(((i % n) + n) % n), [n]);
  const next = useCallback(() => setActive((a) => (a + 1) % n), [n]);
  const prev = useCallback(() => setActive((a) => (a - 1 + n) % n), [n]);

  // Pausa si la pestaña no está visible.
  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const onPanEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -50) next();
    else if (info.offset.x > 50) prev();
  };

  if (n === 0) return null;

  return (
    <motion.section
      aria-roledescription="carrusel"
      aria-label="Ofertas destacadas"
      initial={{ opacity: 0, y: reduce ? 0 : 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: EASE }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") next();
        if (e.key === "ArrowLeft") prev();
      }}
      className={`relative mx-auto w-full max-w-[1200px] select-none ${className}`}
    >
      <style>{`
        @keyframes offers-progress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        .offers-progress { transform-origin: left center; animation-name: offers-progress; animation-timing-function: linear; animation-fill-mode: forwards; }
      `}</style>

      {/* Viewport */}
      <motion.div
        onPanEnd={onPanEnd}
        className="relative mx-auto aspect-[16/9] w-full touch-pan-y overflow-x-clip sm:aspect-[3.2/1]"
      >
        {slides.map((s, i) => {
          const d = offsetOf(i, active, n);
          const isActive = d === 0;
          const isNeighbor = Math.abs(d) === 1;
          const zoom = isActive && hovered && !reduce;
          const hasImage = !!s.image && !imgErrors[s.id];

          return (
            <motion.div
              key={s.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} de ${n}`}
              aria-hidden={!isActive}
              initial={false}
              animate={{
                x: `${d * (100 + GAP_PCT)}%`,
                scale: isActive ? 1 : 0.92,
                opacity: isActive ? 1 : isNeighbor ? 0.4 : 0,
              }}
              transition={{ duration: reduce ? 0 : 0.85, ease: EASE }}
              style={{ zIndex: isActive ? 2 : 1 }}
              className="absolute inset-y-0 left-[6%] w-[88%] sm:left-[11%] sm:w-[78%]"
            >
              <a
                href={s.href}
                tabIndex={isActive ? 0 : -1}
                onClick={(e) => {
                  if (!isActive) {
                    e.preventDefault();
                    go(i);
                  }
                }}
                className="group relative block h-full w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0C1220] shadow-[0_20px_60px_-20px_rgba(238,96,51,0.35)] outline-none focus-visible:ring-2 focus-visible:ring-[#E85A28]"
              >
                {/* Imagen o slide de marca (esta capa es la que hace zoom) */}
                <div
                  className={`absolute inset-0 transition-transform duration-[900ms] ease-out will-change-transform ${
                    zoom ? "scale-[1.05]" : "scale-100"
                  }`}
                >
                  {hasImage ? (
                    <img
                      src={s.image}
                      alt={s.alt}
                      loading={i === 0 ? "eager" : "lazy"}
                      decoding="async"
                      draggable={false}
                      className="h-full w-full object-cover"
                      onError={() =>
                        setImgErrors((prev) => ({ ...prev, [s.id]: true }))
                      }
                    />
                  ) : (
                    <BrandSlide slide={s} index={i} show={isActive} />
                  )}
                </div>

                {/* Viñeta sutil para legibilidad de controles */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />

                {/* Barra de progreso: recorre los 5 s y avanza al terminar */}
                {isActive && (
                  <div className="absolute inset-x-0 bottom-0 h-1 bg-white/10">
                    <span
                      key={`${active}`}
                      className="offers-progress block h-full w-full bg-gradient-to-r from-[#E85A28] to-[#EE6033] shadow-[0_0_12px_rgba(238,96,51,0.9)]"
                      style={{
                        animationDuration: `${intervalMs}ms`,
                        animationPlayState: paused ? "paused" : "running",
                      }}
                      onAnimationEnd={next}
                    />
                  </div>
                )}
              </a>
            </motion.div>
          );
        })}

        {/* Flechas */}
        <ArrowButton side="left" onClick={prev} />
        <ArrowButton side="right" onClick={next} />
      </motion.div>

      {/* Puntos */}
      <div className="mt-4 flex items-center justify-center gap-2" role="tablist" aria-label="Seleccionar oferta">
        {slides.map((s, i) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-label={`Ir a la oferta ${i + 1}`}
            onClick={() => go(i)}
            className={`h-2 rounded-full outline-none transition-all duration-500 ease-out focus-visible:ring-2 focus-visible:ring-[#E85A28] ${
              i === active ? "w-7 bg-[#E85A28]" : "w-2 bg-white/25 hover:bg-white/50"
            }`}
          />
        ))}
      </div>

      <span className="sr-only" aria-live={paused ? "polite" : "off"}>
        Oferta {active + 1} de {n}: {slides[active]!.alt}
      </span>
    </motion.section>
  );
}

/* ----------------------------- Piezas ----------------------------- */

function ArrowButton({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "left" ? "Oferta anterior" : "Siguiente oferta"}
      className={`absolute top-1/2 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-[#04060D]/60 text-[#F2F3F6] backdrop-blur-md transition duration-300 hover:scale-110 hover:border-[#E85A28]/60 hover:bg-[#E85A28] focus-visible:ring-2 focus-visible:ring-[#E85A28] sm:size-12 ${
        side === "left" ? "left-1 sm:left-3" : "right-1 sm:right-3"
      }`}
    >
      <Icon className="size-5 sm:size-6" />
    </button>
  );
}

function BrandSlide({ slide, index, show }: { slide: OfferSlide; index: number; show: boolean }) {
  const glow = index % 2 === 0 ? "from-[#233B8B]/70" : "from-[#0B2A5C]/80";
  const item = (delay: number) => ({
    initial: false as const,
    animate: { opacity: show ? 1 : 0, y: show ? 0 : 14 },
    transition: { duration: 0.7, delay: show ? delay : 0, ease: EASE },
  });

  return (
    <div className="relative h-full w-full bg-[#04060D]">
      <div className={`absolute -left-1/4 -top-1/2 h-[140%] w-[70%] rounded-full bg-gradient-to-br ${glow} to-transparent blur-3xl`} />
      <div className="absolute -bottom-1/2 -right-1/4 h-[140%] w-[60%] rounded-full bg-gradient-to-tl from-[#EE6033]/40 to-transparent blur-3xl" />
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: "radial-gradient(#F2F3F6 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />
      {/* Trazos de circuito animados (decorativos) */}
      <CircuitTraces className="opacity-80" paused={!show} />
      <div className="relative flex h-full max-w-[34rem] flex-col justify-center gap-2 px-6 sm:gap-3 sm:px-12">
        {slide.eyebrow && (
          <motion.span
            {...item(0.15)}
            className="font-display text-[10px] font-semibold uppercase tracking-[0.25em] text-[#EE6033] sm:text-xs"
          >
            {slide.eyebrow}
          </motion.span>
        )}
        {slide.title && (
          <motion.h3
            {...item(0.25)}
            className="font-display text-xl font-bold leading-tight text-[#F2F3F6] sm:text-3xl"
          >
            {slide.title}
          </motion.h3>
        )}
        {slide.subtitle && (
          <motion.p {...item(0.35)} className="hidden text-sm text-[#75808C] sm:block">
            {slide.subtitle}
          </motion.p>
        )}
        {slide.cta && (
          <motion.span
            {...item(0.45)}
            className="mt-1 inline-flex w-fit items-center rounded-full bg-[#E85A28] px-5 py-2 text-xs font-semibold text-white shadow-[0_8px_24px_-8px_rgba(238,96,51,0.8)] sm:text-sm"
          >
            {slide.cta}
          </motion.span>
        )}
      </div>
    </div>
  );
}

