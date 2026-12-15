// Колонна из точек в центре карусели: вращается вместе с карточками, а когда выбран человек — рассыпается, чтобы не мешать читать.
import { clamp, createLamp, ON_DARK, stageCamera } from '../columns/scene.js'
import { buildColumn, buildDust, buildFloor } from '../columns/shapes.js'
import { useScene } from '../hooks/useScene.js'

const BUILT = 1.25 // при этом значении build все точки уже на своих местах

function setup(s, motion) {
  const stage = s.canvas.nextElementSibling
  const column = buildColumn({ flutes: 16, per: 4, shaft: 12.4 })
  const floor = buildFloor(-20, 20, -12, 6, 0.55)
  const dust = buildDust(140, 40, 18, 12)
  const lamp = createLamp(s, [-7, 12, 10])
  let camera
  let sway = 0

  return {
    watch: stage,
    layout() {
      const { width, height } = stage.getBoundingClientRect()
      camera = stageCamera(s, stage, { unit: Math.min(height / 15.4, width / 8), eyeY: 6.4 })
    },
    draw() {
      const { pointer } = s
      const { turn, focus, open, count } = motion.current
      // Без анимации кадр рисуется один раз, поэтому берём сразу конечное состояние
      const scattered = s.still ? Number(open !== null) : focus
      const [x, y] = camera.toWorld(pointer.x, pointer.y)
      sway = s.approach(sway, pointer.inside ? clamp(x / 12, -1, 1) * 2.5 : 0, 2.2)

      return {
        view: {
          ...camera.view(sway, 0),
          light: lamp(pointer.inside ? [x, y, 7.5] : null),
          cursor: [pointer.x, pointer.y],
          fog: [camera.distance + 3, camera.distance + 20],
        },
        items: [
          { shape: floor, dot: 0.55 },
          { shape: column, yaw: (turn / count) * Math.PI * 2, build: Math.min(s.age / 2.2, BUILT * (1 - scattered)) },
          { shape: dust },
        ],
      }
    },
  }
}

// motion — ref из useRing: поворот карусели. Следующим элементом после колонны должна стоять карусель: по ней колонна берёт размер.
// Рисунок — украшение, экранный чтец его пропускает
export default function CarouselColumn({ motion }) {
  const canvas = useScene(ON_DARK, setup, motion)
  return <canvas className="carousel-scene" ref={canvas} aria-hidden="true" />
}
