import { promises as fs } from 'node:fs'
import path from 'node:path'

const SITE_URL = 'https://heroicgameslauncher.com'
const OUT_DIR = process.argv[2] ?? 'out'
const PAGES = [
  '/',
  '/downloads',
  '/steamdeck',
  '/faq',
  '/donate',
  '/cla',
  '/fortnite-linux'
]
const RELEASES_API =
  'https://api.github.com/repos/Heroic-Games-Launcher/HeroicGamesLauncher/releases'

const buildTime = new Date().toISOString()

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

const sitemap = () => {
  const urls = PAGES.map(
    (page) => `  <url>
    <loc>${SITE_URL}${page}</loc>
    <lastmod>${buildTime}</lastmod>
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
