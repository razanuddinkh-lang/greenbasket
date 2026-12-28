
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Leaf,
  ShoppingBasket,
  Menu,
  X,
  Search,
  ChevronDown,
  LayoutDashboard,
  LogOut,
} from "lucide-react";

import { useAuth } from "@/lib/AuthContext";
import { useCart } from "@/lib/CartContext";

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const { count } = useCart();
  const path = usePathname();

  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const dash =
    user?.role === "admin"
      ? "/dashboard?tab=overview"
      : "/dashboard?tab=overview";

  const links = [
    { href: "/", label: "Home" },
    { href: "/shop", label: "Shop" },
    { href: "/ai-assistant", label: "AI assistant" },
  ];

  return (
    <header className="site-header">
      <div className="container nav-inner">

        <Link
          href="/"
          className="brand"
          onClick={() => setOpen(false)}
        >
          <span className="brand-mark">
            <Leaf size={21} strokeWidth={2.5} />
          </span>

          <span>
            green<span>basket</span>
            <small>FRESH • LOCAL • EASY</small>
          </span>
        </Link>

        <nav className={`nav-links ${open ? "nav-open" : ""}`}>

          {/* OPSONOR - First menu item */}
          <a
            href="https://www.opsonor.com"
            target="_blank"
            rel="noopener noreferrer"
            className="opsonor-menu"
            onClick={() => setOpen(false)}
          >
            <span>OPSONOR</span>
          </a>

          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={path === l.href ? "active" : ""}
              onClick={() => setOpen(false)}
            >
              {l.label}
            </Link>
          ))}

          {!loading && !user && (
            <>
              <Link
                href="/login"
                className="mobile-link"
                onClick={() => setOpen(false)}
              >
                Log in
              </Link>

              <Link
                href="/register"
                className="mobile-link nav-register"
                onClick={() => setOpen(false)}
              >
                Create account
              </Link>
            </>
          )}
        </nav>

        <div className="nav-actions">

          <Link
            href="/shop"
            className="nav-search"
            aria-label="Search products"
          >
            <Search size={19} />
          </Link>

          <Link
            href="/cart"
            className="cart-button"
            aria-label="Shopping cart"
          >
            <ShoppingBasket size={22} />
            <span>Cart</span>
            <b>{count}</b>
          </Link>

          {!loading && user && (
            <div className="profile-wrap">
              <button
                className="profile-trigger"
                onClick={() => setProfileOpen(!profileOpen)}
              >
                <img
                  src={
                    user.photoURL ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      user.name
                    )}&background=e3f1df&color=275c39`
                  }
                  alt=""
                />

                <span>{user.name.split(" ")[0]}</span>
                <ChevronDown size={16} />
              </button>

              {profileOpen && (
                <div className="profile-menu">
                  <div className="profile-menu-head">
                    <b>{user.name}</b>
                    <small>{user.email}</small>
                    <em>{user.role}</em>
                  </div>

                  <Link
                    href={dash}
                    onClick={() => setProfileOpen(false)}
                  >
                    <LayoutDashboard size={16} />
                    Dashboard
                  </Link>

                  <button onClick={logout}>
                    <LogOut size={16} />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          )}

          {!loading && !user && (
            <div className="desktop-auth">
              <Link href="/login" className="login-link">
                Log in
              </Link>

              <Link
                href="/register"
                className="btn btn-primary nav-cta"
              >
                Get started
              </Link>
            </div>
          )}

          <button
            className="mobile-menu"
            aria-label="Toggle navigation"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>

        </div>
      </div>
    </header>
  );
}
