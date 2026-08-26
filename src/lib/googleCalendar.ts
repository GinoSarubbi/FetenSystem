import type { CalendarEventDraft } from "@/types/calendarEvent";

const TIMEZONE = "America/Argentina/Buenos_Aires";
const DURATION_MINUTES = 15;

function toRFC3339(fecha: string, hora: string): string {
  return `${fecha}T${hora}:00`;
}

function addMinutes(fecha: string, hora: string, minutes: number): string {
  const [h, m] = hora.split(":").map(Number);
  const date = new Date(`${fecha}T00:00:00`);
  date.setHours(h, m + minutes);
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${fecha}T${hh}:${mm}:00`;
}

export async function createCalendarEvent(
  accessToken: string,
  calendarId: string,
  event: CalendarEventDraft,
  title: string
): Promise<{ id: string }> {
  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        summary: title,
        description: event.objetivo || undefined,
        start: { dateTime: toRFC3339(event.fecha, event.hora), timeZone: TIMEZONE },
        end: {
          dateTime: addMinutes(event.fecha, event.hora, DURATION_MINUTES),
          timeZone: TIMEZONE,
        },
      }),
    }
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Google Calendar respondió ${res.status}: ${text}`);
  }

  const data = await res.json();
  return { id: data.id };
}
