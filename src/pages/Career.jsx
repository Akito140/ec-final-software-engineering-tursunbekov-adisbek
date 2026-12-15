// Страница «Карьера» (/career): профессии выпускника, производственная практика в 3 семестре и компании-партнёры (FR-13).
import { Link } from 'react-router-dom'
import Professions from '../components/Professions.jsx'
import { internship, partners, professions } from '../data/career.js'
import { curriculum } from '../data/curriculum.js'
import { technologies } from '../data/technologies.js'
import { useInView } from '../hooks/useInView.js'
import { useUi } from '../hooks/useUi.js'
import './Career.css'

// Заглушки (draft: true в src/data/career.js) на сайте не показываем
const realProfessions = professions.filter((profession) => !profession.draft)
const internshipParagraphs = internship.paragraphs.filter((paragraph) => !paragraph.draft)

export default function Career() {
  const ui = useUi()

  return (
    <>
      <section className="container page-intro">
        <h1>{ui.pages.career}</h1>
        <p className="career-lead">{ui.career.lead}</p>
      </section>

      <div className="container career">
        {/* Пока профессий нет — блока нет: пустой заголовок абитуриенту не нужен */}
        {realProfessions.length > 0 && (
          <section className="career-section" aria-labelledby="career-professions-title">
            <h2 id="career-professions-title">{ui.career.professionsTitle}</h2>
            <p className="career-section-lead">{ui.career.professionsLead}</p>
            <Professions items={realProfessions} technologies={technologies} />
          </section>
        )}

        <section className="career-section" aria-labelledby="career-internship-title">
          <h2 id="career-internship-title">{ui.career.internshipTitle}</h2>
          <div className="internship">
            <InternshipRoute semester={internship.semester} />
            <div className="internship-text">
              {internshipParagraphs.map((paragraph) => (
                <p key={paragraph.id}>{paragraph.text}</p>
              ))}
              {/* То же действие, что на главной, — та же подпись (docs/BRAND.md, «Тон голоса») */}
              <Link className="career-link" to="/curriculum">
                {ui.home.more}
              </Link>
            </div>
          </div>
        </section>

        <section className="career-section" aria-labelledby="career-partners-title">
          <h2 id="career-partners-title">{ui.career.partnersTitle}</h2>
          <ul className="career-partners">
            {partners.map((partner) => (
              <li className="partner" key={partner.id}>
                {/* Есть файл логотипа — показываем его, нет — заглушку той же ячейки.
                    У заглушки роль картинки и то же название, что было бы в alt */}
                {partner.logo ? (
                  <img
                    className={partner.invert ? 'partner-logo is-inverted' : 'partner-logo'}
                    src={partner.logo}
                    alt={partner.name}
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <div className="partner-logo partner-placeholder" role="img" aria-label={partner.name} />
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}

// Маршрут из семестров, как дорожная карта на «Учебном плане»: семестр стажировки отмечен,
// путь до него — сплошная линия, после — точки (дальше — профессия).
// Только рисунок: номер семестра стоит и в тексте рядом, поэтому экранный чтец маршрут пропускает
function InternshipRoute({ semester }) {
  const ui = useUi()
  // Линия доходит до семестра практики, когда маршрут увидели
  const [ref, inView] = useInView()
  // id семестра — его номер (src/data/curriculum.js), --progress — доля ширины до отмеченного узла
  const progress = inView ? (semester - 1) / curriculum.length : 0

  return (
    <div className="internship-route" aria-hidden="true" ref={ref}>
      <p className="internship-route-label">{ui.career.semesters}</p>
      <ol className="internship-steps" style={{ '--progress': progress }}>
        {curriculum.map((step) => (
          <li key={step.id} className={step.id === semester ? 'internship-step is-current' : 'internship-step'}>
            {step.id}
          </li>
        ))}
      </ol>
    </div>
  )
}
