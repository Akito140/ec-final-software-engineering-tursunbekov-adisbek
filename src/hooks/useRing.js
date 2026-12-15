// Хук: карточки летают по кругу, как на карусели. Кольцо крутится само, его тянут пальцем или мышью,
// выбранная карточка подлетает вперёд. Считает положение карточек в каждом кадре и пишет его прямо в стили:
// через состояние React это была бы перерисовка страницы 60 раз в секунду.
import { useCallback, useEffect, useRef } from 'react'
import { clamp, mix, smooth } from '../columns/scene.js'

const TAU = Math.PI * 2
const PERSPECTIVE = 1100 // px: чем меньше, тем сильнее уменьшаются дальние карточки
const DRIFT = 0.16 // сколько карточек в секунду проезжает мимо, когда карусель крутится сама
const DRAG_START = 6 // px: сдвиг меньше — это нажатие, а не перетаскивание

const wideScreen = matchMedia('(min-width: 768px)') // рассказ о человеке справа от карточки, а не под ней
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const modulo = (a, n) => ((a % n) + n) % n

/**
 * @param {object} options
 * @param {number} options.count — сколько карточек
 * @param {number | null} options.open — номер выбранной карточки
 * @param {boolean} options.playing — крутится ли карусель сама
 * @param {() => void} options.onDrag — карусель потянули рукой
 * @returns {{ ring: object, motion: object, turnTo: (index: number) => void, step: (by: number) => void }}
 *   ring — ref для списка карточек; motion — ref с поворотом: по нему вращается колонна в центре
 */
export function useRing({ count, open, playing, onDrag }) {
  const ring = useRef(null)
  // turn — какая карточка сейчас впереди (дробное число), target — куда кольцо едет,
  // focus — насколько раскрыта выбранная карточка, от 0 до 1
  const motion = useRef({ turn: -2, target: 0, focus: 0, count, open, playing, onDrag })

  useEffect(() => {
    Object.assign(motion.current, { open, playing, onDrag })
  }, [open, playing, onDrag])

  // К карточке — коротким путём: с последней на первую через край, а не назад через все
  const turnTo = useCallback((index) => {
    const m = motion.current
    m.target = Math.round(m.target + modulo(index - m.target + count / 2, count) - count / 2)
  }, [count])

  const step = useCallback((by) => {
    motion.current.target = Math.round(motion.current.target) + by
  }, [])

  useEffect(() => {
    const list = ring.current
    const cards = [...list.children]
    const opened = cards.map(() => 0) // насколько каждая карточка вышла вперёд, от 0 до 1
    const m = motion.current
    const size = { width: 0, height: 0 }
    const stopping = new AbortController()
    const { signal } = stopping
    let frame = 0
    let last = 0
    let age = 0
    let drag = null
    let held = false // курсор над карточкой или на ней фокус: не уезжаем из-под руки

    const radius = () => (wideScreen.matches ? Math.min(size.width * 0.36, 480) : size.width * 0.56)

    const tick = (now) => {
      const still = reducedMotion.matches
      const dt = last ? Math.min((now - last) / 1000, 0.06) : 1 / 60
      const approach = (from, to, speed) => (still ? to : from + (to - from) * (1 - Math.exp(-speed * dt)))
      last = now
      age += dt

      const isOpen = m.open !== null
      if (!m.playing && !drag) m.target = Math.round(m.target) // остановились — одна карточка ровно впереди
      else if (m.playing && !drag && !held && !isOpen && !still) m.target += DRIFT * dt
      m.turn = approach(m.turn, m.target, drag ? 14 : 3.2)
      m.focus = approach(m.focus, isOpen ? 1 : 0, 4.5)

      const isWide = wideScreen.matches
      cards.forEach((card, index) => {
        const angle = ((index - m.turn) / count) * TAU
        const back = (1 - Math.cos(angle)) / 2 // 0 — впереди, 1 — сзади
        opened[index] = approach(opened[index], index === m.open ? 1 : 0, 4.5)
        const near = opened[index]

        // Появление: карточки по очереди всплывают снизу и расходятся от колонны по кругу
        const rise = still ? 1 : 1 - (1 - clamp((age - 0.25 - index * 0.13) / 1.3)) ** 4
        const float = still ? 0 : Math.sin(age * 0.9 + index * 1.7) * 8

        const spread = radius() * rise * (1 + m.focus * 0.5) // остальные разлетаются от выбранной
        const x = mix(Math.sin(angle) * spread, isWide ? size.width * -0.24 : 0, near)
        const y = mix((0.5 - back) * 36 + float + (1 - rise) * size.height * 0.6, isWide ? 0 : size.height * -0.06, near)
        const z = mix(back * radius() * -1.5, 0, near)
        const tilt = Math.sin(angle) * -26 * (1 - near)
        const scale = mix(1, isWide ? 1.16 : 0.9, near)

        // За колонной карточку не видно совсем
        const visible = 1 - smooth(clamp((back - 0.86) / 0.09))
        const opacity = Math.max(near, visible * (1 - m.focus)) * clamp(rise * 1.6)

        card.style.transform = `perspective(${PERSPECTIVE}px) translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateY(${tilt.toFixed(2)}deg) scale(${scale.toFixed(3)})`
        card.style.opacity = opacity.toFixed(3)
        // Дальние тонут в темноте. Это тень поверх карточки, а не прозрачность: сквозь неё не просвечивают соседи
        card.style.setProperty('--shade', (Math.min(back * 1.1, 0.8) * (1 - near)).toFixed(3))
        card.style.zIndex = Math.round((1 - back) * 100 + near * 200)
        card.style.pointerEvents = opacity < 0.2 ? 'none' : ''
      })
      frame = requestAnimationFrame(tick)
    }

    // ---------- Рука и курсор ----------
    const listen = (type, handler, options) => list.addEventListener(type, handler, { signal, ...options })
    listen('pointerdown', (event) => {
      if (event.button !== 0 || m.open !== null) return
      drag = { id: event.pointerId, x: event.clientX, from: m.target, moved: false, speed: 0, lastX: event.clientX }
    })
    listen('pointermove', (event) => {
      if (event.pointerId !== drag?.id) return
      const shift = event.clientX - drag.x
      if (!drag.moved && Math.abs(shift) < DRAG_START) return
      if (!drag.moved) {
        drag.moved = true
        list.setPointerCapture(event.pointerId) // ведём карусель, даже если рука вышла за её край
        m.onDrag()
      }
      drag.speed = mix(drag.speed, event.clientX - drag.lastX, 0.4)
      drag.lastX = event.clientX
      m.target = drag.from - shift / (radius() * 0.87)
    })
    let dragged = false
    const release = (event) => {
      if (event.pointerId !== drag?.id) return
      dragged = drag.moved
      // Быстрый взмах проносит карусель дальше
      if (dragged) m.target = Math.round(m.target - clamp(drag.speed / 24, -1, 1))
      drag = null
    }
    listen('pointerup', release)
    listen('pointercancel', release)
    // После перетаскивания браузер присылает ещё и нажатие — карточка открываться не должна
    listen('click', (event) => {
      if (dragged) event.stopPropagation()
      dragged = false
    }, { capture: true })
    listen('pointerover', (event) => { held = event.pointerType === 'mouse' && event.target !== list })
    listen('pointerleave', () => { held = false })
    listen('focusin', (event) => { held = event.target.matches(':focus-visible') })
    listen('focusout', () => { held = false })

    const sizes = new ResizeObserver(() => {
      size.width = list.clientWidth
      size.height = list.clientHeight
    })
    sizes.observe(list)
    // Кадры идут, только пока карусель на экране
    const screen = new IntersectionObserver((entries) => {
      cancelAnimationFrame(frame)
      last = 0
      if (entries.at(-1).isIntersecting) frame = requestAnimationFrame(tick)
    })
    screen.observe(list)

    return () => {
      stopping.abort()
      sizes.disconnect()
      screen.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [count])

  return { ring, motion, turnTo, step }
}
