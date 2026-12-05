import { NextmailNetworkError } from '@/core/Errors'

const Sleep = (ms: number, signal?: AbortSignal) => new Promise<void>((resolve, reject) => {
    if (signal?.aborted) {
        reject(new NextmailNetworkError('Request aborted by the caller.', signal.reason))

        return
    }

    const onAbort = () => {
        clearTimeout(timer)
        reject(new NextmailNetworkError('Request aborted by the caller.', signal?.reason))
    }

    const timer = setTimeout(() => {
        signal?.removeEventListener('abort', onAbort)
        resolve()
    }, ms)

    signal?.addEventListener('abort', onAbort, { once: true })
})

export default Sleep