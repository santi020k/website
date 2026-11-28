// Astro Doctor (`@santi020k/astro-doctor`) reads this file in CI for the frozen v5 app.
export default {
  overrides: [
    {
      // apps/v5 is the v5 design, copied unchanged from the published v5.3.0 root. Its set:html
      // sinks match the current site's: the article and case-study bodies are HTML rendered at
      // build time from this repository's content, the page imprint is a style string built
      // from the title, and ArticleCode serializes escaped HAST like the root renderer
      // (src/components/article/ArticleCode.astro). Keep this limited to these frozen files.
      files: ['src/layouts/Post.astro', 'src/layouts/Projects.astro', 'src/components/article/ArticleCode.astro'],
      rules: {
        'astro-doctor/no-set-html': 'off'
      }
    }
  ]
}
