// Главная (/): первый экран с названием направления и кнопкой «Подать заявку», три преимущества (FR-05, FR-07).
import { Link } from 'react-router-dom'
import ApplyLink from '../components/ApplyLink.jsx'
import DotColumns from '../components/DotColumns.jsx'
import { advantages, hero } from '../data/home.js'
import { useUi } from '../hooks/useUi.js'
import './Home.css'

export default function Home() {
  const ui = useUi()

  return (
    <>
      <section className="hero dark" aria-labelledby="hero-title">
        <div className="hero-inner">
          <div className="hero-text">
            <h1 className="hero-title" id="hero-title">
              {ui.home.title}
            </h1>
            <p className="hero-lead">{hero.lead}</p>
            <div className="hero-actions">
              <ApplyLink variant="button" />
              <Link className="hero-more" to="/curriculum">
                {ui.home.more}
              </Link>
            </div>
          </div>

          <DotColumns notes={hero.notes} />
        </div>
      </section>

      <section className="container advantages" aria-labelledby="advantages-title">
        <h2 className="advantages-title" id="advantages-title">
          {ui.home.advantagesTitle}
        </h2>
        <ol className="advantages-list">
          {advantages.map((item) => (
            <li className="advantages-item" key={item.id}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
