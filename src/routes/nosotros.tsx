import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  Cpu,
  Headset,
  MessageCircle,
  Monitor,
  ShieldCheck,
  Truck,
  Wrench,
} from "lucide-react";
import { CartProvider } from "@/components/site/cart";
import { MorphingIslandNavbar } from "@/components/ui/morphing-island-navbar";
import { CircuitTraces } from "@/components/site/CircuitTraces";
import { btn, Counter, Reveal, SectionHead } from "@/components/site/primitives";
import { FinalCta, Footer } from "@/components/site/sections";
import { WHATSAPP_DISPLAY, whatsappUrl } from "@/lib/contact";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/nosotros")({
  head: () => ({
    meta: [
      { title: "Nosotros — Enigma Shop | Soluciones Tecnológicas & Hardware" },
      {
        name: "description",
        content:
          "Conoce Enigma Shop: especialistas en armado de PC a medida, venta de componentes verificados y servicio técnico en todo México.",
      },
      {
        property: "og:title",
        content: "Nosotros — Enigma Shop | Soluciones Tecnológicas & Hardware",
      },
      {
        property: "og:description",
        content:
          "Técnicos reales, compatibilidad verificada, garantía por escrito y envíos a los 32 estados de México.",
      },
    ],
  }),
  component: NosotrosPage,
});

const metrics = [
  { icon: Monitor, n: 1200, s: "+", label: "Equipos armados" },
  { icon: Wrench, n: 3500, s: "+", label: "Reparaciones" },
  { icon: ShieldCheck, n: 12, s: " meses", label: "Garantía en armado" },
  { icon: Truck, n: 32, s: " estados", label: "Envíos a todo México" },
];

const pillars = [
  {
    icon: Cpu,
    title: "Compatibilidad verificada",
    desc: "Validamos socket, memoria, fuente de poder y dimensiones antes de recomendar o ensamblar cualquier pieza.",
  },
  {
    icon: Wrench,
    title: "Servicio técnico transparente",
    desc: "Diagnóstico gratuito y presupuesto claro por WhatsApp o correo antes de realizar cualquier reparación.",
  },
  {
    icon: ShieldCheck,
    title: "Pruebas de estrés y garantía",
    desc: "Cada equipo armado pasa por cableado limpio, instalación de sistema y pruebas térmicas con 12 meses de garantía.",
  },
  {
    icon: Headset,
    title: "Asesoría directa y humana",
    desc: "Sin respuestas genéricas: hablas directo con técnicos reales que entienden gaming, edición, oficina y workstations.",
  },
];

const specialties = [
  {
    title: "Catálogo de hardware y periféricos",
    desc: "Procesadores, tarjetas gráficas, almacenamiento, monitores y accesorios de marcas oficiales con envío asegurado.",
    points: [
      "Stock actualizado y garantía de fábrica",
      "Facturación CFDI disponible en tus compras",
      "Pago seguro con tarjeta, Mercado Pago, SPEI y OXXO",
    ],
    cta: "Explorar tienda",
    href: "/tienda",
  },
  {
    title: "Armado de PC a medida",
    desc: "Cotizamos tu equipo según el uso que le darás y los periféricos extra que necesites, optimizando cada peso.",
    points: [
      "Cotización personalizada por WhatsApp",
      "Ensamble profesional y gestión de cables",
      "Entrega lista para conectar y usar",
    ],
    cta: "Cotizar mi PC",
    href: "/#configurador",
  },
  {
    title: "Mantenimiento y upgrades",
    desc: "Alarga la vida útil de tu PC o laptop con limpieza profunda, cambio de pasta térmica y actualización de piezas.",
    points: [
      "Diagnóstico sin costo",
      "Atención el mismo día en mantenimientos",
      "Garantía por escrito en cada trabajo",
    ],
    cta: "Ver servicios",
    href: "/#servicios",
  },
];

function NosotrosPage() {
  return (
    <CartProvider>
      <MorphingIslandNavbar />
      <main className="mx-auto max-w-6xl px-4 pb-12 pt-28 md:pt-36">
        {/* Migas de pan */}
        <nav
          aria-label="Migas de pan"
          className="mb-6 flex items-center gap-2 text-xs text-muted-foreground"
        >
          <Link to="/" className="transition-colors hover:text-foreground">
            Inicio
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-primary">Nosotros</span>
        </nav>

        {/* Hero */}
        <section className="bg-cta relative overflow-hidden rounded-3xl border border-border p-8 md:p-14">
          <div className="bg-grid absolute inset-0 opacity-60" />
          <CircuitTraces className="opacity-50" />
          <div className="relative max-w-3xl">
            <p className="label-tech text-cyan">Sobre Enigma Shop</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-5xl">
              Hardware real, armados honestos y técnicos que sí te escuchan
            </h1>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground md:text-lg">
              En Enigma Shop nos dedicamos a que compres o armes tu computadora con total certeza.
              Combinamos un catálogo actualizado de componentes, monitores y accesorios con servicio
              técnico especializado, asesoría directa y envíos asegurados a todo México.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/tienda" search={{}} className={btn.primary}>
                Ver catálogo <ArrowRight className="size-4" />
              </Link>
              <a
                href={whatsappUrl("Hola Enigma Shop, quiero platicar con un asesor.")}
                target="_blank"
                rel="noreferrer"
                className={btn.ghost}
              >
                <MessageCircle className="size-4" /> Hablar por WhatsApp
              </a>
            </div>
          </div>
        </section>

        {/* Métricas */}
        <section className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
          {metrics.map((m, i) => (
            <Reveal
              key={m.label}
              delay={i * 70}
              className="card-tech flex items-center gap-4 rounded-2xl p-5"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-navy text-cyan">
                <m.icon className="size-5" />
              </span>
              <div>
                <p className="font-display text-xl font-semibold">
                  <Counter to={m.n} suffix={m.s} />
                </p>
                <p className="text-xs text-muted-foreground md:text-sm">{m.label}</p>
              </div>
            </Reveal>
          ))}
        </section>

        {/* Pilares */}
        <section className="py-20">
          <SectionHead
            label="Nuestra forma de trabajar"
            title="Por qué elegir Enigma Shop"
            sub="Cuidamos cada detalle desde la cotización de piezas hasta el soporte postventa."
          />
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {pillars.map((p, i) => (
              <Reveal key={p.title} delay={i * 80}>
                <div className="card-tech flex h-full flex-col rounded-2xl p-6">
                  <span className="grid size-11 place-items-center rounded-xl bg-navy text-primary">
                    <p.icon className="size-5" />
                  </span>
                  <h2 className="mt-5 font-display text-lg font-semibold">{p.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Qué hacemos */}
        <section className="pb-20">
          <SectionHead
            label="Soluciones Tecnológicas"
            title="Todo lo que necesitas en un solo lugar"
          />
          <div className="grid gap-5 md:grid-cols-3">
            {specialties.map((item, i) => (
              <Reveal key={item.title} delay={i * 90}>
                <div
                  className={cn(
                    "card-tech flex h-full flex-col rounded-2xl p-6",
                    i === 1 && "border-animated",
                  )}
                >
                  <h2 className="font-display text-xl font-semibold">{item.title}</h2>
                  <p className="mt-2 text-sm text-muted-foreground">{item.desc}</p>
                  <ul className="mt-5 flex-1 space-y-2 text-sm text-muted-foreground">
                    {item.points.map((pt) => (
                      <li key={pt} className="flex gap-2">
                        <Check className="mt-0.5 size-4 shrink-0 text-brand" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href={item.href}
                    className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-foreground transition hover:text-primary"
                  >
                    {item.cta} <ArrowRight className="size-4" />
                  </a>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Atención directa */}
        <section className="pb-12">
          <Reveal className="rounded-3xl border border-border bg-card/70 p-8 md:p-10">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl">
                <p className="label-tech text-cyan">Atención directa</p>
                <h2 className="mt-2 text-2xl font-semibold md:text-3xl">
                  ¿Tienes un proyecto o necesitas cotización para empresa o estudio?
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Escríbenos directamente por WhatsApp al{" "}
                  <span className="font-medium text-foreground">{WHATSAPP_DISPLAY}</span> y un
                  técnico de nuestro equipo te ayudará paso a paso.
                </p>
              </div>
              <a
                href={whatsappUrl("Hola Enigma Shop, me gustaría recibir asesoría.")}
                target="_blank"
                rel="noreferrer"
                className={btn.primary}
              >
                <MessageCircle className="size-4" /> Contactar ahora
              </a>
            </div>
          </Reveal>
        </section>
      </main>
      <FinalCta />
      <Footer />
    </CartProvider>
  );
}
