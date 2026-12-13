// Колонны из точек на первом экране главной: рисунок на canvas, «пыль» и выноски (утверждено в docs/hero-prototype.html).
import { useEffect, useRef } from 'react'
import './DotColumns.css'

// Матрица Байера 4×4 решает, где ставить точку: получается штриховка, как на гравюре
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

// Три колонны: верх — доля высоты полосы, низ у всех — дно полосы. Средняя обломана, без капители.
// Пропорции — из прототипа: ширина ствола — около 0.14 ширины полосы, 0.13 её высоты и 0.36 шага между колоннами
const COLUMNS = [{ top: 0.06 }, { top: 0.33, broken: true }, { top: 0 }]
const SHAFT_PER_WIDTH = 0.14
const SHAFT_PER_HEIGHT = 0.13
const SHAFT_PER_STEP = 0.36

// Выноски: у какой колонны и на какой доле её высоты
const NOTE_PLACES = [
  { column: 0, at: 0.35 },
  { column: 1, at: 0.45 },
]

// Курсор раздвигает точки в радиусе 140 px, под самым курсором — на 26 px
const CURSOR_RADIUS = 140
const CURSOR_PUSH = 26

// Яркость точки (x, y): 0 — пусто, 1 — самая светлая часть колонны. У колонны x — центр, w — ширина ствола
function shade(x, y, columns) {
  for (const c of columns) {
    const height = c.bottom - c.top
    const v = (y - c.top) / height
    let top = c.top
    if (c.broken) top += (Math.sin(x * 0.09) + Math.sin(x * 0.23)) * 0.02 * height // обломанный верх
    if (y < top || v > 1) continue

    let half
    let flutes = false
    if (!c.broken && v < 0.035) half = c.w * 0.9 // плита-абака
    else if (!c.broken && v < 0.09) half = c.w * (0.85 - (v - 0.035) * 5) // капитель
    else if (v < 0.9) {
      half = c.w * 0.5 * (1 - 0.08 * v) // ствол, чуть сужается кверху
      flutes = true
    } else half = c.w * (v < 0.94 ? 0.6 : v < 0.97 ? 0.68 : 0.76) // база ступенями

    // Завитки-волюты по бокам капители
    if (!c.broken && v < 0.1) {
      for (const side of [-1, 1]) {
        const d = Math.hypot(x - (c.x + side * c.w * 0.7), y - (c.top + 0.06 * height))
        if (Math.abs(d - c.w * 0.14) < c.w * 0.05) return 0.85
      }
    }

    const u = (x - c.x) / half
    if (Math.abs(u) > 1) continue
    let s = Math.sqrt(1 - u * u) * (0.55 + 0.45 * (0.5 - u * 0.5)) // объём, свет слева
    if (flutes) s *= 0.5 + 0.5 * (0.5 + 0.5 * Math.cos(u * Math.PI * 7)) // каннелюры
    return s
  }
  return 0
}

// notes — подписи выносок, по одной на место из NOTE_PLACES.
// Сам блок — пустая полоса в сетке первого экрана: где она стоит, решает CSS, скрипт ставит в неё колонны.
// Холст и выноски — на весь первый экран: они позиционируются от ближайшего предка с position: relative
export default function DotColumns({ notes }) {
  const stageRef = useRef(null)
  const canvasRef = useRef(null)
  const noteRefs = useRef([])

  useEffect(() => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

    let width = 0
    let height = 0
    let color = ''
    let dots = []
    let dust = []
    let cursor = { x: -1e4, y: -1e4 }
    let visible = false
    let frame = 0
    let lastTime = 0

    // Раскладка: размер холста, колонны в полосе, точки и выноски. Только при смене размеров
    function layout() {
      const box = canvas.getBoundingClientRect()
      const area = stage.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      width = box.width
      height = box.height
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      color = getComputedStyle(canvas).color // цвет точек — из CSS, то есть из tokens.css

      // Полоса колонн в координатах холста
      const left = area.left - box.left
      const top = area.top - box.top
      const w = Math.min(area.width * SHAFT_PER_WIDTH, area.height * SHAFT_PER_HEIGHT)
      // Капители крайних колонн касаются краёв полосы, но колонны не расходятся дальше пропорций прототипа
      const step = Math.min((area.width - 1.8 * w) / 2, w / SHAFT_PER_STEP)
      const middle = left + area.width / 2
      const columns = COLUMNS.map((c, i) => ({
        ...c,
        x: middle + (i - 1) * step,
        w,
        top: top + c.top * area.height,
        bottom: top + area.height,
      }))

      // Точки ставим по сетке только внутри полосы; на узких колоннах сетка мельче, чтобы были видны каннелюры
      const grid = w < 60 ? 4 : 5
      dots = []
      for (let gy = 0, y = top; y < top + area.height; y += grid, gy++) {
        for (let gx = 0, x = left; x < left + area.width; x += grid, gx++) {
          const s = shade(x, y, columns)
          if (s > BAYER[(gy % 4) * 4 + (gx % 4)] / 16 + 0.04) {
            dots.push({ x, y, alpha: 0.35 + 0.65 * s, phase: Math.random() * 6.28, dx: 0, dy: 0 })
          }
        }
      }

      // Пыль: редкие точки по всему первому экрану, медленно всплывают
      dust = Array.from({ length: Math.round((width * height) / 9000) }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        speed: 0.05 + Math.random() * 0.15,
        alpha: 0.15 + Math.random() * 0.3,
      }))

      // Выноска стоит справа от ствола своей колонны
      NOTE_PLACES.forEach((place, i) => {
        const note = noteRefs.current[i]
        const c = columns[place.column]
        if (!note) return
        note.style.left = `${c.x + c.w * 0.5 + 10}px`
        note.style.top = `${c.top + (c.bottom - c.top) * place.at}px`
      })
    }

    // Один кадр. ticks — сколько кадров по 60 Гц прошло: на экране 120 Гц точки движутся с той же скоростью
    function render(time, ticks) {
      const still = reducedMotion.matches
      const ease = 1 - 0.9 ** ticks // точки догоняют цель на 10% за кадр 60 Гц
      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = color

      for (const d of dust) {
        if (!still) {
          d.y -= d.speed * ticks
          if (d.y < 0) d.y = height
        }
        ctx.globalAlpha = d.alpha
        ctx.fillRect(d.x, d.y, 1.5, 1.5)
      }

      for (const d of dots) {
        // Своя жизнь: медленная волна яркости идёт сверху вниз
        const wave = still ? 1 : 0.72 + 0.28 * Math.sin((time / 1000) * 0.9 - d.y * 0.012 + d.phase * 0.25)
        // Ответ на курсор: точки мягко расступаются и плавно возвращаются
        let tx = 0
        let ty = 0
        const ox = d.x - cursor.x
        const oy = d.y - cursor.y
        if (!still && Math.abs(ox) < CURSOR_RADIUS && Math.abs(oy) < CURSOR_RADIUS) {
          const dist = Math.hypot(ox, oy)
          if (dist > 0 && dist < CURSOR_RADIUS) {
            const push = (1 - dist / CURSOR_RADIUS) ** 2 * CURSOR_PUSH
            tx = (ox / dist) * push
            ty = (oy / dist) * push
          }
        }
        d.dx = still ? 0 : d.dx + (tx - d.dx) * ease
        d.dy = still ? 0 : d.dy + (ty - d.dy) * ease
        ctx.globalAlpha = d.alpha * wave
        ctx.fillRect(d.x + d.dx, d.y + d.dy, 2, 2)
      }
      ctx.globalAlpha = 1
    }

    function tick(time) {
      const ticks = lastTime ? Math.min((time - lastTime) / (1000 / 60), 4) : 1
      lastTime = time
      render(time, ticks)
      frame = requestAnimationFrame(tick)
    }

    // Анимация идёт, только пока первый экран виден и в системе не включено «уменьшить движение».
    // Иначе — один неподвижный кадр
    function update() {
      cancelAnimationFrame(frame)
      frame = 0
      lastTime = 0
      if (visible && !reducedMotion.matches) frame = requestAnimationFrame(tick)
      else render(0, 1)
    }

    function relayout() {
      layout()
      if (!frame) render(0, 1)
    }

    function onPointerMove(event) {
      const box = canvas.getBoundingClientRect()
      cursor = { x: event.clientX - box.left, y: event.clientY - box.top }
    }

    // Курсор ушёл из окна или палец оторвался от экрана — точки возвращаются на место
    function onPointerGone(event) {
      if (event.type === 'pointerleave' || event.pointerType !== 'mouse') cursor = { x: -1e4, y: -1e4 }
    }

    // Холст меняет размер с окном, а полоса — ещё и когда загрузится шрифт заголовка
    const resizeObserver = new ResizeObserver(relayout)
    resizeObserver.observe(canvas)
    resizeObserver.observe(stage)

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    visibilityObserver.observe(canvas)

    reducedMotion.addEventListener('change', update)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerup', onPointerGone, { passive: true })
    window.addEventListener('pointercancel', onPointerGone, { passive: true })
    document.documentElement.addEventListener('pointerleave', onPointerGone)

    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      visibilityObserver.disconnect()
      reducedMotion.removeEventListener('change', update)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerGone)
      window.removeEventListener('pointercancel', onPointerGone)
      document.documentElement.removeEventListener('pointerleave', onPointerGone)
    }
  }, [])

  return (
    <div className="dot-columns" ref={stageRef} aria-hidden="true">
      <canvas className="dot-columns-canvas" ref={canvasRef} />
      {notes.map((note, i) => (
        <p
          className="dot-columns-note"
          key={note}
          ref={(element) => {
            noteRefs.current[i] = element
          }}
        >
          <span className="dot-columns-leader" />
          {note}
        </p>
      ))}
    </div>
  )
}
