// Страница «Учебный план» (/curriculum): дорожная карта из трёх курсов. Нажали на курс — видно, что изучают
// в этом году: его семестры и предметы по темам (FR-10).
import { useId, useRef, useState } from 'react'
import SubjectAreas from '../components/SubjectAreas.jsx'
import { allAreas, courses, curriculum } from '../data/curriculum.js'
import { useUi } from '../hooks/useUi.js'
import './Curriculum.css'

// Где на дороге стоят курсы, в процентах от ширины и высоты карты. Те же точки — у линии ROAD ниже
const STOPS = [
  { x: 0, y: 92 },
  { x: 35, y: 60 },
  { x: 70, y: 28 },
]
const FINISH = { x: 100, y: 5 }
// Дорога поднимается от 1 курса к диплому: у каждой остановки ровная площадка, между ними подъём
const ROAD = 'M0 92 C17 92 18 60 35 60 S53 28 70 28 S86 5 100 5'

// Управление с клавиатуры по шаблону «Вкладки» из WAI-ARIA APG: клавиша → номер следующего курса.
// Курсы идут слева направо на любой ширине, поэтому стрелки влево и вправо; с краю — по кругу
const keySteps = {
  ArrowLeft: (index, count) => (index - 1 + count) % count,
  ArrowRight: (index, count) => (index + 1) % count,
  Home: () => 0,
  End: (index, count) => count - 1,
}

export default function Curriculum() {
  // Открыт 2 курс: с него начинается направление и первый семестр (FR-10)
  const [selectedIndex, setSelectedIndex] = useState(1)
  // Кнопки курсов: стрелкой переводим фокус на соседнюю
  const tabRefs = useRef([])
  // Уникальная приставка для id: связывает кнопку курса с его описанием
  const baseId = useId()
  const ui = useUi()
  const tabId = (course) => `${baseId}-tab-${course.id}`
  const panelId = (course) => `${baseId}-panel-${course.id}`

  // Выбор и фокус переходят вместе: в ряду в Tab попадает только выбранный курс
  // (roving tabindex), поэтому один Tab с курсов ведёт сразу к предметам, а не через все кнопки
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
      </section>

      <div className="container curriculum">
        <div className="road" style={{ '--passed': `${STOPS[selectedIndex].x}%` }}>
          {/* Дорога растягивается под ширину экрана, а толщина линий — нет (non-scaling-stroke в CSS).
              Точками — весь путь, сплошной поверх — путь до выбранного курса */}
          <svg className="road-map" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path className="road-ahead" d={ROAD} />
            <path className="road-passed" d={ROAD} />
          </svg>

          <div className="road-stops" role="tablist" aria-label={ui.curriculum.tabsLabel}>
            {courses.map((course, index) => {
              const isSelected = index === selectedIndex
              const semesters = semestersOf(course)

              return (
                <button
                  key={course.id}
                  ref={(element) => {
                    tabRefs.current[index] = element
                  }}
                  className="road-stop"
                  style={{ left: `${STOPS[index].x}%`, top: `${STOPS[index].y}%` }}
                  id={tabId(course)}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={panelId(course)}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => setSelectedIndex(index)}
                  onKeyDown={(event) => handleKeyDown(event, index)}
                >
                  <span className="road-node" aria-hidden="true" />
                  <span className="road-course">{ui.curriculum.courses[course.id]}</span>{' '}
                  <span className="road-note">
                    {semesters.length
                      ? `${ui.curriculum.semesters} ${semesters.map((semester) => semester.id).join(', ')}`
                      : ui.curriculum.school}
                  </span>
                </button>
              )
            })}
          </div>

          <p className="road-finish" style={{ top: `${FINISH.y}%` }}>
            {ui.curriculum.finish}
          </p>
        </div>

        {/* Панель у каждого курса своя, невыбранные спрятаны через hidden: так aria-controls
            каждой кнопки указывает на существующий элемент. tabIndex 0 — в панели нет ссылок,
            и без него с клавиатуры до предметов не добраться */}
        {courses.map((course, index) => (
          <div
            key={course.id}
            className="course"
            id={panelId(course)}
            role="tabpanel"
            aria-labelledby={tabId(course)}
            tabIndex={0}
            hidden={index !== selectedIndex}
          >
            <p className="course-text">{course.text}</p>
            <div className="course-semesters">
              {semestersOf(course).map((semester) => (
                <section className="course-semester" key={semester.id}>
                  <h2>
                    {ui.curriculum.semester} {semester.id}
                  </h2>
                  <SubjectAreas subjects={semester.subjects} areas={allAreas} />
                </section>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

// Семестры курса. У 1 курса их нет: там школьная программа
function semestersOf(course) {
  return curriculum.filter((semester) => semester.course === course.id)
}
