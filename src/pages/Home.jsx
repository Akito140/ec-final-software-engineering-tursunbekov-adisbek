// Главная (/): первый экран с колоннами, четыре семестра, три преимущества, проекты и призыв подать заявку (FR-05, FR-07).
import { Link } from 'react-router-dom'
import ApplyLink from '../components/ApplyLink.jsx'
import Colonnade from '../components/Colonnade.jsx'
import HeroColumns from '../components/HeroColumns.jsx'
import Pillars from '../components/Pillars.jsx'
import ProjectDots from '../components/ProjectDots.jsx'
import StudyColumn from '../components/StudyColumn.jsx'
import { curriculum } from '../data/curriculum.js'
import { advantages, featuredProjects, hero } from '../data/home.js'
import { nerdsUrl, projects } from '../data/projects.js'
import { technologies } from '../data/technologies.js'
import { useUi } from '../hooks/useUi.js'
import './Home.css'

// Проекты от языка не зависят: собираем один раз при загрузке
const featured = featuredProjects.map((id) => {
  const project = projects.find((item) => item.id === id)
  return { ...project, url: `${nerdsUrl}/projects/${project.nerdsId}` }
})

export default function Home() {
  const ui = useUi()

  // «Python, Git, … SQL и Docker». Союз берём из перевода: Intl.ListFormat кыргызского не знает и ставит «and»
  const names = technologies.map((item) => item.title)
  const technologyList = `${names.slice(0, -1).join(', ')} ${ui.home.and} ${names.at(-1)}`

  // Текст семестра начинается с курса: семестры 1–4 — это 2 и 3 курс, а не первые два года
  const semesters = curriculum.map(({ id, course, subjects }) => ({
    id,
    title: `${ui.curriculum.semester} ${id}`,
    text: [
      `${ui.curriculum.courses[course]}.`,
      subjects.length ? `${subjects.join(', ')}.` : `${ui.curriculum.subjectsPending}.`,
      id === curriculum.length && ui.home.diploma,
    ]
      .filter(Boolean)
      .join(' '),
  }))

  return (
    <div className="home">
      <section className="hero dark" aria-labelledby="hero-title">
        <div className="hero-text">
          <h1 className="hero-title" id="hero-title">
            {/* Каждое слово на своей строке и выезжает отдельно */}
            {ui.home.title.split(' ').map((word) => (
              <span className="hero-line" key={word}>
                <span>{word} </span>
              </span>
            ))}
          </h1>
          <p className="hero-lead">{hero.lead}</p>
          <div className="hero-actions">
            <ApplyLink variant="button" />
            <Link className="text-link" to="/curriculum">
              {ui.home.more}
            </Link>
          </div>
        </div>
        <HeroColumns />
      </section>

      <section className="study dark" aria-labelledby="study-title">
        <div className="study-head">
          <h2 id="study-title">{ui.home.studyTitle}</h2>
          <p className="home-lead">
            {ui.home.studyLead} {technologyList}.
          </p>
        </div>
        <StudyColumn semesters={semesters} />
      </section>

      <section className="advantages" aria-labelledby="advantages-title">
        <h2 id="advantages-title">{ui.home.advantagesTitle}</h2>
        <Pillars items={advantages} />
      </section>

      <section className="home-projects" aria-labelledby="home-projects-title">
        <div>
          <h2 id="home-projects-title">{ui.home.projectsTitle}</h2>
          <p className="home-lead">{ui.home.projectsLead}</p>
        </div>
        <ProjectDots projects={featured} />
        <Link className="text-link" to="/projects">
          {ui.home.allProjects}
        </Link>
      </section>

      <section className="dark" aria-labelledby="home-apply-title">
        <Colonnade>
          <h2 id="home-apply-title">{ui.home.applyTitle}</h2>
          <ApplyLink variant="button" />
        </Colonnade>
      </section>
    </div>
  )
}
