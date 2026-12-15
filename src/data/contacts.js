// Контакты колледжа для футера и страницы «Контакты». Факты — только из раздела 6 SRS.
const address = 'Сухэ-Батора 23, Бишкек'
// Номер только для WhatsApp: звонки на него не принимают
const phone = '+996 226 14 22 22'
// Ссылка на чат в WhatsApp: только цифры, «+996 226 14 22 22» → «https://wa.me/996226142222»
const whatsappHref = `https://wa.me/${phone.replace(/\D/g, '')}`

// Адрес для поиска на картах. Кириллицу и пробелы в адресе ссылки кодируем
const mapQuery = encodeURIComponent(address)

export const contacts = {
  address,
  phone,
  whatsappHref,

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

  // Почта, Instagram, Telegram, WhatsApp — из футера college.edu.kg, 15.12.
  // Без почты (null) футер строку «Почта» не показывает.
  email: 'info@college.edu.kg',

  // Telegram и WhatsApp ведут на тот же номер, что и phone выше
  socials: [
    { id: 'instagram', name: 'Instagram', url: 'https://www.instagram.com/engineering.college.la/' },
    { id: 'telegram', name: 'Telegram', url: 'https://t.me/+996226142222' },
    { id: 'whatsapp', name: 'WhatsApp', url: whatsappHref },
  ],
}
