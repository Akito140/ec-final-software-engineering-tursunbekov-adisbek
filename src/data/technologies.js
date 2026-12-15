// Языки и инструменты для страницы «Технологии» (FR-11). Список и порядок — из FR-11 в docs/SRS.md.
// icon — название иконки из src/components/TechIcon.jsx.
// group — где эта технология работает, порядок групп — в techGroups, подписи — в ui.technologies.groups.
// code — короткий пример: он печатается, когда технологию открыли. Строки не длиннее 32 знаков: столько влезает на телефоне.
export const techGroups = ['web', 'server', 'team']

export const technologies = [
  {
    id: 'python',
    title: 'Python',
    icon: 'terminal',
    text: 'Язык с простым синтаксисом: на нём пишут ботов, серверную часть сайтов и программы для работы с данными.',
    group: 'server',
    code: `# Сколько дней до экзамена
from datetime import date

exam = date(2027, 6, 1)
left = exam - date.today()
print(left.days)`,
  },
  {
    // В расписании — «Programming: Java» (FR-11)
    id: 'java',
    title: 'Java',
    icon: 'coffee',
    text: 'Язык со строгими правилами: на нём пишут серверную часть крупных сервисов, банковские системы и приложения для Android.',
    group: 'server',
    code: `// Сколько стоит обед
void main() {
  int soup = 80;
  int tea = 20;
  IO.println(soup + tea);
}`,
  },
  {
    id: 'git',
    title: 'Git',
    icon: 'branch',
    text: 'Хранит историю изменений кода и помогает нескольким людям работать над одним проектом.',
    group: 'team',
    code: `# Сохранить свою часть работы
# и отправить её команде
git add about.html
git commit -m "Новая страница"
git push`,
  },
  {
    id: 'html',
    title: 'HTML',
    icon: 'code',
    text: 'Задаёт структуру веб-страницы: где заголовок, где текст, где картинка и ссылка.',
    group: 'web',
    code: `<h1>Программная инженерия</h1>
<p>Очно, в Бишкеке</p>
<a href="/curriculum">
  Смотреть учебный план
</a>`,
  },
  {
    id: 'css',
    title: 'CSS',
    icon: 'palette',
    text: 'Отвечает за внешний вид страницы: цвета, шрифты, отступы и расположение на экране телефона и компьютера.',
    group: 'web',
    code: `a {
  padding: 12px 24px;
  border-radius: 12px;
  background: royalblue;
  color: white;
}`,
  },
  {
    id: 'javascript',
    title: 'JavaScript',
    icon: 'braces',
    text: 'Оживляет страницу: благодаря ему она отвечает на нажатия, проверяет формы и обновляет данные.',
    group: 'web',
    code: `// Нажали — текст сменился
const link =
  document.querySelector('a')

link.onclick = () => {
  link.textContent = 'Готово'
}`,
  },
  {
    id: 'react',
    title: 'React',
    icon: 'atom',
    text: 'Библиотека для JavaScript, с которой интерфейс собирают из готовых частей — этот сайт сделан на ней.',
    group: 'web',
    code: `function Card({ name, text }) {
  return (
    <article>
      <h2>{name}</h2>
      <p>{text}</p>
    </article>
  )
}`,
  },
  {
    id: 'sql',
    title: 'SQL',
    icon: 'database',
    text: 'Язык запросов к базам данных: с его помощью данные сохраняют, находят и изменяют.',
    group: 'server',
    code: `-- Пять лучших проектов
SELECT name, score
FROM projects
ORDER BY score DESC
LIMIT 5;`,
  },
  {
    id: 'docker',
    title: 'Docker',
    icon: 'container',
    text: 'Упаковывает программу вместе со всем, что ей нужно, чтобы она одинаково запускалась на любом компьютере.',
    group: 'team',
    code: `# Из чего собрать программу
FROM node:26
COPY . /app
WORKDIR /app
RUN npm install
CMD ["npm", "start"]`,
  },
]
