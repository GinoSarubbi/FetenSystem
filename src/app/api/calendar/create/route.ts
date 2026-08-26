import { NextRequest, NextResponse } from "next/server";
import { getAccessTokenForUser } from "@/lib/googleOAuth";
import { createCalendarEvent } from "@/lib/googleCalendar";
import { getBrand } from "@/config/brands";
import { requireBrandEnv } from "@/lib/brandEnv";
import { requireSession } from "@/lib/auth";
import type { CalendarEventDraft } from "@/types/calendarEvent";

type CreateResult = { ok: true; eventId: string } | { ok: false; error: string };

export async function POST(req: NextRequest) {
  let session;
  try {
    session = await requireSession(req);
  } catch {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const { brandId, plataforma, events } = body || {};

  if (!Array.isArray(events) || events.length === 0) {
    return NextResponse.json({ error: "Falta la lista de eventos" }, { status: 400 });
  }

  const brand = getBrand(brandId);

  try {
    // Cada marca tiene su propio Google Calendar (compartido a mano por el
    // dueño de cada uno) — sin fallback cruzado a propósito, mismo criterio
    // que AIRTABLE_BASE_ID: nunca escribir en el calendario de otra marca
    // por accidente si falta configurar el de la marca actual.
    const calendarId = requireBrandEnv("GOOGLE_CALENDAR_ID", brand);
    // Usa el token de Google de la persona logueada (no una cuenta de
    // servicio) — así el evento queda "Creado por" su cuenta real.
    const accessToken = await getAccessTokenForUser(session.refreshToken);
    const results: CreateResult[] = [];

    for (const event of events as CalendarEventDraft[]) {
      const title = `${brand.label}${plataforma ? " | " + plataforma : ""} | ${event.formato}`;
      try {
        const created = await createCalendarEvent(accessToken, calendarId, event, title);
        results.push({ ok: true, eventId: created.id });
      } catch (err: any) {
        results.push({ ok: false, error: err.message });
      }
    }

    return NextResponse.json({ results });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
