/** 2026-01-15T14:30:00Z → 2026-01-15 14:30 UTC */
export function formatDate(iso: string): string {
  return iso.replace('T', ' ').replace(/:\d{2}Z$/, ' UTC');
}

/** Fecha actual en el formato de la API: ISO 8601 UTC sin milisegundos. */
export function nowIsoUtc(): string {
  return new Date().toISOString().slice(0, 19) + 'Z';
}
