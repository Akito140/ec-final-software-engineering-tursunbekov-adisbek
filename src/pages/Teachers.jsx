// Страница «Преподаватели» (/teachers): карточки из src/data/teachers.js (FR-12).
// В карточке фото, предметы (подпись), имя и 1–2 предложения о человеке.
import Card from '../components/Card.jsx'
import { teachers } from '../data/teachers.js'
import { useUi } from '../hooks/useUi.js'
import './Teachers.css'

export default function Teachers() {
  const ui = useUi()

  return (
    <div className="container teachers">
      <div className="page-intro">
        <h1>{ui.pages.teachers}</h1>
        <p className="teachers-lead">{ui.teachers.lead}</p>
      </div>

      <ul className="card-grid">
        {teachers.map((teacher) => (
          <li key={teacher.id}>
            <Card
              title={teacher.name}
              caption={teacher.subjects.join(', ')}
              text={teacher.about}
              image={`/images/teachers/${teacher.id}.jpg`}
              imageAlt={teacher.name}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
