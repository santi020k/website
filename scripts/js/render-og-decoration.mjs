/**
 * Render the site-owned visual slot inside @santi020k/og's reusable preset shell.
 *
 * The package owns layout, typography, image embedding, and encoding. This small
 * fragment keeps the abstract system diagram specific to the santi020k brand.
 */
export const renderOgDecoration = (data, _context, { accent, theme }) => {
  if (data.image) return undefined

  return `
    <g transform="translate(786 160)">
      <rect width="334" height="344" rx="42" fill="${theme.panel}" fill-opacity="0.72" stroke="white" stroke-opacity="0.14"/>
      <circle cx="270" cy="68" r="112" fill="${accent}" opacity="0.12"/>
      <path d="M78 98h86c24 0 42 18 42 42v18c0 24 18 42 42 42h22" fill="none" stroke="${accent}" stroke-width="5" stroke-linecap="round" opacity="0.82"/>
      <path d="M78 246h72c25 0 44-19 44-44v-18" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" opacity="0.22"/>
      <rect x="42" y="66" width="74" height="64" rx="20" fill="${accent}" opacity="0.92"/>
      <path d="M68 98h22M79 87v22" stroke="white" stroke-width="6" stroke-linecap="round"/>
      <rect x="218" y="166" width="74" height="64" rx="20" fill="white" fill-opacity="0.09" stroke="white" stroke-opacity="0.18"/>
      <circle cx="255" cy="198" r="11" fill="${accent}"/>
      <rect x="42" y="214" width="74" height="64" rx="20" fill="white" fill-opacity="0.07" stroke="white" stroke-opacity="0.16"/>
      <path d="M65 246h28" stroke="white" stroke-width="6" stroke-linecap="round" opacity="0.72"/>
      <circle cx="78" cy="98" r="5" fill="white"/>
      <circle cx="270" cy="200" r="5" fill="white"/>
      <rect x="150" y="292" width="142" height="8" rx="4" fill="white" opacity="0.12"/>
      <rect x="42" y="292" width="92" height="8" rx="4" fill="${accent}" opacity="0.72"/>
    </g>`
}
