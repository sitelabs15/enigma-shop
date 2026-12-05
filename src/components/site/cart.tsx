import { createContext, useContext, useState, type ReactNode } from "react";

export type CartItem = { id: string; name: string; price: number; qty: number };
type Ctx = {
  items: CartItem[];
  add: (i: Omit<CartItem, "qty">) => void;
  setQty: (id: string, qty: number) => void;
  open: boolean;
  setOpen: (o: boolean) => void;
};
const CartCtx = createContext<Ctx | null>(null);

export const FREE_SHIPPING = 5000;

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [open, setOpen] = useState(false);
  const add: Ctx["add"] = (i) =>
    setItems((prev) => {
      const ex = prev.find((p) => p.id === i.id);
      return ex
        ? prev.map((p) => (p.id === i.id ? { ...p, qty: p.qty + 1 } : p))
        : [...prev, { ...i, qty: 1 }];
    });
  const setQty = (id: string, qty: number) =>
    setItems((prev) =>
      qty <= 0
        ? prev.filter((p) => p.id !== id)
        : prev.map((p) => (p.id === id ? { ...p, qty } : p)),
    );
  return (
    <CartCtx.Provider value={{ items, add, setQty, open, setOpen }}>{children}</CartCtx.Provider>
  );
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart outside provider");
  return c;
}
