import { useState, type MouseEvent } from "react";
import {
  Armchair,
  ArrowRight,
  Check,
  Cpu,
  CreditCard,
  Gamepad2,
  Headset,
  Keyboard,
  LampDesk,
  MessageCircle,
  Mic,
  Monitor,
  Mouse,
  Palette,
  Printer,
  Radio,
  ShieldCheck,
  Briefcase,
  SlidersHorizontal,
  Speaker,
  Truck,
  Video,
  Wrench,
  Fan,
  Zap,
  CalendarCheck,
  Search,
  ClipboardCheck,
  PackageCheck,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";
import { btn, Counter, formatMXN, Reveal, SectionHead } from "./primitives";
import { CircuitTraces } from "./CircuitTraces";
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
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-navy text-cyan">
              <t.icon className="size-5" />
            </span>
            <div>
              <p className="font-display text-xl font-semibold">
                <Counter to={t.n} suffix={t.s} />
              </p>
              <p className="text-sm text-muted-foreground">{t.t}</p>
            </div>
          </Reveal>
        ))}
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap justify-center gap-x-8 gap-y-2 px-5 pb-8 text-sm text-muted-foreground">
        <span className="flex items-center gap-2">
          <CreditCard className="size-4 text-brand" /> Pago seguro y MSI
        </span>
        <span className="flex items-center gap-2">
          <Headset className="size-4 text-brand" /> Soporte técnico real
        </span>
        <span className="flex items-center gap-2">
          <Truck className="size-4 text-brand" /> Envío gratis desde {formatMXN(5000)}
        </span>
      </div>
    </section>
  );
}

function Spotlight({ children, className }: { children: React.ReactNode; className?: string }) {
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const on = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setPos({
      x: ((e.clientX - r.left) / r.width) * 100,
      y: ((e.clientY - r.top) / r.height) * 100,
    });
  };
  return (
    <div
      onMouseMove={on}
      className={cn("card-tech group relative overflow-hidden rounded-2xl", className)}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(320px circle at ${pos.x}% ${pos.y}%, color-mix(in oklab, var(--orange) 18%, transparent), transparent 70%)`,
        }}
      />
      <div className="relative">{children}</div>
    </div>
  );
}

const paths = [
  {
    icon: Cpu,
    t: "Componentes",
    d: "CPU, GPU, RAM y más, con stock real y compatibilidad verificada.",
    href: "#categorias",
    cta: "Ver tienda",
  },
  {
    icon: Monitor,
    t: "Arma tu PC",
    d: "Elige el uso y tu presupuesto; nosotros validamos cada pieza.",
    href: "#configurador",
    cta: "Empezar",
    featured: true,
  },
  {
    icon: Wrench,
    t: "Servicio técnico",
    d: "Mantenimiento, diagnóstico gratis y reparación con seguimiento.",
    href: "#servicios",
    cta: "Agendar",
  },
];

export function Paths() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-24">
      <SectionHead label="Empieza aquí" title="¿Qué necesitas hoy?" />
      <div className="grid gap-5 md:grid-cols-3">
        {paths.map((p, i) => (
          <Reveal key={p.t} delay={i * 100}>
            <Spotlight className={cn("h-full p-7", p.featured && "border-animated")}>
              {p.featured && (
                <span className="label-tech absolute right-0 top-0 rounded-full bg-navy px-3 py-1 text-cyan">
                  Recomendado
                </span>
              )}
              <span className="grid size-12 place-items-center rounded-xl bg-navy text-primary">
                <p.icon className="size-6" />
              </span>
              <h3 className="mt-6 text-xl font-semibold">{p.t}</h3>
              <p className="mt-2 text-muted-foreground">{p.d}</p>
              <a
                href={p.href}
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:text-primary"
              >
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
  { id: "gaming", icon: Gamepad2, t: "Gaming", d: "Altos FPS en 1080p, 1440p o 4K" },
  { id: "edicion", icon: Palette, t: "Edición", d: "Video, 3D y diseño" },
  { id: "oficina", icon: Briefcase, t: "Oficina", d: "Rápida y silenciosa" },
  { id: "streaming", icon: Radio, t: "Streaming", d: "Jugar y transmitir" },
  { id: "otro", icon: SlidersHorizontal, t: "Otro", d: "Uso personalizado o específico" },
];

type PCBuild = { id: string; name: string; level: string; desc: string; specs: string[] };

const builds: Record<string, PCBuild[]> = {
  gaming: [
    {
      id: "gaming-1080",
      name: "Gaming 1080p",
      level: "Entrada",
      desc: "60+ FPS en alta calidad",
      specs: ["Ryzen 5 5600", "RTX 3050 8 GB", "16 GB DDR4 · SSD NVMe 1 TB"],
    },
    {
      id: "gaming-1440",
      name: "Gaming 1440p",
      level: "Gama media",
      desc: "Alto rendimiento para QHD",
      specs: ["Ryzen 7 5700X", "RTX 4060 Ti 16 GB", "32 GB DDR4 · SSD NVMe 2 TB"],
    },
    {
      id: "gaming-4k",
      name: "Gaming 4K",
      level: "Gama alta",
      desc: "Máximo rendimiento y futuro",
      specs: ["Ryzen 7 7800X3D", "RTX 4070 Ti Super", "32 GB DDR5 · SSD NVMe 2 TB Gen 4"],
    },
  ],
  edicion: [
    {
      id: "edicion-1080",
      name: "Edición 1080p",
      level: "Gama media",
      desc: "Video y diseño sin esperas",
      specs: ["Ryzen 5 7600", "RTX 4060 8 GB", "32 GB DDR5 · SSD NVMe 2 TB"],
    },
    {
      id: "edicion-4k",
      name: "Edición 4K",
      level: "Gama alta",
      desc: "Renderizado y color profesional",
      specs: ["Ryzen 9 7900", "RTX 4070 Ti Super", "64 GB DDR5 · SSD NVMe 4 TB Gen 4"],
    },
  ],
  oficina: [
    {
      id: "oficina-esencial",
      name: "Oficina esencial",
      level: "Entrada",
      desc: "Productividad y multitarea",
      specs: ["Ryzen 5 5600G", "Gráficos integrados Radeon", "16 GB DDR4 · SSD NVMe 1 TB"],
    },
    {
      id: "oficina-plus",
      name: "Oficina plus",
      level: "Gama media",
      desc: "Más potencia y silencio",
      specs: ["Ryzen 5 8600G", "Gráficos integrados Radeon", "32 GB DDR5 · SSD NVMe 1 TB"],
    },
  ],
  streaming: [
    {
      id: "streaming-1080",
      name: "Streaming 1080p",
      level: "Gama media",
      desc: "Juega y transmite a la vez",
      specs: ["Ryzen 7 5700X", "RTX 3060 12 GB", "32 GB DDR4 · SSD NVMe 2 TB"],
    },
    {
      id: "streaming-1440",
      name: "Streaming 1440p",
      level: "Gama alta",
      desc: "Streaming y gaming exigente",
      specs: ["Ryzen 7 7800X3D", "RTX 4070 Super", "32 GB DDR5 · SSD NVMe 2 TB Gen 4"],
    },
  ],
  otro: [
    {
      id: "otro-esencial",
      name: "Presupuesto esencial",
      level: "Entrada",
      desc: "Ideal para estudio, navegación y tareas diarias",
      specs: ["Procesador de entrada", "16 GB RAM", "SSD NVMe 1 TB"],
    },
    {
      id: "otro-balanceado",
      name: "Presupuesto balanceado",
      level: "Gama media",
      desc: "Multitarea exigente, programación o software técnico",
      specs: ["Procesador gama media", "32 GB RAM", "Gráficos dedicados opcionales"],
    },
    {
      id: "otro-alto",
      name: "Alto rendimiento",
      level: "Gama alta",
      desc: "Estación de trabajo para CAD, 3D, IA o cargas pesadas",
      specs: ["Procesador gama alta", "32–64 GB RAM", "GPU dedicada de alto desempeño"],
    },
  ],
};

const extraOptions = [
  { id: "teclado", label: "Teclado", icon: Keyboard },
  { id: "raton", label: "Ratón", icon: Mouse },
  { id: "monitor", label: "Monitor", icon: Monitor },
  { id: "silla", label: "Silla", icon: Armchair },
  { id: "escritorio", label: "Escritorio", icon: LampDesk },
  { id: "bocinas", label: "Bocinas", icon: Speaker },
  { id: "impresora", label: "Impresora", icon: Printer },
  { id: "gamepad", label: "Gamepad", icon: Gamepad2 },
  { id: "audifonos", label: "Audífonos / Diadema", icon: Headset },
  { id: "microfono", label: "Micrófono", icon: Mic },
  { id: "webcam", label: "Webcam", icon: Video },
  { id: "regulador", label: "Regulador / No-Break", icon: Zap },
];

export function Configurator() {
  const [step, setStep] = useState(0);
  const [useIdx, setUseIdx] = useState(0);
  const [otherUse, setOtherUse] = useState("");
  const [buildIdx, setBuildIdx] = useState(0);
  const [budgetNote, setBudgetNote] = useState("");
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [otherExtra, setOtherExtra] = useState("");

  const steps = ["Uso", "Presupuesto", "Extras", "Resumen"];
  const chosenUse = uses[useIdx]!;
  const options = builds[chosenUse.id]!;
  const chosenBuild = options[buildIdx] ?? options[0]!;

  const toggleExtra = (label: string) => {
    setSelectedExtras((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label],
    );
  };

  const orderedExtras = extraOptions
    .map((e) => e.label)
    .filter((label) => selectedExtras.includes(label));
  const allExtras = otherExtra.trim() ? [...orderedExtras, otherExtra.trim()] : orderedExtras;

  const usoLabel =
    chosenUse.id === "otro" && otherUse.trim() ? `Otro (${otherUse.trim()})` : chosenUse.t;

  const waLines = [
    "Hola, me gustaría cotizar una PC con las siguientes selecciones:",
    "",
    `• Uso: ${usoLabel}`,
    `• Configuración: ${chosenBuild.name} (${chosenBuild.desc})`,
  ];
  if (budgetNote.trim()) {
    waLines.push(`• Presupuesto aproximado: ${budgetNote.trim()}`);
  }
  waLines.push(`• Extras: ${allExtras.length > 0 ? allExtras.join(", ") : "Ninguno (solo la PC)"}`);
  waLines.push("", "¿Me pueden ayudar con la cotización?");

  const waMessage = waLines.join("\n");
  const waHref = whatsappUrl(waMessage);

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
                <span
                  className={cn("text-sm", i <= step ? "text-foreground" : "text-muted-foreground")}
                >
                  {s}
                </span>
                {i < steps.length - 1 && <span className="mx-1 h-px w-6 bg-border" />}
              </li>
            ))}
          </ol>

          {step === 0 && (
            <>
              <h2 className="text-3xl font-semibold md:text-4xl">¿Para qué usarás tu PC?</h2>
              <p className="mt-3 text-muted-foreground">
                Elige una opción y te preparamos una cotización a tu medida.
              </p>
              <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {uses.map((u, i) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      setUseIdx(i);
                      setBuildIdx(0);
                    }}
                    aria-pressed={useIdx === i}
                    className={cn(
                      "rounded-2xl border p-5 text-left transition",
                      useIdx === i
                        ? "border-primary bg-background/70 shadow-glow"
                        : "border-border bg-background/40 hover:border-brand",
                    )}
                  >
                    <u.icon className={cn("size-7", useIdx === i ? "text-primary" : "text-cyan")} />
                    <p className="mt-4 font-display font-semibold">{u.t}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{u.d}</p>
                  </button>
                ))}
              </div>
              {chosenUse.id === "otro" && (
                <div className="mt-5">
                  <label
                    htmlFor="other-use-input"
                    className="block text-sm font-medium text-foreground"
                  >
                    Cuéntanos para qué la necesitas (opcional)
                  </label>
                  <input
                    id="other-use-input"
                    type="text"
                    value={otherUse}
                    onChange={(e) => setOtherUse(e.target.value)}
                    placeholder="Ej. Arquitectura, programación, AutoCAD, IA, escuela..."
                    className="mt-2 w-full max-w-xl rounded-xl border border-border bg-background/50 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                  />
                </div>
              )}
            </>
          )}

          {step === 1 && (
            <>
              <h2 className="text-3xl font-semibold md:text-4xl">Elige tu presupuesto</h2>
              <p className="mt-3 text-muted-foreground">
                Opciones para{" "}
                {chosenUse.id === "otro" ? "uso personalizado" : chosenUse.t.toLowerCase()} · Los
                precios se cotizan al momento.
              </p>
              <div className="mt-8 grid gap-3 md:grid-cols-3">
                {options.map((b, i) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBuildIdx(i)}
                    aria-pressed={buildIdx === i}
                    className={cn(
                      "flex h-full flex-col rounded-2xl border p-5 text-left transition",
                      buildIdx === i
                        ? "border-primary bg-background/70 shadow-glow"
                        : "border-border bg-background/40 hover:border-brand",
                    )}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <p className="font-display font-semibold">{b.name}</p>
                      <span className="rounded-full border border-border bg-background/60 px-2.5 py-0.5 text-[11px] font-medium text-cyan">
                        {b.level}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-muted-foreground">{b.desc}</p>
                    <ul className="mt-4 space-y-1 text-xs text-muted-foreground">
                      {b.specs.map((spec) => (
                        <li key={spec} className="flex items-center gap-1.5">
                          <Check className="size-3.5 shrink-0 text-brand" /> {spec}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-auto pt-4 text-xs font-medium text-primary">
                      Precio a cotizar · Incluye armado y pruebas
                    </p>
                  </button>
                ))}
              </div>
              <div className="mt-5">
                <label
                  htmlFor="budget-note-input"
                  className="block text-sm font-medium text-foreground"
                >
                  ¿Tienes un presupuesto aproximado en mente? (opcional)
                </label>
                <input
                  id="budget-note-input"
                  type="text"
                  value={budgetNote}
                  onChange={(e) => setBudgetNote(e.target.value)}
                  placeholder="Ej. $15,000 - $20,000 MXN"
                  className="mt-2 w-full max-w-md rounded-xl border border-border bg-background/50 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                />
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-3xl font-semibold md:text-4xl">¿Necesitas algún extra?</h2>
                  <p className="mt-3 text-muted-foreground">
                    Marca los periféricos o accesorios que quieras incluir en tu cotización (puedes
                    continuar sin marcar ninguno).
                  </p>
                </div>
                <span className="rounded-full border border-border bg-background/50 px-3 py-1 text-xs font-medium text-cyan">
                  {allExtras.length} {allExtras.length === 1 ? "seleccionado" : "seleccionados"}
                </span>
              </div>
              <div className="mt-8 grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {extraOptions.map((extra) => {
                  const checked = selectedExtras.includes(extra.label);
                  return (
                    <label
                      key={extra.id}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3.5 text-sm transition",
                        checked
                          ? "border-primary bg-background/70 shadow-glow"
                          : "border-border bg-background/40 hover:border-brand",
                      )}
                    >
                      <Checkbox
                        checked={checked}
                        onCheckedChange={() => toggleExtra(extra.label)}
                        aria-label={extra.label}
                      />
                      <extra.icon
                        className={cn("size-4 shrink-0", checked ? "text-primary" : "text-cyan")}
                      />
                      <span className="font-medium text-foreground">{extra.label}</span>
                    </label>
                  );
                })}
              </div>
              <div className="mt-5">
                <label
                  htmlFor="other-extra-input"
                  className="block text-sm font-medium text-foreground"
                >
                  ¿Buscas algún otro accesorio? (opcional)
                </label>
                <input
                  id="other-extra-input"
                  type="text"
                  value={otherExtra}
                  onChange={(e) => setOtherExtra(e.target.value)}
                  placeholder="Ej. Alfombrilla XXL, brazo para monitor, cable HDMI..."
                  className="mt-2 w-full max-w-xl rounded-xl border border-border bg-background/50 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                />
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="text-3xl font-semibold md:text-4xl">Resumen de tu cotización</h2>
              <p className="mt-3 text-muted-foreground">
                Revisa tus selecciones y envía tu mensaje directo a WhatsApp para recibir tu
                cotización.
              </p>
              <div className="mt-8 grid gap-4 md:grid-cols-[1.15fr_1fr]">
                <div className="rounded-2xl border border-border bg-background/50 p-5">
                  <p className="label-tech text-muted-foreground">Resumen</p>
                  <dl className="mt-4 space-y-3 text-sm">
                    <div>
                      <dt className="text-xs text-muted-foreground">Uso</dt>
                      <dd className="font-medium text-foreground">{usoLabel}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Configuración / Presupuesto</dt>
                      <dd className="font-medium text-foreground">
                        {chosenBuild.name}{" "}
                        <span className="text-muted-foreground">· {chosenBuild.desc}</span>
                      </dd>
                      {budgetNote.trim() && (
                        <dd className="mt-0.5 text-xs text-cyan">
                          Presupuesto aproximado: {budgetNote.trim()}
                        </dd>
                      )}
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Extras</dt>
                      {allExtras.length > 0 ? (
                        <dd className="mt-1.5 flex flex-wrap gap-1.5">
                          {allExtras.map((item) => (
                            <span
                              key={item}
                              className="inline-flex items-center gap-1 rounded-full border border-border bg-background/60 px-2.5 py-0.5 text-xs text-foreground"
                            >
                              <Check className="size-3 text-brand" /> {item}
                            </span>
                          ))}
                        </dd>
                      ) : (
                        <dd className="text-muted-foreground">Ninguno (solo la PC)</dd>
                      )}
                    </div>
                  </dl>
                  <p className="mt-5 border-t border-border/60 pt-3 text-xs text-muted-foreground">
                    Precio a cotizar · Incluye armado, instalación de Windows y pruebas de estrés.
                  </p>
                </div>
                <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-background/40 p-5">
                  <div>
                    <p className="label-tech text-muted-foreground">Mensaje para WhatsApp</p>
                    <p className="mt-3 whitespace-pre-line rounded-xl border border-border/70 bg-background/60 p-3.5 text-xs leading-relaxed text-foreground/90">
                      {waMessage}
                    </p>
                  </div>
                  <div className="space-y-2.5">
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noreferrer"
                      className={cn(btn.primary, "w-full")}
                    >
                      <MessageCircle className="size-4" /> Enviar cotización por WhatsApp{" "}
                      <ArrowRight className="size-4" />
                    </a>
                    <p className="text-xs text-muted-foreground">
                      ¿Quieres cambiar algo? Vuelve a los pasos anteriores y ajusta tu selección.
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className={btn.ghost}
              >
                Atrás
              </button>
            )}
            {step < 3 && (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(3, s + 1))}
                className={btn.primary}
              >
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
  {
    icon: Monitor,
    t: "Armado de PC",
    from: 899,
    time: "24–48 h",
    items: ["Ensamble y cableado limpio", "Instalación de Windows y drivers", "Pruebas de estrés"],
    featured: true,
  },
  {
    icon: Fan,
    t: "Mantenimiento preventivo",
    from: 599,
    time: "Mismo día",
    items: ["Limpieza interna profunda", "Cambio de pasta térmica", "Revisión de temperaturas"],
  },
  {
    icon: Search,
    t: "Reparación y diagnóstico",
    from: 0,
    time: "24–72 h",
    items: ["Diagnóstico gratis", "Presupuesto antes de reparar", "Garantía en la reparación"],
  },
  {
    icon: Zap,
    t: "Upgrades e instalación",
    from: 349,
    time: "Mismo día",
    items: ["Instalación de piezas", "Migración de disco", "Optimización del sistema"],
  },
];

export function Services() {
  return (
    <section id="servicios" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-24">
      <SectionHead
        label="Servicio técnico"
        title="Técnicos reales, precios claros"
        sub="Agenda en línea y sigue el estado de tu equipo en todo momento."
      />
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {services.map((s, i) => (
          <Reveal key={s.t} delay={i * 80}>
            <div
              className={cn(
                "card-tech flex h-full flex-col rounded-2xl p-6",
                s.featured && "border-animated",
              )}
            >
              <s.icon className="size-7 text-brand" />
              <h3 className="mt-5 text-lg font-semibold">{s.t}</h3>
              <p className="mt-3 text-sm text-muted-foreground">
                {s.from === 0 ? "Diagnóstico" : "desde"}
              </p>
              <p className="font-display text-2xl font-semibold">
                {s.from === 0 ? "Gratis" : formatMXN(s.from)}
              </p>
              <p className="mt-1 text-xs text-cyan">Tiempo estimado: {s.time}</p>
              <ul className="mt-5 flex-1 space-y-2 text-sm text-muted-foreground">
                {s.items.map((it) => (
                  <li key={it} className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-brand" /> {it}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => toast("Agenda en línea próximamente", { description: s.t })}
                className={cn(btn.ghost, "mt-6 w-full")}
              >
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
  {
    icon: CalendarCheck,
    t: "Agenda",
    d: "Elige servicio, fecha y si traes tu equipo o lo recogemos.",
  },
  {
    icon: Search,
    t: "Diagnóstico gratis",
    d: "Revisamos tu equipo y te explicamos la falla en lenguaje claro.",
  },
  {
    icon: ClipboardCheck,
    t: "Apruebas el presupuesto",
    d: "Nada se repara sin tu autorización por WhatsApp o correo.",
  },
  {
    icon: PackageCheck,
    t: "Entrega con garantía",
    d: "Recoges tu equipo probado, limpio y con garantía por escrito.",
  },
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
  {
    n: "Luis M.",
    c: "CDMX",
    t: "Armaron mi PC gamer en dos días y todo funciona perfecto. Cableado impecable.",
  },
  {
    n: "Andrea R.",
    c: "Guadalajara",
    t: "Me explicaron qué tenía mi laptop antes de cobrar nada. Muy honestos.",
  },
  {
    n: "Jorge P.",
    c: "Monterrey",
    t: "El configurador me ayudó a no comprar piezas incompatibles. Excelente.",
  },
  { n: "Sofía G.", c: "Puebla", t: "Mantenimiento rápido, mi equipo bajó 15 °C. Regreso seguro." },
  {
    n: "Diego T.",
    c: "Querétaro",
    t: "Buen precio en la RTX y llegó bien empacada en menos de 3 días.",
  },
  {
    n: "Mariana L.",
    c: "Mérida",
    t: "Me armaron una PC de oficina silenciosa para el despacho. 10/10.",
  },
];

function ReviewCard({ r }: { r: (typeof reviews)[number] }) {
  return (
    <figure className="w-80 shrink-0 rounded-2xl border border-border bg-card p-5">
      <div className="flex gap-0.5 text-primary">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} className="size-3.5 fill-current" />
        ))}
      </div>
      <blockquote className="mt-3 text-sm">“{r.t}”</blockquote>
      <figcaption className="mt-4 text-xs text-muted-foreground">
        {r.n} · {r.c}
      </figcaption>
    </figure>
  );
}

export function Testimonials() {
  const row = [...reviews, ...reviews];
  return (
    <section className="py-24">
      <SectionHead label="Opiniones" title="Lo que dicen nuestros clientes" />
      <div className="group/mq space-y-4 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
        <div className="marquee flex w-max gap-4">
          {row.map((r, i) => (
            <ReviewCard key={i} r={r} />
          ))}
        </div>
        <div className="marquee-reverse flex w-max gap-4">
          {row.reverse().map((r, i) => (
            <ReviewCard key={i} r={r} />
          ))}
        </div>
      </div>
    </section>
  );
}

const faqs = [
  {
    q: "¿Hacen envíos a todo México?",
    a: "Sí, enviamos a toda la República con paquetería asegurada. El envío es gratis en compras desde $5,000 MXN.",
  },
  {
    q: "¿Qué garantía tienen los productos?",
    a: "Todos los componentes tienen garantía de fábrica y el armado incluye 12 meses de garantía de mano de obra.",
  },
  {
    q: "¿Cómo sé si las piezas son compatibles?",
    a: "El configurador valida socket, tipo de RAM, tamaño de gabinete y potencia de la fuente en tiempo real.",
  },
  {
    q: "¿Cuánto tarda una reparación?",
    a: "El diagnóstico es gratis y suele estar en 24 h. La reparación depende de la falla; siempre te damos un tiempo estimado.",
  },
  {
    q: "¿Emiten factura?",
    a: "Sí, puedes solicitar tu factura (CFDI) al pagar o después desde tu cuenta.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-24 px-5 py-24">
      <SectionHead label="FAQ" title="Preguntas frecuentes" />
      <Reveal>
        <Accordion type="single" collapsible className="space-y-3">
          {faqs.map((f, i) => (
            <AccordionItem
              key={i}
              value={`f${i}`}
              className="rounded-2xl border border-border bg-card px-5 data-[state=open]:border-brand"
            >
              <AccordionTrigger className="text-left font-medium hover:no-underline">
                {f.q}
              </AccordionTrigger>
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
          <img
            src="/logo-completo.svg"
            alt="Enigma Shop"
            width={1000}
            height={1000}
            className="h-36 w-auto sm:h-44"
          />
          <p className="mt-4 text-sm text-muted-foreground">
            Soluciones Tecnológicas &amp; Hardware. Piezas, armado y servicio técnico en México.
          </p>
        </div>
        {cols.map((c) => (
          <div key={c.t}>
            <p className="label-tech text-muted-foreground">{c.t}</p>
            <ul className="mt-4 space-y-2 text-sm">
              {c.l.map((l) => (
                <li key={l}>
                  <a href="#" className="text-foreground/80 hover:text-primary">
                    {l}
                  </a>
                </li>
              ))}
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
