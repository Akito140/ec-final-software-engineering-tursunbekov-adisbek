// Код, который печатается сам, как в терминале, и результат его работы. Используют главная (FR-28) и «Технологии».
import { useEffect, useState } from 'react'
import './CodeTyper.css'

const PACE = 32 // мс на символ
const LIMIT = 4500 // дольше печатать нельзя: текст, который двигается больше 5 секунд, мешает читать (WCAG 2.2.2)

/**
 * Чтобы напечатать другой код заново, дайте компоненту новый key.
 * @param {object} props
 * @param {string} props.code — текст программы
 * @param {string} [props.output] — что программа выведет, появляется после последней буквы
 * @param {boolean} props.running — можно печатать: блок уже на экране
 */
export default function CodeTyper({ code, output, running }) {
  // Сколько символов уже напечатано. При «уменьшить движение» код виден сразу целиком
  const [count, setCount] = useState(() =>
    matchMedia('(prefers-reduced-motion: reduce)').matches ? code.length : 0,
  )
  const done = count >= code.length

  useEffect(() => {
    if (!running || done) return
    const pace = Math.min(PACE, LIMIT / code.length)
    // Считаем по часам, а не по кадрам: скорость одна и та же на любом экране
    const start = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const next = Math.min(code.length, Math.max(0, Math.floor((now - start) / pace)))
      setCount(next)
      if (next < code.length) frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [running, done, code])

  return (
    <div className="code-typer">
      {/* Экранный чтец читает код целиком, а не по букве */}
      <pre className="visually-hidden">{code}</pre>
      {/* Ненапечатанный остаток уже стоит на своём месте, но невидим: страница не прыгает, пока код растёт */}
      <pre className="code" aria-hidden="true">
        {code.slice(0, count)}
        <span className={done ? 'code-cursor' : 'code-cursor is-typing'} />
        <span className="code-rest">{code.slice(count)}</span>
      </pre>
      {output && <p className={done ? 'code-output is-shown' : 'code-output'}>{output}</p>}
    </div>
  )
}
