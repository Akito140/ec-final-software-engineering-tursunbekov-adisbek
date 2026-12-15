// Общая карточка для преподавателей, проектов, новостей и технологий: всё содержимое приходит через props.
import { Link } from 'react-router-dom'
import { useUi } from '../hooks/useUi.js'
import './Card.css'

/**
 * @param {object} props
 * @param {string} props.title — заголовок: имя, название проекта, новости или технологии
 * @param {import('react').ReactNode} [props.caption] — подпись над заголовком: предмет, категория, дата
 * @param {string} [props.text] — короткий текст, 1–2 предложения
 * @param {string} [props.image] — адрес фото; пока фото нет, на его месте сетка точек
 * @param {string} [props.imageAlt] — что на фото; обязателен, если есть image
 * @param {string} [props.mediaLabel] — надпись на сетке точек, когда фото нет: «Заглушка: это не реальная новость»
 * @param {import('react').ReactNode} [props.icon] — SVG-иконка вместо фото (для технологий)
 * @param {string} [props.href] — куда ведёт карточка: «/news/1» внутри сайта или полный адрес снаружи
 * @param {string} [props.linkText] — текст ссылки, обязателен вместе с href: «Читать новость»
 * @param {2 | 3} [props.headingLevel] — 2, если над карточками только h1 страницы; 3, если они внутри раздела с h2
 */
export default function Card({ title, caption, text, image, imageAlt, mediaLabel, icon, href, linkText, headingLevel = 2 }) {
  const Heading = `h${headingLevel}`
  const ui = useUi()

  return (
    <article className={href ? 'card card-linked' : 'card'}>
      {/* Заголовок первым в разметке: экранный чтец, переходя по заголовкам, попадает
          сразу на название карточки. На экране фото и подпись стоят выше — это делает CSS order */}
      <Heading className="card-title">{title}</Heading>
      {caption && <p className="card-caption">{caption}</p>}
      {renderMedia(icon, image, imageAlt, mediaLabel)}
      {text && <p className="card-text">{text}</p>}
      {href && renderLink(href, linkText, title, ui.newTab)}
    </article>
  )
}

// Верх карточки: иконка, фото или заглушка из точек того же размера, чтобы ряд карточек был ровным
function renderMedia(icon, image, imageAlt, mediaLabel) {
  if (icon) {
    // Иконка — украшение: название технологии и так написано в заголовке
    return (
      <div className="card-icon" aria-hidden="true">
        {icon}
      </div>
    )
  }

  if (image) {
    // lazy: фото ниже первого экрана грузятся, только когда до них долистали
    return <img className="card-media card-photo" src={image} alt={imageAlt} loading="lazy" decoding="async" />
  }

  // Надпись — важное предупреждение, поэтому её читает и экранный чтец; без надписи точки — украшение
  if (mediaLabel) {
    return (
      <div className="card-media card-placeholder">
        <p className="card-media-label">{mediaLabel}</p>
      </div>
    )
  }

  return <div className="card-media card-placeholder" aria-hidden="true" />
}

// Ссылка карточки. На экране — короткий глагол («Читать новость»), а экранный чтец
// слышит ещё и название: в списке ссылок пять одинаковых «Читать новость» не различить.
// newTabText — подсказка «откроется в новой вкладке» на текущем языке
function renderLink(href, linkText, title, newTabText) {
  const content = (
    <>
      {linkText}
      <span className="visually-hidden">: {title}</span>
    </>
  )

  // Свои страницы открываем через роутер, без перезагрузки; чужие сайты — в новой вкладке
  if (href.startsWith('/')) {
    return (
      <Link className="card-link" to={href}>
        {content}
      </Link>
    )
  }

  return (
    <a className="card-link" href={href} target="_blank" rel="noreferrer">
      {content}
      <span className="visually-hidden"> ({newTabText})</span>
    </a>
  )
}
