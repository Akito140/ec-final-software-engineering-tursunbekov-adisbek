// Профессии выпускника: нажали на название — рядом, чем занят такой специалист и что из программы ему пригодится (FR-13).
import { useState } from 'react'
import { useUi } from '../hooks/useUi.js'
import TechIcon from './TechIcon.jsx'
import './Professions.css'

/**
 * @param {object} props
 * @param {{ id: string, title: string, text: string, tech: string[] }[]} props.items — профессии
 * @param {{ id: string, title: string, icon: string }[]} props.technologies — откуда брать названия и иконки для tech
 */
export default function Professions({ items, technologies }) {
  const ui = useUi()
  const [active, setActive] = useState(0)
  const profession = items[active]
  const useful = technologies.filter((technology) => profession.tech.includes(technology.id))

  return (
    <div className="professions">
      <ul className="profession-names">
        {items.map((item, index) => (
          <li key={item.id}>
            <button type="button" aria-pressed={index === active} onClick={() => setActive(index)}>
              {item.title}
            </button>
          </li>
        ))}
      </ul>

      {/* aria-live — экранный чтец сам прочитает описание, когда выбрали другую профессию */}
      <div className="profession dark" aria-live="polite">
        {/* key — новая профессия проявляется заново */}
        <div className="profession-content" key={profession.id}>
          <h3>{profession.title}</h3>
          <p className="profession-text">{profession.text}</p>
          <p className="profession-useful">{ui.career.useful}</p>
          <ul className="profession-tech">
            {useful.map((technology) => (
              <li key={technology.id}>
                <TechIcon name={technology.icon} />
                {technology.title}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
