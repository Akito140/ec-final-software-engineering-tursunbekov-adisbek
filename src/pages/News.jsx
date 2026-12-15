// Страница «Новости» (/news): список от новых к старым (FR-15) и фильтр по категориям (FR-16).
// Самая свежая новость с фото стоит первой и крупно, остальные — сеткой под ней.
// Выбранная категория хранится в адресе: /news?category=achievements. Так фильтр переживает
// переход в новость и кнопку «Назад» браузера, а ссылку с фильтром можно отправить другому.
import { useSearchParams } from 'react-router-dom'
import Card from '../components/Card.jsx'
import NewsMeta from '../components/NewsMeta.jsx'
import { news } from '../data/news.js'
import { useUi } from '../hooks/useUi.js'
import './News.css'

// Новости от языка не зависят: сортируем один раз при загрузке. Даты ГГГГ-ММ-ДД сравниваются как строки
const sortedNews = [...news].sort((a, b) => b.date.localeCompare(a.date))
// Кнопки фильтра — из категорий, которые реально есть в новостях, в порядке первого появления
const categories = [...new Set(sortedNews.map((item) => item.category))]

export default function News() {
  const ui = useUi()
  const [searchParams, setSearchParams] = useSearchParams()

  // Неизвестная категория в адресе (опечатка, старая ссылка) — показываем все новости
  const requested = searchParams.get('category')
  const active = categories.includes(requested) ? requested : null
  const visibleNews = active ? sortedNews.filter((item) => item.category === active) : sortedNews
  // Заглушку крупно не показываем: у неё нет фото. Нет ни одной новости с фото — все идут сеткой
  const lead = visibleNews.find((item) => item.image)
  const rest = visibleNews.filter((item) => item !== lead)

  // replace: смена фильтра не плодит записей в истории — «Назад» уводит со страницы, а не по фильтрам
  function selectCategory(category) {
    setSearchParams(category ? { category } : {}, { replace: true })
  }

  return (
    <div className="container news">
      <div className="page-intro">
        <h1>{ui.pages.news}</h1>
      </div>

      <div className="news-filter" role="group" aria-label={ui.news.filterLabel}>
        {[null, ...categories].map((category) => (
          <button
            key={category ?? 'all'}
            type="button"
            className="news-filter-option"
            aria-pressed={category === active}
            onClick={() => selectCategory(category)}
          >
            {category ? (ui.news.categories[category] ?? category) : ui.news.all}
          </button>
        ))}
      </div>

      {/* key — при смене фильтра список новый и проявляется заново: видно, что фильтр сработал */}
      <div className="news-list" key={active ?? 'all'}>
        {lead && (
          <div className="news-lead">
            <Card
              title={lead.title}
              caption={<NewsMeta item={lead} />}
              text={lead.text[0]}
              image={lead.image}
              imageAlt={lead.imageAlt}
              href={`/news/${lead.id}`}
              linkText={ui.news.read}
            />
          </div>
        )}

        {rest.length > 0 && (
          <ul className="card-grid">
            {rest.map((item) => (
              <li key={item.id}>
                <Card
                  title={item.title}
                  caption={<NewsMeta item={item} />}
                  image={item.image}
                  imageAlt={item.imageAlt}
                  mediaLabel={item.placeholder ? ui.news.placeholder : undefined}
                  href={`/news/${item.id}`}
                  linkText={ui.news.read}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
