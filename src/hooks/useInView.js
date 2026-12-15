// Узнаёт, что блок появился на экране: анимация начинается, когда её видят, а не где-то внизу страницы.
import { useEffect, useRef, useState } from 'react'

// Возвращает [ref, inView]. Срабатывает один раз: долистали — дальше следить незачем.
// share — какая часть блока должна быть видна, от 0 до 1
export function useInView(share = 0.4) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        // Под нагрузкой браузер присылает несколько записей сразу
        if (!entries.some((entry) => entry.isIntersecting)) return
        setInView(true)
        observer.disconnect()
      },
      { threshold: share },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [share])

  return [ref, inView]
}
