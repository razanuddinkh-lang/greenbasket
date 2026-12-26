"use client";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { LayoutDashboard, Package, ShoppingBag, ClipboardList, Users, CreditCard, UserRound, PlusCircle, Store, LogOut, ChevronRight, Bot } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
const menus: Record<string, { id: string; label: string; icon: typeof LayoutDashboard }[]> = {
 admin: [{id:"overview",label:"Overview",icon:LayoutDashboard},{id:"managers",label:"Store managers",icon:Users},{id:"transactions",label:"Transactions",icon:CreditCard},{id:"ai-settings",label:"AI assistant settings",icon:Bot},{id:"profile",label:"My profile",icon:UserRound}],
 manager: [{id:"overview",label:"Overview",icon:LayoutDashboard},{id:"products",label:"My store",icon:Store},{id:"add-product",label:"Add product",icon:PlusCircle},{id:"orders",label:"Manage orders",icon:ClipboardList},{id:"profile",label:"My profile",icon:UserRound}],
 customer: [{id:"overview",label:"Overview",icon:LayoutDashboard},{id:"orders",label:"My orders",icon:ShoppingBag},{id:"profile",label:"My profile",icon:UserRound}]
};
export default function DashboardShell({ children, active }: { children: React.ReactNode; active?: string }) {
 const { user, logout } = useAuth(); const params = useSearchParams(); const router = useRouter(); const tab = active || params.get("tab") || "overview"; const role = user?.role || "customer";
 return <div className="dashboard-layout"><aside className="dashboard-sidebar"><div className="dash-user"><img src={user?.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "User")}&background=e3f1df&color=275c39`} alt=""/><div><b>{user?.name}</b><small>{role === "admin" ? "Platform admin" : role === "manager" ? "Store manager" : "Customer account"}</small></div></div><span className="sidebar-caption">WORKSPACE</span><nav>{(menus[role] || menus.customer).map(item => { const Icon = item.icon; return <button key={item.id} className={tab === item.id ? "selected" : ""} onClick={() => router.push(`/dashboard?tab=${item.id}`)}><Icon size={18}/>{item.label}{tab === item.id && <ChevronRight size={15} className="side-chevron"/>}</button>; })}</nav><div className="sidebar-bottom"><Link href="/shop"><ShoppingBag size={17}/> Continue shopping</Link><button onClick={logout}><LogOut size={17}/> Sign out</button><div className="sidebar-help"><span>Need a hand?</span><b>We’re here to help.</b><Link href="/ai-assistant">Ask our assistant <ChevronRight size={13}/></Link></div></div></aside><main className="dashboard-main">{children}</main></div>;
}
