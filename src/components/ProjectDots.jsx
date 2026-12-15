// Избранные проекты студентов: слева названия, справа обложка выбранного проекта, сложенная из точек.
import { useEffect, useRef, useState } from 'react'
import { startHalftone } from '../columns/halftone.js'
import { useUi } from '../hooks/useUi.js'
import './ProjectDots.css'

// projects: [{ id, title, text, image, imageAlt, url }]
export default function ProjectDots({ projects }) {
  const ui = useUi()
  const [active, setActive] = useState(0)
  const canvas = useRef(null)
  const halftone = useRef(null)
  const project = projects[active]

  useEffect(() => {
    halftone.current = startHalftone(canvas.current)
    return () => halftone.current.stop()
  }, [])

  // Волна новой обложки идёт с той высоты, на которой стоит название
  const { image } = project
  const from = (active + 0.5) / projects.length
  useEffect(() => {
    // Обложка не загрузилась — остаются название, описание и ссылка
    halftone.current.show(image, from).catch(() => {})
  }, [image, from])

  return (
    <>
      <ul className="project-names">
        {projects.map((item, index) => (
          <li key={item.id}>
            <button
              type="button"
              aria-pressed={index === active}
              onClick={() => setActive(index)}
              onPointerEnter={(event) => event.pointerType === 'mouse' && setActive(index)}
            >
              {item.title}
            </button>
          </li>
        ))}
      </ul>

      <div className="project-view">
        <canvas className="project-cover" ref={canvas} role="img" aria-label={project.imageAlt} />
        <div className="project-info" aria-live="polite">
          <p>{project.text}</p>
          <a className="text-link" href={project.url} target="_blank" rel="noopener">
            {ui.home.openProject} {project.title}
            <span className="visually-hidden"> ({ui.newTab})</span>
          </a>
        </div>
      </div>
    </>
  )
}
