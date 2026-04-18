"use client";

import { useState } from "react";
import { api } from "../../../lib/api";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterOrganizerPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/auth/register-organizer", { name, email, password });
      localStorage.setItem("token", res.data.token);
      router.push("/organizer");
    } catch (err: any) {
      setError(err.response?.data?.error || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "calc(100vh - 60px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem", background: "var(--bg-primary)" }}>
      <div style={{ width: "100%", maxWidth: "440px", background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "16px", padding: "2.5rem" }}>
        <div style={{ marginBottom: "1.5rem" }}>
          <div style={{ display: "inline-block", background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.3)", borderRadius: "9999px", padding: "0.25rem 0.85rem", fontSize: "0.75rem", fontWeight: 600, color: "#a78bfa", marginBottom: "0.75rem" }}>
            ORGANIZER ACCOUNT
          </div>
          <h1 style={{ fontSize: "1.6rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.4rem" }}>Create organizer account</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>Create and manage events, set ticket prices, and track sales.</p>
        </div>

        {error && (
          <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "8px", padding: "0.75rem 1rem", color: "var(--red)", fontSize: "0.875rem", marginBottom: "1.25rem" }}>
            {error}
          </div>
        )}

        {[
          { label: "Full Name", value: name, setter: setName, type: "text", placeholder: "Your name" },
          { label: "Email", value: email, setter: setEmail, type: "email", placeholder: "you@example.com" },
          { label: "Password", value: password, setter: setPassword, type: "password", placeholder: "••••••••" },
        ].map((f) => (
          <div key={f.label} style={{ marginBottom: "1rem" }}>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)", marginBottom: "0.4rem" }}>{f.label}</label>
            <input className="input-field" type={f.type} placeholder={f.placeholder} value={f.value} onChange={(e) => f.setter(e.target.value)} />
          </div>
        ))}

        <button className="btn-primary" onClick={handleRegister} disabled={loading} style={{ width: "100%", fontSize: "1rem", padding: "0.75rem", marginTop: "0.5rem" }}>
          {loading ? "Creating account…" : "Create Organizer Account"}
        </button>

        <p style={{ textAlign: "center", marginTop: "1.5rem", fontSize: "0.875rem", color: "var(--text-secondary)" }}>
          Regular user?{" "}
          <Link href="/register" style={{ color: "#a78bfa", textDecoration: "none", fontWeight: 600 }}>Register here</Link>
        </p>
      </div>
    </div>
  );
}
