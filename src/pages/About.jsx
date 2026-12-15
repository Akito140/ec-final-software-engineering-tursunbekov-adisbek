// Страница «О направлении» (/about): главное о программе и навыки выпускника (FR-09).
import { facts, skills } from '../data/about.js'
import { useUi } from '../hooks/useUi.js'
import './About.css'

// Заглушки (draft: true в src/data/about.js) на сайте не показываем
const realSkills = skills.filter((skill) => !skill.draft)

export default function About() {
  const ui = useUi()

  return (
    <div className="container about">
      <div className="page-intro">
        <h1>{ui.pages.about}</h1>
      </div>

      {/* Факты — пары «подпись: значение», поэтому список определений <dl>:
          экранный чтец так и прочитает «Формат — очно, в Бишкеке» */}
      <dl className="about-facts">
        {facts.map((fact) => (
          <div className="about-fact" key={fact.id}>
            <dt>{fact.label}</dt>
            <dd>
              {fact.value}
              {/* Пояснение — часть того же значения, поэтому внутри <dd> */}
              {fact.note && <span className="about-fact-note">{fact.note}</span>}
            </dd>
          </div>
        ))}
      </dl>

      {/* Пока навыков нет — блока нет */}
      {realSkills.length > 0 && (
        <section className="about-skills" aria-labelledby="about-skills-title">
          <h2 id="about-skills-title">{ui.about.skillsTitle}</h2>
          {/* Нумерованный список: номера «01», «02»… рисует CSS-счётчик */}
          <ol className="about-skills-list">
            {realSkills.map((skill) => (
              <li key={skill.id}>{skill.text}</li>
            ))}
          </ol>
        </section>
      )}
    </div>
  )
}
