// Страница «Учебный план» (/curriculum): дорожная карта из 4 семестров направления (2 и 3 курс),
// выбранный семестр показывает свои предметы (FR-10).
import { useId, useRef, useState } from 'react'
import { curriculum } from '../data/curriculum.js'
import { useUi } from '../hooks/useUi.js'
import './Curriculum.css'

// Управление с клавиатуры по шаблону «Вкладки» из WAI-ARIA APG: клавиша → номер следующего семестра.
// Ряд семестров горизонтальный на любой ширине, поэтому стрелки влево и вправо; с краю — по кругу
const keySteps = {
  ArrowLeft: (index, count) => (index - 1 + count) % count,
  ArrowRight: (index, count) => (index + 1) % count,
  Home: () => 0,
  End: (index, count) => count - 1,
}

export default function Curriculum() {
  // При открытии страницы выбран семестр 1 (FR-10)
  const [selectedIndex, setSelectedIndex] = useState(0)
  // Кнопки семестров: стрелкой переводим фокус на соседнюю
  const tabRefs = useRef([])
  // Уникальная приставка для id: связывает кнопку семестра с его списком предметов
  const baseId = useId()
  const ui = useUi()
  const tabId = (semester) => `${baseId}-tab-${semester.id}`
  const panelId = (semester) => `${baseId}-panel-${semester.id}`

  // Выбор и фокус переходят вместе: в ряду в Tab попадает только выбранный семестр
  // (roving tabindex), поэтому один Tab с семестров ведёт сразу к предметам, а не через 4 кнопки
  function handleKeyDown(event, index) {
    const step = keySteps[event.key]
    if (!step) return

    event.preventDefault() // Home и End не должны прокручивать страницу
    const next = step(index, curriculum.length)
    setSelectedIndex(next)
    tabRefs.current[next].focus()
  }

  return (
    <>
      <section className="container page-intro">
        <h1>{ui.pages.curriculum}</h1>
        <p className="curriculum-lead">{ui.curriculum.lead}</p>
      </section>

      <div className="container curriculum">
        {/* --progress — доля ширины до выбранного семестра: по ней CSS рисует пройденную часть маршрута */}
        <div
          className="roadmap"
          role="tablist"
          aria-label={ui.curriculum.tabsLabel}
          style={{ '--progress': selectedIndex / curriculum.length }}
        >
          {curriculum.map((semester, index) => {
            const isSelected = index === selectedIndex

            return (
              <button
                key={semester.id}
                ref={(element) => {
                  tabRefs.current[index] = element
                }}
                className="roadmap-tab"
                id={tabId(semester)}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={panelId(semester)}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setSelectedIndex(index)}
                onKeyDown={(event) => handleKeyDown(event, index)}
              >
                <span className="roadmap-node" aria-hidden="true" />
                {/* Пробел между словом и цифрой — чтобы экранный чтец прочитал «Семестр 3», а не «Семестр3» */}
                <span className="roadmap-label">{ui.curriculum.semester}</span>{' '}
                <span className="roadmap-number">{semester.id}</span>
                {/* Курс под номером. Запятая только для экранного чтеца: «Семестр 1, 2 курс», а не «Семестр 1 2 курс» */}
                <span className="roadmap-course">
                  <span className="visually-hidden">, </span>
                  {ui.curriculum.courses[semester.course]}
                </span>
              </button>
            )
          })}
        </div>

        {/* Панель у каждого семестра своя, невыбранные спрятаны через hidden: так aria-controls
            каждой кнопки указывает на существующий элемент. tabIndex 0 — в панели нет ссылок,
            и без него с клавиатуры до предметов не добраться */}
        {curriculum.map((semester, index) => (
          <div
            key={semester.id}
            className="semester-panel"
            id={panelId(semester)}
            role="tabpanel"
            aria-labelledby={tabId(semester)}
            tabIndex={0}
            hidden={index !== selectedIndex}
          >
            {semester.subjects.length > 0 ? (
              <ul className="semester-subjects">
                {semester.subjects.map((subject) => (
                  <li key={subject}>{subject}</li>
                ))}
              </ul>
            ) : (
              <p className="semester-pending">{ui.curriculum.subjectsPending}</p>
            )}
          </div>
        ))}
      </div>
    </>
  )
}
