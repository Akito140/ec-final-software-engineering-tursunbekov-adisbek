// Страница «Новости» (/news). Заглушка: содержимое — задача 15 из docs/PLAN.md.
import { ui } from '../data/ui.js'

export default function News() {
  return (
    <section className="container page-intro">
      <h1>{ui.pages.news}</h1>
    </section>
  )
}
