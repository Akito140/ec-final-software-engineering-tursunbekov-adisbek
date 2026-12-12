// Страница «Одна новость» (/news/:id). Заглушка: содержимое — задача 16 из docs/PLAN.md.
import { ui } from '../data/ui.js'

export default function NewsArticle() {
  return (
    <section className="container page-intro">
      <h1>{ui.pages.newsArticle}</h1>
    </section>
  )
}
