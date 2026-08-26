import { Icon } from "@/components/Icon";

type EmptyStateProps = {
  table: string;
};

export function EmptyState({ table }: EmptyStateProps) {
  return (
    <div className="rounded-2xl bg-surface p-8 text-center shadow-card">
      <Icon name="inbox" className="text-3xl text-ink/30" />
      <p className="mt-2 text-sm text-ink/50">
        No hay filas para mostrar en &ldquo;{table}&rdquo;.
      </p>
    </div>
  );
}
