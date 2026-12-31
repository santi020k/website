import { resolve } from 'node:path'

// Consumers download dist from this run. A retry needs a producer even if the previous build passed.
// The producer tracks its direct sources. Consumers inherit them through the impact graph.
// A missing or failed producer invalidates both consumers, even on a test-only follow-up.
export const selectJobs = (/** @type {string | undefined} */ raw) => {
  const full = { static: true, build: true, browser: true, lighthouse: true }

  try {
    const jobs = JSON.parse(raw ?? '')

    if (jobs?.static !== true || Object.keys(full).some(key => typeof jobs[key] !== 'boolean')) return full
    if (jobs.build) return full

    return { ...jobs, build: jobs.browser || jobs.lighthouse }
  } catch {
    return full
  }
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  console.log(`jobs=${JSON.stringify(selectJobs(process.argv[2]))}`)
}
