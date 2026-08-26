import { NextRequest, NextResponse } from "next/server";
import { fetchRows } from "@/lib/airtable";
import { getBrand } from "@/config/brands";
import { requireSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    await requireSession(req);
  } catch {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const table = searchParams.get("table");
  const onlyPending = searchParams.get("onlyPending") === "true";
  const brand = getBrand(searchParams.get("brandId"));

  if (!table) {
    return NextResponse.json(
      { error: "Falta el parámetro table" },
      { status: 400 }
    );
  }

  try {
    const rows = await fetchRows(brand, table, onlyPending);
    return NextResponse.json({ rows });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
