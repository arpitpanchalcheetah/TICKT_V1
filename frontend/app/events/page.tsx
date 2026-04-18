"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { useState } from "react";
import Link from "next/link";

const API_BASE = "http://localhost:4000";

const CATEGORY_ICONS: Record<string, string> = {
  Music: "🎵", Sports: "⚽", Cultural: "🎭", "College Fest": "🎓",
  Theatre: "🎬", Comedy: "😂", "In-House": "🏠", Conference: "💼",
  Workshop: "🔧", Other: "🎟",
};

export default function EventsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["events"],
    queryFn: async () => {
      const res = await api.get("/events");
      return res.data;
    },
  });

  const categories = data ? Array.from(new Set(data.map((e: any) => e.category).filter(Boolean))) : [];

  const filteredEvents = data?.filter((e: any) => {
    const q = searchQuery.toLowerCase();
    const matchSearch = !q || e.title?.toLowerCase().includes(q) || e.venue?.toLowerCase().includes(q);
    const matchCat = !selectedCategory || e.category === selectedCategory;
    return matchSearch && matchCat;
  });

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)" }}>

      {/* ═══ HEADER ═══ */}
      <section style={{ padding: "2.5rem 2.5rem 0", background: "linear-gradient(180deg, rgba(200,238,68,0.04) 0%, transparent 100%)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1rem", marginBottom: "1.75rem" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.3rem" }}>
              <div style={{ width: "4px", height: "28px", borderRadius: "2px", background: "var(--lime)" }} />
              <h1 style={{ fontSize: "1.6rem", fontWeight: 900, color: "var(--text-primary)", textTransform: "uppercase", letterSpacing: "-0.01em" }}>Explore Events</h1>
            </div>
            <p style={{ color: "var(--text-muted)", fontSize: "0.82rem", paddingLeft: "16px" }}>{filteredEvents?.length ?? "—"} events available</p>
          </div>
          <div style={{ position: "relative", width: "320px" }}>
            <span style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", fontSize: "0.85rem", pointerEvents: "none" }}>🔍</span>
            <input className="input-field" placeholder="Search events, venues..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{ paddingLeft: "2.5rem", background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "40px", fontSize: "0.85rem" }} />
          </div>
        </div>

        {categories.length > 0 && (
          <div className="scroll-row" style={{ gap: "0.45rem", paddingBottom: "1.25rem" }}>
            <button onClick={() => setSelectedCategory(null)} style={{ padding: "0.4rem 1.1rem", borderRadius: "20px", cursor: "pointer", whiteSpace: "nowrap", border: `1.5px solid ${!selectedCategory ? "var(--lime)" : "var(--border)"}`, background: !selectedCategory ? "var(--lime)" : "var(--bg-card)", color: !selectedCategory ? "#000" : "var(--text-secondary)", fontSize: "0.76rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em", transition: "all 0.2s" }}>All</button>
            {(categories as string[]).map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button key={cat} onClick={() => setSelectedCategory(active ? null : cat)} style={{ padding: "0.4rem 1rem", borderRadius: "20px", cursor: "pointer", whiteSpace: "nowrap", border: `1.5px solid ${active ? "var(--lime)" : "var(--border)"}`, background: active ? "var(--lime)" : "var(--bg-card)", color: active ? "#000" : "var(--text-secondary)", fontSize: "0.76rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em", transition: "all 0.2s", display: "flex", alignItems: "center", gap: "0.3rem" }}>
                  <span style={{ fontSize: "0.78rem" }}>{CATEGORY_ICONS[cat] || "🎟"}</span>{cat}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* ═══ EVENTS GRID ═══ */}
      <section style={{ padding: "0.5rem 2.5rem 3rem" }}>

        {isLoading && (
          <div style={{ textAlign: "center", padding: "5rem 0", color: "var(--text-muted)", fontSize: "0.88rem" }}>
            <div style={{ width: "28px", height: "28px", border: "3px solid var(--border)", borderTopColor: "var(--lime)", borderRadius: "50%", animation: "spin 0.7s linear infinite", margin: "0 auto 0.8rem" }} />
            Loading events...
          </div>
        )}

        {(error || (!isLoading && !data)) && (
          <div style={{ textAlign: "center", padding: "5rem 0", color: "var(--red)", fontSize: "0.88rem" }}>Failed to load events</div>
        )}

        {!isLoading && filteredEvents?.length === 0 && data?.length > 0 && (
          <div style={{ textAlign: "center", padding: "5rem 0", color: "var(--text-muted)", fontSize: "0.88rem" }}>No events match your search</div>
        )}

        {!isLoading && data?.length === 0 && (
          <div style={{ textAlign: "center", padding: "5rem 0" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem", opacity: 0.4 }}>🎟</div>
            <p style={{ color: "var(--text-muted)", fontSize: "0.88rem" }}>No events available yet — check back soon</p>
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(215px, 1fr))", gap: "1.25rem" }}>
          {filteredEvents?.map((event: any) => {
            const d = new Date(event.date);
            const month = d.toLocaleString("en", { month: "short" }).toUpperCase();
            const day = d.getDate().toString().padStart(2, "0");
            const catIcon = CATEGORY_ICONS[event.category] || "🎟";
            const lowestPrice = event.ticketTiers?.reduce((min: number, t: any) => (t.price < min ? t.price : min), event.ticketTiers?.[0]?.price || 0);

            return (
              <Link
                key={event._id}
                href={`/events/${event._id}`}
                style={{
                  borderRadius: "18px",
                  overflow: "hidden",
                  border: "1.5px solid rgba(223,255,0,0.15)",
                  background: "#0a0a0a",
                  textDecoration: "none",
                  display: "flex",
                  flexDirection: "column",
                  transition: "border-color 0.3s, box-shadow 0.3s, transform 0.25s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "rgba(223,255,0,0.5)";
                  e.currentTarget.style.boxShadow = "0 8px 32px rgba(223,255,0,0.12)";
                  e.currentTarget.style.transform = "translateY(-5px) scale(1.02)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "rgba(223,255,0,0.15)";
                  e.currentTarget.style.boxShadow = "none";
                  e.currentTarget.style.transform = "translateY(0) scale(1)";
                }}
              >
                {/* Poster */}
                <div style={{ position: "relative", height: "260px", overflow: "hidden" }}>
                  {event.poster ? (
                    <img src={`${API_BASE}${event.poster}`} alt={event.title} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                  ) : (
                    <div style={{ width: "100%", height: "100%", background: "linear-gradient(160deg, rgba(223,255,0,0.18) 0%, rgba(223,255,0,0.03) 60%, #0a0a0a 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "4rem", opacity: 0.3 }}>{catIcon}</div>
                  )}
                  {/* Category badge */}
                  <div style={{ position: "absolute", top: "10px", left: "10px", display: "flex", alignItems: "center", gap: "0.25rem", background: "var(--lime)", borderRadius: "20px", padding: "0.22rem 0.65rem", boxShadow: "0 0 10px rgba(223,255,0,0.3)" }}>
                    <span style={{ fontSize: "0.65rem" }}>{catIcon}</span>
                    <span style={{ fontSize: "0.65rem", fontWeight: 900, color: "#000", textTransform: "uppercase", letterSpacing: "0.05em" }}>{event.category || "Event"}</span>
                  </div>
                  {/* Date badge */}
                  <div style={{ position: "absolute", bottom: "10px", left: "10px", background: "var(--lime)", borderRadius: "10px", padding: "0.3rem 0.55rem", textAlign: "center", lineHeight: 1, minWidth: "44px", boxShadow: "0 0 12px rgba(223,255,0,0.25)" }}>
                    <div style={{ fontSize: "0.5rem", fontWeight: 900, color: "#000", textTransform: "uppercase", letterSpacing: "0.06em" }}>{month}</div>
                    <div style={{ fontSize: "1.25rem", fontWeight: 900, color: "#000" }}>{day}</div>
                  </div>
                  {/* Cancelled overlay */}
                  {event.isCancelled && (
                    <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <span style={{ background: "var(--red)", color: "#fff", padding: "0.4rem 1.2rem", borderRadius: "6px", fontSize: "0.82rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em" }}>Cancelled</span>
                    </div>
                  )}
                  {/* Bottom gradient */}
                  <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "100px", background: "linear-gradient(transparent, #0a0a0a)", pointerEvents: "none" }} />
                </div>

                {/* Card body */}
                <div style={{ padding: "0.65rem 0.9rem 0.85rem", flex: 1, display: "flex", flexDirection: "column" }}>
                  <h3 style={{ fontSize: "1rem", fontWeight: 900, color: "#fff", textTransform: "uppercase", lineHeight: 1.15, letterSpacing: "-0.01em", marginBottom: "0.15rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {event.title}
                  </h3>
                  <p style={{ fontSize: "0.7rem", color: "rgba(255,255,255,0.35)", marginBottom: "0.45rem", textTransform: "uppercase", letterSpacing: "0.04em", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {event.venue}
                  </p>
                  <div style={{ flex: 1 }} />
                  {lowestPrice > 0 && (
                    <p style={{ fontSize: "0.82rem", color: "rgba(255,255,255,0.55)", fontWeight: 600, marginBottom: "0.55rem" }}>
                      FROM <span style={{ color: "var(--lime)", fontWeight: 900, fontSize: "0.9rem" }}>₹{lowestPrice}</span>
                    </p>
                  )}
                  <span className="btn-neon-fill" style={{ display: "block", textAlign: "center", padding: "0.5rem", fontSize: "0.75rem", borderRadius: "10px" }}>
                    VIEW EVENT
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
