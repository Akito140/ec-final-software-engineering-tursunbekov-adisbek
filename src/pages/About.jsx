// Страница «О направлении» (/about): что такое программная инженерия, главное о программе и навыки (FR-09), тест (FR-27).
import Quiz from '../components/Quiz.jsx'
import { direction, facts, skills, steps, stepsLead } from '../data/about.js'
import { questions, quizLead, results } from '../data/quiz.js'
import { useInView } from '../hooks/useInView.js'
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

      <section className="about-section about-direction" aria-labelledby="about-direction-title">
        <h2 id="about-direction-title">{ui.about.directionTitle}</h2>
        <p className="about-direction-lead">{direction.lead}</p>
        <div className="about-direction-text">
          {direction.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>

      <section className="about-section about-process" aria-labelledby="about-steps-title">
        <div className="about-process-head">
          <h2 id="about-steps-title">{ui.about.stepsTitle}</h2>
          <p>{stepsLead}</p>
        </div>
        <ol className="about-steps">
          {steps.map((step) => (
            <li className="about-step" key={step.id}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
              <p className="about-step-example">{step.example}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="about-section" aria-labelledby="about-facts-title">
        <h2 id="about-facts-title">{ui.about.factsTitle}</h2>
        {/* Факты — пары «подпись: значение», поэтому список определений <dl>:
            экранный чтец так и прочитает «Формат — очно, в Бишкеке» */}
        <dl className="about-facts">
          {facts.map((fact) => (
            <div className="about-fact" key={fact.id}>
              <dt>{fact.label}</dt>
              <dd>
                {fact.value}
                {fact.share && <ShareDots share={fact.share} />}
                {/* Пояснение — часть того же значения, поэтому внутри <dd> */}
                {fact.note && <span className="about-fact-note">{fact.note}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Пока навыков нет — блока нет */}
      {realSkills.length > 0 && (
        <section className="about-section" aria-labelledby="about-skills-title">
          <h2 id="about-skills-title">{ui.about.skillsTitle}</h2>
          {/* Нумерованный список: номера «01», «02»… рисует CSS-счётчик */}
          <ol className="about-skills-list">
            {realSkills.map((skill) => (
              <li key={skill.id}>{skill.text}</li>
            ))}
          </ol>
        </section>
      )}

      <div className="about-section">
        <Quiz lead={quizLead} questions={questions} results={results} />
      </div>
    </div>
  )
}

// Доля десятью точками: 70% — семь закрашены. Только рисунок, само число написано рядом
function ShareDots({ share }) {
  const [ref, inView] = useInView(1)

  return (
    <span className={inView ? 'share-dots is-shown' : 'share-dots'} ref={ref} aria-hidden="true">
      {Array.from({ length: 10 }, (_, index) => (
        <span className={index < share * 10 ? 'is-filled' : undefined} style={{ '--index': index }} key={index} />
      ))}
    </span>
  )
}
