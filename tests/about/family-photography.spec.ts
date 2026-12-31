import { expect, test } from '@playwright/test'

const locales = [
  {
    locale: 'en',
    home: '/',
    about: '/about/',
    avatarAlt: 'Santiago Molina holding his baby son.',
    portraitAlt: 'Santiago Molina smiling and holding his baby son.',
    familyCaption: 'Family',
    familyAlt:
      'Santiago and his partner smiling at each other while he holds their baby son, in a corridor lined with backlit wine bottles.'
  },
  {
    locale: 'es',
    home: '/es/',
    about: '/es/about/',
    avatarAlt: 'Santiago Molina con su hijo bebé en brazos.',
    portraitAlt: 'Santiago Molina sonriendo con su hijo bebé en brazos.',
    familyCaption: 'Familia',
    familyAlt:
      'Santiago y su pareja sonriéndose mientras él sostiene a su hijo bebé, en un pasillo con botellas de vino iluminadas.'
  }
] as const

for (const copy of locales) {
  test(`home portraits retain their distinct sources and descriptions in ${copy.locale}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(copy.home)
    const avatar = page.locator('[data-mono-hero-portrait]')
    const contact = page.locator('[data-mono-contact-portrait] img')

    await expect(avatar).toHaveAttribute('alt', copy.avatarAlt)
    await expect(avatar).toHaveAttribute('src', /santiago-with-son-calm/u)
    await expect(avatar).toHaveAttribute('width', '224')
    await expect(avatar).toHaveAttribute('height', '224')
    await expect(contact).toHaveAttribute('alt', copy.portraitAlt)
    await expect(contact).toHaveAttribute('src', /santiago-with-son-smiling/u)

    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 })
      await expect(avatar).toHaveCSS('width', '80px')
      await expect(avatar).toHaveCSS('height', '80px')
    }
  })

  test(`About portraits keep responsive candidates and preserve the family frame in ${copy.locale}`, async ({
    page
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(copy.about)
    // v6 moves the portrait with his son into the approach column and opens the stage on a
    // small eager portrait in the meta row, so no hero image needs a preload hint.
    const portrait = page.locator('[data-about-intro-photo="portrait"] img')
    const stagePortrait = page.locator('[data-about-stage-portrait]')
    const family = page.locator('[data-about-life-photo="family"]')
    const familyImage = family.locator('img')

    await expect(portrait).toHaveAttribute('alt', copy.portraitAlt)
    await expect(portrait).toHaveAttribute('src', /santiago-with-son-smiling/u)
    await expect(portrait).toHaveAttribute('width', '560')
    await expect(portrait).toHaveAttribute('height', '700')
    const portraitAttributes = await portrait.evaluate(image => {
      if (!(image instanceof HTMLImageElement)) throw new TypeError('Expected a portrait image')
      return { source: new URL(image.src).pathname, candidates: image.srcset, sizes: image.sizes }
    })

    expect(portraitAttributes.candidates).not.toBe('')
    await expect(page.locator('head link[rel="preload"][as="image"]')).toHaveCount(0)
    await expect(stagePortrait).toHaveAttribute('loading', 'eager')
    await expect(stagePortrait).toHaveAttribute('src', /santiago-with-son-calm/u)
    await expect(stagePortrait).toHaveAttribute('srcset', /santiago-with-son-calm[^,\s]*\s+192w/u)
    await expect(page.locator('[data-about-stage-name] p').first()).toHaveText('Santiago Molina @santi020k')
    await expect(page.locator('#about-life figure')).toHaveCount(3)
    await expect(page.locator('[data-about-life-photo="newborn"] img')).toHaveAttribute('src', /newborn-feet/u)
    await expect(family.locator('figcaption')).toHaveText(new RegExp(`\\s${copy.familyCaption}$`, 'u'))
    await expect(familyImage).toHaveAttribute('alt', copy.familyAlt)
    await expect(familyImage).toHaveAttribute('src', /family-portrait/u)

    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 })
      await family.scrollIntoViewIfNeeded()
      await expect(family.locator('.mono-frame')).toHaveCSS('aspect-ratio', '4 / 5')
      await expect(familyImage).toHaveCSS('object-position', '50% 35%')
      await expect(page.locator('[data-about-life-photo="city"] .mono-frame')).toHaveCSS('aspect-ratio', '16 / 10')
      await expect
        .poll(() =>
          familyImage.evaluate(image => image instanceof HTMLImageElement && image.complete && image.naturalWidth > 0)
        )
        .toBe(true)
    }
  })
}
