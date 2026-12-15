// Главная (/): первый экран с колоннами, четыре семестра, мини-терминал, три преимущества и призыв подать заявку (FR-05, FR-07, FR-28).
import { Link } from 'react-router-dom'
import ApplyLink from '../components/ApplyLink.jsx'
import Colonnade from '../components/Colonnade.jsx'
import HeroColumns from '../components/HeroColumns.jsx'
import Pillars from '../components/Pillars.jsx'
import StudyColumn from '../components/StudyColumn.jsx'
import SubjectAreas from '../components/SubjectAreas.jsx'
import Terminal from '../components/Terminal.jsx'
import { curriculum, programAreas } from '../data/curriculum.js'
import { advantages, hero, terminalFiles } from '../data/home.js'
import { technologies } from '../data/technologies.js'
import { useUi } from '../hooks/useUi.js'
import './Home.css'

export default function Home() {
  const ui = useUi()

  // «Python, Git, … SQL и Docker». Союз берём из перевода: Intl.ListFormat кыргызского не знает и ставит «and»
  const names = technologies.map((item) => item.title)
  const technologyList = `${names.slice(0, -1).join(', ')} ${ui.home.and} ${names.at(-1)}`

  // Рядом с семестром — курс: семестры 1–4 — это 2 и 3 курс, а не первые два года. Под ним — предметы по темам:
  // здесь только предметы направления, общие — в учебном плане
  const semesters = curriculum.map(({ id, course, subjects }) => ({
    id,
    title: `${ui.curriculum.semester} ${id}`,
    note: ui.curriculum.courses[course],
    content: (
      <>
        <SubjectAreas subjects={subjects} areas={programAreas} />
        {id === curriculum.length && <p className="semester-diploma">{ui.home.diploma}</p>}
      </>
    ),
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

      <section className="first-code" aria-labelledby="first-code-title">
        <div>
          <h2 id="first-code-title">{ui.home.terminalTitle}</h2>
          <p className="home-lead">{ui.home.terminalLead}</p>
        </div>
        <Terminal files={terminalFiles} />
      </section>

      <section className="advantages" aria-labelledby="advantages-title">
        <h2 id="advantages-title">{ui.home.advantagesTitle}</h2>
        <Pillars items={advantages} />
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
