import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { isLocaleAvailable } from '../i18n/localeAvailability'
import { switchLocale } from '../i18n/localeCoordinator'
import Icon from './Icon'

/** Selector de idioma: delega todo cambio en el coordinador. */
export default function LanguageSelector() {
  const { t, i18n } = useTranslation()
  const id = useId()
  // Lista literal filtrada: el validador de localización comprueba que cada idioma pasa por isLocaleAvailable.
  const locales: string[] = ['es-ES', 'en-GB'].filter((locale) => isLocaleAvailable(locale))
  if (locales.length < 2) return null

  return (
    <div className="language-selector">
      <label htmlFor={id} className="visually-hidden">
        {t('language.label')}
      </label>
      <div className="select-wrap">
        <select
          id={id}
          className="select select--compact"
          value={i18n.resolvedLanguage ?? i18n.language}
          onChange={(e) => void switchLocale(e.target.value)}
          data-bidi-id="language-selector"
        >
          {locales.map((locale) => (
            <option key={locale} value={locale} lang={locale}>
              {t(`language.names.${locale}`)}
            </option>
          ))}
        </select>
        <Icon name="chevron" size={16} />
      </div>
    </div>
  )
}
