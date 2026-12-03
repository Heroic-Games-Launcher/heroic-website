import { execFileSync } from 'node:child_process'
import { promises as fs } from 'node:fs'
import path from 'node:path'

const SITE_URL = 'https://heroicgameslauncher.com'
const OUT_DIR = process.argv[2] ?? 'out'
const TRANSLATIONS = 'public/locales/en/translations.json'
const PAGES = [
  { path: '/', file: 'pages/index.tsx', translations: true },
  { path: '/downloads', file: 'pages/downloads.tsx', translations: true },
  { path: '/steamdeck', file: 'pages/steamdeck.tsx', translations: true },
  { path: '/faq', file: 'pages/faq.tsx', translations: true },
  { path: '/donate', file: 'pages/donate.tsx', translations: true },
  { path: '/cla', file: 'pages/cla.tsx' },
  { path: '/fortnite-linux', file: 'pages/fortnite-linux.tsx' }
]
const RELEASES_API =
  'https://api.github.com/repos/Heroic-Games-Launcher/HeroicGamesLauncher/releases'

const buildTime = new Date().toISOString()

// Use the last commit date of the page file; CI checks out full history for
// this. Without git (or in a shallow clone) fall back to the build time.
const lastModified = (file) => {
  try {
    const date = execFileSync(
      'git',
      ['log', '-1', '--format=%cI', '--', file],
      {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore']
      }
    ).trim()
    if (/^\d{4}-\d{2}-\d{2}T/.test(date)) {
      return date
    }
  } catch {
    // fall through to the build time
  }

  return buildTime
}

const getStableVersion = async () => {
  try {
    const token = process.env.GITHUB_TOKEN
    const response = await fetch(RELEASES_API, {
      headers: {
        Accept: 'application/vnd.github+json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      }
    })
    if (!response.ok) {
      throw new Error(`GitHub returned ${response.status}`)
    }

    const releases = await response.json()
    const stable = releases
      .filter((release) => !release.prerelease)
      .sort(
        (a, b) =>
          new Date(b.published_at).getTime() -
          new Date(a.published_at).getTime()
      )[0]

    return stable?.tag_name?.replace(/^v/, '') ?? null
  } catch (error) {
    console.warn(`Could not fetch the stable version: ${error.message}`)
    return null
  }
}

// Translation-driven pages also change when the English catalog changes.
const pageLastModified = ({ file, translations }) => {
  const pageDate = lastModified(file)
  if (!translations) {
    return pageDate
  }

  const catalogDate = lastModified(TRANSLATIONS)
  return new Date(catalogDate) > new Date(pageDate) ? catalogDate : pageDate
}

const sitemap = () => {
  const urls = PAGES.map(
    (page) => `  <url>
    <loc>${SITE_URL}${page.path}</loc>
    <lastmod>${pageLastModified(page)}</lastmod>
  </url>`
  ).join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`
}

const llms = (stableVersion) => {
  const version = stableVersion
    ? `- Latest stable version: ${stableVersion}`
    : `- Latest stable version: see ${SITE_URL}/downloads`

  return `# Heroic Games Launcher

Free and open source game launcher for Epic Games, GOG and Amazon Prime Gaming on Linux, Windows, macOS and the Steam Deck.

${version}
- Price: free
- License: GPLv3
- Platforms: Linux, Windows, macOS, Steam Deck
- Stores: Epic Games Store, GOG, Amazon Prime Gaming

## Privacy

Heroic keeps your data local. Usage analytics are optional and off by default; when enabled they use Plausible, an open source, privacy-friendly and cookieless service.

Heroic is not affiliated with Epic Games, GOG or Amazon.

## FAQ

Fortnite runs on Linux in beta through Heroic and Proton; Steam Deck and SteamOS are not supported yet.

- Fortnite on Linux: ${SITE_URL}/fortnite-linux
- All questions: ${SITE_URL}/faq

## Links

- FAQ: ${SITE_URL}/faq
- Downloads: ${SITE_URL}/downloads
- Fortnite on Linux: ${SITE_URL}/fortnite-linux
- Wiki: https://github.com/Heroic-Games-Launcher/HeroicGamesLauncher/wiki
- Discord: https://discord.com/invite/rHJ2uqdquK
- GitHub: https://github.com/Heroic-Games-Launcher/HeroicGamesLauncher

Last updated: ${buildTime.slice(0, 10)}
`
}

await fs.mkdir(OUT_DIR, { recursive: true })

const stableVersion = await getStableVersion()
await fs.writeFile(path.join(OUT_DIR, 'sitemap.xml'), sitemap())
await fs.writeFile(path.join(OUT_DIR, 'llms.txt'), llms(stableVersion))

console.log(
  `Wrote ${OUT_DIR}/sitemap.xml and ${OUT_DIR}/llms.txt` +
    (stableVersion ? ` (stable ${stableVersion})` : '')
)
