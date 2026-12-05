import type { EventStreamRead, UnrefTimer } from '@/ts'

import EventStreamParser from '@/core/transport/EventStreamParser'

const EventStreamReader = (response: Response, idleMs: number, onIdle: () => void) => {
    const reader = response.body?.getReader()
    const decoder = new TextDecoder()
    const parser = EventStreamParser()

    const Next = async (): Promise<EventStreamRead> => {
        if (reader === undefined) return { records: [], done: true, failed: false }

        const timer = setTimeout(onIdle, idleMs)
        const handle = timer as unknown as UnrefTimer

        handle.unref?.()

        try {
            const chunk = await reader.read()

            if (chunk.done) return { records: parser.Push(decoder.decode()), done: true, failed: false }

            return { records: parser.Push(decoder.decode(chunk.value, { stream: true })), done: false, failed: false }
        }

        catch {
            return { records: [], done: true, failed: true }
        }

        finally {
            clearTimeout(timer)
        }
    }

    return { Next }
}

export default EventStreamReader