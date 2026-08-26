import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, decryptSession } from "@/lib/session";

/**
 * Primera capa de protección: redirige a /login si falta sesión válida.
 * No es la única capa — cada route.ts sensible también llama a
 * requireSession() por su cuenta (ver src/lib/auth.ts), porque depender
 * solo del middleware es evadible (CVE-2025-29927).
 */
export async function middleware(req: NextRequest) {
  const cookie = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = cookie ? await decryptSession(cookie) : null;

  if (!session) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  return NextResponse.next();
}

export const config = {
  // Solo páginas — las rutas /api/* ya se protegen solas con requireSession
  // (ver src/lib/auth.ts) y tienen que poder devolver 401 en JSON, no un
  // redirect a /login (que rompería el fetch().json() del cliente). También
  // se excluye cualquier archivo estático servido desde /public o los
  // metadata icons de Next (tienen punto en el nombre, ej. feten-logo.png,
  // icon.png) — si no, el logo/favicon quedan bloqueados sin sesión.
  matcher: ["/((?!login|api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
