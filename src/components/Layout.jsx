// Общий каркас всех страниц: контент страницы с плавным переходом, название вкладки, прокрутка.
import { useEffect, ViewTransition } from 'react'
import { Outlet, ScrollRestoration, useLocation, useMatches } from 'react-router-dom'
import { ui } from '../data/ui.js'
import './Layout.css'

export default function Layout() {
  const { pathname } = useLocation()
  const page = useMatches().at(-1)?.handle?.page

  // Название вкладки: «Страница · Сайт», на главной — только название сайта
  useEffect(() => {
    const name = page === 'home' ? null : ui.pages[page]
    document.title = name ? `${name} · ${ui.siteTitle}` : ui.siteTitle
  }, [page])

  return (
    <div className="layout">
      {/* Шапка — задача 4 */}

      {/* Переход между страницами. React Router меняет адрес внутри startTransition,
          поэтому React сам вызывает document.startViewTransition: старая <main> уходит
          с классом page-out, новая появляется с классом page-in (анимации — в Layout.css).
          key = адрес: каждая страница — новый элемент, а не изменение старого. */}
      <ViewTransition key={pathname} enter="page-in" exit="page-out" default="none">
        <main className="layout-main">
          <Outlet />
        </main>
      </ViewTransition>

      {/* Футер — задача 4 */}

      {/* Новая страница открывается сверху, по кнопке «Назад» — там, где читали */}
      <ScrollRestoration />
    </div>
  )
}
