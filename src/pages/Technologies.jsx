// Страница «Технологии» (/technologies): языки и инструменты с объяснением, для чего каждый (FR-11).
import Card from '../components/Card.jsx'
import TechIcon from '../components/TechIcon.jsx'
import { technologies } from '../data/technologies.js'
import { useUi } from '../hooks/useUi.js'
import './Technologies.css'

export default function Technologies() {
  const ui = useUi()

  return (
    <div className="container technologies">
      <div className="page-intro">
        <h1>{ui.pages.technologies}</h1>
      </div>

      <ul className="card-grid">
        {technologies.map((technology) => (
          <li key={technology.id}>
            <Card title={technology.title} text={technology.text} icon={<TechIcon name={technology.icon} />} />
          </li>
        ))}
      </ul>
    </div>
  )
}
