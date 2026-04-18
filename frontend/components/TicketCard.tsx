"use client";

import { useState } from "react";

const API_BASE = "http://localhost:4000";

export type TicketCardProps = {
  ticketId: string;
  eventTitle: string;
  eventPoster?: string;
  tierName: string;
  price: number;
  originalPrice?: number;
  isValid?: boolean;
  ownerName?: string;
  /** "marketplace" shows Buy Now, "owned" shows resale controls */
  variant: "marketplace" | "owned";
  isBuying?: boolean;
  onBuy?: () => void;
  onResell?: (price: number) => void;
  isListing?: boolean;
};

export default function TicketCard({
  ticketId,
  eventTitle,
  eventPoster,
  tierName,
  price,
  originalPrice,
  isValid = true,
  ownerName,
  variant,
  isBuying,
  onBuy,
  onResell,
  isListing,
}: TicketCardProps) {
  const [resalePrice, setResalePrice] = useState<number | "">("");
  const [hovered, setHovered] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const markup =
    originalPrice && price > originalPrice
      ? Math.round(((price - originalPrice) / originalPrice) * 100)
      : 0;

  return (
    <div
      className="ticket-card-wrapper"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        perspective: "900px",
      }}
    >
      {/* ── The ticket itself ── */}
      <div
        className="ticket-card"
        style={{
          position: "relative",
          borderRadius: "18px",
          overflow: "hidden",
          transform: hovered
            ? "rotate(-1.5deg) translateY(-6px) scale(1.02)"
            : "rotate(-1deg)",
          transition: "transform 0.35s cubic-bezier(.25,.8,.25,1), box-shadow 0.35s",
          boxShadow: hovered
            ? "0 12px 48px rgba(200,238,68,0.18), 0 0 0 1px rgba(200,238,68,0.3)"
            : "0 4px 20px rgba(0,0,0,0.4), 0 0 0 1px rgba(200,238,68,0.12)",
        }}
      >
        {/* ── Background: poster or gradient ── */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 0,
          }}
        >
          {eventPoster ? (
            <img
              src={`${API_BASE}${eventPoster}`}
              alt=""
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "brightness(0.35) saturate(1.2)",
              }}
            />
          ) : (
            <div
              style={{
                width: "100%",
                height: "100%",
                background:
                  "linear-gradient(135deg, rgba(200,238,68,0.12) 0%, rgba(0,0,0,0.95) 60%)",
              }}
            />
          )}
        </div>

        {/* ── Glass overlay ── */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 1,
            background:
              "linear-gradient(160deg, rgba(200,238,68,0.06) 0%, rgba(0,0,0,0.6) 40%, rgba(0,0,0,0.85) 100%)",
            backdropFilter: "blur(6px)",
          }}
        />

        {/* ── Neon edge glow ── */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "2px",
            background:
              "linear-gradient(90deg, transparent, var(--lime), transparent)",
            opacity: hovered ? 0.8 : 0.3,
            transition: "opacity 0.35s",
            zIndex: 3,
          }}
        />

        {/* ── Content ── */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            padding: "1.25rem 1.3rem 1.15rem",
            display: "flex",
            flexDirection: "column",
            minHeight: "210px",
          }}
        >
          {/* Top row: tier badge + validity/markup */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "0.85rem",
            }}
          >
            <span
              style={{
                fontSize: "0.7rem",
                fontWeight: 800,
                color: "#000",
                background: "var(--lime)",
                padding: "0.2rem 0.7rem",
                borderRadius: "5px",
                textTransform: "uppercase",
                letterSpacing: "0.06em",
              }}
            >
              {tierName}
            </span>
            <div style={{ display: "flex", gap: "0.35rem" }}>
              {variant === "owned" && (
                <span
                  className={isValid ? "badge-green" : "badge-red"}
                  style={{ fontSize: "0.65rem" }}
                >
                  {isValid ? "VALID" : "INVALID"}
                </span>
              )}
              {variant === "marketplace" && markup > 0 && (
                <span className="badge-red" style={{ fontSize: "0.65rem" }}>
                  +{markup}%
                </span>
              )}
            </div>
          </div>

          {/* Event title */}
          <h3
            style={{
              fontSize: "1.1rem",
              fontWeight: 900,
              color: "#fff",
              textTransform: "uppercase",
              letterSpacing: "-0.01em",
              lineHeight: 1.15,
              marginBottom: "0.2rem",
              textShadow: "0 2px 8px rgba(0,0,0,0.5)",
            }}
          >
            {eventTitle}
          </h3>

          {/* Seller (marketplace only) */}
          {variant === "marketplace" && ownerName && (
            <p
              style={{
                fontSize: "0.72rem",
                color: "rgba(255,255,255,0.45)",
                marginBottom: "0.15rem",
              }}
            >
              Listed by {ownerName}
            </p>
          )}

          {/* Spacer */}
          <div style={{ flex: 1 }} />

          {/* ── Perforation line ── */}
          <div
            style={{
              borderTop: "2px dashed rgba(200,238,68,0.2)",
              margin: "0.75rem -1.3rem 0.85rem",
              position: "relative",
            }}
          >
            {/* Circle cutouts */}
            <div
              style={{
                position: "absolute",
                top: "-9px",
                left: "-9px",
                width: "18px",
                height: "18px",
                borderRadius: "50%",
                background: "var(--bg-primary)",
              }}
            />
            <div
              style={{
                position: "absolute",
                top: "-9px",
                right: "-9px",
                width: "18px",
                height: "18px",
                borderRadius: "50%",
                background: "var(--bg-primary)",
              }}
            />
          </div>

          {/* ── Price section ── */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
            }}
          >
            <div>
              <p
                style={{
                  fontSize: "0.62rem",
                  fontWeight: 700,
                  color: "rgba(255,255,255,0.35)",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  marginBottom: "0.15rem",
                }}
              >
                {variant === "marketplace" ? "Resale Price" : "Current Value"}
              </p>
              <p
                style={{
                  fontSize: "1.65rem",
                  fontWeight: 900,
                  color: "#fff",
                  lineHeight: 1,
                  textShadow: "0 0 20px rgba(200,238,68,0.3)",
                }}
              >
                <span
                  style={{
                    fontSize: "0.9rem",
                    fontWeight: 600,
                    color: "var(--lime)",
                  }}
                >
                  ₹
                </span>
                {price}
              </p>
              {originalPrice != null && originalPrice !== price && (
                <p
                  style={{
                    fontSize: "0.7rem",
                    color: "rgba(255,255,255,0.3)",
                    marginTop: "0.1rem",
                    textDecoration: variant === "marketplace" ? "line-through" : "none",
                  }}
                >
                  Original: ₹{originalPrice}
                </p>
              )}
            </div>

            {/* Action area */}
            {variant === "marketplace" && onBuy && (
              <button
                className="btn-primary"
                onClick={onBuy}
                disabled={isBuying}
                style={{
                  padding: "0.5rem 1.3rem",
                  fontSize: "0.8rem",
                  borderRadius: "8px",
                  boxShadow: "0 0 16px rgba(200,238,68,0.2)",
                }}
              >
                {isBuying ? "Buying..." : "Buy Now"}
              </button>
            )}
          </div>

          {/* Resale controls (owned variant) */}
          {variant === "owned" && isValid && onResell && !showConfirm && (
            <div
              style={{
                display: "flex",
                gap: "0.45rem",
                marginTop: "0.75rem",
              }}
            >
              <input
                className="input-field"
                type="number"
                placeholder="Resale price"
                value={resalePrice}
                onChange={(e) =>
                  setResalePrice(e.target.value ? Number(e.target.value) : "")
                }
                style={{
                  flex: 1,
                  fontSize: "0.82rem",
                  padding: "0.45rem 0.75rem",
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(200,238,68,0.15)",
                }}
              />
              <button
                className="btn-outline-lime"
                onClick={() => {
                  if (typeof resalePrice === "number" && resalePrice > 0) {
                    setShowConfirm(true);
                  }
                }}
                style={{
                  padding: "0.45rem 1rem",
                  fontSize: "0.75rem",
                  whiteSpace: "nowrap",
                }}
              >
                Resell
              </button>
            </div>
          )}

          {/* Resale confirmation */}
          {variant === "owned" && isValid && onResell && showConfirm && (
            <div
              style={{
                marginTop: "0.75rem",
                background: "rgba(223,255,0,0.04)",
                border: "1px solid rgba(223,255,0,0.2)",
                borderRadius: "10px",
                padding: "0.85rem",
              }}
            >
              <p style={{ fontSize: "0.78rem", color: "var(--text-secondary)", marginBottom: "0.6rem", lineHeight: 1.5 }}>
                List this <strong style={{ color: "var(--lime)" }}>{tierName}</strong> ticket for{" "}
                <strong style={{ color: "#fff", fontSize: "1rem" }}>₹{resalePrice}</strong>?
              </p>
              {originalPrice != null && typeof resalePrice === "number" && resalePrice !== originalPrice && (
                <p style={{ fontSize: "0.72rem", color: resalePrice > originalPrice ? "var(--yellow)" : "var(--green)", marginBottom: "0.6rem" }}>
                  {resalePrice > originalPrice
                    ? `+${Math.round(((resalePrice - originalPrice) / originalPrice) * 100)}% above original price (₹${originalPrice})`
                    : `${Math.round(((originalPrice - resalePrice) / originalPrice) * 100)}% below original price (₹${originalPrice})`
                  }
                </p>
              )}
              <div style={{ display: "flex", gap: "0.45rem" }}>
                <button
                  className="btn-primary"
                  onClick={() => {
                    if (typeof resalePrice === "number" && resalePrice > 0) {
                      onResell(resalePrice);
                      setShowConfirm(false);
                    }
                  }}
                  disabled={isListing}
                  style={{ flex: 1, padding: "0.45rem", fontSize: "0.78rem", borderRadius: "8px" }}
                >
                  {isListing ? "Listing..." : "Confirm Listing"}
                </button>
                <button
                  className="btn-secondary"
                  onClick={() => setShowConfirm(false)}
                  disabled={isListing}
                  style={{ padding: "0.45rem 0.85rem", fontSize: "0.78rem", borderRadius: "8px" }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── Decorative barcode / ticket number ── */}
        <div
          style={{
            position: "absolute",
            bottom: "8px",
            right: "14px",
            zIndex: 2,
            display: "flex",
            gap: "1.5px",
            opacity: 0.15,
          }}
        >
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={i}
              style={{
                width: i % 3 === 0 ? "2.5px" : "1.5px",
                height: "16px",
                background: "var(--lime)",
                borderRadius: "1px",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
