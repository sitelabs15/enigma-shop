import { useState, type MouseEvent } from "react";
import {
  ArrowRight, Check, Cpu, CreditCard, Gamepad2, HardDrive, Headset, MessageCircle,
  Monitor, Palette, Radio, ShieldCheck, Briefcase, Truck, Wrench, Fan, Zap, CalendarCheck, Search, ClipboardCheck, PackageCheck, Star,
} from "lucide-react";
import { toast } from "sonner";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { btn, Counter, formatMXN, Logo, Reveal, SectionHead } from "./primitives";
import { CircuitTraces } from "./CircuitTraces";
import { useCart } from "./cart";
import { whatsappUrl } from "@/lib/contact";
import { cn } from "@/lib/utils";


const trust = [
  { icon: Monitor, n: 1200, s: "+", t: "Equipos armados" },
  { icon: Wrench, n: 3500, s: "+", t: "Reparaciones" },
  { icon: ShieldCheck, n: 12, s: " meses", t: "Garantía en armado" },
  { icon: Truck, n: 32, s: " estados", t: "Envíos a todo México" },
];

export function TrustBar() {
  return (
    <section className="border-y border-border/50">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-5 py-10 md:grid-cols-4">
        {trust.map((t, i) => (
          <Reveal key={t.t} delay={i * 80} className="flex items-center gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-navy text-cyan"><t.icon className="size-5" /></span>
            <div>
              <p className="font-display text-xl font-semibold"><Counter to={t.n} suffix={t.s} /></p>
              <p className="text-sm text-muted-foreground">{t.t}</p>
            </div>
          </Reveal>
        ))}
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap justify-center gap-x-8 gap-y-2 px-5 pb-8 text-sm text-muted-foreground">
        <span className="flex items-center gap-2"><CreditCard className="size-4 text-brand" /> Pago seguro y MSI</span>
        <span className="flex items-center gap-2"><Headset className="size-4 text-brand" /> Soporte técnico real</span>
        <span className="flex items-center gap-2"><Truck className="size-4 text-brand" /> Envío gratis desde {formatMXN(2500)}</span>
      </div>
    </section>
  );
}

function Spotlight({ children, className }: { children: React.ReactNode; className?: string }) {
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const on = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };
  return (
    <div onMouseMove={on} className={cn("card-tech group relative overflow-hidden rounded-2xl", className)}>
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: `radial-gradient(320px circle at ${pos.x}% ${pos.y}%, color-mix(in oklab, var(--orange) 18%, transparent), transparent 70%)` }}
      />
      <div className="relative">{children}</div>
    </div>
  );
}

const paths = [
  { icon: Cpu, t: "Componentes", d: "CPU, GPU, RAM y más, con stock real y compatibilidad verificada.", href: "#categorias", cta: "Ver tienda" },
  { icon: Monitor, t: "Arma tu PC", d: "Elige el uso y tu presupuesto; nosotros validamos cada pieza.", href: "#configurador", cta: "Empezar", featured: true },
  { icon: Wrench, t: "Servicio técnico", d: "Mantenimiento, diagnóstico gratis y reparación con seguimiento.", href: "#servicios", cta: "Agendar" },
];

export function Paths() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-24">
      <SectionHead label="Empieza aquí" title="¿Qué necesitas hoy?" />
      <div className="grid gap-5 md:grid-cols-3">
        {paths.map((p, i) => (
          <Reveal key={p.t} delay={i * 100}>
            <Spotlight className={cn("h-full p-7", p.featured && "border-animated")}>
              {p.featured && <span className="label-tech absolute right-0 top-0 rounded-full bg-navy px-3 py-1 text-cyan">Recomendado</span>}
              <span className="grid size-12 place-items-center rounded-xl bg-navy text-primary"><p.icon className="size-6" /></span>
              <h3 className="mt-6 text-xl font-semibold">{p.t}</h3>
              <p className="mt-2 text-muted-foreground">{p.d}</p>
              <a href={p.href} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:text-primary">
                {p.cta} <ArrowRight className="size-4 transition group-hover:translate-x-1" />
              </a>
            </Spotlight>
          </Reveal>
        ))}
      </div>
    </section>
  );
}


const uses = [
  { id: "gaming", icon: Gamepad2, t: "Gaming", d: "Altos FPS en 1440p", from: 15000 },
  { id: "edicion", icon: Palette, t: "Edición", d: "Video, 3D y diseño", from: 23200 },
  { id: "oficina", icon: Briefcase, t: "Oficina", d: "Rápida y silenciosa", from: 10250 },
  { id: "streaming", icon: Radio, t: "Streaming", d: "Jugar y transmitir", from: 19900 },
];

type Part = { name: string; price: number };
type PCBuild = { id: string; name: string; desc: string; parts: Part[] };

const builds: Record<string, PCBuild[]> = {
  gaming: [
    {
      id: "gaming-1080",
      name: "Gaming 1080p",
      desc: "60+ FPS en alta calidad",
      parts: [
        { name: "Ryzen 5 5600", price: 2650 },
        { name: "RTX 3050 8 GB", price: 4300 },
        { name: "Tarjeta madre B550M", price: 1700 },
        { name: "16 GB DDR4 3200", price: 950 },
        { name: "SSD NVMe 1 TB", price: 1150 },
        { name: "Fuente 650 W 80+ Bronze", price: 1050 },
        { name: "Gabinete ATX + 3 ventiladores", price: 1300 },
        { name: "Armado, Windows y pruebas", price: 1900 },
      ],
    },
    {
      id: "gaming-1440",
      name: "Gaming 1440p",
      desc: "Alto rendimiento para QHD",
      parts: [
        { name: "Ryzen 7 5700X", price: 3200 },
        { name: "RTX 4060 Ti 16 GB", price: 8900 },
        { name: "Tarjeta madre B550", price: 1900 },
        { name: "32 GB DDR4 3600", price: 1900 },
        { name: "SSD NVMe 2 TB", price: 2100 },
        { name: "Fuente 750 W 80+ Gold", price: 1600 },
        { name: "Gabinete + refrigeración líquida", price: 2600 },
        { name: "Armado, Windows y pruebas", price: 1900 },
      ],
    },
    {
      id: "gaming-4k",
      name: "Gaming 4K",
      desc: "Máximo rendimiento y futuro",
      parts: [
        { name: "Ryzen 7 7800X3D", price: 7900 },
        { name: "RTX 4070 Ti Super", price: 18500 },
        { name: "Tarjeta madre B650", price: 3500 },
        { name: "32 GB DDR5 6000", price: 3200 },
        { name: "SSD NVMe 2 TB Gen 4", price: 2100 },
        { name: "Fuente 850 W 80+ Gold", price: 2200 },
        { name: "Gabinete + AIO 360 mm", price: 3800 },
        { name: "Armado, Windows y pruebas", price: 1900 },
      ],
    },
  ],
  edicion: [
    {
      id: "edicion-1080",
      name: "Edición 1080p",
      desc: "Video y diseño sin esperas",
      parts: [
        { name: "Ryzen 5 7600", price: 3900 },
        { name: "RTX 4060 8 GB", price: 5900 },
        { name: "Tarjeta madre B650", price: 3200 },
        { name: "32 GB DDR5 5600", price: 3200 },
        { name: "SSD NVMe 2 TB", price: 2100 },
        { name: "Fuente 650 W 80+ Gold", price: 1500 },
        { name: "Gabinete con buen flujo de aire", price: 1500 },
        { name: "Armado, Windows y pruebas", price: 1900 },
      ],
    },
    {
      id: "edicion-4k",
      name: "Edición 4K",
      desc: "Renderizado y color profesional",
      parts: [
        { name: "Ryzen 9 7900", price: 7200 },
        { name: "RTX 4070 Ti Super", price: 18500 },
        { name: "Tarjeta madre B650E", price: 4500 },
        { name: "64 GB DDR5 6000", price: 5800 },
        { name: "SSD NVMe 4 TB Gen 4", price: 4200 },
        { name: "Fuente 850 W 80+ Gold", price: 2200 },
        { name: "Gabinete + AIO 360 mm", price: 3800 },
        { name: "Armado, Windows y pruebas", price: 1900 },
      ],
    },
  ],
  oficina: [
    {
      id: "oficina-esencial",
      name: "Oficina esencial",
      desc: "Productividad y multitarea",
      parts: [
        { name: "Ryzen 5 5600G", price: 2600 },
        { name: "Gráficos integrados Radeon", price: 0 },
        { name: "Tarjeta madre B550M", price: 1700 },
        { name: "16 GB DDR4 3200", price: 950 },
        { name: "SSD NVMe 1 TB", price: 1150 },
        { name: "Fuente 500 W 80+", price: 850 },
        { name: "Gabinete compacto", price: 1100 },
        { name: "Armado, Windows y pruebas", price: 1900 },
      ],
    },
    {
      id: "oficina-plus",
      name: "Oficina plus",
      desc: "Más potencia y silencio",
      parts: [
        { name: "Ryzen 5 8600G", price: 3800 },
        { name: "Gráficos integrados Radeon", price: 0 },
        { name: "Tarjeta madre B650", price: 3200 },
        { name: "32 GB DDR5 5600", price: 3200 },
        { name: "SSD NVMe 1 TB", price: 1150 },
        { name: "Fuente 550 W 80+ Gold", price: 1300 },
        { name: "Gabinete compacto silencioso", price: 1400 },
        { name: "Armado, Windows y pruebas", price: 1900 },
      ],
    },
  ],
  streaming: [
    {
      id: "streaming-1080",
      name: "Streaming 1080p",
      desc: "Juega y transmite a la vez",
      parts: [
        { name: "Ryzen 7 5700X", price: 3200 },
        { name: "RTX 3060 12 GB", price: 5900 },
        { name: "Tarjeta madre B550", price: 1900 },
        { name: "32 GB DDR4 3600", price: 1900 },
        { name: "SSD NVMe 2 TB", price: 2100 },
        { name: "Fuente 650 W 80+ Gold", price: 1500 },
        { name: "Gabinete con buen flujo de aire", price: 1500 },
        { name: "Armado, Windows y pruebas", price: 1900 },
      ],
    },
    {
      id: "streaming-1440",
      name: "Streaming 1440p",
      desc: "Streaming y gaming exigente",
      parts: [
        { name: "Ryzen 7 7800X3D", price: 7900 },
        { name: "RTX 4070 Super", price: 12500 },
        { name: "Tarjeta madre B650", price: 3500 },
        { name: "32 GB DDR5 6000", price: 3200 },
        { name: "SSD NVMe 2 TB Gen 4", price: 2100 },
        { name: "Fuente 750 W 80+ Gold", price: 1800 },
        { name: "Gabinete + AIO 240 mm", price: 3000 },
        { name: "Armado, Windows y pruebas", price: 1900 },
      ],
    },
  ],
};

const buildTotal = (b: PCBuild) => b.parts.reduce((sum, p) => sum + p.price, 0);

export function Configurator() {
  const [step, setStep] = useState(0);
  const [useIdx, setUseIdx] = useState(0);
  const [buildIdx, setBuildIdx] = useState(0);
  const { add } = useCart();

  const steps = ["Uso", "Presupuesto", "Piezas", "Resumen"];
  const chosenUse = uses[useIdx]!;
  const options = builds[chosenUse.id]!;
  const chosenBuild = options[buildIdx] ?? options[0]!;
  const total = buildTotal(chosenBuild);
  const waHref = whatsappUrl(
    `Hola, quiero cotizar la PC "${chosenBuild.name}" (${chosenUse.t}) por ${formatMXN(total)}. ¿Me ayudan?`,
  );

  const addBuild = () => {
    add({ id: chosenBuild.id, name: `PC ${chosenBuild.name}`, price: total });
    toast.success("PC agregada al carrito", { description: `${chosenBuild.name} · ${formatMXN(total)}` });
  };

  return (
    <section id="configurador" className="scroll-mt-24 px-5 py-24">
      <Reveal className="bg-cta relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-border p-8 md:p-12">
        <div className="bg-grid absolute inset-0 opacity-60" />
        <CircuitTraces className="opacity-50" />
        <div className="relative">
          <ol className="mb-8 flex flex-wrap items-center gap-2">
            {steps.map((s, i) => (
              <li key={s} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => i < step && setStep(i)}
                  aria-current={step === i ? "step" : undefined}
                  className={cn(
                    "label-tech grid size-7 place-items-center rounded-full transition",
                    i === step
                      ? "bg-primary text-primary-foreground"
                      : i < step
                        ? "border border-primary/60 text-foreground hover:border-primary"
                        : "border border-border text-muted-foreground",
                  )}
                >
                  {i + 1}
                </button>
                <span className={cn("text-sm", i <= step ? "text-foreground" : "text-muted-foreground")}>{s}</span>
                {i < steps.length - 1 && <span className="mx-1 h-px w-6 bg-border" />}
              </li>
            ))}
          </ol>

          {step === 0 && (
            <>
              <h2 className="text-3xl font-semibold md:text-4xl">¿Para qué usarás tu PC?</h2>
              <p className="mt-3 text-muted-foreground">Elige una opción y te mostramos armados recomendados.</p>
              <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
                {uses.map((u, i) => (
                  <button
                    key={u.id}
                    onClick={() => {
                      setUseIdx(i);
                      setBuildIdx(0);
                    }}
                    aria-pressed={useIdx === i}
                    className={cn(
                      "rounded-2xl border p-5 text-left transition",
                      useIdx === i ? "border-primary bg-background/70 shadow-glow" : "border-border bg-background/40 hover:border-brand",
                    )}
                  >
                    <u.icon className={cn("size-7", useIdx === i ? "text-primary" : "text-cyan")} />
                    <p className="mt-4 font-display font-semibold">{u.t}</p>
                    <p className="text-sm text-muted-foreground">{u.d}</p>
                    <p className="mt-3 text-xs text-muted-foreground">desde <span className="text-foreground">{formatMXN(u.from)}</span></p>
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <h2 className="text-3xl font-semibold md:text-4xl">Elige tu presupuesto</h2>
              <p className="mt-3 text-muted-foreground">Armados para {chosenUse.t.toLowerCase()} con piezas compatibles entre sí.</p>
              <div className="mt-8 grid gap-3 md:grid-cols-3">
                {options.map((b, i) => {
                  const bTotal = buildTotal(b);
                  return (
                    <button
                      key={b.id}
                      onClick={() => setBuildIdx(i)}
                      aria-pressed={buildIdx === i}
                      className={cn(
                        "flex h-full flex-col rounded-2xl border p-5 text-left transition",
                        buildIdx === i ? "border-primary bg-background/70 shadow-glow" : "border-border bg-background/40 hover:border-brand",
                      )}
                    >
                      <p className="font-display font-semibold">{b.name}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{b.desc}</p>
                      <p className="mt-4 font-display text-2xl font-semibold">{formatMXN(bTotal)}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{b.parts.length} piezas + armado</p>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-3xl font-semibold md:text-4xl">{chosenBuild.name}</h2>
                  <p className="mt-3 text-muted-foreground">Revisa las piezas de tu armado. Todo incluye armado, Windows y pruebas.</p>
                </div>
                <p className="font-display text-3xl font-semibold text-primary">{formatMXN(total)}</p>
              </div>
              <ul className="mt-8 grid gap-2 sm:grid-cols-2">
                {chosenBuild.parts.map((p) => (
                  <li key={p.name} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/40 px-4 py-3 text-sm">
                    <span className="flex items-center gap-2">
                      <Check className="size-4 shrink-0 text-brand" /> {p.name}
                    </span>
                    <span className="shrink-0 text-muted-foreground">{p.price === 0 ? "Incluido" : formatMXN(p.price)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="text-3xl font-semibold md:text-4xl">Tu PC está lista</h2>
              <p className="mt-3 text-muted-foreground">
                {chosenBuild.name} para {chosenUse.t.toLowerCase()} · {chosenBuild.parts.length} piezas + armado y garantía.
              </p>
              <div className="mt-8 grid gap-4 md:grid-cols-[1.2fr_1fr]">
                <div className="rounded-2xl border border-border bg-background/50 p-5">
                  <p className="label-tech text-muted-foreground">Resumen</p>
                  <p className="mt-3 font-display text-3xl font-semibold">{formatMXN(total)}</p>
                  <p className="mt-1 text-sm text-muted-foreground">Precio final con armado, Windows y pruebas de estrés.</p>
                  <ul className="mt-4 space-y-1.5 text-sm text-muted-foreground">
                    {chosenBuild.parts.slice(0, 4).map((p) => (
                      <li key={p.name} className="flex gap-2">
                        <Check className="mt-0.5 size-4 shrink-0 text-brand" /> {p.name}
                      </li>
                    ))}
                    {chosenBuild.parts.length > 4 && <li className="pl-6 text-xs">+ {chosenBuild.parts.length - 4} piezas más</li>}
                  </ul>
                </div>
                <div className="flex flex-col gap-3">
                  <button onClick={addBuild} className={cn(btn.primary, "w-full")}>
                    Agregar la PC al carrito <ArrowRight className="size-4" />
                  </button>
                  <a href={waHref} target="_blank" rel="noreferrer" className={cn(btn.ghost, "w-full")}>
                    <MessageCircle className="size-4" /> Cotizar por WhatsApp
                  </a>
                  <p className="text-xs text-muted-foreground">
                    ¿Quieres cambiar algo? Vuelve a las piezas y ajusta tu armado.
                  </p>
                </div>
              </div>
            </>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {step > 0 && (
              <button onClick={() => setStep((s) => Math.max(0, s - 1))} className={btn.ghost}>
                Atrás
              </button>
            )}
            {step < 3 && (
              <button onClick={() => setStep((s) => Math.min(3, s + 1))} className={btn.primary}>
                Continuar <ArrowRight className="size-4" />
              </button>
            )}
            <span className="text-xs text-muted-foreground">
              Paso {step + 1} de {steps.length}
            </span>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

const services = [
  { icon: Monitor, t: "Armado de PC", from: 899, time: "24–48 h", items: ["Ensamble y cableado limpio", "Instalación de Windows y drivers", "Pruebas de estrés"], featured: true },
  { icon: Fan, t: "Mantenimiento preventivo", from: 599, time: "Mismo día", items: ["Limpieza interna profunda", "Cambio de pasta térmica", "Revisión de temperaturas"] },
  { icon: Search, t: "Reparación y diagnóstico", from: 0, time: "24–72 h", items: ["Diagnóstico gratis", "Presupuesto antes de reparar", "Garantía en la reparación"] },
  { icon: Zap, t: "Upgrades e instalación", from: 349, time: "Mismo día", items: ["Instalación de piezas", "Migración de disco", "Optimización del sistema"] },
];

export function Services() {
  return (
    <section id="servicios" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-24">
      <SectionHead label="Servicio técnico" title="Técnicos reales, precios claros" sub="Agenda en línea y sigue el estado de tu equipo en todo momento." />
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {services.map((s, i) => (
          <Reveal key={s.t} delay={i * 80}>
            <div className={cn("card-tech flex h-full flex-col rounded-2xl p-6", s.featured && "border-animated")}>
              <s.icon className="size-7 text-brand" />
              <h3 className="mt-5 text-lg font-semibold">{s.t}</h3>
              <p className="mt-3 text-sm text-muted-foreground">{s.from === 0 ? "Diagnóstico" : "desde"}</p>
              <p className="font-display text-2xl font-semibold">{s.from === 0 ? "Gratis" : formatMXN(s.from)}</p>
              <p className="mt-1 text-xs text-cyan">Tiempo estimado: {s.time}</p>
              <ul className="mt-5 flex-1 space-y-2 text-sm text-muted-foreground">
                {s.items.map((it) => (
                  <li key={it} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-brand" /> {it}</li>
                ))}
              </ul>
              <button onClick={() => toast("Agenda en línea próximamente", { description: s.t })} className={cn(btn.ghost, "mt-6 w-full")}>
                <CalendarCheck className="size-4" /> Agendar
              </button>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

const process = [
  { icon: CalendarCheck, t: "Agenda", d: "Elige servicio, fecha y si traes tu equipo o lo recogemos." },
  { icon: Search, t: "Diagnóstico gratis", d: "Revisamos tu equipo y te explicamos la falla en lenguaje claro." },
  { icon: ClipboardCheck, t: "Apruebas el presupuesto", d: "Nada se repara sin tu autorización por WhatsApp o correo." },
  { icon: PackageCheck, t: "Entrega con garantía", d: "Recoges tu equipo probado, limpio y con garantía por escrito." },
];

export function Process() {
  return (
    <section className="mx-auto max-w-3xl px-5 py-24">
      <SectionHead label="Cómo funciona" title="Tu equipo, en 4 pasos" />
      <ol className="relative space-y-10 border-l border-border pl-8">
        {process.map((p, i) => (
          <Reveal key={p.t} delay={i * 100}>
            <li className="relative">
              <span className="absolute -left-[3.05rem] grid size-9 place-items-center rounded-full border border-brand bg-navy text-cyan">
                <p.icon className="size-4" />
              </span>
              <p className="label-tech text-muted-foreground">Paso {i + 1}</p>
              <h3 className="mt-1 text-lg font-semibold">{p.t}</h3>
              <p className="mt-1 text-muted-foreground">{p.d}</p>
            </li>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}

const reviews = [
  { n: "Luis M.", c: "CDMX", t: "Armaron mi PC gamer en dos días y todo funciona perfecto. Cableado impecable." },
  { n: "Andrea R.", c: "Guadalajara", t: "Me explicaron qué tenía mi laptop antes de cobrar nada. Muy honestos." },
  { n: "Jorge P.", c: "Monterrey", t: "El configurador me ayudó a no comprar piezas incompatibles. Excelente." },
  { n: "Sofía G.", c: "Puebla", t: "Mantenimiento rápido, mi equipo bajó 15 °C. Regreso seguro." },
  { n: "Diego T.", c: "Querétaro", t: "Buen precio en la RTX y llegó bien empacada en menos de 3 días." },
  { n: "Mariana L.", c: "Mérida", t: "Me armaron una PC de oficina silenciosa para el despacho. 10/10." },
];

function ReviewCard({ r }: { r: (typeof reviews)[number] }) {
  return (
    <figure className="w-80 shrink-0 rounded-2xl border border-border bg-card p-5">
      <div className="flex gap-0.5 text-primary">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="size-3.5 fill-current" />)}</div>
      <blockquote className="mt-3 text-sm">“{r.t}”</blockquote>
      <figcaption className="mt-4 text-xs text-muted-foreground">{r.n} · {r.c}</figcaption>
    </figure>
  );
}

export function Testimonials() {
  const row = [...reviews, ...reviews];
  return (
    <section className="py-24">
      <SectionHead label="Opiniones" title="Lo que dicen nuestros clientes" />
      <div className="group/mq space-y-4 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
        <div className="marquee flex w-max gap-4">{row.map((r, i) => <ReviewCard key={i} r={r} />)}</div>
        <div className="marquee-reverse flex w-max gap-4">{row.reverse().map((r, i) => <ReviewCard key={i} r={r} />)}</div>
      </div>
    </section>
  );
}

const faqs = [
  { q: "¿Hacen envíos a todo México?", a: "Sí, enviamos a toda la República con paquetería asegurada. El envío es gratis en compras desde $2,500 MXN." },
  { q: "¿Qué garantía tienen los productos?", a: "Todos los componentes tienen garantía de fábrica y el armado incluye 12 meses de garantía de mano de obra." },
  { q: "¿Cómo sé si las piezas son compatibles?", a: "El configurador valida socket, tipo de RAM, tamaño de gabinete y potencia de la fuente en tiempo real." },
  { q: "¿Cuánto tarda una reparación?", a: "El diagnóstico es gratis y suele estar en 24 h. La reparación depende de la falla; siempre te damos un tiempo estimado." },
  { q: "¿Emiten factura?", a: "Sí, puedes solicitar tu factura (CFDI) al pagar o después desde tu cuenta." },
];

export function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-24 px-5 py-24">
      <SectionHead label="FAQ" title="Preguntas frecuentes" />
      <Reveal>
        <Accordion type="single" collapsible className="space-y-3">
          {faqs.map((f, i) => (
            <AccordionItem key={i} value={`f${i}`} className="rounded-2xl border border-border bg-card px-5 data-[state=open]:border-brand">
              <AccordionTrigger className="text-left font-medium hover:no-underline">{f.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Reveal>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="px-5 pb-24">
      <Reveal className="border-animated mx-auto flex max-w-6xl flex-col items-center gap-6 rounded-3xl bg-card p-10 text-center md:flex-row md:justify-between md:text-left">
        <div>
          <h2 className="text-2xl font-semibold md:text-3xl">¿No sabes qué comprar?</h2>
          <p className="mt-2 text-muted-foreground">Te asesoramos por WhatsApp sin compromiso.</p>
        </div>
        <a href={whatsappUrl()} target="_blank" rel="noreferrer" className={btn.primary}>
          <MessageCircle className="size-4" /> Escríbenos por WhatsApp
        </a>
      </Reveal>
    </section>
  );
}

export function Footer() {
  const cols = [
    { t: "Tienda", l: ["Componentes", "PCs armadas", "Periféricos", "Ofertas"] },
    { t: "Servicios", l: ["Armado de PC", "Mantenimiento", "Reparación", "Upgrades"] },
    { t: "Ayuda", l: ["Seguimiento de equipo", "Garantías", "Envíos", "Contacto"] },
  ];
  return (
    <footer className="border-t border-border/50">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-4 text-sm text-muted-foreground">Soluciones Tecnológicas &amp; Hardware. Piezas, armado y servicio técnico en México.</p>
        </div>
        {cols.map((c) => (
          <div key={c.t}>
            <p className="label-tech text-muted-foreground">{c.t}</p>
            <ul className="mt-4 space-y-2 text-sm">
              {c.l.map((l) => <li key={l}><a href="#" className="text-foreground/80 hover:text-primary">{l}</a></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border px-5 py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Enigma Shop · Tarjeta · Mercado Pago · SPEI · OXXO
      </div>
    </footer>
  );
}
