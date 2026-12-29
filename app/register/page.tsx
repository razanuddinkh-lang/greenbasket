"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Leaf, UserRound, Mail, Image as ImageIcon, LockKeyhole, Store, ArrowRight, CheckCircle2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/AuthContext";

type RegistrationForm = { name: string; email: string; photoURL: string; password: string; role: "customer" | "manager"; storeName: string };

function RegisterForm() {
  const [form, setForm] = useState<RegistrationForm>({ name: "", email: "", photoURL: "", password: "", role: "customer", storeName: "" });
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [imageBusy, setImageBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState("");
  const [managerApplication, setManagerApplication] = useState(false);
  const [resendBusy, setResendBusy] = useState(false);
  const router = useRouter();
  const { refreshUser } = useAuth();

  useEffect(() => {
    if (!photoFile) { setPhotoPreview(""); return; }
    const url = URL.createObjectURL(photoFile);
    setPhotoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photoFile]);

  const change = (key: keyof RegistrationForm, value: string) => setForm(current => ({ ...current, [key]: value }));
  const validate = () => {
    const next: string[] = [];
    if (form.password.length < 8) next.push("Password must be at least 8 characters.");
    if (!/[A-Z]/.test(form.password)) next.push("Add at least one uppercase letter.");
    if (!/[a-z]/.test(form.password)) next.push("Add at least one lowercase letter.");
    if (!/\d/.test(form.password)) next.push("Add at least one number.");
    if (form.role === "manager" && !form.storeName.trim()) next.push("Enter your store name.");
    setErrors(next);
    return next.length === 0;
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSuccessMessage("");
    if (!validate()) return;
    setBusy(true);
    try {
      let photoURL = form.photoURL;
      if (photoFile) {
        setImageBusy(true);
        const uploadData = new FormData();
        uploadData.append("file", photoFile);
        const uploaded = await api<{ url: string }>("/uploads/registration-profile", { method: "POST", body: uploadData });
        photoURL = uploaded.url;
      }
      const result = await api<{ message?: string }>("/auth/register", { method: "POST", body: JSON.stringify({ ...form, photoURL }) });
      if (form.role === "manager") {
        setManagerApplication(true);
        setSuccessMessage(result.message || "We sent a verification link to your email. Verify it first; an administrator will then review your application.");
        toast.success("Verification email sent. Please check your inbox.");
      } else {
        toast.success("Account created. Please sign in.");
        router.push("/login");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Registration failed");
    } finally {
      setImageBusy(false);
      setBusy(false);
    }
  };

  const resendManagerVerification = async () => {
    setResendBusy(true);
    try {
      const result = await api<{ message: string }>("/auth/resend-manager-verification", {
        method: "POST",
        body: JSON.stringify({ email: form.email }),
      });
      toast.success(result.message);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not resend verification email.");
    } finally {
      setResendBusy(false);
    }
  };

  const googleSuccess = async (credential?: string) => {
    if (!credential) return;
    if (form.role === "manager" && !form.storeName.trim()) {
      toast.error("Enter your store name before continuing with Store Manager registration.");
      return;
    }
    try {
      const result = await api<{ token?: string; message?: string; registrationPending?: boolean }>("/auth/google", {
        method: "POST", body: JSON.stringify({ credential, role: form.role, storeName: form.storeName })
      });
      if (result.registrationPending || !result.token) {
        setSuccessMessage(result.message || "Your Store Manager application is waiting for admin verification.");
        return;
      }
      localStorage.setItem("gb_token", result.token);
      await refreshUser();
      toast.success("Welcome to GreenBasket!");
      router.replace("/dashboard");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Google sign-up failed"); }
  };

  return <div className="auth-card register-card">
    <div className="auth-mark"><Leaf size={25}/></div>
    <span className="eyebrow"><span/> LET’S GET FRESH</span>
    <h1>Create your <em>account.</em></h1>
    <p className="auth-intro">A good grocery day starts right here.</p>
    {successMessage && <div className="registration-success"><CheckCircle2 size={20}/><div><b>{managerApplication ? "Verify your email" : "Application received"}</b><p>{successMessage}</p>{managerApplication && <button type="button" className="table-action" disabled={resendBusy || !form.email} onClick={() => void resendManagerVerification()}>{resendBusy ? "Sending…" : "Resend verification email"}</button>}<p><Link href="/login">Go to sign in</Link></p></div></div>}
    <form onSubmit={submit} className="auth-form">
      <label>Full name<div className="field-wrap"><UserRound size={18}/><input required value={form.name} onChange={event => change("name", event.target.value)} placeholder="Your name"/></div></label>
      <label>Email address<div className="field-wrap"><Mail size={18}/><input type="email" required value={form.email} onChange={event => change("email", event.target.value)} placeholder="you@example.com"/></div></label>
      <label>Profile photo <span className="optional">(optional · JPG, PNG, WEBP or AVIF · max 5 MB)</span><div className="field-wrap"><ImageIcon size={18}/><input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={event => { const file = event.target.files?.[0] || null; if (file && file.size > 5 * 1024 * 1024) { toast.error("Choose an image smaller than 5 MB."); event.currentTarget.value = ""; return; } setPhotoFile(file); }}/></div>{photoPreview && <div className="image-upload-preview"><img src={photoPreview} alt="Profile photo preview"/><span>Photo preview</span></div>}</label>
      <label>I want to join as<div className="field-wrap"><Store size={18}/><select value={form.role} onChange={event => { change("role", event.target.value); setSuccessMessage(""); }}><option value="customer">Customer</option><option value="manager">Store Manager / Product Manager</option></select></div></label>
      {form.role === "manager" && <><label>Store name<div className="field-wrap"><Store size={18}/><input required value={form.storeName} onChange={event => change("storeName", event.target.value)} placeholder="e.g. Green Valley Grocery"/></div></label><div className="manager-review-note"><b>Admin verification required</b><span>First verify the email link we send you. After your email is verified, an administrator reviews and approves your application before you can sign in, add products or receive orders.</span></div></>}
      <label>Password<div className="field-wrap"><LockKeyhole size={18}/><input type={showPassword ? "text" : "password"} required value={form.password} onChange={event => change("password", event.target.value)} placeholder="Create a strong password"/><button type="button" onClick={() => setShowPassword(value => !value)} aria-label="Toggle password visibility">{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>
      <div className="password-rules"><span className={form.password.length >= 8 ? "valid" : ""}>8+ characters</span><span className={/[A-Z]/.test(form.password) ? "valid" : ""}>One uppercase</span><span className={/[a-z]/.test(form.password) ? "valid" : ""}>One lowercase</span><span className={/\d/.test(form.password) ? "valid" : ""}>One number</span></div>
      {errors.length > 0 && <div className="form-errors">{errors.map(error => <span key={error}>{error}</span>)}</div>}
      <button disabled={busy || imageBusy} className="btn btn-primary auth-submit">{imageBusy ? "Uploading photo…" : busy ? "Creating account…" : form.role === "manager" ? "Submit manager application" : "Create account"}<ArrowRight size={17}/></button>
    </form>
    <div className="auth-divider"><span/>or sign up with<span/></div>
    <div className="google-slot">{process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ? <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}><GoogleLogin onSuccess={result => void googleSuccess(result.credential)} onError={() => toast.error("Google sign-in failed. Confirm this site origin is listed under Authorized JavaScript origins for the OAuth client in Google Cloud Console.")}/></GoogleOAuthProvider> : <button className="google-placeholder" onClick={() => toast.info("Add NEXT_PUBLIC_GOOGLE_CLIENT_ID and GOOGLE_CLIENT_ID to enable Google sign-in.")}>G <span>Continue with Google</span></button>}</div>
    <p className="auth-switch">Already have an account? <Link href="/login">Sign in</Link></p>
  </div>;
}

export default function RegisterPage() {
  return <div className="auth-page"><div className="auth-side"><div className="auth-side-content"><div className="eyebrow eyebrow-light"><span/> GOOD FOOD IS BETTER SHARED</div><h2>A fresher kind<br/>of everyday <em>starts here.</em></h2><p>Shop local, eat well and spend a little more time on what matters.</p><div className="auth-side-image"><img src="https://images.unsplash.com/photo-1540420773420-3366772f4999?w=1000&q=85" alt="A fresh market selection"/></div><span className="auth-side-caption">YOUR LOCAL MARKET, REIMAGINED.</span></div></div><div className="auth-main"><RegisterForm/></div></div>;
}
