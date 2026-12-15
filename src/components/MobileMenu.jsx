// Меню на телефоне (до 767 px, FR-02): кнопка «Меню» в шапке и окно на весь экран —
// 9 ссылок, переключатель языка (FR-03) и «Подать заявку».
import { useEffect, useRef } from 'react'
import { NavLink } from 'react-router-dom'
import { navigation } from '../data/navigation.js'
import { useUi } from '../hooks/useUi.js'
import ApplyLink from './ApplyLink.jsx'
import LanguageSwitch from './LanguageSwitch.jsx'
import Logo from './Logo.jsx'
import './MobileMenu.css'

// Та же граница, что в MobileMenu.css и Header.css: с 768 px меню показано в шапке целиком
const WIDE_SCREEN = '(width >= 768px)'

// Иконки Lucide «menu» и «x»: линии 1.5 px, цвет — currentColor (docs/BRAND.md, раздел 6).
// Подпись стоит рядом, поэтому иконки только декор
const MENU_ICON = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 6h16M4 12h16M4 18h16" />
  </svg>
)
const CLOSE_ICON = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
)

export default function MobileMenu() {
  const dialogRef = useRef(null)
  const closeRef = useRef(null)
  const ui = useUi()

  // Окно — <dialog> в модальном режиме. Браузер сам делает страницу под ним недоступной для Tab
  // и экранного чтеца, закрывает окно по Escape и после закрытия возвращает фокус на кнопку «Меню»
  function openMenu() {
    dialogRef.current.showModal()
    // Иначе фокус встал бы на первую ссылку окна — логотип. «Закрыть» стоит ровно там, где была «Меню»
    closeRef.current.focus()
  }

  function closeMenu() {
    dialogRef.current.close()
  }

  // Любая ссылка в окне — пункт меню, логотип, «Подать заявку» — закрывает его. Один обработчик на всё окно:
  // клик по ссылке всплывает до <dialog>. Enter на ссылке — тоже клик, поэтому работает и с клавиатуры
  function handleClick(event) {
    if (event.target.closest('a')) closeMenu()
  }

  // Меню открыли на телефоне, а потом повернули экран или растянули окно до 768 px и шире.
  // Кнопки «Закрыть» там уже не видно, а модальное окно держало бы страницу недоступной — закрываем
  useEffect(() => {
    const wide = matchMedia(WIDE_SCREEN)
    const closeOnWide = () => {
      if (wide.matches) dialogRef.current.close()
    }
    wide.addEventListener('change', closeOnWide)
    return () => wide.removeEventListener('change', closeOnWide)
  }, [])

  return (
    <>
      <button className="menu-toggle" type="button" aria-haspopup="dialog" onClick={openMenu}>
        {ui.header.menu}
        {MENU_ICON}
      </button>

      {/* Закрытый <dialog> браузер не показывает и не читает. Открытый лежит поверх всей страницы */}
      <dialog className="menu dark" ref={dialogRef} aria-label={ui.header.menu} onClick={handleClick}>
        {/* Та же строка, что в шапке: логотип на месте, «Закрыть» встаёт точно на место «Меню» */}
        <div className="container header-bar">
          <Logo />
          <button className="menu-toggle" type="button" ref={closeRef} onClick={closeMenu}>
            {ui.header.menuClose}
            {CLOSE_ICON}
          </button>
        </div>

        <nav className="container" aria-label={ui.header.navLabel}>
          <ul className="menu-list">
            {navigation.map((item) => (
              <li key={item.id}>
                <NavLink className="menu-link" to={item.path}>
                  {ui.pages[item.id]}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Язык — сразу под ссылками. Кнопки языка — не ссылки, поэтому окно остаётся открытым
            и видно, как сменились названия страниц */}
        <div className="container menu-language">
          <LanguageSwitch />
        </div>

        {/* В шапке телефона рядом с логотипом места для «Подать заявку» нет — она здесь, внизу окна */}
        <div className="container menu-apply">
          <ApplyLink variant="button" />
        </div>
      </dialog>
    </>
  )
}
