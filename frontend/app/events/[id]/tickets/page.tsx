"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "../../../../lib/api";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import NFTTicket, { TicketType } from "../../../../components/NFTTicket";

const API_BASE = "http://localhost:4000";

export default function TicketSelectionPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [buying, setBuying] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const [selectedTier, setSelectedTier] = useState<string | null>(null);
  const [blueprintOpen, setBlueprintOpen] = useState(false);

  const { data: event, isLoading, refetch } = useQuery({
    queryKey: ["event", id],
    queryFn: async () => {
      const res = await api.get(`/events/${id}`);
      return res.data;
    },
  });

  const showToast = (msg: string, ok: boolean) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const handleBuy = async (tierName: string) => {
    const token = localStorage.getItem("token");
    if (!token) { router.push("/login"); return; }
    setBuying(tierName);
    try {
      await api.post("/tickets/buy", { eventId: id, tierName }, {
        headers: { "Idempotency-Key": `${Date.now()}-${id}-${tierName}` },
      });
      showToast("Ticket purchased!", true);
      refetch();
    } catch (err: any) {
      showToast(err.response?.data?.error || "Purchase failed", false);
    } finally {
      setBuying(null);
    }
  };

  if (isLoading) {
    return (
      <div style={{ minHeight: "100vh", background: "var(--bg-primary)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center", color: "var(--text-muted)" }}>
          <div style={{ width: "28px", height: "28px", border: "3px solid var(--border)", borderTopColor: "var(--lime)", borderRadius: "50%", animation: "spin 0.7s linear infinite", margin: "0 auto 0.8rem" }} />
          Loading...
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div style={{ minHeight: "100vh", background: "var(--bg-primary)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <p style={{ color: "var(--red)", fontSize: "1rem", marginBottom: "1rem" }}>Event not found</p>
          <Link href="/events" className="btn-secondary" style={{ textDecoration: "none" }}>Back to Events</Link>
        </div>
      </div>
    );
  }

  const d = new Date(event.date);
  const dateStr = d.toLocaleDateString("en-IN", { dateStyle: "long" });
  const timeStr = d.toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" });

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

      {/* Blueprint lightbox */}
      {blueprintOpen && event.venueBlueprint && (
        <div
          onClick={() => setBlueprintOpen(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.92)", zIndex: 400, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem", cursor: "zoom-out" }}
        >
          <button
            onClick={() => setBlueprintOpen(false)}
            style={{ position: "absolute", top: "1.5rem", right: "1.5rem", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)", color: "#fff", fontSize: "1rem", cursor: "pointer", borderRadius: "50%", width: "40px", height: "40px", display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            ✕
          </button>
          <img
            src={`${API_BASE}${event.venueBlueprint}`}
            alt="Venue Blueprint"
            style={{ maxWidth: "90vw", maxHeight: "85vh", objectFit: "contain", borderRadius: "12px" }}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* Header with poster background */}
      <div style={{ position: "relative", overflow: "hidden" }}>
        {event.poster && (
          <>
            <div style={{ position: "absolute", inset: 0 }}>
              <img src={`${API_BASE}${event.poster}`} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(20px) brightness(0.3)" }} />
            </div>
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0.3) 0%, var(--bg-primary) 100%)" }} />
          </>
        )}
        <div style={{ position: "relative", zIndex: 2, padding: "2rem 2.5rem 2.5rem", maxWidth: "900px", margin: "0 auto" }}>
          <Link href="/events" style={{ color: "var(--text-muted)", textDecoration: "none", fontSize: "0.82rem", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "0.3rem", marginBottom: "1.5rem" }}>
            ‹ Back to Events
          </Link>

          <div style={{ display: "flex", gap: "1.5rem", alignItems: "flex-start" }}>
            {event.poster && (
              <img
                src={`${API_BASE}${event.poster}`}
                alt={event.title}
                style={{ width: "140px", height: "190px", objectFit: "cover", borderRadius: "14px", border: "2px solid rgba(223,255,0,0.2)", flexShrink: 0 }}
              />
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <h1 style={{ fontSize: "1.6rem", fontWeight: 900, color: "#fff", textTransform: "uppercase", letterSpacing: "-0.01em", marginBottom: "0.5rem", lineHeight: 1.15 }}>
                {event.title}
              </h1>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "0.5rem" }}>
                <span>📍 {event.venue}</span>
                <span style={{ color: "var(--border-light)" }}>·</span>
                <span>📅 {dateStr}</span>
                <span style={{ color: "var(--border-light)" }}>·</span>
                <span>🕐 {timeStr}</span>
              </div>
              {event.category && event.category !== "Other" && (
                <span className="badge-purple" style={{ display: "inline-block" }}>{event.category}</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "0 2.5rem 3rem" }}>

        {/* Cancelled banner */}
        {event.isCancelled && (
          <div style={{
            background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)",
            borderRadius: "12px", padding: "1rem 1.25rem", marginBottom: "1.5rem",
            display: "flex", alignItems: "center", gap: "0.75rem",
          }}>
            <span style={{ fontSize: "1.3rem" }}>🚫</span>
            <div>
              <p style={{ color: "var(--red)", fontWeight: 700, fontSize: "0.95rem" }}>This event has been cancelled</p>
              <p style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>Tickets are no longer available for purchase</p>
            </div>
          </div>
        )}

        {/* Two-column layout: tiers + blueprint */}
        <div style={{ display: "grid", gridTemplateColumns: event.venueBlueprint ? "1fr 1fr" : "1fr", gap: "1.5rem", alignItems: "start" }}>

          {/* Ticket tiers */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
              <div style={{ width: "4px", height: "24px", borderRadius: "2px", background: "var(--lime)" }} />
              <h2 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#fff", textTransform: "uppercase", letterSpacing: "0.02em" }}>
                Select Your Ticket
              </h2>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {event.ticketTiers?.map((tier: any) => {
                const soldOut = tier.supply === 0;
                const isSelected = selectedTier === tier.name;

                return (
                  <div
                    key={tier.name}
                    onClick={() => !soldOut && !event.isCancelled && setSelectedTier(isSelected ? null : tier.name)}
                    style={{
                      background: isSelected ? "rgba(223,255,0,0.04)" : "var(--bg-card)",
                      border: `1.5px solid ${isSelected ? "rgba(223,255,0,0.5)" : "var(--border)"}`,
                      borderRadius: "14px",
                      padding: "1.25rem",
                      cursor: soldOut || event.isCancelled ? "not-allowed" : "pointer",
                      transition: "all 0.2s",
                      opacity: soldOut ? 0.5 : 1,
                      boxShadow: isSelected ? "0 0 20px rgba(223,255,0,0.08)" : "none",
                    }}
                  >
                    {/* Tier header */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: tier.description ? "0.6rem" : "0" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", flexWrap: "wrap" }}>
                        {/* Radio indicator */}
                        <div style={{
                          width: "20px", height: "20px", borderRadius: "50%", flexShrink: 0,
                          border: `2px solid ${isSelected ? "var(--lime)" : "var(--border-light)"}`,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          transition: "all 0.2s",
                        }}>
                          {isSelected && <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "var(--lime)" }} />}
                        </div>
                        <span style={{
                          fontSize: "0.78rem", fontWeight: 800, color: "#000",
                          background: "var(--lime)", padding: "0.2rem 0.7rem", borderRadius: "6px",
                          textTransform: "uppercase", letterSpacing: "0.05em",
                        }}>
                          {tier.name}
                        </span>
                        <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                          {soldOut ? "Sold Out" : `${tier.supply} left`}
                        </span>
                      </div>
                      <span style={{ fontSize: "1.2rem", fontWeight: 900, color: "var(--lime)", whiteSpace: "nowrap", textShadow: "0 0 12px rgba(223,255,0,0.15)" }}>
                        ₹{tier.price}
                      </span>
                    </div>

                    {/* Tier description */}
                    {tier.description && (
                      <p style={{
                        color: "var(--text-secondary)", fontSize: "0.84rem", lineHeight: 1.6,
                        paddingLeft: "2.65rem",
                      }}>
                        {tier.description}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Buy button */}
            <button
              className="btn-primary"
              onClick={() => selectedTier && handleBuy(selectedTier)}
              disabled={!selectedTier || buying !== null || event.isCancelled}
              style={{
                width: "100%", padding: "0.85rem", fontSize: "1rem", borderRadius: "12px",
                marginTop: "1.25rem",
                boxShadow: selectedTier ? "0 0 24px rgba(223,255,0,0.15)" : "none",
              }}
            >
              {buying ? "Processing..." : selectedTier ? `Buy ${selectedTier} — ₹${event.ticketTiers?.find((t: any) => t.name === selectedTier)?.price}` : "Select a ticket tier"}
            </button>

            {/* NFT Ticket Preview */}
            {selectedTier && (() => {
              const tier = event.ticketTiers?.find((t: any) => t.name === selectedTier);
              if (!tier) return null;
              return (
                <div style={{ marginTop: "1.5rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
                    <div style={{ width: "4px", height: "20px", borderRadius: "2px", background: "var(--lime)" }} />
                    <h3 style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                      Ticket Preview
                    </h3>
                  </div>
                  <div style={{ display: "flex", justifyContent: "center" }}>
                    <NFTTicket
                      ticketType={(tier.ticketType || "gold") as TicketType}
                      eventTitle={event.title}
                      eventPoster={event.poster}
                      tierName={tier.name}
                      price={tier.price}
                      visual={tier.visual}
                      scale={0.9}
                    />
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Venue blueprint */}
          {event.venueBlueprint && (
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
                <div style={{ width: "4px", height: "24px", borderRadius: "2px", background: "var(--accent-purple)" }} />
                <h2 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#fff", textTransform: "uppercase", letterSpacing: "0.02em" }}>
                  Venue Layout
                </h2>
              </div>
              <div
                onClick={() => setBlueprintOpen(true)}
                style={{
                  background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "14px",
                  overflow: "hidden", cursor: "zoom-in", transition: "border-color 0.2s",
                  position: "relative",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = "rgba(124,58,237,0.5)")}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
              >
                <img
                  src={`${API_BASE}${event.venueBlueprint}`}
                  alt="Venue Blueprint"
                  style={{ width: "100%", objectFit: "contain", display: "block", maxHeight: "500px", background: "#0a0a0a" }}
                />
                <div style={{
                  position: "absolute", bottom: "0.75rem", right: "0.75rem",
                  background: "rgba(0,0,0,0.7)", backdropFilter: "blur(6px)",
                  border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px",
                  padding: "0.35rem 0.75rem", fontSize: "0.72rem", fontWeight: 600,
                  color: "rgba(255,255,255,0.6)", display: "flex", alignItems: "center", gap: "0.3rem",
                }}>
                  🔍 Click to enlarge
                </div>
              </div>
              <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.5rem", textAlign: "center" }}>
                Seating map / venue layout — select a tier to see where you'll be
              </p>
            </div>
          )}
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
