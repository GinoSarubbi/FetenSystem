import { brandEnv, requireBrandEnv } from "@/lib/brandEnv";
import type { Brand } from "@/config/brands";
import type { Row } from "@/types/row";

export type { Row };

function fieldsFor(brand: Brand) {
  return {
    fecha: brandEnv("AIRTABLE_FIELD_FECHA", brand) || "Fecha",
    formato: brandEnv("AIRTABLE_FIELD_FORMATO", brand) || "Formato",
    pilar: brandEnv("AIRTABLE_FIELD_PILAR", brand) || "Pilar",
    estrategia: brandEnv("AIRTABLE_FIELD_ESTRATEGIA", brand) || "Estrategia",
    copy: brandEnv("AIRTABLE_FIELD_COPY", brand) || "Copy",
    estado: brandEnv("AIRTABLE_FIELD_ESTADO", brand) || "Status",
    // Opcionales: solo se usan si están seteados Y esas columnas existen en Airtable.
    generadoIA: brandEnv("AIRTABLE_FIELD_GENERADO_IA", brand) || null,
    borradorIA: brandEnv("AIRTABLE_FIELD_BORRADOR_IA", brand) || null,
  };
}

function estadoListoFor(brand: Brand) {
  return brandEnv("AIRTABLE_ESTADO_LISTO_VALUE", brand) || "Copy listo";
}

function airtableHeaders(brand: Brand) {
  const token = requireBrandEnv("AIRTABLE_PAT", brand);
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

function baseUrl(brand: Brand, table: string) {
  const baseId = requireBrandEnv("AIRTABLE_BASE_ID", brand);
  return `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(table)}`;
}

export async function fetchRows(
  brand: Brand,
  table: string,
  onlyPending: boolean
): Promise<Row[]> {
  const fields = fieldsFor(brand);
  const params = new URLSearchParams();
  params.set("sort[0][field]", fields.fecha);
  params.set("sort[0][direction]", "asc");
  params.set("pageSize", "100");
  if (onlyPending) {
    params.set("filterByFormula", `{${fields.copy}} = ''`);
  }

  const res = await fetch(`${baseUrl(brand, table)}?${params.toString()}`, {
    headers: airtableHeaders(brand),
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Airtable respondió ${res.status}: ${text}`);
  }

  const data = await res.json();
  return (data.records || []).map((r: any) => ({
    id: r.id,
    fecha: r.fields[fields.fecha] || "",
    formato: r.fields[fields.formato] || "",
    pilar: r.fields[fields.pilar] || "",
    estrategia: r.fields[fields.estrategia] || "",
    copy: r.fields[fields.copy] || "",
    estado: r.fields[fields.estado] || "",
  }));
}

/** Copys ya aprobados ("Copy listo") del mismo Formato, más recientes primero.
 *  excludeId: la fila que se está generando ahora mismo — nunca debe citarse a sí misma. */
export async function fetchApprovedExamples(
  brand: Brand,
  table: string,
  formato: string,
  limit: number,
  excludeId?: string
): Promise<{ estrategia: string; copy: string }[]> {
  const fields = fieldsFor(brand);
  const estadoListo = estadoListoFor(brand);
  try {
    const params = new URLSearchParams();
    params.set("pageSize", String(Math.max(limit + 1, 2)));
    params.set("sort[0][field]", fields.fecha);
    params.set("sort[0][direction]", "desc");
    const condiciones = [
      `{${fields.estado}} = '${estadoListo}'`,
      `{${fields.formato}} = '${formato}'`,
    ];
    if (excludeId) {
      condiciones.push(`NOT(RECORD_ID() = '${excludeId}')`);
    }
    params.set("filterByFormula", `AND(${condiciones.join(", ")})`);

    const res = await fetch(`${baseUrl(brand, table)}?${params.toString()}`, {
      headers: airtableHeaders(brand),
      cache: "no-store",
    });
    if (!res.ok) return [];

    const data = await res.json();
    return (data.records || [])
      .map((r: any) => ({
        estrategia: r.fields[fields.estrategia] || "",
        copy: r.fields[fields.copy] || "",
      }))
      .filter((e: any) => e.copy)
      .slice(0, limit);
  } catch {
    // Tabla inexistente (mes sin datos todavía) u otro error: seguimos sin ejemplos.
    return [];
  }
}

export async function approveRow(
  brand: Brand,
  table: string,
  id: string,
  copy: string,
  meta?: { generadoConIA?: boolean; borradorIA?: string }
) {
  const fields = fieldsFor(brand);
  const estadoListo = estadoListoFor(brand);

  const fieldsToWrite: Record<string, any> = {
    [fields.copy]: copy,
    [fields.estado]: estadoListo,
  };

  if (fields.generadoIA && meta?.generadoConIA !== undefined) {
    fieldsToWrite[fields.generadoIA] = meta.generadoConIA;
  }
  if (fields.borradorIA && meta?.borradorIA) {
    fieldsToWrite[fields.borradorIA] = meta.borradorIA;
  }

  const res = await fetch(`${baseUrl(brand, table)}/${id}`, {
    method: "PATCH",
    headers: airtableHeaders(brand),
    body: JSON.stringify({ fields: fieldsToWrite }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Airtable respondió ${res.status}: ${text}`);
  }

  return res.json();
}
