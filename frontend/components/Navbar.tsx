"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { getStoredRole } from "../lib/auth";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setToken(localStorage.getItem("token"));
    setRole(getStoredRole());
    setMounted(true);
  }, [pathname]); // re-check on navigation

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setRole(null);
    router.push("/login");
  };

  const baseLinks = [
    { href: "/events", label: "Events" },
    { href: "/marketplace", label: "Marketplace" },
    { href: "/tickets", label: "My Tickets" },
    { href: "/wallet", label: "Wallet" },
  ];

  const roleLinks =
    role === "admin"
      ? [{ href: "/organizer", label: "My Events" }, { href: "/admin", label: "Admin" }]
      : role === "organizer"
      ? [{ href: "/organizer", label: "My Events" }]
      : [];

  const navLinks = [...baseLinks, ...roleLinks];

  return (
    <nav style={{ background: "var(--bg-secondary)", borderBottom: "1px solid var(--border)", padding: "0 1.5rem", height: "60px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 50, backdropFilter: "blur(10px)" }}>
      <Link href="/" style={{ fontWeight: 700, fontSize: "1.1rem", color: "var(--text-primary)", textDecoration: "none" }}>
        <span style={{ background: "linear-gradient(135deg, var(--accent-purple), var(--accent-blue))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          TicketChain
        </span>
      </Link>

      <div style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
        {navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            style={{ padding: "0.4rem 0.85rem", borderRadius: "6px", fontSize: "0.875rem", fontWeight: 500, textDecoration: "none", color: pathname.startsWith(link.href) ? "var(--text-primary)" : "var(--text-secondary)", background: pathname.startsWith(link.href) ? "var(--bg-card)" : "transparent", border: pathname.startsWith(link.href) ? "1px solid var(--border)" : "1px solid transparent", transition: "all 0.15s" }}
          >
            {link.label}
          </Link>
        ))}

        <div style={{ width: "1px", height: "20px", background: "var(--border)", margin: "0 0.5rem" }} />

        {mounted && (
          !token ? (
            <>
              <Link href="/login" className="btn-secondary" style={{ fontSize: "0.875rem", padding: "0.4rem 1rem" }}>Login</Link>
              <Link href="/register" className="btn-primary" style={{ fontSize: "0.875rem", padding: "0.4rem 1rem", textDecoration: "none" }}>Register</Link>
            </>
          ) : (
            <button onClick={handleLogout} className="btn-secondary" style={{ fontSize: "0.875rem", padding: "0.4rem 1rem" }}>
              Logout
            </button>
          )
        )}
      </div>
    </nav>
  );
}
