import { useEffect, useState } from "react";

/** Sesión de quien está logueado (Google). Se usa solo para mostrarla en la UI. */
export function useSession() {
  const [name, setName] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        setName(data?.name ?? null);
        setEmail(data?.email ?? null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }

  return { name: name ?? email, loading, logout };
}
