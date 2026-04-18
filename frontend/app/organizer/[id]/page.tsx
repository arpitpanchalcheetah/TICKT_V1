"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../../lib/api";
import AuthGuard from "../../../components/AuthGuard";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { getStoredRole } from "../../../lib/auth";

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [cancelling, setCancelling] = useState(false);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const role = typeof window !== "undefined" ? getStoredRole() : null;

  const { data: event, isLoading: eventLoading } = useQuery({
    queryKey: ["event", id],
    queryFn: async () => {
      const res = await api.get("/events", { params: { search: "" } });
      // find this event from the list
      const list: any[] = res.data;
      return list.find((e) => e._id === id) ?? null;
    },
  });

  const { data: sales, isLoading: salesLoading } = useQuery({
    queryKey: ["eventSales", id],
    queryFn: async () => {
      const res = await api.get(`/events/${id}/sales`);
      return res.data;
    },
  });

  const showToast = (msg: string, ok: boolean) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3500);
  };

  const handleCancel = async () => {
    if (!confirm("Cancel this event? All valid tickets will be marked for refund.")) return;
    setCancelling(true);
    try {
      await api.post(`/events/${id}/cancel`);
      showToast("Event cancelled — refunds initiated", true);
      queryClient.invalidateQueries({ queryKey: ["event", id] });
      queryClient.invalidateQueries({ queryKey: ["myEvents"] });
    } catch (err: any) {
      showToast(err.response?.data?.error || "Failed to cancel event", false);
    } finally {
      setCancelling(false);
    }
  };

  if (eventLoading) return <AuthGuard><div style={{ color: "var(--text-secondary)", textAlign: "center", padding: "4rem" }}>Loading…</div></AuthGuard>;

  return (
    <AuthGuard>
      <div className="page-container" style={{ maxWidth: "800px" }}>
        {toast && (
          <div style={{ position: "fixed", top: "80px", right: "1.5rem", background: toast.ok ? "rgba(16,185,129,0.15)" : "rgba(239,68,68,0.15)", border: `1px solid ${toast.ok ? "rgba(16,185,129,0.4)" : "rgba(239,68,68,0.4)"}`, color: toast.ok ? "var(--green)" : "var(--red)", padding: "0.75rem 1.25rem", borderRadius: "10px", zIndex: 100, fontWeight: 500, fontSize: "0.9rem" }}>
            {toast.msg}
          </div>
        )}

        <button onClick={() => router.push("/organizer")} style={{ background: "none", border: "none", color: "var(--text-secondary)", cursor: "pointer", fontSize: "0.875rem", marginBottom: "1.25rem", padding: 0 }}>
          ← Back to My Events
        </button>

        {!event ? (
          <p style={{ color: "var(--red)" }}>Event not found</p>
        ) : (
          <>
            {/* Header */}
            <div style={{ marginBottom: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", flexWrap: "wrap" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.4rem" }}>
                  <h1 style={{ fontSize: "1.6rem", fontWeight: 800, color: "var(--text-primary)" }}>{event.title}</h1>
                  {event.isCancelled ? <span className="badge-red">Cancelled</span> : <span className="badge-green">Active</span>}
                </div>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                  {event.venueType && event.venueType !== "Other" ? `${event.venueType} · ` : ""}
                  {event.venue}
                  {event.venueCapacity ? ` · ${event.venueCapacity.toLocaleString("en-IN")} capacity` : ""}
                  &nbsp;·&nbsp; {new Date(event.date).toLocaleString("en-IN")}
                </p>
                {event.category && event.category !== "Other" && (
                  <span className="badge-purple" style={{ marginTop: "0.4rem", display: "inline-block" }}>{event.category}</span>
                )}
                {event.description && <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", marginTop: "0.5rem" }}>{event.description}</p>}
                {event.location?.lat && event.location?.lng && (
                  <a
                    href={`https://www.google.com/maps?q=${event.location.lat},${event.location.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", marginTop: "0.5rem", color: "var(--accent-blue)", fontSize: "0.85rem", fontWeight: 600, textDecoration: "none" }}
                  >
                    View on Maps
                  </a>
                )}
              </div>
            </div>

            {/* Sales stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "1rem", marginBottom: "1.5rem" }}>
              {[
                { label: "Tickets Sold", value: salesLoading ? "…" : sales?.totalSold ?? 0, color: "var(--accent-purple)" },
                { label: "Total Revenue", value: salesLoading ? "…" : `₹${(sales?.totalRevenue ?? 0).toLocaleString("en-IN")}`, color: "var(--green)" },
                { label: "Resale Cap", value: `${event.resalePriceCapMultiplier}×`, color: "var(--accent-blue)" },
                { label: "Royalty", value: `${event.royaltyPercent}%`, color: "var(--yellow)" },
              ].map((s) => (
                <div key={s.label} style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "10px", padding: "1.25rem", borderTop: `3px solid ${s.color}` }}>
                  <p className="section-label">{s.label}</p>
                  <p style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--text-primary)", marginTop: "0.25rem" }}>{s.value}</p>
                </div>
              ))}
            </div>

            {/* Tier breakdown */}
            <div className="card" style={{ marginBottom: "1.5rem" }}>
              <h2 style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "1rem" }}>Ticket Tiers</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                {event.ticketTiers?.map((tier: any) => {
                  const tierSales = sales?.tiers?.find((t: any) => t._id === tier.name);
                  return (
                    <div key={tier.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: "8px", padding: "0.75rem 1rem" }}>
                      <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
                        <span className="badge-purple">{tier.name}</span>
                        <span style={{ fontWeight: 700, color: "var(--text-primary)" }}>₹{tier.price}</span>
                      </div>
                      <div style={{ display: "flex", gap: "1.5rem", fontSize: "0.875rem" }}>
                        <span style={{ color: "var(--text-secondary)" }}>{tier.supply} remaining</span>
                        <span style={{ color: "var(--green)", fontWeight: 600 }}>{tierSales?.ticketsSold ?? 0} sold</span>
                        <span style={{ color: "var(--text-muted)" }}>₹{(tierSales?.revenue ?? 0).toLocaleString("en-IN")} rev</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Cancel (admin only) */}
            {role === "admin" && !event.isCancelled && (
              <div style={{ background: "rgba(239,68,68,0.05)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: "12px", padding: "1.5rem" }}>
                <h3 style={{ color: "var(--red)", fontWeight: 700, marginBottom: "0.5rem" }}>Danger Zone</h3>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", marginBottom: "1rem" }}>
                  Cancelling this event will invalidate all valid tickets and initiate refunds.
                </p>
                <button
                  onClick={handleCancel}
                  disabled={cancelling}
                  style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.4)", color: "var(--red)", borderRadius: "8px", padding: "0.6rem 1.4rem", fontWeight: 600, cursor: "pointer" }}
                >
                  {cancelling ? "Cancelling…" : "Cancel Event"}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </AuthGuard>
  );
}
