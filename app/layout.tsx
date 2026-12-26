import type { Metadata } from "next";
import "./globals.css";
import Providers from "@/components/Providers";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ChatWidget from "@/components/ChatWidget";
export const metadata: Metadata = { title: "GreenBasket — Fresh groceries, delivered with care", description: "Shop fresh produce, pantry essentials and everyday groceries from neighborhood stores." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body><Providers><Navbar/><main className="app-main">{children}</main><Footer/><ChatWidget/></Providers></body></html>; }
