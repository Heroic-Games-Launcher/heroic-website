import { GetStaticProps, NextPage } from 'next'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { getLatestReleases } from '../lib/github'
import { cached } from '../lib/cache'
import Seo, { SITE_URL } from '../components/Seo'

const deckImage = require('../assets/screenshots/console-on-deck.webp')

interface SteamDeckProps {
  version: string | null
}

const SteamDeck: NextPage<SteamDeckProps> = ({ version }) => {
  const { t } = useTranslation()

  const steamdeckLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    '@id': 'https://heroicgameslauncher.com/#software',
    name: 'Heroic Games Launcher',
    applicationCategory: 'GameApplication',
    operatingSystem: 'Linux, Windows, macOS',
    url: SITE_URL,
    downloadUrl: `${SITE_URL}/downloads`,
    image: `${SITE_URL}/og-image.png`,
    license: 'https://www.gnu.org/licenses/gpl-3.0.html',
    isAccessibleForFree: true,
    ...(version ? { softwareVersion: version } : {}),
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    author: { '@type': 'Organization', name: 'Heroic Games Launcher' }
  }

  return (
    <>
      <Seo
        title="Heroic on the Steam Deck — Console Mode"
        description="Play your Epic, GOG and Amazon games on the Steam Deck with Heroic. Install it from Flathub and enjoy a controller-friendly full-screen Console Mode."
        jsonLd={steamdeckLd}
      />
      <header className="hero">
        <div className="container" style={{ textAlign: 'center' }}>
          <h1>{t('steamdeck.title')}</h1>
          <p style={{ maxWidth: '640px', margin: '0 auto 48px' }}>
            {t('steamdeck.subtitle')}
          </p>

          <img
            src={deckImage}
            alt={t('steamdeck.mockupAlt') as string}
            style={{ width: '100%', maxWidth: '860px', height: 'auto' }}
          />

          <p style={{ marginTop: '48px' }}>
            <a
              href="https://flathub.org/apps/details/com.heroicgameslauncher.hgl"
              role="button"
              className="secondary"
            >
              {t('steamdeck.getFlathub')}
            </a>
          </p>

          <hr className="spacer" />

          <div className="grid" style={{ textAlign: 'left' }}>
            <article>
              <h2>{t('steamdeck.consoleMode.title')}</h2>
              <p>{t('steamdeck.consoleMode.description')}</p>
            </article>
            <article>
              <h2>{t('steamdeck.library.title')}</h2>
              <p>{t('steamdeck.library.description')}</p>
            </article>
            <article>
              <h2>{t('steamdeck.install.title')}</h2>
              <p>{t('steamdeck.install.description')}</p>
            </article>
            <article>
              <h2>{t('steamdeck.compatibility.title')}</h2>
              <p>{t('steamdeck.compatibility.description')}</p>
            </article>
          </div>
        </div>
      </header>
    </>
  )
}

export default SteamDeck

export const getStaticProps: GetStaticProps<SteamDeckProps> = async () => {
  const releases = await cached('releases', 60 * 60 * 1000, getLatestReleases)
  const tag = releases.Linux.split('/')[7]

  return {
    props: { version: tag ? tag.replace(/^v/, '') : null },
    revalidate: 86400
  }
}
