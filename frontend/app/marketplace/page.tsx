"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import NFTTicket, { TicketType } from "../../components/NFTTicket";

type SortOption = "newest" | "price-low" | "price-high" | "markup";

export default function MarketplacePage() {
  const router = useRouter();
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [selectedTier, setSelectedTier] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [maxPrice, setMaxPrice] = useState<number | "">("");

  const { data, isLoading } = useQuery({
    queryKey: ["marketplace"],
    queryFn: async () => {
      const res = await api.get("/tickets/resale");
      return res.data;
    },
  });

  const showToast = (msg: string, ok: boolean) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  // Navigate to confirmation page instead of buying directly
  const handleBuy = (ticket: any) => {
    const token = localStorage.getItem("token");
    if (!token) { router.push("/login"); return; }

    const params = new URLSearchParams({
      ticketId: ticket._id,
      title: ticket.event?.title || "Unknown Event",
      tier: ticket.tierName,
      price: String(ticket.currentPrice),
      original: String(ticket.originalPrice || 0),
      poster: ticket.event?.poster || "",
      seller: ticket.owner?.name || "",
    });
    router.push(`/marketplace/confirm?${params.toString()}`);
  };

  // Derived: unique tiers
  const tiers = useMemo(() => {
    if (!data) return [];
    return Array.from(new Set(data.map((t: any) => t.tierName).filter(Boolean))) as string[];
  }, [data]);

  // Derived: filtered + sorted data
  const filtered = useMemo(() => {
    if (!data) return [];
    let list = [...data];

    // Search
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((t: any) =>
        t.event?.title?.toLowerCase().includes(q) ||
        t.tierName?.toLowerCase().includes(q) ||
        t.owner?.name?.toLowerCase().includes(q)
      );
    }

    // Tier filter
    if (selectedTier) {
      list = list.filter((t: any) => t.tierName === selectedTier);
    }

    // Max price
    if (typeof maxPrice === "number" && maxPrice > 0) {
      list = list.filter((t: any) => t.currentPrice <= maxPrice);
    }

    // Sort
    switch (sortBy) {
      case "price-low":
        list.sort((a: any, b: any) => a.currentPrice - b.currentPrice);
        break;
      case "price-high":
        list.sort((a: any, b: any) => b.currentPrice - a.currentPrice);
        break;
      case "markup":
        list.sort((a: any, b: any) => {
          const mA = a.originalPrice ? (a.currentPrice - a.originalPrice) / a.originalPrice : 0;
          const mB = b.originalPrice ? (b.currentPrice - b.originalPrice) / b.originalPrice : 0;
          return mA - mB;
        });
        break;
      default: // newest — reverse order (latest listed first)
        list.reverse();
    }

    return list;
  }, [data, search, selectedTier, sortBy, maxPrice]);

  const hasActiveFilters = !!search || !!selectedTier || (typeof maxPrice === "number" && maxPrice > 0);

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)" }}>

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", top: "1.5rem", right: "1.5rem", zIndex: 300,
          background: toast.ok ? "rgba(34,197,94,0.15)" : "rgba(239,68,68,0.15)",
          border: `1px solid ${toast.ok ? "rgba(34,197,94,0.4)" : "rgba(239,68,68,0.4)"}`,
          color: toast.ok ? "var(--green)" : "var(--red)",
          padding: "0.7rem 1.2rem", borderRadius: "10px", fontWeight: 600, fontSize: "0.85rem",
          backdropFilter: "blur(12px)",
        }}>
          {toast.ok ? "✓ " : "✕ "}{toast.msg}
        </div>
      )}

      {/* ═══ Header ═══ */}
      <section style={{ padding: "2.5rem 2.5rem 0", background: "linear-gradient(180deg, rgba(223,255,0,0.04) 0%, transparent 100%)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.3rem" }}>
              <div style={{ width: "4px", height: "28px", borderRadius: "2px", background: "var(--lime)" }} />
              <h1 style={{ fontSize: "1.6rem", fontWeight: 900, color: "var(--text-primary)", textTransform: "uppercase", letterSpacing: "-0.01em" }}>
                Marketplace
              </h1>
            </div>
            <p style={{ color: "var(--text-muted)", fontSize: "0.82rem", paddingLeft: "16px" }}>
              {filtered.length} resale ticket{filtered.length !== 1 ? "s" : ""} available
            </p>
          </div>

          {/* Search */}
          <div style={{ position: "relative", width: "300px" }}>
            <span style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", fontSize: "0.85rem", pointerEvents: "none" }}>🔍</span>
            <input
              className="input-field"
              placeholder="Search events, tiers, sellers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: "2.5rem", background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "40px", fontSize: "0.85rem" }}
            />
          </div>
        </div>

        {/* ═══ Filters & Sort Bar ═══ */}
        <div style={{
          display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap",
          paddingBottom: "1.25rem",
        }}>

          {/* Sort dropdown */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              style={{
                background: "var(--bg-card)", color: "var(--text-primary)",
                border: "1.5px solid var(--border)", borderRadius: "10px",
                padding: "0.4rem 0.7rem", fontSize: "0.78rem", fontWeight: 700,
                cursor: "pointer", outline: "none",
                appearance: "none", WebkitAppearance: "none",
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='10' height='6' viewBox='0 0 10 6' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%23DFFF00' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E")`,
                backgroundRepeat: "no-repeat",
                backgroundPosition: "right 0.6rem center",
                paddingRight: "2rem",
              }}
            >
              <option value="newest">Newest</option>
              <option value="price-low">Price: Low → High</option>
              <option value="price-high">Price: High → Low</option>
              <option value="markup">Lowest Markup</option>
            </select>
          </div>

          {/* Divider */}
          <div style={{ width: "1px", height: "20px", background: "var(--border)", flexShrink: 0 }} />

          {/* Max price */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Max:</span>
            <div style={{ position: "relative", width: "110px" }}>
              <span style={{ position: "absolute", left: "0.6rem", top: "50%", transform: "translateY(-50%)", color: "var(--lime)", fontSize: "0.78rem", fontWeight: 700, pointerEvents: "none" }}>₹</span>
              <input
                type="number"
                className="input-field"
                placeholder="Any"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value ? Number(e.target.value) : "")}
                style={{
                  paddingLeft: "1.4rem", fontSize: "0.78rem", padding: "0.4rem 0.6rem 0.4rem 1.4rem",
                  background: "var(--bg-card)", border: "1.5px solid var(--border)", borderRadius: "10px",
                }}
              />
            </div>
          </div>

          {/* Divider */}
          <div style={{ width: "1px", height: "20px", background: "var(--border)", flexShrink: 0 }} />

          {/* Tier filter chips */}
          <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
            <button
              onClick={() => setSelectedTier(null)}
              style={{
                padding: "0.35rem 0.85rem", borderRadius: "20px", cursor: "pointer",
                border: `1.5px solid ${!selectedTier ? "var(--lime)" : "var(--border)"}`,
                background: !selectedTier ? "var(--lime)" : "var(--bg-card)",
                color: !selectedTier ? "#000" : "var(--text-secondary)",
                fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase",
                letterSpacing: "0.04em", transition: "all 0.2s", whiteSpace: "nowrap",
              }}
            >
              All Tiers
            </button>
            {tiers.map((tier) => {
              const active = selectedTier === tier;
              return (
                <button
                  key={tier}
                  onClick={() => setSelectedTier(active ? null : tier)}
                  style={{
                    padding: "0.35rem 0.85rem", borderRadius: "20px", cursor: "pointer",
                    border: `1.5px solid ${active ? "var(--lime)" : "var(--border)"}`,
                    background: active ? "var(--lime)" : "var(--bg-card)",
                    color: active ? "#000" : "var(--text-secondary)",
                    fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase",
                    letterSpacing: "0.04em", transition: "all 0.2s", whiteSpace: "nowrap",
                  }}
                >
                  {tier}
                </button>
              );
            })}
          </div>

          {/* Clear filters */}
          {hasActiveFilters && (
            <>
              <div style={{ width: "1px", height: "20px", background: "var(--border)", flexShrink: 0 }} />
              <button
                onClick={() => { setSearch(""); setSelectedTier(null); setMaxPrice(""); }}
                style={{
                  background: "none", border: "none", color: "var(--red)",
                  fontSize: "0.72rem", fontWeight: 700, cursor: "pointer",
                  textTransform: "uppercase", letterSpacing: "0.04em",
                }}
              >
                ✕ Clear
              </button>
            </>
          )}
        </div>
      </section>

      {/* ═══ Content ═══ */}
      <section style={{ padding: "0.5rem 2.5rem 3rem" }}>

        {isLoading && (
          <div style={{ textAlign: "center", padding: "5rem 0", color: "var(--text-muted)", fontSize: "0.88rem" }}>
            <div style={{ width: "28px", height: "28px", border: "3px solid var(--border)", borderTopColor: "var(--lime)", borderRadius: "50%", animation: "spin 0.7s linear infinite", margin: "0 auto 0.8rem" }} />
            Loading marketplace...
          </div>
        )}

        {!isLoading && data?.length === 0 && (
          <div style={{ textAlign: "center", padding: "5rem 2rem" }}>
            <div style={{ width: "64px", height: "64px", borderRadius: "16px", background: "var(--lime-glow)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.8rem", margin: "0 auto 1rem" }}>🏪</div>
            <p style={{ fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.4rem", fontSize: "1rem" }}>No Resale Listings</p>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>Check back later or buy primary tickets from Events</p>
          </div>
        )}

        {!isLoading && data?.length > 0 && filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "5rem 2rem" }}>
            <p style={{ color: "var(--text-muted)", fontSize: "0.88rem" }}>No tickets match your filters</p>
          </div>
        )}

        <div style={{ display: "flex", flexWrap: "wrap", gap: "2rem", padding: "0.5rem 0", justifyContent: "center" }}>
          {filtered.map((ticket: any) => (
            <NFTTicket
              key={ticket._id}
              ticketType={(ticket.ticketType || "gold") as TicketType}
              eventTitle={ticket.event?.title || "Unknown Event"}
              eventPoster={ticket.event?.poster}
              tierName={ticket.tierName}
              price={ticket.currentPrice}
              originalPrice={ticket.originalPrice}
              ownerName={ticket.owner?.name}
              visual={ticket.visual}
            >
              <button
                className="btn-primary"
                onClick={() => handleBuy(ticket)}
                style={{ width: "100%", padding: "0.5rem", fontSize: "0.78rem", borderRadius: "8px", boxShadow: "0 0 16px rgba(200,238,68,0.15)" }}
              >
                Buy Now
              </button>
            </NFTTicket>
          ))}
        </div>
      </section>
    </div>
  );
}
