import { Icon } from "@/components/Icon";

type FilterBarProps = {
  table: string;
  onTableChange: (value: string) => void;
  onlyPending: boolean;
  onOnlyPendingChange: (value: boolean) => void;
  search: string;
  onSearchChange: (value: string) => void;
  dateFilter: string;
  onDateFilterChange: (value: string) => void;
  pilarFilter: string;
  onPilarFilterChange: (value: string) => void;
  pilarOptions: string[];
  formatoFilter: string;
  onFormatoFilterChange: (value: string) => void;
  formatoOptions: string[];
  onLoad: () => void;
};

export function FilterBar({
  table,
  onTableChange,
  onlyPending,
  onOnlyPendingChange,
  search,
  onSearchChange,
  dateFilter,
  onDateFilterChange,
  pilarFilter,
  onPilarFilterChange,
  pilarOptions,
  formatoFilter,
  onFormatoFilterChange,
  formatoOptions,
  onLoad,
}: FilterBarProps) {
  return (
    <div className="mb-6 rounded-2xl bg-surface p-5 shadow-card">
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink/50">
            Tabla / mes
          </label>
          <div className="flex items-center gap-2 rounded-lg border border-primary-light bg-primary-light/30 px-3 py-2">
            <Icon name="calendar_month" className="text-primary" />
            <input
              value={table}
              onChange={(e) => onTableChange(e.target.value)}
              className="w-28 bg-transparent text-sm text-ink focus:outline-none"
            />
          </div>
        </div>

        <div className="min-w-[200px] flex-1">
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink/50">
            Buscar
          </label>
          <div className="flex items-center gap-2 rounded-lg border border-ink/15 bg-bg px-3 py-2">
            <Icon name="search" className="text-ink/40" />
            <input
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Estrategia o copy..."
              className="w-full bg-transparent text-sm text-ink placeholder:text-ink/30 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink/50">
            Fecha
          </label>
          <div className="flex items-center gap-2 rounded-lg border border-ink/15 bg-bg px-3 py-2">
            <Icon name="event" className="text-ink/40" />
            <input
              value={dateFilter}
              onChange={(e) => onDateFilterChange(e.target.value)}
              placeholder="Ej: 26/08"
              className="w-24 bg-transparent text-sm text-ink placeholder:text-ink/30 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink/50">
            Pilar
          </label>
          <select
            value={pilarFilter}
            onChange={(e) => onPilarFilterChange(e.target.value)}
            className="rounded-lg border border-ink/15 bg-bg px-3 py-2 text-sm text-ink focus:outline-none"
          >
            <option value="">Todos</option>
            {pilarOptions.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink/50">
            Formato
          </label>
          <select
            value={formatoFilter}
            onChange={(e) => onFormatoFilterChange(e.target.value)}
            className="rounded-lg border border-ink/15 bg-bg px-3 py-2 text-sm text-ink focus:outline-none"
          >
            <option value="">Todos</option>
            {formatoOptions.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <label className="flex items-center gap-2 pb-2.5 text-sm text-ink/70">
          <input
            type="checkbox"
            checked={onlyPending}
            onChange={(e) => onOnlyPendingChange(e.target.checked)}
            className="h-4 w-4 accent-primary"
          />
          Solo pendientes
        </label>

        <button
          onClick={onLoad}
          className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:bg-primary/90"
        >
          <Icon name="refresh" className="text-lg" />
          Cargar
        </button>
      </div>
    </div>
  );
}
