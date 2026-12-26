"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Leaf, Mail } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";

export default function ResendManagerVerificationPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await api<{ message: string }>("/auth/resend-manager-verification", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setSent(true);
      toast.success(result.message);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not send verification email.");
    } finally {
      setBusy(false);
    }
  };
  return <div className="auth-page"><div className="auth-side"><div className="auth-side-content"><div className="eyebrow eyebrow-light"><span/> STORE MANAGER APPLICATION</div><h2>Check your inbox<br/>and get <em>verified.</em></h2><p>We will send a fresh email verification link if an unverified manager application matches your address.</p><div className="auth-side-image"><img src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=1000&q=85" alt="Fresh produce at a market"/></div></div></div><div className="auth-main"><div className="auth-card"><div className="auth-mark"><Leaf size={25}/></div><span className="eyebrow"><span/> RESEND VERIFICATION</span><h1>Verify your <em>email.</em></h1><p className="auth-intro">Enter the email address used for your Store Manager application.</p>{sent ? <div className="form-success"><Mail size={24}/><b>Check your inbox.</b><p>If the address belongs to an unverified Store Manager application, a new link has been sent. Links expire after 24 hours.</p></div> : <form onSubmit={submit} className="auth-form"><label>Email address<div className="field-wrap"><Mail size={18}/><input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com"/></div></label><button disabled={busy} className="btn btn-primary auth-submit">{busy ? "Sending…" : "Send verification email"}<ArrowRight size={17}/></button></form>}<p className="auth-switch"><Link href="/login">Back to sign in</Link></p></div></div></div>;
}
