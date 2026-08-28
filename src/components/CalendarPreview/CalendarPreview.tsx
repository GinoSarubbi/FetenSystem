type CalendarPreviewProps = {
  embedUrl: string | null;
  loading: boolean;
  brandLabel: string;
};

export function CalendarPreview({ embedUrl, loading, brandLabel }: CalendarPreviewProps) {
  return (
    <div className="mb-6 overflow-hidden rounded-2xl bg-surface shadow-card">
      <div className="border-b border-ink/10 px-5 py-3">
        <h2 className="text-sm font-semibold text-ink">
          Google Calendar — {brandLabel}
        </h2>
      </div>

      {loading ? (
        <p className="px-5 py-8 text-center text-sm text-ink/50">Cargando calendario…</p>
      ) : embedUrl ? (
        <iframe
          src={embedUrl}
          className="h-[600px] w-full border-0"
          title={`Calendario de ${brandLabel}`}
        />
      ) : (
        <p className="px-5 py-8 text-center text-sm text-ink/50">
          Todavía no hay un Google Calendar configurado para {brandLabel}.
        </p>
      )}
    </div>
  );
}
