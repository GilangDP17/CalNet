import { useEffect, useState, type ReactNode } from 'react'
import { LANGUAGE_STORAGE_KEY, LanguageContext, translations, type Language } from './language'

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => localStorage.getItem(LANGUAGE_STORAGE_KEY) === 'id' ? 'id' : 'en')

  useEffect(() => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language)
    document.documentElement.lang = language
    document.title = language === 'id' ? 'CalNet | Alat Jaringan IPv4' : 'CalNet | IPv4 Network Tool'
  }, [language])

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t: translations[language] }}>
      {children}
    </LanguageContext.Provider>
  )
}
