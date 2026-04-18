"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

type Location = { lat: number; lng: number; address: string };

export default function LocationPicker({
  value,
  onChange,
}: {
  value: Location | null;
  onChange: (loc: Location) => void;
}) {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [reverseGeocoding, setReverseGeocoding] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  // Reverse geocode center of map
  const reverseGeocode = useCallback(
    async (lat: number, lng: number) => {
      setReverseGeocoding(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
        );
        const data = await res.json();
        onChange({ lat, lng, address: data.display_name || "" });
      } catch {
        onChange({ lat, lng, address: "" });
      } finally {
        setReverseGeocoding(false);
      }
    },
    [onChange]
  );

  // Initialize map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const startLat = value?.lat ?? 20.5937;
    const startLng = value?.lng ?? 78.9629;
    const startZoom = value ? 16 : 5;

    const map = L.map(containerRef.current, {
      center: [startLat, startLng],
      zoom: startZoom,
      zoomControl: false,
    });

    // Zoom control on right side
    L.control.zoom({ position: "bottomright" }).addTo(map);

    // OpenStreetMap France — shows POIs, restaurants, stadiums, theaters, shops at high zoom
    L.tileLayer(
      "https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png",
      {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> contributors, Tiles: <a href="https://www.hotosm.org/">HOT</a>',
        maxZoom: 20,
      }
    ).addTo(map);

    // Reverse geocode on map move end (Zomato-style: drag map, pin stays center)
    map.on("moveend", () => {
      const center = map.getCenter();
      reverseGeocode(center.lat, center.lng);
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Live autocomplete — debounced search as user types
  const handleInputChange = (val: string) => {
    setQuery(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (val.trim().length < 3) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(val)}&limit=6&addressdetails=1&countrycodes=in`
        );
        const data = await res.json();
        setSuggestions(data);
        setShowSuggestions(data.length > 0);
      } catch {
        setSuggestions([]);
      } finally {
        setSearching(false);
      }
    }, 300);
  };

  const selectSuggestion = (r: any) => {
    const lat = parseFloat(r.lat);
    const lng = parseFloat(r.lon);
    if (mapRef.current) {
      mapRef.current.setView([lat, lng], 17, { animate: true });
    }
    onChange({ lat, lng, address: r.display_name || "" });
    setQuery(r.display_name?.split(",").slice(0, 2).join(",") || "");
    setSuggestions([]);
    setShowSuggestions(false);
  };

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Extract short name from address
  const shortName = value?.address?.split(",")[0] || "";
  const restAddress = value?.address?.split(",").slice(1, 3).join(",").trim() || "";

  return (
    <div>
      {/* Search bar with autocomplete */}
      <div style={{ position: "relative", marginBottom: "0.75rem" }}>
        <div style={{ position: "relative" }}>
          <span
            style={{
              position: "absolute",
              left: "0.85rem",
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--text-muted)",
              fontSize: "1rem",
              pointerEvents: "none",
            }}
          >
            &#x1F50D;
          </span>
          <input
            ref={inputRef}
            className="input-field"
            placeholder="Search for area, street, landmark..."
            value={query}
            onChange={(e) => handleInputChange(e.target.value)}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
            style={{ paddingLeft: "2.5rem", fontSize: "0.9rem" }}
          />
          {searching && (
            <span
              style={{
                position: "absolute",
                right: "0.85rem",
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--text-muted)",
                fontSize: "0.8rem",
              }}
            >
              searching...
            </span>
          )}
        </div>

        {/* Suggestions dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <div
            ref={suggestionsRef}
            style={{
              position: "absolute",
              top: "100%",
              left: 0,
              right: 0,
              zIndex: 1000,
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
              borderTop: "none",
              borderRadius: "0 0 10px 10px",
              maxHeight: "260px",
              overflowY: "auto",
              boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
            }}
          >
            {suggestions.map((r, i) => {
              const parts = (r.display_name || "").split(",");
              const primary = parts[0];
              const secondary = parts.slice(1, 3).join(",").trim();
              const typeLabel =
                r.type?.replace(/_/g, " ") || r.class?.replace(/_/g, " ") || "";

              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => selectSuggestion(r)}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "0.75rem",
                    width: "100%",
                    textAlign: "left",
                    padding: "0.75rem 1rem",
                    background: "transparent",
                    border: "none",
                    borderBottom:
                      i < suggestions.length - 1
                        ? "1px solid var(--border)"
                        : "none",
                    color: "var(--text-primary)",
                    cursor: "pointer",
                    transition: "background 0.1s",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "var(--bg-secondary)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "transparent")
                  }
                >
                  <span
                    style={{
                      fontSize: "1.1rem",
                      marginTop: "0.1rem",
                      flexShrink: 0,
                    }}
                  >
                    &#x1F4CD;
                  </span>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <p
                      style={{
                        fontSize: "0.88rem",
                        fontWeight: 600,
                        color: "var(--text-primary)",
                        marginBottom: "0.15rem",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {primary}
                    </p>
                    <p
                      style={{
                        fontSize: "0.78rem",
                        color: "var(--text-muted)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {secondary}
                    </p>
                    {typeLabel && (
                      <span
                        style={{
                          fontSize: "0.68rem",
                          color: "var(--accent-purple)",
                          background: "rgba(124,58,237,0.1)",
                          padding: "0.1rem 0.45rem",
                          borderRadius: "4px",
                          marginTop: "0.25rem",
                          display: "inline-block",
                          textTransform: "capitalize",
                        }}
                      >
                        {typeLabel}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Map with fixed center pin */}
      <div style={{ position: "relative" }}>
        <div
          ref={containerRef}
          style={{
            height: "380px",
            borderRadius: "12px",
            border: "1px solid var(--border)",
            overflow: "hidden",
          }}
        />

        {/* Fixed center pin (Zomato-style — always in the middle) */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -100%)",
            zIndex: 1000,
            pointerEvents: "none",
            filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.4))",
            transition: "transform 0.15s",
          }}
        >
          <svg
            width="40"
            height="52"
            viewBox="0 0 40 52"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M20 0C8.954 0 0 8.954 0 20c0 15 20 32 20 32s20-17 20-32C40 8.954 31.046 0 20 0z"
              fill="#7c3aed"
            />
            <circle cx="20" cy="20" r="8" fill="white" />
            <circle cx="20" cy="20" r="4" fill="#7c3aed" />
          </svg>
        </div>

        {/* Pin shadow dot on ground */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, 2px)",
            width: "10px",
            height: "4px",
            background: "rgba(0,0,0,0.25)",
            borderRadius: "50%",
            zIndex: 999,
            pointerEvents: "none",
          }}
        />

        {/* Geocoding indicator */}
        {reverseGeocoding && (
          <div
            style={{
              position: "absolute",
              top: "12px",
              left: "50%",
              transform: "translateX(-50%)",
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
              borderRadius: "8px",
              padding: "0.4rem 0.85rem",
              fontSize: "0.78rem",
              color: "var(--text-secondary)",
              zIndex: 1000,
              boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
            }}
          >
            Finding address...
          </div>
        )}

        {/* "Drag to adjust" hint */}
        {!value && (
          <div
            style={{
              position: "absolute",
              bottom: "12px",
              left: "50%",
              transform: "translateX(-50%)",
              background: "rgba(0,0,0,0.7)",
              borderRadius: "20px",
              padding: "0.4rem 1rem",
              fontSize: "0.78rem",
              color: "#fff",
              zIndex: 1000,
              whiteSpace: "nowrap",
            }}
          >
            Move the map to place the pin
          </div>
        )}
      </div>

      {/* Selected location card */}
      {value && (
        <div
          style={{
            marginTop: "0.75rem",
            padding: "0.85rem 1rem",
            background: "var(--bg-secondary)",
            border: "1px solid var(--border)",
            borderRadius: "10px",
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
          }}
        >
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "8px",
              background: "rgba(124,58,237,0.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              fontSize: "1.1rem",
            }}
          >
            &#x1F4CD;
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p
              style={{
                fontSize: "0.9rem",
                color: "var(--text-primary)",
                fontWeight: 600,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {shortName || "Pinned Location"}
            </p>
            <p
              style={{
                fontSize: "0.78rem",
                color: "var(--text-muted)",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {restAddress ||
                `${value.lat.toFixed(5)}, ${value.lng.toFixed(5)}`}
            </p>
          </div>
          <a
            href={`https://www.google.com/maps?q=${value.lat},${value.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: "#fff",
              background:
                "linear-gradient(135deg, var(--accent-purple), var(--accent-blue))",
              padding: "0.45rem 0.9rem",
              borderRadius: "8px",
              fontSize: "0.78rem",
              whiteSpace: "nowrap",
              textDecoration: "none",
              fontWeight: 600,
              flexShrink: 0,
            }}
          >
            Open in Maps
          </a>
        </div>
      )}
    </div>
  );
}
