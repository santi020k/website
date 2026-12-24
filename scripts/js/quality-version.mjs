/** @param {string} version */
const parseVersion = version => {
  const [release = ''] = version.split('+')
  const [core = '', ...prerelease] = release.split('-')
  const [major = 0, minor = 0, patch = 0] = core.split('.').map(Number)

  return { major, minor, patch, prerelease: prerelease.length > 0 }
}

/**
 * Whether Quality `installed` runs in a project that pins `pinned`. Quality accepts the pinned
 * release and, with a warning, a later stable release of the same major version.
 *
 * @param {string} installed
 * @param {string} pinned
 */
export const acceptsQualityVersion = (installed, pinned) => {
  if (installed === pinned) return true

  const current = parseVersion(installed)
  const required = parseVersion(pinned)

  if (current.prerelease || current.major !== required.major) return false

  if (current.minor !== required.minor) return current.minor > required.minor

  if (current.patch !== required.patch) return current.patch > required.patch

  return required.prerelease
}
