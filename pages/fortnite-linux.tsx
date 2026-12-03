import { NextPage } from 'next'
import React from 'react'
import Link from 'next/link'
import Seo, { SITE_URL } from '../components/Seo'
import styles from '../styles/FortniteLinuxPage.module.css'

const EPIC_GUIDE = 'https://www.easy.ac/support/articles#linux-setup'
const WIKI =
  'https://github.com/Heroic-Games-Launcher/HeroicGamesLauncher/wiki/Fortnite-on-Linux'
const WIKI_FLATPAK = `${WIKI}#setup`
const PAGE_URL = `${SITE_URL}/fortnite-linux`
const PUBLISHED = '2026-12-02'
const UPDATED = '2026-12-03'

const faqs = [
  {
    id: 'does-fortnite-work-on-linux',
    question: 'Does Fortnite work on Linux?',
    answer:
      "Yes, in beta. Epic has enabled Easy Anti-Cheat for Linux in Fortnite. Fortnite runs in Heroic through Proton on systems that meet Epic's requirements: Secure Boot (using your distro's keys), TPM 2.0, and IOMMU enabled."
  },
  {
    id: 'what-do-i-need',
    question: 'What do I need to play Fortnite on Linux?',
    answer:
      "You need a 64-bit Linux distro with Secure Boot using your distro's keys, TPM 2.0, IOMMU enabled, and kernel lockdown. Install Heroic (AppImage, deb, rpm or Flatpak), sign in to Epic, and turn on Settings → Advanced → Allow installation of games with broken or denied anticheat. Heroic 2.x can block the Fortnite install without this option. Then install Fortnite from your library. Flatpak also needs the EAC helper."
  },
  {
    id: 'steam-deck-and-steamos',
    question: 'Can I play Fortnite on Steam Deck or SteamOS?',
    answer:
      'No. Steam Deck and SteamOS are not supported for Fortnite yet, and neither is Steam Machine. Heroic itself still runs on Steam Deck for your other Epic, GOG and Amazon games, but Fortnite needs a supported desktop distro with the firmware features above.'
  }
]

const faqLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: { '@type': 'Answer', text: faq.answer }
  }))
}

const articleLd = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: 'Fortnite on Linux (beta)',
  description:
    'Step-by-step: play Fortnite on Linux (beta) with Heroic. Epic enabled Easy Anti-Cheat for Linux, but Steam Deck and SteamOS are not supported yet.',
  datePublished: PUBLISHED,
  dateModified: UPDATED,
  image: `${SITE_URL}/og-image.png`,
  author: { '@type': 'Organization', name: 'Heroic Games Launcher' },
  publisher: {
    '@type': 'Organization',
    name: 'Heroic Games Launcher',
    logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.png` }
  },
  mainEntityOfPage: PAGE_URL
}

const breadcrumbLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
    {
      '@type': 'ListItem',
      position: 2,
      name: 'Fortnite on Linux (beta)',
      item: PAGE_URL
    }
  ]
}

const FortniteLinux: NextPage = () => {
  return (
    <>
      <Seo
        title="Fortnite on Linux (beta) — Heroic Games Launcher"
        description="Step-by-step: play Fortnite on Linux (beta) with Heroic. Epic enabled Easy Anti-Cheat for Linux, but Steam Deck and SteamOS are not supported yet."
        path="/fortnite-linux"
        type="article"
        jsonLd={[faqLd, articleLd, breadcrumbLd]}
      />

      <header className="hero">
        <div className="container" style={{ textAlign: 'center' }}>
          <h1>Fortnite on Linux (beta)</h1>
          <p style={{ maxWidth: '720px', margin: '0 auto 16px' }}>
            Yes — Fortnite runs on Linux in beta through Heroic and Proton on
            systems that meet Epic&apos;s requirements: Secure Boot with your
            distro&apos;s keys, kernel lockdown, TPM 2.0 and IOMMU enabled.
          </p>
          <p className="smallText" style={{ margin: '0 auto 32px' }}>
            Last updated 3 Dec 2026 · Heroic v2.22.4+ · EAC Linux v2 beta
          </p>

          <aside className={styles.callout}>
            <p>
              <strong>
                Steam Deck, SteamOS and Steam Machine are not supported for
                Fortnite yet.
              </strong>
            </p>
            <p>
              Heroic itself still runs on Steam Deck for your other games.{' '}
              <Link href="/steamdeck">
                <a>See Heroic on Steam Deck</a>
              </Link>
              .
            </p>
          </aside>

          <hr className="spacer" />

          <h2>What you need</h2>
          <div className={styles.cards}>
            <article>
              <h3>Firmware</h3>
              <p>
                Secure Boot with your distro&apos;s keys (not self-signed), TPM
                2.0, IOMMU enabled, and kernel lockdown. Check your firmware
                settings before installing.
              </p>
            </article>
            <article>
              <h3>Distro</h3>
              <p>
                Epic&apos;s guide covers Bazzite, CachyOS, Fedora, Ubuntu 26.10
                or newer and Debian (older Ubuntu needs extra GRUB flags). Other
                distros may work but are not covered.{' '}
                <a href={EPIC_GUIDE} target="_blank" rel="noreferrer">
                  Epic&apos;s Linux setup guide
                </a>
                .
              </p>
            </article>
            <article>
              <h3>Heroic and Flatpak</h3>
              <p>
                Install Heroic as AppImage, deb, rpm or Flatpak. The Flatpak
                build also needs the EAC helper; the wiki covers the steps.{' '}
                <a href={WIKI_FLATPAK} target="_blank" rel="noreferrer">
                  Flatpak setup
                </a>
                .
              </p>
            </article>
          </div>

          <hr className="spacer" />

          <h2>Set it up in Heroic</h2>
          <ol
            style={{
              maxWidth: '720px',
              margin: '0 auto 24px',
              textAlign: 'left'
            }}
          >
            <li>Install Heroic and sign in to your Epic account.</li>
            <li>
              In Heroic 2.x, open Settings → Advanced and turn on{' '}
              <strong>
                Allow installation of games with broken or denied anticheat
              </strong>
              . Heroic can still list Fortnite as denied in its anticheat data,
              and the install is blocked until this option is on.
            </li>
            <li>
              Check that Secure Boot, TPM 2.0, IOMMU and kernel lockdown are
              enabled, and install the EAC helper if you use the Flatpak.
            </li>
            <li>Install Fortnite from your Heroic library.</li>
            <li>
              Launch Fortnite. If it fails, follow the troubleshooting steps in
              the wiki.
            </li>
          </ol>
          <p>
            <a href={EPIC_GUIDE} target="_blank" rel="noreferrer">
              Read Epic&apos;s Linux setup guide
            </a>{' '}
            ·{' '}
            <a href={WIKI} target="_blank" rel="noreferrer">
              Heroic wiki: Fortnite on Linux
            </a>
          </p>

          <hr className="spacer" />

          <h2>Fortnite on Linux FAQ</h2>
          <div
            style={{ maxWidth: '720px', margin: '0 auto', textAlign: 'left' }}
          >
            {faqs.map((faq) => (
              <div key={faq.id} style={{ marginBottom: '24px' }}>
                <h3 id={faq.id}>{faq.question}</h3>
                <p>{faq.answer}</p>
              </div>
            ))}
          </div>
          <p>
            More questions?{' '}
            <Link href="/faq">
              <a>Read the full FAQ</a>
            </Link>
            .
          </p>

          <hr className="spacer" />

          <h2>Supported and not supported</h2>
          <table
            style={{ maxWidth: '720px', margin: '0 auto', textAlign: 'left' }}
          >
            <thead>
              <tr>
                <th>Supported</th>
                <th>Not supported</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Supported Linux desktop distros (requirements above)</td>
                <td>Steam Deck, SteamOS, Steam Machine</td>
              </tr>
            </tbody>
          </table>
          <p
            style={{
              maxWidth: '720px',
              margin: '12px auto 0',
              textAlign: 'left'
            }}
          >
            <strong>Tournaments:</strong> not supported yet.
          </p>

          <hr className="spacer" />

          <h2>Ready to play?</h2>
          <p>
            <Link href="/downloads">
              <a role="button">Download Heroic</a>
            </Link>
          </p>

          <p className="smallText">
            Fortnite is a trademark of Epic Games. Heroic is not affiliated with
            Epic.
          </p>
        </div>
      </header>
    </>
  )
}

export default FortniteLinux
