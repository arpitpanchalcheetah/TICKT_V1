"use client";

import AuthGuard from "../../components/AuthGuard";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { useState } from "react";

export default function WalletPage() {
  const queryClient = useQueryClient();
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  const { data: wallet, isLoading } = useQuery({
    queryKey: ["wallet"],
    queryFn: async () => {
      const res = await api.get("/wallet");
      return res.data;
    },
  });

  const { data: transactions } = useQuery({
    queryKey: ["transactions"],
    queryFn: async () => {
      const res = await api.get("/wallet/transactions");
      return res.data;
    },
  });

  const showToast = (msg: string, ok: boolean) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const handleAddMoney = async () => {
    setAdding(true);
    try {
      await api.post("/wallet/add", { amount: 1000 });
      showToast("₹1000 added to wallet!", true);
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    } catch {
      showToast("Failed to add money", false);
    } finally {
      setAdding(false);
    }
  };

  return (
    <AuthGuard>
      <div className="page-container">
        {toast && (
          <div
            style={{
              position: "fixed",
              top: "80px",
              right: "1.5rem",
              background: toast.ok ? "rgba(16,185,129,0.15)" : "rgba(239,68,68,0.15)",
              border: `1px solid ${toast.ok ? "rgba(16,185,129,0.4)" : "rgba(239,68,68,0.4)"}`,
              color: toast.ok ? "var(--green)" : "var(--red)",
              padding: "0.75rem 1.25rem",
              borderRadius: "10px",
              zIndex: 100,
              fontWeight: 500,
              fontSize: "0.9rem",
            }}
          >
            {toast.msg}
          </div>
        )}

        <h1 className="page-title">Wallet</h1>

        {/* Balance card */}
        <div
          style={{
            background: "linear-gradient(135deg, rgba(124,58,237,0.2), rgba(59,130,246,0.2))",
            border: "1px solid rgba(124,58,237,0.4)",
            borderRadius: "16px",
            padding: "2rem",
            marginBottom: "2rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <div>
            <p className="section-label" style={{ marginBottom: "0.25rem" }}>Available Balance</p>
            {isLoading ? (
              <div style={{ height: "2.5rem", width: "8rem", background: "var(--border)", borderRadius: "6px" }} />
            ) : (
              <p style={{ fontSize: "2.5rem", fontWeight: 800, color: "var(--text-primary)", lineHeight: 1 }}>
                ₹{wallet?.balance?.toLocaleString("en-IN") ?? "—"}
              </p>
            )}
          </div>
          <button
            className="btn-primary"
            onClick={handleAddMoney}
            disabled={adding}
            style={{ padding: "0.75rem 1.75rem", fontSize: "0.95rem" }}
          >
            {adding ? "Adding…" : "+ Add ₹1000"}
          </button>
        </div>

        {/* Transaction history */}
        <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "1rem" }}>
          Transaction History
        </h2>

        {transactions?.length === 0 && (
          <p style={{ color: "var(--text-muted)", textAlign: "center", padding: "2rem" }}>
            No transactions yet
          </p>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          {transactions?.map((tx: any) => (
            <div
              key={tx._id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                background: "var(--bg-card)",
                border: "1px solid var(--border)",
                borderRadius: "10px",
                padding: "0.9rem 1.25rem",
              }}
            >
              <div>
                <p style={{ fontWeight: 500, color: "var(--text-primary)", fontSize: "0.9rem" }}>{tx.reason}</p>
                <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "0.2rem" }}>
                  {new Date(tx.createdAt).toLocaleString("en-IN")}
                </p>
              </div>
              <p
                style={{
                  fontWeight: 700,
                  fontSize: "1rem",
                  color: tx.type === "CREDIT" ? "var(--green)" : "var(--red)",
                }}
              >
                {tx.type === "CREDIT" ? "+" : "−"}₹{tx.amount}
              </p>
            </div>
          ))}
        </div>
      </div>
    </AuthGuard>
  );
}
