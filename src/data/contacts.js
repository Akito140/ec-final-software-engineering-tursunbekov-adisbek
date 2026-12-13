// Контакты колледжа для футера и страницы «Контакты». Факты — только из раздела 6 SRS.
const address = 'Сухэ-Батора 23, Бишкек'
const phone = '+996 226 14 22 22'

// Адрес для поиска на картах. Кириллицу и пробелы в адресе ссылки кодируем
const mapQuery = encodeURIComponent(address)

export const contacts = {
  address,
  phone,
  // Ссылка для звонка: только плюс и цифры, «+996 226 14 22 22» → «tel:+996226142222»
  phoneHref: `tel:${phone.replace(/[^\d+]/g, '')}`,

  // Карта и ссылки «Открыть в …» на странице «Контакты» (FR-19). Все сервисы ищут колледж по адресу,
  // поэтому ключи API не нужны. Поменяется адрес выше — карта и ссылки обновятся сами.
  map: {
    embed: `https://www.google.com/maps?q=${mapQuery}&z=17&hl=ru&output=embed`,
    links: [
      { id: '2gis', url: `https://2gis.kg/bishkek/search/${mapQuery}` },
      { id: 'yandex', url: `https://yandex.ru/maps/?text=${mapQuery}` },
      { id: 'google', url: `https://www.google.com/maps/search/?api=1&query=${mapQuery}` },
    ],
  },

  // Почты в разделе 6 SRS нет. Пока null — футер строку «Почта» не показывает.
  email: null, // TODO: заменить на реальные данные

  // Соцсети есть на college.edu.kg (раздел 6 SRS), но адресов страниц в SRS нет.
  // Сейчас ссылки ведут на сами сервисы.
  socials: [
    { id: 'instagram', name: 'Instagram', url: 'https://www.instagram.com/' }, // TODO: заменить на реальные данные
    { id: 'telegram', name: 'Telegram', url: 'https://t.me/' }, // TODO: заменить на реальные данные
    { id: 'whatsapp', name: 'WhatsApp', url: 'https://www.whatsapp.com/' }, // TODO: заменить на реальные данные
  ],
}
