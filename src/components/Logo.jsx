// Логотип: знак SE из квадратных точек и надпись, ссылка на главную (docs/BRAND.md, раздел 3).
import { Link } from 'react-router-dom'
import { useUi } from '../hooks/useUi.js'
import './Logo.css'

// Буквы S и E на сетке 5×7: # — точка буквы, . — пустая клетка
const LETTERS = [
  ['.###.', '#...#', '#....', '.###.', '....#', '#...#', '.###.'],
  ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
]

// Точки знака считаем один раз при загрузке модуля: знак не меняется.
// Точка буквы — 4 px, пустая клетка — бледная точка 2 px по центру той же клетки.
const DOTS = LETTERS.flatMap((rows, letter) =>
  rows.flatMap((row, y) =>
    [...row].map((cell, x) => {
      const on = cell === '#'
      const shift = on ? 0 : 1
      return {
        key: `${letter}-${x}-${y}`,
        x: 3 + letter * 34 + x * 6 + shift,
        y: 3 + y * 8 + shift,
        size: on ? 4 : 2,
        opacity: on ? 1 : 0.3,
      }
    }),
  ),
)

export default function Logo() {
  const ui = useUi()

  return (
    <Link className="logo" to="/" aria-label={ui.logo.label}>
      <svg className="logo-mark" viewBox="0 0 66 58" aria-hidden="true">
        {DOTS.map((dot) => (
          <rect key={dot.key} x={dot.x} y={dot.y} width={dot.size} height={dot.size} opacity={dot.opacity} />
        ))}
      </svg>
      <span className="logo-text">{ui.logo.text}</span>
    </Link>
  )
}
