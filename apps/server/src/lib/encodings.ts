import { SERVER_ENCODINGS_HEADER, SERVER_LIST_SEPARATOR, SERVER_REFUSED_ENCODING } from '#server/constants/server'

export const takesEncoding = (request: Request, encoding: string): boolean =>
  (request.headers.get(SERVER_ENCODINGS_HEADER) ?? '')
    .toLowerCase()
    .split(SERVER_LIST_SEPARATOR)
    .map((offer) => offer.trim())
    .some(
      (offer) =>
        (offer === encoding || offer.startsWith(`${encoding};`)) &&
        !SERVER_REFUSED_ENCODING.test(offer),
    )
