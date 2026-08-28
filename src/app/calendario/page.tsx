"use client";

import { useCalendarLoader } from "@/hooks/useCalendarLoader";
import { useCalendarPreview } from "@/hooks/useCalendarPreview";
import { getBrand } from "@/config/brands";
import { Sidebar } from "@/components/Sidebar";
import { ErrorBanner } from "@/components/ErrorBanner";
import { CalendarUploadForm } from "@/components/CalendarUploadForm";
import { CalendarEventList } from "@/components/CalendarEventList";
import { CalendarResultBanner } from "@/components/CalendarResultBanner";
import { CalendarPreview } from "@/components/CalendarPreview";

export default function CalendarioPage() {
  const {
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
  } = useCalendarLoader();
  const { embedUrl, loading: loadingPreview } = useCalendarPreview(brandId);

  return (
    <div className="flex min-h-screen bg-bg">
      <Sidebar brandId={brandId} onBrandChange={setBrandId} />

      <main className="min-w-0 flex-1">
        <header className="bg-primary px-6 py-7 text-white md:px-10">
          <h1 className="flex items-center gap-2 text-2xl font-semibold md:text-3xl">
            Calendario de contenidos
          </h1>
          <p className="mt-1 text-sm text-white/70">
            Subí la presentación del mes y cargá el calendario a Google Calendar.
          </p>
        </header>

        <section className="mx-auto max-w-7xl px-6 py-8 md:px-10">
          <CalendarUploadForm
            file={file}
            onFileChange={setFile}
            brandId={brandId}
            onBrandChange={setBrandId}
            plataforma={plataforma}
            onPlataformaChange={setPlataforma}
            loading={loading}
            onExtract={extract}
          />

          {error && <ErrorBanner message={error} />}

          {results && <CalendarResultBanner results={results} />}

          <CalendarPreview
            embedUrl={embedUrl}
            loading={loadingPreview}
            brandLabel={getBrand(brandId).label}
          />

          <CalendarEventList
            events={events}
            selected={selected}
            onToggle={toggleSelected}
            creating={creating}
            onCreate={createEvents}
          />
        </section>
      </main>
    </div>
  );
}
