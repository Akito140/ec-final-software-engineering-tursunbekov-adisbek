// Страница «О направлении» (/about). Заглушка: содержимое — задача 8 из docs/PLAN.md.
import { ui } from '../data/ui.js'

export default function About() {
  return (
    <section className="container page-intro">
      <h1>{ui.pages.about}</h1>
    </section>
  )
}
