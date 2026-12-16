// Рисует точки колонн на видеокарте (WebGL, без библиотек).
// Размер точки зависит от света: на свету крупная, в тени мелкая. Так гравюра получается сама собой.

const VERTEX = `
precision highp float;
attribute vec3 aPos, aNor, aMeta;
uniform mat4 uVP;
uniform vec2 uShift, uCursor;
uniform vec3 uOffset, uEye, uLight, uLow, uMid, uHigh, uHot, uBg, uRipple;
uniform vec4 uPart[8]; // подъём, поворот, видимость, подсветка
uniform float uYaw, uScale, uTime, uBuild, uHeight, uDot, uPx, uAspect, uMesh, uFill, uFogFrom, uFogTo, uInvert, uMinPx, uMaxPx, uPush;
varying vec4 vColor;

vec2 turn(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(v.x * c - v.y * s, v.x * s + v.y * c); }
float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }

void main() {
  int id = int(aMeta.x + 0.5);
  vec4 part = uPart[id];
  float seed = aMeta.z;
  vec3 p = aPos;
  vec3 n = aNor;
  float level = p.y / uHeight;
  float a = uYaw + part.y;
  p.xz = turn(p.xz, a);
  n.xz = turn(n.xz, a);
  p.y += part.x;
  if (id == 7) { // пыль медленно всплывает
    p.y = mod(p.y + uTime * (0.12 + seed * 0.25), uHeight);
    p.x += sin(uTime * 0.3 + seed * 40.0) * 0.3;
  }

  float built = 1.0;
  if (uMesh < 0.5 && id < 7) { // сборка снизу вверх из рассыпанных точек
    float b = clamp((uBuild - level * 0.5 - seed * 0.18) / 0.42, 0.0, 1.0);
    built = 1.0 - pow(1.0 - b, 3.0);
    vec3 away = (vec3(hash(seed), hash(seed + 1.7), hash(seed + 3.1)) - 0.5) * vec3(11.0, 5.0, 9.0) - vec3(0.0, 2.5, 0.0);
    p = mix(p + away, p, built);
    p.xz = turn(p.xz, (1.0 - built) * 1.6);
  }

  vec3 world = p * uScale + uOffset;
  vec4 clip = uVP * vec4(world, 1.0);
  clip.xy += uShift * clip.w;
  bool hidden = part.z < 0.01 || built < 0.01;

  if (uMesh > 0.5) {
    gl_Position = part.z < 0.6 || uBuild < 1.05 ? vec4(2.0, 2.0, 2.0, 1.0) : clip;
    vColor = vec4(uBg, 1.0);
    return;
  }

  vec3 toEye = normalize(uEye - world);
  float facing = dot(n, toEye);
  if (id < 7 && facing < 0.04 && built > 0.98) hidden = true;

  // Свет: лампа у курсора. Желобки темнее из-за aMeta.y
  vec3 toLight = normalize(uLight - world);
  float light = max(dot(n, toLight), 0.0) * aMeta.y;
  light = clamp(light * 1.08 + 0.05, 0.0, 1.0);
  light *= 0.94 + 0.06 * sin(uTime * 0.8 - world.y * 0.9 + seed * 1.5);
  if (id == 7) light = 0.3 + 0.5 * seed;

  // Курсор раздвигает точки, щелчок пускает волну
  vec2 screen = clip.xy / clip.w;
  vec2 d = (screen - uCursor) * vec2(uAspect, 1.0);
  float dist = length(d);
  float push = uPush * pow(max(0.0, 1.0 - dist / 0.3), 2.0) * 0.055;
  vec2 q = (screen - uRipple.xy) * vec2(uAspect, 1.0);
  float ring = exp(-pow((length(q) - uRipple.z * 1.3) / 0.09, 2.0)) * max(0.0, 1.0 - uRipple.z * 0.7);
  vec2 move = (dist > 0.001 ? d / dist : vec2(0.0)) * push + (length(q) > 0.001 ? normalize(q) : vec2(0.0)) * ring * 0.035;
  clip.xy += move / vec2(uAspect, 1.0) * clip.w;

  float glow = clamp(part.w + (id < 6 ? smoothstep(-0.012, 0.012, uFill - level) : 0.0), 0.0, 1.0);
  float fog = clamp((clip.w - uFogFrom) / (uFogTo - uFogFrom), 0.0, 1.0);
  float ink = mix(light, 1.0 - light * 0.82, uInvert); // на белом рисует тень, а не свет
  ink = clamp(ink + ring * 0.6, 0.0, 1.0);

  float size = uDot * uScale * uPx / clip.w * (0.3 + 0.62 * ink);
  float alpha = part.z * built * (1.0 - fog) * (id == 7 ? 0.55 : 1.0);
  if (id == 6 && uInvert < 0.5) alpha *= aMeta.y;
  if (size < uMinPx) { alpha *= size / uMinPx; size = uMinPx; }
  size = min(size, uMaxPx);
  vec3 color = ink < 0.5 ? mix(uLow, uMid, ink * 2.0) : mix(uMid, uHigh, ink * 2.0 - 1.0);
  color = mix(color, uHot, glow * (uInvert > 0.5 ? 0.35 + 0.65 * ink : 0.75));
  vColor = vec4(color, alpha);
  gl_PointSize = size;
  gl_Position = hidden ? vec4(2.0, 2.0, 2.0, 1.0) : clip;
}`

const FRAGMENT = `
precision mediump float;
varying vec4 vColor;
void main() { gl_FragColor = vColor; }`

// Цвет из CSS → три числа от 0 до 1. Холст приводит любую запись (#fff, white) к виду #rrggbb
const probe = document.createElement('canvas').getContext('2d')
const rgb = (color) => {
  probe.fillStyle = color
  return [1, 3, 5].map((i) => parseInt(probe.fillStyle.slice(i, i + 2), 16) / 255)
}
const WHOLE = Array.from({ length: 8 }, () => [0, 0, 1, 0])

// palette: low, mid, high — точка в тени, в полутоне и на свету, hot — подсветка, bg — фон,
// invert — рисунок по белому: точкой становится тень, а не свет
export function createRenderer(canvas, palette) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: false })
  if (!gl) return null
  const shader = (type, source) => {
    const s = gl.createShader(type)
    gl.shaderSource(s, source)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
    return s
  }
  const program = gl.createProgram()
  gl.attachShader(program, shader(gl.VERTEX_SHADER, VERTEX))
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAGMENT))
  gl.linkProgram(program)
  gl.useProgram(program)
  const places = {}
  const at = (name) => (places[name] ??= gl.getUniformLocation(program, name))
  const f1 = (name, v) => gl.uniform1f(at(name), v)
  const f2 = (name, v) => gl.uniform2fv(at(name), v)
  const f3 = (name, v) => gl.uniform3fv(at(name), v)
  for (const [name, hex] of [['uLow', palette.low], ['uMid', palette.mid], ['uHigh', palette.high], ['uHot', palette.hot], ['uBg', palette.bg]]) f3(name, rgb(hex))
  f1('uInvert', palette.invert ? 1 : 0)
  gl.clearColor(...rgb(palette.bg), 1)
  gl.enable(gl.DEPTH_TEST)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)

  const buffers = new Map()
  const bind = (data) => {
    if (!buffers.has(data)) {
      const buffer = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
      buffers.set(data, buffer)
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers.get(data))
    ;['aPos', 'aNor', 'aMeta'].forEach((name, i) => {
      const place = gl.getAttribLocation(program, name)
      gl.enableVertexAttribArray(place)
      gl.vertexAttribPointer(place, 3, gl.FLOAT, false, 36, i * 12)
    })
  }

  let dpr = 1
  return {
    resize() {
      dpr = Math.min(devicePixelRatio || 1, 2)
      const box = canvas.getBoundingClientRect()
      canvas.width = Math.max(1, Math.round(box.width * dpr))
      canvas.height = Math.max(1, Math.round(box.height * dpr))
      gl.viewport(0, 0, canvas.width, canvas.height)
      return box
    },
    // view — камера и свет, items — что рисовать
    draw(view, items) {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.uniformMatrix4fv(at('uVP'), false, view.vp)
      f2('uShift', view.shift ?? [0, 0])
      f2('uCursor', view.cursor ?? [9, 9])
      f3('uEye', view.eye)
      f3('uLight', view.light)
      f3('uRipple', view.ripple ?? [9, 9, 9])
      f1('uTime', view.time)
      f1('uPx', view.px * canvas.height * 0.5)
      f1('uAspect', canvas.width / canvas.height)
      f1('uFogFrom', view.fog?.[0] ?? 1e5)
      f1('uFogTo', view.fog?.[1] ?? 1e6)
      f1('uMinPx', 1.1 * dpr)
      f1('uPush', view.push ?? 1)
      for (const solid of [1, 0]) {
        f1('uMesh', solid)
        for (const item of items) {
          const data = solid ? item.shape.mesh : item.shape.points
          if (!data.length) continue
          bind(data)
          gl.uniform4fv(at('uPart'), (item.parts ?? WHOLE).flat())
          f3('uOffset', item.at ?? [0, 0, 0])
          f1('uYaw', item.yaw ?? 0)
          f1('uScale', item.scale ?? 1)
          f1('uHeight', item.shape.height)
          f1('uDot', item.shape.step * (item.dot ?? 1))
          f1('uBuild', item.build ?? 2)
          f1('uFill', item.fill ?? -1)
          f1('uMaxPx', (item.maxDot ?? 1e4) * dpr) // предел размера точки в CSS-пикселях: звезда у самой камеры не раздувается
          gl.drawArrays(solid ? gl.TRIANGLES : gl.POINTS, 0, data.length / 9)
        }
      }
    },
    // Ушли со страницы — отдаём память видеокарты. Проверка отложена: в разработке StrictMode
    // запускает эффект дважды на одном холсте, и закрывать его контекст сразу нельзя
    dispose() {
      for (const buffer of buffers.values()) gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      setTimeout(() => canvas.isConnected || gl.getExtension('WEBGL_lose_context')?.loseContext())
    },
  }
}
