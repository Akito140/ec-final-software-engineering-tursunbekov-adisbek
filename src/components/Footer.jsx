// Футер сайта: логотип, адрес, номер WhatsApp, соцсети колледжа и авторы сайта (FR-06).
import { contacts } from '../data/contacts.js'
import { useUi } from '../hooks/useUi.js'
import Logo from './Logo.jsx'
import './Footer.css'

export default function Footer() {
  const ui = useUi()

  return (
    <footer className="footer dark">
      <div className="container">
        <div className="footer-main">
          <Logo />

          <address className="footer-contacts">
            <dl className="footer-list">
              <div>
                <dt>{ui.footer.address}</dt>
                <dd>{contacts.address}</dd>
              </div>

              <div>
                {/* Номер только для WhatsApp — ссылка открывает чат, а не звонок */}
                <dt>{ui.footer.whatsapp}</dt>
                <dd>
                  <a className="footer-link footer-phone" href={contacts.whatsappHref} target="_blank" rel="noreferrer">
                    {contacts.phone}
                    <span className="visually-hidden"> ({ui.newTab})</span>
                  </a>
                </dd>
              </div>

              {/* Почту показываем, только когда она появится в contacts.js */}
              {contacts.email && (
                <div>
                  <dt>{ui.footer.email}</dt>
                  <dd>
                    <a className="footer-link" href={`mailto:${contacts.email}`}>
                      {contacts.email}
                    </a>
                  </dd>
                </div>
              )}

              <div>
                <dt>{ui.footer.socials}</dt>
                <dd>
                  <ul className="footer-socials">
                    {contacts.socials.map((social) => (
                      <li key={social.id}>
                        <a className="footer-link" href={social.url} target="_blank" rel="noreferrer">
                          {social.name}
                          <span className="visually-hidden"> ({ui.newTab})</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
          </address>
        </div>

        <p className="footer-credits">{ui.footer.credits}</p>
      </div>
    </footer>
  )
}
