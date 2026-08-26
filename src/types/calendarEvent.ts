export type CalendarEventDraft = {
  fecha: string;
  hora: string;
  formato: string;
  objetivo: string;
  aprobado: boolean;
  diaDeclarado?: string;
  diaCoincide: boolean;
};
