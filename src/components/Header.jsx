// Шапка сайта: логотип и главное меню на 9 страниц (FR-01).
import { NavLink } from 'react-router-dom'
import { navigation } from '../data/navigation.js'
import { ui } from '../data/ui.js'
import Logo from './Logo.jsx'
import './Header.css'

export default function Header() {
  return (
    <header className="header dark">
      <div className="container header-bar">
        <Logo />
        {/* Справа здесь встанут переключатель языка (задача 20) и «Подать заявку» (задача 7) */}
      </div>

      <nav className="container" aria-label={ui.header.navLabel}>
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
