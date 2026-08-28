import { useEffect, useState } from "react";

/** Trae la URL de embed del Google Calendar de la marca activa, si está configurado. */
export function useCalendarPreview(brandId: string) {
  const [embedUrl, setEmbedUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/calendar/embed-url?brandId=${encodeURIComponent(brandId)}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setEmbedUrl(data.embedUrl ?? null);
      })
      .catch(() => {
        if (!cancelled) setEmbedUrl(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [brandId]);

  return { embedUrl, loading };
}
