import { expect, type Page } from '@playwright/test'

import { travelCountries } from '../../src/data/travel'

/** The notebook country picker trigger on the travel map. */
export const travelPicker = (page: Page) => page.locator('[data-travel-picker] [data-ui-select-trigger]')

/**
 * Choose a country the way a visitor does: notebook countries come from the
 * picker, and any other region is chosen on the map itself.
 */
export const chooseTravelCountry = async (page: Page, code: string): Promise<void> => {
  await expect(page.locator('[data-travel-explorer]')).toHaveAttribute('data-bound', 'true')
  await expect(page.locator('[data-ui-world-map-select]')).toBeEnabled()

  if (!travelCountries.some(country => country.code === code)) {
    // Large regions can have water at their centre, so dispatch on the path.
    await page.locator(`[data-ui-world-map-country="${code}"]`).dispatchEvent('click')

    return
  }

  const picker = travelPicker(page)

  if ((await picker.getAttribute('aria-expanded')) !== 'true') await picker.click()

  await page.locator(`[data-travel-picker] [data-ui-select-option][data-value="${code}"]`).click()
}
