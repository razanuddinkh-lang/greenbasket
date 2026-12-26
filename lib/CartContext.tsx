"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CartItem, Product } from "@/lib/types";
type CartValue = { items: CartItem[]; count: number; subtotal: number; add: (product: Product, qty?: number) => void; update: (id: string, qty: number) => void; remove: (id: string) => void; clear: () => void };
const CartContext = createContext<CartValue | null>(null);
export function CartProvider({ children }: { children: React.ReactNode }) {
 const [items, setItems] = useState<CartItem[]>([]); const [ready, setReady] = useState(false);
 useEffect(() => { try { const raw = localStorage.getItem("gb_cart"); if (raw) setItems(JSON.parse(raw)); } catch { localStorage.removeItem("gb_cart"); } setReady(true); }, []);
 useEffect(() => { if (ready) localStorage.setItem("gb_cart", JSON.stringify(items)); }, [items, ready]);
 const add = (product: Product, qty = 1) => setItems(old => { const found = old.find(i => i.product._id === product._id); return found ? old.map(i => i.product._id === product._id ? { ...i, quantity: Math.min(i.quantity + qty, product.stock) } : i) : [...old, { product, quantity: Math.min(qty, product.stock) }]; });
 const update = (id: string, qty: number) => setItems(old => qty <= 0 ? old.filter(i => i.product._id !== id) : old.map(i => i.product._id === id ? { ...i, quantity: Math.min(qty, i.product.stock) } : i));
 const remove = (id: string) => setItems(old => old.filter(i => i.product._id !== id)); const clear = useCallback(() => setItems([]), []);
 const value = useMemo(() => ({ items, count: items.reduce((n, i) => n + i.quantity, 0), subtotal: items.reduce((n, i) => n + (i.product.discountPrice ?? i.product.price) * i.quantity, 0), add, update, remove, clear }), [items]);
 return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
export function useCart() { const value = useContext(CartContext); if (!value) throw new Error("useCart must be inside CartProvider"); return value; }
