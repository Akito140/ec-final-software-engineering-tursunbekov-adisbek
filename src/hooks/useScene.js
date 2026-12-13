// Хук: сцена с колоннами живёт, пока компонент на странице. Возвращает ref для <canvas>.
import { useEffect, useRef } from 'react'
import { startScene } from '../columns/scene.js'

// palette и setup — константы вне компонента, live — ref: сцена создаётся один раз, а не на каждый рендер
export function useScene(palette, setup, live) {
  const canvas = useRef(null)
  useEffect(() => startScene(canvas.current, palette, setup, live), [palette, setup, live])
  return canvas
}
