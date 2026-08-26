import { Icon } from "@/components/Icon";
import type { Row } from "@/types/row";

const PILAR_STYLES: Record<string, string> = {
  Informar: "bg-[#3E8FA6]/10 text-[#2B6577] border-[#3E8FA6]/30",
  Valor: "bg-[#B23A6B]/10 text-[#8C2C53] border-[#B23A6B]/30",
  Vender: "bg-[#D97706]/10 text-[#95530A] border-[#D97706]/30",
};

type RowCardProps = {
  row: Row;
  draft: string;
  done: boolean;
  isGenerating: boolean;
  isTranslating: boolean;
  isSaving: boolean;
  onDraftChange: (text: string) => void;
  onGenerate: () => void;
  onTranslate: () => void;
  onApprove: () => void;
};

export function RowCard({
  row,
  draft,
  done,
  isGenerating,
  isTranslating,
  isSaving,
  onDraftChange,
  onGenerate,
  onTranslate,
  onApprove,
}: RowCardProps) {
  return (
    <li
      className={`overflow-hidden rounded-2xl bg-surface shadow-card transition ${
        done ? "ring-2 ring-ok/40" : ""
      }`}
    >
      <div className={`h-1 w-full ${done ? "bg-ok" : "bg-primary-light"}`} />
      <div className="p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1 text-sm font-medium text-ink/70">
            <Icon name="event" className="text-base text-ink/40" />
            {row.fecha}
          </span>
          <span className="rounded-full border border-ink/15 px-2.5 py-0.5 text-xs text-ink/60">
            {row.formato}
          </span>
          {row.pilar && (
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                PILAR_STYLES[row.pilar] || "border-ink/15 text-ink/60"
              }`}
            >
              {row.pilar}
            </span>
          )}
          {done && (
            <span className="ml-auto flex items-center gap-1 text-xs font-medium text-ok">
              <Icon name="check_circle" className="text-base" />
              Copy listo
            </span>
          )}
        </div>

        <p className="mb-4 text-sm leading-relaxed text-ink/80">{row.estrategia}</p>

        <div className="mb-2 flex flex-wrap gap-2">
          <button
            onClick={onGenerate}
            disabled={isGenerating}
            className="flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary-light/30 px-3 py-1.5 text-xs font-medium text-primary transition hover:bg-primary-light/50 disabled:opacity-50"
          >
            <Icon
              name={isGenerating ? "progress_activity" : "auto_awesome"}
              className={`text-base ${isGenerating ? "animate-spin" : ""}`}
            />
            {isGenerating ? "Generando..." : "Generar con IA"}
          </button>
          <button
            onClick={onTranslate}
            disabled={isTranslating || !draft}
            className="flex items-center gap-1.5 rounded-lg border border-ink/15 px-3 py-1.5 text-xs font-medium text-ink/60 transition hover:bg-ink/5 disabled:opacity-50"
          >
            <Icon
              name={isTranslating ? "progress_activity" : "translate"}
              className={`text-base ${isTranslating ? "animate-spin" : ""}`}
            />
            {isTranslating ? "Traduciendo..." : "Sincronizar traducción"}
          </button>
        </div>

        <textarea
          value={draft}
          onChange={(e) => onDraftChange(e.target.value)}
          rows={8}
          placeholder="Escribí el copy acá, o generalo con IA arriba..."
          className="w-full rounded-lg border border-ink/15 bg-bg px-3 py-2.5 font-mono text-sm leading-relaxed text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />

        <div className="mt-3 flex justify-end">
          <button
            onClick={onApprove}
            disabled={isSaving}
            className="flex items-center gap-1.5 rounded-lg bg-ok px-4 py-2.5 text-sm font-medium text-white transition hover:bg-ok/90 disabled:opacity-50"
          >
            <Icon
              name={isSaving ? "progress_activity" : "check_circle"}
              className={`text-lg ${isSaving ? "animate-spin" : ""}`}
            />
            {isSaving ? "Guardando..." : "OK · subir a Airtable"}
          </button>
        </div>
      </div>
    </li>
  );
}
