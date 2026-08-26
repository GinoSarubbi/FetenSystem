import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await requireSession(req);
    return NextResponse.json({ email: session.email, name: session.name });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 401 });
  }
}
