// Форма вопроса на странице «Контакты»: проверка полей (FR-21, FR-22) и сохранение в localStorage (FR-23).
import { useId, useRef, useState } from 'react'
import { useUi } from '../hooks/useUi.js'
import './QuestionForm.css'

// Порядок полей: в нём же форма ставит фокус на первое поле с ошибкой
const FIELDS = ['name', 'phone', 'email', 'question']
const EMPTY = { name: '', phone: '', email: '', question: '' }
const STORAGE_KEY = 'questions'

// Телефон пишут по-разному: «+996 555 123 456», «+996 (555) 12-34-56». Пробелы, скобки и дефисы убираем,
// остаться должно ровно «+996» и 9 цифр
function normalizePhone(phone) {
  return phone.replace(/[\s()-]/g, '')
}

// Проверка полей. Возвращает объект ошибок { поле: ключ текста ошибки }, пустой объект — всё верно.
// Храним ключ, а не сам текст: так ошибка переводится, если сменить язык, пока она на экране
function validate(values) {
  const errors = {}
  const name = values.name.trim()
  const phone = values.phone.trim()
  const email = values.email.trim()

  if (!name) errors.name = 'nameEmpty'

  if (!phone) errors.phone = 'phoneEmpty'
  else if (!/^\+996\d{9}$/.test(normalizePhone(phone))) errors.phone = 'phoneFormat'

  // Есть «@», после неё точка, по обе стороны от них хотя бы по символу, пробелов нет
  if (!email) errors.email = 'emailEmpty'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'emailFormat'

  if (!values.question.trim()) errors.question = 'questionEmpty'

  return errors
}

// Дописывает вопрос к уже сохранённым. Если в хранилище мусор — начинаем список заново.
// localStorage бывает запрещён в настройках браузера — тогда setItem бросит ошибку, её ловит форма
function saveQuestion(values) {
  let saved = []
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (Array.isArray(parsed)) saved = parsed
  } catch {
    // Не JSON — старые данные не спасти, перезапишем
  }

  const entry = {
    id: Date.now(),
    name: values.name.trim(),
    phone: normalizePhone(values.phone.trim()),
    email: values.email.trim(),
    question: values.question.trim(),
    date: new Date().toISOString(),
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...saved, entry]))
}

export default function QuestionForm() {
  const ui = useUi()
  const text = ui.questionForm
  // Уникальная приставка для id: связывает подпись, поле и его ошибку
  const id = useId()
  const formRef = useRef(null)

  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  // Пока человек ни разу не нажал «Отправить», ошибки не показываем: рано ругать недописанное поле.
  // После первой попытки поле перепроверяется при каждом вводе, и ошибка исчезает, как только его исправили
  const [submitted, setSubmitted] = useState(false)
  // 'success' | 'saveError' | null — сообщение под кнопкой
  const [status, setStatus] = useState(null)

  function handleChange(event) {
    const next = { ...values, [event.target.name]: event.target.value }
    setValues(next)
    if (submitted) setErrors(validate(next))
    // Начал писать новый вопрос — «Спасибо» от прошлого больше не к месту
    if (status) setStatus(null)
  }

  function handleSubmit(event) {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    setSubmitted(true)

    const firstInvalid = FIELDS.find((field) => found[field])
    if (firstInvalid) {
      // Фокус на первое поле с ошибкой: экранный чтец сразу прочитает его ошибку, на телефоне поле окажется на экране
      formRef.current.elements[firstInvalid].focus()
      setStatus(null)
      return
    }

    try {
      saveQuestion(values)
    } catch {
      // Не сохранилось — поля не очищаем, чтобы текст вопроса не пропал
      setStatus('saveError')
      return
    }

    setValues(EMPTY)
    setSubmitted(false)
    setStatus('success')
  }

  // Подпись, поле и текст ошибки под ним. aria-describedby — экранный чтец прочитает ошибку вместе с полем
  function renderField(name, props, Tag = 'input') {
    const fieldId = `${id}-${name}`
    const errorId = `${fieldId}-error`
    const error = errors[name]

    return (
      <div className={`question-field question-field-${name}`}>
        <label className="question-label" htmlFor={fieldId}>
          {text.labels[name]}
        </label>
        <Tag
          className="question-input"
          id={fieldId}
          name={name}
          value={values[name]}
          onChange={handleChange}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          {...props}
        />
        {error && (
          <p className="question-error" id={errorId}>
            {text.errors[error]}
          </p>
        )}
      </div>
    )
  }

  return (
    <section className="question" aria-labelledby={`${id}-title`}>
      <div className="question-intro">
        <h2 id={`${id}-title`}>{text.title}</h2>
        <p className="question-lead">{text.lead}</p>
      </div>

      {/* noValidate: браузер не показывает свои всплывающие подсказки, ошибки — наши, под полем (FR-22) */}
      <form className="question-form" ref={formRef} onSubmit={handleSubmit} noValidate>
        {renderField('name', { type: 'text', autoComplete: 'name' })}
        {renderField('phone', { type: 'tel', autoComplete: 'tel', placeholder: '+996 555 123 456' })}
        {renderField('email', { type: 'email', autoComplete: 'email', placeholder: 'name@mail.kg' })}
        {renderField('question', { rows: 5 }, 'textarea')}

        <div className="question-actions">
          <button className="question-submit" type="submit">
            {text.submit}
          </button>
          {/* role="status" — экранный чтец сам объявит «Спасибо» или ошибку сохранения, фокус не переносим */}
          <p className={status ? `question-status question-status-${status}` : 'question-status'} role="status">
            {status && text.status[status]}
          </p>
        </div>
      </form>
    </section>
  )
}
