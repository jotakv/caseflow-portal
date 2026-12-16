const cache = new Map<string, Intl.DateTimeFormat>()

function formatter(locale: string, style: 'date' | 'dateTime'): Intl.DateTimeFormat {
  const key = `${locale}|${style}`
  let f = cache.get(key)
  if (!f) {
    f =
      style === 'date'
        ? new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' })
        : new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    cache.set(key, f)
  }
  return f
}

/** Fecha corta en el idioma activo y la zona horaria del navegador. */
export function formatDate(iso: string, locale: string): string {
  return formatter(locale, 'date').format(new Date(iso))
}

export function formatDateTime(iso: string, locale: string): string {
  return formatter(locale, 'dateTime').format(new Date(iso))
}

export const SITE_NAME = 'CaseFlow'

/** Formato de título: "<Página> — CaseFlow"; la portada usa solo "CaseFlow". */
export function pageTitle(page?: string): string {
  return page ? `${page} — ${SITE_NAME}` : SITE_NAME
}
