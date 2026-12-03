#!/usr/bin/env node
// Post-deploy smoke test for heroicgameslauncher.com.
//
// Catches the two regressions that went unnoticed for months (see #43):
//
//   1. Serving the home page with HTTP 200 for unknown paths (soft 404 farm).
//   2. Serving non-canonical URL forms (/faq/, /faq.html, /index.html) instead
//      of 301ing them, which also makes analytics URLs inconsistent.
//
// The routing itself lives on the host (nginx/Cloudflare on the VPS), not in
// this repo: `next export` cannot emit redirects. This script is the guard
// that the host configuration still does what the site expects.
//
// Usage:
//   node scripts/check-deploy.mjs                      # production
//   SITE_URL=http://localhost:8080 node scripts/check-deploy.mjs
//
// Exits 1 when any check fails.

const BASE = (
  process.env.SITE_URL || 'https://heroicgameslauncher.com'
).replace(/\/+$/, '')
const APEX = new URL(BASE)
const IS_PRODUCTION = APEX.hostname === 'heroicgameslauncher.com'

const redirects = [
  ['/faq/', '/faq'],
  ['/downloads/', '/downloads'],
  ['/donate/', '/donate'],
  ['/donate.html', '/donate'],
  ['/index.html', '/'],
  ['/FAQ', '/faq']
]

const checks = [
  {
    name: 'home page',
    path: '/',
    expect: 200,
    contains: 'Heroic Games Launcher'
  },
  { name: 'faq page', path: '/faq', expect: 200 },
  { name: 'downloads page', path: '/downloads', expect: 200 },
  { name: 'donate page', path: '/donate', expect: 200 },
  ...redirects.map(([from, to]) => ({
    name: `${from} redirects to ${to}`,
    path: from,
    expect: 301,
    location: to
  })),
  {
    name: 'unknown path returns 404 (not the home page)',
    path: '/this-path-does-not-exist-please-404',
    expect: 404
  }
]

const normalizePath = (path) => (path === '/' ? '/' : path.replace(/\/+$/, ''))

const redirectTarget = (location) => {
  if (!location) return null

  try {
    const url = new URL(location, BASE)
    return {
      origin: url.origin,
      path: normalizePath(url.pathname),
      rawPath: url.pathname
    }
  } catch {
    return null
  }
}

const get = async (url) => {
  const res = await fetch(url, {
    redirect: 'manual',
    headers: { 'user-agent': 'heroic-website-deploy-check' }
  })
  const body = res.status === 200 ? await res.text() : ''
  return { status: res.status, location: res.headers.get('location'), body }
}

const run = async () => {
  console.log(`Checking ${BASE}\n`)
  let failed = 0

  for (const check of checks) {
    let result
    try {
      result = await get(BASE + check.path)
    } catch (error) {
      failed++
      console.log(
        `FAIL  ${check.name}\n      ${check.path} -> ${error.message}`
      )
      continue
    }

    const problems = []
    if (result.status !== check.expect) {
      problems.push(`expected HTTP ${check.expect}, got ${result.status}`)
    }
    if (check.location) {
      const target = redirectTarget(result.location || '')
      if (
        !target ||
        target.origin !== APEX.origin ||
        target.path !== normalizePath(check.location) ||
        target.rawPath === check.path
      ) {
        problems.push(
          `expected redirect to ${check.location}, got ${
            result.location || 'none'
          }`
        )
      }
    }
    if (check.contains && !result.body.includes(check.contains)) {
      problems.push(`response does not contain "${check.contains}"`)
    }

    if (problems.length) {
      failed++
      console.log(`FAIL  ${check.name}`)
      console.log(`      ${check.path}`)
      for (const problem of problems) console.log(`      - ${problem}`)
    } else {
      console.log(`ok    ${check.name} (${check.path} -> ${result.status})`)
    }
  }

  if (IS_PRODUCTION) {
    const name = 'www redirects to the apex domain'
    try {
      const result = await get(`https://www.${APEX.hostname}/faq`)
      const location = result.location || ''
      let target = null
      try {
        target = new URL(location)
      } catch {
        target = null
      }
      if (
        result.status === 301 &&
        target?.protocol === 'https:' &&
        target.hostname === APEX.hostname
      ) {
        console.log(`ok    ${name} (www -> ${location})`)
      } else {
        failed++
        console.log(
          `FAIL  ${name}\n      expected 301 to ${APEX.hostname}, got ${result.status} ${location}`
        )
      }
    } catch (error) {
      failed++
      console.log(`FAIL  ${name}\n      ${error.message}`)
    }
  }

  console.log()
  if (failed) {
    console.log(`${failed} check(s) failed`)
    process.exit(1)
  }
  console.log('All checks passed')
}

run()
