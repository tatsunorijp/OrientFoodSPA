import { restaurant, instagramUrl, whatsappUrl, mapUrl, phone } from '../config/restaurant'
import { questions } from '../data/faq'
import { copy } from '../data/copy'
import { schedule } from '../features/hours/hours'
import { Status } from '../features/hours/Status'
import { Icon } from '../shared/Icon'
import { Brand } from '../shared/Brand'
import hero from '../assets/images/sushi.jpg'
import kitchen from '../assets/images/kitchen.jpg'
import styles from './Sections.module.css'

const highlights = [
  ['clock', schedule.shortDays, schedule.range],
  ['pin', copy.pickup, restaurant.pickup],
  ['delivery', copy.delivery, copy.inCity],
] as const

export function Intro() {
  return (
    <>
      <section id="home" className={styles.hero}>
        <img src={hero} alt={copy.heroImage} fetchPriority="high" />
        <div className="wrap">
          <div className="eyebrow">{copy.heroLabel}</div>
          <h1>
            {copy.heroTitle[0]} <br />
            <em>{copy.heroTitle[1]}</em> {copy.heroTitle[2]}
          </h1>
          <p>{copy.heroBody}</p>
          <a href="#menu" className="button">
            <Icon name="bag" size={20} />
            {copy.heroAction}
          </a>
          <div className={styles.note}>{copy.heroNote}</div>
        </div>
      </section>
      <div className={styles.strip}>
        <div className="wrap">
          {highlights.map(([icon, title, text]) => (
            <div key={icon}>
              <Icon name={icon} size={27} />
              <div>
                <strong>{title}</strong>
                {text}
              </div>
            </div>
          ))}
        </div>
      </div>
      <section id="about" className={'section wrap ' + styles.about}>
        <div className={styles.photo}>
          <img loading="lazy" src={kitchen} alt={copy.kitchenImage} />
          <span aria-hidden="true">{copy.stamp} ✿</span>
        </div>
        <div>
          <div className="eyebrow">{copy.aboutLabel}</div>
          <h2>{copy.aboutTitle}</h2>
          <p>{copy.aboutBody}</p>
          <a href="#menu" className="button outline">
            {copy.aboutAction}
          </a>
        </div>
      </section>
    </>
  )
}

export function Information() {
  return (
    <>
      <section id="how-to-order" className={'wrap ' + styles.steps}>
        <div className="eyebrow">{copy.stepsLabel}</div>
        <h2>{copy.stepsTitle}</h2>
        <ol>
          {copy.steps.map(([title, body], index) => (
            <li key={title}>
              <span aria-hidden="true">0{index + 1}.</span>
              <h3>{title}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
      </section>
      <section id="location" className={'section ' + styles.location}>
        <div className="wrap">
          <div>
            <div className="eyebrow">{copy.locationLabel}</div>
            <h2>{copy.locationTitle}</h2>
            <p>{copy.locationBody}</p>
            <div className={styles.details}>
              <div>
                <h3>{copy.hours}</h3>
                <p>
                  {schedule.full}
                  <br />
                  {schedule.closed}
                </p>
                <Status />
              </div>
              <div>
                <h3>{copy.pickupTitle}</h3>
                <p>
                  {restaurant.pickup}, {copy.reception}
                  <br />
                  {restaurant.city}, {restaurant.country}
                </p>
              </div>
              <div>
                <h3>{copy.deliveryTitle}</h3>
                <p>{copy.deliveryNote}</p>
              </div>
            </div>
          </div>
          <div className={styles.map}>
            <div>
              <Icon name="pin" size={36} />
              <h3>{restaurant.name}</h3>
              <p>
                {restaurant.pickup}
                <br />
                {copy.map}
              </p>
              <a className="button" href={mapUrl} target="_blank" rel="noopener noreferrer">
                {copy.directions}
              </a>
            </div>
          </div>
        </div>
      </section>
      <section id="faq" className={'section wrap ' + styles.faq}>
        <div className="eyebrow">{copy.faqLabel}</div>
        <h2>{copy.faqTitle}</h2>
        {questions.map(({ question, answer }) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </section>
      <section id="contact" className={styles.contact}>
        <div className="wrap">
          <div>
            <div className="eyebrow">{copy.contactLabel}</div>
            <h2>{copy.contactTitle}</h2>
            <p>{copy.contactBody}</p>
          </div>
          <div>
            <a className="button" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
            <a
              className="button outline"
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="wrap">
        <div>
          <Brand />
        </div>
        <div>
          <a href={whatsappUrl}>{phone}</a> · <a href={instagramUrl}>@{restaurant.instagram}</a>
          <br />© {restaurant.name} · {restaurant.city}, {restaurant.country}
        </div>
        <p>{copy.disclaimer}</p>
      </div>
    </footer>
  )
}
