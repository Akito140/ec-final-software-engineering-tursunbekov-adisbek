// Подпись новости «дата · категория»: в карточке списка и на странице новости (FR-15, FR-17).
import { useLanguage } from '../hooks/useUi.js'

const dateOptions = { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }

/**
 * @param {object} props
 * @param {{ date: string, category: string }} props.item — новость из src/data/news.js
 */
export default function NewsMeta({ item }) {
  const { id: language, ui } = useLanguage()
  // Дата на языке сайта: «1 ноября 2026 г.», «November 1, 2026». timeZone UTC — та же, в которой
  // new Date читает строку ГГГГ-ММ-ДД, иначе к западу от Гринвича день съехал бы на вчера.
  // Кыргызский знают не все браузеры — тогда дата по-русски, а не по-английски
  const date = new Intl.DateTimeFormat([language, 'ru'], dateOptions).format(new Date(item.date))

  return (
    <>
      <time dateTime={item.date}>{date}</time> · {ui.news.categories[item.category] ?? item.category}
    </>
  )
}
