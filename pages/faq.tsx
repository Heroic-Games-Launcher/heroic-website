import { NextPage } from 'next'
import React from 'react'
import { useTranslation } from 'react-i18next'
import Seo from '../components/Seo'
import enTranslations from '../public/locales/en/translations.json'
import styles from '../styles/Faq.module.css'

interface FAQ {
  question: string
  answers: string[]
}

// Built from the static English source so the FAQ structured data is present
// in the pre-rendered HTML (the live translations are loaded on the client).
const faqLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: (enTranslations.faq.questions as FAQ[]).map((faq) => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: faq.answers.join(' ')
    }
  }))
}

const URL_PATTERN = /https?:\/\/[^\s]+/g
const TRAILING_PUNCTUATION = /[.,;:!?)\]}>。）」】、，]+$/

const linkify = (text: string) => {
  const parts: React.ReactNode[] = []
  const pattern = new RegExp(URL_PATTERN)
  let lastIndex = 0
  let match

  while ((match = pattern.exec(text)) !== null) {
    const raw = match[0]
    const trailing = raw.match(TRAILING_PUNCTUATION)?.[0] ?? ''
    const href = raw.slice(0, raw.length - trailing.length)

    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index))
    }

    parts.push(
      <a key={parts.length} href={href} target="_blank" rel="noreferrer">
        {href}
      </a>
    )

    if (trailing) parts.push(trailing)
    lastIndex = match.index + raw.length
  }

  if (lastIndex < text.length) parts.push(text.slice(lastIndex))

  return parts
}

// Stable English slugs so deep links work in every locale, where the visible
// question is translated but the order is the same.
const slugify = (question: string) =>
  question
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const questionIds = (enTranslations.faq.questions as FAQ[]).map((faq) =>
  slugify(faq.question)
)

const FAQPage: NextPage = () => {
  const { t } = useTranslation()
  const questions = t('faq.questions', { returnObjects: true }) as FAQ[]

  React.useEffect(() => {
    const openFromHash = () => {
      const id = window.location.hash.replace(/^#/, '')
      if (!id) return

      const element = document.getElementById(id)
      if (!(element instanceof HTMLDetailsElement)) return

      element.open = true
      requestAnimationFrame(() => element.scrollIntoView({ block: 'start' }))
    }

    openFromHash()
    window.addEventListener('hashchange', openFromHash)
    return () => window.removeEventListener('hashchange', openFromHash)
  }, [])

  return (
    <>
      <Seo
        title="Heroic Games Launcher FAQ — Frequently Asked Questions"
        description="Answers to common questions about Heroic Games Launcher: what it is, privacy and safety, installation, Wine and Proton, supported stores, and platforms."
        jsonLd={faqLd}
      />
      <header className="hero">
      <div className="container">
        <h1>{t('faq.title')}</h1>
        {Array.isArray(questions) && questions.map((faq, i) => (
          <details
            key={i}
            id={questionIds[i]}
            className={styles.item}
            open={i === 0}
          >
            <summary>
              <h2 className={styles.question}>{faq.question}</h2>
            </summary>
            <ul>
              {faq.answers.map((answer, j) => (
                <li key={j}>{linkify(answer)}</li>
              ))}
            </ul>
          </details>
        ))}
      </div>
      </header>
    </>
  )
}

export default FAQPage
