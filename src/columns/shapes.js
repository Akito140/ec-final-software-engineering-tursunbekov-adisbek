// Форма колонны: точки на поверхности объёмной ионической колонны, балка, пол и пыль. Рисует их renderer.js.

const TAU = Math.PI * 2

/* ---------- Форма колонны ---------- */
// Единица длины — радиус ствола у основания. Части: 0 — база, 1–4 — барабаны ствола, 5 — капитель, 6 — всё остальное
const BASE = 0.92
const CAPITAL = 1.12

// flutes — сколько желобков, per — точек на желобок, shaft — высота ствола
export function buildColumn({ flutes, per, shaft }) {
  const points = []
  const mesh = []
  const around = flutes * per
  const step = TAU / around
  const emit = (x, y, z, nx, ny, nz, part, ao = 1) => points.push(x, y, z, nx, ny, nz, part, ao, Math.random())

  // Тело вращения по ломаной [радиус, высота] снизу вверх
  const revolve = (line, part) => {
    for (let i = 1; i < line.length; i++) {
      const [r0, y0] = line[i - 1]
      const [r1, y1] = line[i]
      const len = Math.hypot(r1 - r0, y1 - y0)
      const rows = Math.max(1, Math.round(len / step))
      for (let j = 0; j < rows; j++) {
        const t = (j + 0.5) / rows
        const r = r0 + (r1 - r0) * t
        for (let k = 0; k < around; k++) {
          const a = k * step
          emit(Math.cos(a) * r, y0 + (y1 - y0) * t, Math.sin(a) * r, (Math.cos(a) * (y1 - y0)) / len, (r0 - r1) / len, (Math.sin(a) * (y1 - y0)) / len, part)
        }
      }
    }
  }
  const arc = (r, y, size) => Array.from({ length: 5 }, (_, i) => {
    const a = (-0.5 + i / 4) * Math.PI
    return [r + Math.cos(a) * size, y + Math.sin(a) * size]
  })

  // База: плита и два валика
  boxPoints(emit, step, [0, 0.15, 0], [1.42, 0.15, 1.42], 0)
  revolve([...arc(1.18, 0.47, 0.17), [1.08, 0.66], ...arc(1.06, 0.78, 0.11), [1, BASE]], 0)
  tube(mesh, 1.05, 1.02, 0.2, BASE, 0)
  boxMesh(mesh, [0, 0.15, 0], [1.38, 0.14, 1.38], 0)

  // Ствол из четырёх барабанов: кверху чуть сужается, по окружности желобки
  const radius = (y) => 1 - 0.14 * ((y - BASE) / shaft) ** 1.6
  for (let part = 1; part <= 4; part++) {
    const y0 = BASE + (shaft * (part - 1)) / 4 + 0.02
    const y1 = BASE + (shaft * part) / 4 - 0.02
    const rows = Math.round((y1 - y0) / step)
    for (let j = 0; j < rows; j++) {
      const y = y0 + ((j + 0.5) / rows) * (y1 - y0)
      for (let k = 0; k < around; k++) {
        const a = k * step
        const groove = 0.5 - 0.5 * Math.cos(a * flutes)
        const r = radius(y) * (1 - 0.075 * groove)
        const tilt = 0.075 * 0.5 * flutes * Math.sin(a * flutes) * 1.5
        const n = Math.hypot(1, tilt)
        const [c, s] = [Math.cos(a), Math.sin(a)]
        emit(c * r, y, s * r, (c - s * tilt) / n, 0.02, (s + c * tilt) / n, part, 1 - 0.6 * groove)
      }
    }
    // Верхняя грань барабана: видна, пока следующий не лёг
    for (let r = radius(y1) * 0.96; r > 0.15; r -= step * 1.5) {
      const count = Math.round((TAU * r) / (step * 1.5))
      for (let k = 0; k < count; k++) emit(Math.cos((k / count) * TAU) * r, y1, Math.sin((k / count) * TAU) * r, 0, 1, 0, part, 0.8)
    }
    tube(mesh, radius(y0) * 0.89, radius(y1) * 0.89, y0, y1, part)
  }

  // Капитель: валик, чаша, завитки, плита
  const c0 = BASE + shaft
  revolve([...arc(0.88, c0 + 0.07, 0.07), [0.86, c0 + 0.16], [0.98, c0 + 0.32], [1.12, c0 + 0.46], [1.14, c0 + 0.6]], 5)
  boxPoints(emit, step, [0, c0 + 0.76, 0], [1.14, 0.15, 0.93], 5)
  boxPoints(emit, step, [0, c0 + 1.02, 0], [1.38, 0.1, 1.1], 5)
  boxMesh(mesh, [0, c0 + 0.55, 0], [1, 0.5, 0.86], 5)
  for (const side of [-1, 1]) {
    const [cx, cy, R, zf] = [side * 1.14, c0 + 0.44, 0.5, 0.95]
    for (const face of [-1, 1]) {
      // Спираль в два ряда точек: внешний ловит свет, внутренний в тени
      for (let a = 0; a < TAU * 2.4; ) {
        const r = R * 0.3 ** (a / (TAU * 2.4))
        const angle = Math.PI / 2 - side * a
        const [c, s] = [Math.cos(angle), Math.sin(angle)]
        emit(cx + c * r, cy + s * r, face * zf, c * 0.6, s * 0.6, face * 0.75, 5)
        emit(cx + c * (r - step * 0.8), cy + s * (r - step * 0.8), face * zf, -c * 0.4, -s * 0.4, face * 0.85, 5, 0.6)
        a += (step * 0.9) / r
      }
      emit(cx, cy, face * zf, 0, 0, face, 5)
    }
    // Валик между передним и задним завитком
    for (let z = -zf; z <= zf; z += step) {
      const r = R * (0.72 + 0.28 * (z / zf) ** 2)
      const count = Math.round((TAU * R) / step)
      for (let k = 0; k < count; k++) {
        const a = (k / count) * TAU
        emit(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z, Math.cos(a), Math.sin(a), 0, 5)
      }
    }
    boxMesh(mesh, [cx, cy, 0], [R * 0.55, R * 0.55, 0.86], 5)
  }

  return { points: new Float32Array(points), mesh: new Float32Array(mesh), height: c0 + CAPITAL, step, baseHeight: BASE, shaft }
}

function boxPoints(emit, step, [cx, cy, cz], [hx, hy, hz], part) {
  const span = (h) => { const n = Math.max(1, Math.round((2 * h) / step)); return Array.from({ length: n }, (_, i) => -h + ((i + 0.5) / n) * 2 * h) }
  const [xs, ys, zs] = [span(hx), span(hy), span(hz)]
  for (const s of [-1, 1]) {
    for (const x of xs) for (const y of ys) emit(cx + x, cy + y, cz + s * hz, 0, 0, s, part)
    for (const z of zs) for (const y of ys) emit(cx + s * hx, cy + y, cz + z, s, 0, 0, part)
    for (const x of xs) for (const z of zs) emit(cx + x, cy + s * hy, cz + z, 0, s, 0, part)
  }
}

// Сплошные «заглушки» цвета фона внутри колонны: через них не просвечивают точки задней стороны
const vertex = (mesh, x, y, z, part) => mesh.push(x, y, z, 0, 0, 1, part, 1, 0)
function quad(mesh, a, b, c, d, part) {
  for (const p of [a, b, c, a, c, d]) vertex(mesh, ...p, part)
}
function tube(mesh, r0, r1, y0, y1, part) {
  const n = 28
  for (let i = 0; i < n; i++) {
    const [a, b] = [(i / n) * TAU, ((i + 1) / n) * TAU]
    const [A, B] = [[Math.cos(a), Math.sin(a)], [Math.cos(b), Math.sin(b)]]
    quad(mesh, [A[0] * r0, y0, A[1] * r0], [B[0] * r0, y0, B[1] * r0], [B[0] * r1, y1, B[1] * r1], [A[0] * r1, y1, A[1] * r1], part)
    for (const [r, y] of [[r0, y0], [r1, y1]]) {
      vertex(mesh, 0, y, 0, part); vertex(mesh, A[0] * r, y, A[1] * r, part); vertex(mesh, B[0] * r, y, B[1] * r, part)
    }
  }
}
function boxMesh(mesh, [cx, cy, cz], [hx, hy, hz], part) {
  const p = (x, y, z) => [cx + x * hx, cy + y * hy, cz + z * hz]
  for (const s of [-1, 1]) {
    quad(mesh, p(-1, -1, s), p(1, -1, s), p(1, 1, s), p(-1, 1, s), part)
    quad(mesh, p(s, -1, -1), p(s, -1, 1), p(s, 1, 1), p(s, 1, -1), part)
    quad(mesh, p(-1, s, -1), p(1, s, -1), p(1, s, 1), p(-1, s, 1), part)
  }
}

// Балка, пол и пыль
export function buildBeam(width, step) {
  const points = []
  const mesh = []
  const emit = (...point) => points.push(...point, 1, Math.random())
  for (const [y, h, grow, depth] of [[0.3, 0.3, 0, 1], [0.86, 0.2, 0.12, 1.08], [1.2, 0.1, 0.4, 1.3]]) {
    boxPoints(emit, step, [0, y, 0], [width / 2 + grow, h, depth], 6)
    boxMesh(mesh, [0, y, 0], [width / 2 + grow - 0.03, h - 0.02, depth - 0.03], 6)
  }
  return { points: new Float32Array(points), mesh: new Float32Array(mesh), step, height: 1.3 }
}
export function buildFloor(x0, x1, z0, z1, gap) {
  const points = []
  // К краям пол растворяется: прозрачность хранится там же, где у колонны тень в желобках
  for (let x = x0; x <= x1; x += gap) {
    const edge = 1 - Math.abs((x * 2 - x0 - x1) / (x1 - x0)) ** 3
    for (let z = z0; z <= z1; z += gap) points.push(x, 0, z, 0, 1, 0, 6, edge * Math.min(1, (z1 - z) / 3), Math.random())
  }
  return { points: new Float32Array(points), mesh: new Float32Array(0), step: 0.1, height: 1 }
}
export function buildDust(count, w, h, d) {
  const points = []
  for (let i = 0; i < count; i++) points.push((Math.random() - 0.5) * w, Math.random() * h, (Math.random() - 0.5) * d, 0, 0, 1, 7, 1, Math.random())
  return { points: new Float32Array(points), mesh: new Float32Array(0), step: 0.09, height: h }
}
