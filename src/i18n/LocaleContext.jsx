import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { strings } from './strings.js'
import { topics } from './topics.js'
import { accountStrings } from './accountStrings.js'

const LocaleContext = createContext(null)
const STORAGE_KEY = 'hadar-lang'
const LANGS = ['ar', 'en', 'fr']

function readLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (LANGS.includes(saved)) return saved
  } catch (error) {
    /* storage blocked, fall back */
  }
  return 'ar'
}

export function LocaleProvider({ children }) {
  const [lang, setLang] = useState(readLang)

  useEffect(() => {
    const root = document.documentElement
    root.dataset.lang = lang
    root.lang = lang
    root.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem(STORAGE_KEY, lang)
    } catch (error) {
      /* storage blocked, ignore */
    }
  }, [lang])

  const value = useMemo(
    () => ({
      lang,
      setLang,
      languages: LANGS,
      t: { ...strings[lang], ...accountStrings[lang] },
      topics: topics[lang],
      dir: lang === 'ar' ? 'rtl' : 'ltr',
    }),
    [lang]
  )

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}

export function useLocale() {
  const value = useContext(LocaleContext)
  if (!value) throw new Error('useLocale must be used inside LocaleProvider')
  return value
}
