import React from 'react'
import { useTranslation } from 'react-i18next'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faLinux } from '@fortawesome/free-brands-svg-icons'
import { faExternalLink } from '@fortawesome/free-solid-svg-icons'
import styles from './FortniteBanner.module.css'

const GUIDE_URL = 'https://www.easy.ac/support/articles#linux-setup'

export default function FortniteBanner() {
  const { t } = useTranslation()

  return (
    <section
      className={`container ${styles.banner}`}
      aria-labelledby="fortnite-banner-title"
    >
      <div className={styles.tile} aria-hidden="true">
        <FontAwesomeIcon icon={faLinux} height={22} width={22} />
      </div>
      <div className={styles.content}>
        <p className={styles.eyebrow}>{t('home.fortniteBanner.eyebrow')}</p>
        <h2 className={styles.title} id="fortnite-banner-title">
          {t('home.fortniteBanner.title')}
        </h2>
        <p className={styles.body}>{t('home.fortniteBanner.body')}</p>
        <p className={styles.caveat}>{t('home.fortniteBanner.caveat')}</p>
      </div>
      <a
        className={styles.cta}
        href={GUIDE_URL}
        target="_blank"
        rel="noreferrer"
      >
        <span>{t('home.fortniteBanner.cta')}</span>
        <FontAwesomeIcon
          icon={faExternalLink}
          height={16}
          width={16}
          aria-hidden
        />
      </a>
    </section>
  )
}
