"use client";

/* eslint-disable react-hooks/set-state-in-effect -- localStorage exists only after hydration; this effect synchronises the cart with that external store. */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type CartLine = {
  variantId: string;
  productId: string;
  slug: string;
  productName: string;
  variantName: string;
  price: number;
  compareAtPrice: number | null;
  imageUrl: string | null;
  quantity: number;
  stock: number;
};

type AddLine = Omit<CartLine, "quantity">;

type CartContextValue = {
  items: CartLine[];
  count: number;
  subtotal: number;
  ready: boolean;
  addItem: (item: AddLine, quantity?: number) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "mak.cart.v1";

function isCartLine(value: unknown): value is CartLine {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.variantId === "string" &&
    typeof item.productId === "string" &&
    typeof item.slug === "string" &&
    typeof item.productName === "string" &&
    typeof item.variantName === "string" &&
    typeof item.price === "number" &&
    (item.compareAtPrice === null || typeof item.compareAtPrice === "number") &&
    (item.imageUrl === null || typeof item.imageUrl === "string") &&
    typeof item.quantity === "number" &&
    typeof item.stock === "number"
  );
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(isCartLine).map((item) => ({
            ...item,
            quantity: Math.max(1, Math.min(20, Math.floor(item.quantity))),
          }));
          if (alive) setItems(valid);
        }
      }
    } catch {
      // A corrupt or unavailable localStorage should never block shopping.
    } finally {
      if (alive) setReady(true);
    }
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage may be disabled; the in-memory cart still works for this visit.
    }
  }, [items, ready]);

  const addItem = useCallback((line: AddLine, quantity = 1) => {
    if (line.stock < 1) return;
    setItems((current) => {
      const existing = current.find((item) => item.variantId === line.variantId);
      if (existing) {
        const nextQuantity = Math.min(
          existing.quantity + quantity,
          line.stock,
          existing.stock,
          20,
        );
        return current.map((item) =>
          item.variantId === line.variantId
            ? { ...line, quantity: Math.max(1, nextQuantity) }
            : item,
        );
      }
      return [
        ...current,
        {
          ...line,
          quantity: Math.max(1, Math.min(quantity, line.stock, 20)),
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback((variantId: string, quantity: number) => {
    setItems((current) =>
      current.map((item) =>
        item.variantId === variantId
          ? {
              ...item,
              quantity: Math.max(1, Math.min(quantity, item.stock, 20)),
            }
          : item,
      ),
    );
  }, []);

  const removeItem = useCallback((variantId: string) => {
    setItems((current) => current.filter((item) => item.variantId !== variantId));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
      ready,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [items, ready, addItem, updateQuantity, removeItem, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider.");
  return value;
}
