"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";
import AuthGuard from "../../components/AuthGuard";
import { useState } from "react";
import NFTTicket, { TicketType } from "../../components/NFTTicket";

function OwnedNFTTicket({ ticket, isListing, onResell }: { ticket: any; isListing: boolean; onResell: (price: number) => void }) {
  const [resalePrice, setResalePrice] = useState<number | "">("");
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <NFTTicket
      ticketType={(ticket.ticketType || "gold") as TicketType}
      eventTitle={ticket.event?.title || "Unknown Event"}
      eventPoster={ticket.event?.poster}
      tierName={ticket.tierName}
      price={ticket.currentPrice}
      originalPrice={ticket.originalPrice}
      isValid={ticket.isValid}
      visual={ticket.visual}
    >
      {ticket.isValid && !showConfirm && (
        <div style={{ display: "flex", gap: "0.4rem" }}>
          <input
            className="input-field"
            type="number"
            placeholder="Resale price"
            value={resalePrice}
            onChange={(e) => setResalePrice(e.target.value ? Number(e.target.value) : "")}
            style={{ flex: 1, fontSize: "0.78rem", padding: "0.4rem 0.65rem", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "8px", color: "#fff" }}
          />
          <button
            className="btn-outline-lime"
            onClick={() => { if (typeof resalePrice === "number" && resalePrice > 0) setShowConfirm(true); }}
            style={{ padding: "0.4rem 0.85rem", fontSize: "0.72rem", whiteSpace: "nowrap", borderRadius: "8px" }}
          >
            Resell
          </button>
        </div>
      )}
      {ticket.isValid && showConfirm && (
        <div style={{ background: "rgba(223,255,0,0.04)", border: "1px solid rgba(223,255,0,0.2)", borderRadius: "8px", padding: "0.7rem" }}>
          <p style={{ fontSize: "0.74rem", color: "var(--text-secondary)", marginBottom: "0.5rem", lineHeight: 1.5 }}>
            List for <strong style={{ color: "#fff", fontSize: "0.95rem" }}>₹{resalePrice}</strong>?
          </p>
          {ticket.originalPrice != null && typeof resalePrice === "number" && resalePrice !== ticket.originalPrice && (
            <p style={{ fontSize: "0.68rem", color: resalePrice > ticket.originalPrice ? "var(--yellow)" : "var(--green)", marginBottom: "0.5rem" }}>
              {resalePrice > ticket.originalPrice
                ? `+${Math.round(((resalePrice - ticket.originalPrice) / ticket.originalPrice) * 100)}% above original (₹${ticket.originalPrice})`
                : `${Math.round(((ticket.originalPrice - resalePrice) / ticket.originalPrice) * 100)}% below original (₹${ticket.originalPrice})`}
            </p>
          )}
          <div style={{ display: "flex", gap: "0.4rem" }}>
            <button
              className="btn-primary"
              onClick={() => { if (typeof resalePrice === "number" && resalePrice > 0) { onResell(resalePrice); setShowConfirm(false); } }}
              disabled={isListing}
              style={{ flex: 1, padding: "0.4rem", fontSize: "0.72rem", borderRadius: "8px" }}
            >
              {isListing ? "Listing..." : "Confirm"}
            </button>
            <button
              className="btn-secondary"
              onClick={() => setShowConfirm(false)}
              disabled={isListing}
              style={{ padding: "0.4rem 0.7rem", fontSize: "0.72rem", borderRadius: "8px" }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </NFTTicket>
  );
}

export default function TicketsPage() {
  const [listing, setListing] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["myTickets"],
    queryFn: async () => {
      const res = await api.get("/tickets/my");
      return res.data;
    },
  });

  const showToast = (msg: string, ok: boolean) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const handleResell = async (ticketId: string, newPrice: number) => {
    if (!newPrice || newPrice <= 0) {
      showToast("Enter a valid resale price", false);
      return;
    }
    setListing(ticketId);
    try {
      await api.post("/tickets/resell", { ticketId, newPrice });
      showToast("Ticket listed for resale!", true);
      refetch();
    } catch (err: any) {
      showToast(err.response?.data?.error || "Resell failed", false);
    } finally {
      setListing(null);
    }
  };

  return (
    <AuthGuard>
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

        {/* Header */}
        <section style={{ padding: "2.5rem 2.5rem 1.5rem", background: "linear-gradient(180deg, rgba(200,238,68,0.04) 0%, transparent 100%)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.3rem" }}>
            <div style={{ width: "4px", height: "28px", borderRadius: "2px", background: "var(--lime)" }} />
            <h1 style={{ fontSize: "1.6rem", fontWeight: 900, color: "var(--text-primary)", textTransform: "uppercase", letterSpacing: "-0.01em" }}>
              My Tickets
            </h1>
          </div>
          <p style={{ color: "var(--text-muted)", fontSize: "0.82rem", paddingLeft: "16px" }}>
            {data?.length ?? "—"} ticket{data?.length !== 1 ? "s" : ""} in your collection
          </p>
        </section>

        {/* Content */}
        <section style={{ padding: "0 2.5rem 3rem" }}>

          {isLoading && (
            <div style={{ textAlign: "center", padding: "5rem 0", color: "var(--text-muted)", fontSize: "0.88rem" }}>
              <div style={{ width: "28px", height: "28px", border: "3px solid var(--border)", borderTopColor: "var(--lime)", borderRadius: "50%", animation: "spin 0.7s linear infinite", margin: "0 auto 0.8rem" }} />
              Loading tickets...
            </div>
          )}

          {!isLoading && data?.length === 0 && (
            <div style={{ textAlign: "center", padding: "5rem 2rem" }}>
              <div style={{ width: "64px", height: "64px", borderRadius: "16px", background: "var(--lime-glow)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.8rem", margin: "0 auto 1rem" }}>🎟</div>
              <p style={{ fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.4rem", fontSize: "1rem" }}>No Tickets Yet</p>
              <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>Browse events to purchase your first ticket</p>
            </div>
          )}

          <div style={{ display: "flex", flexWrap: "wrap", gap: "2rem", padding: "0.5rem 0", justifyContent: "center" }}>
            {data?.map((ticket: any) => (
              <OwnedNFTTicket
                key={ticket._id}
                ticket={ticket}
                isListing={listing === ticket._id}
                onResell={(newPrice: number) => handleResell(ticket._id, newPrice)}
              />
            ))}
          </div>
        </section>

        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    </AuthGuard>
  );
}
