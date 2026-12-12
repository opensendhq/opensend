import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

/** @type {import('@/worker-separation/types').SeparationStartRequest} */
const request = JSON.parse(readFileSync(0, 'utf8'))

/** @type {import('@/worker-separation/types').SeparationStartLog[]} */
const logs = []

/** @param {import('@/worker-separation/types').SeparationStartLog} log */
const keep = (log) => {
  logs.push(log)
}

/** @param {unknown} error */
const messageOf = (error) => (error instanceof Error ? error.message : String(error))

/** @type {Promise<import('@/worker-separation/types').SeparationStartOutcome>} */
const late = new Promise((resolve) => {
  setTimeout(resolve, request.timeout, { started: false, failure: request.timeoutFailure })
})

/**
 * @param {import('@/worker-separation/types').SeparationMiniflare} miniflare
 * @param {number} began
 */
const settle = async (miniflare, began) => {
  const outcome = await Promise.race([
    miniflare.ready.then(
      () => ({ started: true, failure: '' }),
      (error) => ({ started: false, failure: messageOf(error) }),
    ),
    late,
  ])
  const ms = Math.round(performance.now() - began)
  await miniflare.dispose().catch(() => undefined)
  return { ...outcome, ms }
}

const start = async () => {
  try {
    const { Miniflare, convertV4MiniflareOptions } = createRequire(request.wrangler)(request.miniflare)
    const options = { ...request.options, handleStructuredLogs: keep }
    const began = performance.now()
    const miniflare = new Miniflare(
      typeof convertV4MiniflareOptions === 'function' ? convertV4MiniflareOptions(options) : options,
    )
    return await settle(miniflare, began)
  } catch (error) {
    return { started: false, failure: messageOf(error), ms: 0 }
  }
}

const outcome = await start()
process.stdout.write(JSON.stringify({ ...outcome, logs }), () => process.exit(0))
