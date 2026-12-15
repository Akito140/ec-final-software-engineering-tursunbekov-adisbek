// Страница «Преподаватели» (/teachers): карусель с фото, именем и предметами, по нажатию — рассказ о человеке (FR-12).
// Всё берётся из src/data/teachers.js: добавили туда человека — он появился в карусели.
import TeacherCarousel from '../components/TeacherCarousel.jsx'
import { teachers } from '../data/teachers.js'
import { useUi } from '../hooks/useUi.js'
import './Teachers.css'

export default function Teachers() {
  const ui = useUi()

  return (
    <div className="teachers dark">
      <div className="container">
        <div className="teachers-head">
          <h1>{ui.pages.teachers}</h1>
          <p className="teachers-lead">
            {ui.teachers.lead} {ui.teachers.hint}
          </p>
        </div>
        <TeacherCarousel teachers={teachers} />
      </div>
    </div>
  )
}
