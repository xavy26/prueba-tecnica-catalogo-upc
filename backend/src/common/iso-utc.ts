const ISO_UTC_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;

/** Fecha ISO 8601 UTC estricta (YYYY-MM-DDTHH:mm:ssZ) y existente en el calendario. */
export function parseIsoUtc(value: string): Date | null {
  if (!ISO_UTC_RE.test(value)) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return toIsoUtc(d) === value ? d : null;
}

/** Formato de la API: sin milisegundos, siempre UTC. */
export function toIsoUtc(date: Date): string {
  return date.toISOString().slice(0, 19) + 'Z';
}
