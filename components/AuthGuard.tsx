"use client";
import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import Loading from "@/components/Loading";
export default function AuthGuard({ children, roles }: { children: React.ReactNode; roles?: string[] }) {
 const { user, loading } = useAuth(); const router = useRouter(); const pathname = usePathname(); const params = useSearchParams();
 useEffect(() => { if (!loading && !user) router.replace(`/login?next=${encodeURIComponent(pathname + (params.toString() ? `?${params}` : ""))}`); else if (!loading && user && roles && !roles.includes(user.role)) router.replace("/dashboard"); }, [loading, user, roles, router, pathname, params]);
 if (loading || !user || (roles && !roles.includes(user.role))) return <Loading label="Checking your account…"/>;
 return <>{children}</>;
}
