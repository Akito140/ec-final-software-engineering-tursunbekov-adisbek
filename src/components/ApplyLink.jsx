// Ссылка «Подать заявку»: открывает приём заявок на сайте колледжа в новой вкладке (FR-05). Одна на шапку и главную.
import { useUi } from '../hooks/useUi.js'
import './ApplyLink.css'

// Своей формы заявки на сайте нет (раздел 7 SRS). FR-05 называет адрес временным решением:
// если команда его заменит, менять только здесь
const ADMISSION_URL = 'https://college.edu.kg/admissions'

// variant: quiet — тихая ссылка для шапки, button — главная кнопка первого экрана (на лазурите).
// rel="noopener" без noreferrer: колледж видит, что абитуриент пришёл с нашего сайта
export default function ApplyLink({ variant = 'quiet' }) {
  const ui = useUi()

  return (
    <a className={`apply apply-${variant}`} href={ADMISSION_URL} target="_blank" rel="noopener">
      <span className="apply-ring" aria-hidden="true" />
      <span className="apply-text">{ui.apply}</span>
      <span className="visually-hidden"> ({ui.newTab})</span>
    </a>
  )
}
