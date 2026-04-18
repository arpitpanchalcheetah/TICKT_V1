"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { getStoredRole } from "../lib/auth";

const NAV_ITEMS = [
  { href: "/", label: "HOME", icon: "🏠" },
  { href: "/events", label: "EVENTS", icon: "📅" },
  { href: "/marketplace", label: "MARKETPLACE", icon: "🏷" },
  { href: "/tickets", label: "MY TICKETS", icon: "🎟" },
  { href: "/wallet", label: "WALLET", icon: "💎" },
];

const ROLE_ITEMS: Record<string, { href: string; label: string; icon: string }[]> = {
  organizer: [{ href: "/organizer", label: "MY EVENTS", icon: "🎯" }],
  admin: [
    { href: "/organizer", label: "MY EVENTS", icon: "🎯" },
    { href: "/admin", label: "ADMIN", icon: "⚙️" },
    { href: "/dashboard", label: "ANALYTICS", icon: "📊" },
  ],
};

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setToken(localStorage.getItem("token"));
    setRole(getStoredRole());
    setMounted(true);
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setRole(null);
    router.push("/login");
  };

  const allLinks = [...NAV_ITEMS, ...(role ? ROLE_ITEMS[role] || [] : [])];
  const isActive = (href: string) => href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <aside
      style={{
        width: "var(--sidebar-width)",
        height: "100vh",
        position: "fixed",
        top: 0,
        left: 0,
        background: "linear-gradient(180deg, #050800 0%, #000 100%)",
        borderRight: "1px solid rgba(223,255,0,0.1)",
        display: "flex",
        flexDirection: "column",
        zIndex: 60,
        overflowY: "auto",
      }}
    >
      {/* ── Logo ── */}
      <Link href="/" style={{ display: "flex", alignItems: "center", gap: "0.6rem", padding: "1.5rem 1.1rem 1.75rem", textDecoration: "none" }}>
        <div style={{
          width: "44px", height: "44px", borderRadius: "12px",
          background: "var(--lime)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "1.4rem",
          boxShadow: "0 0 18px rgba(223,255,0,0.25)",
        }}>
          🎫
        </div>
        <div>
          <span style={{ fontWeight: 900, fontSize: "1.05rem", color: "#fff", letterSpacing: "0.03em", display: "block", lineHeight: 1.1 }}>TICKET</span>
          <span style={{ fontWeight: 900, fontSize: "1.05rem", color: "var(--lime)", letterSpacing: "0.03em", display: "block", lineHeight: 1.1 }}>CHAIN</span>
        </div>
      </Link>

      {/* ── Nav ── */}
      <nav style={{ flex: 1, padding: "0 0.65rem" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
          {allLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.65rem",
                  padding: "0.65rem 0.9rem",
                  borderRadius: "12px",
                  textDecoration: "none",
                  fontSize: "0.78rem",
                  fontWeight: 800,
                  color: active ? "#000" : "rgba(255,255,255,0.55)",
                  background: active ? "var(--lime)" : "transparent",
                  boxShadow: active ? "0 0 14px rgba(223,255,0,0.2)" : "none",
                  transition: "all 0.2s",
                  letterSpacing: "0.06em",
                }}
              >
                <span style={{ fontSize: "1.05rem", lineHeight: 1, width: "20px", textAlign: "center" }}>{link.icon}</span>
                {link.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* ── Bottom ── */}
      <div style={{ padding: "0.75rem 0.65rem", borderTop: "1px solid rgba(223,255,0,0.08)" }}>
        {mounted && (
          !token ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              <Link href="/login" style={{ display: "block", textAlign: "center", padding: "0.55rem", borderRadius: "10px", border: "1.5px solid rgba(223,255,0,0.2)", color: "rgba(255,255,255,0.6)", textDecoration: "none", fontSize: "0.78rem", fontWeight: 700, letterSpacing: "0.05em", transition: "all 0.2s" }}>LOGIN</Link>
              <Link href="/register" style={{ display: "block", textAlign: "center", padding: "0.55rem", borderRadius: "10px", background: "var(--lime)", color: "#000", textDecoration: "none", fontSize: "0.78rem", fontWeight: 800, letterSpacing: "0.05em", boxShadow: "0 0 12px rgba(223,255,0,0.15)" }}>REGISTER</Link>
            </div>
          ) : (
            <button onClick={handleLogout} style={{ width: "100%", padding: "0.55rem", borderRadius: "10px", border: "1.5px solid rgba(223,255,0,0.2)", background: "transparent", color: "rgba(255,255,255,0.6)", fontSize: "0.78rem", fontWeight: 700, cursor: "pointer", letterSpacing: "0.05em", transition: "all 0.2s" }}>LOGOUT</button>
          )
        )}
      </div>
    </aside>
  );
}
