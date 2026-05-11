import { useState, useEffect } from 'react'
import { t, type Lang } from './translations'

const LANG_KEY = 'visage_lang'

function stored(): Lang {
  return (localStorage.getItem(LANG_KEY) as Lang) || 'bg'
}

let currentLang: Lang = stored()
const listeners = new Set<() => void>()

function setLangGlobal(lang: Lang) {
  currentLang = lang
  localStorage.setItem(LANG_KEY, lang)
  listeners.forEach(fn => fn())
}

export function useLang() {
  const [, forceUpdate] = useState(0)

  useEffect(() => {
    const fn = () => forceUpdate(n => n + 1)
    listeners.add(fn)
    return () => { listeners.delete(fn) }
  }, [])

  return {
    lang: currentLang,
    tr: t[currentLang],
    toggle: () => setLangGlobal(currentLang === 'bg' ? 'en' : 'bg'),
    setLang: setLangGlobal,
  }
}
