// Первый экран главной: три объёмные колонны из точек. Свет идёт за курсором, средняя колонна собирается, когда он рядом.
import { buildColumn, buildDust, buildFloor } from '../columns/shapes.js'
import { clamp, createLamp, ON_DARK, stageCamera } from '../columns/scene.js'
import { useScene } from '../hooks/useScene.js'

// Насколько разошлись части средней колонны: база, четыре барабана, капитель, остальное
const LIFT = [0, 0, 0.75, 1.75, 2.95, 3.9, 0, 0]

function setup(s) {
  const stage = s.canvas.nextElementSibling
  const column = buildColumn({ flutes: 16, per: 4, shaft: 12.4 })
  const floor = buildFloor(-16, 16, -9, 6, 0.55)
  const dust = buildDust(110, 34, 18, 12)
  const lamp = createLamp(s, [-8, 13, 11])
  let camera
  let sway = [0, 0]
  let apart = 1

  return {
    watch: stage,
    layout() {
      const { width, height } = stage.getBoundingClientRect()
      camera = stageCamera(s, stage, { unit: Math.min(height / 15.2, width / 12.6), eyeY: 5.4 })
    },
    draw() {
      const { pointer } = s
      const [x, y] = camera.toWorld(pointer.x, pointer.y)
      // Камера чуть смещается за курсором: видно, что колонны объёмные
      sway = [
        s.approach(sway[0], pointer.inside ? clamp(x / 12, -1.4, 1) * 4 : Math.sin(s.time * 0.22) * 1.4, 2.2),
        s.approach(sway[1], pointer.inside ? clamp((y - 6) / 10, -0.8, 1) * 1.4 : 0, 2.2),
      ]

      // Части средней колонны парят порознь и сходятся, когда курсор рядом
      const near = pointer.inside && Math.abs(x) < 2.2
      const breathe = 0.82 + 0.18 * Math.sin(s.time * 0.7)
      apart = s.approach(apart, near ? 0 : breathe, near ? 4.5 : 1.5)
      const parts = LIFT.map((lift, i) => {
        const floats = i > 1 && i < 6
        return [
          (lift + (floats ? Math.sin(s.time * 0.9 + i * 1.3) * 0.12 : 0)) * apart,
          floats ? apart * (0.35 + Math.sin(s.time * 0.3 + i) * 0.4) * (i % 2 ? 1 : -1) : 0,
          1,
          (1 - apart) * 0.12,
        ]
      })

      const build = s.age / 2.6 // при загрузке колонны собираются из рассыпанных точек
      return {
        view: {
          ...camera.view(...sway),
          light: lamp(pointer.inside ? [x, y, 7.5] : null),
          cursor: [pointer.x, pointer.y],
          fog: [camera.distance + 3, camera.distance + 22],
        },
        items: [
          { shape: floor, dot: 0.55 },
          { shape: column, at: [-4.5, 0, -1.2], build },
          { shape: column, at: [0, 0, 0.6], scale: 0.74, build: build - 0.05, parts, yaw: 0.2 },
          { shape: column, at: [4.5, 0, 0], build: build + 0.05 },
          { shape: dust },
        ],
      }
    },
  }
}

// Холст — на весь первый экран, колонны стоят в прямоугольнике .hero-stage. Рисунок — украшение, чтец его пропускает
export default function HeroColumns() {
  const canvas = useScene(ON_DARK, setup)
  return (
    <>
      <canvas className="scene" ref={canvas} aria-hidden="true" />
      <div className="hero-stage" />
    </>
  )
}
