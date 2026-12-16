import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import enGB from './locales/en-GB.json'
import esES from './locales/es-ES.json'
import { DEFAULT_LOCALE } from './localeAvailability'
import { applyDocumentLocale, resolveInitialLocale } from './localeCoordinator'

const initialLocale = resolveInitialLocale()

i18n.use(initReactI18next).init({
  resources: {
    'es-ES': { translation: esES },
    'en-GB': { translation: enGB },
  },
  lng: initialLocale,
  fallbackLng: DEFAULT_LOCALE,
  supportedLngs: ['es-ES', 'en-GB'],
  load: 'currentOnly',
  // React ya escapa el contenido al renderizar.
  interpolation: { escapeValue: false },
})

applyDocumentLocale(initialLocale)

export default i18n
