// Страница «Контакты» (/contacts). Заглушка: содержимое — задача 17 из docs/PLAN.md.
import { ui } from '../data/ui.js'

export default function Contacts() {
  return (
    <section className="container page-intro">
      <h1>{ui.pages.contacts}</h1>
    </section>
  )
}
