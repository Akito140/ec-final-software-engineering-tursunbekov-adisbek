// Страница «Новости» (/news): список от новых к старым (FR-15) и фильтр по категориям (FR-16).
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

      <ul className="card-grid">
        {visibleNews.map((item) => (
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
    </div>
  )
}
