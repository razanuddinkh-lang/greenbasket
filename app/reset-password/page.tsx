"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Leaf, LockKeyhole } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";

function ResetForm() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [resetError, setResetError] = useState("");
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: string[] = [];
    if (password.length < 8) nextErrors.push("Use at least 8 characters.");
    if (!/[A-Z]/.test(password)) nextErrors.push("Add at least one uppercase letter.");
    if (!/[a-z]/.test(password)) nextErrors.push("Add at least one lowercase letter.");
    if (!/\d/.test(password)) nextErrors.push("Add at least one number.");
    setErrors(nextErrors);
    setResetError("");
    if (!token || nextErrors.length) return;
    setBusy(true);
    try {
      const result = await api<{ message: string }>("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, password })
      });
      if (typeof window !== "undefined") localStorage.removeItem("gb_token");
      toast.success(result.message);
      router.replace("/login");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not reset your password.";
      setResetError(message);
      toast.error(message);
    } finally { setBusy(false); }
  };
  return <div className="auth-page"><div className="auth-side"><div className="auth-side-content"><div className="eyebrow eyebrow-light"><span/> FRESH START, FRESH PASSWORD</div><h2>A safer way<br/>to shop <em>fresh.</em></h2><p>Choose a new password you haven’t used on GreenBasket before.</p><div className="auth-side-image"><img src="https://images.unsplash.com/photo-1540420773420-3366772f4999?w=1000&q=85" alt="Fresh market vegetables"/></div></div></div><div className="auth-main"><div className="auth-card"><div className="auth-mark"><Leaf size={25}/></div><span className="eyebrow"><span/> RESET PASSWORD</span><h1>Choose a <em>new one.</em></h1><p className="auth-intro">Your password needs at least 8 characters, uppercase, lowercase and a number.</p>{!token ? <div className="form-errors"><span>This reset link is missing. Request a new password reset email.</span><Link href="/forgot-password">Request a new link</Link></div> : <form onSubmit={submit} className="auth-form"><label>New password<div className="field-wrap"><LockKeyhole size={18}/><input type={show?"text":"password"} required value={password} onChange={event=>setPassword(event.target.value)} placeholder="Enter your new password"/><button type="button" onClick={()=>setShow(!show)} aria-label="Toggle password visibility">{show?<EyeOff size={17}/>:<Eye size={17}/>}</button></div></label><div className="password-rules"><span className={password.length>=8?"valid":""}>8+ characters</span><span className={/[A-Z]/.test(password)?"valid":""}>One uppercase</span><span className={/[a-z]/.test(password)?"valid":""}>One lowercase</span><span className={/\d/.test(password)?"valid":""}>One number</span></div>{errors.length>0&&<div className="form-errors">{errors.map(message=><span key={message}>{message}</span>)}</div>}{resetError&&<div className="form-errors"><span>{resetError}</span><Link href="/forgot-password">Request a new reset link</Link></div>}<button disabled={busy} className="btn btn-primary auth-submit">{busy?"Updating password…":"Update password"}<ArrowRight size={17}/></button></form>}<p className="auth-switch"><Link href="/login">Back to sign in</Link></p></div></div></div>;
}
export default function ResetPasswordPage() { return <Suspense fallback={<div className="loading-screen">Loading secure reset form…</div>}><ResetForm/></Suspense>; }
