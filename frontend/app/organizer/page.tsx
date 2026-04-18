"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";
import AuthGuard from "../../components/AuthGuard";
import Link from "next/link";

export default function OrganizerDashboard() {
  const { data: events, isLoading } = useQuery({
    queryKey: ["myEvents"],
    queryFn: async () => {
      const res = await api.get("/events/my");
      return res.data;
    },
  });

  return (
    <AuthGuard>
      <div className="page-container">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
          <div>
            <h1 className="page-title" style={{ marginBottom: "0.25rem" }}>My Events</h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>
              {events?.length ?? 0} event{events?.length !== 1 ? "s" : ""} created
            </p>
          </div>
          <Link href="/organizer/new" className="btn-primary" style={{ textDecoration: "none", padding: "0.65rem 1.4rem" }}>
            + Create Event
          </Link>
        </div>

        {isLoading && <div style={{ color: "var(--text-secondary)", textAlign: "center", padding: "3rem" }}>Loading…</div>}

        {!isLoading && events?.length === 0 && (
          <div style={{ textAlign: "center", padding: "5rem 2rem" }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🎉</div>
            <p style={{ fontWeight: 600, color: "var(--text-primary)", marginBottom: "0.5rem" }}>No events yet</p>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", marginBottom: "1.5rem" }}>Create your first event to start selling tickets</p>
            <Link href="/organizer/new" className="btn-primary" style={{ textDecoration: "none" }}>Create Event</Link>
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {events?.map((event: any) => (
            <div key={event._id} className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem" }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.4rem" }}>
                  <h2 style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--text-primary)" }}>{event.title}</h2>
                  {event.isCancelled
                    ? <span className="badge-red">Cancelled</span>
                    : <span className="badge-green">Active</span>}
                </div>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>
                  {event.venueType && event.venueType !== "Other" ? `${event.venueType} · ` : ""}
                  {event.venue}
                  {event.venueCapacity ? ` · ${event.venueCapacity.toLocaleString("en-IN")} cap` : ""}
                  &nbsp;·&nbsp; {new Date(event.date).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                </p>
                <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem", flexWrap: "wrap" }}>
                  {event.category && event.category !== "Other" && (
                    <span style={{ background: "rgba(59,130,246,0.12)", color: "#60a5fa", border: "1px solid rgba(59,130,246,0.3)", borderRadius: "9999px", padding: "0.15rem 0.65rem", fontSize: "0.75rem", fontWeight: 600 }}>
                      {event.category}
                    </span>
                  )}
                  {event.ticketTiers?.map((t: any) => (
                    <span key={t.name} className="badge-purple">
                      {t.name} — ₹{t.price} ({t.supply} left)
                    </span>
                  ))}
                </div>
              </div>
              <Link
                href={`/organizer/${event._id}`}
                className="btn-secondary"
                style={{ textDecoration: "none", whiteSpace: "nowrap", flexShrink: 0 }}
              >
                View Details
              </Link>
            </div>
          ))}
        </div>
      </div>
    </AuthGuard>
  );
}
