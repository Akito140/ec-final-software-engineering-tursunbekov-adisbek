// Язык интерфейса RU / EN / KG (FR-03, FR-04).
// Тексты — в src/data/: ui.js на русском (основной), переводы — ui.en.js и ui.ky.js.
// Компонент берёт тексты так: const ui = useUi(). Сменили язык — React перерисует каждый такой компонент.
import { useSyncExternalStore } from 'react'
import { ui as ru } from '../data/ui.js'
import { en } from '../data/ui.en.js'
import { ky } from '../data/ui.ky.js'

// Перевод может быть неполным: в ui.js добавили строку, а перевести её ещё не успели.
// Тогда на её месте русский текст, и страница не ломается. Набор ключей задаёт русский словарь:
// ключ, которого в ui.js уже нет, из перевода на сайт не попадёт
function withFallback(base, translation) {
  if (translation == null) return base
  if (Array.isArray(base)) return base.map((item, index) => withFallback(item, translation[index]))
  if (base !== null && typeof base === 'object') {
    return Object.fromEntries(Object.entries(base).map(([key, value]) => [key, withFallback(value, translation[key])]))
  }
  return translation
}

// id — код языка по ISO 639-1, он же lang у <html>. У кыргызского это ky: KG — код страны,
// а код языка kg — это конго. На кнопке — привычное KG.
// name — название языка на нём самом: свой язык человек найдёт, даже если не понимает текущий.
// Словари собираем один раз при загрузке: тексты во время работы не меняются
export const languages = [
  { id: 'ru', label: 'RU', name: 'Русский', ui: ru },
  { id: 'en', label: 'EN', name: 'English', ui: withFallback(ru, en) },
  { id: 'ky', label: 'KG', name: 'Кыргызча', ui: withFallback(ru, ky) },
]

// ---------- Выбранный язык ----------
// Хранится здесь, в модуле, а не в состоянии компонента: он общий для всего сайта.
// Компоненты подписываются на него через useSyncExternalStore — так React советует читать внешние данные

const STORAGE_KEY = 'language'
const listeners = new Set()

// Язык из прошлого визита (FR-04), иначе русский. localStorage бывает запрещён в настройках браузера,
// тогда он бросает ошибку: сайт работает дальше, только язык не запоминается
function readSavedLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return languages.find((language) => language.id === saved) ?? languages[0]
  } catch {
    return languages[0]
  }
}

let current = readSavedLanguage()
// lang у <html> — по нему экранный чтец выбирает произношение. Ставим до первой отрисовки
document.documentElement.lang = current.id

export function setLanguage(id) {
  const next = languages.find((language) => language.id === id)
  if (!next || next === current) return

  current = next
  document.documentElement.lang = id
  try {
    localStorage.setItem(STORAGE_KEY, id)
  } catch {
    // Не сохранилось — язык всё равно сменился, просто до перезагрузки страницы
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getCurrent() {
  return current
}

// Текущий язык целиком: { id, label, name, ui }. Нужен переключателю
export function useLanguage() {
  return useSyncExternalStore(subscribe, getCurrent)
}

// Тексты интерфейса на текущем языке: const ui = useUi(), дальше как раньше — ui.pages.home
export function useUi() {
  return useLanguage().ui
}
