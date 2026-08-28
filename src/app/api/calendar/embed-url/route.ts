import { NextRequest, NextResponse } from "next/server";
import { brandEnv } from "@/lib/brandEnv";
import { getBrand } from "@/config/brands";
import { requireSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    await requireSession(req);
  } catch {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const brand = getBrand(searchParams.get("brandId"));
  const calendarId = brandEnv("GOOGLE_CALENDAR_ID", brand);

  if (!calendarId) {
    return NextResponse.json({ embedUrl: null });
  }

  const embedUrl =
    "https://calendar.google.com/calendar/embed?src=" +
    encodeURIComponent(calendarId) +
    "&ctz=America%2FArgentina%2FBuenos_Aires";

  return NextResponse.json({ embedUrl });
}
