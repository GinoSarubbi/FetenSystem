import { NextRequest, NextResponse } from "next/server";
// @ts-expect-error — pdf-parse no trae tipos, y su index.js corre un test
// de archivo de ejemplo si se importa el paquete tal cual: hay que apuntar
// directo al módulo interno para evitar eso.
import pdfParse from "pdf-parse/lib/pdf-parse.js";
import { callClaude } from "@/lib/anthropic";
import { getBrand } from "@/config/brands";
import { requireSession } from "@/lib/auth";
import type { CalendarEventDraft } from "@/types/calendarEvent";

const DIAS_SEMANA = [
  "domingo",
  "lunes",
  "martes",
  "miércoles",
  "jueves",
  "viernes",
  "sábado",
];

function normalizar(texto: string): string {
  return texto
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

function diaCoincide(fecha: string, diaDeclarado?: string): boolean {
  if (!diaDeclarado) return true;
  const real = DIAS_SEMANA[new Date(`${fecha}T00:00:00`).getDay()];
  return normalizar(real) === normalizar(diaDeclarado);
}

function parseEventsFromClaude(text: string): any[] {
  const cleaned = text
    .trim()
    .replace(/^```(json)?/i, "")
    .replace(/```$/, "")
    .trim();
  const parsed = JSON.parse(cleaned);
  if (!Array.isArray(parsed)) {
    throw new Error("La respuesta de Claude no fue un array de eventos");
  }
  return parsed;
}

export async function POST(req: NextRequest) {
  try {
    await requireSession(req);
  } catch {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  const brandId = form?.get("brandId")?.toString();
  const plataforma = form?.get("plataforma")?.toString() || "";

  if (!form || !(file instanceof Blob)) {
    return NextResponse.json({ error: "Falta el archivo PDF" }, { status: 400 });
  }

  const brand = getBrand(brandId);

  try {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Se manda solo el TEXTO del PDF a Claude, no el archivo entero — un PDF
    // exportado de Slides con fotos en cada diapositiva puede pesar varios
    // MB y superar el límite de tamaño de la API de Claude (413), mientras
    // que el texto (fecha/hora/formato/objetivo) pesa una fracción.
    const { text: pdfText } = await pdfParse(buffer);

    if (!pdfText || pdfText.trim().length < 20) {
      throw new Error(
        "No se pudo leer texto de este PDF — puede ser un PDF de solo imágenes (sin texto seleccionable). Probá exportando la presentación de nuevo desde Google Slides como PDF."
      );
    }

    const system = `Sos un asistente que extrae el calendario de contenido de redes sociales del texto de una presentación (PDF exportado de Google Slides), para la marca "${brand.label}"${plataforma ? ` (plataforma: ${plataforma})` : ""}.

Cada diapositiva representa una pieza de contenido, con formato, fecha, hora y objetivo. Extraé TODAS las piezas de contenido del documento (no solo las primeras) y devolvé ÚNICAMENTE un array JSON, sin explicaciones, sin markdown, con este shape exacto por cada pieza:

[
  {
    "fecha": "YYYY-MM-DD",
    "hora": "HH:mm",
    "formato": "string (ej: Reel, Historia, Carrousel, Posteo)",
    "objetivo": "string (breve, qué busca lograr la pieza)",
    "aprobado": true | false (según si la diapositiva la marca como APROBADO o NO APROBADO; si no hay marca explícita, asumí true),
    "diaDeclarado": "string opcional — el día de la semana tal cual figura en la diapositiva, si la diapositiva lo declara (ej: 'miércoles')"
  }
]

Reglas importantes:
- Respetá la fecha y hora EXACTAS tal cual figuran en la diapositiva, incluso si dos piezas coinciden en el mismo horario.
- No inventes piezas que no estén en el documento, ni omitas ninguna.
- Si una diapositiva no tiene hora declarada, no la incluyas en el resultado.`;

    const userText = `Extraé el calendario de contenido del siguiente texto (extraído de un PDF, el orden y los saltos de línea pueden estar desordenados por diapositiva) y devolvé el array JSON como se indicó:\n\n${pdfText}`;

    const raw = await callClaude(system, userText, 8000);
    const rawEvents = parseEventsFromClaude(raw);

    const events: CalendarEventDraft[] = rawEvents.map((e: any) => ({
      fecha: e.fecha,
      hora: e.hora,
      formato: e.formato || "",
      objetivo: e.objetivo || "",
      aprobado: e.aprobado !== false,
      diaDeclarado: e.diaDeclarado || undefined,
      diaCoincide: diaCoincide(e.fecha, e.diaDeclarado),
    }));

    return NextResponse.json({ events });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
