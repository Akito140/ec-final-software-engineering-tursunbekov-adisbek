// Шапка сайта: логотип, язык, «Подать заявку» и главное меню на 9 страниц (FR-01, FR-03, FR-05).
// На телефоне — кнопка «Меню» (FR-02).
// «Умная» шапка: вверху страницы стоит на своём месте и уезжает вместе со страницей,
// ниже — при прокрутке вниз спрятана, при прокрутке вверх выезжает компактной (Header.css).
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { navigation } from '../data/navigation.js'
import { useUi } from '../hooks/useUi.js'
import ApplyLink from './ApplyLink.jsx'
import LanguageSwitch from './LanguageSwitch.jsx'
import Logo from './Logo.jsx'
import MobileMenu from './MobileMenu.jsx'
import './Header.css'

// Сколько пикселей пролистать в одну сторону, чтобы шапка спряталась или выехала.
// Меньше — шапка дёргалась бы от лёгкой дрожи колеса и тачпада
const SCROLL_STEP = 10

// Сколько миллисекунд после открытия страницы шапка видна при любой прокрутке: за это время
// закончится переход между страницами (--duration-page, 600 мс) и браузер вернёт прокрутку на место
const SETTLE_TIME = 700

export default function Header() {
  const headerRef = useRef(null)
  const ui = useUi()
  const { pathname } = useLocation()

  // Режим шапки:
  // top    — вверху страницы, полная, на своём месте в потоке;
  // away   — ушла за край вместе со страницей: прикреплена к окну, но спрятана, без анимации;
  // shown  — выехала компактной после прокрутки вверх;
  // hidden — уехала вверх после прокрутки вниз
  const [mode, setMode] = useState('top')

  // Всё, что меняется при каждой прокрутке, живёт здесь, а не в состоянии React:
  // перерисовка нужна, только когда меняется сам режим.
  // edge — крайняя точка прокрутки с последней смены режима, full — полная высота шапки,
  // settleUntil — до какого времени новая страница открывается и шапка видна; schedule — пересчитать режим в ближайшем кадре
  const live = useRef({ mode: 'top', edge: 0, full: 0, settleUntil: 0, schedule: null })

  // Высота шапки → CSS-переменные. Полная, --header-height: по ней первый экран главной занимает остаток окна,
  // а место шапки в потоке не меняется, пока она прикреплена к окну. Компактная, --header-compact-height:
  // столько оставляем сверху при переходе по якорю (scroll-padding-top в Header.css).
  // Высота меняется с шириной окна, загрузкой шрифтов и языком (задача 20), поэтому следит ResizeObserver.
  // useLayoutEffect, а не useEffect: первые значения попадают в CSS до отрисовки, и первый экран не прыгает
  useLayoutEffect(() => {
    const header = headerRef.current
    const root = document.documentElement
    const remember = (name, height) => root.style.setProperty(name, `${height}px`)

    // Компактную высоту меряем сразу, на миг подставив компактный режим: до отрисовки, глазу этого не видно
    const mode = header.dataset.mode
    header.dataset.mode = 'shown'
    remember('--header-compact-height', header.getBoundingClientRect().height)
    header.dataset.mode = mode
    live.current.full = header.getBoundingClientRect().height

    // Дальше каждый вид меряем, когда он на экране: полный — вверху страницы, компактный — ниже
    const observer = new ResizeObserver(([entry]) => {
      const height = entry.borderBoxSize[0].blockSize
      if (header.dataset.mode === 'top') {
        live.current.full = height
        remember('--header-height', height)
      } else {
        remember('--header-compact-height', height)
      }
    })
    observer.observe(header)
    return () => observer.disconnect()
  }, [])

  // Прокрутка решает, где шапка. Слушатель пассивный — не задерживает прокрутку,
  // а считаем не чаще одного раза за кадр, в requestAnimationFrame
  useEffect(() => {
    const state = live.current
    const root = document.documentElement
    let frame = 0

    const update = () => {
      frame = 0
      // На телефоне страница пружинит за края: прокрутка бывает меньше нуля и больше конца страницы.
      // Пружина — не жест человека, обрезаем её. Если страница короче экрана, прокрутка всегда 0
      const end = Math.max(0, root.scrollHeight - root.clientHeight)
      const y = Math.min(Math.max(window.scrollY, 0), end)

      let next = state.mode
      if (y < 1) {
        next = 'top' // самый верх страницы
      } else if (performance.now() < state.settleUntil) {
        next = y < state.full ? 'top' : 'shown' // новая страница: шапка видна
        state.edge = y
      } else if (state.mode === 'top') {
        if (y >= state.full) next = 'away' // уехала за край вместе со страницей
      } else if (state.mode === 'shown') {
        state.edge = Math.min(state.edge, y)
        if (y - state.edge >= SCROLL_STEP) next = 'hidden'
      } else {
        state.edge = Math.max(state.edge, y)
        if (state.edge - y >= SCROLL_STEP) next = 'shown'
      }

      if (next !== state.mode) {
        state.mode = next
        state.edge = y
        setMode(next)
      }
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    state.schedule = schedule

    schedule() // страницу могли открыть не с самого верха — после перезагрузки или кнопкой «Назад»
    window.addEventListener('scroll', schedule, { passive: true })
    return () => {
      window.removeEventListener('scroll', schedule)
      cancelAnimationFrame(frame)
    }
  }, [])

  // Открыли другую страницу — шапка видна, даже если «Назад» или перезагрузка вернули прокрутку в середину страницы
  useEffect(() => {
    live.current.settleUntil = performance.now() + SETTLE_TIME
    live.current.schedule()
  }, [pathname])

  return (
    // Место шапки в потоке страницы: когда шапка прикреплена к окну, оно держит её полную высоту
    <div className="header-slot">
      <header className="header dark" ref={headerRef} data-mode={mode}>
        <div className="container header-bar">
          <Logo />
          <LanguageSwitch />
          <ApplyLink />
          {/* До 767 px вместо меню, языка и «Подать заявку» — кнопка «Меню», они переезжают в её окно */}
          <MobileMenu />
        </div>

        <nav className="container header-nav" aria-label={ui.header.navLabel}>
          <ul className="header-menu">
            {navigation.map((item) => (
              <li key={item.id}>
                {/* NavLink сам ставит aria-current="page" ссылке текущей страницы.
                    «/» он выделяет только на главной, «Новости» — и на странице одной новости */}
                <NavLink className="header-link" to={item.path}>
                  {ui.pages[item.id]}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>
    </div>
  )
}
