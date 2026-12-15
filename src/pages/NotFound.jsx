// Страница 404: открывается на любом несуществующем адресе (FR-24).
import { Link } from 'react-router-dom'
import { useUi } from '../hooks/useUi.js'
import './NotFound.css'

export default function NotFound() {
  const ui = useUi()

  return (
    <section className="container page-intro">
      <p className="not-found-code">{ui.notFound.code}</p>
      <h1>{ui.notFound.title}</h1>
      <Link className="not-found-link" to="/">
        {ui.notFound.link}
      </Link>
    </section>
  )
}
