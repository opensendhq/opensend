import type { RawBody } from '@/ts'

const OwnsArrayBuffer = (bytes: Uint8Array): bytes is Uint8Array<ArrayBuffer> =>
    bytes.buffer instanceof ArrayBuffer

const FetchBody = (body: string | RawBody | undefined): BodyInit | undefined => {
    if (!(body instanceof Uint8Array)) return body

    return OwnsArrayBuffer(body) ? body : new Uint8Array(body)
}

export default FetchBody