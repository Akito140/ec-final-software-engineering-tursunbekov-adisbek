// Мини-терминал на главной: код печатается сам, файл можно выбрать (FR-28).
import { useState } from 'react'
import { useInView } from '../hooks/useInView.js'
import { useUi } from '../hooks/useUi.js'
import CodeTyper from './CodeTyper.jsx'
import './Terminal.css'

// files: [{ id, name, code, output }]
export default function Terminal({ files }) {
  const ui = useUi()
  const [ref, inView] = useInView()
  const [active, setActive] = useState(0)
  // Сколько раз файл запускали: новое число в key — и код печатается заново
  const [run, setRun] = useState(0)
  const file = files[active]

  function open(index) {
    setActive(index)
    setRun(run + 1)
  }

  return (
    <div className="terminal dark" ref={ref}>
      <div className="terminal-bar">
        <div className="terminal-files" role="group" aria-label={ui.terminal.files}>
          {files.map((item, index) => (
            <button type="button" key={item.id} aria-pressed={index === active} onClick={() => open(index)}>
              {item.name}
            </button>
          ))}
        </div>
        <button className="terminal-run" type="button" onClick={() => open(active)}>
          {ui.terminal.run}
        </button>
      </div>
      <div className="terminal-body">
        <CodeTyper key={`${file.id}-${run}`} code={file.code} output={file.output} running={inView} />
      </div>
    </div>
  )
}
