// Предметы семестра по темам: «Разработка — Java, веб…». Нужен главной и учебному плану (FR-10).
import { useUi } from '../hooks/useUi.js'
import './SubjectAreas.css'

/**
 * @param {object} props
 * @param {Record<string, string[]>} props.subjects — предметы семестра, ключ — тема (src/data/curriculum.js)
 * @param {string[]} props.areas — какие темы показать и в каком порядке
 */
export default function SubjectAreas({ subjects, areas }) {
  const ui = useUi()
  // В семестре есть не все темы: пустую строку не рисуем
  const filled = areas.filter((area) => subjects[area]?.length)

  if (!filled.length) return <p className="subjects-pending">{ui.curriculum.subjectsPending}</p>

  return (
    <dl className="subject-areas">
      {filled.map((area) => (
        <div className={`subject-area subject-area-${area}`} key={area}>
          <dt>{ui.curriculum.areas[area]}</dt>
          {subjects[area].map((subject) => (
            <dd key={subject}>{subject}</dd>
          ))}
        </div>
      ))}
    </dl>
  )
}
