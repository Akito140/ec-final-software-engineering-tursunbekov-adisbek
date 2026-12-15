// Тест «Подходит ли тебе программирование?»: вопросы по одному, результат в конце (FR-27).
// Каждый ответ кладёт в колонну из точек один барабан: сразу видно, сколько вопросов осталось.
import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useUi } from '../hooks/useUi.js'
import ApplyLink from './ApplyLink.jsx'
import './Quiz.css'

/**
 * @param {object} props
 * @param {string} props.lead — текст под заголовком
 * @param {{ id: string, text: string, answers: { text: string, points: number }[] }[]} props.questions
 * @param {{ from: number, title: string, text: string }[]} props.results — от большего from к меньшему
 */
export default function Quiz({ lead, questions, results }) {
  const ui = useUi()
  const titleId = useId()
  // Баллы за ответы по порядку. Всё остальное считается из этого списка:
  // номер вопроса — его длина, «Предыдущий вопрос» — убрать последний
  const [points, setPoints] = useState([])
  const step = points.length
  const done = step === questions.length

  // Кнопка, которую нажали, исчезает вместе со своим вопросом. Переводим фокус на новый вопрос —
  // экранный чтец сразу прочитает его. При открытии страницы фокус не трогаем
  const heading = useRef(null)
  const started = useRef(false)
  useEffect(() => {
    if (started.current) heading.current.focus({ preventScroll: true })
  }, [step])

  function go(next) {
    started.current = true
    setPoints(next)
  }

  return (
    <section className="quiz" aria-labelledby={titleId}>
      <div className="quiz-intro">
        <h2 id={titleId}>{ui.quiz.title}</h2>
        <p>{lead}</p>
      </div>

      <QuizColumn total={questions.length} placed={step} />

      {/* key — каждый шаг новый элемент: так CSS-анимация появления играет заново */}
      <div className="quiz-step" key={step}>
        {done ? renderResult() : renderQuestion()}
      </div>
    </section>
  )

  function renderQuestion() {
    const question = questions[step]

    return (
      <>
        <p className="quiz-progress">
          {ui.quiz.question} {step + 1} {ui.quiz.of} {questions.length}
        </p>
        <h3 ref={heading} tabIndex={-1}>
          {question.text}
        </h3>
        <ul className="quiz-answers">
          {question.answers.map((answer) => (
            <li key={answer.text}>
              <button type="button" onClick={() => go([...points, answer.points])}>
                {answer.text}
              </button>
            </li>
          ))}
        </ul>
        {step > 0 && (
          <button className="quiz-link" type="button" onClick={() => go(points.slice(0, -1))}>
            {ui.quiz.back}
          </button>
        )}
      </>
    )
  }

  function renderResult() {
    const sum = points.reduce((total, value) => total + value, 0)
    const result = results.find((item) => sum >= item.from)

    return (
      <>
        <h3 className="quiz-result" ref={heading} tabIndex={-1}>
          {result.title}
        </h3>
        <p>{result.text}</p>
        <div className="quiz-next">
          <ApplyLink variant="button" />
          <Link className="quiz-link" to="/curriculum">
            {ui.home.more}
          </Link>
          <button className="quiz-link" type="button" onClick={() => go([])}>
            {ui.quiz.again}
          </button>
        </div>
      </>
    )
  }
}

// Колонна — только рисунок: номер вопроса написан и словами
function QuizColumn({ total, placed }) {
  return (
    <div className={placed === total ? 'quiz-column is-built' : 'quiz-column'} aria-hidden="true">
      <span className="quiz-capital" />
      {/* Барабаны снизу вверх: порядок переворачивает CSS */}
      <div className="quiz-drums">
        {Array.from({ length: total }, (_, index) => (
          <span className={index < placed ? 'quiz-drum is-placed' : 'quiz-drum'} key={index} />
        ))}
      </div>
      <span className="quiz-base" />
    </div>
  )
}
