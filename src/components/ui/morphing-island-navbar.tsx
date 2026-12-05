"use client";

import React, { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Cpu,
  HardDrive,
  Keyboard,
  MemoryStick,
  Monitor,
  MonitorPlay,
  Zap,
  Fan,
  Box,
  Wrench,
  ChevronDown,
  ArrowRight,
  ExternalLink,
  ShoppingCart,
  Search,
  User,
  Menu,
  X,
  Minus,
  Plus,
  MessageCircle,
  CalendarCheck,
} from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Logo, btn, formatMXN } from "@/components/site/primitives";
import { FREE_SHIPPING, useCart } from "@/components/site/cart";
import { CATEGORIES } from "@/data/categories";
import { whatsappUrl } from "@/lib/contact";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useEffect } from "react";

/* ─────────────────────────────────────────────
   Types
───────────────────────────────────────────── */
interface DropdownItem {
  title: string;
  desc: string;
  icon: React.ElementType;
  tag?: string;
  href?: string;
}

interface DropdownContent {
  heading: string;
  subheading?: string;
  items: DropdownItem[];
  footer?: {
    title: string;
    label: string;
    icon: React.ElementType;
    href?: string;
  };
}

interface MenuItem {
  id: string;
  label: string;
  badge?: string;
  hasDropdown: boolean;
  href?: string;
  content?: DropdownContent;
}

/* ─────────────────────────────────────────────
   Nav data — Enigma Shop
───────────────────────────────────────────── */
const navItems: MenuItem[] = [
  {
    id: "productos",
    label: "Productos",
    hasDropdown: true,
    content: {
      heading: "Componentes de PC",
      subheading: "Stock real y compatibilidad verificada",
      items: [
        {
          title: "Tarjetas de video",
          desc: "RTX 4000 · RX 7000 · stock para gaming y edición.",
          icon: MonitorPlay,
          tag: "Más vendido",
          href: "/tienda?categoria=tarjetas-de-video",
        },
        {
          title: "Procesadores",
          desc: "Intel Core Ultra y AMD Ryzen con garantía de fábrica.",
          icon: Cpu,
          href: "/tienda?categoria=procesadores",
        },
        {
          title: "Memoria RAM",
          desc: "Kits DDR4 y DDR5 desde 16 GB hasta 128 GB.",
          icon: MemoryStick,
          href: "/tienda?categoria=memoria-ram",
        },
        {
          title: "Almacenamiento",
          desc: "SSDs NVMe Gen 4/5, HDDs y unidades externas.",
          icon: HardDrive,
          href: "/tienda?categoria=almacenamiento",
        },
        {
          title: "Fuentes de poder",
          desc: "80+ Gold y Platinum para builds de cualquier nivel.",
          icon: Zap,
          href: "/tienda?categoria=fuentes-de-poder",
        },
        {
          title: "Gabinetes y enfriamiento",
          desc: "Torres ATX, mATX y AIOs de 240 a 360 mm.",
          icon: Fan,
          href: "/tienda?categoria=gabinetes",
        },
        {
          title: "Monitores",
          desc: "Gaming de alta frecuencia, IPS, curvos y 4K.",
          icon: Monitor,
          href: "/tienda?categoria=monitores",
        },
        {
          title: "Accesorios",
          desc: "Mouse, teclados, bocinas, audífonos y periféricos.",
          icon: Keyboard,
          href: "/tienda?categoria=accesorios",
        },
      ],
      footer: {
        title: "Catálogo actualizado con garantía",
        label: "Ver toda la tienda",
        icon: Box,
        href: "/tienda",
      },
    },
  },
  {
    id: "arma",
    label: "Arma tu PC",
    hasDropdown: false,
    href: "/#configurador",
  },
  {
    id: "servicios",
    label: "Servicios",
    hasDropdown: true,
    content: {
      heading: "Servicio técnico",
      subheading: "Técnicos reales, precios claros",
      items: [
        {
          title: "Armado de PC",
          desc: "Ensamble + Windows + pruebas de estrés. Desde $899.",
          icon: Box,
          tag: "Popular",
          href: "/#servicios",
        },
        {
          title: "Mantenimiento",
          desc: "Limpieza profunda y pasta térmica. Mismo día.",
          icon: Fan,
          href: "/#servicios",
        },
        {
          title: "Reparación",
          desc: "Diagnóstico gratis. Presupuesto antes de reparar.",
          icon: Wrench,
          href: "/#servicios",
        },
      ],
      footer: {
        title: "Entrega con garantía por escrito",
        label: "Agendar servicio",
        icon: CalendarCheck,
        href: "/#servicios",
      },
    },
  },
  {
    id: "nosotros",
    label: "Nosotros",
    hasDropdown: false,
    href: "/nosotros",
  },
  {
    id: "faq",
    label: "Preguntas",
    hasDropdown: false,
    href: "/#faq",
  },
  {
    id: "contacto",
    label: "Contacto",
    hasDropdown: false,
    href: whatsappUrl(),
  },
];

/* ─────────────────────────────────────────────
   Morphing Island Navbar
───────────────────────────────────────────── */
/* ─────────────────────────────────────────────
   Search shortcuts
───────────────────────────────────────────── */
const searchSections = [
  { label: "Nosotros", desc: "Quiénes somos, valores y cobertura en México", href: "/nosotros" },
  { label: "Arma tu PC", desc: "Configurador por uso y presupuesto", href: "/#configurador" },
  { label: "Servicio técnico", desc: "Armado, mantenimiento, reparación y upgrades", href: "/#servicios" },
  { label: "Preguntas frecuentes", desc: "Envíos, garantías y facturación", href: "/#faq" },
  { label: "Contacto por WhatsApp", desc: "Asesoría sin compromiso", href: whatsappUrl() },
];

export function MorphingIslandNavbar() {
  const [activeTab, setActiveTab] = useState<string | null>(null);
  const [hoveredTab, setHoveredTab] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [account, setAccount] = useState<string | null>(null);
  const [accountEmail, setAccountEmail] = useState("");
  const [accountPassword, setAccountPassword] = useState("");
  const closeTimer = useRef<number | null>(null);
  const { items, open, setOpen, setQty } = useCart();

  const count = items.reduce((s, i) => s + i.qty, 0);
  const total = items.reduce((s, i) => s + i.qty * i.price, 0);
  const left = Math.max(0, FREE_SHIPPING - total);

  const activeItem = navItems.find((item) => item.id === activeTab);

  const clearCloseTimer = () => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const scheduleClose = () => {
    clearCloseTimer();
    closeTimer.current = window.setTimeout(() => {
      setActiveTab(null);
      setHoveredTab(null);
    }, 160);
  };

  const goTo = (href: string) => {
    setSearchOpen(false);
    if (href.startsWith("#") || href.startsWith("/#")) {
      const hash = href.startsWith("/#") ? href.slice(1) : href;
      const target = window.location.pathname === "/" ? document.querySelector(hash) : null;
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        window.history.replaceState(null, "", hash);
      } else {
        window.location.assign(`/${hash}`);
      }
    } else if (href.startsWith("/")) {
      window.location.assign(href);
    } else {
      window.open(href, "_blank", "noreferrer");
    }
  };

  const submitAccount = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = accountEmail.trim();
    if (!email) return;
    window.localStorage.setItem("enigma-account", email);
    setAccount(email);
    setAccountOpen(false);
    setAccountEmail("");
    setAccountPassword("");
    toast.success("Sesión iniciada", { description: email });
  };

  const signOut = () => {
    window.localStorage.removeItem("enigma-account");
    setAccount(null);
    setAccountOpen(false);
  };

  useEffect(() => {
    const stored = window.localStorage.getItem("enigma-account");
    if (stored) setAccount(stored);
  }, []);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      clearCloseTimer();
    };
  }, []);

  return (
    <>
      {/* ── Top fixed wrapper ── */}
      <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3">
        <div
          className={cn(
            "relative w-full transition-all duration-300",
            scrolled ? "max-w-4xl" : "max-w-6xl",
          )}
          onMouseEnter={clearCloseTimer}
          onMouseLeave={scheduleClose}
        >
          {/* Invisible hover bridge between the nav and its dropdown */}
          <span aria-hidden="true" className="absolute inset-x-0 top-full h-3" />
          {/* ── Island nav bar ── */}
          <nav
            className={cn(
              "glass flex w-full items-center justify-between gap-2 rounded-full border border-border px-3 transition-all duration-300 sm:px-4",
              scrolled ? "py-2 shadow-glow-blue" : "py-3",
            )}
          >
            {/* Logo */}
            <a href="/" aria-label="Enigma Shop inicio" className="min-w-0 shrink">
              <Logo />
            </a>

            {/* Desktop nav pills */}
            <ul className="hidden items-center gap-0.5 md:flex">
              {navItems.map((item) => {
                const isOpen = activeTab === item.id;
                const isHovered = hoveredTab === item.id;

                return (
                  <li key={item.id}>
                    <button
                      onMouseEnter={() => {
                        setHoveredTab(item.id);
                        if (item.hasDropdown) setActiveTab(item.id);
                        else setActiveTab(null);
                      }}
                      onClick={() => {
                        if (!item.hasDropdown && item.href) {
                          goTo(item.href);
                        } else if (item.hasDropdown) {
                          setActiveTab((current) => (current === item.id ? null : item.id));
                        }
                      }}
                      aria-haspopup={item.hasDropdown ? "menu" : undefined}
                      aria-expanded={item.hasDropdown ? isOpen : undefined}
                      className={cn(
                        "relative flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium tracking-tight transition-colors duration-200",
                        isOpen || isHovered
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {/* Sliding pill bg */}
                      {isHovered && (
                        <motion.div
                          layoutId="hover-pill"
                          className="absolute inset-0 z-[-1] rounded-full bg-navy/60"
                          transition={{ type: "spring", stiffness: 450, damping: 35 }}
                        />
                      )}
                      <span>{item.label}</span>
                      {item.badge && (
                        <span className="rounded-md border border-border bg-card px-1 py-0.5 font-mono text-[9px] font-medium text-muted-foreground">
                          {item.badge}
                        </span>
                      )}
                      {item.hasDropdown && (
                        <ChevronDown
                          className={cn(
                            "h-3.5 w-3.5 transition-transform duration-200",
                            isOpen ? "rotate-180 text-primary" : "text-muted-foreground",
                          )}
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>

            {/* Right-side icon buttons */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                aria-label="Buscar"
                onClick={() => setSearchOpen(true)}
                className="hidden rounded-full p-2.5 text-muted-foreground hover:text-foreground sm:block"
              >
                <Search className="size-5" />
              </button>
              <button
                aria-label={account ? `Cuenta de ${account}` : "Cuenta"}
                onClick={() => setAccountOpen(true)}
                className="hidden rounded-full p-2.5 text-muted-foreground hover:text-foreground sm:block"
              >
                {account ? (
                  <span className="grid size-5 place-items-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                    {account.charAt(0).toUpperCase()}
                  </span>
                ) : (
                  <User className="size-5" />
                )}
              </button>
              <button
                aria-label="Carrito"
                onClick={() => setOpen(true)}
                className="relative rounded-full p-2.5 text-foreground hover:bg-navy/60"
              >
                <ShoppingCart className="size-5" />
                {count > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 grid size-5 place-items-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                    {count}
                  </span>
                )}
              </button>
              <ThemeToggle size="md" />
              <button
                aria-label={mobile ? "Cerrar menú" : "Abrir menú"}
                aria-expanded={mobile}
                aria-controls="mobile-menu"
                onClick={() => setMobile((m) => !m)}
                className="rounded-full p-2.5 md:hidden"
              >
                {mobile ? <X className="size-5" /> : <Menu className="size-5" />}
              </button>
            </div>
          </nav>

          {/* ── Mobile menu (anchored under the pill) ── */}
          {mobile && (
            <div
              id="mobile-menu"
              className="absolute inset-x-0 top-[calc(100%+8px)] z-50 max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain rounded-2xl border border-border bg-card/95 p-3 shadow-[0_24px_50px_-12px_rgba(0,0,0,0.6)] backdrop-blur-xl md:hidden"
            >
              <button
                onClick={() => {
                  setMobile(false);
                  setSearchOpen(true);
                }}
                className="mb-1 flex w-full items-center gap-2 rounded-xl px-4 py-3 text-left text-muted-foreground hover:bg-navy/60"
              >
                <Search className="size-4" /> Buscar
              </button>
              <button
                onClick={() => {
                  setMobile(false);
                  setAccountOpen(true);
                }}
                className="flex w-full items-center gap-2 rounded-xl px-4 py-3 text-left text-foreground hover:bg-navy/60"
              >
                <User className="size-4" /> {account ?? "Mi cuenta"}
              </button>
              <div className="my-2 flex items-center gap-2">
                <ThemeToggle size="md" />
                <span className="text-sm text-muted-foreground">Tema</span>
              </div>
              {navItems.map((l) => (
                <a
                  key={l.id}
                  href={
                    l.href ??
                    (l.id === "productos" ? "/tienda" : l.id === "servicios" ? "/#servicios" : "/")
                  }
                  onClick={() => setMobile(false)}
                  className="block rounded-xl px-4 py-3 text-foreground hover:bg-navy/60"
                >
                  {l.label}
                </a>
              ))}
              <a
                href={whatsappUrl()}
                target="_blank"
                rel="noreferrer"
                onClick={() => setMobile(false)}
                className={cn(btn.primary, "mt-2 flex w-full justify-center")}
              >
                <MessageCircle className="size-4" /> WhatsApp
              </a>
            </div>
          )}

          {/* ── Morphing dropdown panel ── */}
          <AnimatePresence>
            {activeItem?.hasDropdown && activeItem.content && (
              <motion.div
                layoutId="dropdown-surface"
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.98 }}
                transition={{ type: "spring", stiffness: 420, damping: 32, mass: 0.6 }}
                className="absolute left-1/2 top-[calc(100%+8px)] z-50 -translate-x-1/2 overflow-hidden rounded-3xl border border-border bg-card/95 shadow-[0_24px_50px_-12px_rgba(0,0,0,0.6)] backdrop-blur-2xl ring-1 ring-white/[0.04]"
              >
                <motion.div
                  layout
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className={cn(
                    activeItem.id === "productos" ? "w-[520px]" : "w-[370px]",
                  )}
                >
                  {/* Header */}
                  <div className="p-4 pb-2">
                    <div className="mb-2 px-2.5">
                      <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                        {activeItem.content.heading}
                      </p>
                      {activeItem.content.subheading && (
                        <p className="mt-0.5 text-xs text-muted-foreground/70">
                          {activeItem.content.subheading}
                        </p>
                      )}
                    </div>

                    {/* Items grid — 2 cols for Productos, 1 for rest */}
                    <div
                      className={cn(
                        "mt-2 gap-1",
                        activeItem.id === "productos"
                          ? "grid grid-cols-2"
                          : "space-y-1",
                      )}
                    >
                      {activeItem.content.items.map((subItem) => {
                        const Icon = subItem.icon;
                        return (
                          <a
                            key={subItem.title}
                            href={subItem.href ?? "#"}
                            className="group flex items-start gap-3 rounded-2xl p-2.5 transition-all duration-150 hover:bg-navy/60"
                          >
                            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-background/60 text-muted-foreground transition-colors group-hover:border-brand group-hover:bg-navy group-hover:text-cyan">
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-semibold text-foreground">
                                  {subItem.title}
                                </span>
                                {subItem.tag && (
                                  <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[9px] font-medium text-primary">
                                    {subItem.tag}
                                  </span>
                                )}
                                <ArrowRight className="h-3 w-3 -translate-x-1 text-muted-foreground opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                              </div>
                              <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                                {subItem.desc}
                              </p>
                            </div>
                          </a>
                        );
                      })}
                    </div>
                  </div>

                  {/* Footer */}
                  {activeItem.content.footer && (
                    <div className="flex items-center justify-between border-t border-border bg-background/40 px-4 py-2.5 text-[11px]">
                      <span className="text-muted-foreground">
                        {activeItem.content.footer.title}
                      </span>
                      <a
                        href={activeItem.content.footer.href ?? "#"}
                        className="flex items-center gap-1 font-medium text-foreground hover:text-primary"
                      >
                        <span>{activeItem.content.footer.label}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* ── Search dialog ── */}
      <CommandDialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogTitle className="sr-only">Buscar en Enigma Shop</DialogTitle>
        <CommandInput placeholder="Buscar componentes, servicios o secciones…" />
        <CommandList>
          <CommandEmpty>No encontramos resultados.</CommandEmpty>
          <CommandGroup heading="Categorías">
            {CATEGORIES.map(({ slug, label, icon: Icon }) => (
              <CommandItem
                key={slug}
                value={`${label} ${slug}`}
                onSelect={() => goTo(`/tienda?categoria=${slug}`)}
              >
                <Icon className="mr-2 text-brand" />
                <span>{label}</span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Secciones">
            {searchSections.map((s) => (
              <CommandItem key={s.label} value={`${s.label} ${s.desc}`} onSelect={() => goTo(s.href)}>
                <ArrowRight className="mr-2 text-brand" />
                <div className="flex flex-col">
                  <span>{s.label}</span>
                  <span className="text-xs text-muted-foreground">{s.desc}</span>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>

      {/* ── Account dialog ── */}
      <Dialog open={accountOpen} onOpenChange={setAccountOpen}>
        <DialogContent className="border-border bg-card sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-lg">
              {account ? "Tu cuenta" : "Inicia sesión"}
            </DialogTitle>
            <DialogDescription>
              {account
                ? `Sesión iniciada como ${account}.`
                : "Accede para guardar tus datos y dar seguimiento a tus pedidos."}
            </DialogDescription>
          </DialogHeader>
          {account ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-border bg-background/50 p-4 text-sm">
                <p className="font-medium">{account}</p>
                <p className="mt-1 text-muted-foreground">Datos guardados en este dispositivo.</p>
              </div>
              <button onClick={signOut} className={cn(btn.ghost, "w-full")}>
                Cerrar sesión
              </button>
            </div>
          ) : (
            <form onSubmit={submitAccount} className="space-y-4">
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium">Correo</span>
                <Input
                  type="email"
                  required
                  autoComplete="email"
                  value={accountEmail}
                  onChange={(e) => setAccountEmail(e.target.value)}
                  placeholder="tu@correo.com"
                />
              </label>
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium">Contraseña</span>
                <Input
                  type="password"
                  required
                  minLength={6}
                  autoComplete="current-password"
                  value={accountPassword}
                  onChange={(e) => setAccountPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </label>
              <button type="submit" className={cn(btn.primary, "w-full")}>
                Entrar
              </button>
              <p className="text-center text-xs text-muted-foreground">
                Demo: la sesión se guarda solo en este navegador.
              </p>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Cart sheet ── */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="flex w-full flex-col border-border bg-card sm:max-w-md">
          <SheetHeader>
            <SheetTitle className="font-display">Tu carrito</SheetTitle>
          </SheetHeader>
          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center text-muted-foreground">
              <ShoppingCart className="size-10 text-brand" />
              <p>Tu carrito está vacío.</p>
              <a href="/tienda" onClick={() => setOpen(false)} className={btn.ghost}>
                Ver productos
              </a>
            </div>
          ) : (
            <>
              <div className="rounded-xl border border-border bg-background/50 p-3 text-sm">
                {left > 0 ? (
                  <p>
                    Te faltan <b className="text-primary">{formatMXN(left)}</b> para envío
                    gratis
                  </p>
                ) : (
                  <p className="text-cyan">¡Tienes envío gratis!</p>
                )}
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{ width: `${Math.min(100, (total / FREE_SHIPPING) * 100)}%` }}
                  />
                </div>
              </div>
              <ul className="flex-1 space-y-3 overflow-auto px-1">
                {items.map((i) => (
                  <li
                    key={i.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border p-3"
                  >
                    <div>
                      <p className="text-sm font-medium">{i.name}</p>
                      <p className="text-xs text-muted-foreground">{formatMXN(i.price)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        aria-label="Quitar uno"
                        onClick={() => setQty(i.id, i.qty - 1)}
                        className="rounded-full border border-border p-1"
                      >
                        <Minus className="size-3" />
                      </button>
                      <span className="w-5 text-center text-sm">{i.qty}</span>
                      <button
                        aria-label="Agregar uno"
                        onClick={() => setQty(i.id, i.qty + 1)}
                        className="rounded-full border border-border p-1"
                      >
                        <Plus className="size-3" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="border-t border-border pt-4">
                <div className="mb-4 flex justify-between font-display">
                  <span>Total</span>
                  <span>{formatMXN(total)}</span>
                </div>
                <button className={cn(btn.primary, "w-full")}>Ir a pagar</button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
