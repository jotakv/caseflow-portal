/**
 * Módulo gestionado de disponibilidad de idiomas (lo actualiza add-localization).
 * Todo selector, detección o cambio de idioma debe pasar por isLocaleAvailable.
 * Debe coincidir con unavailableLocales de .powerpages-localization.json.
 */
export const SUPPORTED_LOCALES = ['es-ES', 'en-GB'] as const
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number]

export const DEFAULT_LOCALE: SupportedLocale = 'es-ES'

/** Idiomas configurados pero todavía no habilitados (pendientes de verificación). */
const unavailableLocales: readonly string[] = ['en-GB']

function isConfiguredLocale(locale: string): locale is SupportedLocale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(locale)
}

export function isLocaleAvailable(locale: string): locale is SupportedLocale {
  if (!isConfiguredLocale(locale)) return false
  return !unavailableLocales.includes(locale)
}

export function availableLocales(): SupportedLocale[] {
  return SUPPORTED_LOCALES.filter((locale) => isLocaleAvailable(locale))
}
