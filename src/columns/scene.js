// Общий механизм сцен с колоннами: кадры, курсор, размер холста, остановка за пределами экрана.
import { lookAt, multiply, perspective, project } from './camera.js'
import { createRenderer } from './renderer.js'

export const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v))
export const mix = (a, b, t) => a + (b - a) * t
export const smooth = (t) => t * t * (3 - 2 * t)

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

// Цвета точек — названия переменных из tokens.css
export const ON_DARK = {
  bg: '--color-lapis',
  low: '--color-ultramarine',
  mid: '--color-dots',
  high: '--color-parchment',
  hot: '--color-parchment',
}
export const ON_LIGHT = {
  bg: '--color-parchment',
  low: '--color-muted-on-dark',
  mid: '--color-stone',
  high: '--color-ink',
  hot: '--color-ultramarine',
  invert: true,
}

// Запускает сцену на холсте и возвращает функцию, которая её останавливает.
// setup(s, live) один раз готовит сцену и возвращает { draw, layout?, watch? }:
//   draw — что нарисовать в этом кадре, layout — пересчёт после смены размера, watch — за чьим размером ещё следить.
// live — ref компонента: через него сцена узнаёт, что выбрал посетитель
export function startScene(canvas, palette, setup, live) {
  const css = getComputedStyle(canvas)
  const colors = Object.fromEntries(
    Object.entries(palette).map(([key, value]) => [key, value === true ? value : css.getPropertyValue(value).trim()]),
  )
  const renderer = createRenderer(canvas, colors)
  if (!renderer) return undefined // нет WebGL — остаётся текст, он понятен и без рисунка

  const stopping = new AbortController()
  const { signal } = stopping
  const pointer = { x: 9, y: 9, inside: false, ripple: [9, 9, 9] }
  // time и age — секунды, пока сцена на экране; still — в системе отключена анимация
  const s = { canvas, pointer, signal, time: 0, age: 0, dt: 0, box: null, still: false }
  // Плавно подводит число к цели с одинаковой скоростью на любом мониторе
  s.approach = (from, to, speed) => (s.still ? to : from + (to - from) * (1 - Math.exp(-speed * s.dt)))
  const scene = setup(s, live)

  let frame = 0
  let last = 0
  let visible = false

  const paint = () => {
    const { view, items } = scene.draw()
    renderer.draw({ ...view, time: s.time, ripple: pointer.ripple, push: s.still ? 0 : 1 }, items)
  }
  const tick = (now) => {
    s.dt = last ? Math.min((now - last) / 1000, 0.06) : 1 / 60
    last = now
    s.time += s.dt
    s.age += s.dt
    pointer.ripple[2] += s.dt
    paint()
    frame = requestAnimationFrame(tick)
  }
  // Кадры идут, только пока холст на экране. Без анимации — один кадр с уже собранными колоннами
  const update = () => {
    cancelAnimationFrame(frame)
    frame = last = 0
    s.still = reducedMotion.matches
    if (s.still) {
      s.age = 60
      paint()
    } else if (visible) {
      frame = requestAnimationFrame(tick)
    }
  }
  const resize = () => {
    s.box = renderer.resize()
    scene.layout?.()
    paint() // смена размера стирает холст: рисуем сразу, чтобы он не мигал
  }

  // Курсор ловим на всём окне: координаты от −1 до 1 внутри холста
  const move = (event) => {
    const box = canvas.getBoundingClientRect()
    pointer.x = ((event.clientX - box.left) / box.width) * 2 - 1
    pointer.y = 1 - ((event.clientY - box.top) / box.height) * 2
    pointer.inside = Math.abs(pointer.x) <= 1 && Math.abs(pointer.y) <= 1
  }
  const leave = () => {
    pointer.x = pointer.y = 9
    pointer.inside = false
  }
  const passive = { passive: true, signal }
  window.addEventListener('pointermove', move, passive)
  window.addEventListener('pointerdown', (event) => {
    move(event)
    if (pointer.inside && !s.still) pointer.ripple = [pointer.x, pointer.y, 0] // волна от щелчка
  }, passive)
  window.addEventListener('pointerup', (event) => event.pointerType !== 'mouse' && leave(), passive)
  window.addEventListener('pointercancel', leave, passive)
  document.documentElement.addEventListener('pointerleave', leave, passive)
  // Без анимации перерисовываем только в ответ на действие — после того как обновятся данные в live
  for (const type of ['scroll', 'click', 'pointerover', 'pointerup', 'keydown', 'wheel']) {
    window.addEventListener(type, () => s.still && visible && requestAnimationFrame(paint), passive)
  }
  reducedMotion.addEventListener('change', update, { signal })

  const sizes = new ResizeObserver(resize)
  sizes.observe(canvas)
  if (scene.watch) sizes.observe(scene.watch)
  // Под нагрузкой браузер присылает несколько записей сразу — верна последняя
  const screen = new IntersectionObserver((entries) => {
    visible = entries.at(-1).isIntersecting
    update()
  })
  screen.observe(canvas)

  return () => {
    stopping.abort()
    sizes.disconnect()
    screen.disconnect()
    cancelAnimationFrame(frame)
    visible = false
    renderer.dispose()
  }
}

// Камера смотрит прямо, а колонны стоят в нужном прямоугольнике страницы (stage).
// unit — сколько пикселей в одной единице; точка (0, 0, 0) попадает в середину нижнего края stage
export function stageCamera(s, stage, { unit, eyeY, targetY = eyeY, fov = 0.5 }) {
  const a = s.canvas.getBoundingClientRect()
  const b = stage.getBoundingClientRect()
  const distance = a.height / unit / (2 * Math.tan(fov / 2))
  const projection = perspective(fov, a.width / a.height)
  const base = project(multiply(projection, lookAt([0, eyeY, distance], [0, targetY, 0])), [0, 0, 0])
  const shift = [
    ((b.left + b.width / 2 - a.left) / a.width) * 2 - 1 - base[0],
    1 - ((b.bottom - a.top) / a.height) * 2 - base[1],
  ]
  return {
    distance,
    view(dx, dy) {
      const eye = [dx, eyeY + dy, Math.sqrt(distance ** 2 - dx ** 2)]
      return { vp: multiply(projection, lookAt(eye, [0, targetY, 0])), eye, shift, px: projection[5] }
    },
    // Точка экрана → плоскость, в которой стоят колонны
    toWorld: (x, y) => [
      ((x - shift[0]) * distance) / projection[0],
      ((y - shift[1]) * distance) / projection[5] + targetY,
    ],
  }
}

// Лампа: идёт за целью (курсором), а без неё медленно ходит сама
export function createLamp(s, rest) {
  const now = [...rest]
  return (goal) => {
    const to = goal ?? [rest[0] + Math.sin(s.time * 0.35) * 4, rest[1] + Math.cos(s.time * 0.27) * 2, rest[2]]
    for (let i = 0; i < 3; i++) now[i] = s.approach(now[i], to[i], goal ? 5 : 1.6)
    return now
  }
}
