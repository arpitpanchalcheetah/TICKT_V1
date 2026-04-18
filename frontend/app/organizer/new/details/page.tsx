"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AuthGuard from "../../../../components/AuthGuard";

const labelStyle: React.CSSProperties = {
  display: "block", fontSize: "0.8rem", fontWeight: 600,
  color: "var(--text-secondary)", marginBottom: "0.4rem",
};
const sectionStyle: React.CSSProperties = {
  background: "var(--bg-card)", border: "1px solid var(--border)",
  borderRadius: "12px", padding: "1.75rem", marginBottom: "1.25rem",
};
const sectionTitle: React.CSSProperties = {
  fontSize: "0.95rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.25rem",
};
const sectionDesc: React.CSSProperties = {
  fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: "1.25rem",
};
const gridRow: React.CSSProperties = {
  display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem",
};
const grid3: React.CSSProperties = {
  display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1rem", marginBottom: "1rem",
};

// ─── Reusable toggle chip ───
function Toggle({ label, value, onChange, icon }: { label: string; value: boolean; onChange: (v: boolean) => void; icon?: string }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      style={{
        display: "flex", alignItems: "center", gap: "0.5rem",
        padding: "0.55rem 1rem", borderRadius: "10px",
        border: `1px solid ${value ? "var(--accent-purple)" : "var(--border)"}`,
        background: value ? "rgba(124,58,237,0.12)" : "var(--bg-secondary)",
        color: value ? "#a78bfa" : "var(--text-secondary)",
        fontSize: "0.84rem", fontWeight: value ? 600 : 400,
        cursor: "pointer", transition: "all 0.15s", width: "100%",
        textAlign: "left",
      }}
    >
      {icon && <span style={{ fontSize: "1rem" }}>{icon}</span>}
      <span style={{ flex: 1 }}>{label}</span>
      <span style={{ fontSize: "0.75rem", opacity: 0.7 }}>{value ? "Yes" : "No"}</span>
    </button>
  );
}

// ─── Select chips (single value) ───
function ChipRow({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
      {options.map((opt) => {
        const sel = value === opt;
        return (
          <button
            key={opt} type="button" onClick={() => onChange(opt)}
            style={{
              padding: "0.35rem 0.85rem", borderRadius: "9999px",
              border: `1px solid ${sel ? "var(--accent-purple)" : "var(--border)"}`,
              background: sel ? "rgba(124,58,237,0.15)" : "var(--bg-secondary)",
              color: sel ? "#a78bfa" : "var(--text-secondary)",
              fontSize: "0.8rem", fontWeight: sel ? 600 : 400,
              cursor: "pointer", transition: "all 0.15s",
            }}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}

const LANGUAGES = ["English", "Hindi", "Marathi", "Tamil", "Telugu", "Kannada", "Bengali", "Gujarati", "Punjabi", "Malayalam", "Urdu"];
const BANNED_ITEMS_PRESETS = [
  "Weapons & Sharp Objects", "Glass Bottles", "Outside Food & Drinks",
  "Alcohol", "Drugs & Narcotics", "Firecrackers & Fireworks",
  "Professional Cameras", "Drones", "Selfie Sticks", "Laser Pointers",
  "Large Bags & Backpacks", "Helmets", "Umbrellas", "Pets",
];

export default function EventDetailsPage() {
  const router = useRouter();

  // ── Duration ──
  const [durationType, setDurationType] = useState<"fixed" | "range">("fixed");
  const [durationHours, setDurationHours] = useState("2");
  const [durationMinutes, setDurationMinutes] = useState("0");
  const [endTime, setEndTime] = useState("");

  // ── Age & Rating ──
  const [minAge, setMinAge] = useState("3");
  const [idRequired, setIdRequired] = useState(false);
  const [eventRating, setEventRating] = useState("All Ages");

  // ── Languages ──
  const [languages, setLanguages] = useState<string[]>([]);

  // ── Amenities ──
  const [petsAllowed, setPetsAllowed] = useState(false);
  const [washrooms, setWashrooms] = useState(true);
  const [parking, setParking] = useState("None");
  const [foodBeverages, setFoodBeverages] = useState("Not Available");
  const [alcohol, setAlcohol] = useState(false);
  const [wheelchairAccessible, setWheelchairAccessible] = useState(false);
  const [wifi, setWifi] = useState(false);
  const [firstAid, setFirstAid] = useState(false);
  const [cloakroom, setCloakroom] = useState(false);
  const [chargingStation, setChargingStation] = useState(false);
  const [atm, setAtm] = useState(false);
  const [smokingZone, setSmokingZone] = useState(false);

  // ── Rules ──
  const [photographyAllowed, setPhotographyAllowed] = useState("Allowed");
  const [reEntryAllowed, setReEntryAllowed] = useState(false);
  const [outsideFoodAllowed, setOutsideFoodAllowed] = useState(false);
  const [dressCode, setDressCode] = useState("None");
  const [seatingType, setSeatingType] = useState("First Come First Serve");
  const [specialInstructions, setSpecialInstructions] = useState("");

  // ── Contact ──
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [instagram, setInstagram] = useState("");
  const [twitter, setTwitter] = useState("");

  // ── Safety ──
  const [covidProtocol, setCovidProtocol] = useState(false);
  const [securityCheck, setSecurityCheck] = useState(true);
  const [emergencyExits, setEmergencyExits] = useState(true);
  const [cctv, setCctv] = useState(false);

  // ── Banned Items ──
  const [bannedItems, setBannedItems] = useState<string[]>([]);
  const [customBannedItem, setCustomBannedItem] = useState("");

  // Load existing extra info from sessionStorage
  useEffect(() => {
    const saved = sessionStorage.getItem("event_extra_info");
    if (!saved) return;
    try {
      const d = JSON.parse(saved);
      if (d.duration?.type) setDurationType(d.duration.type);
      if (d.duration?.hours != null) setDurationHours(String(d.duration.hours));
      if (d.duration?.minutes != null) setDurationMinutes(String(d.duration.minutes));
      if (d.duration?.endTime) setEndTime(d.duration.endTime);
      if (d.agePolicy?.minAge != null) setMinAge(String(d.agePolicy.minAge));
      if (d.agePolicy?.idRequired != null) setIdRequired(d.agePolicy.idRequired);
      if (d.eventRating) setEventRating(d.eventRating);
      if (d.languages) setLanguages(d.languages);
      if (d.amenities) {
        const a = d.amenities;
        if (a.petsAllowed != null) setPetsAllowed(a.petsAllowed);
        if (a.washrooms != null) setWashrooms(a.washrooms);
        if (a.parking) setParking(a.parking);
        if (a.foodBeverages) setFoodBeverages(a.foodBeverages);
        if (a.alcohol != null) setAlcohol(a.alcohol);
        if (a.wheelchairAccessible != null) setWheelchairAccessible(a.wheelchairAccessible);
        if (a.wifi != null) setWifi(a.wifi);
        if (a.firstAid != null) setFirstAid(a.firstAid);
        if (a.cloakroom != null) setCloakroom(a.cloakroom);
        if (a.chargingStation != null) setChargingStation(a.chargingStation);
        if (a.atm != null) setAtm(a.atm);
        if (a.smokingZone != null) setSmokingZone(a.smokingZone);
      }
      if (d.rules) {
        const r = d.rules;
        if (r.photographyAllowed) setPhotographyAllowed(r.photographyAllowed);
        if (r.reEntryAllowed != null) setReEntryAllowed(r.reEntryAllowed);
        if (r.outsideFoodAllowed != null) setOutsideFoodAllowed(r.outsideFoodAllowed);
        if (r.dressCode) setDressCode(r.dressCode);
        if (r.seatingType) setSeatingType(r.seatingType);
        if (r.specialInstructions) setSpecialInstructions(r.specialInstructions);
      }
      if (d.contact) {
        if (d.contact.phone) setPhone(d.contact.phone);
        if (d.contact.email) setEmail(d.contact.email);
        if (d.contact.website) setWebsite(d.contact.website);
        if (d.contact.instagram) setInstagram(d.contact.instagram);
        if (d.contact.twitter) setTwitter(d.contact.twitter);
      }
      if (d.safety) {
        if (d.safety.covidProtocol != null) setCovidProtocol(d.safety.covidProtocol);
        if (d.safety.securityCheck != null) setSecurityCheck(d.safety.securityCheck);
        if (d.safety.emergencyExits != null) setEmergencyExits(d.safety.emergencyExits);
        if (d.safety.cctv != null) setCctv(d.safety.cctv);
      }
      if (d.bannedItems) setBannedItems(d.bannedItems);
    } catch {}
  }, []);

  const handleSave = () => {
    const data: Record<string, any> = {
      duration: {
        type: durationType,
        hours: durationType === "fixed" ? Number(durationHours) : null,
        minutes: durationType === "fixed" ? Number(durationMinutes) : null,
        endTime: durationType === "range" ? endTime : null,
      },
      agePolicy: { minAge: Number(minAge), idRequired },
      eventRating,
      languages,
      amenities: {
        petsAllowed, washrooms, parking, foodBeverages, alcohol,
        wheelchairAccessible, wifi, firstAid, cloakroom, chargingStation, atm, smokingZone,
      },
      rules: {
        photographyAllowed, reEntryAllowed, outsideFoodAllowed,
        dressCode, seatingType, specialInstructions,
      },
      contact: { phone, email, website, instagram, twitter },
      safety: { covidProtocol, securityCheck, emergencyExits, cctv },
      bannedItems,
    };
    sessionStorage.setItem("event_extra_info", JSON.stringify(data));
    router.push("/organizer/new");
  };

  const toggleLanguage = (lang: string) => {
    setLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    );
  };

  const toggleBannedItem = (item: string) => {
    setBannedItems((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const addCustomBannedItem = () => {
    const trimmed = customBannedItem.trim();
    if (trimmed && !bannedItems.includes(trimmed)) {
      setBannedItems((prev) => [...prev, trimmed]);
      setCustomBannedItem("");
    }
  };

  return (
    <AuthGuard>
      <div className="page-container" style={{ maxWidth: "720px" }}>
        <button
          onClick={() => router.push("/organizer/new")}
          style={{ background: "none", border: "none", color: "var(--text-secondary)", cursor: "pointer", fontSize: "0.875rem", marginBottom: "1.25rem", padding: 0 }}
        >
          ← Back to Event Form
        </button>

        {/* Step progress */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
            <div style={{ width: "28px", height: "28px", borderRadius: "50%", background: "var(--accent-purple)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.78rem", fontWeight: 700 }}>&#10003;</div>
            <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--text-primary)" }}>Basic Info</span>
          </div>
          <div style={{ flex: 1, height: "2px", background: "var(--accent-purple)", borderRadius: "1px" }} />
          <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
            <div style={{ width: "28px", height: "28px", borderRadius: "50%", background: "var(--accent-purple)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.78rem", fontWeight: 700 }}>2</div>
            <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--text-primary)" }}>Details & Policies</span>
          </div>
        </div>

        <h1 className="page-title" style={{ marginBottom: "0.25rem" }}>Event Details & Policies</h1>

        {/* Recommendation */}
        <div style={{ background: "rgba(59,130,246,0.08)", border: "1px solid rgba(59,130,246,0.25)", borderRadius: "10px", padding: "0.85rem 1rem", marginBottom: "1.75rem", display: "flex", gap: "0.6rem", alignItems: "flex-start" }}>
          <span style={{ fontSize: "1rem", flexShrink: 0, marginTop: "1px" }}>&#x1F4A1;</span>
          <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>
            <strong style={{ color: "var(--text-primary)" }}>Completing this section is highly recommended.</strong> Events with detailed info like amenities, rules, and safety measures see significantly higher ticket sales and fewer support queries from attendees.
          </p>
        </div>

        {/* ═══════ Duration ═══════ */}
        <div style={sectionStyle}>
          <p style={sectionTitle}>Event Duration</p>
          <p style={sectionDesc}>How long will the event last?</p>

          <div style={{ marginBottom: "1rem" }}>
            <ChipRow options={["fixed", "range"]} value={durationType} onChange={(v) => setDurationType(v as "fixed" | "range")} />
          </div>

          {durationType === "fixed" ? (
            <div style={{ display: "flex", gap: "0.75rem", alignItems: "end" }}>
              <div>
                <label style={labelStyle}>Hours</label>
                <input className="input-field" type="number" min="0" max="72" value={durationHours} onChange={(e) => setDurationHours(e.target.value)} style={{ width: "90px" }} />
              </div>
              <div>
                <label style={labelStyle}>Minutes</label>
                <input className="input-field" type="number" min="0" max="59" value={durationMinutes} onChange={(e) => setDurationMinutes(e.target.value)} style={{ width: "90px" }} />
              </div>
              <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", paddingBottom: "0.7rem" }}>
                = {durationHours || 0}h {durationMinutes || 0}m
              </p>
            </div>
          ) : (
            <div>
              <label style={labelStyle}>Event End Time</label>
              <input className="input-field" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} style={{ maxWidth: "200px" }} />
              <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.3rem" }}>
                Start time is set in the main form
              </p>
            </div>
          )}
        </div>

        {/* ═══════ Age & Rating ═══════ */}
        <div style={sectionStyle}>
          <p style={sectionTitle}>Age Policy & Rating</p>
          <p style={sectionDesc}>Set age restrictions and content rating for the event</p>

          <div style={gridRow}>
            <div>
              <label style={labelStyle}>Minimum Age for Entry</label>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <input className="input-field" type="number" min="0" max="99" value={minAge} onChange={(e) => setMinAge(e.target.value)} style={{ width: "80px" }} />
                <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>years</span>
              </div>
              <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: "0.3rem" }}>
                Children below this age need a ticket (default: 3)
              </p>
            </div>
            <div>
              <label style={labelStyle}>ID Required at Entry</label>
              <Toggle label="Government ID check" value={idRequired} onChange={setIdRequired} icon="&#x1F4CB;" />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Event Rating</label>
            <ChipRow
              options={["All Ages", "Kids Friendly", "7+", "12+", "16+", "18+ Adults Only"]}
              value={eventRating}
              onChange={setEventRating}
            />
          </div>
        </div>

        {/* ═══════ Languages ═══════ */}
        <div style={sectionStyle}>
          <p style={sectionTitle}>Languages</p>
          <p style={sectionDesc}>What languages will be used during the event?</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
            {LANGUAGES.map((lang) => {
              const sel = languages.includes(lang);
              return (
                <button
                  key={lang} type="button" onClick={() => toggleLanguage(lang)}
                  style={{
                    padding: "0.35rem 0.85rem", borderRadius: "9999px",
                    border: `1px solid ${sel ? "var(--accent-purple)" : "var(--border)"}`,
                    background: sel ? "rgba(124,58,237,0.15)" : "var(--bg-secondary)",
                    color: sel ? "#a78bfa" : "var(--text-secondary)",
                    fontSize: "0.8rem", fontWeight: sel ? 600 : 400,
                    cursor: "pointer",
                  }}
                >
                  {lang}
                </button>
              );
            })}
          </div>
        </div>

        {/* ═══════ Amenities ═══════ */}
        <div style={sectionStyle}>
          <p style={sectionTitle}>Amenities & Facilities</p>
          <p style={sectionDesc}>What facilities are available at the venue?</p>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem", marginBottom: "1.25rem" }}>
            <Toggle label="Washrooms" value={washrooms} onChange={setWashrooms} icon="&#x1F6BB;" />
            <Toggle label="Pets Allowed" value={petsAllowed} onChange={setPetsAllowed} icon="&#x1F43E;" />
            <Toggle label="Wheelchair Accessible" value={wheelchairAccessible} onChange={setWheelchairAccessible} icon="&#x267F;" />
            <Toggle label="Wi-Fi" value={wifi} onChange={setWifi} icon="&#x1F4F6;" />
            <Toggle label="First Aid / Medical" value={firstAid} onChange={setFirstAid} icon="&#x1FA7A;" />
            <Toggle label="Cloakroom / Bag Storage" value={cloakroom} onChange={setCloakroom} icon="&#x1F45C;" />
            <Toggle label="Charging Stations" value={chargingStation} onChange={setChargingStation} icon="&#x1F50C;" />
            <Toggle label="ATM Nearby" value={atm} onChange={setAtm} icon="&#x1F3E7;" />
            <Toggle label="Smoking Zone" value={smokingZone} onChange={setSmokingZone} icon="&#x1F6AC;" />
            <Toggle label="Alcohol Served" value={alcohol} onChange={setAlcohol} icon="&#x1F37B;" />
          </div>

          <div style={gridRow}>
            <div>
              <label style={labelStyle}>Parking</label>
              <ChipRow options={["None", "Free", "Paid"]} value={parking} onChange={setParking} />
            </div>
            <div>
              <label style={labelStyle}>Food & Beverages</label>
              <ChipRow options={["Not Available", "Available", "Included in Ticket"]} value={foodBeverages} onChange={setFoodBeverages} />
            </div>
          </div>
        </div>

        {/* ═══════ Rules & Policies ═══════ */}
        <div style={sectionStyle}>
          <p style={sectionTitle}>Rules & Policies</p>
          <p style={sectionDesc}>Event rules that attendees should know about</p>

          <div style={gridRow}>
            <div>
              <label style={labelStyle}>Photography / Videography</label>
              <ChipRow options={["Allowed", "No Flash", "Not Allowed"]} value={photographyAllowed} onChange={setPhotographyAllowed} />
            </div>
            <div>
              <label style={labelStyle}>Seating Arrangement</label>
              <ChipRow options={["Assigned", "First Come First Serve", "Standing Only", "Mixed"]} value={seatingType} onChange={setSeatingType} />
            </div>
          </div>

          <div style={gridRow}>
            <div>
              <label style={labelStyle}>Dress Code</label>
              <ChipRow options={["None", "Casual", "Smart Casual", "Formal", "Theme Based", "Traditional"]} value={dressCode} onChange={setDressCode} />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem", marginBottom: "1.25rem" }}>
            <Toggle label="Re-entry Allowed" value={reEntryAllowed} onChange={setReEntryAllowed} icon="&#x1F6AA;" />
            <Toggle label="Outside Food Allowed" value={outsideFoodAllowed} onChange={setOutsideFoodAllowed} icon="&#x1F37D;" />
          </div>

          <div>
            <label style={labelStyle}>Special Instructions / Terms</label>
            <textarea
              className="input-field"
              placeholder="Any special instructions for attendees... (e.g. 'Arrive 30 mins early for security check', 'Carry a printed copy of your ticket')"
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              rows={3}
              style={{ resize: "vertical" }}
            />
          </div>
        </div>

        {/* ═══════ Banned Items ═══════ */}
        <div style={sectionStyle}>
          <p style={sectionTitle}>Prohibited / Banned Items</p>
          <p style={sectionDesc}>Select items that are not allowed inside the venue</p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "1rem" }}>
            {BANNED_ITEMS_PRESETS.map((item) => {
              const sel = bannedItems.includes(item);
              return (
                <button
                  key={item} type="button" onClick={() => toggleBannedItem(item)}
                  style={{
                    padding: "0.35rem 0.85rem", borderRadius: "9999px",
                    border: `1px solid ${sel ? "var(--red)" : "var(--border)"}`,
                    background: sel ? "rgba(239,68,68,0.12)" : "var(--bg-secondary)",
                    color: sel ? "var(--red)" : "var(--text-secondary)",
                    fontSize: "0.8rem", fontWeight: sel ? 600 : 400,
                    cursor: "pointer",
                  }}
                >
                  {sel ? "✕ " : ""}{item}
                </button>
              );
            })}
          </div>

          {/* Custom items */}
          {bannedItems.filter((i) => !BANNED_ITEMS_PRESETS.includes(i)).length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "0.75rem" }}>
              {bannedItems.filter((i) => !BANNED_ITEMS_PRESETS.includes(i)).map((item) => (
                <span
                  key={item}
                  style={{
                    padding: "0.3rem 0.75rem", borderRadius: "9999px",
                    background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)",
                    color: "var(--red)", fontSize: "0.8rem", fontWeight: 600,
                    display: "flex", alignItems: "center", gap: "0.35rem",
                  }}
                >
                  {item}
                  <button
                    type="button"
                    onClick={() => setBannedItems((prev) => prev.filter((i) => i !== item))}
                    style={{ background: "none", border: "none", color: "var(--red)", cursor: "pointer", fontSize: "0.75rem", padding: 0 }}
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
          )}

          <div style={{ display: "flex", gap: "0.5rem" }}>
            <input
              className="input-field"
              placeholder="Add custom banned item..."
              value={customBannedItem}
              onChange={(e) => setCustomBannedItem(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addCustomBannedItem()}
              style={{ flex: 1 }}
            />
            <button type="button" className="btn-secondary" onClick={addCustomBannedItem} style={{ fontSize: "0.82rem", padding: "0.4rem 0.9rem" }}>
              Add
            </button>
          </div>
        </div>

        {/* ═══════ Safety & Security ═══════ */}
        <div style={sectionStyle}>
          <p style={sectionTitle}>Safety & Security</p>
          <p style={sectionDesc}>Safety measures in place at the venue</p>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem" }}>
            <Toggle label="Security Check at Entry" value={securityCheck} onChange={setSecurityCheck} icon="&#x1F6E1;" />
            <Toggle label="Emergency Exits Marked" value={emergencyExits} onChange={setEmergencyExits} icon="&#x1F6A8;" />
            <Toggle label="CCTV Surveillance" value={cctv} onChange={setCctv} icon="&#x1F4F9;" />
            <Toggle label="COVID-19 Protocols" value={covidProtocol} onChange={setCovidProtocol} icon="&#x1F637;" />
          </div>
        </div>

        {/* ═══════ Contact ═══════ */}
        <div style={sectionStyle}>
          <p style={sectionTitle}>Organizer Contact</p>
          <p style={sectionDesc}>Share contact details so attendees can reach you</p>

          <div style={gridRow}>
            <div>
              <label style={labelStyle}>Phone Number</label>
              <input className="input-field" type="tel" placeholder="+91 98765 43210" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Email</label>
              <input className="input-field" type="email" placeholder="events@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </div>
          <div style={grid3}>
            <div>
              <label style={labelStyle}>Website</label>
              <input className="input-field" placeholder="https://..." value={website} onChange={(e) => setWebsite(e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Instagram</label>
              <input className="input-field" placeholder="@handle" value={instagram} onChange={(e) => setInstagram(e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Twitter / X</label>
              <input className="input-field" placeholder="@handle" value={twitter} onChange={(e) => setTwitter(e.target.value)} />
            </div>
          </div>
        </div>

        {/* ═══════ Save ═══════ */}
        <div style={{ display: "flex", gap: "1rem", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
          <button className="btn-secondary" onClick={() => router.push("/organizer/new")}>
            Back
          </button>
          <button className="btn-primary" onClick={handleSave} style={{ padding: "0.7rem 2.5rem", fontSize: "0.95rem" }}>
            Save & Review
          </button>
        </div>
      </div>
    </AuthGuard>
  );
}
