import { useState } from "react";
import { DEFAULT_BRAND_ID } from "@/config/brands";
import { extractPdfText } from "@/lib/pdfTextClient";
import type { CalendarEventDraft } from "@/types/calendarEvent";

type CreateResult = { ok: true; eventId: string } | { ok: false; error: string };

/**
 * Estado de la sección "Calendario": subir una presentación, extraer eventos
 * con IA, elegir cuáles cargar, y confirmar la carga a Google Calendar.
 */
export function useCalendarLoader() {
  const [file, setFile] = useState<File | null>(null);
  const [brandId, setBrandId] = useState(DEFAULT_BRAND_ID);
  const [plataforma, setPlataforma] = useState("");
  const [events, setEvents] = useState<CalendarEventDraft[]>([]);
  const [selected, setSelected] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [results, setResults] = useState<CreateResult[] | null>(null);

  async function extract() {
    if (!file) {
      setError("Subí un PDF primero");
      return;
    }
    setLoading(true);
    setError(null);
    setResults(null);
    try {
      const text = await extractPdfText(file);

      const res = await fetch("/api/calendar/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, brandId, plataforma }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error extrayendo el calendario");

      setEvents(data.events);
      const initialSelected: Record<number, boolean> = {};
      data.events.forEach((e: CalendarEventDraft, i: number) => {
        initialSelected[i] = e.aprobado;
      });
      setSelected(initialSelected);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function toggleSelected(index: number) {
    setSelected((s) => ({ ...s, [index]: !s[index] }));
  }

  async function createEvents() {
    const chosen = events.filter((_, i) => selected[i]);
    if (chosen.length === 0) {
      setError("No hay eventos seleccionados");
      return;
    }
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/calendar/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brandId, plataforma, events: chosen }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error cargando a Google Calendar");
      setResults(data.results);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  }

  return {
    file,
    setFile,
    brandId,
    setBrandId,
    plataforma,
    setPlataforma,
    events,
    selected,
    toggleSelected,
    loading,
    error,
    creating,
    results,
    extract,
    createEvents,
  };
}
