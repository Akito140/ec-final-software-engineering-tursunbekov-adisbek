// Шапка сайта: логотип, язык, «Подать заявку» и главное меню на 9 страниц (FR-01, FR-03, FR-05).
// На телефоне — кнопка «Меню» (FR-02).
import { useLayoutEffect, useRef } from 'react'
import { NavLink } from 'react-router-dom'
import { navigation } from '../data/navigation.js'
import { useUi } from '../hooks/useUi.js'
import ApplyLink from './ApplyLink.jsx'
import LanguageSwitch from './LanguageSwitch.jsx'
import Logo from './Logo.jsx'
import MobileMenu from './MobileMenu.jsx'
import './Header.css'

export default function Header() {
  const headerRef = useRef(null)
  const ui = useUi()

  // Высота шапки → CSS-переменная --header-height: по ней первый экран главной занимает остаток окна.
  // Высота меняется с шириной окна, загрузкой шрифтов и языком (задача 20), поэтому следит ResizeObserver.
  // useLayoutEffect, а не useEffect: первое значение попадает в CSS до отрисовки, и первый экран не прыгает
  useLayoutEffect(() => {
    const root = document.documentElement
    const observer = new ResizeObserver(([entry]) => {
      root.style.setProperty('--header-height', `${entry.borderBoxSize[0].blockSize}px`)
    })
    observer.observe(headerRef.current)
    return () => observer.disconnect()
  }, [])

  return (
    <header className="header dark" ref={headerRef}>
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
  )
}
