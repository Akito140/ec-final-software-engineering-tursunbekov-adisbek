// Футер сайта: логотип, адрес, телефон, соцсети колледжа и авторы сайта (FR-06).
import { contacts } from '../data/contacts.js'
import { ui } from '../data/ui.js'
import Logo from './Logo.jsx'
import './Footer.css'

// Ссылка для звонка: только плюс и цифры, «+996 226 14 22 22» → «tel:+996226142222»
const phoneHref = `tel:${contacts.phone.replace(/[^\d+]/g, '')}`

export default function Footer() {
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
                <dt>{ui.footer.phone}</dt>
                <dd>
                  <a className="footer-link" href={phoneHref}>
                    {contacts.phone}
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
