"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { useState } from "react";

const API_BASE = "http://localhost:4000";

const CATEGORY_ICONS: Record<string, string> = {
  Music: "🎵", Sports: "⚽", Cultural: "🎭", "College Fest": "🎓",
  Theatre: "🎬", Comedy: "😂", "In-House": "🏠", Conference: "💼",
  Workshop: "🔧", Other: "🎟",
};

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: events } = useQuery({
    queryKey: ["homeEvents"],
    queryFn: async () => {
      const res = await api.get("/events");
      return res.data;
    },
  });

  const filteredEvents = events?.filter((e: any) =>
    !searchQuery || e.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.venue?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ minHeight: "100vh", background: "#000" }}>

      {/* ══════════════════════════════════════════════════
          HERO — Full-width with carnival background
         ══════════════════════════════════════════════════ */}
      <section style={{
        position: "relative",
        minHeight: "520px",
        overflow: "hidden",
        background: "linear-gradient(160deg, #0a1200 0%, #1a2f00 35%, #2d4a00 65%, #1a2f00 100%)",
      }}>

        {/* Carnival SVG background */}
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: "url('/carnival-skyline.svg')",
          backgroundSize: "cover",
          backgroundPosition: "center bottom",
          backgroundRepeat: "no-repeat",
          pointerEvents: "none",
          opacity: 0.9,
        }} />

        {/* Radial glows on right side */}
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          background: `
            radial-gradient(ellipse 60% 80% at 75% 60%, rgba(223,255,0,0.18) 0%, transparent 55%),
            radial-gradient(ellipse 40% 50% at 90% 80%, rgba(223,255,0,0.12) 0%, transparent 50%),
            radial-gradient(ellipse 80% 40% at 50% 100%, rgba(223,255,0,0.08) 0%, transparent 40%)
          `,
        }} />

        {/* Left-side dark fade so text is readable */}
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          background: "linear-gradient(90deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.3) 45%, transparent 70%)",
        }} />

        {/* Content */}
        <div style={{ position: "relative", zIndex: 2, padding: "2rem 2.5rem 2.5rem" }}>

          {/* Top bar: search + add location (right-aligned) */}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.65rem", marginBottom: "3rem" }}>
            <div style={{ position: "relative", width: "320px" }}>
              <span style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", fontSize: "0.9rem", color: "rgba(255,255,255,0.35)", pointerEvents: "none" }}>🔍</span>
              <input
                className="input-field"
                placeholder="Search events, artists, venues..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  paddingLeft: "2.6rem",
                  background: "rgba(0,0,0,0.55)",
                  border: "2px solid rgba(223,255,0,0.3)",
                  borderRadius: "40px",
                  fontSize: "0.85rem",
                  height: "48px",
                  color: "#fff",
                  backdropFilter: "blur(8px)",
                }}
              />
            </div>
            <Link
              href="/events"
              style={{
                display: "flex", alignItems: "center", gap: "0.45rem",
                padding: "0 1.6rem", height: "48px", borderRadius: "40px",
                border: "2px solid rgba(223,255,0,0.6)",
                background: "rgba(0,0,0,0.45)", backdropFilter: "blur(8px)",
                color: "var(--lime)", textDecoration: "none",
                fontSize: "0.88rem", fontWeight: 900, letterSpacing: "0.06em",
                whiteSpace: "nowrap", transition: "all 0.25s",
              }}
            >
              📍 ADD LOCATION
            </Link>
          </div>

          {/* Hero heading */}
          <div style={{ maxWidth: "560px" }}>
            <h1 style={{
              fontSize: "clamp(3rem, 5.5vw, 4.5rem)",
              fontWeight: 900,
              lineHeight: 0.95,
              letterSpacing: "-0.03em",
              color: "#fff",
              textTransform: "uppercase",
              marginBottom: "0.85rem",
              textShadow: "0 2px 30px rgba(0,0,0,0.5)",
            }}>
              DISCOVER<br />
              UNFORGETTABLE<br />
              <span style={{ color: "var(--lime)", textShadow: "0 0 40px rgba(223,255,0,0.3)" }}>EVENTS</span>
            </h1>

            <p style={{ fontSize: "1.1rem", color: "rgba(255,255,255,0.55)", marginBottom: "0.5rem", fontWeight: 500 }}>
              Your next experience is waiting.
            </p>

            {/* Arrow / decoration */}
            <div style={{ marginTop: "0.75rem" }}>
              <svg width="48" height="20" viewBox="0 0 48 20" fill="none" style={{ opacity: 0.6 }}>
                <path d="M0 10 C10 2, 20 2, 24 10 S38 18, 48 10" stroke="var(--lime)" strokeWidth="2.5" fill="none" />
                <polygon points="44,6 48,10 44,14" fill="var(--lime)" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          RECOMMENDED EVENTS — Horizontal carousel
         ══════════════════════════════════════════════════ */}
      <section style={{ padding: "2rem 2.5rem 2rem", background: "#000" }}>

        {/* Section header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span style={{ color: "var(--lime)", fontSize: "1.1rem" }}>⚡</span>
            <h2 style={{ fontSize: "1rem", fontWeight: 900, color: "#fff", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Recommended Events
            </h2>
          </div>
          <Link href="/events" style={{
            color: "var(--lime)", fontSize: "0.82rem", fontWeight: 800, textDecoration: "none",
            display: "flex", alignItems: "center", gap: "0.35rem", letterSpacing: "0.05em",
            transition: "opacity 0.2s",
          }}>
            VIEW ALL <span style={{ fontSize: "1.1rem" }}>›</span>
          </Link>
        </div>

        {/* Cards scroll row */}
        <div style={{ position: "relative" }}>
          <div className="scroll-row" style={{ gap: "1rem", paddingBottom: "0.75rem" }}>
            {(filteredEvents || []).slice(0, 10).map((event: any) => {
              const d = new Date(event.date);
              const month = d.toLocaleString("en", { month: "short" }).toUpperCase();
              const day = d.getDate().toString().padStart(2, "0");
              const catIcon = CATEGORY_ICONS[event.category] || "🎟";
              const lowestPrice = event.ticketTiers?.reduce(
                (min: number, t: any) => (t.price < min ? t.price : min),
                event.ticketTiers?.[0]?.price || 0
              );

              return (
                <Link
                  key={event._id}
                  href={`/events/${event._id}`}
                  style={{
                    width: "215px",
                    flexShrink: 0,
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
                  {/* ── Image (70% of card) ── */}
                  <div style={{ position: "relative", height: "260px", overflow: "hidden" }}>
                    {event.poster ? (
                      <img src={`${API_BASE}${event.poster}`} alt={event.title} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                    ) : (
                      <div style={{
                        width: "100%", height: "100%",
                        background: "linear-gradient(160deg, rgba(223,255,0,0.18) 0%, rgba(223,255,0,0.03) 60%, #0a0a0a 100%)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: "4rem", opacity: 0.3,
                      }}>
                        {catIcon}
                      </div>
                    )}

                    {/* Category badge — neon pill top-left */}
                    <div style={{
                      position: "absolute", top: "10px", left: "10px",
                      display: "flex", alignItems: "center", gap: "0.25rem",
                      background: "var(--lime)", borderRadius: "20px",
                      padding: "0.22rem 0.65rem",
                      boxShadow: "0 0 10px rgba(223,255,0,0.3)",
                    }}>
                      <span style={{ fontSize: "0.65rem" }}>{catIcon}</span>
                      <span style={{ fontSize: "0.65rem", fontWeight: 900, color: "#000", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                        {event.category || "Event"}
                      </span>
                    </div>

                    {/* Date badge — bottom-left */}
                    <div style={{
                      position: "absolute", bottom: "10px", left: "10px",
                      background: "var(--lime)", borderRadius: "10px",
                      padding: "0.3rem 0.55rem", textAlign: "center", lineHeight: 1,
                      minWidth: "44px", boxShadow: "0 0 12px rgba(223,255,0,0.25)",
                    }}>
                      <div style={{ fontSize: "0.5rem", fontWeight: 900, color: "#000", textTransform: "uppercase", letterSpacing: "0.06em" }}>{month}</div>
                      <div style={{ fontSize: "1.25rem", fontWeight: 900, color: "#000" }}>{day}</div>
                    </div>

                    {/* Bottom gradient into card body */}
                    <div style={{
                      position: "absolute", bottom: 0, left: 0, right: 0, height: "100px",
                      background: "linear-gradient(transparent, #0a0a0a)",
                      pointerEvents: "none",
                    }} />
                  </div>

                  {/* ── Card body ── */}
                  <div style={{ padding: "0.65rem 0.9rem 0.85rem", flex: 1, display: "flex", flexDirection: "column" }}>
                    <h3 style={{
                      fontSize: "1rem", fontWeight: 900, color: "#fff",
                      textTransform: "uppercase", lineHeight: 1.15, letterSpacing: "-0.01em",
                      marginBottom: "0.15rem",
                      overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                    }}>
                      {event.title}
                    </h3>
                    <p style={{
                      fontSize: "0.7rem", color: "rgba(255,255,255,0.35)",
                      marginBottom: "0.45rem", textTransform: "uppercase", letterSpacing: "0.04em",
                      overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                    }}>
                      {event.venue}
                    </p>

                    <div style={{ flex: 1 }} />

                    {lowestPrice > 0 && (
                      <p style={{ fontSize: "0.82rem", color: "rgba(255,255,255,0.55)", fontWeight: 600, marginBottom: "0.55rem" }}>
                        FROM <span style={{ color: "var(--lime)", fontWeight: 900, fontSize: "0.9rem" }}>₹{lowestPrice}</span>
                      </p>
                    )}

                    {/* CTA Button — neon filled */}
                    <span className="btn-neon-fill" style={{ display: "block", textAlign: "center", padding: "0.5rem", fontSize: "0.75rem", borderRadius: "10px" }}>
                      VIEW TICKETS
                    </span>
                  </div>
                </Link>
              );
            })}

            {(!events || events.length === 0) && (
              <div style={{ width: "100%", textAlign: "center", padding: "3rem 0", color: "rgba(255,255,255,0.25)", fontSize: "0.88rem" }}>
                No events yet — check back soon
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          TRUST BAR — 3 feature cards
         ══════════════════════════════════════════════════ */}
      <footer className="trust-bar">
        {[
          { icon: "🎫", title: "BEST PRICES", desc: "We guarantee the best prices on every ticket." },
          { icon: "🛡", title: "100% SECURE", desc: "Your payment information is always protected." },
          { icon: "🎧", title: "24/7 SUPPORT", desc: "Our team is here to help around the clock." },
        ].map((item) => (
          <div key={item.title} className="trust-item">
            <span style={{ fontSize: "1.5rem" }}>{item.icon}</span>
            <div>
              <strong>{item.title}</strong>
              <p>{item.desc}</p>
            </div>
          </div>
        ))}
      </footer>
    </div>
  );
}
