"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Banknote, CreditCard, MapPin, ShieldCheck, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import AuthGuard from "@/components/AuthGuard";
import { useCart } from "@/lib/CartContext";
import type { Order } from "@/lib/types";
import { useAuth } from "@/lib/AuthContext";
import { api, money } from "@/lib/api";

function CheckoutForm() {
  const { items, subtotal, clear, count } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name: user?.name || "", phone: "", address: "" });
  const supportedMethods = useMemo(() => {
    const everyProductMethods = items.map(item => item.product.paymentMethods?.length ? item.product.paymentMethods : ["cod", "sslcommerz"]);
    return (["cod", "sslcommerz"] as const).filter(method => everyProductMethods.every(methods => methods.includes(method)));
  }, [items]);
  const [method, setMethod] = useState("cod");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (supportedMethods.length && !supportedMethods.includes(method as "cod" | "sslcommerz")) setMethod(supportedMethods[0]);
  }, [supportedMethods, method]);

  const storeSubtotals = new Map<string, number>();
  for (const item of items) {
    const storeKey = typeof item.product.store === "string" ? item.product.store : item.product.store?._id || "unknown";
    storeSubtotals.set(storeKey, (storeSubtotals.get(storeKey) || 0) + (item.product.discountPrice ?? item.product.price) * item.quantity);
  }
  const delivery = [...storeSubtotals.values()].reduce((sum, value) => sum + (value >= 1500 ? 0 : 80), 0);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!items.length) { toast.error("Your basket is empty."); return; }
    if (!supportedMethods.includes(method as "cod" | "sslcommerz")) { toast.error("The selected payment method is not accepted by every product in your basket."); return; }
    setBusy(true);
    try {
      const result = await api<{ paymentUrl?: string; orders?: Order[]; message?: string }>("/orders/checkout", {
        method: "POST",
        body: JSON.stringify({ items: items.map(item => ({ productId: item.product._id, quantity: item.quantity })), deliveryAddress: form, paymentMethod: method })
      });
      if (method === "sslcommerz") {
        if (!result.paymentUrl) throw new Error("SSLCommerz did not return a payment page. Your order basket has not been cleared.");
        window.location.href = result.paymentUrl;
        return;
      }
      clear();
      toast.success("Your order has been placed!");
      router.replace("/dashboard?tab=orders");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not place your order");
    } finally { setBusy(false); }
  };

  if (!items.length) return <div className="empty-products"><h2>Your basket is empty.</h2><Link href="/shop" className="btn btn-primary">Shop groceries</Link></div>;

  return <form onSubmit={submit} className="checkout-layout">
    <div className="checkout-form-card">
      <div className="checkout-section-title"><span>01</span><div><h3>Where should we deliver?</h3><p>We’ll bring your groceries right to your door.</p></div></div>
      <label>Recipient name<input required value={form.name} onChange={event => setForm(current => ({ ...current, name: event.target.value }))} placeholder="Full name"/></label>
      <label>Contact number<input required type="tel" pattern="[0-9+\- ]{8,16}" value={form.phone} onChange={event => setForm(current => ({ ...current, phone: event.target.value }))} placeholder="01XXXXXXXXX"/></label>
      <label>Full delivery address<textarea required rows={3} value={form.address} onChange={event => setForm(current => ({ ...current, address: event.target.value }))} placeholder="House, road, area, city and any delivery instructions"/></label>
      <div className="checkout-divider"/>
      <div className="checkout-section-title"><span>02</span><div><h3>Choose how to pay</h3><p>Payment methods depend on the products in your basket.</p></div></div>
      {supportedMethods.length ? <div className="payment-options">
        {supportedMethods.includes("cod") && <button type="button" className={method === "cod" ? "selected" : ""} onClick={() => setMethod("cod")}><Banknote size={21}/><span><b>Cash on delivery</b><small>Pay when your order arrives</small></span><i/></button>}
        {supportedMethods.includes("sslcommerz") && <button type="button" className={method === "sslcommerz" ? "selected" : ""} onClick={() => setMethod("sslcommerz")}><CreditCard size={21}/><span><b>Online payment</b><small>Cards, mobile banking & internet banking through SSLCommerz</small></span><i/></button>}
      </div> : <div className="checkout-method-warning"><AlertTriangle size={18}/><span>The products in your basket do not share a common payment method. Remove products that have conflicting payment restrictions or create separate orders.</span></div>}
      <button disabled={busy || supportedMethods.length === 0} className="btn btn-primary place-order-btn">{busy ? "Preparing your order…" : method === "cod" ? "Place order" : "Continue to secure payment"}<ArrowRight size={17}/></button>
      <p className="secure-note"><ShieldCheck size={16}/> Your personal information is protected.</p>
    </div>
    <aside className="cart-summary checkout-summary"><h3>Order summary</h3>{items.map(item => <div className="checkout-item" key={item.product._id}><span>{item.quantity} × {item.product.name}</span><b>{money((item.product.discountPrice ?? item.product.price) * item.quantity)}</b></div>)}<div className="summary-line"><span>Subtotal</span><b>{money(subtotal)}</b></div><div className="summary-line"><span>Delivery</span><b>{delivery ? money(delivery) : "FREE"}</b></div><div className="summary-total"><span>Total ({count} items)</span><b>{money(subtotal + delivery)}</b></div><div className="summary-mini-note"><MapPin size={16}/> Delivery details are confirmed in the next step.</div></aside>
  </form>;
}

export default function CheckoutPage() {
  return <Suspense fallback={<div className="loading-screen">Checking your account…</div>}><AuthGuard><div className="container standard-page"><Link href="/cart" className="back-link"><ArrowLeft size={16}/> Back to basket</Link><div className="page-kicker"><span/> ALMOST AT YOUR DOOR</div><h1>Let’s get it <em>to you.</em></h1><p className="page-intro">A few details and your fresh basket is on its way.</p><CheckoutForm/></div></AuthGuard></Suspense>;
}
