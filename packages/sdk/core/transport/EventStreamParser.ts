import type { EventStreamRecord } from '@/ts'

import { NextmailNetworkError } from '@/core/Errors'

import { EVENT_STREAM_FIELDS, EVENT_STREAM_RETRY_VALUE, EVENT_STREAM_SYNTAX } from '@/data/runtime'

const EventStreamParser = () => {
    let pending = ''
    let skipLineFeed = false
    let id: string | null = null
    let event = ''
    let data: Array<string> = []
    let retry: number | null = null
    let touched = false
    let stored = 0

    const Dispatch = (records: Array<EventStreamRecord>): void => {
        if (touched) {
            records.push({
                id,
                event: event.length > 0 ? event : EVENT_STREAM_SYNTAX.DEFAULT_EVENT,
                data: data.length > 0 ? data.join(EVENT_STREAM_SYNTAX.LINE_FEED) : null,
                retry
            })
        }

        id = null
        event = ''
        data = []
        retry = null
        touched = false
        stored = 0
    }

    const Field = (name: string, value: string): void => {
        if (name === EVENT_STREAM_FIELDS.EVENT) event = value
        else if (name === EVENT_STREAM_FIELDS.DATA) {
            data.push(value)
            stored += value.length
        }
        else if (name === EVENT_STREAM_FIELDS.ID && !value.includes(EVENT_STREAM_SYNTAX.NULL)) id = value
        else if (name === EVENT_STREAM_FIELDS.RETRY && EVENT_STREAM_RETRY_VALUE.test(value)) retry = Number(value)
        else return

        touched = true
    }

    const Line = (line: string, records: Array<EventStreamRecord>): void => {
        if (line.length === 0) return Dispatch(records)
        if (line.startsWith(EVENT_STREAM_SYNTAX.COLON)) return

        const colon = line.indexOf(EVENT_STREAM_SYNTAX.COLON)

        if (colon === -1) return Field(line, '')

        const value = line.slice(colon + 1)

        Field(line.slice(0, colon), value.startsWith(EVENT_STREAM_SYNTAX.SPACE) ? value.slice(1) : value)
    }

    const Push = (chunk: string): Array<EventStreamRecord> => {
        const records: Array<EventStreamRecord> = []

        if (chunk.length === 0) return records

        const text = skipLineFeed && chunk.startsWith(EVENT_STREAM_SYNTAX.LINE_FEED) ? chunk.slice(1) : chunk

        skipLineFeed = false

        let start = 0

        for (let index = 0; index < text.length; index++) {
            const character = text[index]

            if (character !== EVENT_STREAM_SYNTAX.LINE_FEED && character !== EVENT_STREAM_SYNTAX.CARRIAGE_RETURN) continue

            Line(pending + text.slice(start, index), records)
            pending = ''

            if (character === EVENT_STREAM_SYNTAX.CARRIAGE_RETURN) {
                if (index + 1 === text.length) skipLineFeed = true
                else if (text[index + 1] === EVENT_STREAM_SYNTAX.LINE_FEED) index += 1
            }

            start = index + 1
        }

        pending += text.slice(start)

        if (stored + pending.length > EVENT_STREAM_SYNTAX.MAX_BLOCK_CHARS) {
            throw new NextmailNetworkError(`The event stream sent more than ${EVENT_STREAM_SYNTAX.MAX_BLOCK_CHARS} characters without ending an event.`)
        }

        return records
    }

    return { Push }
}

export default EventStreamParser