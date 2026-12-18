// Runs `quality stack check` and fails on everything it reports except the Lumen releases that the
// frozen apps pin on purpose: apps/v5 is the published v5.3.0 site (catalog lumen5) and the motion
// studio renders its films with Lumen 4.4.0 (catalog motion). Quality 4.0.1 cannot mark a pin as
// intentional, so this list stands in for that until it can.
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'

const archivePins = new Set([
  '@santi020k/lumen@5.3.0',
  '@santi020k/lumen-astro@4.4.0',
  '@santi020k/lumen-astro@5.3.0',
  '@santi020k/lumen-core@5.3.0'
])

const accepted = new Set(['current', 'newer'])

/**
 * @typedef {{ package?: string, version?: string, source?: string, status: string }} StackFinding
 * @typedef {{ id: string, name: string, status: string, recommended?: string, found?: StackFinding[], issues?: unknown[] }} StackTool
 */

/**
 * Lists what the stack check reports beyond the intentional archive pins.
 * @param {{ tools: StackTool[] }} report
 * @returns {string[]}
 */
export const unexpectedStackFindings = report =>
  report.tools.flatMap(tool => {
    if (accepted.has(tool.status)) return []

    const found = tool.found ?? []

    const unexpected = found.filter(
      finding => !accepted.has(finding.status) && !archivePins.has(`${finding.package}@${finding.version}`)
    )

    const onlyArchivePins = tool.status === 'outdated' && found.length > 0 && unexpected.length === 0

    if (onlyArchivePins && (tool.issues ?? []).length === 0) return []

    return [
      `${tool.name}: ${tool.status}${tool.recommended ? ` (recommended ${tool.recommended})` : ''}`,
      ...unexpected.map(
        finding =>
          `  ${finding.package ?? 'version'} ${finding.version ?? ''} in ${finding.source ?? '?'}: ${finding.status}`
      ),
      ...(tool.issues ?? []).map(issue => `  ${typeof issue === 'string' ? issue : JSON.stringify(issue)}`)
    ]
  })

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  // Print the readable report first, then decide from the JSON one.
  spawnSync('quality', ['stack', 'check'], { stdio: 'inherit' })

  const result = spawnSync('quality', ['stack', 'check', '--format', 'json'], { encoding: 'utf8' })

  if (result.error || !result.stdout) {
    console.error(result.error?.message ?? result.stderr)
    process.exit(2)
  }

  const findings = unexpectedStackFindings(JSON.parse(result.stdout))

  if (findings.length > 0) {
    console.error(`\nThe tool stack needs attention:\n${findings.join('\n')}`)
    process.exit(1)
  }

  console.log('\nThe tool stack is current. The archived apps keep their Lumen 4.4.0 and 5.3.0 pins on purpose.')
}
