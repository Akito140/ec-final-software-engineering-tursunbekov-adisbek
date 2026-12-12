// Страница «Учебный план» (/curriculum). Заглушка: содержимое — задача 9 из docs/PLAN.md.
import { ui } from '../data/ui.js'

export default function Curriculum() {
  return (
    <section className="container page-intro">
      <h1>{ui.pages.curriculum}</h1>
    </section>
  )
}
