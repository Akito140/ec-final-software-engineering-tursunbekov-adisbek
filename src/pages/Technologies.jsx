// Страница «Технологии» (/technologies): языки и инструменты по группам, у каждого — иконка, название и для чего он (FR-11).
// Нажали на технологию — под ней печатается пример кода.
import { useState } from 'react'
import CodeTyper from '../components/CodeTyper.jsx'
import TechIcon from '../components/TechIcon.jsx'
import { techGroups, technologies } from '../data/technologies.js'
import { useUi } from '../hooks/useUi.js'
import './Technologies.css'

export default function Technologies() {
  const ui = useUi()

  return (
    <div className="container technologies">
      <div className="page-intro">
        <h1>{ui.pages.technologies}</h1>
        <p className="technologies-lead">{ui.technologies.lead}</p>
      </div>

      {techGroups.map((group) => (
        <section className="tech-group" key={group} aria-labelledby={`tech-${group}`}>
          <h2 id={`tech-${group}`}>{ui.technologies.groups[group]}</h2>
          <div className="tech-list">
            {technologies
              .filter((technology) => technology.group === group)
              .map((technology) => (
                <Technology key={technology.id} technology={technology} />
              ))}
          </div>
        </section>
      ))}
    </div>
  )
}

// Строка списка на <details>: браузер сам открывает её по клику, Enter и пробелу.
// Одинаковый name — открыта только одна: открыли следующую, прошлая закрылась
function Technology({ technology }) {
  const [open, setOpen] = useState(false)

  return (
    <details className="tech" name="technology" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary className="tech-summary">
        <span className="tech-icon">
          <TechIcon name={technology.icon} />
        </span>
        <h3>{technology.title}</h3>
        <span className="tech-text">{technology.text}</span>
        <span className="tech-toggle" aria-hidden="true" />
      </summary>
      {/* Код печатается при каждом открытии: закрыли — убрали, открыли — начался сначала */}
      <div className="tech-code dark">{open && <CodeTyper code={technology.code} running />}</div>
    </details>
  )
}
