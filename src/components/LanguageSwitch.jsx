// Переключатель языка интерфейса RU / EN / KG (FR-03, FR-04): в шапке, на телефоне — в окне меню.
import { languages, setLanguage, useLanguage } from '../hooks/useUi.js'
import './LanguageSwitch.css'

export default function LanguageSwitch() {
  const current = useLanguage()

  // Кнопки, а не ссылки: язык меняется на месте, адрес страницы тот же.
  // aria-pressed — выбранный язык: экранный чтец скажет «нажата», на экране он подчёркнут.
  // lang у кнопки — чтобы «English» прочитался по-английски, а «Кыргызча» — по-кыргызски
  return (
    <div className="lang-switch" role="group" aria-label={current.ui.header.language}>
      {languages.map((language) => (
        <button
          key={language.id}
          className="lang-option"
          type="button"
          lang={language.id}
          aria-pressed={language.id === current.id}
          onClick={() => setLanguage(language.id)}
        >
          {language.label}
          <span className="visually-hidden"> {language.name}</span>
        </button>
      ))}
    </div>
  )
}
