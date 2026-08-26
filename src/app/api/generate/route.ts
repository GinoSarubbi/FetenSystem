import { NextRequest, NextResponse } from "next/server";
import { fetchApprovedExamples } from "@/lib/airtable";
import { prevTableNames } from "@/lib/dates";
import { callClaude } from "@/lib/anthropic";
import { loadBrandVoiceNotes } from "@/lib/agent";
import { getBrand } from "@/config/brands";
import { requireSession } from "@/lib/auth";

/** Reglas de estructura exactas por Formato. Si no matchea ninguno, usa Historia como default seguro. */
function formatoTemplateRules(formato: string): string {
  const f = formato.toLowerCase();

  if (f.includes("carr")) {
    return `Estructura para Carrousel — DOS bloques, en este orden exacto:

COPY IN:
P1
[texto en español que va DENTRO de la primera imagen que se sube]
-
[traducción al inglés]

P2
[texto en español que va DENTRO de la segunda imagen]
-
[traducción al inglés]

(agregá P3, P4... solo si la estrategia realmente lo necesita)

COPY OUT:
[pie de foto de la publicación, en español — un solo bloque, no numerado]
-
[traducción al inglés]`;
  }

  if (f.includes("reel")) {
    return `Estructura para Reel — DOS bloques, sin numerar (a diferencia de Historia/Carrousel, acá no hay slides sueltos):

COPY IN:
[texto que aparece o se dice en el video, en español]
-
[traducción al inglés]

COPY OUT:
[pie de foto de la publicación, en español]
-
[traducción al inglés]`;
  }

  // Historia (y cualquier formato no reconocido, como default seguro)
  return `Estructura para Historia — slides numerados, sin bloques COPY IN/COPY OUT:

S1
[texto en español]
-
[traducción al inglés]

S2
[texto en español]
-
[traducción al inglés]

(agregá S3, S4... solo si la estrategia realmente lo necesita)`;
}

export async function POST(req: NextRequest) {
  try {
    await requireSession(req);
  } catch {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const { table, id, formato, pilar, estrategia, brandId } = body || {};

  if (!table || !formato || !estrategia) {
    return NextResponse.json(
      { error: "Faltan datos (table, formato o estrategia)" },
      { status: 400 }
    );
  }

  const brand = getBrand(brandId);

  try {
    const tablesToCheck = [table, ...prevTableNames(table, 2)];
    const examplesArrays = await Promise.all(
      tablesToCheck.map((t) => fetchApprovedExamples(brand, t, formato, 3, id))
    );
    const examples = examplesArrays.flat().slice(0, 4);

    const examplesBlock = examples.length
      ? examples
          .map(
            (e, i) =>
              `Ejemplo ${i + 1} — estrategia: "${e.estrategia}"\nCopy aprobado:\n${e.copy}`
          )
          .join("\n\n")
      : "(Todavía no hay copys aprobados de este formato para usar de referencia.)";

    const voiceNotes = loadBrandVoiceNotes(brand);

    const system = `Sos el asistente de copywriting de "${brand.label}", ${brand.description}. Ayudás a Flor, la copywriter, a armar un borrador de copy a partir de la estrategia del día. Ella después lo revisa, edita si quiere y aprueba.

${formatoTemplateRules(formato)}

Reglas generales:
- Decidí vos cuántos slides hacen falta según la estrategia: una estrategia simple puede necesitar uno solo; no alargues de más si no aporta.
- No repitas la estrategia tal cual — convertila en copy real, con voz propia, cercana y no genérica.
- Los ejemplos de abajo son referencia de tono y estructura, nunca una plantilla: aunque la estrategia de hoy se parezca a la de un ejemplo, escribí un copy distinto y nuevo, no lo reescribas ni lo repitas casi igual.
- Devolvé ÚNICAMENTE el copy en el formato indicado arriba, sin explicaciones, sin comentarios, sin markdown.
${voiceNotes ? `\nNotas de voz de marca y preferencias de Flor:\n${voiceNotes}\n` : ""}
Estos son copys que Flor ya aprobó en este mismo Formato — usalos como referencia de su tono y estilo, no los copies literal:

${examplesBlock}`;

    const userMessage = `Formato: ${formato}\nPilar: ${pilar || "(sin especificar)"}\n\nEstrategia de hoy:\n${estrategia}`;

    const text = await callClaude(system, userMessage, 1200);
    return NextResponse.json({ text });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
