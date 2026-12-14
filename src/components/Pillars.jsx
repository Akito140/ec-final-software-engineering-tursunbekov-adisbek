// Три преимущества держат балку, как колонны. Выбранная закрашивается, «70% практики» — ровно на 70% высоты (FR-07).
import { useRef, useState } from 'react'
import { lookAt, multiply, orthographic } from '../columns/camera.js'
import { clamp, createLamp, ON_LIGHT, smooth } from '../columns/scene.js'
import { buildBeam, buildColumn } from '../columns/shapes.js'
import { useScene } from '../hooks/useScene.js'
import './Pillars.css'

const FLUTES = 16
const GROOVE = (Math.PI * 2) / FLUTES // поворот на один желобок

function setup(s, live) {
  const column = buildColumn({ flutes: FLUTES, per: 4, shaft: 6 })
  const lamp = createLamp(s, [-9, 13, 12])
  const fill = [0, 0, 0]
  const spin = [0, 0, 0]
  let beam
  let width
  let height

  return {
    layout() {
      const unit = Math.min(s.box.height / (column.height + 1.75), s.box.width / 11)
      width = s.box.width / unit
      height = s.box.height / unit
      beam = buildBeam((width * 2) / 3 + 3.4, 0.11)
    },
    draw() {
      const { pointer } = s
      const { active, levels } = live.current
      const projection = orthographic(width, height)
      const vp = multiply(projection, lookAt([0, height / 2, 25], [0, height / 2, 0]))
      const goal = pointer.inside ? [pointer.x * width * 0.5, (pointer.y + 1) * height * 0.5, 7] : null

      const columns = [0, 1, 2].map((i) => {
        const on = i === active && s.age > 1.6
        fill[i] = s.approach(fill[i], on ? levels[i] : 0, 3.2)
        // Барабаны выбранной колонны крутятся навстречу друг другу, у остальных желобки снова сходятся
        if (on && !s.still) spin[i] += s.dt * 0.45
        else spin[i] = s.approach(spin[i], Math.round(spin[i] / GROOVE) * GROOVE, 3)
        const parts = Array.from({ length: 8 }, (_, part) => {
          const isDrum = part > 0 && part < 5
          return [0, isDrum ? spin[i] * (part % 2 ? 1 : -1) : 0, 1, 0]
        })
        return {
          shape: column,
          at: [((i - 1) * width) / 3, 0.02, 0],
          parts,
          fill: fill[i] < 0.01 ? -1 : fill[i],
          build: (s.age - 0.1) / 1.9 - i * 0.05,
        }
      })

      // Когда колонны встали, на них опускается балка
      const landed = smooth(clamp((s.age - 1.5) / 1.1))
      return {
        view: {
          vp,
          eye: [0, height / 2, 400],
          px: projection[5],
          light: lamp(goal),
          cursor: [pointer.x, pointer.y],
        },
        items: [
          ...columns,
          {
            shape: beam,
            at: [0, column.height + 0.03 + 1.5 * (1 - landed), 0],
            parts: Array(8).fill([0, 0, landed, 0]),
          },
        ],
      }
    },
  }
}

// items: [{ id, title, text, level? }] — ровно три, level — доля высоты закраски, без него колонна закрашивается вся
export default function Pillars({ items }) {
  const [active, setActive] = useState(1)
  // 1.1, а не 1: с запасом, чтобы закрасилась и верхняя плита капители
  const live = useRef({ active: 1, levels: items.map((item) => item.level ?? 1.1) })
  const canvas = useScene(ON_LIGHT, setup, live)

  const choose = (index) => {
    live.current.active = index
    setActive(index)
  }
  // Колонны стоят по центрам трёх равных частей холста
  const pick = (event) => {
    const box = event.currentTarget.getBoundingClientRect()
    choose(clamp(Math.floor(((event.clientX - box.left) / box.width) * 3), 0, 2))
  }

  // Выбор — только украшение: все три текста видны всегда, поэтому это список, а не кнопки
  return (
    <>
      <canvas className="pillars-scene" ref={canvas} aria-hidden="true" onPointerMove={pick} onClick={pick} />
      <ul className="pillars">
        {items.map((item, index) => (
          <li
            className={index === active ? 'is-active' : undefined}
            key={item.id}
            onPointerEnter={() => choose(index)}
            onClick={() => choose(index)}
          >
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </li>
        ))}
      </ul>
    </>
  )
}
