import { Icon } from "@/components/Icon";

type CreateResult = { ok: true; eventId: string } | { ok: false; error: string };

type CalendarResultBannerProps = {
  results: CreateResult[];
};

export function CalendarResultBanner({ results }: CalendarResultBannerProps) {
  const created = results.filter((r) => r.ok).length;
  const errors = results.filter((r): r is { ok: false; error: string } => !r.ok);

  return (
    <div className="mb-6 rounded-2xl bg-surface p-5 shadow-card">
      <div className="flex items-center gap-2">
        <Icon
          name={errors.length === 0 ? "check_circle" : "warning"}
          className={`text-2xl ${errors.length === 0 ? "text-ok" : "text-[#95530A]"}`}
        />
        <p className="text-sm text-ink/80">
          {created} evento{created === 1 ? "" : "s"} creado{created === 1 ? "" : "s"} en Google
          Calendar
          {errors.length > 0 && `, ${errors.length} con error`}.
        </p>
      </div>
      {errors.length > 0 && (
        <ul className="mt-3 space-y-1 border-t border-ink/10 pt-3 text-xs text-ink/60">
          {errors.map((e, i) => (
            <li key={i} className="truncate">
              {e.error}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
