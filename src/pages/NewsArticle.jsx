// Страница «Новость» (/news/:id): заголовок, дата, категория, фото и полный текст (FR-17).
// Если новости с таким id нет — «Новость не найдена» и ссылка на список (FR-18).
import { Link, useParams } from 'react-router-dom'
import NewsMeta from '../components/NewsMeta.jsx'
import { news } from '../data/news.js'
import { useUi } from '../hooks/useUi.js'
import './NewsArticle.css'

export default function NewsArticle() {
  const ui = useUi()
  const { id } = useParams()
  const item = news.find((entry) => entry.id === id)

  if (!item) {
    return (
      <section className="container page-intro">
        <h1>{ui.news.notFound}</h1>
        <Link className="news-article-back" to="/news">
          {ui.news.allNews}
        </Link>
      </section>
    )
  }

  return (
    <article className="container news-article">
      <div className="page-intro">
        <Link className="news-article-back" to="/news">
          {ui.news.back}
        </Link>
        <p className="news-article-meta">
          <NewsMeta item={item} />
        </p>
        <h1>{item.title}</h1>
      </div>

      {/* Фото 3:2 (docs/BRAND.md, раздел 6). Пока его нет — сетка точек, как в карточке.
          У ненастоящей новости на точках надпись: её читает и экранный чтец */}
      {item.image ? (
        <img className="news-article-media news-article-photo from-dots" src={item.image} alt={item.imageAlt} />
      ) : item.placeholder ? (
        <div className="news-article-media news-article-placeholder">
          <p className="news-article-label">{ui.news.placeholder}</p>
        </div>
      ) : (
        <div className="news-article-media news-article-placeholder" aria-hidden="true" />
      )}

      <div className="news-article-text">
        {item.text.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </article>
  )
}
