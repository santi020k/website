import { DecompressionStream, ReadableStream } from 'node:stream/web'

import { vi } from 'vitest'

// Mock Astro virtual modules
vi.mock('astro:env/server', () => ({
  WEBMENTION_API_KEY: 'mock-api-key'
}))

// Shiki 4.6 decompresses its inlined WASM engine with `new Blob([...]).stream()` and a
// DecompressionStream. The jsdom context of Vitest's VM pool has neither web streams nor
// Blob#stream(), so code highlighting fails there. Browsers and Node implement all three;
// this only fills the gap in the test environment.
if (!('ReadableStream' in globalThis)) Object.assign(globalThis, { ReadableStream })

if (!('DecompressionStream' in globalThis)) Object.assign(globalThis, { DecompressionStream })

if (typeof Blob.prototype.stream !== 'function') {
  Object.defineProperty(Blob.prototype, 'stream', {
    configurable: true,
    writable: true,
    value(this: Blob): ReadableStream<Uint8Array> {
      return new ReadableStream({
        start: async controller => {
          controller.enqueue(new Uint8Array(await this.arrayBuffer()))
          controller.close()
        }
      })
    }
  })
}
