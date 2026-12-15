// Картинка, сложенная из точек: под курсором точки раскрываются в настоящую обложку, новая обложка приходит волной.

const COLS = 104
const ROWS = 78
const WIDTH = 1040 // размер обложки, из которой берём куски под курсором
const HEIGHT = 780
const INKS = ['--color-muted-on-dark', '--color-ultramarine', '--color-stone'] // от бледной точки к плотной

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const cache = new Map()

// Обложка → яркость каждой точки. У тёмной картинки рисуем то, что светится, у светлой — то, что темнее фона
async function loadCover(url) {
  if (cache.has(url)) return cache.get(url)
  const image = new Image()
  image.src = url
  await image.decode()

  const crop = (width, height) => {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const scale = Math.max(width / image.width, height / image.height)
    const [w, h] = [image.width * scale, image.height * scale]
    const context = canvas.getContext('2d')
    context.imageSmoothingQuality = 'high'
    context.drawImage(image, (width - w) / 2, (height - h) / 2, w, h)
    return canvas
  }

  const { data } = crop(COLS, ROWS).getContext('2d').getImageData(0, 0, COLS, ROWS)
  const light = Float32Array.from(
    { length: COLS * ROWS },
    (_, i) => (data[i * 4] * 0.3 + data[i * 4 + 1] * 0.59 + data[i * 4 + 2] * 0.11) / 255,
  )
  const sorted = light.toSorted()
  const [low, middle, high] = [0.01, 0.5, 0.99].map((share) => sorted[Math.floor(share * (sorted.length - 1))])
  const isDark = middle < (low + high) / 2
  const grid = light.map((value) => {
    const t = Math.min(1, Math.max(0, (value - low) / (high - low || 1)))
    return 0.07 + 0.93 * (isDark ? t : 1 - t) ** 0.8
  })
  const cover = { grid, picture: crop(WIDTH, HEIGHT) }
  cache.set(url, cover)
  return cover
}

// Запускает рисунок на холсте. Возвращает { show(url, from), stop() }; from — высота от 0 до 1, откуда идёт волна
export function startHalftone(canvas) {
  const context = canvas.getContext('2d')
  const css = getComputedStyle(canvas)
  const inks = INKS.map((name) => css.getPropertyValue(name).trim())
  const stopping = new AbortController()
  const { signal } = stopping

  const values = new Float32Array(COLS * ROWS) // сколько краски в каждой точке сейчас
  let target = values
  let pattern = null
  let requested = null
  let origin = 0
  let since = 0 // секунды с выбора обложки
  const lens = { x: 0, y: 0, radius: 0, on: false, full: false }
  let width = 1
  let height = 1
  let frame = 0
  let last = 0

  const squares = (list) => {
    for (let i = 0; i < list.length; i += 3) {
      const size = list[i + 2]
      context.fillRect(list[i] - size / 2, list[i + 1] - size / 2, size, size)
    }
  }

  const paint = (dt) => {
    const still = reducedMotion.matches
    const cell = width / COLS
    since += dt
    context.clearRect(0, 0, width, height)
    const goal = lens.full ? Math.hypot(width, height) * 1.6 : lens.on ? Math.min(150, width * 0.26) : 0
    lens.radius = still ? goal : lens.radius + (goal - lens.radius) * (1 - Math.exp(-(lens.full ? 3 : 7) * dt))
    const follow = still ? 1 : 1 - Math.exp(-9 * dt)

    // Точки одного цвета рисуем вместе: смена fillStyle на каждой из 8 тысяч точек заметно медленнее
    const layers = [[], [], []]
    const opened = []
    for (let i = 0; i < values.length; i++) {
      const col = i % COLS
      const row = Math.floor(i / COLS)
      const late = since * 95 - Math.hypot(col, row - origin) // больше нуля — волна до точки дошла
      if (still || late > 0) values[i] += (target[i] - values[i]) * follow
      const crest = still ? 0 : Math.exp(-((late / 9) ** 2)) * 0.35 // гребень волны приподнимает точки
      const value = values[i]
      const x = (col + 0.5) * cell
      const y = (row + 0.5) * cell
      const near = lens.radius > 1 ? 1 - Math.hypot(x - lens.x, y - lens.y) / lens.radius : 0
      if (near > 0) opened.push(x, y, cell * Math.min(1.04, 0.25 + near * 2.4))
      const shrink = near > 0 ? Math.max(0, 1 - near * 3) : 1
      const size = cell * Math.min(0.94, Math.sqrt(value) * 0.9 + crest) * shrink
      if (size > 0.4) layers[value < 0.3 ? 0 : value < 0.66 ? 1 : 2].push(x, y, size)
    }
    layers.forEach((list, i) => {
      context.fillStyle = inks[i]
      squares(list)
    })
    if (pattern && opened.length) {
      pattern.setTransform(new DOMMatrix().scale(width / WIDTH))
      context.fillStyle = pattern
      squares(opened)
    }
  }

  const tick = (now) => {
    paint(last ? Math.min((now - last) / 1000, 0.06) : 1 / 60)
    last = now
    frame = requestAnimationFrame(tick)
  }
  // Кадры идут, только пока холст на экране и анимация не отключена в системе
  const screen = new IntersectionObserver((entries) => {
    const entry = entries.at(-1) // под нагрузкой записей несколько, верна последняя
    cancelAnimationFrame(frame)
    frame = last = 0
    if (entry.isIntersecting && !reducedMotion.matches) frame = requestAnimationFrame(tick)
  })
  screen.observe(canvas)

  const sizes = new ResizeObserver(() => {
    const dpr = Math.min(devicePixelRatio || 1, 2)
    width = canvas.clientWidth
    height = canvas.clientHeight
    canvas.width = width * dpr
    canvas.height = height * dpr
    context.setTransform(dpr, 0, 0, dpr, 0, 0)
    paint(0)
  })
  sizes.observe(canvas)

  const moveLens = (event) => {
    const box = canvas.getBoundingClientRect()
    lens.x = event.clientX - box.left
    lens.y = event.clientY - box.top
  }
  const listen = (type, change) => {
    canvas.addEventListener(type, (event) => {
      change(event)
      if (!frame) paint(0)
    }, { signal })
  }
  listen('pointermove', (event) => {
    if (!lens.full) moveLens(event)
    lens.on = true
  })
  listen('pointerleave', () => { lens.on = false })
  // Щелчок или касание раскрывает обложку целиком, второй возвращает точки
  listen('click', (event) => {
    moveLens(event)
    lens.full = !lens.full
  })

  return {
    async show(url, from) {
      requested = url
      const cover = await loadCover(url)
      if (signal.aborted || requested !== url) return // пока грузилось, выбрали другую
      target = cover.grid
      pattern = context.createPattern(cover.picture, 'no-repeat')
      origin = from * ROWS
      since = 0
      lens.full = false
      if (!frame) paint(0)
    },
    stop() {
      stopping.abort()
      screen.disconnect()
      sizes.disconnect()
      cancelAnimationFrame(frame)
    },
  }
}
