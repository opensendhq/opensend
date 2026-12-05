import type { GlobalScope, ParsedSignature, VerifyWebhookProps, WebhookPayload, WebhookSignatureHeaders } from '@/ts'

import { HMAC_SIGN_USAGES, WEBHOOK_HEADERS, WEBHOOK_MESSAGES, WEBHOOK_SIGNATURE } from '@/data/runtime'

const ReadHeader = (headers: WebhookSignatureHeaders | Headers, name: string): string => {
    if (typeof (headers as Headers).get === 'function') return (headers as Headers).get(name) ?? ''

    const wanted = name.toLowerCase()

    for (const [key, value] of Object.entries(headers as WebhookSignatureHeaders)) {
        if (key.toLowerCase() !== wanted) continue

        if (Array.isArray(value)) return value[0] ?? ''

        return value ?? ''
    }

    return ''
}

const ParseSignature = (header: string): ParsedSignature | null => {
    let timestamp = Number.NaN

    const signatures: Array<string> = []

    for (const pair of header.split(WEBHOOK_SIGNATURE.PAIR_SEPARATOR)) {
        const at = pair.indexOf(WEBHOOK_SIGNATURE.VALUE_SEPARATOR)

        if (at < 1) continue

        const key = pair.slice(0, at).trim()
        const value = pair.slice(at + 1).trim()

        if (key === WEBHOOK_SIGNATURE.TIMESTAMP) timestamp = Number(value)
        if (key === WEBHOOK_SIGNATURE.VERSION && value) signatures.push(value)
    }

    if (!Number.isFinite(timestamp) || signatures.length === 0) return null

    return { timestamp, signatures }
}

const Equal = (a: string, b: string): boolean => {
    if (a.length !== b.length) return false

    let mismatch = 0

    for (let i = 0; i < a.length; i++) mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i)

    return mismatch === 0
}

const Hex = (bytes: ArrayBuffer): string => Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('')

const VerifyWebhookSignature = async <T = Record<string, unknown>>(props: VerifyWebhookProps): Promise<WebhookPayload<T>> => {
    const { payload, headers, secret, toleranceSeconds } = props

    const subtle = (globalThis as GlobalScope).crypto?.subtle

    if (!subtle) throw new Error(WEBHOOK_MESSAGES.NO_WEBCRYPTO)

    const header = ReadHeader(headers, WEBHOOK_HEADERS.SIGNATURE)

    if (!header) throw new Error(WEBHOOK_MESSAGES.MISSING_HEADER)

    const parsed = ParseSignature(header)

    if (!parsed) throw new Error(WEBHOOK_MESSAGES.MALFORMED_HEADER)

    const tolerance = toleranceSeconds ?? WEBHOOK_SIGNATURE.TOLERANCE_SECONDS
    const drift = Math.abs(Math.floor(Date.now() / 1000) - parsed.timestamp)

    if (tolerance > 0 && drift > tolerance) {
        throw new Error(WEBHOOK_MESSAGES.OUT_OF_TOLERANCE.replace('{{drift}}', String(drift)).replace('{{tolerance}}', String(tolerance)))
    }

    const encoder = new TextEncoder()

    const key = await subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, HMAC_SIGN_USAGES)

    const expected = Hex(await subtle.sign('HMAC', key, encoder.encode(`${parsed.timestamp}.${payload}`)))

    if (!parsed.signatures.some(candidate => Equal(expected, candidate))) throw new Error(WEBHOOK_MESSAGES.MISMATCH)

    return JSON.parse(payload) as WebhookPayload<T>
}

export default VerifyWebhookSignature