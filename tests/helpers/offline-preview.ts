import { Buffer } from 'node:buffer'
import { createServer, type ServerResponse } from 'node:http'

interface OfflinePreviewOptions {
  hostname?: 'website.localhost' | 'localhost' | '127.0.0.1' | '[::1]'
  vary?: string
}

/** Simulate an unreachable origin without bypassing WebKit's service workers. */
export const createOfflinePreview = async (
  baseURL: string | undefined,
  redirects: Record<string, string> = {},
  { hostname = 'website.localhost', vary }: OfflinePreviewOptions = {}
) => {
  if (!baseURL) throw new Error('Missing test preview URL')

  const previewURL = new URL(baseURL)
  let online = true
  let stalled = false
  let responseStatus: number | undefined
  let heldRequests = 0
  const stalledResponses = new Set<ServerResponse>()

  const releaseStalled = () => {
    for (const response of stalledResponses) response.destroy()

    stalledResponses.clear()
  }

  const server = createServer((request, response) => {
    // Exercise the service worker cache independently of the browser HTTP cache.
    response.setHeader('Cache-Control', 'no-store')

    if (!online) {
      request.socket.destroy()

      return
    }

    if (responseStatus !== undefined) {
      response.writeHead(responseStatus, { 'Content-Type': 'text/plain' }).end(`Preview response ${responseStatus}`)

      return
    }

    if (stalled) {
      // Accept the request but never send headers, like a connection that stops responding.
      heldRequests += 1

      stalledResponses.add(response)

      response.once('close', () => stalledResponses.delete(response))

      return
    }

    const requestTarget = request.url ?? '/'

    // Accept origin-form targets only; a request must never select the proxy's host.
    if (!requestTarget.startsWith('/') || requestTarget.startsWith('//') || requestTarget.includes('\\')) {
      response.writeHead(400).end('Invalid preview path')

      return
    }

    const destination = redirects[requestTarget]

    if (destination) {
      response.writeHead(302, { Location: destination }).end()

      return
    }

    const upstreamURL = new URL(previewURL)
    const queryIndex = requestTarget.indexOf('?')

    upstreamURL.pathname = queryIndex < 0 ? requestTarget : requestTarget.slice(0, queryIndex)
    upstreamURL.search = queryIndex < 0 ? '' : requestTarget.slice(queryIndex)

    void fetch(upstreamURL, { redirect: 'error', signal: AbortSignal.timeout(10_000) })
      .then(async upstream => {
        const body = Buffer.from(await upstream.arrayBuffer())

        response.writeHead(upstream.status, {
          'Content-Type': upstream.headers.get('content-type') ?? 'application/octet-stream',
          ...(vary ? { Vary: vary } : {})
        })

        return response.end(body)
      })
      .catch(() => {
        response.writeHead(502).end('Preview unavailable')
      })
  })

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject)

    server.listen(0, hostname === '[::1]' ? '::1' : '127.0.0.1', resolve)
  })

  const address = server.address()

  if (!address || typeof address === 'string') {
    server.close()

    throw new Error('Missing offline preview address')
  }

  return {
    // This trustworthy loopback hostname avoids intentional dev-only cleanup.
    url: `http://${hostname}:${address.port}`,
    setOnline: (value: boolean) => {
      online = value
    },
    setResponseStatus: (value: number | undefined) => {
      responseStatus = value
    },
    // Held requests are dropped when stalling ends or the preview closes.
    setStalled: (value: boolean) => {
      stalled = value

      if (!value) releaseStalled()
    },
    // Counts every request held while stalled, including ones already released.
    heldRequestCount: () => heldRequests,
    close: () =>
      new Promise<void>((resolve, reject) => {
        releaseStalled()

        server.closeAllConnections()

        server.close(error => {
          if (error) {
            reject(error)

            return
          }

          resolve()
        })
      })
  }
}
