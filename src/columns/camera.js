// Камера сцены с колоннами: матрицы 4×4 для видеокарты и обратный расчёт, где точка окажется на экране.

export function perspective(fov, aspect, near = 0.5, far = 200) {
  const f = 1 / Math.tan(fov / 2)
  return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]
}
export function orthographic(width, height, depth = 60) {
  return [2 / width, 0, 0, 0, 0, 2 / height, 0, 0, 0, 0, -1 / depth, 0, 0, 0, 0, 1]
}
export function lookAt(eye, target) {
  const sub = (a, b) => a.map((v, i) => v - b[i])
  const norm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l) }
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  const z = norm(sub(eye, target))
  const x = norm(cross([0, 1, 0], z))
  const y = cross(z, x)
  return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]
}
export function multiply(a, b) {
  const out = new Array(16).fill(0)
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) out[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]
  return out
}
// Где точка мира окажется на экране: от −1 до 1 по каждой оси
export function project(vp, [x, y, z], shift = [0, 0]) {
  const c = [0, 1, 3].map((r) => vp[r] * x + vp[4 + r] * y + vp[8 + r] * z + vp[12 + r])
  return [c[0] / c[2] + shift[0], c[1] / c[2] + shift[1]]
}
