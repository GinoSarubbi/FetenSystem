import { Icon } from "@/components/Icon";
import { BRANDS } from "@/config/brands";

type CalendarUploadFormProps = {
  file: File | null;
  onFileChange: (file: File | null) => void;
  brandId: string;
  onBrandChange: (brandId: string) => void;
  plataforma: string;
  onPlataformaChange: (value: string) => void;
  loading: boolean;
  onExtract: () => void;
};

export function CalendarUploadForm({
  file,
  onFileChange,
  brandId,
  onBrandChange,
  plataforma,
  onPlataformaChange,
  loading,
  onExtract,
}: CalendarUploadFormProps) {
  return (
    <div className="mb-6 rounded-2xl bg-surface p-5 shadow-card">
      <div className="flex flex-wrap items-end gap-4">
        <div className="min-w-[240px] flex-1">
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink/50">
            Presentación (PDF)
          </label>
          <div className="flex items-center gap-2 rounded-lg border border-ink/15 bg-bg px-3 py-2">
            <Icon name="picture_as_pdf" className="text-ink/40" />
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
              className="w-full text-sm text-ink file:mr-2 file:rounded-md file:border-0 file:bg-primary-light file:px-2 file:py-1 file:text-xs file:text-primary"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink/50">
            Marca
          </label>
          <select
            value={brandId}
            onChange={(e) => onBrandChange(e.target.value)}
            className="rounded-lg border border-ink/15 bg-bg px-3 py-2 text-sm text-ink focus:outline-none"
          >
            {BRANDS.map((b) => (
              <option key={b.id} value={b.id}>
                {b.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink/50">
            Plataforma (opcional)
          </label>
          <input
            value={plataforma}
            onChange={(e) => onPlataformaChange(e.target.value)}
            placeholder="Ej: TikTok"
            className="w-32 rounded-lg border border-ink/15 bg-bg px-3 py-2 text-sm text-ink placeholder:text-ink/30 focus:outline-none"
          />
        </div>

        <button
          onClick={onExtract}
          disabled={loading || !file}
          className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:bg-primary/90 disabled:opacity-50"
        >
          <Icon
            name={loading ? "progress_activity" : "auto_awesome"}
            className={`text-lg ${loading ? "animate-spin" : ""}`}
          />
          {loading ? "Extrayendo..." : "Extraer con IA"}
        </button>
      </div>
    </div>
  );
}
