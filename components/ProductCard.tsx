"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ShoppingBasket, ArrowUpRight, Check, Heart } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/lib/types";
import { imageFallback, money } from "@/lib/api";
import { useCart } from "@/lib/CartContext";
export default function ProductCard({ product }: { product: Product }) {
 const { add } = useCart(); const discounted = !!product.discountPrice && product.discountPrice < product.price;
 const percent = discounted ? Math.round((1 - Number(product.discountPrice) / product.price) * 100) : 0;
 const storeName = typeof product.store === "object" ? product.store.name : "Local store";
 return <motion.article className="product-card" whileHover={{ y: -5 }} transition={{ duration: .2 }}>
  <div className="product-image-wrap"><Link href={`/products/${product._id}`} className="product-image-link"><img className="product-image" src={product.image || imageFallback} alt={product.name} onError={e => { e.currentTarget.src = imageFallback; }}/></Link>{discounted && <span className="discount-tag">-{percent}%</span>}<span className={`stock-tag ${product.stock > 0 ? "in-stock" : "out-stock"}`}>{product.stock > 0 ? "In stock" : "Sold out"}</span><button className="wish-button" aria-label="Wishlist (coming soon)" onClick={() => toast.info("Wishlist is an optional feature and is not enabled yet.")}><Heart size={16}/></button></div>
  <div className="product-info"><div className="product-meta"><span>{product.category}</span><span>·</span><span>{product.unit}</span></div><Link href={`/products/${product._id}`} className="product-name">{product.name}</Link><p className="product-store">From {storeName}</p><p className="product-payment-note">{(product.paymentMethods||["cod","sslcommerz"]).map(method=>method==="cod"?"COD":"Online").join(" · ")}</p><div className="product-buy-row"><div className="product-price">{money(discounted ? Number(product.discountPrice) : product.price)}{discounted && <del>{money(product.price)}</del>}<Link href={`/products/${product._id}`} className="product-details-link">View details</Link></div><button className="add-cart-btn" aria-label={`Add ${product.name} to cart`} disabled={product.stock < 1} onClick={() => { add(product); toast.success(`${product.name} added to your basket`); }}><ShoppingBasket size={16}/><span>Add</span></button></div></div>
 </motion.article>;
}
