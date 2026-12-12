// Страница «Технологии» (/technologies). Заглушка: содержимое — задача 12 из docs/PLAN.md.
import { ui } from '../data/ui.js'

export default function Technologies() {
  return (
    <section className="container page-intro">
      <h1>{ui.pages.technologies}</h1>
    </section>
  )
}
