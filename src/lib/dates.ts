export const MESES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

export function defaultTableName(): string {
  const now = new Date();
  return `${MESES[now.getMonth()]} ${String(now.getFullYear()).slice(-2)}`;
}

export function parseTableName(
  name: string
): { monthIndex: number; year: number } | null {
  const parts = name.trim().split(/\s+/);
  if (parts.length !== 2) return null;
  const monthIndex = MESES.findIndex(
    (m) => m.toLowerCase() === parts[0].toLowerCase()
  );
  if (monthIndex === -1) return null;
  const yy = parseInt(parts[1], 10);
  if (Number.isNaN(yy)) return null;
  return { monthIndex, year: 2000 + yy };
}

/** Nombres de las n tablas anteriores a `table` (ej: "Agosto 26" -> ["Julio 26", "Junio 26"]) */
export function prevTableNames(table: string, n: number): string[] {
  const parsed = parseTableName(table);
  if (!parsed) return [];
  const names: string[] = [];
  let { monthIndex, year } = parsed;
  for (let i = 0; i < n; i++) {
    monthIndex -= 1;
    if (monthIndex < 0) {
      monthIndex = 11;
      year -= 1;
    }
    names.push(`${MESES[monthIndex]} ${String(year).slice(-2)}`);
  }
  return names;
}
