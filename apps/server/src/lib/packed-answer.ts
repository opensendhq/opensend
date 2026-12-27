import { gzipSync } from 'bun'
import {
  SERVER_ENCODING_HEADER,
  SERVER_ENCODINGS,
  SERVER_FILE_HEADER,
  SERVER_LENGTH_HEADER,
  SERVER_PACKED_ANSWER,
  SERVER_PACKED_MIN_BYTES,
  SERVER_TYPE_HEADER,
  SERVER_VARIES,
  SERVER_VARIES_HEADER,
} from '#server/constants/server'
import { takesEncoding } from '#server/lib/encodings'

const packable = ({ headers, body }: Response): boolean =>
  body !== null &&
  !headers.has(SERVER_ENCODING_HEADER) &&
  !headers.has(SERVER_FILE_HEADER) &&
  SERVER_PACKED_ANSWER.test(headers.get(SERVER_TYPE_HEADER) ?? '')

export const packedAnswer = async (request: Request, response: Response): Promise<Response> => {
  if (!packable(response) || !takesEncoding(request, SERVER_ENCODINGS.GZIP)) return response
  const plain = new Uint8Array(await response.arrayBuffer())
  const answer = (body: Uint8Array<ArrayBuffer>): Response => new Response(body, response)
  if (plain.byteLength < SERVER_PACKED_MIN_BYTES) return answer(plain)
  const packed = answer(gzipSync(plain))
  packed.headers.set(SERVER_ENCODING_HEADER, SERVER_ENCODINGS.GZIP)
  packed.headers.append(SERVER_VARIES_HEADER, SERVER_VARIES)
  packed.headers.delete(SERVER_LENGTH_HEADER)
  return packed
}
