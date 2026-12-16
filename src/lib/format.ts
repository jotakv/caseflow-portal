const dateFormatter = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

const dateTimeFormatter = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

/** Fecha corta en la zona horaria del navegador; texto alternativo si falta. */
export function formatDate(iso: string | null, empty = 'Sin enviar'): string {
  return iso ? dateFormatter.format(new Date(iso)) : empty
}

export function formatDateTime(iso: string | null, empty = 'Sin enviar'): string {
  return iso ? dateTimeFormatter.format(new Date(iso)) : empty
}

export const SITE_NAME = 'CaseFlow'

/** Formato de título: "<Página> — CaseFlow"; la portada usa solo "CaseFlow". */
export function pageTitle(page?: string): string {
  return page ? `${page} — ${SITE_NAME}` : SITE_NAME
}
