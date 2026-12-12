// Контакты колледжа для футера и страницы «Контакты». Факты — только из раздела 6 SRS.
export const contacts = {
  address: 'Сухэ-Батора 23, Бишкек',
  phone: '+996 226 14 22 22',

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
