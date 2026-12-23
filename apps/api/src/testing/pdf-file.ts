import {
  PDF_FILE_ENCODING,
  PDF_FILE_FIRST_ENTRY,
  PDF_FILE_FONT,
  PDF_FILE_HEAD,
  PDF_FILE_MEGABYTE,
  PDF_FILE_OFFSET_DIGITS,
  PDF_FILE_PACKED,
  PDF_FILE_PAGES,
  PDF_FILE_ZLIB_HEAD,
  PDF_FILE_ZLIB_LAST,
} from '#api/constants/pdf-file'
import { constants, deflateRawSync, deflateSync } from 'node:zlib'

export const pdfFileOf = (stream: string, packs: number = 0): Uint8Array => {
  const objects = [
    ...PDF_FILE_PAGES,
    `<< /Length ${stream.length} /Filter [${PDF_FILE_PACKED.repeat(packs)} ] >>\nstream\n${stream}\nendstream`,
    PDF_FILE_FONT,
  ]
  let body = PDF_FILE_HEAD
  const offsets: number[] = []
  for (const [index, object] of objects.entries()) {
    offsets.push(body.length)
    body += `${index + 1} 0 obj\n${object}\nendobj\n`
  }
  const start = body.length
  body += `xref\n0 ${objects.length + 1}\n${PDF_FILE_FIRST_ENTRY}`
  body += offsets
    .map((offset) => `${String(offset).padStart(PDF_FILE_OFFSET_DIGITS, '0')} 00000 n \n`)
    .join('')
  body += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`
  return new Uint8Array(Buffer.from(body, PDF_FILE_ENCODING))
}

export const swellingPdfOf = (megabytes: number): Uint8Array => {
  const blank = deflateRawSync(Buffer.alloc(PDF_FILE_MEGABYTE, ' '), {
    finishFlush: constants.Z_FULL_FLUSH,
  })
  const inner = Buffer.concat([
    Buffer.from(PDF_FILE_ZLIB_HEAD),
    ...Array.from({ length: megabytes }, () => blank),
    Buffer.from(PDF_FILE_ZLIB_LAST),
  ])
  return pdfFileOf(deflateSync(inner).toString(PDF_FILE_ENCODING), 2)
}
