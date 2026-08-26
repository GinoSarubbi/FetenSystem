import { NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, decryptSession, type Session } from "@/lib/session";

/**
 * Cada route.ts protegido llama esto al principio, además del middleware
 * (que se puede evadir falsificando el header x-middleware-subrequest —
 * CVE-2025-29927). Tira si no hay sesión válida.
 */
export async function requireSession(req: NextRequest): Promise<Session> {
  const cookie = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!cookie) throw new Error("No autenticado");

  const session = await decryptSession(cookie);
  if (!session) throw new Error("Sesión inválida o vencida");

  return session;
}
