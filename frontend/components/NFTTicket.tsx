"use client";

import { useState, useRef, useEffect } from "react";

const API_BASE = "http://localhost:4000";

/* ═══════════════════════════════════════════
   Color palettes for each ticket gem type
   ═══════════════════════════════════════════ */
const TICKET_THEMES = {
  gold: {
    label: "Gold",
    emblem: "★",
    primary: "#ffd700",
    secondary: "#b8860b",
    glow: "rgba(255,215,0,0.6)",
    glowStrong: "rgba(255,215,0,0.9)",
    crystal1: "rgba(255,215,0,0.35)",
    crystal2: "rgba(184,134,11,0.25)",
    crystal3: "rgba(255,235,120,0.15)",
    facet: "rgba(255,215,0,0.12)",
    smoke: "rgba(255,215,0,0.06)",
    border: "rgba(255,215,0,0.5)",
    neon: "#dfff00",
    text: "#ffd700",
    bg: "linear-gradient(135deg, #1a1500 0%, #0d0a00 40%, #1a1200 100%)",
  },
  diamond: {
    label: "Diamond",
    emblem: "◆",
    primary: "#60a5fa",
    secondary: "#1e40af",
    glow: "rgba(96,165,250,0.6)",
    glowStrong: "rgba(96,165,250,0.9)",
    crystal1: "rgba(96,165,250,0.35)",
    crystal2: "rgba(30,64,175,0.25)",
    crystal3: "rgba(147,197,253,0.15)",
    facet: "rgba(96,165,250,0.12)",
    smoke: "rgba(96,165,250,0.06)",
    border: "rgba(96,165,250,0.5)",
    neon: "#00e5ff",
    text: "#60a5fa",
    bg: "linear-gradient(135deg, #000a1a 0%, #00050d 40%, #000d1a 100%)",
  },
  emerald: {
    label: "Emerald",
    emblem: "⬡",
    primary: "#34d399",
    secondary: "#065f46",
    glow: "rgba(52,211,153,0.6)",
    glowStrong: "rgba(52,211,153,0.9)",
    crystal1: "rgba(52,211,153,0.35)",
    crystal2: "rgba(6,95,70,0.25)",
    crystal3: "rgba(110,231,183,0.15)",
    facet: "rgba(52,211,153,0.12)",
    smoke: "rgba(52,211,153,0.06)",
    border: "rgba(52,211,153,0.5)",
    neon: "#00ff88",
    text: "#34d399",
    bg: "linear-gradient(135deg, #001a0d 0%, #000d06 40%, #001a10 100%)",
  },
  ruby: {
    label: "Ruby",
    emblem: "◇",
    primary: "#f43f5e",
    secondary: "#9f1239",
    glow: "rgba(244,63,94,0.6)",
    glowStrong: "rgba(244,63,94,0.9)",
    crystal1: "rgba(244,63,94,0.35)",
    crystal2: "rgba(159,18,57,0.25)",
    crystal3: "rgba(251,113,133,0.15)",
    facet: "rgba(244,63,94,0.12)",
    smoke: "rgba(244,63,94,0.06)",
    border: "rgba(244,63,94,0.5)",
    neon: "#ff0055",
    text: "#f43f5e",
    bg: "linear-gradient(135deg, #1a0005 0%, #0d0003 40%, #1a0008 100%)",
  },
};

export type TicketType = keyof typeof TICKET_THEMES;

export type NFTTicketProps = {
  ticketType?: TicketType;
  eventTitle: string;
  eventPoster?: string;
  tierName: string;
  price: number;
  originalPrice?: number;
  ownerName?: string;
  isValid?: boolean;
  visual?: {
    glowIntensity?: number;
    reflectivity?: number;
    translucency?: number;
    smokeEnabled?: boolean;
  };
  /** What to render in the bottom action area */
  children?: React.ReactNode;
  /** Scale factor (default 1) */
  scale?: number;
};

export default function NFTTicket({
  ticketType = "gold",
  eventTitle,
  eventPoster,
  tierName,
  price,
  originalPrice,
  ownerName,
  isValid = true,
  visual,
  children,
  scale = 1,
}: NFTTicketProps) {
  const theme = TICKET_THEMES[ticketType] || TICKET_THEMES.gold;
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const glow = (visual?.glowIntensity ?? 80) / 100;
  const reflect = (visual?.reflectivity ?? 70) / 100;
  const translucency = (visual?.translucency ?? 60) / 100;
  const smoke = visual?.smokeEnabled ?? true;

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: y * -15, y: x * 15 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
    setIsHovered(false);
  };

  const markup = originalPrice && price > originalPrice
    ? Math.round(((price - originalPrice) / originalPrice) * 100)
    : 0;

  // Generate a unique ID for this instance's keyframes
  const uid = useRef(`nft-${Math.random().toString(36).slice(2, 8)}`).current;

  return (
    <>
      <style>{`
        @keyframes ${uid}-smoke {
          0%, 100% { transform: translateY(0) scale(1); opacity: 0.4; }
          50% { transform: translateY(-8px) scale(1.05); opacity: 0.7; }
        }
        @keyframes ${uid}-shimmer {
          0% { transform: translateX(-100%) rotate(25deg); }
          100% { transform: translateX(200%) rotate(25deg); }
        }
        @keyframes ${uid}-sparkle {
          0%, 100% { opacity: 0; transform: scale(0); }
          50% { opacity: 1; transform: scale(1); }
        }
        @keyframes ${uid}-pulse {
          0%, 100% { box-shadow: 0 0 ${20 * glow}px ${theme.glow}, 0 0 ${40 * glow}px ${theme.smoke}; }
          50% { box-shadow: 0 0 ${35 * glow}px ${theme.glowStrong}, 0 0 ${60 * glow}px ${theme.glow}; }
        }
        @keyframes ${uid}-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
      `}</style>

      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        style={{
          perspective: "800px",
          width: `${280 * scale}px`,
          cursor: "default",
        }}
      >
        <div
          style={{
            position: "relative",
            borderRadius: `${20 * scale}px`,
            overflow: "hidden",
            transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale(${isHovered ? 1.03 : 1})`,
            transition: "transform 0.15s ease-out, box-shadow 0.3s",
            transformStyle: "preserve-3d",
            animation: `${uid}-pulse 3s ease-in-out infinite`,
          }}
        >
          {/* ── Neon border glow ── */}
          <div style={{
            position: "absolute", inset: 0, zIndex: 0,
            borderRadius: `${20 * scale}px`,
            border: `${2 * scale}px solid ${theme.neon}`,
            boxShadow: `
              inset 0 0 ${15 * glow}px ${theme.glow},
              0 0 ${25 * glow}px ${theme.glow},
              0 0 ${50 * glow}px ${theme.smoke}
            `,
            pointerEvents: "none",
          }} />

          {/* ── Base background ── */}
          <div style={{
            position: "absolute", inset: 0, zIndex: 1,
            background: theme.bg,
          }} />

          {/* ── Event poster (behind crystal) ── */}
          {eventPoster && (
            <div style={{
              position: "absolute", inset: 0, zIndex: 2,
            }}>
              <img
                src={`${API_BASE}${eventPoster}`}
                alt=""
                style={{
                  width: "100%", height: "100%", objectFit: "cover",
                  opacity: translucency * 0.5,
                  filter: `brightness(0.4) saturate(1.4) hue-rotate(0deg)`,
                  mixBlendMode: "luminosity",
                }}
              />
            </div>
          )}

          {/* ── Crystal facets overlay ── */}
          <div style={{
            position: "absolute", inset: 0, zIndex: 3, pointerEvents: "none",
            background: `
              linear-gradient(${135}deg, ${theme.crystal1} 0%, transparent 40%),
              linear-gradient(${225}deg, ${theme.crystal2} 0%, transparent 50%),
              linear-gradient(${315}deg, ${theme.crystal3} 0%, transparent 35%),
              linear-gradient(${45}deg, ${theme.facet} 0%, transparent 60%)
            `,
          }} />

          {/* ── Facet lines (geometric crystal cuts) ── */}
          <svg style={{ position: "absolute", inset: 0, zIndex: 4, pointerEvents: "none", width: "100%", height: "100%", opacity: 0.08 * reflect }}>
            <line x1="0" y1="30%" x2="100%" y2="70%" stroke={theme.primary} strokeWidth="1" />
            <line x1="100%" y1="25%" x2="0" y2="75%" stroke={theme.primary} strokeWidth="1" />
            <line x1="50%" y1="0" x2="30%" y2="100%" stroke={theme.primary} strokeWidth="0.5" />
            <line x1="50%" y1="0" x2="70%" y2="100%" stroke={theme.primary} strokeWidth="0.5" />
            <line x1="0" y1="50%" x2="100%" y2="45%" stroke={theme.primary} strokeWidth="0.5" />
          </svg>

          {/* ── Shimmer sweep (reflectivity) ── */}
          {reflect > 0 && (
            <div style={{
              position: "absolute", inset: 0, zIndex: 5, pointerEvents: "none", overflow: "hidden",
            }}>
              <div style={{
                position: "absolute", top: "-50%", left: "-50%",
                width: "40%", height: "200%",
                background: `linear-gradient(90deg, transparent, rgba(255,255,255,${0.12 * reflect}), transparent)`,
                animation: isHovered ? `${uid}-shimmer 1.2s ease-in-out` : "none",
                transform: "translateX(-100%) rotate(25deg)",
              }} />
            </div>
          )}

          {/* ── Smoke effect ── */}
          {smoke && (
            <div style={{
              position: "absolute", bottom: 0, left: 0, right: 0, height: "40%", zIndex: 5,
              pointerEvents: "none",
              background: `
                radial-gradient(ellipse 80% 60% at 50% 100%, ${theme.smoke}, transparent),
                radial-gradient(ellipse 60% 40% at 30% 90%, ${theme.smoke}, transparent),
                radial-gradient(ellipse 60% 40% at 70% 95%, ${theme.smoke}, transparent)
              `,
              animation: `${uid}-smoke 4s ease-in-out infinite`,
              filter: `blur(${8 * scale}px)`,
            }} />
          )}

          {/* ── Sparkles ── */}
          {[
            { top: "12%", left: "15%", delay: "0s", size: 6 },
            { top: "10%", right: "18%", delay: "1.2s", size: 5 },
            { top: "75%", left: "12%", delay: "0.6s", size: 4 },
            { top: "80%", right: "15%", delay: "1.8s", size: 5 },
            { top: "45%", left: "8%", delay: "2.4s", size: 3 },
            { top: "50%", right: "10%", delay: "0.3s", size: 4 },
          ].map((s, i) => (
            <div key={i} style={{
              position: "absolute", zIndex: 6, pointerEvents: "none",
              top: s.top, left: s.left, right: (s as any).right,
              width: `${s.size * scale}px`, height: `${s.size * scale}px`,
              background: theme.primary,
              borderRadius: "50%",
              boxShadow: `0 0 ${s.size * 2}px ${theme.glow}`,
              animation: `${uid}-sparkle 3s ease-in-out ${s.delay} infinite`,
            }} />
          ))}

          {/* ── Content layer ── */}
          <div style={{
            position: "relative", zIndex: 10,
            padding: `${16 * scale}px ${18 * scale}px ${14 * scale}px`,
            display: "flex", flexDirection: "column",
            minHeight: `${380 * scale}px`,
          }}>

            {/* ── Top: Emblem circle ── */}
            <div style={{ display: "flex", justifyContent: "center", marginBottom: `${12 * scale}px` }}>
              <div style={{
                width: `${48 * scale}px`, height: `${48 * scale}px`,
                borderRadius: "50%",
                border: `${2 * scale}px solid ${theme.primary}`,
                background: `radial-gradient(circle, ${theme.crystal1}, transparent)`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: `${20 * scale}px`,
                color: theme.primary,
                boxShadow: `0 0 ${15 * glow}px ${theme.glow}, inset 0 0 ${10 * glow}px ${theme.smoke}`,
                animation: `${uid}-float 3s ease-in-out infinite`,
              }}>
                {theme.emblem}
              </div>
            </div>

            {/* ── Tier badge ── */}
            <div style={{ display: "flex", justifyContent: "center", marginBottom: `${8 * scale}px` }}>
              <span style={{
                fontSize: `${9 * scale}px`,
                fontWeight: 900,
                color: theme.primary,
                background: `${theme.facet}`,
                border: `1px solid ${theme.border}`,
                padding: `${3 * scale}px ${12 * scale}px`,
                borderRadius: `${20 * scale}px`,
                textTransform: "uppercase",
                letterSpacing: "0.12em",
                textShadow: `0 0 8px ${theme.glow}`,
              }}>
                {tierName}
              </span>
            </div>

            {/* ── Validity badge (top-right) ── */}
            {isValid !== undefined && (
              <div style={{ position: "absolute", top: `${12 * scale}px`, right: `${14 * scale}px` }}>
                <span style={{
                  fontSize: `${7 * scale}px`, fontWeight: 800,
                  padding: `${2 * scale}px ${8 * scale}px`,
                  borderRadius: `${4 * scale}px`,
                  textTransform: "uppercase", letterSpacing: "0.06em",
                  background: isValid ? "rgba(34,197,94,0.15)" : "rgba(239,68,68,0.15)",
                  color: isValid ? "#22c55e" : "#ef4444",
                  border: `1px solid ${isValid ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)"}`,
                }}>
                  {isValid ? "VALID" : "INVALID"}
                </span>
              </div>
            )}

            {/* ── Inner crystal frame ── */}
            <div style={{
              flex: 1,
              border: `${1 * scale}px solid ${theme.border}`,
              borderRadius: `${12 * scale}px`,
              padding: `${14 * scale}px`,
              background: `linear-gradient(160deg, ${theme.facet}, transparent 60%)`,
              display: "flex", flexDirection: "column",
              backdropFilter: `blur(${4 * reflect}px)`,
              position: "relative",
              overflow: "hidden",
            }}>
              {/* Inner poster (translucent) */}
              {eventPoster && (
                <div style={{
                  position: "absolute", inset: 0, borderRadius: `${12 * scale}px`, overflow: "hidden",
                }}>
                  <img
                    src={`${API_BASE}${eventPoster}`}
                    alt=""
                    style={{
                      width: "100%", height: "100%", objectFit: "cover",
                      opacity: translucency * 0.35,
                      filter: "brightness(0.5)",
                    }}
                  />
                </div>
              )}

              {/* Event title */}
              <h3 style={{
                position: "relative",
                fontSize: `${14 * scale}px`,
                fontWeight: 900,
                color: "#fff",
                textTransform: "uppercase",
                letterSpacing: "-0.01em",
                lineHeight: 1.2,
                marginBottom: `${4 * scale}px`,
                textShadow: `0 2px 12px rgba(0,0,0,0.8), 0 0 20px ${theme.smoke}`,
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}>
                {eventTitle}
              </h3>

              {ownerName && (
                <p style={{
                  position: "relative",
                  fontSize: `${8 * scale}px`,
                  color: "rgba(255,255,255,0.4)",
                  marginBottom: `${4 * scale}px`,
                }}>
                  Owned by {ownerName}
                </p>
              )}

              <div style={{ flex: 1 }} />

              {/* ── Perforation line ── */}
              <div style={{
                position: "relative",
                borderTop: `2px dashed ${theme.border}`,
                margin: `${8 * scale}px ${-14 * scale}px ${10 * scale}px`,
              }}>
                <div style={{ position: "absolute", top: `${-8 * scale}px`, left: `${-8 * scale}px`, width: `${16 * scale}px`, height: `${16 * scale}px`, borderRadius: "50%", background: "#000" }} />
                <div style={{ position: "absolute", top: `${-8 * scale}px`, right: `${-8 * scale}px`, width: `${16 * scale}px`, height: `${16 * scale}px`, borderRadius: "50%", background: "#000" }} />
              </div>

              {/* ── Price ── */}
              <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                <div>
                  <p style={{
                    fontSize: `${7 * scale}px`, fontWeight: 700,
                    color: "rgba(255,255,255,0.3)",
                    textTransform: "uppercase", letterSpacing: "0.1em",
                    marginBottom: `${2 * scale}px`,
                  }}>
                    Price
                  </p>
                  <p style={{
                    fontSize: `${22 * scale}px`, fontWeight: 900,
                    color: "#fff", lineHeight: 1,
                    textShadow: `0 0 20px ${theme.glow}`,
                  }}>
                    <span style={{ fontSize: `${12 * scale}px`, color: theme.primary }}>₹</span>
                    {price}
                  </p>
                  {originalPrice != null && originalPrice !== price && (
                    <p style={{
                      fontSize: `${8 * scale}px`, color: "rgba(255,255,255,0.3)",
                      textDecoration: "line-through", marginTop: `${1 * scale}px`,
                    }}>
                      ₹{originalPrice}
                    </p>
                  )}
                </div>
                {markup > 0 && (
                  <span style={{
                    fontSize: `${8 * scale}px`, fontWeight: 700,
                    color: "#ef4444",
                    background: "rgba(239,68,68,0.12)",
                    border: "1px solid rgba(239,68,68,0.3)",
                    padding: `${2 * scale}px ${8 * scale}px`,
                    borderRadius: `${4 * scale}px`,
                  }}>
                    +{markup}%
                  </span>
                )}
              </div>
            </div>

            {/* ── Barcode decoration ── */}
            <div style={{
              display: "flex", justifyContent: "center", gap: `${1.5 * scale}px`,
              marginTop: `${10 * scale}px`, opacity: 0.2,
            }}>
              {Array.from({ length: 28 }).map((_, i) => (
                <div key={i} style={{
                  width: `${(i % 3 === 0 ? 2.5 : 1.5) * scale}px`,
                  height: `${14 * scale}px`,
                  background: theme.primary,
                  borderRadius: `${1 * scale}px`,
                }} />
              ))}
            </div>

            {/* ── Dot indicators ── */}
            <div style={{
              display: "flex", justifyContent: "center", gap: `${4 * scale}px`,
              marginTop: `${5 * scale}px`,
            }}>
              {[0.3, 0.6, 1, 0.6, 0.3].map((op, i) => (
                <div key={i} style={{
                  width: `${4 * scale}px`, height: `${4 * scale}px`,
                  borderRadius: "50%",
                  background: theme.primary,
                  opacity: op * 0.4,
                }} />
              ))}
            </div>

            {/* ── Action area (children) ── */}
            {children && (
              <div style={{ marginTop: `${10 * scale}px`, position: "relative" }}>
                {children}
              </div>
            )}
          </div>

          {/* ── Ticket cutout notches (semicircles on sides) ── */}
          {[
            { top: "15%", left: `${-10 * scale}px` },
            { top: "15%", right: `${-10 * scale}px` },
            { top: "85%", left: `${-10 * scale}px` },
            { top: "85%", right: `${-10 * scale}px` },
          ].map((pos, i) => (
            <div key={i} style={{
              position: "absolute", zIndex: 11,
              ...pos,
              width: `${20 * scale}px`, height: `${20 * scale}px`,
              borderRadius: "50%",
              background: "#000",
              boxShadow: `inset 0 0 ${8 * glow}px ${theme.glow}`,
            }} />
          ))}

          {/* ── Top/bottom center notches ── */}
          <div style={{
            position: "absolute", zIndex: 11,
            top: `${-10 * scale}px`, left: "50%", transform: "translateX(-50%)",
            width: `${28 * scale}px`, height: `${20 * scale}px`,
            borderRadius: `0 0 ${14 * scale}px ${14 * scale}px`,
            background: "#000",
            boxShadow: `inset 0 ${-4 * glow}px ${8 * glow}px ${theme.glow}`,
          }} />
          <div style={{
            position: "absolute", zIndex: 11,
            bottom: `${-10 * scale}px`, left: "50%", transform: "translateX(-50%)",
            width: `${28 * scale}px`, height: `${20 * scale}px`,
            borderRadius: `${14 * scale}px ${14 * scale}px 0 0`,
            background: "#000",
            boxShadow: `inset 0 ${4 * glow}px ${8 * glow}px ${theme.glow}`,
          }} />
        </div>
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════
   Exported helper — ticket type label + color
   ═══════════════════════════════════════════ */
export function getTicketTheme(type: TicketType) {
  return TICKET_THEMES[type] || TICKET_THEMES.gold;
}

export const TICKET_TYPES = Object.keys(TICKET_THEMES) as TicketType[];
