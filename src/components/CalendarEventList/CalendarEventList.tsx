import { Icon } from "@/components/Icon";
import type { CalendarEventDraft } from "@/types/calendarEvent";

type CalendarEventListProps = {
  events: CalendarEventDraft[];
  selected: Record<number, boolean>;
  onToggle: (index: number) => void;
  creating: boolean;
  onCreate: () => void;
};

export function CalendarEventList({
  events,
  selected,
  onToggle,
  creating,
  onCreate,
}: CalendarEventListProps) {
  if (events.length === 0) return null;

  const selectedCount = events.filter((_, i) => selected[i]).length;

  return (
    <div className="rounded-2xl bg-surface shadow-card">
      <ul className="divide-y divide-ink/10">
        {events.map((event, i) => (
          <li key={i} className="flex items-center gap-3 px-5 py-3">
            <input
              type="checkbox"
              checked={Boolean(selected[i])}
              onChange={() => onToggle(i)}
              className="h-4 w-4 accent-primary"
            />
            <span className="flex items-center gap-1 text-sm font-medium text-ink/70">
              <Icon name="event" className="text-base text-ink/40" />
              {event.fecha} {event.hora}
            </span>
            <span className="rounded-full border border-ink/15 px-2.5 py-0.5 text-xs text-ink/60">
              {event.formato}
            </span>
            <span className="flex-1 truncate text-sm text-ink/80">{event.objetivo}</span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                event.aprobado
                  ? "bg-ok-light text-ok"
                  : "bg-ink/10 text-ink/50"
              }`}
            >
              {event.aprobado ? "Aprobado" : "No aprobado"}
            </span>
            {!event.diaCoincide && (
              <span className="flex items-center gap-1 rounded-full bg-[#D97706]/10 px-2.5 py-0.5 text-xs font-medium text-[#95530A]">
                <Icon name="warning" className="text-sm" />
                Día no coincide
              </span>
            )}
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-between border-t border-ink/10 p-5">
        <p className="text-sm text-ink/60">{selectedCount} seleccionados</p>
        <button
          onClick={onCreate}
          disabled={creating || selectedCount === 0}
          className="flex items-center gap-1.5 rounded-lg bg-ok px-4 py-2.5 text-sm font-medium text-white transition hover:bg-ok/90 disabled:opacity-50"
        >
          <Icon
            name={creating ? "progress_activity" : "check_circle"}
            className={`text-lg ${creating ? "animate-spin" : ""}`}
          />
          {creating ? "Cargando..." : "Cargar a Google Calendar"}
        </button>
      </div>
    </div>
  );
}
