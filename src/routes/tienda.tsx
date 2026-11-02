import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, MessageCircle, Sparkles } from "lucide-react";
import { CartProvider } from "@/components/site/cart";
import { MorphingIslandNavbar } from "@/components/ui/morphing-island-navbar";
import { FinalCta, Footer } from "@/components/site/sections";
import { btn, Reveal } from "@/components/site/primitives";
import { CATEGORIES } from "@/data/categories";
import { whatsappUrl } from "@/lib/contact";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/tienda")({
  validateSearch: (search: Record<string, unknown>): { categoria?: string } => {
    const categoria = search["categoria"];
    return typeof categoria === "string" ? { categoria } : {};
  },
  head: () => ({
    meta: [
      { title: "Tienda — Categorías | Enigma Shop" },
      {
        name: "description",
        content:
          "Explora todas las categorías de componentes de PC: procesadores, tarjetas de video, RAM, almacenamiento, fuentes, gabinetes y enfriamiento.",
      },
      { property: "og:title", content: "Tienda — Categorías | Enigma Shop" },
      {
        property: "og:description",
        content: "Componentes de PC con stock real y asesoría técnica.",
      },
    ],
  }),
  component: TiendaPage,
});

function TiendaPage() {
  const { categoria } = Route.useSearch();
  const selected = CATEGORIES.find((c) => c.slug === categoria);

  return (
    <CartProvider>
      <MorphingIslandNavbar />
      <main className="mx-auto max-w-6xl px-5 pb-16 pt-32 md:pt-36">
        <nav
          aria-label="Migas de pan"
          className="mb-6 flex items-center gap-2 text-sm text-muted-foreground"
        >
          <Link to="/" className="transition-colors hover:text-foreground">
            Inicio
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/tienda" search={{}} className="text-foreground">
            Tienda
          </Link>
          {selected && (
            <>
              <span aria-hidden="true">/</span>
              <span>{selected.label}</span>
            </>
          )}
        </nav>

        <header className="max-w-2xl">
          <p className="label-tech text-glow">Tienda</p>
          <h1 className="mt-3 text-3xl font-semibold md:text-4xl">
            {selected ? selected.label : "Todas las categorías"}
          </h1>
          <p className="mt-4 text-muted-foreground">
            {selected
              ? "Estamos preparando el catálogo de esta categoría. Mientras tanto, escríbenos y te cotizamos las piezas disponibles."
              : "Todo lo que necesitas para armar o mejorar tu equipo. Elige una categoría y te ayudamos a encontrar la pieza correcta."}
          </p>
        </header>

        {selected ? (
          <section className="mt-8 flex flex-col gap-6 rounded-3xl border border-border bg-card p-7 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-navy text-cyan">
                <selected.icon className="size-6" />
              </span>
              <div>
                <p className="font-display font-semibold">Catálogo en preparación</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Cotizamos {selected.label.toLowerCase()} con compatibilidad verificada y garantía.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={whatsappUrl()}
                target="_blank"
                rel="noreferrer"
                className={cn(btn.primary, "whitespace-nowrap")}
              >
                <MessageCircle className="size-4" /> Cotizar por WhatsApp
              </a>
              <Link to="/tienda" search={{}} className={cn(btn.ghost, "whitespace-nowrap")}>
                <ArrowLeft className="size-4" /> Ver todas
              </Link>
            </div>
          </section>
        ) : (
          <div className="mt-8 flex items-center gap-3 rounded-2xl border border-border bg-card/50 px-5 py-4 text-sm text-muted-foreground">
            <Sparkles className="size-4 shrink-0 text-primary" />
            <span>Selecciona una categoría para ver las opciones disponibles.</span>
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((cat, i) => {
            const Icon = cat.icon;
            const active = cat.slug === categoria;
            return (
              <Reveal key={cat.slug} delay={i * 60} className="h-full">
                <Link
                  to="/tienda"
                  search={{ categoria: cat.slug }}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "card-tech group flex h-full flex-col rounded-2xl p-6 transition duration-300 hover:-translate-y-1 hover:border-brand",
                    active && "border-primary",
                  )}
                >
                  <span className="grid size-12 place-items-center rounded-xl bg-navy text-cyan transition-colors duration-300 group-hover:text-primary">
                    <Icon className="size-6" />
                  </span>
                  <h2 className="mt-5 font-display text-lg font-semibold">{cat.label}</h2>
                  <p className="mt-1 flex-1 text-sm text-muted-foreground">
                    Piezas con stock real y garantía.
                  </p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-foreground group-hover:text-primary">
                    Ver categoría{" "}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </main>
      <FinalCta />
      <Footer />
    </CartProvider>
  );
}
