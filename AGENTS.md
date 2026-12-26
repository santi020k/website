# santi020k — Personal Website

Personal portfolio and blog for Santiago Molina (@santi020k).

## Active release

v6.0.0 was published on November 28, 2026 (tag `v6.0.0` on `f028a36f`). It opened the v6
Monochrome design era: a new home page, a Selected work stage and gallery on `/work/`, and a
shell (palette, Inter typography, header, footer, and fixed guides) that every route inherits.
v6.1.0 (tag `v6.1.0` on `4a20e6f2`, December 6, 2026) added the Paraguayan residency guide and the
post-launch search fixes. v6.2.0 (tag `v6.2.0` on `1fe83713`, December 7, 2026) moved the site to
Lumen 6 with the neutral palette, refreshed the work history, and added Lumen's Open light artwork.
v6.3.0 (tag `v6.3.0` on `ecba59d0`, December 24, 2026) rebuilt the work, projects and phone
navigation and moved the site to Lumen 7, Quality 4, Tilde, OG 2 and Astro Doctor 2. The active
release branch is `release/v6.4.0`. It holds the shorter project names and the archived project
updates. Follow
[`docs/monochrome-style-guide.md`](docs/monochrome-style-guide.md) for every route and the shell.
The v5 design is frozen into `apps/v5` and `/history/` lists v6 as the current chapter. Preserve
the v5 design in `apps/v5`; v1–v4 are frozen builds in `packages/website-history/archives/`
(`pnpm run history:freeze`). Current-site changes belong at the repository root.
`docs/release-checklist.md` lists the gates for the next release and the work carried forward.

## Authorship and agent files

- Santiago Molina is the only author of every commit and pull request. Never add an AI tool
  as author, committer, or co-author, and never add `Co-Authored-By`, "Generated with", or
  session-link lines to commit messages or pull request descriptions.
- Keep agent configuration tool-neutral: `AGENTS.md` and `.agents/` are the only agent
  instruction files. Do not add tool-specific files or folders such as `.claude/` or
  `CLAUDE.md`, and do not name scratch, cache, or branch names after a tool.

## Tech Stack

- **Framework**: Astro 7 (file-based routing, content collections, View Transitions)
- **Interactivity**: Vanilla JS (lightweight inline scripts + custom events, no frontend framework runtime)
- **Styling**: Tailwind CSS v4 — configured via `src/styles/global.css` `@theme` block (no `tailwind.config.js`)
- **Language**: TypeScript (strict). `tsc` is TypeScript 7 (`typescript-7` in the catalog). It has no
  JavaScript API, so `typescript` resolves to Microsoft's TypeScript 6 package for `astro check`,
  `@astrojs/ts-plugin` and knip. Drop the alias once those tools support 7.
- **Deployment**: Static output (`dist/`); configure redirects and headers at your CDN or host (`docs/deployment.md`)
- **Analytics**: Optional Cloudflare Web Analytics when `CLOUDFLARE_WEB_ANALYTICS_TOKEN` is configured; Lighthouse CI covers lab performance in `pnpm run ci:verify`
- **Testing**: Vitest (unit) + Playwright (E2E)
- **Linting and formatting**: [pawl](https://pawl.santi020k.com) running Biome on the `@santi020k/pawl-policy` standard
  (`pawl.config.ts`, generated `biome.json`, and the `.pawl/baseline.json` ratchet)
- **Commits**: Conventional Commits (Commitprompt + quality hooks + lint-staged)

## Key Files & Directories

| Path | Purpose |
| --- | --- |
| `src/site.config.ts` | Site-wide metadata (title, description, author, nav links) |
| `src/styles/global.css` | Tailwind v4 theme tokens, custom utilities, base styles |
| `src/styles/pages/` | Route-only stylesheets, each imported by its page instead of the shared bundle |
| `src/styles/prose.css` | Article and case-study prose; only the `Post` and `Projects` layouts load it |
| `src/content.config.ts` | Content collection schemas (Zod) |
| `src/content/` | Markdown/MDX content (blog posts, projects) |
| `src/layouts/` | Page layout components |
| `src/components/` | Astro components: feature folders (`article/`, `project/`, `search/`, `technology/`, `layout/`) and shared `atoms/`, `molecules/`, `organisms/` |
| `src/loaders/` | Page data loading and shaping, kept out of page frontmatter so it can be unit-tested |
| `src/pages/` | File-based routes (`.astro`, `.ts` for API) |
| `src/i18n/` | Bilingual (`en` / `es`) message catalogs and locale helpers |
| `src/utils/` | Shared TypeScript utilities |
| `src/types/` | Shared TypeScript type modules (`src/types/index.ts` re-exports) |
| `tests/<area>/` | Playwright specs grouped by area (`article/`, `project/`, `search/`, `site/`, …) |
| `apps/v5` | The preserved v5 site, built and assembled under `/v5/` |
| `packages/website-history/archives/` | Frozen builds of earlier eras, unpacked under `/v1/`–`/v4/` |
| `public/` | Static assets served as-is |

## Code Conventions

- Use `@/` alias for absolute imports from `src/` (e.g., `import { siteConfig } from '@/site.config'`)
- Use trailing slashes for all internal links (e.g., `/posts/my-post/`)
- External HTTP(S) links open in a new tab: use Lumen's `newTab` prop or
  `target="_blank"` with `rel="noopener noreferrer"`. Markdown uses `rehype-external-links`, which
  also adds `nofollow` to third-party destinations only; `*.santi020k.com` sites and Santiago's own
  profiles and packages keep follow (`src/plugins/external-link-rel.ts`).
- TypeScript interfaces for Astro component props, always destructured from `Astro.props`
- `class:list` for conditional Tailwind classes (not template literals)
- Client behavior uses processed `<script>` modules, which Astro bundles once and caches across
  routes. Reserve `is:inline` for code that must run before rendering, such as the theme bootstrap.
- Never use inline event handlers (`onclick="…"`) or `javascript:` URLs. The build hashes inline
  scripts into a `Content-Security-Policy` meta tag without `'unsafe-inline'` and fails when it finds
  either (`scripts/js/apply-script-policy.mjs`).
- Icons: Lumen's `<Icon name="lucide-name" />` is the default. It is decorative unless given a
  `label`, so do **not** pass `aria-hidden` — Lumen already emits it and a second one lands as a
  duplicate attribute. Brand marks use `astro-icon` (`<Icon name="collection:icon-name" />`), which
  does need an explicit `aria-hidden="true"` when decorative.

## Styling Rules

- Define all design tokens (colors, fonts, shadows) in `src/styles/global.css` under `@theme`
- Dark mode uses `data-theme="santi020k-dark"` on `<html>` (not `class="dark"`)
- Custom repeated utilities go in `@utility` blocks in `global.css`
- `src/styles/partials/` holds styles every page may need; `global.css` loads them on every route.
  CSS for a single route goes in `src/styles/pages/<route>.css` (starting with
  `@reference "../global.css";`) and is imported by that page; a component's private rules can be
  imported by the component. Astro links these stylesheets before or after the shared bundle depending
  on the import graph, so resolve conflicts with shared rules through specificity, not source order.
  On client-side navigation, `src/layouts/Base.astro` copies each stylesheet the next page adds into a
  `<style>` element so Safari applies it with the swap instead of a frame later.
- Class order follows Tailwind Prettier plugin conventions. Biome does not read `.astro` templates, so keep the
  order by hand there
- Always include `motion-reduce:` variants when adding animations or transitions

## Running the Project

```bash
pnpm run dev          # Start dev server (localhost:4321)
pnpm run build        # Production build
pnpm run preview      # Preview production build
pnpm run lint         # pawl check (Biome lint, format check and the ratchet)
pnpm run check        # Astro type-check
pnpm run test         # Vitest unit tests
pnpm run test:e2e     # Playwright E2E tests
```

Always ensure `pnpm run lint` and `pnpm run check` pass with zero errors before considering work complete.

## Skills

Project skills live in `.agents/skills/`, where Codex discovers them automatically. These
instructions, [`docs/monochrome-style-guide.md`](docs/monochrome-style-guide.md), and Lumen's public
contracts take precedence over the general design references at the end of this section.

| Skill | Use it for |
| --- | --- |
| [creating-components](.agents/skills/creating-components/SKILL.md) | Astro component props, structure, and Tailwind styling |
| [site-components](.agents/skills/site-components/SKILL.md) | Existing compositions to reuse before building new UI |
| [content-collections](.agents/skills/content-collections/SKILL.md) | Zod schemas and content queries |
| [adding-pages](.agents/skills/adding-pages/SKILL.md) | New routes and navigation |
| [add-content](.agents/skills/add-content/SKILL.md) | Blog posts and project entries |
| [adding-projects](.agents/skills/adding-projects/SKILL.md) | Portfolio entries in detail |
| [automation-scripts](.agents/skills/automation-scripts/SKILL.md) | Favicon, font, social image, and résumé generators |
| [maintenance](.agents/skills/maintenance/SKILL.md) | Dependency updates, security audits, and lint workflows |
| [testing](.agents/skills/testing/SKILL.md) | Vitest unit tests and Playwright browser tests |
| [accessibility](.agents/skills/accessibility/SKILL.md) | WCAG 2.2 AA and native JavaScript interaction patterns |
| [seo](.agents/skills/seo/SKILL.md) | Metadata, sitemaps, and search signals |
| [marketing](.agents/skills/marketing/SKILL.md) | Brand voice, calls to action, and content strategy |
| [web-design](.agents/skills/web-design/SKILL.md) | Design tokens, animation, and transitions |
| [brand-guidelines](.agents/skills/brand-guidelines/SKILL.md) | Visual identity and brand assets |
| [lumen-ui](.agents/skills/lumen-ui/SKILL.md) | Lumen packages, primitives, and tokens; installed from `santi020k/lumen` and pinned in `skills-lock.json` |

General design and audit references:

| Skill | Use it for |
| --- | --- |
| [accesslint-contrast-checker](.agents/skills/accesslint-contrast-checker/SKILL.md) | WCAG 1.4.3 and 1.4.11 contrast checks |
| [accesslint-link-purpose](.agents/skills/accesslint-link-purpose/SKILL.md) | WCAG 2.4.4 link purpose checks |
| [accesslint-use-of-color](.agents/skills/accesslint-use-of-color/SKILL.md) | WCAG 1.4.1 color-only state checks |
| [accesslint-refactor](.agents/skills/accesslint-refactor/SKILL.md) | Multi-file accessibility fixes |
| [vercel-web-design-guidelines](.agents/skills/vercel-web-design-guidelines/SKILL.md) | Audits against Vercel's Web Interface Guidelines |
| [ui-ux-pro-max](.agents/skills/ui-ux-pro-max/SKILL.md) | Palette, type pairing, and layout research |
| [anthropic-frontend-design](.agents/skills/anthropic-frontend-design/SKILL.md) | Exploring a distinctive visual direction |
| [bencium-ux-designer](.agents/skills/bencium-ux-designer/SKILL.md) | UX design-thinking prompts |

## General Principles

- **Clean build**: `pnpm run lint` and `pnpm run check` must pass with zero errors
- **Accessibility**: WCAG 2.2 AA is the target — use the accessibility skill for all interactive components
- **Performance**: Aim for Lighthouse ≥ 90 on mobile. Use Astro's `<Image>` for all images
- **SEO**: Every page needs a unique title, meta description, and canonical URL
- **Animations**: Always pair animation code with `motion-reduce:` variants or a `prefers-reduced-motion` media query

<!-- santi020k-quality-policy:start -->
## Lint and TypeScript quality policy

- Treat every pawl finding and TypeScript diagnostic as work to resolve, not successful output.
- Run the repository's canonical lint and type-check commands before handoff: `pnpm run lint`
  (`pawl check`) and `pnpm run check`. The policy sets `maxWarnings: 0`, so a new warning fails like
  an error; never hide output with `--quiet`.
- Fix the underlying implementation. Do not lower rule severity in `pawl.config.ts`, widen ignores,
  edit the generated `biome.json` by hand, or add `biome-ignore`, `@ts-ignore`, `@ts-expect-error`,
  `any`, unsafe casts, or non-null assertions merely to make a check pass. `pawl check` fails new
  disable comments and tests that lose assertions.
- `.pawl/baseline.json` records the findings the repository had when it adopted pawl. Run
  `pnpm exec pawl baseline` only to lock in an improvement `pawl check` reports, never to accept new
  findings.
- A narrow suppression is acceptable only when the root cause cannot be fixed safely. Explain why,
  scope it to the smallest surface, and leave a tracking path.
- Fix all safe and feasible diagnostics you encounter, including pre-existing ones exposed by the
  work. Never finish while feasible warnings or type errors remain.
- If an external or unrelated blocker cannot be resolved safely, report the exact command, file,
  and diagnostic instead of hiding it.
<!-- santi020k-quality-policy:end -->

<!-- commitprompt:start -->
## Commit generation

- Inspect the repository instructions, status, staged diff, and unstaged diff
  before proposing a commit message.
- Do not stage files unless the user explicitly asks you to.
- Run `commitprompt types --json`, `commitprompt scopes --json`, and
  `commitprompt instructions --json` to load the repository rules.
- Pass string fields type, scope, subject, body, breaking and issues to
  `commitprompt format --json`, then validate
  the exact message with `commitprompt validate --json`.
- Only run `commitprompt commit --yes --json` when the user explicitly
  authorizes a commit. Never stage unrelated files or bypass Git hooks.
- Review messages generated by Zed or VS Code. The `commit-msg` hook is the
  final authority and rejected messages must be corrected, not forced through.
<!-- commitprompt:end -->

## Code quality

- Run `quality doctor` after changing quality tooling or `quality.yml`.
- Run `quality hooks status` after changing hook steps and `quality hooks install`
  once after cloning the repository. Use `quality pull` to run the pre-pull gate.
- Run `quality check --changed` for fast feedback while editing.
- Run the complete `quality check` before handoff.
- Treat every reported diagnostic as work to resolve.
- Use `quality fix` only when modifications are intended, then inspect its changes.
- Do not bypass configured checks or weaken `quality.yml` merely to obtain a passing result.
- Keep Git hook behavior in `quality.yml`; do not add a package-manager-specific hook manager.

## Pull requests

- Open or edit a pull request only when the user asks.
- Fill in the repository's pull request template, such as
  `.github/PULL_REQUEST_TEMPLATE.md`, and keep every heading.
- Write the summary from the branch itself, compared with its base branch, such as
  `git log --oneline origin/main..HEAD` and `git diff origin/main...HEAD`. Say what
  changed for users and why.
- When the repository has `quality-impact.json`, run
  `quality impact plan --base origin/main` to see which checks the change affects.
- Report a check as passed only after you see it pass on the final commit.
  List every other check as not run, with the reason.
- When `quality.yml` has a `release` section, run
  `quality release status --since origin/main`. Mention a change file only when one
  describes this change.
- Pass the body from a file, such as `gh pr create --body-file`, instead of inlining
  it in the command.

## Finding project skills

Open the matching `SKILL.md` under `.agents/skills/`. Start with `brand-guidelines` and `site-components` for UI, `adding-projects` for portfolio entries, `add-content` for writing, `accessibility` for audits or `testing` for verification.

## Local browser check

Run `pnpm exec astro dev --ignore-lock --host 127.0.0.1 --port 4529` from the repository root. Open `http://127.0.0.1:4529` and confirm the page belongs to this checkout. The launch profile is in `.agents/launch.json`.
