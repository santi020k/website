import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

type WarmNavigation = typeof import('@/utils/warm-navigation')

const fetchMock = vi.fn<typeof fetch>()
let warmPage: WarmNavigation['warmPage']
let warmOnIntent: WarmNavigation['warmOnIntent']

const link = (href: string, attributes: Record<string, string> = {}) => {
  const anchor = document.createElement('a')

  anchor.href = href
  for (const [name, value] of Object.entries(attributes)) anchor.setAttribute(name, value)
  anchor.textContent = 'Go'
  document.body.append(anchor)

  return anchor
}

const page = (path: string) => new URL(path, location.origin).href
const settle = () => new Promise<void>(resolve => setTimeout(resolve, 0))

const stubNavigator = (name: 'connection' | 'onLine', value: unknown) =>
  Object.defineProperty(navigator, name, { configurable: true, value })

beforeEach(async () => {
  // The warmed set lives in the module, so each test loads a fresh copy.
  vi.resetModules()
  ;({ warmPage, warmOnIntent } = await import('@/utils/warm-navigation'))
  history.replaceState(null, '', '/')
  fetchMock.mockResolvedValue(new Response(null, { status: 200 }))
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
  fetchMock.mockReset()
  Reflect.deleteProperty(navigator, 'connection')
  Reflect.deleteProperty(navigator, 'onLine')
  document.body.replaceChildren()
})

describe('warmPage', () => {
  test('fetches a same-origin page at low priority without its hash', () => {
    warmPage(link('/work/#gallery'))

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(page('/work/'), { priority: 'low' })
  })

  test('fetches each page only once, whatever its hash', async () => {
    warmPage(link('/work/'))
    await settle()
    warmPage(link('/work/#top'))
    warmPage(link('/about/'))

    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([page('/work/'), page('/about/')])
  })

  test.each([
    ['a download', { download: '' }],
    ['a full reload', { 'data-astro-reload': '' }],
    ['a new tab', { target: '_blank' }],
    ['an opted-out link', { 'data-astro-prefetch': 'false' }]
  ])('skips %s', (_label, attributes) => {
    warmPage(link('/work/', attributes))

    expect(fetchMock).not.toHaveBeenCalled()
  })

  test.each([
    ['another origin', 'https://elsewhere.example/work/'],
    ['a file without a trailing slash', '/rss.xml'],
    ['the current page', '/#contact']
  ])('skips %s', (_label, href) => {
    warmPage(link(href))

    expect(fetchMock).not.toHaveBeenCalled()
  })

  test('skips while offline', () => {
    stubNavigator('onLine', false)
    warmPage(link('/work/'))

    expect(fetchMock).not.toHaveBeenCalled()
  })

  test.each([
    ['Save-Data', { saveData: true }],
    ['a 2G connection', { effectiveType: '2g' }],
    ['a slow 2G connection', { effectiveType: 'slow-2g' }]
  ])('skips on %s', (_label, connection) => {
    stubNavigator('connection', connection)
    warmPage(link('/work/'))

    expect(fetchMock).not.toHaveBeenCalled()
  })

  test.each([
    ['a fast connection', { effectiveType: '4g', saveData: false }],
    ['an unreadable connection', 'unknown']
  ])('warms on %s', (_label, connection) => {
    stubNavigator('connection', connection)
    warmPage(link('/work/'))

    expect(fetchMock).toHaveBeenCalledOnce()
  })

  test('retries a page after an error response', async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 503 }))
    warmPage(link('/work/'))
    await settle()
    warmPage(link('/work/'))

    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  test('retries a page after a network failure', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    warmPage(link('/work/'))
    await settle()
    warmPage(link('/work/'))

    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
})

describe('warmOnIntent', () => {
  const added: Parameters<Document['addEventListener']>[] = []

  beforeEach(() => {
    vi.useFakeTimers()
    const original = document.addEventListener.bind(document)
    vi.spyOn(document, 'addEventListener').mockImplementation((...args: Parameters<Document['addEventListener']>) => {
      added.push(args)
      original(...args)
    })
    warmOnIntent()
  })

  afterEach(() => {
    for (const [type, listener, options] of added.splice(0)) document.removeEventListener(type, listener, options)
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  test('listens for hover and focus intent on the document', () => {
    expect(added.map(([type]) => type)).toEqual(['mouseover', 'mouseout', 'focusin', 'focusout'])
  })

  test('warms a hovered link after a short pause, even from a child element', () => {
    const anchor = link('/work/')
    const label = document.createElement('span')

    anchor.append(label)
    label.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
    vi.advanceTimersByTime(79)
    expect(fetchMock).not.toHaveBeenCalled()

    vi.advanceTimersByTime(1)
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(page('/work/'), { priority: 'low' })
  })

  test('cancels when the pointer leaves before the pause ends', () => {
    const anchor = link('/work/')

    anchor.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
    anchor.dispatchEvent(new MouseEvent('mouseout', { bubbles: true }))
    vi.advanceTimersByTime(200)

    expect(fetchMock).not.toHaveBeenCalled()
  })

  test('warms a focused link and cancels when focus moves away first', () => {
    const work = link('/work/')
    const about = link('/about/')

    about.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    about.dispatchEvent(new FocusEvent('focusout', { bubbles: true }))
    work.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    vi.advanceTimersByTime(80)

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(page('/work/'), { priority: 'low' })
  })

  test('warms only the last link when intent moves quickly between links', () => {
    link('/about/').dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
    vi.advanceTimersByTime(40)
    link('/work/').dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
    vi.advanceTimersByTime(80)

    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([page('/work/')])
  })

  test('ignores elements that are not links with an href', () => {
    const paragraph = document.createElement('p')
    const placeholder = document.createElement('a')

    document.body.append(paragraph, placeholder)
    paragraph.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
    placeholder.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
    document.dispatchEvent(new MouseEvent('mouseover'))
    vi.advanceTimersByTime(200)

    expect(fetchMock).not.toHaveBeenCalled()
  })
})
