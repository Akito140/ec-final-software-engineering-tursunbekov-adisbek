// Четыре семестра складываются в колонну: при прокрутке барабаны встают на место, в конце сверху ложится капитель.
import { useEffect, useRef, useState } from 'react'
import { project } from '../columns/camera.js'
import { clamp, createLamp, ON_DARK, smooth, stageCamera } from '../columns/scene.js'
import { buildColumn, buildFloor } from '../columns/shapes.js'
import { useScene } from '../hooks/useScene.js'
import './StudyColumn.css'

const REST = [0, 0, 1, 0] // часть колонны на своём месте
const SETTLED = 0.35 // барабан ниже этой высоты считаем вставшим: можно раскрыть текст семестра
const DRUM_EDGE = 1.15 // радиус барабана с запасом: линия приходит к его левому краю

// Какую долю блока уже пролистали: от 0 до 1
function getProgress(track) {
  const box = track.getBoundingClientRect()
  return clamp(-box.top / (box.height - innerHeight))
}

function setup(s, live) {
  const stage = s.canvas.nextElementSibling
  const view = s.canvas.parentElement
  const track = view.parentElement
  const column = buildColumn({ flutes: 20, per: 5, shaft: 6.6 })
  const floor = buildFloor(-12, 12, -8, 6, 0.5)
  const lamp = createLamp(s, [-6, 11, 9])
  const lift = [0, 7, 7, 7, 7, 7] // высота, на которой ждёт каждая часть
  const glow = [0, 0, 0, 0, 0, 0]
  let camera
  let rest // камера без покачивания: к ней привязаны концы линий
  let cam
  let turn = 0
  let settled = 0 // сколько барабанов снизу уже стоят на месте

  // Линии «название семестра → его барабан» — как выноски на чертеже: прямые отрезки с острыми изломами.
  // Вдоль списка — горизонталь, в просвете между списком и колонной — наклон, у барабана — снова горизонталь.
  // Названия стоят на месте, концы берём у колонны в покое, поэтому линии не качаются.
  // Считаем в каждом кадре — так линии сами догоняют загрузку шрифта и смену размера окна, а в DOM пишем только изменения
  const gap = parseFloat(getComputedStyle(view).getPropertyValue('--space-4'))
  const drawn = []
  const linkDrums = () => {
    const { svg, labels, paths, nodes } = live.current
    const area = svg?.getBoundingClientRect()
    // Пустые элементы или нулевой размер — страница как раз уходит или ещё не показана
    if (!area?.width || labels.some((label) => !label)) return
    const turnX = Math.round(stage.getBoundingClientRect().left - area.left) // первый излом — у левого края колонны
    labels.forEach((label, index) => {
      const middle = column.baseHeight + (column.shaft * (index + 0.5)) / 4
      const [x, y] = project(rest.vp, [-DRUM_EDGE, middle, 0], rest.shift)
      const [endX, endY] = [((x + 1) / 2) * area.width, ((1 - y) / 2) * area.height].map(Math.round)
      // Линия начинается справа от названия с подписью курса, на высоте строки с названием
      const box = label.getBoundingClientRect()
      const title = label.firstElementChild.getBoundingClientRect()
      const startX = Math.round(box.right - area.left + gap)
      const startY = Math.round(title.top - area.top + title.height / 2)
      const knee = Math.round(turnX + (endX - turnX) * 0.6)
      const d = `M${startX},${startY} H${turnX} L${knee},${endY} H${endX}`
      if (drawn[index] === d) return
      drawn[index] = d
      paths[index].setAttribute('d', d)
      nodes[index].setAttribute('cx', endX)
      nodes[index].setAttribute('cy', endY)
    })
  }

  // Какой барабан под точкой экрана: 1–4 или 0. Сравниваем с краями барабанов на экране
  const drumAt = (x, y) => {
    const onScreen = (worldX, worldY) => project(cam.vp, [worldX, worldY, 0], cam.shift)
    if (x < onScreen(-1.1, 4)[0] || x > onScreen(1.1, 4)[0]) return 0
    const edge = (k) => onScreen(0, column.baseHeight + (column.shaft * k) / 4)[1]
    return [1, 2, 3, 4].find((i) => y > edge(i - 1) && y < edge(i)) ?? 0
  }
  // Нажали на камень колонны — то же, что нажать на его семестр в списке
  view.addEventListener('click', (event) => {
    const box = s.canvas.getBoundingClientRect()
    const drum = drumAt(
      ((event.clientX - box.left) / box.width) * 2 - 1,
      1 - ((event.clientY - box.top) / box.height) * 2,
    )
    if (drum && !event.target.closest('button')) live.current.go(drum - 1)
  }, { signal: s.signal })

  return {
    watch: stage,
    layout() {
      const { width, height } = stage.getBoundingClientRect()
      camera = stageCamera(s, stage, {
        unit: Math.min(height / 9.6, width / 4.6), // по ширине — с запасом: капитель при повороте шире ствола
        eyeY: 7.4,
        targetY: 3.6,
        fov: 0.55,
      })
      rest = camera.view(0, 0)
    },
    draw() {
      const { pointer } = s
      const placed = live.current.active + 1
      turn = s.approach(turn, getProgress(track) * 2.2, 3)
      cam = camera.view(Math.sin(s.time * 0.2) * 0.8, 0)

      const hovered = pointer.inside ? drumAt(pointer.x, pointer.y) : 0
      view.style.cursor = hovered ? 'pointer' : ''

      const parts = lift.map((_, i) => {
        // Капитель ложится последней, вслед за четвёртым семестром
        const ready = i === 0 || (i < 5 ? i <= placed : placed === 4 && (lift[4] < 0.4 || s.still))
        const current = i > 0 && (i === placed || (i === 5 && placed === 4))
        lift[i] = s.approach(lift[i], ready ? 0 : 7, ready ? 4.2 : 2.4)
        glow[i] = s.approach(glow[i], current ? 0.5 : hovered && i === hovered ? 0.35 : 0, 4)
        return [lift[i], lift[i] * 0.28, i ? smooth(clamp(1.25 - lift[i] / 4)) : 1, glow[i]]
      })
      // Сообщаем странице, сколько барабанов встало: текст семестра раскрывается после своего барабана
      let top = 0
      while (top < 4 && lift[top + 1] < SETTLED) top++
      if (top !== settled) {
        settled = top
        live.current.settle(top)
      }
      linkDrums()
      // Бледный чертёж того, что ещё не построено
      const plan = Array.from({ length: 8 }, (_, i) => [
        0,
        0,
        i && i < 6 ? 0.3 * smooth(clamp(lift[i] / 5)) * clamp(s.age - 1) : 0,
        0,
      ])
      const [x, y] = camera.toWorld(pointer.x, pointer.y)
      const yaw = turn + 0.1

      return {
        view: {
          ...cam,
          light: lamp(pointer.inside ? [clamp(x, -9, 9), clamp(y, 0, 12), 6.5] : null),
          cursor: [pointer.x, pointer.y],
          fog: [camera.distance + 2, camera.distance + 15],
        },
        items: [
          { shape: floor, dot: 0.55 },
          { shape: column, yaw, parts: [...parts, REST, REST], build: s.age / 1.8 },
          { shape: column, yaw, parts: plan, dot: 0.6 },
        ],
      }
    },
  }
}

// Семестр относительно выбранного: пройден, выбран или ещё впереди
const stateOf = (index, active) => (index < active ? 'is-done' : index === active ? 'is-active' : undefined)

// semesters: [{ id, title, note, content }] — ровно четыре, по числу барабанов.
// note — мелкая подпись у названия (курс), content — готовая разметка с предметами
export default function StudyColumn({ semesters }) {
  const [active, setActive] = useState(0)
  // Сколько барабанов снизу уже встало. Текст семестра виден, только когда его барабан на месте
  const [settled, setSettled] = useState(0)
  const track = useRef(null)
  // Связь со сценой: выбранный семестр, переход к семестру, элементы линий к барабанам
  const live = useRef({ active: 0, go, settle: setSettled, svg: null, labels: [], paths: [], nodes: [] })
  const canvas = useScene(ON_DARK, setup, live)

  // Страница доезжает до семестра сама, а колонна растёт следом
  function go(index) {
    const box = track.current.getBoundingClientRect()
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({
      top: window.scrollY + box.top + (box.height - innerHeight) * ((index + 0.5) / 4),
      behavior: still ? 'auto' : 'smooth',
    })
  }

  // Прокрутка решает, какой семестр открыт
  useEffect(() => {
    // Элемент запоминаем: при уходе со страницы React обнуляет ref раньше, чем снимает обработчик
    const element = track.current
    const update = () => {
      const index = Math.min(3, Math.floor(getProgress(element) * 4))
      live.current.active = index
      setActive(index)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <div className="study-track" ref={track}>
      <div className="study-view">
        <canvas className="scene" ref={canvas} aria-hidden="true" />
        <div className="study-stage" />
        {/* Линии к барабанам — только рисунок. Положение концов задаёт сцена в каждом кадре */}
        <svg className="semester-links" ref={(element) => { live.current.svg = element }} aria-hidden="true">
          {semesters.map((semester, index) => (
            <g className={stateOf(index, active)} key={semester.id}>
              <path ref={(element) => { live.current.paths[index] = element }} />
              <circle r="4" ref={(element) => { live.current.nodes[index] = element }} />
            </g>
          ))}
        </svg>
        <ol className="semesters">
          {semesters.map((semester, index) => (
            <li className={stateOf(index, active)} key={semester.id}>
              <button
                type="button"
                ref={(element) => { live.current.labels[index] = element }}
                aria-expanded={index === active && index < settled}
                onClick={() => go(index)}
              >
                <span className="semester-title">{semester.title}</span>{' '}
                <span className="semester-note">{semester.note}</span>
              </button>
              <div className="semester-fold">
                <div className="semester-content">{semester.content}</div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
