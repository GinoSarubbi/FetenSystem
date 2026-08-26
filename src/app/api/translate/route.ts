import { NextRequest, NextResponse } from "next/server";
import { callClaude } from "@/lib/anthropic";
import { requireSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    await requireSession(req);
  } catch {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const text = body?.text;

  if (!text || typeof text !== "string") {
    return NextResponse.json(
      { error: "Falta el texto a traducir" },
      { status: 400 }
    );
  }

  try {
    const system = `Recibís un borrador de copy en español para redes sociales de "Nibepo Aike". Puede tener dos formas posibles:
- Historia: slides numerados "S1", "S2"... cada uno con texto en español, línea "-", traducción al inglés.
- Carrousel o Reel: bloques "COPY IN:" y "COPY OUT:" (Carrousel además numera "P1", "P2"... dentro de COPY IN). Cada bloque o slide tiene texto en español, línea "-", traducción al inglés.

Tu tarea: devolver el mismo texto pero con la traducción al inglés de cada parte sincronizada con el español actual, por si el español fue editado a mano y el inglés quedó desactualizado o directamente falta.

Reglas:
- Mantené exactamente la misma estructura (slides, o bloques COPY IN/COPY OUT) y el mismo texto en español: no lo toques, no lo corrijas, no le cambies el tono.
- Si a una parte le falta la línea "-" o la traducción en inglés, agregala.
- Si ya tiene traducción pero no coincide con el español actual, corregila.
- Devolvé ÚNICAMENTE el texto final completo, sin explicaciones ni comentarios.`;

    const result = await callClaude(system, text, 1200);
    return NextResponse.json({ text: result });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
