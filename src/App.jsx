// Корень сайта: адреса страниц из раздела 5 SRS и роутер.
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import About from './pages/About.jsx'
import Career from './pages/Career.jsx'
import Contacts from './pages/Contacts.jsx'
import Curriculum from './pages/Curriculum.jsx'
import Home from './pages/Home.jsx'
import News from './pages/News.jsx'
import NewsArticle from './pages/NewsArticle.jsx'
import NotFound from './pages/NotFound.jsx'
import Projects from './pages/Projects.jsx'
import Teachers from './pages/Teachers.jsx'
import Technologies from './pages/Technologies.jsx'

// Все страницы — внутри общего Layout. handle.page — ключ названия страницы в ui.js.
// createBrowserRouter, а не <BrowserRouter>: только с ним работает <ScrollRestoration> в Layout.
const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: <Home />, handle: { page: 'home' } },
      { path: 'about', element: <About />, handle: { page: 'about' } },
      { path: 'curriculum', element: <Curriculum />, handle: { page: 'curriculum' } },
      { path: 'technologies', element: <Technologies />, handle: { page: 'technologies' } },
      { path: 'teachers', element: <Teachers />, handle: { page: 'teachers' } },
      { path: 'career', element: <Career />, handle: { page: 'career' } },
      { path: 'projects', element: <Projects />, handle: { page: 'projects' } },
      { path: 'news', element: <News />, handle: { page: 'news' } },
      { path: 'news/:id', element: <NewsArticle />, handle: { page: 'newsArticle' } },
      { path: 'contacts', element: <Contacts />, handle: { page: 'contacts' } },
      // Любой другой адрес — страница 404 (FR-24)
      { path: '*', element: <NotFound />, handle: { page: 'notFound' } },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
