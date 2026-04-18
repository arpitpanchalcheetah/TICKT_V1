"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import { api } from "../../../lib/api";
import Link from "next/link";

const API_BASE = "http://localhost:4000";

function ConfirmContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const ticketId = searchParams.get("ticketId");
  const eventTitle = searchParams.get("title") || "Unknown Event";
  const tierName = searchParams.get("tier") || "";
  const price = Number(searchParams.get("price")) || 0;
  const originalPrice = Number(searchParams.get("original")) || 0;
  const poster = searchParams.get("poster") || "";
  const seller = searchParams.get("seller") || "";

  const [status, setStatus] = useState<"idle" | "buying" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [agreed, setAgreed] = useState(false);

  useEffect(() => {
    if (!ticketId) router.replace("/marketplace");
  }, [ticketId, router]);

  const handleConfirm = async () => {
    const token = localStorage.getItem("token");
    if (!token) { router.push("/login"); return; }
    setStatus("buying");
    try {
      await api.post(
        "/tickets/resale/buy",
        { ticketId },
        { headers: { "Idempotency-Key": `${Date.now()}-${ticketId}` } }
      );
      setStatus("success");
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || "Purchase failed. Please try again.");
      setStatus("error");
    }
  };

  const markup = originalPrice && price > originalPrice
    ? Math.round(((price - originalPrice) / originalPrice) * 100)
    : 0;

  if (!ticketId) return null;

  // ── Success screen ──
  if (status === "success") {
    return (
      <div style={{ minHeight: "100vh", background: "var(--bg-primary)", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
        <div style={{ textAlign: "center", maxWidth: "440px" }}>
          <div style={{
            width: "80px", height: "80px", borderRadius: "50%",
            background: "rgba(223,255,0,0.12)", border: "2px solid rgba(223,255,0,0.3)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "2rem", margin: "0 auto 1.5rem",
            animation: "glowPulse 2s ease-in-out infinite",
          }}>
            ✓
          </div>
          <h1 style={{ fontSize: "1.6rem", fontWeight: 900, color: "#fff", textTransform: "uppercase", marginBottom: "0.5rem" }}>
            Purchase Complete!
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "0.3rem" }}>
            You now own a <strong style={{ color: "var(--lime)" }}>{tierName}</strong> ticket for
          </p>
          <p style={{ color: "#fff", fontWeight: 800, fontSize: "1.1rem", marginBottom: "1.5rem" }}>{eventTitle}</p>

          <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center" }}>
            <Link href="/tickets" className="btn-primary" style={{ textDecoration: "none", padding: "0.65rem 1.5rem", fontSize: "0.88rem" }}>
              View My Tickets
            </Link>
            <Link href="/marketplace" className="btn-secondary" style={{ textDecoration: "none", padding: "0.65rem 1.5rem", fontSize: "0.88rem" }}>
              Back to Marketplace
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ── Confirmation screen ──
  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", padding: "2.5rem" }}>
      <div style={{ maxWidth: "580px", margin: "0 auto" }}>

        {/* Back link */}
        <Link href="/marketplace" style={{ color: "var(--text-muted)", textDecoration: "none", fontSize: "0.82rem", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "0.3rem", marginBottom: "1.5rem" }}>
          ‹ Back to Marketplace
        </Link>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "1.75rem" }}>
          <div style={{ width: "4px", height: "28px", borderRadius: "2px", background: "var(--lime)" }} />
          <h1 style={{ fontSize: "1.4rem", fontWeight: 900, color: "#fff", textTransform: "uppercase", letterSpacing: "-0.01em" }}>
            Confirm Purchase
          </h1>
        </div>

        {/* Ticket preview card */}
        <div style={{
          background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "16px",
          overflow: "hidden", marginBottom: "1.5rem",
        }}>
          {/* Poster strip */}
          {poster && (
            <div style={{ height: "140px", overflow: "hidden", position: "relative" }}>
              <img src={`${API_BASE}${poster}`} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.5)" }} />
              <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "60px", background: "linear-gradient(transparent, var(--bg-card))" }} />
            </div>
          )}

          <div style={{ padding: "1.25rem 1.5rem" }}>
            {/* Event + tier */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
              <div>
                <h2 style={{ fontSize: "1.15rem", fontWeight: 900, color: "#fff", textTransform: "uppercase", marginBottom: "0.3rem" }}>{eventTitle}</h2>
                <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#000", background: "var(--lime)", padding: "0.2rem 0.65rem", borderRadius: "5px", textTransform: "uppercase", letterSpacing: "0.05em" }}>{tierName}</span>
              </div>
              {markup > 0 && <span className="badge-red">+{markup}% above original</span>}
            </div>

            {/* Perforation */}
            <div style={{ borderTop: "2px dashed rgba(223,255,0,0.15)", margin: "0 -1.5rem", padding: "0", position: "relative" }}>
              <div style={{ position: "absolute", top: "-9px", left: "-9px", width: "18px", height: "18px", borderRadius: "50%", background: "var(--bg-primary)" }} />
              <div style={{ position: "absolute", top: "-9px", right: "-9px", width: "18px", height: "18px", borderRadius: "50%", background: "var(--bg-primary)" }} />
            </div>

            {/* Price breakdown */}
            <div style={{ padding: "1rem 0 0" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                <span style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>Ticket Price</span>
                <span style={{ color: "#fff", fontWeight: 700, fontSize: "0.85rem" }}>₹{price}</span>
              </div>
              {originalPrice > 0 && originalPrice !== price && (
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                  <span style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>Original Price</span>
                  <span style={{ color: "var(--text-muted)", fontSize: "0.82rem", textDecoration: "line-through" }}>₹{originalPrice}</span>
                </div>
              )}
              {seller && (
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                  <span style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>Seller</span>
                  <span style={{ color: "var(--text-secondary)", fontSize: "0.82rem" }}>{seller}</span>
                </div>
              )}
              <div style={{ borderTop: "1px solid var(--border)", marginTop: "0.75rem", paddingTop: "0.75rem", display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#fff", fontWeight: 800, fontSize: "0.95rem" }}>Total</span>
                <span style={{ color: "var(--lime)", fontWeight: 900, fontSize: "1.3rem", textShadow: "0 0 16px rgba(223,255,0,0.2)" }}>₹{price}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Info notice */}
        <div style={{
          background: "rgba(223,255,0,0.04)", border: "1px solid rgba(223,255,0,0.1)",
          borderRadius: "12px", padding: "0.85rem 1rem", marginBottom: "1.25rem",
          display: "flex", gap: "0.6rem", alignItems: "flex-start",
        }}>
          <span style={{ fontSize: "1rem", flexShrink: 0 }}>ℹ️</span>
          <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)", lineHeight: 1.55 }}>
            This is a <strong style={{ color: "var(--lime)" }}>resale ticket</strong>. The amount will be deducted from your wallet balance.
            The ticket NFT will be transferred to your account upon confirmation. This action cannot be undone.
          </div>
        </div>

        {/* Agreement checkbox */}
        <label style={{ display: "flex", alignItems: "center", gap: "0.65rem", cursor: "pointer", marginBottom: "1.25rem" }}>
          <div
            onClick={() => setAgreed(!agreed)}
            style={{
              width: "20px", height: "20px", borderRadius: "5px", flexShrink: 0,
              border: `2px solid ${agreed ? "var(--lime)" : "var(--border-light)"}`,
              background: agreed ? "var(--lime)" : "transparent",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.2s", cursor: "pointer",
            }}
          >
            {agreed && <span style={{ color: "#000", fontSize: "0.7rem", fontWeight: 900 }}>✓</span>}
          </div>
          <span style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
            I confirm this purchase and agree to the resale terms
          </span>
        </label>

        {/* Error message */}
        {status === "error" && (
          <div style={{
            background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)",
            borderRadius: "10px", padding: "0.75rem 1rem", marginBottom: "1rem",
            color: "var(--red)", fontSize: "0.85rem", fontWeight: 600,
          }}>
            ✕ {errorMsg}
          </div>
        )}

        {/* Action buttons */}
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button
            className="btn-primary"
            onClick={handleConfirm}
            disabled={!agreed || status === "buying"}
            style={{
              flex: 1, padding: "0.75rem", fontSize: "0.95rem", borderRadius: "12px",
              boxShadow: agreed ? "0 0 20px rgba(223,255,0,0.15)" : "none",
            }}
          >
            {status === "buying" ? "Processing..." : `Pay ₹${price}`}
          </button>
          <Link
            href="/marketplace"
            className="btn-secondary"
            style={{ padding: "0.75rem 1.5rem", fontSize: "0.95rem", borderRadius: "12px", textDecoration: "none", display: "flex", alignItems: "center" }}
          >
            Cancel
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ConfirmPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: "100vh", background: "var(--bg-primary)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)" }}>
        Loading...
      </div>
    }>
      <ConfirmContent />
    </Suspense>
  );
}
