import { NextRequest, NextResponse } from "next/server";
import { approveRow } from "@/lib/airtable";
import { getBrand } from "@/config/brands";
import { requireSession } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireSession(req);
  } catch {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const table = body?.table;
  const copy = body?.copy;
  const brand = getBrand(body?.brandId);

  if (!table || typeof copy !== "string") {
    return NextResponse.json(
      { error: "Falta table o copy en el body" },
      { status: 400 }
    );
  }

  try {
    const record = await approveRow(brand, table, params.id, copy, {
      generadoConIA: body?.generadoConIA,
      borradorIA: body?.borradorIA,
    });
    return NextResponse.json({ ok: true, record });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
