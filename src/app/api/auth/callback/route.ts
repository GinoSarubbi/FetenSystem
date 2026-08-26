import { NextRequest, NextResponse } from "next/server";
import { exchangeCodeForTokens, verifyIdToken } from "@/lib/googleOAuth";
import { encryptSession, SESSION_COOKIE_NAME } from "@/lib/session";

export const dynamic = "force-dynamic";

function allowedEmails(): string[] {
  return (process.env.ALLOWED_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  if (!code) {
    return NextResponse.redirect(new URL("/login?error=missing_code", req.url));
  }

  try {
    const tokens = await exchangeCodeForTokens(code);
    if (!tokens.id_token || !tokens.refresh_token) {
      throw new Error(
        "Google no devolvió refresh_token — probá de nuevo (o revocá el acceso previo de la app en myaccount.google.com/permissions y volvé a intentar)"
      );
    }

    const { email, name } = await verifyIdToken(tokens.id_token);

    if (!allowedEmails().includes(email.toLowerCase())) {
      return NextResponse.redirect(new URL("/login?error=not_allowed", req.url));
    }

    const sessionToken = await encryptSession({
      email,
      name,
      refreshToken: tokens.refresh_token,
    });

    const res = NextResponse.redirect(new URL("/", req.url));
    res.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (err: any) {
    return NextResponse.redirect(
      new URL(`/login?error=${encodeURIComponent(err.message)}`, req.url)
    );
  }
}
