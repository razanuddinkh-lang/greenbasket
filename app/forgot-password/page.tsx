"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Leaf, Mail } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await api<{ message: string }>("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email })
      });
      setSent(true);
      toast.success(result.message);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not send reset instructions.";
      setError(message);
      toast.error(message);
    } finally { setBusy(false); }
  };
  return <div className="auth-page"><div className="auth-side"><div className="auth-side-content"><div className="eyebrow eyebrow-light"><span/> A FRESH START</div><h2>Let’s get you<br/>back to <em>good things.</em></h2><p>We’ll send a secure, time-limited reset link to your inbox.</p><div className="auth-side-image"><img src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=1000&q=85" alt="Fresh vegetables at a market"/></div></div></div><div className="auth-main"><div className="auth-card"><div className="auth-mark"><Leaf size={25}/></div><span className="eyebrow"><span/> PASSWORD HELP</span><h1>Forgot your <em>password?</em></h1><p className="auth-intro">Enter the email address you used for GreenBasket.</p>{sent ? <div className="form-success"><Mail size={24}/><b>Check your inbox.</b><p>When an account matches that email, password reset instructions will be sent. The link expires after 15 minutes.</p><Link href="/login" className="btn btn-primary">Back to sign in <ArrowRight size={17}/></Link><button type="button" className="btn btn-soft btn-small" onClick={() => { setSent(false); setEmail(""); setError(""); }}>Use a different email</button></div> : <form onSubmit={submit} className="auth-form"><label>Email address<div className="field-wrap"><Mail size={18}/><input type="email" required value={email} onChange={event=>setEmail(event.target.value)} placeholder="you@example.com"/></div></label>{error && <div className="form-errors"><span>{error}</span></div>}<button disabled={busy} className="btn btn-primary auth-submit">{busy?"Sending instructions…":"Send reset link"}<ArrowRight size={17}/></button></form>}<p className="auth-switch"><Link href="/login"><ArrowLeft size={14}/> Back to sign in</Link></p></div></div></div>;
}
