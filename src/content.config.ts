import { defineCollection, reference } from 'astro:content'

import { glob } from 'astro/loaders'
import { z } from 'astro/zod'
import { postTranslationSchema, projectTranslationSchema, seriesTranslationSchema } from './content-translations'
import { blogTopicIds } from './data/blog-topics'
import { projectPurposeIds } from './data/project-purposes'
import { travelNotesSchema } from './data/travel-notes-schema'
import { parseContentDate } from './utils/content-date'

const removeDuplicates = (array: string[]) => [...new Set(array)]
// Unsupported or nonexistent dates parse to Invalid Date, which the refinement rejects.
const invalidDateMessage = 'Use a valid date, such as 2026-01-15'
const isValidDate = (date: Date | undefined) => date === undefined || !Number.isNaN(date.getTime())

const dateField = () =>
  z
    .string()
    .or(z.date())
    .transform(value => parseContentDate(value))
    .refine(isValidDate, invalidDateMessage)

// Astro's frontmatter parser can provide Date objects for unquoted YAML dates.
const optionalDateField = () =>
  z
    .string()
    .or(z.date())
    .optional()
    .transform(value => (value ? parseContentDate(value) : undefined))
    .refine(isValidDate, invalidDateMessage)

const projectBrandColor = z.string().regex(/^#[\da-f]{6}$/iu, 'Use a six-digit hexadecimal brand color')

const baseSchema = z.object({
  title: z.string().max(100)
})

const series = defineCollection({
  loader: glob({ base: './src/content/series', pattern: '**/*.{md,mdx}' }),
  schema: baseSchema.extend({
    cadence: z.string(),
    // Set to 'es' when a Spanish translation (src/content/series-translations) replaces the copy.
    contentLocale: z.enum(['en', 'es']).default('en'),
    description: z.string(),
    draft: z.boolean().default(false),
    focusAreas: z.array(z.string()).default([]).transform(removeDuplicates),
    order: z.number().default(0),
    readingNote: z
      .object({
        kind: z.enum(['audience', 'perspective']),
        text: z.string().trim().min(1)
      })
      .optional(),
    seoDescription: z.string().optional(),
    seoTitle: z.string().optional(),
    status: z.enum(['active', 'planned', 'archived']).default('active')
  })
})

const project = defineCollection({
  loader: glob({ base: './src/content/project', pattern: ['**/*.{md,mdx}', '!**/*.es.md', '!**/*.es.mdx'] }),
  schema: ({ image }) =>
    baseSchema
      .extend({
        contentLocale: z.enum(['en', 'es']).default('en'),
        description: z.string(),
        cardDescription: z.string().trim().min(1).max(160).optional(),
        brand: z.object({
          primary: projectBrandColor,
          secondary: projectBrandColor,
          surface: projectBrandColor
        }),
        role: z
          .enum([
            'Technical Lead',
            'Full Stack',
            'Front-End Lead',
            'Front End Developer',
            'Technology Coordinator',
            'Volunteer Technology Coordinator',
            'Senior Front End Developer',
            'Senior Full Stack Engineer',
            'Junior Full Stack Developer',
            'Full Stack Developer',
            'CTO & Co-Founder',
            'Creator',
            'Co-Organizer'
          ])
          .optional(),
        coverImage: z
          .object({
            alt: z.string().min(1),
            background: image().optional(),
            src: image(),
            horizontal: image().optional(),
            vertical: image().optional(),
            ogImage: z.string().optional(),
            logo: image().optional(),
            // Cover-only artwork, such as an app-icon tile for a wordmark logo; `logo` serves logo rows.
            mark: image().optional(),
            logoAspect: z.enum(['square', 'wide', 'tall']).optional(),
            logoScale: z.number().min(0.75).max(1.5).optional(),
            logoSurface: z.enum(['dark', 'light', 'neutral']).optional()
          })
          .optional(),
        draft: z.boolean().default(false),
        technologies: z.array(z.string()).default([]).transform(removeDuplicates),
        startingDate: dateField(),
        endingDate: optionalDateField(),
        updatedDate: optionalDateField(),
        seoTitle: z.string().optional(),
        seoDescription: z.string().optional(),
        githubUrl: z.url().optional(),
        liveDemoUrl: z.url().optional(),
        liveDemoUrlEs: z.url().optional(),
        liveDemoName: z.string().trim().min(1).max(100).optional(),
        // Client work for more than one client: the case facts list each one instead of the link name.
        clients: z.array(z.string().trim().min(1).max(60)).min(2).max(4).optional(),
        closingLinks: z
          .array(
            z.object({
              label: z.string().trim().min(1).max(80),
              href: z.url()
            })
          )
          .min(1)
          .max(4)
          .optional(),
        notesLayout: z.enum(['preface', 'context-lead']).optional(),
        relatedWriting: z
          .array(
            z.union([
              z.object({
                post: reference('post'),
                label: z.string().trim().min(1).max(40)
              }),
              z.object({
                url: z.url({ protocol: /^https$/u }),
                title: z.string().trim().min(1).max(100),
                description: z.object({ en: z.string().trim().min(1), es: z.string().trim().min(1) }),
                label: z.string().trim().min(1).max(40)
              })
            ])
          )
          .min(1)
          .max(2)
          .optional(),
        impactMetrics: z.array(z.string()).default([]),
        focusAreas: z
          .array(
            z.object({
              label: z.string().trim().min(1).max(40),
              description: z.string().trim().min(1).max(100)
            })
          )
          .min(2)
          .max(3),
        previews: z
          .object({
            linkLabel: z.string().trim().min(1).max(80).optional(),
            description: z.string().trim().min(1),
            images: z
              .array(
                z.object({
                  src: image(),
                  alt: z.string().trim().min(1),
                  title: z.string().trim().min(1),
                  caption: z.string().trim().min(1)
                })
              )
              .min(1)
              .max(4)
          })
          .optional(),
        caseStudy: z
          .object({
            approach: z.string().optional(),
            metrics: z.string().optional(),
            outcome: z.string().optional(),
            problem: z.string().optional()
          })
          .optional(),
        relevanceWeight: z.number().int().min(0).max(100).default(0),
        status: z.enum(['active', 'archived']).default('active'),
        // Labels an ongoing project that has no public release yet. It stays in the active lists.
        stage: z.enum(['prototype']).optional(),
        // Where the entry lives: /work/ (roles and client work), /projects/ (independent builds), or community.
        kind: z.enum(['work', 'project', 'community']),
        purpose: z.enum(projectPurposeIds).optional()
      })
      .superRefine((project, context) => {
        if (project.kind === 'project' && !project.purpose) {
          context.addIssue({
            code: 'custom',
            message: 'Independent projects must declare a browsing purpose.',
            path: ['purpose']
          })
        }
      })
})

const talk = defineCollection({
  loader: glob({ base: './src/content/talk', pattern: '**/*.{md,mdx}' }),
  schema: baseSchema.extend({
    audience: z.string().optional(),
    date: optionalDateField(),
    dateLabel: z.string().optional(),
    description: z.string(),
    draft: z.boolean().default(false),
    evidence: z.enum(['private', 'public', 'reconstructed']).default('public'),
    event: z.string(),
    links: z
      .object({
        event: z.url().optional(),
        slides: z.url().optional(),
        source: z.url().optional(),
        video: z.url().optional()
      })
      .default({}),
    location: z.string().optional(),
    order: z.number().default(0),
    tags: z.array(z.string()).default([]).transform(removeDuplicates),
    year: z.number().int()
  })
})

const post = defineCollection({
  loader: glob({ base: './src/content/post', pattern: ['**/*.{md,mdx}', '!AGENTS.md', '!**/*.es.md', '!**/*.es.mdx'] }),
  schema: ({ image }) =>
    baseSchema
      .extend({
        contentLocale: z.enum(['en', 'es']).default('en'),
        description: z.string(),
        cardDescription: z.string().trim().min(1).max(160).optional(),
        publishDate: dateField(),
        updatedDate: optionalDateField(),
        coverImage: z
          .object({
            alt: z.string(),
            src: image()
          })
          .optional(),
        // Topics come from a fixed vocabulary (src/data/blog-topics.json), so no tag page holds a single post.
        tags: z.array(z.enum(blogTopicIds)).default([]).transform(removeDuplicates),
        draft: z.boolean().default(false),
        // Names another site as the original, which takes the page out of search results here.
        canonicalUrl: z.url().optional(),
        // Links a copy published elsewhere, such as Medium. This page stays the canonical one.
        syndicatedUrl: z.url({ protocol: /^https?$/u }).optional(),
        originalPublication: z
          .object({
            name: z.string().trim().min(1).max(80),
            url: z.url({ protocol: /^https?$/u }),
            platform: z.string().trim().min(1).max(40)
          })
          .optional(),
        seoTitle: z.string().optional(),
        // Replaces the description in search results when the visible one runs long.
        seoDescription: z.string().optional(),
        postType: z.enum(['Article', 'Tutorial', 'Guide', 'Opinion', 'Case Study', 'Deep Dive']).default('Article'),
        seriesId: z.string().optional(),
        seriesOrder: z.number().int().positive().optional()
      })
      .superRefine((post, context) => {
        if (post.originalPublication && !post.syndicatedUrl) {
          context.addIssue({
            code: 'custom',
            message: 'An original publication requires an HTTP(S) syndicatedUrl for the published article.',
            path: ['syndicatedUrl']
          })
        }
      })
})

const translationLoader = (collection: 'post' | 'project') =>
  glob({
    base: `./src/content/${collection}`,
    pattern: '**/index.es.{md,mdx}',
    generateId: ({ entry }) => entry.replace(/\/index\.es\.mdx?$/u, '')
  })

const postTranslation = defineCollection({ loader: translationLoader('post'), schema: postTranslationSchema })
const projectTranslation = defineCollection({ loader: translationLoader('project'), schema: projectTranslationSchema })
const seriesTranslation = defineCollection({
  // Kept beside, not inside, src/content/series so tools that read every series file skip them.
  loader: glob({
    base: './src/content/series-translations',
    pattern: '*.es.{md,mdx}',
    generateId: ({ entry }) => entry.replace(/\.es\.mdx?$/u, '')
  }),
  schema: seriesTranslationSchema
})

const country = defineCollection({
  loader: glob({ base: './src/content/country', pattern: '*.md' }),
  schema: travelNotesSchema
})

export const collections = {
  country,
  post,
  postTranslation,
  project,
  projectTranslation,
  series,
  seriesTranslation,
  talk
}
