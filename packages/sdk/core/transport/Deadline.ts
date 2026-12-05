import { ERROR_NAMES } from '@/data/runtime'

const Deadline = (timeoutMs: number, signal?: AbortSignal) => {
    const controller = new AbortController()

    let expired = false

    const timer = timeoutMs > 0
        ? setTimeout(() => {
            const reason = new Error(`Request timed out after ${timeoutMs}ms.`)

            reason.name = ERROR_NAMES.TIMEOUT
            expired = true

            controller.abort(reason)
        }, timeoutMs)
        : undefined

    const OnAbort = () => controller.abort(signal?.reason)

    if (signal?.aborted) controller.abort(signal.reason)
    else signal?.addEventListener('abort', OnAbort, { once: true })

    const Disarm = () => {
        if (timer !== undefined) clearTimeout(timer)
    }

    const Release = () => {
        Disarm()
        signal?.removeEventListener('abort', OnAbort)
    }

    return {
        signal: controller.signal,
        timedOut: () => expired,
        disarm: Disarm,
        release: Release,
        abort: () => {
            Release()
            controller.abort()
        }
    }
}

export default Deadline