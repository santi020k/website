import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { acceptsQualityVersion } from './quality-version.mjs'

const legacyHuskyHooksPath = '.husky/_'
const pinnedVersion = readFileSync(new URL('../../.quality-version', import.meta.url), 'utf8').trim()
const qualityRelease = `v${pinnedVersion}`

if (process.env.CI) {
  process.exit(0)
}

const hasCompatibleQualityCli = () => {
  try {
    const installedVersion = execFileSync('quality', ['--version'], {
      encoding: 'utf8'
    })
      .trim()
      .replace(/^quality /u, '')

    return acceptsQualityVersion(installedVersion, pinnedVersion)
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      return false
    }

    throw error
  }
}

if (!hasCompatibleQualityCli()) {
  process.stderr.write(
    [
      `[hooks] Quality CLI ${qualityRelease}, or a later release of the same major version, is required to install repository hooks.`,
      `Install it with: curl --proto '=https' --tlsv1.2 -fsSL https://raw.githubusercontent.com/santi020k/quality/${qualityRelease}/install.sh | sh -s -- santi020k/quality ${qualityRelease}`,
      'Then run: pnpm run hooks:install',
      ''
    ].join('\n')
  )

  process.exit(0)
}

const getHooksPath = () => {
  try {
    return execFileSync('git', ['config', '--local', '--get', 'core.hooksPath'], {
      encoding: 'utf8'
    }).trim()
  } catch {
    return ''
  }
}

if (getHooksPath() === legacyHuskyHooksPath) {
  execFileSync('git', ['config', '--local', '--unset', 'core.hooksPath'])
}

execFileSync('quality', ['hooks', 'install'], { stdio: 'inherit' })
