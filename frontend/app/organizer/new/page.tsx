"use client";

import { useState, useRef, useEffect } from "react";
import { api } from "../../../lib/api";
import { useRouter } from "next/navigation";
import AuthGuard from "../../../components/AuthGuard";
import dynamic from "next/dynamic";

const LocationPicker = dynamic(() => import("../../../components/LocationPicker"), { ssr: false });

type TierVisual = {
  glowIntensity: number;
  reflectivity: number;
  translucency: number;
  smokeEnabled: boolean;
};

type Tier = {
  name: string;
  price: string;
  supply: string;
  description: string;
  ticketType: "gold" | "diamond" | "emerald" | "ruby";
  visual: TierVisual;
};

const TICKET_TYPE_OPTIONS: { value: Tier["ticketType"]; label: string; color: string; icon: string }[] = [
  { value: "gold", label: "Gold", color: "#ffd700", icon: "★" },
  { value: "diamond", label: "Diamond", color: "#60a5fa", icon: "◆" },
  { value: "emerald", label: "Emerald", color: "#34d399", icon: "⬡" },
  { value: "ruby", label: "Ruby", color: "#f43f5e", icon: "◇" },
];

const DEFAULT_VISUAL: TierVisual = {
  glowIntensity: 80,
  reflectivity: 70,
  translucency: 60,
  smokeEnabled: true,
};

const EVENT_CATEGORIES = [
  "Music", "Sports", "Cultural", "College Fest",
  "Theatre", "Comedy", "In-House", "Conference", "Workshop", "Other",
];

const VENUE_TYPES = [
  "Stadium", "Theatre", "Auditorium", "Resort", "Ground",
  "Arena", "Club", "Convention Centre", "College Campus", "Online", "Other",
];

const CATEGORY_ICONS: Record<string, string> = {
  Music: "🎵", Sports: "⚽", Cultural: "🎭", "College Fest": "🎓",
  Theatre: "🎬", Comedy: "😂", "In-House": "🏠", Conference: "💼",
  Workshop: "🔧", Other: "📌",
};

const VENUE_ICONS: Record<string, string> = {
  Stadium: "🏟", Theatre: "🎭", Auditorium: "🏛", Resort: "🏖",
  Ground: "⛳", Arena: "🎪", Club: "🍸", "Convention Centre": "🏢",
  "College Campus": "🎓", Online: "💻", Other: "📍",
};

const labelStyle: React.CSSProperties = {
  display: "block", fontSize: "0.8rem", fontWeight: 600,
  color: "var(--text-secondary)", marginBottom: "0.4rem",
};
const sectionStyle: React.CSSProperties = {
  background: "var(--bg-card)", border: "1px solid var(--border)",
  borderRadius: "12px", padding: "1.75rem", marginBottom: "1.25rem",
};
const sectionTitle: React.CSSProperties = {
  fontSize: "0.95rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "1.25rem",
};

function ChipSelect({
  label, options, icons, value, onChange,
}: {
  label: string; options: string[]; icons?: Record<string, string>;
  value: string; onChange: (v: string) => void;
}) {
  return (
    <div style={{ marginBottom: "1.25rem" }}>
      <label style={labelStyle}>{label}</label>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        {options.map((opt) => {
          const selected = value === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(opt)}
              style={{
                padding: "0.4rem 0.9rem",
                borderRadius: "9999px",
                border: `1px solid ${selected ? "var(--accent-purple)" : "var(--border)"}`,
                background: selected ? "rgba(124,58,237,0.15)" : "var(--bg-secondary)",
                color: selected ? "#a78bfa" : "var(--text-secondary)",
                fontSize: "0.82rem",
                fontWeight: selected ? 600 : 400,
                cursor: "pointer",
                transition: "all 0.15s",
                display: "flex",
                alignItems: "center",
                gap: "0.35rem",
              }}
            >
              {icons?.[opt] && <span>{icons[opt]}</span>}
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function CreateEventPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("");
  const [venue, setVenue] = useState("");
  const [location, setLocation] = useState<{ lat: number; lng: number; address: string } | null>(null);
  const [category, setCategory] = useState("Other");
  const [venueType, setVenueType] = useState("Other");
  const [venueCapacity, setVenueCapacity] = useState("");
  const [resaleCap, setResaleCap] = useState("1.5");
  const [royalty, setRoyalty] = useState("5");
  const [tiers, setTiers] = useState<Tier[]>([{ name: "", price: "", supply: "", description: "", ticketType: "gold", visual: { ...DEFAULT_VISUAL } }]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [extraInfo, setExtraInfo] = useState<Record<string, any>>(() => {
    if (typeof window !== "undefined") {
      const saved = sessionStorage.getItem("event_extra_info");
      return saved ? JSON.parse(saved) : {};
    }
    return {};
  });
  const hasExtraInfo = Object.keys(extraInfo).length > 0;

  // Restore draft from sessionStorage (when returning from details page)
  useEffect(() => {
    const draft = sessionStorage.getItem("event_draft");
    if (!draft) return;
    try {
      const d = JSON.parse(draft);
      if (d.title) setTitle(d.title);
      if (d.description) setDescription(d.description);
      if (d.eventDate) setEventDate(d.eventDate);
      if (d.eventTime) setEventTime(d.eventTime);
      if (d.venue) setVenue(d.venue);
      if (d.category) setCategory(d.category);
      if (d.venueType) setVenueType(d.venueType);
      if (d.venueCapacity) setVenueCapacity(d.venueCapacity);
      if (d.resaleCap) setResaleCap(d.resaleCap);
      if (d.royalty) setRoyalty(d.royalty);
      if (d.tiers) setTiers(d.tiers);
      if (d.location) setLocation(d.location);
    } catch {}
  }, []);

  // Image uploads
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [posterPreview, setPosterPreview] = useState<string | null>(null);
  const [blueprintFile, setBlueprintFile] = useState<File | null>(null);
  const [blueprintPreview, setBlueprintPreview] = useState<string | null>(null);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [galleryPreviews, setGalleryPreviews] = useState<string[]>([]);
  const posterInputRef = useRef<HTMLInputElement>(null);
  const blueprintInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const addTier = () => setTiers([...tiers, { name: "", price: "", supply: "", description: "", ticketType: "gold", visual: { ...DEFAULT_VISUAL } }]);
  const removeTier = (i: number) => setTiers(tiers.filter((_, idx) => idx !== i));
  const updateTier = (i: number, field: keyof Tier, value: any) => {
    const updated = [...tiers];
    (updated[i] as any)[field] = value;
    setTiers(updated);
  };
  const updateTierVisual = (i: number, key: keyof TierVisual, value: number | boolean) => {
    const updated = [...tiers];
    updated[i].visual = { ...updated[i].visual, [key]: value };
    setTiers(updated);
  };

  const handlePosterSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPosterFile(file);
    setPosterPreview(URL.createObjectURL(file));
  };

  const removePoster = () => {
    setPosterFile(null);
    if (posterPreview) URL.revokeObjectURL(posterPreview);
    setPosterPreview(null);
    if (posterInputRef.current) posterInputRef.current.value = "";
  };

  const handleBlueprintSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBlueprintFile(file);
    setBlueprintPreview(URL.createObjectURL(file));
  };

  const removeBlueprint = () => {
    setBlueprintFile(null);
    if (blueprintPreview) URL.revokeObjectURL(blueprintPreview);
    setBlueprintPreview(null);
    if (blueprintInputRef.current) blueprintInputRef.current.value = "";
  };

  const handleGallerySelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const total = galleryFiles.length + files.length;
    if (total > 10) {
      setError("Maximum 10 gallery images allowed");
      return;
    }
    setGalleryFiles((prev) => [...prev, ...files]);
    setGalleryPreviews((prev) => [...prev, ...files.map((f) => URL.createObjectURL(f))]);
  };

  const removeGalleryImage = (idx: number) => {
    URL.revokeObjectURL(galleryPreviews[idx]);
    setGalleryFiles((prev) => prev.filter((_, i) => i !== idx));
    setGalleryPreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async () => {
    setError("");
    if (!title || !eventDate || !eventTime || !venue) return setError("Title, date, time, and venue are required");
    const invalidTier = tiers.find((t) => !t.name || !t.price || !t.supply);
    if (invalidTier) return setError("All tier fields (name, price, supply) are required");

    const combinedDate = new Date(`${eventDate}T${eventTime}`);
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      formData.append("date", combinedDate.toISOString());
      formData.append("venue", venue);
      formData.append("category", category);
      formData.append("venueType", venueType);
      if (venueCapacity) formData.append("venueCapacity", venueCapacity);
      formData.append("resalePriceCapMultiplier", resaleCap);
      formData.append("royaltyPercent", royalty);
      formData.append("ticketTiers", JSON.stringify(
        tiers.map((t) => ({ name: t.name, price: Number(t.price), supply: Number(t.supply), description: t.description, ticketType: t.ticketType, visual: t.visual }))
      ));
      if (location) formData.append("location", JSON.stringify(location));
      if (Object.keys(extraInfo).length > 0) formData.append("extraInfo", JSON.stringify(extraInfo));
      if (posterFile) formData.append("poster", posterFile);
      if (blueprintFile) formData.append("venueBlueprint", blueprintFile);
      galleryFiles.forEach((f) => formData.append("gallery", f));

      const res = await api.post("/events", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      sessionStorage.removeItem("event_extra_info");
      sessionStorage.removeItem("event_draft");
      router.push(`/organizer/${res.data.event._id}`);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to create event");
    } finally {
      setLoading(false);
    }
  };

  const dropZoneBase: React.CSSProperties = {
    border: "2px dashed var(--border)",
    borderRadius: "10px",
    padding: "2rem",
    textAlign: "center",
    cursor: "pointer",
    transition: "all 0.2s",
    background: "var(--bg-secondary)",
  };

  return (
    <AuthGuard>
      <div className="page-container" style={{ maxWidth: "720px" }}>
        <button
          onClick={() => router.push("/organizer")}
          style={{ background: "none", border: "none", color: "var(--text-secondary)", cursor: "pointer", fontSize: "0.875rem", marginBottom: "1.25rem", padding: 0 }}
        >
          ← Back to My Events
        </button>

        <h1 className="page-title">Create New Event</h1>

        {error && (
          <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "8px", padding: "0.75rem 1rem", color: "var(--red)", fontSize: "0.875rem", marginBottom: "1.5rem" }}>
            {error}
          </div>
        )}

        {/* Basic info */}
        <div style={sectionStyle}>
          <p style={sectionTitle}>Event Details</p>
          <div style={{ marginBottom: "1rem" }}>
            <label style={labelStyle}>Title *</label>
            <input className="input-field" placeholder="Concert Night 2026" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div style={{ marginBottom: "1rem" }}>
            <label style={labelStyle}>Description</label>
            <textarea className="input-field" placeholder="Describe your event…" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} style={{ resize: "vertical" }} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1rem" }}>
            <div>
              <label style={labelStyle}>Date *</label>
              <input className="input-field" type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Time *</label>
              <input className="input-field" type="time" value={eventTime} onChange={(e) => setEventTime(e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Venue Name *</label>
              <input className="input-field" placeholder="Mumbai Arena" value={venue} onChange={(e) => setVenue(e.target.value)} />
            </div>
          </div>
        </div>

        {/* Poster upload */}
        <div style={sectionStyle}>
          <p style={sectionTitle}>Event Poster</p>
          <input
            ref={posterInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePosterSelect}
            style={{ display: "none" }}
          />
          {!posterPreview ? (
            <div
              style={dropZoneBase}
              onClick={() => posterInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); e.currentTarget.style.borderColor = "var(--accent-purple)"; }}
              onDragLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; }}
              onDrop={(e) => {
                e.preventDefault();
                e.currentTarget.style.borderColor = "var(--border)";
                const file = e.dataTransfer.files[0];
                if (file && file.type.startsWith("image/")) {
                  setPosterFile(file);
                  setPosterPreview(URL.createObjectURL(file));
                }
              }}
            >
              <div style={{ fontSize: "2.5rem", marginBottom: "0.5rem", opacity: 0.5 }}>&#x1F5BC;</div>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", fontWeight: 500 }}>
                Click or drag & drop to upload poster
              </p>
              <p style={{ color: "var(--text-muted)", fontSize: "0.78rem", marginTop: "0.3rem" }}>
                JPG, PNG or WebP — max 5 MB — this will be the main event image
              </p>
            </div>
          ) : (
            <div style={{ position: "relative", borderRadius: "10px", overflow: "hidden", border: "1px solid var(--border)" }}>
              <img
                src={posterPreview}
                alt="Poster preview"
                style={{ width: "100%", height: "280px", objectFit: "cover", display: "block" }}
              />
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, background: "linear-gradient(transparent 60%, rgba(0,0,0,0.6))", pointerEvents: "none" }} />
              <div style={{ position: "absolute", bottom: "0.75rem", left: "0.75rem", right: "0.75rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: "#fff", fontSize: "0.8rem", fontWeight: 500, textShadow: "0 1px 3px rgba(0,0,0,0.5)" }}>
                  {posterFile?.name}
                </span>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button
                    type="button"
                    onClick={() => posterInputRef.current?.click()}
                    style={{ background: "rgba(255,255,255,0.2)", backdropFilter: "blur(4px)", border: "1px solid rgba(255,255,255,0.3)", borderRadius: "6px", color: "#fff", padding: "0.35rem 0.75rem", fontSize: "0.78rem", cursor: "pointer", fontWeight: 500 }}
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={removePoster}
                    style={{ background: "rgba(239,68,68,0.7)", border: "none", borderRadius: "6px", color: "#fff", padding: "0.35rem 0.75rem", fontSize: "0.78rem", cursor: "pointer", fontWeight: 500 }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Gallery upload */}
        <div style={sectionStyle}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
            <div>
              <p style={{ ...sectionTitle, marginBottom: "0.15rem" }}>Photo Gallery</p>
              <p style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                Add photos of the venue, past events, artists — shown below event description
              </p>
            </div>
            <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
              {galleryFiles.length}/10
            </span>
          </div>
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleGallerySelect}
            style={{ display: "none" }}
          />

          {/* Gallery grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: "0.75rem", marginBottom: galleryPreviews.length > 0 ? "0.75rem" : 0 }}>
            {galleryPreviews.map((preview, idx) => (
              <div
                key={idx}
                style={{
                  position: "relative",
                  borderRadius: "8px",
                  overflow: "hidden",
                  border: "1px solid var(--border)",
                  aspectRatio: "1",
                }}
              >
                <img
                  src={preview}
                  alt={`Gallery ${idx + 1}`}
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                />
                <button
                  type="button"
                  onClick={() => removeGalleryImage(idx)}
                  style={{
                    position: "absolute",
                    top: "4px",
                    right: "4px",
                    width: "22px",
                    height: "22px",
                    borderRadius: "50%",
                    background: "rgba(239,68,68,0.85)",
                    border: "none",
                    color: "#fff",
                    fontSize: "0.7rem",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    lineHeight: 1,
                  }}
                >
                  ✕
                </button>
              </div>
            ))}

            {/* Add more button */}
            {galleryFiles.length < 10 && (
              <div
                onClick={() => galleryInputRef.current?.click()}
                style={{
                  borderRadius: "8px",
                  border: "2px dashed var(--border)",
                  aspectRatio: "1",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  transition: "border-color 0.2s",
                  background: "var(--bg-secondary)",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--accent-purple)")}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
                onDragOver={(e) => { e.preventDefault(); e.currentTarget.style.borderColor = "var(--accent-purple)"; }}
                onDragLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.currentTarget.style.borderColor = "var(--border)";
                  const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith("image/"));
                  if (files.length + galleryFiles.length > 10) {
                    setError("Maximum 10 gallery images allowed");
                    return;
                  }
                  setGalleryFiles((prev) => [...prev, ...files]);
                  setGalleryPreviews((prev) => [...prev, ...files.map((f) => URL.createObjectURL(f))]);
                }}
              >
                <span style={{ fontSize: "1.5rem", color: "var(--text-muted)", marginBottom: "0.25rem" }}>+</span>
                <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>Add Photos</span>
              </div>
            )}
          </div>
        </div>

        {/* Venue Blueprint upload */}
        <div style={sectionStyle}>
          <p style={sectionTitle}>Venue Blueprint / Seating Map</p>
          <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
            Upload a layout image so buyers can visualize which ticket tier gets them what area
          </p>
          <input
            ref={blueprintInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleBlueprintSelect}
            style={{ display: "none" }}
          />
          {!blueprintPreview ? (
            <div
              style={dropZoneBase}
              onClick={() => blueprintInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); e.currentTarget.style.borderColor = "var(--accent-purple)"; }}
              onDragLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; }}
              onDrop={(e) => {
                e.preventDefault();
                e.currentTarget.style.borderColor = "var(--border)";
                const file = e.dataTransfer.files[0];
                if (file && file.type.startsWith("image/")) {
                  setBlueprintFile(file);
                  setBlueprintPreview(URL.createObjectURL(file));
                }
              }}
            >
              <div style={{ fontSize: "2.5rem", marginBottom: "0.5rem", opacity: 0.5 }}>🗺</div>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", fontWeight: 500 }}>
                Click or drag & drop to upload venue blueprint
              </p>
              <p style={{ color: "var(--text-muted)", fontSize: "0.78rem", marginTop: "0.3rem" }}>
                JPG, PNG or WebP — seating chart, floor plan, or zone map
              </p>
            </div>
          ) : (
            <div style={{ position: "relative", borderRadius: "10px", overflow: "hidden", border: "1px solid var(--border)" }}>
              <img
                src={blueprintPreview}
                alt="Blueprint preview"
                style={{ width: "100%", maxHeight: "320px", objectFit: "contain", display: "block", background: "#111" }}
              />
              <div style={{ position: "absolute", bottom: "0.75rem", right: "0.75rem", display: "flex", gap: "0.5rem" }}>
                <button
                  type="button"
                  onClick={() => blueprintInputRef.current?.click()}
                  style={{ background: "rgba(255,255,255,0.2)", backdropFilter: "blur(4px)", border: "1px solid rgba(255,255,255,0.3)", borderRadius: "6px", color: "#fff", padding: "0.35rem 0.75rem", fontSize: "0.78rem", cursor: "pointer", fontWeight: 500 }}
                >
                  Replace
                </button>
                <button
                  type="button"
                  onClick={removeBlueprint}
                  style={{ background: "rgba(239,68,68,0.7)", border: "none", borderRadius: "6px", color: "#fff", padding: "0.35rem 0.75rem", fontSize: "0.78rem", cursor: "pointer", fontWeight: 500 }}
                >
                  Remove
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Event category */}
        <div style={sectionStyle}>
          <p style={sectionTitle}>Event Category</p>
          <ChipSelect
            label="What kind of event is this?"
            options={EVENT_CATEGORIES}
            icons={CATEGORY_ICONS}
            value={category}
            onChange={setCategory}
          />
        </div>

        {/* Venue details */}
        <div style={sectionStyle}>
          <p style={sectionTitle}>Venue Details</p>
          <ChipSelect
            label="Type of location"
            options={VENUE_TYPES}
            icons={VENUE_ICONS}
            value={venueType}
            onChange={setVenueType}
          />
          <div style={{ maxWidth: "260px", marginBottom: "1.25rem" }}>
            <label style={labelStyle}>Venue Capacity (optional)</label>
            <input
              className="input-field"
              type="number"
              min="1"
              placeholder="e.g. 5000"
              value={venueCapacity}
              onChange={(e) => setVenueCapacity(e.target.value)}
            />
            <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.3rem" }}>
              Total seats / standing capacity of the venue
            </p>
          </div>
          <div>
            <label style={labelStyle}>Event Location (pin on map)</label>
            <LocationPicker value={location} onChange={setLocation} />
          </div>
        </div>

        {/* Ticket tiers */}
        <div style={sectionStyle}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
            <p style={{ ...sectionTitle, marginBottom: 0 }}>Ticket Tiers</p>
            <button className="btn-secondary" onClick={addTier} style={{ fontSize: "0.8rem", padding: "0.35rem 0.9rem" }}>+ Add Tier</button>
          </div>
          {tiers.map((tier, i) => (
            <div key={i} style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: "10px", padding: "1rem", marginBottom: "0.75rem" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 120px 120px auto", gap: "0.75rem", alignItems: "end" }}>
                <div>
                  {i === 0 && <label style={labelStyle}>Tier Name</label>}
                  <input className="input-field" placeholder="VIP / Regular / General" value={tier.name} onChange={(e) => updateTier(i, "name", e.target.value)} />
                </div>
                <div>
                  {i === 0 && <label style={labelStyle}>Price (₹)</label>}
                  <input className="input-field" type="number" min="0" placeholder="2000" value={tier.price} onChange={(e) => updateTier(i, "price", e.target.value)} />
                </div>
                <div>
                  {i === 0 && <label style={labelStyle}>Supply</label>}
                  <input className="input-field" type="number" min="1" placeholder="100" value={tier.supply} onChange={(e) => updateTier(i, "supply", e.target.value)} />
                </div>
                <div>
                  {i === 0 && <div style={{ height: "1.4rem" }} />}
                  <button
                    onClick={() => removeTier(i)}
                    disabled={tiers.length === 1}
                    style={{ background: "transparent", border: "1px solid var(--border)", borderRadius: "8px", color: "var(--text-muted)", cursor: tiers.length === 1 ? "not-allowed" : "pointer", padding: "0.6rem 0.75rem", opacity: tiers.length === 1 ? 0.4 : 1 }}
                  >
                    ✕
                  </button>
                </div>
              </div>
              <div style={{ marginTop: "0.6rem" }}>
                <label style={{ ...labelStyle, fontSize: "0.75rem" }}>Description (what this tier includes)</label>
                <textarea
                  className="input-field"
                  placeholder="e.g. Front row seating, complimentary drinks, backstage access..."
                  value={tier.description}
                  onChange={(e) => updateTier(i, "description", e.target.value)}
                  rows={2}
                  style={{ resize: "vertical", fontSize: "0.85rem" }}
                />
              </div>

              {/* Ticket Type Selector */}
              <div style={{ marginTop: "0.75rem" }}>
                <label style={{ ...labelStyle, fontSize: "0.75rem" }}>NFT Ticket Style</label>
                <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                  {TICKET_TYPE_OPTIONS.map((opt) => {
                    const active = tier.ticketType === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => updateTier(i, "ticketType", opt.value)}
                        style={{
                          padding: "0.35rem 0.85rem",
                          borderRadius: "9999px",
                          border: `1.5px solid ${active ? opt.color : "var(--border)"}`,
                          background: active ? `${opt.color}18` : "var(--bg-secondary)",
                          color: active ? opt.color : "var(--text-muted)",
                          fontSize: "0.78rem",
                          fontWeight: active ? 700 : 500,
                          cursor: "pointer",
                          transition: "all 0.15s",
                          display: "flex", alignItems: "center", gap: "0.3rem",
                        }}
                      >
                        <span style={{ fontSize: "0.85rem" }}>{opt.icon}</span>
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Visual Config Sliders */}
              <div style={{ marginTop: "0.75rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem 1rem" }}>
                {([
                  { key: "glowIntensity" as const, label: "Glow Intensity" },
                  { key: "reflectivity" as const, label: "Reflectivity" },
                  { key: "translucency" as const, label: "Translucency" },
                ] as const).map(({ key, label }) => (
                  <div key={key}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.2rem" }}>
                      <label style={{ fontSize: "0.72rem", fontWeight: 600, color: "var(--text-muted)" }}>{label}</label>
                      <span style={{ fontSize: "0.7rem", fontWeight: 700, color: TICKET_TYPE_OPTIONS.find(o => o.value === tier.ticketType)?.color || "var(--text-secondary)" }}>
                        {tier.visual[key]}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0} max={100}
                      value={tier.visual[key]}
                      onChange={(e) => updateTierVisual(i, key, Number(e.target.value))}
                      style={{ width: "100%", accentColor: TICKET_TYPE_OPTIONS.find(o => o.value === tier.ticketType)?.color || "#ffd700" }}
                    />
                  </div>
                ))}
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", paddingTop: "0.3rem" }}>
                  <label style={{ fontSize: "0.72rem", fontWeight: 600, color: "var(--text-muted)" }}>Smoke Effect</label>
                  <button
                    type="button"
                    onClick={() => updateTierVisual(i, "smokeEnabled", !tier.visual.smokeEnabled)}
                    style={{
                      width: "38px", height: "20px", borderRadius: "10px", border: "none", cursor: "pointer",
                      background: tier.visual.smokeEnabled ? (TICKET_TYPE_OPTIONS.find(o => o.value === tier.ticketType)?.color || "#ffd700") : "var(--border)",
                      position: "relative", transition: "background 0.2s",
                    }}
                  >
                    <div style={{
                      width: "16px", height: "16px", borderRadius: "50%", background: "#fff",
                      position: "absolute", top: "2px",
                      left: tier.visual.smokeEnabled ? "20px" : "2px",
                      transition: "left 0.2s",
                    }} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pricing rules */}
        <div style={sectionStyle}>
          <p style={sectionTitle}>Resale & Royalty Rules</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div>
              <label style={labelStyle}>Resale Price Cap (×)</label>
              <input className="input-field" type="number" min="1" step="0.1" value={resaleCap} onChange={(e) => setResaleCap(e.target.value)} />
              <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.3rem" }}>Max resale = original × {resaleCap || "?"}×</p>
            </div>
            <div>
              <label style={labelStyle}>Royalty %</label>
              <input className="input-field" type="number" min="0" max="100" value={royalty} onChange={(e) => setRoyalty(e.target.value)} />
              <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.3rem" }}>You receive {royalty || 0}% of every resale price</p>
            </div>
          </div>
        </div>

        {/* Step progress */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.25rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
            <div style={{ width: "28px", height: "28px", borderRadius: "50%", background: "var(--accent-purple)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.78rem", fontWeight: 700 }}>1</div>
            <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--text-primary)" }}>Basic Info</span>
          </div>
          <div style={{ flex: 1, height: "2px", background: hasExtraInfo ? "var(--accent-purple)" : "var(--border)", borderRadius: "1px", transition: "background 0.3s" }} />
          <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
            <div style={{ width: "28px", height: "28px", borderRadius: "50%", background: hasExtraInfo ? "var(--accent-purple)" : "var(--border)", color: hasExtraInfo ? "#fff" : "var(--text-muted)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.78rem", fontWeight: 700, transition: "all 0.3s" }}>2</div>
            <span style={{ fontSize: "0.82rem", fontWeight: hasExtraInfo ? 600 : 500, color: hasExtraInfo ? "var(--text-primary)" : "var(--text-muted)" }}>Details & Policies</span>
          </div>
        </div>

        {/* Actions */}
        {hasExtraInfo ? (
          <>
            {/* Edit details link */}
            <div
              onClick={() => {
                sessionStorage.setItem("event_draft", JSON.stringify({
                  title, description, eventDate, eventTime, venue, category, venueType, venueCapacity, resaleCap, royalty, tiers, location,
                }));
                router.push("/organizer/new/details");
              }}
              style={{ textAlign: "center", marginBottom: "1rem", cursor: "pointer" }}
            >
              <span style={{ fontSize: "0.82rem", color: "var(--accent-purple)", fontWeight: 500 }}>
                Edit event details & policies
              </span>
            </div>

            <div style={{ display: "flex", gap: "1rem", justifyContent: "space-between", alignItems: "center" }}>
              <button className="btn-secondary" onClick={() => router.back()}>Cancel</button>
              <button className="btn-primary" onClick={handleSubmit} disabled={loading} style={{ padding: "0.7rem 2.5rem", fontSize: "0.95rem" }}>
                {loading ? "Creating…" : "Create Event"}
              </button>
            </div>
          </>
        ) : (
          <div style={{ display: "flex", gap: "1rem", justifyContent: "space-between", alignItems: "center" }}>
            <button className="btn-secondary" onClick={() => router.back()}>Cancel</button>
            <button
              className="btn-primary"
              onClick={() => {
                setError("");
                if (!title || !eventDate || !eventTime || !venue) { setError("Title, date, time, and venue are required"); return; }
                const invalidTier = tiers.find((t) => !t.name || !t.price || !t.supply);
                if (invalidTier) { setError("All tier fields (name, price, supply) are required"); return; }
                sessionStorage.setItem("event_draft", JSON.stringify({
                  title, description, eventDate, eventTime, venue, category, venueType, venueCapacity, resaleCap, royalty, tiers, location,
                }));
                router.push("/organizer/new/details");
              }}
              style={{ padding: "0.7rem 2.5rem" }}
            >
              Next Step
            </button>
          </div>
        )}
      </div>
    </AuthGuard>
  );
}
