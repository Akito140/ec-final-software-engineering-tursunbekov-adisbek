// Страница «Проекты студентов» (/projects): карточки из src/data/projects.js (FR-14).
// Каждая ведёт на страницу проекта на площадке колледжа: там полное описание, демо и код.
import Card from '../components/Card.jsx'
import { nerdsUrl, projects } from '../data/projects.js'
import { useUi } from '../hooks/useUi.js'
import './Projects.css'

export default function Projects() {
  const ui = useUi()

  return (
    <div className="container projects">
      <div className="page-intro">
        <h1>{ui.pages.projects}</h1>
        <p className="projects-lead">{ui.projects.lead}</p>
        <a className="projects-link" href={nerdsUrl} target="_blank" rel="noreferrer">
          {ui.projects.all}
          <span className="visually-hidden"> ({ui.newTab})</span>
        </a>
      </div>

      <ul className="card-grid">
        {projects.map((project) => (
          <li key={project.id}>
            <Card
              title={project.title}
              caption={`${ui.projects.categories[project.category]} · ${project.author}`}
              text={project.text}
              image={project.image}
              imageAlt={project.imageAlt}
              href={`${nerdsUrl}/projects/${project.nerdsId}`}
              linkText={ui.projects.open}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
