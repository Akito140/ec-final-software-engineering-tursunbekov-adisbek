// Дорожная карта «полёт между колоннами» (FR-10): слева колонна текущего курса, по центру — что изучают,
// справа вдали колонна следующего. Клик по ней, колесо, стрелки или кнопки курсов — камера летит к ней сквозь звёзды.
// Образец движения — docs/prototypes/roadmap-flight.html, колонны — те же, что на главной.
import { useEffect, useRef, useState } from 'react'
import { lookAt, multiply, perspective, project } from '../columns/camera.js'
import { clamp, createLamp, ON_DARK, startScene } from '../columns/scene.js'
import { buildColumn } from '../columns/shapes.js'
import { courses, curriculum, programAreas, shortNames } from '../data/curriculum.js'
import { useUi } from '../hooks/useUi.js'
import './CourseFlight.css'

const START = 1 // при открытии выбран 2 курс: с него начинаются предметы направления (FR-10)

// Мир: колонна курса k стоит в (k·gapX, 0, −k·GAP_Z), камера смотрит вдоль −z.
// shift — насколько колонна курса уезжает влево от середины. До 1024 px колонны прижаты к краям экрана,
// а текст стоит между ними, как на компьютере
const GAP_Z = 18
const NEAR = 7 // от камеры до колонны текущего курса
const HEIGHT = 3.1 // высота колонны в мире
const WIDE = { gapX: 22, shift: 5.2, focus: 0.5 } // focus — фокусное расстояние в долях ширины
const NARROW = { gapX: 20, shift: 4.4, focus: 0.66 }
const HALF_WIDTH = 1.7 // полуширина колонны по завиткам капители, в единицах её формы
const TRAIL = 0.035 // сколько секунд пути помнит штрих звезды
const COPIES = 14 // штрих — это копии точки вдоль пути
const STAR_MAX = 3.5 // самая крупная звезда, CSS-пикселей

const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)
const easeSlope = (t) => (t < 0.5 ? 12 * t ** 2 : 3 * (-2 * t + 2) ** 2) // скорость: производная ease
const flightTime = (steps) => 900 + 600 * steps // мс, как в прототипе
// Та же граница, что в CourseFlight.css. По ширине холста нельзя: без полосы прокрутки он уже окна
const wide = matchMedia('(min-width: 1024px)')
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// Звёзды — точки вокруг всего пути. Возле пути камеры их нет: вблизи точка стала бы огромной
function buildStars(count) {
  const points = []
  const span = courses.length - 1
  const nearPath = (x, y, z) =>
    [WIDE, NARROW].some(({ gapX, shift }) => {
      const t = clamp((NEAR - z) / GAP_Z, -0.5, span + 0.5)
      return Math.hypot(x - t * gapX - shift, y, z - NEAR + t * GAP_Z) < 3
    })
  while (points.length < count * 9) {
    const x = -25 + Math.random() * (WIDE.gapX * span + 50)
    const y = -14 + Math.random() * 28
    const z = 12 - Math.random() * (GAP_Z * span + 52)
    if (nearPath(x, y, z)) continue
    // Нормаль к камере, часть 6. Яркость — в ao: тусклые звёзды мельче и прозрачнее
    points.push(x, y, z, 0, 0, 1, 6, 0.35 + 0.65 * Math.random() ** 2, Math.random())
  }
  // height огромная: иначе сборка колонны «снизу вверх» спрятала бы звёзды
  return { points: new Float32Array(points), mesh: new Float32Array(0), step: 0.12, height: 1e3 }
}

// Видимость части 6 (звёзды), остальные части не трогаем
const starParts = (alpha) => Array.from({ length: 8 }, (_, i) => [0, 0, i === 6 ? alpha : 1, 0])

function setup(s, live) {
  const section = s.canvas.parentElement
  const column = buildColumn({ flutes: 12, per: 3, shaft: 6.6 })
  const scale = HEIGHT / column.height
  const stars = buildStars(900)
  const resting = starParts(0.85) // звёзды без штрихов
  const lamp = createLamp(s, [-7, 9, 3])
  let geo = WIDE
  let projection
  // Полёт: дробный номер курса, где сейчас камера
  let pos = live.current.target
  let from = pos
  let to = pos
  let t0 = 0
  let duration = 0
  let flight = live.current.flight
  let boxes = {} // где на экране соседние колонны, в пикселях холста: для клика
  const drawn = [] // что уже записано в подписи колонн

  const at = (c) => [c * geo.gapX, 0, -c * GAP_Z]
  const pointerPx = () => [((s.pointer.x + 1) / 2) * s.box.width, ((1 - s.pointer.y) / 2) * s.box.height]
  const inside = (box, [x, y]) => box && x > box[0] - 30 && x < box[2] + 30 && y > box[1] - 30 && y < box[3] + 30
  const hitAt = (point) => [1, -1].find((step) => inside(boxes[step], point))

  section.addEventListener('click', (event) => {
    if (event.target.closest('button')) return
    const box = s.canvas.getBoundingClientRect()
    const step = hitAt([event.clientX - box.left, event.clientY - box.top])
    if (step) live.current.go(live.current.target + step)
  }, { signal: s.signal })

  return {
    layout() {
      const { width, height } = s.box
      geo = wide.matches ? WIDE : NARROW
      const focal = width * geo.focus
      projection = perspective(2 * Math.atan(height / 2 / focal), width / height, 0.3, 200)
      // Сколько места по бокам занимают колонны: текст встаёт между ними и на них не наезжает
      const half = HALF_WIDTH * scale
      const nearRight = width / 2 + ((half - geo.shift) * focal) / NEAR
      const farLeft = width / 2 + ((geo.gapX - geo.shift - half) * focal) / (GAP_Z + NEAR)
      const aside = Math.max(nearRight, width - farLeft) + 12
      section.style.setProperty('--aside', `${Math.round(aside)}px`)
    },
    draw() {
      // Новый полёт начинается оттуда, где камера сейчас, — даже если она ещё в пути
      if (live.current.flight !== flight) {
        flight = live.current.flight
        from = pos
        to = flight.to
        t0 = s.time
        duration = flight.duration / 1000
      }
      const k = s.still || !duration ? 1 : clamp((s.time - t0) / duration)
      pos = from + (to - from) * ease(k)
      const speed = k < 1 ? ((to - from) * easeSlope(k)) / duration : 0 // курсов в секунду

      const eye = [pos * geo.gapX + geo.shift, 0, NEAR - pos * GAP_Z]
      const vp = multiply(projection, lookAt(eye, [eye[0], 0, eye[2] - 1]))
      const toPx = ([x, y]) => [((x + 1) / 2) * s.box.width, ((1 - y) / 2) * s.box.height]

      // Колонны: выбранная — яркая, остальные бледнее. Рамки соседних — для клика
      boxes = {}
      const target = live.current.target
      const items = courses.map((course, c) => {
        const near = 1 - Math.min(1, Math.abs(c - pos))
        const [cx, , cz] = at(c)
        const depth = eye[2] - cz
        const label = live.current.labels[c]
        // Подпись — только у колонны на экране: у ушедшей за край она торчала бы обрезком
        const [lx, ly] = depth > 0.5 ? toPx(project(vp, [cx, -HEIGHT / 2 - 0.55, cz])) : [-1, 0]
        if (lx >= 0 && lx <= s.box.width) {
          const [x0, y1] = toPx(project(vp, [cx - 1.6 * scale, -HEIGHT / 2, cz]))
          const [x1, y0] = toPx(project(vp, [cx + 1.6 * scale, HEIGHT / 2, cz]))
          if (Math.abs(c - target) === 1) boxes[c - target] = [x0, y0, x1, y1]
          const style = `translate(${lx.toFixed(1)}px, ${ly.toFixed(1)}px)|${near.toFixed(2)}`
          if (label && drawn[c] !== style) {
            drawn[c] = style
            label.hidden = false
            label.style.transform = style.split('|')[0]
            label.style.setProperty('--near', near.toFixed(2))
          }
        } else if (label && drawn[c] !== 'hidden') {
          drawn[c] = 'hidden'
          label.hidden = true
        }
        const parts = Array.from({ length: 8 }, () => [0, 0, 0.45 + 0.55 * near, 0.3 * near])
        return {
          shape: column,
          at: [cx, -HEIGHT / 2, cz],
          scale,
          yaw: s.time * 0.2 + c * 1.3,
          build: s.age / 2 - c * 0.08, // при загрузке колонны собираются из рассыпанных точек
          parts,
        }
      })

      // Звёзды. В полёте каждую повторяем вдоль пути: точка тянется в штрих
      items.push({ shape: stars, parts: resting, maxDot: STAR_MAX })
      if (Math.abs(speed) > 0.05) {
        const velocity = [speed * geo.gapX, 0, -speed * GAP_Z]
        for (let j = 1; j <= COPIES; j++) {
          const back = (TRAIL * j) / COPIES
          items.push({
            shape: stars,
            at: velocity.map((v) => v * back),
            maxDot: STAR_MAX,
            parts: starParts(0.85 * (1 - j / (COPIES + 1)) * Math.min(1, Math.abs(speed))),
          })
        }
      }

      const point = pointerPx()
      section.style.cursor = s.pointer.inside && hitAt(point) ? 'pointer' : ''
      // Свет идёт за курсором, а без него медленно ходит сам. Считаем его от камеры: летит вместе с ней
      const glow = lamp(s.pointer.inside ? [s.pointer.x * 9, s.pointer.y * 6, 2] : null)

      return {
        view: {
          vp,
          eye,
          px: projection[5],
          light: glow.map((v, i) => v + eye[i]),
          // Курсор точки не раздвигает: маленькая колонна под ним гнулась бы в дугу
          cursor: [9, 9],
          fog: [32, 85],
        },
        items,
      }
    },
  }
}

// Семестры курса: у 1 курса их нет — там школьная программа
const semestersOf = (course) => curriculum.filter((semester) => semester.course === course.id)
// Предметы направления семестра одним списком, как в прототипе. Общие предметы (языки, история) не показываем:
// блок должен оставаться коротким
const subjectsOf = (semester) => programAreas.flatMap((area) => semester.subjects[area] ?? [])

export default function CourseFlight() {
  const ui = useUi()
  const [shown, setShown] = useState(START) // курс, чей текст на экране
  const [fading, setFading] = useState(false)
  const [flat, setFlat] = useState(false) // WebGL не запустился: только текст и кнопки
  const canvas = useRef(null)
  const section = useRef(null)
  const timer = useRef(0)
  // Связь со сценой: куда летим, сам полёт, подписи колонн
  const live = useRef({ target: START, flight: null, flat: false, go, labels: [] })

  // Летим к курсу. Текст меняется на 60 % пути — когда новая колонна почти на месте
  function go(index) {
    const next = clamp(index, 0, courses.length - 1)
    const state = live.current
    if (next === state.target) return
    const instant = state.flat || reducedMotion()
    const duration = instant ? 0 : flightTime(Math.abs(next - state.target))
    state.target = next
    state.flight = { to: next, duration }
    clearTimeout(timer.current)
    if (instant) {
      setShown(next)
      setFading(false)
      return
    }
    setFading(true)
    timer.current = setTimeout(() => {
      setShown(next)
      setFading(false)
    }, duration * 0.6)
  }

  useEffect(() => {
    const stop = startScene(canvas.current, ON_DARK, setup, live)
    if (!stop) {
      live.current.flat = true
      setFlat(true)
    }
    return () => {
      stop?.()
      clearTimeout(timer.current)
    }
  }, [])

  // Колесо над блоком листает курсы, а на краях отпускает прокрутку страницы.
  // Обработчик не пассивный — React вешает onWheel пассивным, и отменить прокрутку из него нельзя
  useEffect(() => {
    const element = section.current
    let lockedUntil = 0
    const wheel = (event) => {
      if (event.ctrlKey) return // это масштаб страницы
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
      const next = live.current.target + Math.sign(delta)
      if (!delta || next < 0 || next >= courses.length) return
      event.preventDefault()
      if (performance.now() < lockedUntil) return // один жест — один курс
      lockedUntil = performance.now() + 1100
      live.current.go(next)
    }
    element.addEventListener('wheel', wheel, { passive: false })
    return () => element.removeEventListener('wheel', wheel)
  }, [])

  // На телефоне — смахнуть влево или вправо
  const swipe = useRef(null)
  function handlePointerDown(event) {
    if (event.pointerType === 'touch') swipe.current = [event.clientX, event.clientY]
  }
  function handlePointerUp(event) {
    if (!swipe.current) return
    const [dx, dy] = [event.clientX - swipe.current[0], event.clientY - swipe.current[1]]
    swipe.current = null
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(live.current.target - Math.sign(dx))
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowRight') go(live.current.target + 1)
    if (event.key === 'ArrowLeft') go(live.current.target - 1)
  }

  const course = courses[shown]
  const semesters = semestersOf(course)
  const note = semesters.length
    ? `${ui.curriculum.semesters} ${semesters.map((semester) => semester.id).join(', ')}`
    : ui.curriculum.school

  return (
    <section
      ref={section}
      className={`course-flight dark${flat ? ' is-flat' : ''}`}
      tabIndex={0}
      aria-label={ui.curriculum.flightLabel}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => (swipe.current = null)}
    >
      <canvas className="scene" ref={canvas} aria-hidden="true" />
      {/* Подписи под колоннами — только рисунок: курсы для чтеца названы кнопками внизу. Положение ставит сцена */}
      <div className="flight-labels" aria-hidden="true">
        {courses.map((item, index) => (
          <span
            key={item.id}
            hidden
            ref={(element) => {
              live.current.labels[index] = element
            }}
          >
            {ui.curriculum.courses[item.id]}
          </span>
        ))}
      </div>

      {/* has-semesters: на телефоне у таких курсов прячем заголовок и описание — остаются предметы */}
      <div className={`flight-info${fading ? ' is-fading' : ''}${semesters.length ? ' has-semesters' : ''}`}>
        <p className="flight-kicker">
          {ui.curriculum.courses[course.id]} · {note}
        </p>
        <h2>{course.title}</h2>
        <p className="flight-text">{course.text}</p>
        {semesters.map((semester) => {
          const subjects = subjectsOf(semester)
          return (
            <section className="flight-semester" key={semester.id}>
              <h3>
                {ui.curriculum.semester} {semester.id}
              </h3>
              <ul>
                {subjects.map((subject) =>
                  // Короткое английское название, полное — в подсказке при наведении.
                  // lang: чтец прочтёт «OOP» и «InfoSec» по-английски, а не по-русски
                  shortNames[subject] ? (
                    <li key={subject} title={subject} lang="en">
                      {shortNames[subject]}
                    </li>
                  ) : (
                    <li key={subject}>{subject}</li>
                  ),
                )}
                {!subjects.length && <li>{ui.curriculum.subjectsPending}</li>}
              </ul>
            </section>
          )
        })}
      </div>
      {/* Чтецу — коротко, куда перелетели: весь список предметов он прочтёт сам */}
      <p className="visually-hidden" aria-live="polite">
        {ui.curriculum.courses[course.id]}. {course.title}
      </p>

      <nav className="flight-steps" aria-label={ui.curriculum.tabsLabel}>
        {courses.map((item, index) => (
          <button
            key={item.id}
            type="button"
            aria-current={index === shown ? 'step' : undefined}
            onClick={() => go(index)}
          >
            {ui.curriculum.courses[item.id]}
          </button>
        ))}
      </nav>
      {shown < courses.length - 1 && (
        <p className="flight-hint" aria-hidden="true">
          {ui.curriculum.flightHint}
        </p>
      )}
    </section>
  )
}
