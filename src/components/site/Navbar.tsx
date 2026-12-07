import { useEffect, useState } from "react";
import { Menu, Minus, Plus, Search, ShoppingCart, User, X } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { btn, formatMXN, Logo } from "./primitives";
import { FREE_SHIPPING, useCart } from "./cart";
import { cn } from "@/lib/utils";

const links = [
  { label: "Tienda", href: "#categorias" },
  { label: "Arma tu PC", href: "#configurador" },
  { label: "Servicios", href: "#servicios" },
  { label: "FAQ", href: "#faq" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobile, setMobile] = useState(false);
  const { items, open, setOpen, setQty } = useCart();
  const count = items.reduce((s, i) => s + i.qty, 0);
  const total = items.reduce((s, i) => s + i.qty * i.price, 0);
  const left = Math.max(0, FREE_SHIPPING - total);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3">
        <nav
          className={cn(
            "glass flex w-full items-center justify-between gap-4 rounded-full border border-border px-4 transition-all duration-300",
            scrolled ? "max-w-4xl py-2 shadow-glow-blue" : "max-w-6xl py-3",
          )}
        >
          <a href="/" aria-label="Enigma Shop inicio">
            <Logo compact={scrolled} />
          </a>
          <ul className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  className="rounded-full px-4 py-2 text-sm text-muted-foreground transition hover:bg-navy/60 hover:text-foreground"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <button
              aria-label="Buscar"
              className="hidden rounded-full p-2.5 text-muted-foreground hover:text-foreground sm:block"
            >
              <Search className="size-5" />
            </button>
            <a
              href="/cuenta"
              aria-label="Cuenta"
              className="hidden rounded-full p-2.5 text-muted-foreground hover:text-foreground sm:block"
            >
              <User className="size-5" />
            </a>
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
              aria-label="Menú"
              onClick={() => setMobile((m) => !m)}
              className="rounded-full p-2.5 md:hidden"
            >
              {mobile ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </nav>
      </header>
      {mobile && (
        <div className="glass fixed inset-x-3 top-20 z-40 rounded-2xl border border-border p-3 md:hidden">
          {links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              onClick={() => setMobile(false)}
              className="block rounded-xl px-4 py-3 text-foreground hover:bg-navy/60"
            >
              {l.label}
            </a>
          ))}
        </div>
      )}

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="flex w-full flex-col border-border bg-card sm:max-w-md">
          <SheetHeader>
            <SheetTitle className="font-display">Tu carrito</SheetTitle>
          </SheetHeader>
          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center text-muted-foreground">
              <ShoppingCart className="size-10 text-brand" />
              <p>Tu carrito está vacío.</p>
              <a href="#categorias" onClick={() => setOpen(false)} className={btn.ghost}>
                Ver productos
              </a>
            </div>
          ) : (
            <>
              <div className="rounded-xl border border-border bg-background/50 p-3 text-sm">
                {left > 0 ? (
                  <p>
                    Te faltan <b className="text-primary">{formatMXN(left)}</b> para envío gratis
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
