"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";
import AuthGuard from "../../components/AuthGuard";

export default function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["analytics"],
    queryFn: async () => {
      const res = await api.get("/analytics");
      return res.data;
    },
  });

  const { data: topUsers, isLoading: usersLoading } = useQuery({
    queryKey: ["topUsers"],
    queryFn: async () => {
      const res = await api.get("/analytics/top-users");
      return res.data;
    },
  });

  const { data: failedTx, isLoading: failedLoading } = useQuery({
    queryKey: ["failedTx"],
    queryFn: async () => {
      const res = await api.get("/analytics/failed-tx");
      return res.data;
    },
  });

  const statCards = [
    {
      label: "Total Tickets",
      value: stats?.totalTickets?.toLocaleString("en-IN") ?? "—",
      icon: "🎟",
      color: "var(--accent-purple)",
      glow: "var(--accent-purple-glow)",
    },
    {
      label: "Total Revenue",
      value: stats ? `₹${stats.totalRevenue?.toLocaleString("en-IN")}` : "—",
      icon: "💰",
      color: "var(--green)",
      glow: "rgba(16,185,129,0.25)",
    },
    {
      label: "Resale Volume",
      value: stats ? `₹${stats.resaleVolume?.toLocaleString("en-IN")}` : "—",
      icon: "🔁",
      color: "var(--accent-blue)",
      glow: "var(--accent-blue-glow)",
    },
    {
      label: "Failed Transactions",
      value: failedTx?.length ?? "—",
      icon: "⚠️",
      color: "var(--yellow)",
      glow: "rgba(245,158,11,0.2)",
    },
  ];

  return (
    <AuthGuard>
      <div className="page-container">
        <h1 className="page-title">Dashboard</h1>
        <p style={{ color: "var(--text-secondary)", marginBottom: "2rem", fontSize: "0.9rem" }}>
          Platform-wide analytics and transaction monitoring
        </p>

        {/* Stat cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "1rem",
            marginBottom: "2.5rem",
          }}
        >
          {statCards.map((s) => (
            <div
              key={s.label}
              style={{
                background: "var(--bg-card)",
                border: `1px solid var(--border)`,
                borderRadius: "12px",
                padding: "1.5rem",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: "3px",
                  background: s.color,
                }}
              />
              <div style={{ fontSize: "1.5rem", marginBottom: "0.75rem" }}>{s.icon}</div>
              <p className="section-label">{s.label}</p>
              {statsLoading || failedLoading ? (
                <div style={{ height: "1.75rem", width: "5rem", background: "var(--border)", borderRadius: "4px", marginTop: "0.25rem" }} />
              ) : (
                <p style={{ fontSize: "1.75rem", fontWeight: 800, color: "var(--text-primary)", lineHeight: 1.1 }}>
                  {s.value}
                </p>
              )}
            </div>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "1.5rem" }}>
          {/* Top Users */}
          <div className="card" style={{ padding: "1.5rem" }}>
            <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "1rem" }}>
              Top Spenders
            </h2>
            {usersLoading && (
              <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>Loading…</p>
            )}
            {!usersLoading && topUsers?.length === 0 && (
              <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>No data yet</p>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {topUsers?.map((u: any, i: number) => (
                <div
                  key={u._id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "0.6rem 0.75rem",
                    background: "var(--bg-secondary)",
                    borderRadius: "8px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <span
                      style={{
                        width: "24px",
                        height: "24px",
                        borderRadius: "50%",
                        background: i === 0 ? "var(--yellow)" : i === 1 ? "var(--text-secondary)" : "var(--border)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "0.7rem",
                        fontWeight: 700,
                        color: i < 2 ? "#000" : "var(--text-secondary)",
                        flexShrink: 0,
                      }}
                    >
                      {i + 1}
                    </span>
                    <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontFamily: "monospace" }}>
                      {String(u._id).slice(-8)}…
                    </span>
                  </div>
                  <span style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: "0.9rem" }}>
                    ₹{u.totalSpent?.toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Failed Transactions */}
          <div className="card" style={{ padding: "1.5rem" }}>
            <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "1rem" }}>
              Failed Transactions
            </h2>
            {failedLoading && (
              <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>Loading…</p>
            )}
            {!failedLoading && failedTx?.length === 0 && (
              <div style={{ textAlign: "center", padding: "1.5rem", color: "var(--green)" }}>
                <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>✅</div>
                <p style={{ fontSize: "0.875rem", fontWeight: 500 }}>No failed transactions</p>
              </div>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", maxHeight: "280px", overflowY: "auto" }}>
              {failedTx?.map((tx: any) => (
                <div
                  key={tx._id}
                  style={{
                    padding: "0.6rem 0.75rem",
                    background: "rgba(239,68,68,0.07)",
                    border: "1px solid rgba(239,68,68,0.2)",
                    borderRadius: "8px",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.2rem" }}>
                    <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-primary)" }}>
                      {tx.action}
                    </span>
                    <span className="badge-red">FAILED</span>
                  </div>
                  <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                    {new Date(tx.createdAt).toLocaleString("en-IN")}
                  </p>
                  {tx.txHash && (
                    <p style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontFamily: "monospace", marginTop: "0.2rem" }}>
                      {tx.txHash.slice(0, 18)}…
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
