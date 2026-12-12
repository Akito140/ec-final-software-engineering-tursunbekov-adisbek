// Главное меню: 9 страниц из раздела 5 SRS — все, кроме /news/:id и 404 (FR-01).
// id — ключ названия страницы в ui.pages. Порядок важен: на планшете меню идёт в две строки,
// сверху 5 пунктов о программе, снизу 4 — о результате и связи (docs/log.md, задача 4).
export const navigation = [
  { id: 'home', path: '/' },
  { id: 'about', path: '/about' },
  { id: 'curriculum', path: '/curriculum' },
  { id: 'technologies', path: '/technologies' },
  { id: 'teachers', path: '/teachers' },
  { id: 'career', path: '/career' },
  { id: 'projects', path: '/projects' },
  { id: 'news', path: '/news' },
  { id: 'contacts', path: '/contacts' },
]
