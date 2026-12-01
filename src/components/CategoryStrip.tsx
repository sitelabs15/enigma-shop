"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, ChevronsRight } from "lucide-react";
import { CATEGORIES } from "@/data/categories";

/* ────────────────────────────────────────────────
   Constants
──────────────────────────────────────────────── */
const EASE = [0.22, 1, 0.36, 1] as const;
const STAGGER_MS = 60;

/* ────────────────────────────────────────────────
   CategoryCard
──────────────────────────────────────────────── */
function CategoryCard({
  cat,
  index,
  inView,
}: {
  cat: (typeof CATEGORIES)[number];
  index: number;
  inView: boolean;
}) {
  const reduce = useReducedMotion();
  const [imgError, setImgError] = useState(false);
  const Icon = cat.icon;
  const hasImage = Boolean(cat.image) && !imgError;

  const cardVariants = {
    hidden: { opacity: 0, y: reduce ? 0 : 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        delay: reduce ? 0 : index * (STAGGER_MS / 1000),
        ease: EASE,
      },
    },
  };

  return (
    <motion.li
      variants={cardVariants}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
      className="flex-none snap-start"
    >
      <a
        href={`/tienda?categoria=${cat.slug}`}
        className={[
          "group flex flex-col items-center rounded-xl border p-3 outline-none",
          "bg-[#0C1220] border-[#4A4145]/40",
          /* hover */
          "hover:border-[#E85A28]/60 hover:shadow-[0_4px_20px_-4px_rgba(238,96,51,0.25)]",
          /* focus */
          "focus-visible:ring-2 focus-visible:ring-[#E85A28]",
          /* transitions — only transform + opacity + shadow + border-color */
          "transition-[transform,box-shadow,border-color] duration-300 ease-out",
          /* lift on hover */
          reduce ? "" : "hover:-translate-y-1 active:scale-[0.98]",
          /* fixed width per breakpoint */
          "w-24 sm:w-28 lg:w-auto",
        ].join(" ")}
        aria-label={cat.label}
      >
        {/* Image area — fixed aspect ratio to prevent layout shift */}
        <div className="relative aspect-square w-full overflow-hidden">
          {/* Fallback icon — always underneath, visible until the image loads */}
          <div className="flex h-full w-full items-center justify-center">
            <Icon
              className="h-[52%] w-[52%] text-cyan/70 transition-colors duration-300 group-hover:text-[#E85A28]"
              strokeWidth={1.4}
            />
          </div>
          {hasImage && (
            <img
              src={cat.image}
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
              onError={() => setImgError(true)}
              className={[
                "absolute inset-0 h-full w-full object-contain",
                "transition-transform duration-300 ease-out will-change-transform",
                reduce ? "" : "group-hover:scale-[1.08]",
              ].join(" ")}
            />
          )}
        </div>

        {/* Label */}
        <span
          className={[
            "mt-2 text-center font-sans text-[10px] font-semibold uppercase leading-tight tracking-widest",
            "text-[#F2F3F6] transition-colors duration-300",
            "group-hover:text-[#E85A28]",
          ].join(" ")}
        >
          {cat.label}
        </span>
      </a>
    </motion.li>
  );
}

/* ────────────────────────────────────────────────
   CategoryStrip (main export)
──────────────────────────────────────────────── */
export default function CategoryStrip() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, margin: "-60px" });

  /* Flechas para desplazar el carrusel en móvil/tablet */
  const scrollerRef = useRef<HTMLUListElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    updateScrollState();
    el?.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    return () => {
      el?.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [updateScrollState]);

  const scrollCategories = (direction: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction * Math.max(200, el.clientWidth * 0.75),
      behavior: reduce ? "auto" : "smooth",
    });
  };

  const headerVariants = {
    hidden: { opacity: 0, y: reduce ? 0 : 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: EASE },
    },
  };

  return (
    <section
      ref={sectionRef}
      id="categorias"
      aria-labelledby="cat-strip-heading"
      className="mx-auto w-full max-w-[1200px] scroll-mt-24 px-4 py-6"
    >
      {/* ── Header row ── */}
      <motion.div
        variants={headerVariants}
        initial="hidden"
        animate={inView ? "visible" : "hidden"}
        className="mb-4 flex items-center justify-between gap-4"
      >
        {/* Left: title + orange slash accent */}
        <div className="flex items-center gap-3">
          <h2
            id="cat-strip-heading"
            className="font-display text-sm font-semibold uppercase tracking-widest text-[#F2F3F6] sm:text-base"
          >
            Comprar por categoría
          </h2>
          {/* Slanted dash accent */}
          <span
            aria-hidden="true"
            className="inline-block h-5 w-[3px] -skew-x-12 rounded-sm bg-[#E85A28]"
          />
        </div>

        {/* Right: "Ver todas" link */}
        <a
          href="/tienda"
          className="group flex items-center gap-1 text-xs font-medium text-[#F2F3F6]/70 transition-colors duration-200 hover:text-[#F2F3F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85A28] sm:text-sm"
        >
          <span>Ver todas las categorías</span>
          <ChevronsRight
            className={[
              "h-4 w-4 text-[#E85A28] transition-transform duration-200",
              reduce ? "" : "group-hover:translate-x-1",
            ].join(" ")}
          />
        </a>
      </motion.div>

      {/* ── Cards ── */}

      {/* Mobile: horizontal scroll with snap, hidden scrollbar, arrows + fades */}
      <div className="relative lg:hidden">
        {/* Left edge fade */}
        <div
          aria-hidden="true"
          className={[
            "pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#04060D] to-transparent transition-opacity duration-200",
            canScrollLeft ? "opacity-100" : "opacity-0",
          ].join(" ")}
        />
        {/* Right edge fade */}
        <div
          aria-hidden="true"
          className={[
            "pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#04060D] to-transparent transition-opacity duration-200",
            canScrollRight ? "opacity-100" : "opacity-0",
          ].join(" ")}
        />
        <button
          type="button"
          aria-label="Ver categorías anteriores"
          onClick={() => scrollCategories(-1)}
          disabled={!canScrollLeft}
          className={[
            "absolute left-0 top-1/2 z-20 grid size-8 -translate-y-1/2 place-items-center rounded-full",
            "border border-[#4A4145]/60 bg-[#0C1220]/90 text-[#F2F3F6] shadow-lg backdrop-blur",
            "transition hover:border-[#E85A28] hover:text-[#E85A28]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85A28]",
            canScrollLeft ? "opacity-100" : "pointer-events-none opacity-0",
          ].join(" ")}
        >
          <ChevronLeft className="size-4" />
        </button>
        <ul
          ref={scrollerRef}
          className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-2 scrollbar-none"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {CATEGORIES.map((cat, i) => (
            <CategoryCard key={cat.slug} cat={cat} index={i} inView={inView} />
          ))}
        </ul>
        <button
          type="button"
          aria-label="Ver más categorías"
          onClick={() => scrollCategories(1)}
          disabled={!canScrollRight}
          className={[
            "absolute right-0 top-1/2 z-20 grid size-8 -translate-y-1/2 place-items-center rounded-full",
            "border border-[#4A4145]/60 bg-[#0C1220]/90 text-[#F2F3F6] shadow-lg backdrop-blur",
            "transition hover:border-[#E85A28] hover:text-[#E85A28]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85A28]",
            canScrollRight ? "opacity-100" : "pointer-events-none opacity-0",
          ].join(" ")}
        >
          <ChevronRight className="size-4" />
        </button>
      </div>

      {/* Desktop / Tablet: grid */}
      <ul className="hidden grid-cols-4 gap-2 lg:grid lg:grid-cols-6 xl:grid-cols-11">
        {CATEGORIES.map((cat, i) => (
          <CategoryCard key={cat.slug} cat={cat} index={i} inView={inView} />
        ))}
      </ul>
    </section>
  );
}
