"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Leaf, Mail, XCircle } from "lucide-react";
import { api } from "@/lib/api";

type ViewState = { kind: "loading" | "success" | "error"; message: string };

function VerifyEmailContent() {
  const params = useSearchParams();
  const token = params.get("token") || "";
  const [state, setState] = useState<ViewState>({ kind: "loading", message: "Verifying your email address…" });

  useEffect(() => {
    let active = true;
    if (!token) {
      setState({ kind: "error", message: "This verification link is missing its token. Request a new email." });
      return () => { active = false; };
    }
    api<{ message: string }>("/auth/verify-manager-email", {
      method: "POST",
      body: JSON.stringify({ token }),
    })
      .then((result) => {
        if (active) setState({ kind: "success", message: result.message });
      })
      .catch((error) => {
        if (active) setState({ kind: "error", message: error instanceof Error ? error.message : "Could not verify your email." });
      });
    return () => { active = false; };
  }, [token]);

  return <div className="auth-page"><div className="auth-side"><div className="auth-side-content"><div className="eyebrow eyebrow-light"><span/> GREENBASKET ACCOUNT SECURITY</div><h2>One small step<br/>to a <em>fresh start.</em></h2><p>Verify the email address connected to your Store Manager application.</p><div className="auth-side-image"><img src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=1000&q=85" alt="Fresh vegetables at a market"/></div></div></div><div className="auth-main"><div className="auth-card"><div className="auth-mark"><Leaf size={25}/></div><span className="eyebrow"><span/> EMAIL VERIFICATION</span><h1>{state.kind === "success" ? "Email verified." : state.kind === "error" ? "Verification issue." : "Checking your email."}</h1><p className="auth-intro">{state.message}</p>{state.kind === "loading" && <div className="loading-screen">Please keep this page open…</div>}{state.kind === "success" && <div className="form-success"><CheckCircle2 size={26}/><b>Your email address is confirmed.</b><p>Your Store Manager application is still subject to administrator approval. You will be able to sign in after approval.</p><Link href="/login" className="btn btn-primary">Continue to sign in</Link></div>}{state.kind === "error" && <div className="form-errors"><XCircle size={22}/><span>{state.message}</span><Link href="/resend-manager-verification">Resend verification email</Link></div>}<p className="auth-switch"><Link href="/login">Back to sign in</Link></p></div></div></div>;
}

export default function VerifyEmailPage() {
  return <Suspense fallback={<div className="loading-screen">Loading verification page…</div>}><VerifyEmailContent/></Suspense>;
}
