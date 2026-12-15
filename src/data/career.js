// Данные страницы «Карьера» (FR-13): профессии выпускника, стажировка, компании-партнёры.
// Профессии и партнёры — с college.edu.kg (решение Турсунбекова 16.12 вместо решения от 13.12 в docs/log.md).
// Подробного описания стажировки пока нет — там заглушка.
// Вёрстка от заглушек не зависит: замените значения полей — страница покажет реальные данные сама.

// Профессии выпускника (FR-13) — раздел 6 SRS: college.edu.kg/academics/software-engineering, блок «Кем ты станешь», 16.12.
// Порядок — как там. Описаний на сайте нет, поэтому text не задан: карточка показывает одно название.
// draft: true — заглушка: страница её не показывает, а без настоящих профессий прячет весь блок.
export const professions = [
  { id: 'frontend', title: 'Front-end разработчик' },
  { id: 'backend', title: 'Back-end разработчик' },
  { id: 'fullstack', title: 'Full-stack разработчик' },
  { id: 'devops', title: 'DevOps инженер' },
  { id: 'qa', title: 'QA инженер' },
  { id: 'mobile', title: 'Mobile-разработчик' },
  { id: 'uiux', title: 'UI/UX дизайнер' },
  { id: 'programmer', title: 'Программист' },
]

export const internship = {
  // SRS, FR-13: производственная практика — в 3 семестре направления. По этому номеру страница отмечает семестр на маршруте
  semester: 3,
  // Абзацы текста о стажировке, по порядку. draft: true — заглушка, страница её не показывает
  paragraphs: [
    // FR-13; 3 семестр направления — это 3 курс (docs/material.md, раздел 3.1). Обязательная — решение Турсунбекова 16.12.
    // Маршрут из семестров на странице — только рисунок, экранный чтец узнаёт номер семестра из этого абзаца
    // Если текст о стажировке будут переписывать — номер семестра в нём оставить
    // \u00A0 — неразрывный пробел: число не отрывается от слова
    { id: 'semester', text: 'Производственная практика обязательна: её проходят в 3\u00A0семестре направления, на 3\u00A0курсе.' },
    // TODO: заменить на реальные данные — описания стажировки в SRS нет
    { id: 'details', text: 'Где проходит стажировка, сколько длится и чем вы на ней заняты: два-три предложения.', draft: true },
  ],
}

// Компании-партнёры — раздел 6 SRS: college.edu.kg/affiliations, 15.12. Порядок — как там.
// name — подпись логотипа для экранного чтеца (alt), поэтому нужна всегда. Взята из alt логотипа на той странице.
// logo — адрес файла логотипа (файлы — в public/images/partners/). Без него (logo: null) — заглушка того же размера.
// invert — логотип белый на прозрачном или на своём тёмном фоне: на светлой ячейке его цвета переворачиваем,
// иначе белое пропадёт, а тёмный фон станет чёрной плиткой.
export const partners = [
  { id: 'epam', name: 'EPAM', logo: '/images/partners/epam.png' },
  { id: 'krjc', name: 'KRJC', logo: '/images/partners/krjc.png', invert: true },
  { id: 'htp', name: 'HTP', logo: '/images/partners/htp.png', invert: true },
  { id: 'beeline', name: 'Beeline', logo: '/images/partners/beeline.png' },
  { id: 'bakai', name: 'Bakai', logo: '/images/partners/bakai.png' },
  { id: 'demir-bank', name: 'Demir Bank', logo: '/images/partners/demir-bank.png' },
  { id: 'kyrgyz-shokolad', name: 'Кыргыз Шоколад', logo: '/images/partners/kyrgyz-shokolad.png' },
  { id: 'aprd', name: 'APRD', logo: '/images/partners/aprd.png', invert: true },
  // На сайте колледжа alt «Strategist», но на самом логотипе — «Strategeast»: берём как на логотипе
  { id: 'strategeast', name: 'Strategeast', logo: '/images/partners/strategist.png' },
  { id: 'cayu', name: 'CAYU', logo: '/images/partners/cayu.png' },
  // На самом логотипе написано «УТРК» — уточнить (раздел 6 SRS)
  { id: 'ktrk', name: 'KTRK', logo: '/images/partners/ktrk.png' },
]
