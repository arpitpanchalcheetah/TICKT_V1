// Decode JWT payload without verifying (client-side only)
export function decodeToken(token: string): { userId: string; role?: string; iat?: number; exp?: number } | null {
  try {
    const payload = token.split(".")[1];
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}

export function getStoredRole(): string | null {
  if (typeof window === "undefined") return null;
  const token = localStorage.getItem("token");
  if (!token) return null;
  return decodeToken(token)?.role ?? null;
}
