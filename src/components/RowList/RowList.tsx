import { RowCard } from "@/components/RowCard";
import type { Row } from "@/types/row";

type RowListProps = {
  rows: Row[];
  drafts: Record<string, string>;
  approvedIds: Record<string, boolean>;
  generatingId: string | null;
  translatingId: string | null;
  savingId: string | null;
  onDraftChange: (id: string, text: string) => void;
  onGenerate: (row: Row) => void;
  onTranslate: (id: string) => void;
  onApprove: (id: string) => void;
};

export function RowList({
  rows,
  drafts,
  approvedIds,
  generatingId,
  translatingId,
  savingId,
  onDraftChange,
  onGenerate,
  onTranslate,
  onApprove,
}: RowListProps) {
  return (
    <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {rows.map((row) => (
        <RowCard
          key={row.id}
          row={row}
          draft={drafts[row.id] ?? ""}
          done={Boolean(approvedIds[row.id])}
          isGenerating={generatingId === row.id}
          isTranslating={translatingId === row.id}
          isSaving={savingId === row.id}
          onDraftChange={(text) => onDraftChange(row.id, text)}
          onGenerate={() => onGenerate(row)}
          onTranslate={() => onTranslate(row.id)}
          onApprove={() => onApprove(row.id)}
        />
      ))}
    </ul>
  );
}
