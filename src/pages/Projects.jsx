// Страница «Проекты студентов» (/projects): карточки из src/data/projects.js (FR-14).
// Каждая ведёт на страницу проекта на площадке колледжа: там полное описание, демо и код.
// Вверху — сколько студенты заработали на проектах. Над карточками — избранные проекты из точек. Временно: их место на главной, вернутся туда позже.
import Card from '../components/Card.jsx'
import DotNumber from '../components/DotNumber.jsx'
import ProjectDots from '../components/ProjectDots.jsx'
import { featuredProjects } from '../data/home.js'
import { earnings, nerdsUrl, projects } from '../data/projects.js'
import { useLanguage } from '../hooks/useUi.js'
import './Projects.css'

// Проекты от языка не зависят: собираем один раз при загрузке
const featured = featuredProjects.map((id) => {
  const project = projects.find((item) => item.id === id)
  return { ...project, url: `${nerdsUrl}/projects/${project.nerdsId}` }
})

export default function Projects() {
  const { id: language, ui } = useLanguage()
  // Дата на языке сайта. Кыргызский знают не все браузеры — тогда по-русски (как в NewsMeta.jsx)
  const earningsDate = new Intl.DateTimeFormat([language, 'ru'], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(earnings.date))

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

      <div className="projects-earned">
        <DotNumber value={earnings.value} />
        <div>
          <p className="projects-earned-text">{ui.projects.earned}</p>
          <p className="projects-earned-source">
            {ui.projects.earnedSource} <time dateTime={earnings.date}>{earningsDate}</time>
          </p>
        </div>
      </div>

      <section className="projects-showcase" aria-labelledby="projects-showcase-title">
        <div>
          <h2 id="projects-showcase-title">{ui.home.projectsTitle}</h2>
          <p className="projects-showcase-lead">{ui.home.projectsLead}</p>
        </div>
        <ProjectDots projects={featured} />
      </section>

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
