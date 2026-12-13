// Конец главной: при прокрутке посетитель идёт вглубь колоннады к призыву подать заявку.
import { lookAt, multiply, perspective } from '../columns/camera.js'
import { clamp, createLamp, mix, ON_DARK } from '../columns/scene.js'
import { buildColumn, buildFloor } from '../columns/shapes.js'
import { useScene } from '../hooks/useScene.js'
import './Colonnade.css'

const PAIRS = 9

function setup(s) {
  const track = s.canvas.closest('.colonnade')
  const column = buildColumn({ flutes: 14, per: 4, shaft: 9.6 })
  const floor = buildFloor(-9, 9, -70, 12, 0.75)
  const lamp = createLamp(s, [0, 7, -14])
  let walk = 0
  let sway = [0, 0]

  return {
    draw() {
      const { pointer } = s
      const box = track.getBoundingClientRect()
      const aspect = s.box.width / s.box.height
      const isPortrait = aspect < 1 // на телефоне проход уже, а обзор шире
      walk = s.approach(walk, clamp((innerHeight - box.top) / box.height), 3.5)
      sway = [
        s.approach(sway[0], pointer.inside ? pointer.x * 1.3 : Math.sin(s.time * 0.25) * 0.5, 2),
        s.approach(sway[1], pointer.inside ? pointer.y * 0.5 : 0, 2),
      ]
      const z = mix(22, -4, walk)
      const eye = [sway[0], 4.6 + sway[1], z]
      const projection = perspective(isPortrait ? 1.15 : 0.85, aspect)
      const side = isPortrait ? 3.1 : 5.6

      return {
        view: {
          vp: multiply(projection, lookAt(eye, [sway[0] * 0.3, 5 + sway[1] * 0.3, z - 30])),
          eye,
          px: projection[5],
          light: lamp([pointer.inside ? pointer.x * 5 : 0, pointer.inside ? 5 + pointer.y * 4 : 6, z - 13]),
          cursor: [pointer.x, pointer.y],
          fog: [16, 58],
        },
        items: [
          { shape: floor, dot: 0.75 },
          ...Array.from({ length: PAIRS * 2 }, (_, i) => ({
            shape: column,
            at: [(i % 2 ? 1 : -1) * side, 0, 6 - Math.floor(i / 2) * 7.2],
            build: s.age / 1.8 + 0.1,
          })),
        ],
      }
    },
  }
}

// children — текст в конце прохода
export default function Colonnade({ children }) {
  const canvas = useScene(ON_DARK, setup)
  return (
    <div className="colonnade">
      <div className="colonnade-view">
        <canvas className="scene" ref={canvas} aria-hidden="true" />
        <div className="colonnade-text">{children}</div>
      </div>
    </div>
  )
}
