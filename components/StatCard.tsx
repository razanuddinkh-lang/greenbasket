import type { LucideIcon } from "lucide-react";
export default function StatCard({ label, value, hint, icon: Icon }: { label: string; value: string | number; hint?: string; icon: LucideIcon }) { return <div className="stat-card"><span className="stat-icon"><Icon size={20}/></span><div><small>{label}</small><strong>{value}</strong>{hint && <em>{hint}</em>}</div></div>; }
