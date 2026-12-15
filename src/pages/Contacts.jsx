// Страница «Контакты» (/contacts): адрес, телефон, карта и ссылки на сервисы карт (FR-19), частые вопросы (FR-20), форма вопроса (FR-21–FR-23).
import { contacts } from '../data/contacts.js'
import { faq } from '../data/faq.js'
import { useUi } from '../hooks/useUi.js'
import QuestionForm from '../components/QuestionForm.jsx'
import './Contacts.css'

export default function Contacts() {
  const ui = useUi()

  return (
    <div className="container contacts">
      <div className="page-intro">
        <h1>{ui.pages.contacts}</h1>
      </div>

      <div className="contacts-location">
        {/* <address> — контакты колледжа; пары «подпись: значение» — список определений <dl> */}
        <address className="contacts-info">
          <dl className="contacts-list">
            <div>
              <dt>{ui.contacts.address}</dt>
              <dd>{contacts.address}</dd>
            </div>
            <div>
              {/* Номер только для WhatsApp — ссылка открывает чат, а не звонок */}
              <dt>{ui.contacts.whatsapp}</dt>
              <dd>
                <a className="contacts-phone" href={contacts.whatsappHref} target="_blank" rel="noreferrer">
                  {contacts.phone}
                  <span className="visually-hidden"> ({ui.newTab})</span>
                </a>
              </dd>
            </div>
          </dl>
        </address>

        <div className="contacts-map">
          {/* Карта Google по адресу, без ключа API. lazy: карта тяжёлая, грузим её, только когда до неё долистали.
              title — по нему экранный чтец называет карту */}
          <iframe
            className="contacts-map-frame"
            src={contacts.map.embed}
            title={`${ui.contacts.mapTitle}: ${contacts.address}`}
            loading="lazy"
          />

          <ul className="contacts-map-links">
            {contacts.map.links.map((link) => (
              <li key={link.id}>
                <a className="contacts-map-link" href={link.url} target="_blank" rel="noreferrer">
                  {ui.contacts.openIn[link.id]}
                  <span className="visually-hidden"> ({ui.newTab})</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <section className="faq" aria-labelledby="faq-title">
        <h2 id="faq-title">{ui.contacts.faqTitle}</h2>

        {/* Аккордеон на <details> и <summary>: браузер сам открывает и закрывает ответ по клику,
            Enter и пробелу, а экранный чтец слышит «свёрнуто / развёрнуто». JavaScript и состояние не нужны.
            Поиск по странице (Ctrl+F) находит текст и в закрытых ответах и сам их раскрывает */}
        <div className="faq-list">
          {faq.map((item) => (
            <details className="faq-item" key={item.id}>
              <summary className="faq-question">
                <span>{item.question}</span>
                <ChevronIcon />
              </summary>
              <p className="faq-answer">{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <QuestionForm />
    </div>
  )
}

// Стрелка «chevron-down» из Lucide. Открытый вопрос поворачивает её вверх (Contacts.css).
// Украшение: открыт вопрос или нет, экранный чтец узнаёт от самого <summary>
function ChevronIcon() {
  return (
    <svg
      className="faq-icon"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}
