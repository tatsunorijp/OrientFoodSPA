import { whatsappUrl, instagramUrl } from '../config/restaurant'
import styles from './SocialButtons.module.css'

export function SocialButtons() {
  return (
    <div className={styles.social}>
      <a
        className={styles.link + ' ' + styles.whatsapp}
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="23"
          height="23"
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M4.1 17.2a9.6 9.6 0 1 1 3.5 3.3L2 22l1.55-5.6"
            strokeLinejoin="round"
            strokeWidth="1.9"
            fill="none"
            stroke="currentColor"
          />
          <path
            fill="currentColor"
            d="M8.7 6.7c.36 0 .54.14.69.5l1 2.34c.11.28.06.49-.13.74l-.8 1c-.15.18-.14.36-.03.55a8.1 8.1 0 0 0 3.94 3.35c.23.09.4.06.57-.15l1.12-1.38c.19-.22.42-.26.69-.13l2.2 1.06c.34.16.43.3.39.68-.14 1.69-1.43 2.68-3.08 2.57-2.88-.2-6.28-2.83-7.93-5.33-1.29-1.96-1.55-3.96-.07-5.46.35-.36.7-.34 1.44-.34Z"
          />
        </svg>
        WhatsApp
      </a>
      <a
        className={styles.link + ' ' + styles.instagram}
        href={instagramUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="23"
          height="23"
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
        >
          <g fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2.8" y="2.8" width="18.4" height="18.4" rx="5.45" />
            <circle cx="12" cy="12" r="4.4" />
          </g>
          <circle cx="17.65" cy="6.35" r="1.24" fill="currentColor" />
        </svg>
        Instagram
      </a>
    </div>
  )
}
