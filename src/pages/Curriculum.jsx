// Страница «Учебный план» (/curriculum): дорожная карта из трёх курсов. Выбранный курс показывает,
// что изучают в этом году: на 1 курсе — школьную программу, на 2 и 3 — предметы по семестрам (FR-10).
import { useId, useRef, useState } from 'react'
import { courses, curriculum } from '../data/curriculum.js'
import { useUi } from '../hooks/useUi.js'
import './Curriculum.css'

// Управление с клавиатуры по шаблону «Вкладки» из WAI-ARIA APG: клавиша → номер следующего курса.
// Ряд курсов горизонтальный на любой ширине, поэтому стрелки влево и вправо; с краю — по кругу
const keySteps = {
  ArrowLeft: (index, count) => (index - 1 + count) % count,
  ArrowRight: (index, count) => (index + 1) % count,
  Home: () => 0,
  End: (index, count) => count - 1,
}

// Семестры курса со своими предметами: курс хранит только их id
const semestersOf = (course) => course.semesterIds.map((id) => curriculum.find((semester) => semester.id === id))

export default function Curriculum() {
  // При открытии страницы выбран 1 курс (FR-10)
  const [selectedIndex, setSelectedIndex] = useState(0)
  // Кнопки курсов: стрелкой переводим фокус на соседнюю
  const tabRefs = useRef([])
  // Уникальная приставка для id: связывает кнопку курса с его панелью
  const baseId = useId()
  const ui = useUi()
  const tabId = (course) => `${baseId}-tab-${course.id}`
  const panelId = (course) => `${baseId}-panel-${course.id}`

  // Подпись под номером курса: «Школьная программа» или «Семестры 1–2».
  // ⁠ — «склейка» после тире: на узкой колонке «1–2» не разорвётся на «1–» и «2»
  function courseCaption(course) {
    if (course.semesterIds.length === 0) return ui.curriculum.school
    return `${ui.curriculum.semesters} ${course.semesterIds[0]}–⁠${course.semesterIds.at(-1)}`
  }

  // Выбор и фокус переходят вместе: в ряду в Tab попадает только выбранный курс
  // (roving tabindex), поэтому один Tab с курсов ведёт сразу к панели, а не через 3 кнопки
  function handleKeyDown(event, index) {
    const step = keySteps[event.key]
    if (!step) return

    event.preventDefault() // Home и End не должны прокручивать страницу
    const next = step(index, courses.length)
    setSelectedIndex(next)
    tabRefs.current[next].focus()
  }

  return (
    <>
      <section className="container page-intro">
        <h1>{ui.pages.curriculum}</h1>
        <p className="curriculum-lead">{ui.curriculum.lead}</p>
        <p className="curriculum-note">{ui.curriculum.afterGrade11}</p>
      </section>

      <div className="container curriculum">
        {/* --progress — доля ширины до выбранного курса: по ней CSS рисует пройденную часть маршрута */}
        <div
          className="roadmap"
          role="tablist"
          aria-label={ui.curriculum.tabsLabel}
          style={{ '--progress': selectedIndex / courses.length }}
        >
          {courses.map((course, index) => {
            const isSelected = index === selectedIndex

            return (
              <button
                key={course.id}
                ref={(element) => {
                  tabRefs.current[index] = element
                }}
                className="roadmap-tab"
                id={tabId(course)}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={panelId(course)}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setSelectedIndex(index)}
                onKeyDown={(event) => handleKeyDown(event, index)}
              >
                <span className="roadmap-node" aria-hidden="true" />
                {/* Пробел между словом и цифрой — чтобы экранный чтец прочитал «Курс 2», а не «Курс2» */}
                <span className="roadmap-label">{ui.curriculum.course}</span>{' '}
                <span className="roadmap-number">{course.id}</span>
                {/* Запятая только для экранного чтеца: «Курс 2, Семестры 1–2», а не «Курс 2 Семестры 1–2» */}
                <span className="roadmap-caption">
                  <span className="visually-hidden">, </span>
                  {courseCaption(course)}
                </span>
              </button>
            )
          })}
        </div>

        {/* Панель у каждого курса своя, невыбранные спрятаны через hidden: так aria-controls
            каждой кнопки указывает на существующий элемент. tabIndex 0 — в панели нет ссылок,
            и без него с клавиатуры до предметов не добраться */}
        {courses.map((course, index) => (
          <div
            key={course.id}
            className="course-panel"
            id={panelId(course)}
            role="tabpanel"
            aria-labelledby={tabId(course)}
            tabIndex={0}
            hidden={index !== selectedIndex}
          >
            {course.semesterIds.length === 0 ? (
              <p className="course-school">{ui.curriculum.schoolProgram}</p>
            ) : (
              semestersOf(course).map((semester) => (
                <section className="semester" key={semester.id} aria-labelledby={`${panelId(course)}-${semester.id}`}>
                  <h2 className="semester-title" id={`${panelId(course)}-${semester.id}`}>
                    {ui.curriculum.semester} {semester.id}
                  </h2>
                  {semester.subjects.length > 0 ? (
                    <ul className="semester-subjects">
                      {semester.subjects.map((subject) => (
                        <li key={subject}>{subject}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="semester-pending">{ui.curriculum.subjectsPending}</p>
                  )}
                </section>
              ))
            )}
          </div>
        ))}
      </div>
    </>
  )
}
