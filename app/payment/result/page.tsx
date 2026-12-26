"use client";
import Link from "next/link";
import { Suspense, useEffect } from "react";
import { useCart } from "@/lib/CartContext";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, XCircle, Clock3, ArrowRight } from "lucide-react";
function PaymentResultContent(){const p=useSearchParams();const status=p.get("status")||"pending";const success=status==="success";const pending=status==="pending";const cancelled=status==="cancel";const {clear}=useCart();useEffect(()=>{if(success)clear()},[success,clear]);return <div className="container standard-page payment-result"><div className={`payment-result-icon ${success?"success":pending?"pending":"failed"}`}>{success?<CheckCircle2 size={38}/>:pending?<Clock3 size={38}/>:<XCircle size={38}/>}</div><div className="eyebrow"><span/> PAYMENT UPDATE</div><h1>{success?"Payment received.":pending?"Payment confirmation pending.":cancelled?"Payment cancelled.":"Payment not completed."}</h1><p>{success?"Your order is confirmed. The store will start preparing your groceries.":pending?"The gateway has not confirmed a final result yet. Your order has not been marked as paid. Please check your order history again shortly.":"Your online payment was not completed. You can check your orders and choose another payment method."}</p><Link href="/dashboard?tab=orders" className="btn btn-primary">View my orders <ArrowRight size={17}/></Link></div>}

export default function PaymentResultPage(){return <Suspense fallback={<div className="loading-screen">Checking payment…</div>}><PaymentResultContent/></Suspense>}
