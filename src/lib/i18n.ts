import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import en from '../locales/en.json'
import uk from '../locales/uk.json'

const savedLanguage = localStorage.getItem(
  'green4ukr-language'
)

const initialLanguage =
  savedLanguage === 'uk' ? 'uk' : 'en'

void i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: en,
      },
      uk: {
        translation: uk,
      },
    },

    lng: initialLanguage,

    fallbackLng: 'en',

    supportedLngs: ['en', 'uk'],

    interpolation: {
      escapeValue: false,
    },
  })

document.documentElement.lang = initialLanguage

i18n.on('languageChanged', language => {
  localStorage.setItem(
    'green4ukr-language',
    language
  )

  document.documentElement.lang = language
})

export default i18n