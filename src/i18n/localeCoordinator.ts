/**
 * Coordinador de idioma: único responsable de cambiar el idioma activo,
 * html[lang], html[dir] y la preferencia guardada en el navegador.
 */
import i18n from 'i18next'
import { availableLocales, DEFAULT_LOCALE, isLocaleAvailable, type SupportedLocale } from './localeAvailability'

const STORAGE_KEY = 'caseflow.locale'

function canonicalize(locale: string): string | null {
  try {
    return Intl.getCanonicalLocales(locale)[0] ?? null
  } catch {
    return null
  }
}

function directionOf(locale: string): 'ltr' | 'rtl' {
  try {
    const info = new Intl.Locale(locale) as Intl.Locale & {
      getTextInfo?: () => { direction: 'ltr' | 'rtl' }
      textInfo?: { direction: 'ltr' | 'rtl' }
    }
    return info.getTextInfo?.().direction ?? info.textInfo?.direction ?? 'ltr'
  } catch {
    return 'ltr'
  }
}

/** Mejor coincidencia disponible para una etiqueta (exacta o por idioma base). */
function matchAvailable(candidate: string): SupportedLocale | null {
  const canonical = canonicalize(candidate)
  if (!canonical) return null
  if (isLocaleAvailable(canonical)) return canonical
  const base = canonical.split('-')[0].toLowerCase()
  return availableLocales().find((l) => l.split('-')[0].toLowerCase() === base) ?? null
}

function readSaved(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

/** Orden: preferencia guardada válida → idiomas del navegador → idioma por defecto. */
export function resolveInitialLocale(): SupportedLocale {
  const saved = readSaved()
  if (saved) {
    const canonical = canonicalize(saved)
    if (canonical && isLocaleAvailable(canonical)) return canonical
  }
  for (const lang of navigator.languages ?? [navigator.language]) {
    const match = lang ? matchAvailable(lang) : null
    if (!match) continue
    if (!isLocaleAvailable(match)) continue
    return match
  }
  return DEFAULT_LOCALE
}

export function applyDocumentLocale(locale: string) {
  document.documentElement.lang = locale
  document.documentElement.dir = directionOf(locale)
}

let switchSequence = 0

/** Cambia el idioma sin recargar. Ignora peticiones superadas por otra más reciente. */
export async function switchLocale(requested: string): Promise<SupportedLocale> {
  const ticket = ++switchSequence
  const canonical = canonicalize(requested)
  let target: SupportedLocale = DEFAULT_LOCALE
  if (canonical && isLocaleAvailable(canonical)) target = canonical
  if (!isLocaleAvailable(target)) return commit(DEFAULT_LOCALE)
  if (!i18n.hasResourceBundle(target, 'translation')) {
    // Los recursos se empaquetan con la aplicación; sin ellos se vuelve al idioma por defecto.
    return switchSequence === ticket ? commit(DEFAULT_LOCALE) : (i18n.language as SupportedLocale)
  }
  await i18n.changeLanguage(target)
  if (ticket !== switchSequence) return i18n.language as SupportedLocale
  return commit(target)
}

function commit(locale: SupportedLocale): SupportedLocale {
  applyDocumentLocale(locale)
  try {
    localStorage.setItem(STORAGE_KEY, locale)
  } catch {
    // Almacenamiento no disponible: el idioma sigue activo durante la sesión.
  }
  return locale
}
