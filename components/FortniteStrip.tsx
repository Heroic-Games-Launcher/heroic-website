import React from 'react'
import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import styles from './FortniteStrip.module.css'

export default function FortniteStrip() {
  const { t } = useTranslation()

  return (
    <div className={`container ${styles.wrapper}`}>
      <Link href="/fortnite-linux">
        <a className={styles.strip}>
          <span className={styles.label}>{t('home.fortniteStrip.label')}</span>{' '}
          <span className={styles.message}>
            {t('home.fortniteStrip.message')}
          </span>{' '}
          <span className={styles.action}>
            {t('home.fortniteStrip.action')}{' '}
            <span className={styles.arrow} aria-hidden="true">
              →
            </span>
          </span>
        </a>
      </Link>
    </div>
  )
}
