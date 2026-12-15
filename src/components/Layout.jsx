// Общий каркас всех страниц: шапка, контент страницы с плавным переходом, футер, название вкладки, прокрутка.
import { useEffect, ViewTransition } from 'react'
import { Outlet, ScrollRestoration, useLocation, useMatches } from 'react-router-dom'
import { useUi } from '../hooks/useUi.js'
import Footer from './Footer.jsx'
import Header from './Header.jsx'
import './Layout.css'
import '../motion.css'

export default function Layout() {
  const { pathname } = useLocation()
  const page = useMatches().at(-1)?.handle?.page
  const ui = useUi()

  // Название вкладки: «Страница · Сайт», на главной — только название сайта. Меняется и со сменой языка
  useEffect(() => {
    const name = page === 'home' ? null : ui.pages[page]
    document.title = name ? `${name} · ${ui.siteTitle}` : ui.siteTitle
  }, [page, ui])

  return (
    <div className="layout">
      {/* Первая ссылка по Tab: с клавиатуры можно пропустить меню из 9 ссылок */}
      <a className="skip-link" href="#main">
        {ui.skipLink}
      </a>

      <Header />

      {/* Переход между страницами. React Router меняет адрес внутри startTransition,
          поэтому React сам вызывает document.startViewTransition: старая <main> уходит
          с классом page-out, новая появляется с классом page-in (анимации — в Layout.css).
          key = адрес: каждая страница — новый элемент, а не изменение старого.
          tabIndex -1: на <main> можно перевести фокус ссылкой «Перейти к содержанию». */}
      <ViewTransition key={pathname} enter="page-in" exit="page-out" default="none">
        <main className="layout-main" id="main" tabIndex={-1}>
          <Outlet />
        </main>
      </ViewTransition>

      <Footer />

      {/* Новая страница открывается сверху, по кнопке «Назад» — там, где читали */}
      <ScrollRestoration />
    </div>
  )
}
