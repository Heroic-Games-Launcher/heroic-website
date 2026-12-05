const githubApi =
  'https://api.github.com/repos/Heroic-Games-Launcher/HeroicGamesLauncher/releases'

interface Asset {
  browser_download_url: string
  name: string
  size: number
}

export interface Release {
  assets: Asset[]
  name: string
  tag_name: string
  published_at: string
  prerelease: boolean
  id: number
}

export interface ReleaseUrls {
  Linux: string
  LinuxArm: string
  Windows: string
  WindowsArm: string
  Mac: string
  MacArm: string
  LinuxBeta?: string | null
  LinuxArmBeta?: string | null
  WindowsBeta?: string | null
  WindowsArmBeta?: string | null
  MacBeta?: string | null
  MacArmBeta?: string | null
}

const defaultUrl =
  'https://github.com/Heroic-Games-Launcher/HeroicGamesLauncher/releases/latest'

const fallbackReleases = (): ReleaseUrls => ({
  Linux: defaultUrl,
  LinuxArm: defaultUrl,
  Windows: defaultUrl,
  WindowsArm: defaultUrl,
  Mac: defaultUrl,
  MacArm: defaultUrl
})

/**
 * Reads the release list. Returns null when GitHub is unreachable or rate
 * limited, so callers can tell "nothing newer" apart from "no answer at all".
 * The token is only passed from build-time code: the browser keeps using the
 * anonymous 60 req/h per-IP allowance.
 */
export const fetchLatestReleases = async (
  token?: string
): Promise<ReleaseUrls | null> => {
  try {
    const response = await fetch(githubApi, {
      headers: {
        Accept: 'application/vnd.github+json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      }
    })
    if (!response.ok) {
      throw new Error(`GitHub API responded with ${response.status}`)
    }
    const releases: Release[] = await response.json()

    // The API returns releases newest-first by creation date, but a beta created
    // before a stable one can be published later, so sort explicitly.
    const latestOf = (prerelease: boolean) =>
      releases
        .filter((rel) => rel.prerelease === prerelease)
        .sort(
          (a, b) =>
            new Date(b.published_at).getTime() -
            new Date(a.published_at).getTime()
        )[0]

    const stable = latestOf(false)
    const beta = latestOf(true)

    const urlFor = (
      release: Release | undefined,
      match: string,
      endsWith = false
    ) =>
      release?.assets.find((asset) =>
        endsWith ? asset.name.endsWith(match) : asset.name.includes(match)
      )?.browser_download_url || null

    return {
      Linux: urlFor(stable, 'x86_64.AppImage', true) || defaultUrl,
      LinuxArm: urlFor(stable, 'arm64.AppImage', true) || defaultUrl,
      LinuxBeta: urlFor(beta, 'x86_64.AppImage', true),
      LinuxArmBeta: urlFor(beta, 'arm64.AppImage', true),
      Windows: urlFor(stable, 'Setup-x64.exe') || defaultUrl,
      WindowsArm: urlFor(stable, 'Setup-arm64.exe') || defaultUrl,
      WindowsBeta: urlFor(beta, 'Setup-x64.exe'),
      WindowsArmBeta: urlFor(beta, 'Setup-arm64.exe'),
      Mac: urlFor(stable, 'macOS-x64.dmg') || defaultUrl,
      MacArm: urlFor(stable, 'macOS-arm64.dmg') || defaultUrl,
      MacBeta: urlFor(beta, 'macOS-x64.dmg'),
      MacArmBeta: urlFor(beta, 'macOS-arm64.dmg')
    }
  } catch (error) {
    // Rate limits and GitHub hiccups are expected, callers handle the null.
    console.warn({ error })
    return null
  }
}

/** Build-time entry point: falls back to the generic releases page. */
export const getLatestReleases = async (): Promise<ReleaseUrls> =>
  (await fetchLatestReleases(process.env.GITHUB_TOKEN)) ?? fallbackReleases()

// The downloads page ships URLs baked at build time, so a release published
// after the last deploy used to stay invisible until the next rebuild. It calls
// this on mount and swaps in whatever GitHub reports now. Kept in module scope
// so client-side navigation back to the page does not hit the API again.
const FRESH_TTL_MS = 5 * 60 * 1000
let lastFresh: { at: number; urls: ReleaseUrls } | null = null

export const getFreshReleases = async (): Promise<ReleaseUrls | null> => {
  if (lastFresh && Date.now() - lastFresh.at < FRESH_TTL_MS) {
    return lastFresh.urls
  }

  const urls = await fetchLatestReleases()
  if (urls) lastFresh = { at: Date.now(), urls }
  return urls
}
