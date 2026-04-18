"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "../../../lib/api";
import { useParams } from "next/navigation";
import { useState } from "react";
import Link from "next/link";

const API_BASE = "http://localhost:4000";

const CATEGORY_ICONS: Record<string, string> = {
  Music: "🎵", Sports: "⚽", Cultural: "🎭", "College Fest": "🎓",
  Theatre: "🎬", Comedy: "😂", "In-House": "🏠", Conference: "💼",
  Workshop: "🔧", Other: "🎟",
};

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [descExpanded, setDescExpanded] = useState(false);
  const [lightbox, setLightbox] = useState<{ images: string[]; index: number } | null>(null);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

  const { data: event, isLoading } = useQuery({
    queryKey: ["event", id],
    queryFn: async () => {
      const res = await api.get(`/events/${id}`);
      return res.data;
    },
  });

  // Fetch similar events (same category)
  const { data: allEvents } = useQuery({
    queryKey: ["events"],
    queryFn: async () => {
      const res = await api.get("/events");
      return res.data;
    },
  });

  const toggleSection = (key: string) =>
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));

  if (isLoading) {
    return (
      <div style={{ minHeight: "100vh", background: "var(--bg-primary)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center", color: "var(--text-muted)" }}>
          <div style={{ width: "28px", height: "28px", border: "3px solid var(--border)", borderTopColor: "var(--lime)", borderRadius: "50%", animation: "spin 0.7s linear infinite", margin: "0 auto 0.8rem" }} />
          Loading event...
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
  const dayName = d.toLocaleDateString("en", { weekday: "short" });
  const dateStr = d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const timeStr = d.toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" });
  const catIcon = CATEGORY_ICONS[event.category] || "🎟";
  const lowestPrice = event.ticketTiers?.reduce(
    (min: number, t: any) => (t.price < min ? t.price : min),
    event.ticketTiers?.[0]?.price || 0
  );
  const allSoldOut = event.ticketTiers?.every((t: any) => t.supply === 0);

  const durationText = event.duration?.type === "fixed" && event.duration.hours != null
    ? `${event.duration.hours}${event.duration.minutes ? ` Hours ${event.duration.minutes} Mins` : " Hours"}`
    : null;

  const similarEvents = allEvents
    ?.filter((e: any) => e._id !== event._id && e.category === event.category && !e.isCancelled)
    .slice(0, 6) || [];

  const descriptionLong = event.description && event.description.length > 300;

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)" }}>

      {/* Lightbox */}
      {lightbox && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.94)", zIndex: 400, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={() => setLightbox(null)}>
          <button onClick={(e) => { e.stopPropagation(); setLightbox(null); }} style={{ position: "absolute", top: "1.5rem", right: "1.5rem", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)", color: "#fff", fontSize: "1rem", cursor: "pointer", borderRadius: "50%", width: "40px", height: "40px", display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
          {lightbox.images.length > 1 && (
            <>
              <button onClick={(e) => { e.stopPropagation(); setLightbox({ ...lightbox, index: (lightbox.index - 1 + lightbox.images.length) % lightbox.images.length }); }} style={{ position: "absolute", left: "1.5rem", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)", color: "#fff", fontSize: "1.3rem", cursor: "pointer", borderRadius: "50%", width: "46px", height: "46px", display: "flex", alignItems: "center", justifyContent: "center" }}>&#8249;</button>
              <button onClick={(e) => { e.stopPropagation(); setLightbox({ ...lightbox, index: (lightbox.index + 1) % lightbox.images.length }); }} style={{ position: "absolute", right: "1.5rem", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)", color: "#fff", fontSize: "1.3rem", cursor: "pointer", borderRadius: "50%", width: "46px", height: "46px", display: "flex", alignItems: "center", justifyContent: "center" }}>&#8250;</button>
            </>
          )}
          <img src={`${API_BASE}${lightbox.images[lightbox.index]}`} alt="" style={{ maxWidth: "90vw", maxHeight: "85vh", objectFit: "contain", borderRadius: "10px" }} onClick={(e) => e.stopPropagation()} />
          <span style={{ position: "absolute", bottom: "1.5rem", color: "rgba(255,255,255,0.45)", fontSize: "0.8rem", fontWeight: 600, letterSpacing: "0.06em" }}>{lightbox.index + 1} / {lightbox.images.length}</span>
        </div>
      )}

      {/* ═══ TOP SECTION ═══ */}
      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "1.5rem 2.5rem 0" }}>

        {/* Breadcrumb */}
        <Link href="/events" style={{ color: "var(--text-muted)", textDecoration: "none", fontSize: "0.82rem", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "0.3rem", marginBottom: "1.25rem" }}>
          ‹ Back to Events
        </Link>

        {/* Title row */}
        <h1 style={{ fontSize: "1.75rem", fontWeight: 900, color: "#fff", lineHeight: 1.2, marginBottom: "0.75rem" }}>
          {event.title}
        </h1>

        {/* Tags row */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", marginBottom: "1.5rem" }}>
          {event.category && (
            <span style={{
              display: "inline-flex", alignItems: "center", gap: "0.3rem",
              background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "6px",
              padding: "0.3rem 0.75rem", fontSize: "0.78rem", fontWeight: 600, color: "var(--text-secondary)",
            }}>
              {catIcon} {event.category}
            </span>
          )}
          {event.eventRating && event.eventRating !== "All Ages" && <span className="badge-red">{event.eventRating}</span>}
          {event.eventRating === "All Ages" && <span className="badge-green">All Ages</span>}
          {event.languages?.length > 0 && <span className="badge-purple">{event.languages.join(", ")}</span>}
        </div>
      </div>

      {/* ═══ MAIN 2-COLUMN LAYOUT ═══ */}
      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "0 2.5rem 3rem", display: "grid", gridTemplateColumns: "1fr 370px", gap: "2rem", alignItems: "start" }}>

        {/* ── LEFT COLUMN ── */}
        <div>

          {/* Poster */}
          {event.poster && (
            <div style={{ borderRadius: "16px", overflow: "hidden", marginBottom: "2rem", border: "1px solid var(--border)" }}>
              <img src={`${API_BASE}${event.poster}`} alt={event.title} style={{ width: "100%", display: "block", maxHeight: "480px", objectFit: "cover" }} />
            </div>
          )}

          {/* Cancelled banner */}
          {event.isCancelled && (
            <div style={{
              background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)",
              borderRadius: "12px", padding: "1rem 1.25rem", marginBottom: "1.5rem",
              display: "flex", alignItems: "center", gap: "0.75rem",
            }}>
              <span style={{ fontSize: "1.3rem" }}>🚫</span>
              <div>
                <p style={{ color: "var(--red)", fontWeight: 700 }}>This event has been cancelled</p>
                <p style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>Tickets are no longer available</p>
              </div>
            </div>
          )}

          {/* ── About The Event ── */}
          {event.description && (
            <div style={{ marginBottom: "2rem" }}>
              <h2 style={{ fontSize: "1.2rem", fontWeight: 800, color: "#fff", marginBottom: "0.85rem" }}>About The Event</h2>
              <div style={{ color: "var(--text-secondary)", fontSize: "0.92rem", lineHeight: 1.75, whiteSpace: "pre-wrap" }}>
                {descriptionLong && !descExpanded
                  ? event.description.slice(0, 300) + "..."
                  : event.description
                }
              </div>
              {descriptionLong && (
                <button
                  onClick={() => setDescExpanded(!descExpanded)}
                  style={{ background: "none", border: "none", color: "var(--lime)", cursor: "pointer", fontSize: "0.88rem", fontWeight: 600, marginTop: "0.5rem", padding: 0 }}
                >
                  {descExpanded ? "Show Less" : "Read More"}
                </button>
              )}
            </div>
          )}

          {/* ── Gallery ── */}
          {event.gallery?.length > 0 && (
            <div style={{ marginBottom: "2rem" }}>
              <h2 style={{ fontSize: "1.2rem", fontWeight: 800, color: "#fff", marginBottom: "0.85rem" }}>Gallery</h2>
              <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(event.gallery.length, 5)}, 1fr)`, gap: "0.5rem" }}>
                {event.gallery.slice(0, 5).map((img: string, idx: number) => (
                  <div
                    key={idx}
                    style={{ position: "relative", borderRadius: "10px", overflow: "hidden", cursor: "pointer", aspectRatio: "4/3", border: "1px solid var(--border)" }}
                    onClick={() => setLightbox({ images: event.gallery, index: idx })}
                  >
                    <img
                      src={`${API_BASE}${img}`}
                      alt=""
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", transition: "transform 0.3s" }}
                      onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.08)")}
                      onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
                    />
                    {idx === 4 && event.gallery.length > 5 && (
                      <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.65)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#fff" }}>
                        <span style={{ fontSize: "0.85rem", fontWeight: 700 }}>See the</span>
                        <span style={{ fontSize: "0.85rem", fontWeight: 700 }}>Entire Gallery</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Collapsible Sections ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>

            {/* You Should Know (amenities + rules + safety combined) */}
            {(event.amenities || event.rules || event.safety || event.agePolicy?.minAge != null) && (
              <AccordionSection
                title="You Should Know"
                isOpen={openSections["know"]}
                onToggle={() => toggleSection("know")}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                  {(event.agePolicy?.minAge != null || event.eventRating) && (
                    <div>
                      <p style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--lime)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "0.4rem" }}>Age & Rating</p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                        {event.agePolicy?.minAge != null && <span>Min age: <strong style={{ color: "var(--text-primary)" }}>{event.agePolicy.minAge}+</strong></span>}
                        {event.agePolicy?.idRequired && <span style={{ color: "var(--yellow)" }}>· ID Required</span>}
                        {event.eventRating && <span>· Rated: <strong style={{ color: "var(--text-primary)" }}>{event.eventRating}</strong></span>}
                      </div>
                    </div>
                  )}
                  {event.amenities && (
                    <div>
                      <p style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--lime)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "0.4rem" }}>Amenities</p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
                        {event.amenities.washrooms && <span className="badge-green">Washrooms</span>}
                        {event.amenities.wifi && <span className="badge-green">Wi-Fi</span>}
                        {event.amenities.firstAid && <span className="badge-green">First Aid</span>}
                        {event.amenities.cloakroom && <span className="badge-green">Cloakroom</span>}
                        {event.amenities.chargingStation && <span className="badge-green">Charging</span>}
                        {event.amenities.atm && <span className="badge-green">ATM</span>}
                        {event.amenities.petsAllowed && <span className="badge-green">Pets OK</span>}
                        {event.amenities.alcohol && <span className="badge-purple">Alcohol</span>}
                        {event.amenities.smokingZone && <span className="badge-purple">Smoking Zone</span>}
                        {event.amenities.parking && event.amenities.parking !== "None" && <span className="badge-green">{event.amenities.parking} Parking</span>}
                        {event.amenities.foodBeverages && event.amenities.foodBeverages !== "Not Available" && <span className="badge-green">F&B {event.amenities.foodBeverages === "Included in Ticket" ? "Included" : "Available"}</span>}
                      </div>
                    </div>
                  )}
                  {event.rules && (
                    <div>
                      <p style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--lime)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "0.4rem" }}>Rules</p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                        {event.rules.photographyAllowed && <span>📷 {event.rules.photographyAllowed}</span>}
                        {event.rules.dressCode && event.rules.dressCode !== "None" && <span>👔 {event.rules.dressCode}</span>}
                        {event.rules.reEntryAllowed && <span>🔄 Re-entry OK</span>}
                        {event.rules.outsideFoodAllowed && <span>🍱 Outside Food OK</span>}
                        {event.rules.seatingType && <span>💺 {event.rules.seatingType}</span>}
                      </div>
                      {event.rules.specialInstructions && <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginTop: "0.4rem", fontStyle: "italic" }}>{event.rules.specialInstructions}</p>}
                    </div>
                  )}
                  {event.safety && (
                    <div>
                      <p style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--lime)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "0.4rem" }}>Safety</p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
                        {event.safety.securityCheck && <span className="badge-green">Security Check</span>}
                        {event.safety.emergencyExits && <span className="badge-green">Emergency Exits</span>}
                        {event.safety.cctv && <span className="badge-green">CCTV</span>}
                        {event.safety.covidProtocol && <span className="badge-green">COVID Protocol</span>}
                      </div>
                    </div>
                  )}
                </div>
              </AccordionSection>
            )}

            {/* Banned Items */}
            {event.bannedItems?.length > 0 && (
              <AccordionSection
                title="Not Allowed"
                isOpen={openSections["banned"]}
                onToggle={() => toggleSection("banned")}
              >
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
                  {event.bannedItems.map((item: string) => <span key={item} className="badge-red">{item}</span>)}
                </div>
              </AccordionSection>
            )}

            {/* Venue Layout */}
            {event.venueBlueprint && (
              <AccordionSection
                title="Venue Layout"
                isOpen={openSections["layout"]}
                onToggle={() => toggleSection("layout")}
              >
                <div
                  onClick={() => setLightbox({ images: [event.venueBlueprint], index: 0 })}
                  style={{ cursor: "zoom-in", borderRadius: "10px", overflow: "hidden", border: "1px solid var(--border)" }}
                >
                  <img src={`${API_BASE}${event.venueBlueprint}`} alt="Venue Layout" style={{ width: "100%", objectFit: "contain", display: "block", maxHeight: "400px", background: "#0a0a0a" }} />
                </div>
              </AccordionSection>
            )}

            {/* Contact */}
            {(event.contact?.phone || event.contact?.email || event.contact?.website) && (
              <AccordionSection
                title="Contact & Links"
                isOpen={openSections["contact"]}
                onToggle={() => toggleSection("contact")}
              >
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", fontSize: "0.88rem" }}>
                  {event.contact.phone && <a href={`tel:${event.contact.phone}`} style={{ color: "var(--text-secondary)", textDecoration: "none" }}>📞 {event.contact.phone}</a>}
                  {event.contact.email && <a href={`mailto:${event.contact.email}`} style={{ color: "var(--text-secondary)", textDecoration: "none" }}>✉ {event.contact.email}</a>}
                  {event.contact.website && <a href={event.contact.website} target="_blank" rel="noopener noreferrer" style={{ color: "var(--lime)", textDecoration: "none", fontWeight: 600 }}>🌐 Website</a>}
                  {event.contact.instagram && <a href={`https://instagram.com/${event.contact.instagram.replace("@","")}`} target="_blank" rel="noopener noreferrer" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>📸 Instagram</a>}
                  {event.contact.twitter && <a href={`https://twitter.com/${event.contact.twitter.replace("@","")}`} target="_blank" rel="noopener noreferrer" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>🐦 Twitter</a>}
                </div>
              </AccordionSection>
            )}
          </div>

          {/* ── You May Also Like ── */}
          {similarEvents.length > 0 && (
            <div style={{ marginTop: "2.5rem" }}>
              <h2 style={{ fontSize: "1.2rem", fontWeight: 800, color: "#fff", marginBottom: "0.35rem" }}>You May Also Like</h2>
              <p style={{ color: "var(--text-muted)", fontSize: "0.82rem", marginBottom: "1rem" }}>Events around you, book now</p>
              <div className="scroll-row" style={{ gap: "1rem", paddingBottom: "0.75rem" }}>
                {similarEvents.map((sim: any) => {
                  const sd = new Date(sim.date);
                  const sMonth = sd.toLocaleString("en", { month: "short" }).toUpperCase();
                  const sDay = sd.getDate().toString().padStart(2, "0");
                  const sIcon = CATEGORY_ICONS[sim.category] || "🎟";
                  const sPrice = sim.ticketTiers?.reduce((min: number, t: any) => (t.price < min ? t.price : min), sim.ticketTiers?.[0]?.price || 0);

                  return (
                    <Link
                      key={sim._id}
                      href={`/events/${sim._id}`}
                      style={{
                        width: "200px", flexShrink: 0, cursor: "pointer", textDecoration: "none",
                        background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "14px",
                        overflow: "hidden", transition: "border-color 0.25s, transform 0.2s",
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(200,238,68,0.35)"; e.currentTarget.style.transform = "translateY(-3px)"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.transform = "translateY(0)"; }}
                    >
                      <div style={{ position: "relative", height: "140px", overflow: "hidden" }}>
                        {sim.poster ? (
                          <img src={`${API_BASE}${sim.poster}`} alt={sim.title} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                        ) : (
                          <div style={{ width: "100%", height: "100%", background: "linear-gradient(135deg, rgba(200,238,68,0.1), rgba(200,238,68,0.02))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2.5rem", opacity: 0.25 }}>{sIcon}</div>
                        )}
                        <div style={{ position: "absolute", top: "8px", left: "8px", background: "var(--lime)", borderRadius: "7px", padding: "0.2rem 0.4rem", textAlign: "center", lineHeight: 1 }}>
                          <div style={{ fontSize: "0.45rem", fontWeight: 700, color: "#000", textTransform: "uppercase" }}>{sMonth}</div>
                          <div style={{ fontSize: "0.95rem", fontWeight: 900, color: "#000" }}>{sDay}</div>
                        </div>
                        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "50px", background: "linear-gradient(transparent, var(--bg-card))", pointerEvents: "none" }} />
                      </div>
                      <div style={{ padding: "0.6rem 0.75rem 0.75rem" }}>
                        <h4 style={{ fontSize: "0.82rem", fontWeight: 800, color: "var(--text-primary)", textTransform: "uppercase", lineHeight: 1.2, marginBottom: "0.15rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{sim.title}</h4>
                        <p style={{ fontSize: "0.68rem", color: "var(--text-muted)", marginBottom: "0.35rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{sim.venue}</p>
                        {sPrice > 0 && (
                          <p style={{ fontSize: "0.72rem", color: "var(--text-secondary)", fontWeight: 600 }}>FROM <span style={{ color: "var(--lime)", fontWeight: 800 }}>₹{sPrice}</span></p>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* ── RIGHT COLUMN — Sticky Info Sidebar ── */}
        <div style={{ position: "sticky", top: "1.5rem" }}>
          <div style={{
            background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "16px",
            padding: "1.5rem", display: "flex", flexDirection: "column", gap: "0.85rem",
          }}>

            {/* Info rows */}
            <InfoRow icon="📅" text={`${dayName} ${dateStr}`} />
            <InfoRow icon="🕐" text={timeStr} />
            {durationText && <InfoRow icon="⏱" text={durationText} />}
            {event.agePolicy?.minAge != null && (
              <InfoRow icon="👥" text={`Age Limit - ${event.agePolicy.minAge}yrs +`} />
            )}
            {event.languages?.length > 0 && <InfoRow icon="🗣" text={event.languages.join(", ")} />}
            <InfoRow icon="🎭" text={event.category || "Event"} />

            {/* Venue with directions */}
            <div style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem" }}>
              <span style={{ fontSize: "1.05rem", lineHeight: 1.3, flexShrink: 0 }}>📍</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <span style={{ fontSize: "0.9rem", color: "var(--text-primary)", fontWeight: 500 }}>
                  {event.venue}
                  {event.location?.address && ` - ${event.location.address.split(",")[0]}`}
                </span>
                {event.location?.lat && event.location?.lng && (
                  <a
                    href={`https://www.google.com/maps?q=${event.location.lat},${event.location.lng}`}
                    target="_blank" rel="noopener noreferrer"
                    style={{ marginLeft: "0.5rem", color: "var(--accent-blue)", fontSize: "0.82rem", textDecoration: "none", fontWeight: 600 }}
                  >
                    ↗
                  </a>
                )}
              </div>
            </div>

            {/* Divider */}
            <div style={{ borderTop: "1px solid var(--border)", margin: "0.25rem 0" }} />

            {/* Urgency notice */}
            {!event.isCancelled && !allSoldOut && (
              <div style={{
                background: "rgba(223,255,0,0.05)", border: "1px solid rgba(223,255,0,0.12)",
                borderRadius: "8px", padding: "0.6rem 0.75rem",
                display: "flex", alignItems: "center", gap: "0.5rem",
                fontSize: "0.82rem", fontWeight: 600, color: "var(--text-secondary)",
              }}>
                <span style={{ color: "var(--lime)" }}>ℹ</span>
                Bookings are filling fast
              </div>
            )}

            {/* Price + Book button */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "0.25rem" }}>
              <div>
                <span style={{ fontSize: "1.3rem", fontWeight: 900, color: "var(--text-primary)" }}>
                  {lowestPrice > 0 ? `₹${lowestPrice} onwards` : "FREE"}
                </span>
                <p style={{ fontSize: "0.78rem", color: allSoldOut ? "var(--red)" : "var(--green)", fontWeight: 600, marginTop: "0.15rem" }}>
                  {event.isCancelled ? "Cancelled" : allSoldOut ? "Sold Out" : "Available"}
                </p>
              </div>
              {!event.isCancelled && !allSoldOut && (
                <Link
                  href={`/events/${event._id}/tickets`}
                  className="btn-primary"
                  style={{
                    textDecoration: "none", padding: "0.7rem 1.75rem", fontSize: "0.95rem",
                    borderRadius: "10px", boxShadow: "0 0 16px rgba(223,255,0,0.15)",
                  }}
                >
                  Book Now
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

/* ── Reusable Components ── */

function InfoRow({ icon, text }: { icon: string; text: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
      <span style={{ fontSize: "1.05rem", lineHeight: 1, flexShrink: 0 }}>{icon}</span>
      <span style={{ fontSize: "0.9rem", color: "var(--text-primary)", fontWeight: 500 }}>{text}</span>
    </div>
  );
}

function AccordionSection({
  title,
  isOpen,
  onToggle,
  children,
}: {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div style={{ borderBottom: "1px solid var(--border)" }}>
      <button
        onClick={onToggle}
        style={{
          width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "1.1rem 0", background: "none", border: "none", cursor: "pointer",
        }}
      >
        <span style={{ fontSize: "1.1rem", fontWeight: 700, color: "#fff" }}>{title}</span>
        <span style={{ fontSize: "1.2rem", color: "var(--text-muted)", transition: "transform 0.2s", transform: isOpen ? "rotate(180deg)" : "rotate(0)" }}>
          ⌄
        </span>
      </button>
      {isOpen && (
        <div style={{ paddingBottom: "1.25rem", animation: "accordionIn 0.25s ease-out" }}>
          {children}
        </div>
      )}
    </div>
  );
}
