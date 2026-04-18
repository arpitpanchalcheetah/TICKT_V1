"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api";
import AuthGuard from "../../components/AuthGuard";
import { useState } from "react";

const ROLES = ["user", "organizer", "admin"] as const;
type Role = (typeof ROLES)[number];

const roleBadge = (role: string) => {
  if (role === "admin") return "badge-red";
  if (role === "organizer") return "badge-purple";
  return "badge-green";
};

export default function AdminPage() {
  const queryClient = useQueryClient();
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const { data: analytics } = useQuery({
    queryKey: ["analytics"],
    queryFn: async () => (await api.get("/analytics")).data,
  });

  const { data: usersData, isLoading } = useQuery({
    queryKey: ["adminUsers"],
    queryFn: async () => (await api.get("/admin/users")).data,
  });

  const showToast = (msg: string, ok: boolean) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const handleRoleChange = async (userId: string, newRole: Role) => {
    setUpdatingId(userId);
    try {
      await api.patch(`/admin/users/${userId}/role`, { role: newRole });
      showToast(`Role updated to ${newRole}`, true);
      queryClient.invalidateQueries({ queryKey: ["adminUsers"] });
    } catch (err: any) {
      showToast(err.response?.data?.error || "Failed to update role", false);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <AuthGuard>
      <div className="page-container">
        {toast && (
          <div style={{ position: "fixed", top: "80px", right: "1.5rem", background: toast.ok ? "rgba(16,185,129,0.15)" : "rgba(239,68,68,0.15)", border: `1px solid ${toast.ok ? "rgba(16,185,129,0.4)" : "rgba(239,68,68,0.4)"}`, color: toast.ok ? "var(--green)" : "var(--red)", padding: "0.75rem 1.25rem", borderRadius: "10px", zIndex: 100, fontWeight: 500, fontSize: "0.9rem" }}>
            {toast.msg}
          </div>
        )}

        <h1 className="page-title">Admin Panel</h1>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
          {[
            { label: "Total Tickets", value: analytics?.totalTickets ?? "…" },
            { label: "Platform Revenue", value: analytics ? `₹${analytics.totalRevenue?.toLocaleString("en-IN")}` : "…" },
            { label: "Resale Volume", value: analytics ? `₹${analytics.resaleVolume?.toLocaleString("en-IN")}` : "…" },
            { label: "Total Users", value: usersData?.total ?? "…" },
          ].map((s) => (
            <div key={s.label} className="stat-card">
              <p className="section-label">{s.label}</p>
              <p style={{ fontSize: "1.6rem", fontWeight: 800, color: "var(--text-primary)", marginTop: "0.25rem" }}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* User management */}
        <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "12px", overflow: "hidden" }}>
          <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--text-primary)" }}>User Management</h2>
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{usersData?.total ?? 0} users</span>
          </div>

          {isLoading && <div style={{ padding: "2rem", textAlign: "center", color: "var(--text-secondary)" }}>Loading…</div>}

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)" }}>
                  {["Name", "Email", "Role", "Joined", "Actions"].map((h) => (
                    <th key={h} style={{ padding: "0.75rem 1.5rem", textAlign: "left", fontSize: "0.75rem", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {usersData?.users?.map((user: any) => (
                  <tr key={user._id} style={{ borderBottom: "1px solid var(--border)" }}>
                    <td style={{ padding: "0.9rem 1.5rem", color: "var(--text-primary)", fontWeight: 500 }}>{user.name}</td>
                    <td style={{ padding: "0.9rem 1.5rem", color: "var(--text-secondary)", fontSize: "0.875rem" }}>{user.email}</td>
                    <td style={{ padding: "0.9rem 1.5rem" }}>
                      <span className={roleBadge(user.role)}>{user.role}</span>
                    </td>
                    <td style={{ padding: "0.9rem 1.5rem", color: "var(--text-muted)", fontSize: "0.8rem" }}>
                      {new Date(user.createdAt).toLocaleDateString("en-IN")}
                    </td>
                    <td style={{ padding: "0.9rem 1.5rem" }}>
                      <select
                        value={user.role}
                        disabled={updatingId === user._id}
                        onChange={(e) => handleRoleChange(user._id, e.target.value as Role)}
                        style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: "6px", color: "var(--text-primary)", padding: "0.35rem 0.65rem", fontSize: "0.8rem", cursor: "pointer" }}
                      >
                        {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
