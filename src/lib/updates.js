// Cherche une version plus récente dans les releases publiques du dépôt.
const RELEASES = 'https://api.github.com/repos/Supernova59/tracker-app/releases?per_page=30'

const parse = (text) => /^v?(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(text)?.slice(1).map(Number) ?? null
const compare = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]

// Les versions de la V1 (v2026.05.22-0821) ne suivent pas ce format : elles sont ignorées.
export const newestRelease = (releases, current) => {
  const mine = parse(current)
  return releases
    .flatMap((release) => {
      const version = parse(release.tag_name)
      const apk = release.assets?.find((a) => a.name.endsWith('.apk'))
      return version && apk && !release.draft && !release.prerelease && compare(version, mine) > 0 ? [{ version, name: version.join('.'), url: apk.browser_download_url }] : []
    })
    .sort((a, b) => compare(b.version, a.version))[0] ?? null
}

export const findUpdate = async (current) => {
  const response = await fetch(RELEASES, { signal: AbortSignal.timeout(10_000) })
  if (!response.ok) throw new Error(`GitHub a répondu ${response.status}`)
  return newestRelease(await response.json(), current)
}
