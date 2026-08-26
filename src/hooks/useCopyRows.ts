import { useEffect, useState } from "react";
import { defaultTableName } from "@/lib/dates";
import { DEFAULT_BRAND_ID } from "@/config/brands";
import type { Row } from "@/types/row";

/**
 * Toda la lógica de datos de la mesa de copys: cargar filas de una tabla,
 * generar borrador con IA, sincronizar traducción y aprobar hacia Airtable.
 * La UI (page.tsx y los componentes de src/components) solo lee este estado
 * y llama a estas funciones — no sabe nada de fetch, Airtable ni de marcas.
 */
export function useCopyRows() {
  const [brandId, setBrandId] = useState(DEFAULT_BRAND_ID);
  const [table, setTable] = useState(defaultTableName());
  const [onlyPending, setOnlyPending] = useState(true);
  const [rows, setRows] = useState<Row[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [approvedIds, setApprovedIds] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [generatingId, setGeneratingId] = useState<string | null>(null);
  const [translatingId, setTranslatingId] = useState<string | null>(null);
  const [aiDrafts, setAiDrafts] = useState<Record<string, string>>({});
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [pilarFilter, setPilarFilter] = useState("");
  const [formatoFilter, setFormatoFilter] = useState("");

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/rows?table=${encodeURIComponent(table)}&onlyPending=${onlyPending}&brandId=${encodeURIComponent(brandId)}`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error cargando filas");

      setRows(data.rows);
      const initialDrafts: Record<string, string> = {};
      data.rows.forEach((r: Row) => {
        initialDrafts[r.id] = r.copy;
      });
      setDrafts(initialDrafts);
      setApprovedIds({});
      setAiDrafts({});
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Recarga al cambiar de marca (cada marca es una base de Airtable distinta)
  // o de tabla/mes.
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brandId]);

  async function handleApprove(id: string) {
    setSavingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/rows/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          table,
          brandId,
          copy: drafts[id] || "",
          generadoConIA: Boolean(aiDrafts[id]),
          borradorIA: aiDrafts[id] || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error guardando en Airtable");
      setApprovedIds((a) => ({ ...a, [id]: true }));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSavingId(null);
    }
  }

  async function handleGenerate(row: Row) {
    setGeneratingId(row.id);
    setError(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          table,
          brandId,
          id: row.id,
          formato: row.formato,
          pilar: row.pilar,
          estrategia: row.estrategia,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error generando el copy");
      setDrafts((d) => ({ ...d, [row.id]: data.text }));
      setAiDrafts((d) => ({ ...d, [row.id]: data.text }));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setGeneratingId(null);
    }
  }

  async function handleTranslate(id: string) {
    setTranslatingId(id);
    setError(null);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: drafts[id] || "" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error traduciendo");
      setDrafts((d) => ({ ...d, [id]: data.text }));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setTranslatingId(null);
    }
  }

  function setDraft(id: string, text: string) {
    setDrafts((d) => ({ ...d, [id]: text }));
  }

  const pendientes = rows.length - Object.keys(approvedIds).length;

  const pilarOptions = Array.from(new Set(rows.map((r) => r.pilar).filter(Boolean))).sort();
  const formatoOptions = Array.from(
    new Set(rows.map((r) => r.formato).filter(Boolean))
  ).sort();

  const filteredRows = rows.filter((r) => {
    if (pilarFilter && r.pilar !== pilarFilter) return false;
    if (formatoFilter && r.formato !== formatoFilter) return false;
    if (dateFilter && !r.fecha.toLowerCase().includes(dateFilter.toLowerCase())) {
      return false;
    }
    if (search) {
      const haystack = `${r.estrategia} ${r.copy}`.toLowerCase();
      if (!haystack.includes(search.toLowerCase())) return false;
    }
    return true;
  });

  return {
    brandId,
    setBrandId,
    table,
    setTable,
    onlyPending,
    setOnlyPending,
    rows,
    filteredRows,
    search,
    setSearch,
    dateFilter,
    setDateFilter,
    pilarFilter,
    setPilarFilter,
    pilarOptions,
    formatoFilter,
    setFormatoFilter,
    formatoOptions,
    drafts,
    setDraft,
    approvedIds,
    loading,
    error,
    savingId,
    generatingId,
    translatingId,
    aiDrafts,
    pendientes,
    load,
    handleApprove,
    handleGenerate,
    handleTranslate,
  };
}
