// Страница «Главная» (/). Заглушка: содержимое — задача 7 из docs/PLAN.md.
import { ui } from '../data/ui.js'

export default function Home() {
  return (
    <section className="container page-intro">
      <h1>{ui.pages.home}</h1>
    </section>
  )
}
