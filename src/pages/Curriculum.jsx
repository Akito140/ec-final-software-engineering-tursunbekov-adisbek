// Страница «Учебный план» (/curriculum): дорожная карта из трёх курсов — полёт между колоннами.
// Выбрали курс — видно, что изучают в этом году: короткий текст и предметы по семестрам (FR-10).
import CourseFlight from '../components/CourseFlight.jsx'
import { useUi } from '../hooks/useUi.js'
import './Curriculum.css'

export default function Curriculum() {
  const ui = useUi()

  return (
    <>
      <section className="container page-intro curriculum-intro">
        <h1>{ui.pages.curriculum}</h1>
        <p className="curriculum-lead">{ui.curriculum.lead}</p>
      </section>
      <CourseFlight />
    </>
  )
}
