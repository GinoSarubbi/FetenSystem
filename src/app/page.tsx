"use client";

import { useCopyRows } from "@/hooks/useCopyRows";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { FilterBar } from "@/components/FilterBar";
import { ErrorBanner } from "@/components/ErrorBanner";
import { EmptyState } from "@/components/EmptyState";
import { RowList } from "@/components/RowList";

export default function Page() {
  const {
    brandId,
    setBrandId,
    table,
    setTable,
    onlyPending,
    setOnlyPending,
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
    pendientes,
    load,
    handleApprove,
    handleGenerate,
    handleTranslate,
  } = useCopyRows();

  return (
    <div className="flex min-h-screen bg-bg">
      <Sidebar brandId={brandId} onBrandChange={setBrandId} />

      <main className="min-w-0 flex-1">
        <Header loading={loading} pendientes={pendientes} brandId={brandId} />

        <section className="mx-auto max-w-[100rem] px-6 py-8 md:px-10">
          <FilterBar
            table={table}
            onTableChange={setTable}
            onlyPending={onlyPending}
            onOnlyPendingChange={setOnlyPending}
            search={search}
            onSearchChange={setSearch}
            dateFilter={dateFilter}
            onDateFilterChange={setDateFilter}
            pilarFilter={pilarFilter}
            onPilarFilterChange={setPilarFilter}
            pilarOptions={pilarOptions}
            formatoFilter={formatoFilter}
            onFormatoFilterChange={setFormatoFilter}
            formatoOptions={formatoOptions}
            onLoad={load}
          />

          {error && <ErrorBanner message={error} />}

          {loading && <p className="text-sm text-ink/50">Cargando estrategias...</p>}

          {!loading && filteredRows.length === 0 && !error && (
            <EmptyState table={table} />
          )}

          <RowList
            rows={filteredRows}
            drafts={drafts}
            approvedIds={approvedIds}
            generatingId={generatingId}
            translatingId={translatingId}
            savingId={savingId}
            onDraftChange={setDraft}
            onGenerate={handleGenerate}
            onTranslate={handleTranslate}
            onApprove={handleApprove}
          />
        </section>
      </main>
    </div>
  );
}
