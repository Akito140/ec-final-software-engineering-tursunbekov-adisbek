// Карусель преподавателей: карточки летают вокруг колонны. Нажали на карточку — она подлетает ближе, рядом рассказ о человеке (FR-12).
import { useCallback, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useRing } from '../hooks/useRing.js'
import { useUi } from '../hooks/useUi.js'
import CarouselColumn from './CarouselColumn.jsx'
import './TeacherCarousel.css'

/**
 * @param {object} props
 * @param {{ id: string, name: string, role?: string, subjects: string[], about: string, also?: string, experience?: string }[]} props.teachers
 */
export default function TeacherCarousel({ teachers }) {
  const ui = useUi()
  const [open, setOpen] = useState(null) // номер выбранного преподавателя
  const [playing, setPlaying] = useState(true)
  const title = useRef(null)
  const closeButton = useRef(null)
  const stop = useCallback(() => setPlaying(false), [])
  const { ring, motion, turnTo, step } = useRing({ count: teachers.length, open, playing, onDrag: stop })
  const teacher = teachers[open]

  function show(index) {
    turnTo(index)
    // flushSync — рассказ нужен на странице сразу: переводим на него фокус
    flushSync(() => setOpen(index))
    title.current.focus({ preventScroll: true })
    // Карточка и рассказ — на экране целиком. На телефоне карточка встаёт к верхнему краю: рассказ под ней
    const isWide = matchMedia('(min-width: 768px)').matches
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    ring.current.scrollIntoView({ block: isWide ? 'center' : 'start', behavior: still ? 'auto' : 'smooth' })
  }

  function close() {
    const card = ring.current.children[open].firstElementChild
    flushSync(() => setOpen(null))
    card.focus({ preventScroll: true }) // фокус возвращается туда, откуда пришли
  }

  function move(by) {
    setPlaying(false)
    if (open === null) return step(by)
    const next = (open + by + teachers.length) % teachers.length
    turnTo(next)
    setOpen(next)
  }

  // Escape закрывает рассказ — тем же нажатием на кнопку, чтобы сцена без анимации тоже перерисовалась
  function handleKeyDown(event) {
    if (event.key === 'Escape') closeButton.current?.click()
  }

  return (
    <div className={teacher ? 'carousel is-open' : 'carousel'} onKeyDown={handleKeyDown}>
      <CarouselColumn motion={motion} />

      <ul className="ring" ref={ring}>
        {teachers.map((item, index) => (
          <li key={item.id}>
            {/* Пока открыт рассказ, остальные карточки не видны — убираем их и из Tab */}
            <button
              className="ring-card"
              type="button"
              aria-expanded={index === open}
              inert={open !== null && index !== open}
              onClick={() => (index === open ? close() : show(index))}
              onFocus={(event) => event.target.matches(':focus-visible') && open === null && turnTo(index)}
            >
              <img
                src={`/images/teachers/${item.id}.jpg`}
                alt=""
                width="800"
                height="1000"
                decoding="async"
                draggable="false"
              />
              <span className="ring-name">{item.name}</span>
              <span className="ring-subjects">{item.subjects.join(', ')}</span>
            </button>
          </li>
        ))}
      </ul>

      <button className="ring-arrow ring-prev" type="button" aria-label={ui.teachers.previous} onClick={() => move(-1)}>
        <Icon path="m15 18-6-6 6-6" />
      </button>
      <button className="ring-arrow ring-next" type="button" aria-label={ui.teachers.next} onClick={() => move(1)}>
        <Icon path="m9 18 6-6-6-6" />
      </button>

      {teacher ? (
        // aria-live — стрелками перешли к следующему человеку, и чтец прочитает о нём сам
        <div className="teacher" aria-live="polite">
          {/* key — рассказ о новом человеке проявляется заново */}
          <div className="teacher-text" key={teacher.id}>
            <h2 ref={title} tabIndex={-1}>
              {teacher.name}
            </h2>
            {teacher.role && <p className="teacher-role">{teacher.role}</p>}
            <p className="teacher-about">{teacher.about}</p>
            <dl className="teacher-facts">
              <div>
                <dt>{ui.teachers.subjects}</dt>
                {teacher.subjects.map((subject) => (
                  <dd key={subject}>{subject}</dd>
                ))}
              </div>
              {teacher.also && (
                <div>
                  <dt>{ui.teachers.also}</dt>
                  <dd>{teacher.also}</dd>
                </div>
              )}
              {teacher.experience && (
                <div>
                  <dt>{ui.teachers.experience}</dt>
                  <dd>{teacher.experience}</dd>
                </div>
              )}
            </dl>
          </div>
          <button className="carousel-link" type="button" ref={closeButton} onClick={close}>
            {ui.teachers.close}
          </button>
        </div>
      ) : (
        // Всё, что движется само дольше 5 секунд, человек должен уметь остановить (WCAG 2.2.2)
        <button className="carousel-link carousel-pause" type="button" onClick={() => setPlaying(!playing)}>
          {playing ? ui.teachers.pause : ui.teachers.play}
        </button>
      )}
    </div>
  )
}

// Стрелки chevron-left и chevron-right из Lucide
function Icon({ path }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  )
}
