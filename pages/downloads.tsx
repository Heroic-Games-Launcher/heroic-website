import { GetStaticProps, NextPage } from 'next'
import React from 'react'
import { getFreshReleases, getLatestReleases, ReleaseUrls } from '../lib/github'
import { cached } from '../lib/cache'
import styles from '../styles/Home.module.css'
import Seo, { SITE_URL } from '../components/Seo'
import DownloadNudge, { useDownloadNudge } from '../components/DownloadNudge'
import VersionDropdown, { VersionOption } from '../components/VersionDropdown'
import { useTranslation } from 'react-i18next'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faLinux, faWindows, faApple } from '@fortawesome/free-brands-svg-icons'

interface DownloadsProps {
  releases: ReleaseUrls
}

const Downloads: NextPage<DownloadsProps> = ({ releases: initialReleases }) => {
  const { t } = useTranslation()
  const { show: showNudge, notify, dismiss } = useDownloadNudge()

  // Resolved after mount so server and client render the same markup (avoids a
  // hydration mismatch on the <details open> defaults).
  const [userAgent, setUserAgent] = React.useState('')

  // What the build baked in is only as fresh as the last deploy. Re-check the
  // API on mount and swap the links when a release landed since, so a new beta
  // shows up as soon as someone opens the page instead of waiting for a
  // rebuild. Nothing changes when the API fails or answers with the same tags.
  const [freshReleases, setFreshReleases] =
    React.useState<ReleaseUrls | null>(null)
  const releases = freshReleases ?? initialReleases

  React.useEffect(() => {
    setUserAgent(global.window?.navigator?.userAgent || '')
  }, [])

  React.useEffect(() => {
    let cancelled = false

    getFreshReleases().then((fresh) => {
      if (cancelled || !fresh) return
      if (JSON.stringify(fresh) === JSON.stringify(initialReleases)) return
      setFreshReleases(fresh)
    })

    return () => {
      cancelled = true
    }
  }, [initialReleases])

  const isWindows = userAgent.toLowerCase().includes('windows')
  const isMac = userAgent.toLowerCase().includes('mac')
  const isLinux = !isWindows && !isMac

  // Download URLs look like https://github.com/.../releases/download/<tag>/<file>,
  // so the tag is the 8th path segment.
  const versionOf = (url?: string | null) => url?.split('/')[7] ?? ''
  const stableVersion = versionOf(releases.Linux).replace(/^v/, '')

  const downloadsLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Heroic Games Launcher',
    applicationCategory: 'GameApplication',
    operatingSystem: 'Linux, Windows, macOS',
    url: `${SITE_URL}/downloads`,
    downloadUrl: `${SITE_URL}/downloads`,
    image: `${SITE_URL}/og-image.png`,
    description:
      'Free and open source launcher for Epic Games, GOG and Amazon Prime Gaming on Linux, Windows, macOS and the Steam Deck.',
    license: 'https://www.gnu.org/licenses/gpl-3.0.html',
    isAccessibleForFree: true,
    ...(stableVersion ? { softwareVersion: stableVersion } : {}),
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    author: { '@type': 'Organization', name: 'Heroic Games Launcher' }
  }

  // Stable is always the default action; beta joins the menu only when the
  // latest prerelease actually ships an asset for this platform.
  const channels = (
    stableLabel: string,
    stableUrl: string,
    betaLabel: string,
    betaUrl?: string | null
  ): VersionOption[] => [
    { label: stableLabel, version: versionOf(stableUrl), href: stableUrl },
    ...(betaUrl
      ? [{ label: betaLabel, version: versionOf(betaUrl), href: betaUrl }]
      : [])
  ]

  return (
    <>
      <Seo
        title="Download Heroic Games Launcher — Linux, Windows & macOS"
        description="Download Heroic Games Launcher for Linux, Windows and macOS. Available as Flatpak, AppImage, Windows installer (x64 and ARM64), and macOS app for Apple Silicon and Intel, in stable and beta builds."
        jsonLd={downloadsLd}
      />
      <header className="hero" style={{ width: '100%' }}>
        <div className="container">
          <h1>{t('downloads.title')}</h1>
          <p>{t('downloads.subtitle')}</p>

          <hr className="spacer" />

          <details open={isLinux}>
            <summary className={styles.osSummary}>
              <FontAwesomeIcon icon={faLinux} />
              {t('downloads.linux.title')}
            </summary>
            <p>
              {t('downloads.supportedOS')} {t('downloads.osRequirements.linux')}
            </p>
            <div className="grid">
              <article className={styles.downloadBoxes}>
                <h2>
                  {t('downloads.linux.flatpak.title')}
                  <span className={styles.recommended}>
                    {t('downloads.recommended')}
                  </span>
                </h2>
                <p>{t('downloads.linux.flatpak.description')}</p>
                <footer>
                  <a
                    href="https://flathub.org/apps/details/com.heroicgameslauncher.hgl"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <strong onClick={notify}>
                      {t('downloads.linux.flatpak.button')}
                    </strong>
                  </a>
                </footer>
              </article>
              <article className={styles.downloadBoxes}>
                <h2>{t('downloads.linux.appimage.title')}</h2>
                <p>{t('downloads.linux.appimage.description')}</p>
                <footer>
                  <div className={styles.appImageGrid}>
                    <div className={styles.archColumn}>
                      <span className={styles.archLabel}>x86_64</span>
                      <VersionDropdown
                        label={t('home.download')}
                        options={channels(
                          t('downloads.linux.appimage.stable'),
                          releases.Linux,
                          t('downloads.linux.appimage.beta'),
                          releases.LinuxBeta
                        )}
                        onSelect={notify}
                      />
                    </div>
                    <div className={styles.archColumn}>
                      <span className={styles.archLabel}>ARM64</span>
                      <VersionDropdown
                        label={t('home.download')}
                        options={channels(
                          t('downloads.linux.appimage.stable'),
                          releases.LinuxArm,
                          t('downloads.linux.appimage.beta'),
                          releases.LinuxArmBeta
                        )}
                        onSelect={notify}
                      />
                    </div>
                  </div>
                </footer>
              </article>
              <article className={styles.downloadBoxes}>
                <h2>{t('downloads.linux.other.title')}</h2>
                <p>{t('downloads.linux.other.description')}</p>
                <footer>
                  <a href="https://github.com/Heroic-Games-Launcher/HeroicGamesLauncher/releases/latest">
                    <strong onClick={notify}>
                      {t('downloads.linux.other.button')}
                    </strong>
                  </a>
                </footer>
              </article>
            </div>
          </details>

          <details open={isWindows}>
            <summary className={styles.osSummary}>
              <FontAwesomeIcon icon={faWindows} />
              {t('downloads.windows.title')}
            </summary>
            <p>
              {t('downloads.supportedOS')}{' '}
              {t('downloads.osRequirements.windows')}
            </p>
            <div className="grid">
              <article className={styles.downloadBoxes}>
                <h2>
                  {t('downloads.windows.setup.title')} (x64)
                  <span className={styles.recommended}>
                    {t('downloads.recommended')}
                  </span>
                </h2>
                <p>{t('downloads.windows.setup.description')}</p>
                <footer>
                  <VersionDropdown
                    label={t('home.download')}
                    options={channels(
                      t('downloads.windows.setup.stable'),
                      releases.Windows,
                      t('downloads.windows.setup.beta'),
                      releases.WindowsBeta
                    )}
                    onSelect={notify}
                  />
                </footer>
              </article>
              <article className={styles.downloadBoxes}>
                <h2>{t('downloads.windows.setup.title')} (ARM64)</h2>
                <p>{t('downloads.windows.setupArm.description')}</p>
                <footer>
                  <VersionDropdown
                    label={t('home.download')}
                    options={channels(
                      t('downloads.windows.setup.stable'),
                      releases.WindowsArm,
                      t('downloads.windows.setup.beta'),
                      releases.WindowsArmBeta
                    )}
                    onSelect={notify}
                  />
                </footer>
              </article>
              <article className={styles.downloadBoxes}>
                <h2>{t('downloads.windows.portable.title')}</h2>
                <p>{t('downloads.windows.portable.description')}</p>
                <footer>
                  <a href="https://github.com/Heroic-Games-Launcher/HeroicGamesLauncher/releases/latest">
                    <strong onClick={notify}>
                      {t('downloads.windows.portable.button')}
                    </strong>
                  </a>
                </footer>
              </article>
            </div>
          </details>

          <details open={isMac}>
            <summary className={styles.osSummary}>
              <FontAwesomeIcon icon={faApple} />
              {t('downloads.macos.title')}
            </summary>
            <p>
              {t('downloads.supportedOS')} {t('downloads.osRequirements.macos')}
            </p>
            <div className="grid">
              <article className={styles.downloadBoxes}>
                <h2>{t('downloads.macos.appleChips.title')}</h2>
                <p>{t('downloads.macos.appleChips.description')}</p>
                <footer>
                  <VersionDropdown
                    label={t('home.download')}
                    options={channels(
                      t('downloads.macos.appleChips.stable'),
                      releases.MacArm,
                      t('downloads.macos.appleChips.beta'),
                      releases.MacArmBeta
                    )}
                    onSelect={notify}
                  />
                </footer>
              </article>
              <article className={styles.downloadBoxes}>
                <h2>{t('downloads.macos.intelChips.title')}</h2>
                <p>{t('downloads.macos.intelChips.description')}</p>
                <footer>
                  <VersionDropdown
                    label={t('home.download')}
                    options={channels(
                      t('downloads.macos.intelChips.stable'),
                      releases.Mac,
                      t('downloads.macos.intelChips.beta'),
                      releases.MacBeta
                    )}
                    onSelect={notify}
                  />
                </footer>
              </article>
            </div>
          </details>
        </div>
      </header>

      <DownloadNudge show={showNudge} onDismiss={dismiss} />
    </>
  )
}

export const getStaticProps: GetStaticProps<DownloadsProps> = async () => {
  const releases = await cached('releases', 60 * 60 * 1000, getLatestReleases)

  return {
    props: { releases },
    revalidate: 86400
  }
}

export default Downloads
